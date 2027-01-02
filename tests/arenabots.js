// THE ARENA'S ROBOTS, THE BASIC TIER (js/circuit.js, js/circuitcards.js; docs/FACILITY-CIRCUIT.md §2.12). ASKED (the owner, 2026-12-18): "create a basic tier of interactable, duelable robots
// within the circuit and arena."; "One per missing element" (core BULWARK, toxic BLIGHT, electric CHANNELER, flux TRICKSTER); "Arena rim, they roam"; "Scalable they get tougher decks as you beat
// them until they get final deck form 4 stages" ("Tougher deck", "Higher level", "More forms"); "When you beat all four"; "By stage: 10/20/30/40"; "Pack + ward, first win", "Shards on every win".
// THE CARRIERS COME AND GO (the owner, 2026-12-29: "these carrier guys are going to be only in the main hallway but only intermittently [...] once you beat the two that are out they'll they'll go in one
// one after another after you defeat them and be replaced by the other one"): the arena's rim walk went with it.
// Checked: the four in their styles; two Carriers out in the Main Hallway at a time, the others behind their door; one beaten goes in and the next comes out, all round and round again; nobody moves while a
// panel is open or a battle is on; the save keeps who is next; its challenge says the stage over its name (the shards no longer, 2026-12-18); a win pays the stage's shards every time and the pack and ward once; all four beaten moves all up, to 4 and no further; each
// stage sends more forms at a higher level with a larger deck of cards the robots' side can play; the save keeps the stage and who is beaten (every robot's first win too: a reload pays no second
// pack), an old save loads at stage 1; a duel is fought on the battle stage's round court and everyone comes back; each style plays its cards in a battle.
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
const SAVE = 'conduit_fp_save', IDS = 'carrier_core,carrier_toxic,carrier_electric,carrier_flux';

async function boot(search, store, seed) {   // (seed: its dice fixed from the first script on, so a fight is the same each run)
    const sb = makeBrowserSandbox(store || {}); sb.location.search = search || '';
    const context = vm.createContext(sb);
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    if (seed) run(`{ let z = ${seed}; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }`);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run(`CIRCUIT_DECK88.on = false;   /* (their OWN decks here; till the tournament they play DOUBLE EIGHT's: tests/deck88.js, and the stages' row below) */
        gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); storyState().blazeAt = storyState().formAt = 1; /* (BLAZE cuts in on no pack here: tests/blaze.js) */ canvas.width = 1280; canvas.height = 860; innerWidth = 1100; CARD_BATTLE.on = true; CARD_BATTLE.force3d = true;
        globalThis.__tick = function (n) { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } };
        globalThis.__at = function (s) { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        globalThis.__bot = function (id) { return circuitRobots().find(q => q.id === id); };
        globalThis.__packs = 0; { const cr = circuitReward; circuitReward = function () { __packs++; return cr.apply(this, arguments); }; }
        globalThis.__pays = []; { const aw = circuitArenaWon; circuitArenaWon = function () { const n = aw.apply(this, arguments); if (n) __pays.push(n); return n; }; }   /* (a win's shards, as the arena pays them: a pack's duplicate cards pay shards of their own) */
        globalThis.__challenge = function (id) { if (typeof dialogueClear === 'function') dialogueClear(); circuitHallPut(id); const r = __bot(id); __at([r.x + 1.2, r.y]); __tick(2); circuitChallenge(id); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1); return r; };
        globalThis.__win = function (r) { r.forms.forEach(f => { f.health = 0; f.dead = true; }); __tick(5); cardBattleEnd(); __tick(CARD_BATTLE.easeOut + 8); };   // (every form of it down: the Circuit's win, then the battle ended)
        globalThis.__beat = function (id) { const r = __challenge(id); __win(r); return r; };
        globalThis.__step = function () { _simStep(false); };   /* (a step with no picture; your own Instinct level, when one is due, taken at once) */
        __tick(2);`);
    return { run, J, store: sb.localStorage };
}
const snap = B => ({ [SAVE]: B.store.getItem(SAVE) });   // (the game's save: the card market's record is in it)

(async () => {
    const Q = '?hexfloor&tutorial=skip&battles=cards&instinct';
    const A = await boot(Q);

    group('THE FOUR, EACH IN ITS STYLE');
    check('the four Carriers that share a stage: core, toxic, electric and flux, named as the Carriers are, each in its style\'s colour, three forms of its own element (a Brawler, a Mage, a Technician), a way of playing of its own, four lines', () => {
        const r = A.J(`circuitArenaRobots().map(q => ({ id: q.id, name: q.def.name, style: q.def.style, room: facilityRoomIdAt(q.x, q.y), col: q.col === CIRCUIT.colours[q.def.style], els: q.def.forms.map(f => EVOLUTIONS[f] && !EVOLUTIONS[f].legacy ? EVOLUTIONS[f].element : '?').join(), roles: q.def.forms.map(f => EVOLUTIONS[f].role).join(), play: CIRCUIT_PLAY[q.def.style] ? CIRCUIT_PLAY[q.def.style].prey : null, lines: Object.keys(CIRCUIT.lines[q.id] || {}).join(), hp: 'health' in q, unit: actors.indexOf(q) >= 0 }))`);
        same(r.map(q => q.id).join(), IDS, 'the four'); same(r.map(q => q.name).join(), 'CORE CARRIER,TOXIC CARRIER,ELECTRIC CARRIER,FLUX CARRIER', 'their names');
        same(r.map(q => q.play).join(), 'avenge,spread,strong,stray', 'BULWARK, BLIGHT, CHANNELER, TRICKSTER: whom each goes for');
        for (const q of r) { same(q.room, 'lab_hallway', q.id + ' is in'); ok(q.col, q.id + ': its style\'s colour'); same(q.els, [q.style, q.style, q.style].join(), q.id + ': its forms\' elements'); same(q.roles, 'brawler,sniper,camper', q.id + ': its forms\' classes'); same(q.lines, 'hello,helloAgain,challenge,lose,win,energy', q.id + ': its lines (energy: its line with a win\'s energy card, 2026-12-18)'); ok(!q.hp && !q.unit, q.id + ' has health or is a unit'); }
        same(A.J('circuitRobots().slice(0, 3).map(q => q.id).join()'), 'carrier_fire,carrier_ice,brak', 'the three there were, as they were');
    });

    group('THE CARRIERS COME AND GO, TWO OUT AT A TIME, BY THEIR DOOR');
    const HL = 'carrier_fire,carrier_ice,carrier_core,carrier_toxic,carrier_electric,carrier_flux';
    const D = await boot(Q), go = D.J(`(function(){ const H = CIRCUIT.hall, F = _fp.F, C = circuitRobots().filter(q => q.def.hall), out = () => C.filter(q => !q.in).map(q => q.id).sort().join(), o = { ids: C.map(q => q.id).join(), start: out(), door: [facilityStandOk(..._ciHallAt(H.door.front)), !facilityStandOk(..._ciHallAt(-H.door.deep)), facilityZoneName && (__at(_ciHallAt(H.door.front)), facilityZoneName())] };
        __at([-999, -999]); const Z = _ciZone('lab_hallway'), home = q => _ciIn(Z, q.homeX, q.homeY) && _ciClear(q.homeX, q.homeY) && _ciOpen(q.homeX, q.homeY, CIRCUIT.fightRoom); o.home = C.filter(q => !q.in).every(home); o.path = !!facilityPath(..._ciHallAt(H.door.front), 26, 31);
        o.most = 0; o.step = 0; o.wall = []; o.shut = 0; o.turns = []; o.asksIn = 0; let wide = 0;
        const run = (n, stop) => { for (let i = 0; i < n; i++) { const was = C.map(q => [q.x, q.y]); __tick(1); o.most = Math.max(o.most, C.filter(q => !q.in).length); wide = Math.max(wide, _ci.open);
            C.forEach((q, k) => { o.step = Math.max(o.step, q.in ? 0 : Math.hypot(q.x - was[k][0], q.y - was[k][1])); const d = Math.hypot(q.x - H.door.x, q.y - H.door.y); if (!q.in && d > 1.1 && !facilityStandOk(q.x, q.y) && o.wall.length < 5) o.wall.push(q.id + ' ' + q.x.toFixed(1) + ',' + q.y.toFixed(1)); if (!q.in && d < 0.8 && Math.hypot(q.x - was[k][0], q.y - was[k][1]) > 0 && _ci.open < 0.7) o.shut++; }); if (stop && stop()) return i; } return -1; };
        const beat = id => { const q = __bot(id); _ciHallBeaten(q); q.beaten = true; };
        run(600); o.still = out();   /* (nobody beaten: the same two) */
        for (const id of H.line.concat(H.line.slice(0, 1))) { beat(id); const n = run(9000, () => __bot(id).in && !C.some(q => q.pass) && C.filter(q => !q.in).length === 2); o.turns.push(id + '>' + (n < 0 ? 'NEVER' : out())); }
        o.homes = C.filter(q => !q.in).every(home); o.wide = wide; run(400); o.closed = _ci.open; o.inPlace = C.filter(q => q.in).every(q => !facilityStandOk(q.x, q.y));
        /* one behind the door is not asked, not challenged, not tapped */
        const K = C.find(q => q.in), P = [player.x, player.y]; __at([K.x + 1, K.y + 0.6]); __tick(5); o.hidden = [circuitChallenge(K.id, true), circuitAsking() === K, circuitTap(..._ciScreen(K, 40))].join(); __at(P);
        /* a panel open, the game stopped: nobody goes through */
        beat(C.find(q => !q.in).id); run(CIRCUIT.hall.stay + 200, () => C.some(q => q.pass)); const w = C.find(q => q.pass), hold = () => { const x = w.x, y = w.y; __tick(120); return w.x === x && w.y === y; };
        gameState.running = false; o.stopped = hold(); gameState.running = true; _ci.active = { r: null }; o.fight = (() => { const x = w.x, y = w.y; for (let i = 0; i < 60; i++) _ciHallTick(); return w.x === x && w.y === y; })(); _ci.active = null; o.on = !hold(); return o; })()`);
    check('the door is on the wall: flat against one the game draws, at its angle, the whole frame (2.1 tiles) inside its length, facing the floor (the owner, 2026-12-29: "The door isn\'t quite fixed on the wall")', () => {
        const d = D.J(`(function(){ const V = CIRCUIT.hall.door, best = _fp.F.walls.filter(w => w.room === 'lab_hallway').map(w => { const ux = w.b[0] - w.a[0], uy = w.b[1] - w.a[1], n = Math.hypot(ux, uy), x = V.x - w.a[0], y = V.y - w.a[1]; return { off: Math.abs(x * uy - y * ux) / n, along: (x * ux + y * uy) / n, n, turn: Math.abs(Math.cos(V.dir) * ux + Math.sin(V.dir) * uy) / n }; }).filter(q => q.along > 0 && q.along < q.n).sort((a, b) => a.off - b.off)[0]; const at = k => { const r = facilityRoomAt(V.x + Math.cos(V.dir) * k, V.y + Math.sin(V.dir) * k, _fp.F); return r ? r.id : null; }; best.front = at(0.8) === 'lab_hallway'; best.behind = at(-0.8) === null; return best; })()`);
        ok(d.off < 0.02 && d.turn < 0.01, 'off its wall, or turned from it: ' + JSON.stringify(d)); ok(d.along > 1.05 && d.n - d.along > 1.05, 'the frame past the wall\'s end: ' + JSON.stringify(d)); ok(d.front && d.behind, 'faces the wrong way'); });
    check('two in the Main Hallway from the start, TOASTY and the ICE CARRIER, each on a spot with room for a battle; the other four behind the door, on the wall of the way to the Observation Deck, whose front is open floor joined to the hallway', () => {
        same(go.ids, HL, 'the six Carriers'); same(go.start, 'carrier_fire,carrier_ice', 'out at the start'); same(go.home, true, 'their spots'); same(JSON.stringify(go.door), '[true,true,"Way to the Observation Deck"]', 'before the door, behind it, where it is'); same(go.path, true, 'a way to the hallway'); same(go.still, go.start, 'nobody beaten: the same two');
    });
    check('one you beat goes in by the door and the next in the line comes out to a spot of its own, one after another through all six and round again; never more than two out; never through a wall but at the door, and that open', () => {
        same(go.turns.join(' '), 'carrier_fire>carrier_core,carrier_ice carrier_ice>carrier_core,carrier_toxic carrier_core>carrier_electric,carrier_toxic carrier_toxic>carrier_electric,carrier_flux carrier_electric>carrier_fire,carrier_flux carrier_flux>carrier_fire,carrier_ice carrier_fire>carrier_core,carrier_ice', 'beaten > who is out then');
        same(go.most, 2, 'the most out at once'); same(go.wall.join(' | '), '', 'in a wall'); same(go.shut, 0, 'steps through a shut door'); ok(go.wide > 0.95, 'the door opened: ' + go.wide); same(go.closed, 0, 'and shut again'); same(go.homes, true, 'their spots'); same(go.inPlace, true, 'the others behind the wall'); ok(go.step <= 0.0501, 'tiles a step: ' + go.step);
    });
    check('one behind the door cannot be asked, challenged or tapped; nobody goes through it while a challenge is on or the game is stopped', () => { same(go.hidden, 'false,false,false', 'hidden'); same(JSON.stringify([go.stopped, go.fight, go.on]), '[true,true,true]', 'stopped, a fight, then on'); });
    const S1 = await boot(Q); S1.run(`__beat('carrier_fire'); facilitySaveWrite();`);
    const S2 = await boot(Q, snap(S1)), sv = S2.J(`({ line: circuitHallLine().join(), out: circuitRobots().filter(q => q.def.hall && !q.in).map(q => q.id).join(), at: circuitRobots().filter(q => q.def.hall && !q.in).every(q => facilityRoomIdAt(q.x, q.y) === 'lab_hallway' && !q.pass) })`);
    const mal = JSON.parse(S1.store.getItem(SAVE)); mal.crob.line = ['carrier_flux', 'nobody', 7, 'carrier_flux', 'brak']; const S3 = await boot(Q, { [SAVE]: JSON.stringify(mal) });
    check('the save keeps the line: loaded, the next two are out in the hallway at once; a malformed line: each Carrier once, what makes sense first', () => {
        same(sv.line, 'carrier_ice,carrier_core,carrier_toxic,carrier_electric,carrier_flux,carrier_fire', 'the line'); same(sv.out + ':' + sv.at, 'carrier_ice,carrier_core:true', 'out');
        same(S3.J('circuitHallLine().join()'), 'carrier_flux,' + HL.replace(',carrier_flux', ''), 'the malformed one');
    });

    group('THE CHALLENGE CARD, A WIN, THE STAGES');
    const card = A.J(`(function(){ circuitHallPut('carrier_core'); const q = __bot('carrier_core'); dialogueClear(); __at([q.x + 1.2, q.y]); __tick(2); const asks = () => circuitAsking() === q && dialogueLines().length === 1 && dialogueLines()[0].text === CIRCUIT.lines.carrier_core.hello, open = asks(); const x0 = q.x; __tick(200); const held = q.x === x0 && asks();   /* (200 frames: its question goes by itself CIRCUIT.ask.life frames after it is typed, since 2026-12-29: tests/circuit.js) */
        const x1 = q.x + 30, y1 = q.y; __at([x1, y1]); __tick(3); const closed = !circuitAsking() && !dialogueLines().some(l => l.group === 'circuit:ask'), far = [circuitTap(..._ciScreen(q, 40)), circuitActive()].join(); __at([q.x + 1.2, q.y]); __tick(3); const back = circuitAsking() === q;
        const p = _ciScreen(q, 40), tap = circuitTap(p[0], p[1]), html = _ci.el ? String(_ci.el.innerHTML) : '', locked = [circuitActive(), _ci.prompt === q, !!circuitAsking()].join(); _ciRecall(q); _ci.active = null; _ciVsStop(); circuitPrompt(null); dialogueClear(); return { tap, open, html, held, closed, far, back, locked }; })()`);
    check('near one it asks and stands still, its words staying to be read (THE ROBOTS TALK FIRST, the owner, 2026-12-26); they go when you walk off and come back with you; a tap on it from afar starts nothing; near, the fight: its VS bars with its name and STAGE 1 OF 4, no line-up or prize under it (the owner, 2026-12-18), nothing to press', () => {
        same(JSON.stringify([card.open, card.held, card.closed, card.back]), '[true,true,true,true]', 'asks, held, gone, back'); same(card.far, 'true,false', 'a tap from afar'); same(card.tap + ':' + card.locked, 'true:true,true,false', 'a tap near: the fight, its bars up, its question gone');
        ok(/CORE \u00b7 CHALLENGER \u00b7 STAGE 1 OF 4<\/i><h3>CORE CARRIER</.test(card.html), 'its stage over its name (the challenge\'s two bars, build 2026-11-17lg): ' + card.html); ok(!/SENDS OUT|A WIN|SHARDS/.test(card.html), 'nothing under its name: ' + card.html);
        ok(!/<button/.test(card.html), 'no button on them');
    });
    const duel = A.J(`(function(){ const q = __bot('carrier_core'), o = {}; circuitHallPut('carrier_core'); const rx = q.x, ry = q.y; __at([q.x + 1.2, q.y]); __tick(2); const px = player.x, py = player.y, sq = followers.map(f => [f, f.x, f.y]);
        const sh = shardCount; circuitChallenge('carrier_core'); const others = circuitRobots().filter(z => z !== q && z.def.hall).map(z => [z, z.x, z.y, z.in]); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1); __tick(30);
        o.battle = cardBattlePhase(); o.room = facilityRoomIdAt(player.x, player.y); const st = battleStageState(); o.look = st.look ? [st.look.room, st.look.bowl].join() : null; o.forms = q.forms.map(f => f.evolved + ':' + f.level).join(); o.robotOn = facilityRoomIdAt(q.x, q.y); o.rob = _cb.rob ? [_cb.rob.id, _cb.rob.style, _cb.rob.P.prey].join() : null;
        o.deck = _cb.rob ? (_cb.rob.en.pool.length + _cb.rob.en.hand.length + [..._cb.rob.en.on.values()].reduce((n, L) => n + L.length, 0)) + ':' + (_cb.rob.tc.pool.length + _cb.rob.tc.hand.length) : null;   /* (its energy, in its deck, its bank and on its forms, and its cards) */
        o.othersStill = others.every(([z, x, y, i]) => z.in === i && !z.pass && (z.id === 'carrier_fire' ? facilityRoomIdAt(z.x, z.y) === 'lab_hallway' : z.x === x && z.y === y)); o.ward0 = equipOwns('ward_core');
        __win(q); o.after = cardBattlePhase(); o.back = +Math.hypot(player.x - px, player.y - py).toFixed(4); o.robotBack = +Math.hypot(q.x - rx, q.y - ry).toFixed(4); o.squadBack = sq.every(([f, x, y]) => f.dead || Math.hypot(f.x - x, f.y - y) < 0.01);
        o.paid = __pays.join(); o.packs = __packs; o.ward = equipOwns('ward_core'); o.beaten = [q.beaten, circuitArenaBeat('carrier_core'), circuitArenaStage()].join(); o.notice = [floatingTexts.some(t => /\\+\\u25c610 SHARDS/.test(t.text)), (_ci.notes || []).some(t => /\\+\\u25c610 SHARDS \\u00b7 CORE CARRIER \\u00b7 STAGE 1 OF 4/.test(t.text))].join();   /* (it waits under the pack's reveal) */
        o.mk = marketRecord(marketRobotKey('carrier_core')); o.saved = JSON.parse(localStorage.getItem('${SAVE}')).crob;
        __at([-999, -999]); const x1 = q.x, y1 = q.y; __tick(200); o.reveal = [typeof cardsPanelOpen !== 'undefined' && !!cardsPanelOpen, !q.pass && !q.in].join(); cardsPanelOpen = false;   /* (the pack's reveal is a panel: nobody goes to the door under it; it may take a step of its own stroll, which its dice decide) */ __tick(2); o.said = floatingTexts.some(t => /\\+\\u25c610 SHARDS \\u00b7 CORE CARRIER/.test(t.text)); __tick(CIRCUIT.hall.stay + 200); o.roamsOn = !!q.pass && !q.pass.out && Math.hypot(q.x - x1, q.y - y1) > 0.5;
        circuitHallPut('carrier_core'); __pays.length = 0; __beat('carrier_core'); o.again = [__pays.join(), __packs, circuitArenaStage()].join();
        circuitPrompt(q); o.card2 = String(_ci.el.innerHTML); circuitPrompt(null); return o; })()`);
    check('a duel with one is a card battle on the battle stage in the hallway\'s look (the arena\'s round court till 2026-12-29), its two forms out at level 4 (one till 2027-01-02: the owner, "Yes, have the Carriers send out two creatures") with its stage 1 deck (10 energy, 10 tactic cards: rebuilt like the starters, 2026-12-20; it was 10 and 4), the robot on the stage, nobody through the door meanwhile; won, everyone is back where they stood, and it goes in by its door', () => {
        same(JSON.stringify([duel.battle, duel.room, duel.look, duel.robotOn]), '["on","battle_stage","lab_hallway,false","battle_stage"]', 'on, on the stage, the hallway\'s look, the robot there');
        same(duel.forms, 'jellyram:4,hornshell:4', 'its forms'); same(duel.rob, 'carrier_core,core,avenge', 'its cards\' side'); same(duel.deck, '10:10', 'its deck'); same(duel.othersStill, true, 'who is out changed during the battle');
        same(JSON.stringify([duel.back, duel.robotBack, duel.squadBack, duel.reveal, duel.roamsOn]), '[0,0,true,"true,true",true]', 'you, it and your squad back; held while the pack\'s reveal is open; then it roams on');
    });
    check('the first win pays ◆10 (said on the screen), the booster pack and CORE\'s ward once, is kept in the save at once and rated by the card market; a rematch pays ◆10 again and nothing else, its challenge then says BEATEN', () => {
        same(JSON.stringify([duel.ward0, duel.paid, duel.packs, duel.ward, duel.beaten, duel.notice]), '[false,"10",1,true,"true,true,1","false,true"]', 'no ward before; 10 shards, one pack, the ward; beaten at stage 1; the notice waiting under the pack\'s reveal'); same(duel.said, true, 'the notice, once the reveal is closed');
        same(JSON.stringify(duel.saved), JSON.stringify({ beaten: ['carrier_core'], stage: 1, beat: ['carrier_core'], stages: {}, prize: [], line: ['carrier_fire', 'carrier_ice', 'carrier_toxic', 'carrier_electric', 'carrier_flux', 'carrier_core'] }), 'the save'); ok(duel.mk && duel.mk.l === 1, 'the market\'s record: ' + JSON.stringify(duel.mk));
        same(duel.again, '10,1,1', 'the rematch: 10 shards, still one pack, still stage 1'); ok(/STAGE 1 OF 4 \u00b7 BEATEN</.test(duel.card2), 'its challenge after: ' + duel.card2);
    });
    const stages = A.J(`(function(){ const o = { rows: [] }, ids = '${IDS}'.split(',');
        const plain = () => { CIRCUIT_DECK88.on = true; const L = CIRCUIT.robots.filter(r => !CIRCUIT_DECKS[r.id].own).map(r => circuitDeckOf(r.id).tactics.filter(cardIsD8).length >= 8); CIRCUIT_DECK88.on = false; return L.every(Boolean) ? 'all' : L.some(Boolean) ? 'some' : 'none'; };   /* (DOUBLE EIGHT till each of the four is beaten three times: eight or more of its fourteen cards the brand's, the rest its element's signature cards since 2026-12-28, tests/deck88.js) */
        const row = () => ({ plain: plain(), stage: circuitArenaStage(), pay: circuitArenaShards(), bots: ids.map(id => { const U = circuitLineup(__bot(id)), D = circuitDeckOf(id); return { n: U.forms.length, lv: U.level, forms: U.forms.join('+'), full: __bot(id).full, en: D.energy.length, tc: D.tactics.length, cards: D.tactics.slice().sort().join() }; }) });
        o.rows.push(row()); o.three = []; __beat('carrier_toxic'); __beat('carrier_electric'); o.three = [circuitArenaStage(), ids.map(circuitArenaBeat).join()];
        __pays.length = 0; __beat('carrier_flux'); cardsPanelOpen = false; __tick(2); o.up = [circuitArenaStage(), ids.map(circuitArenaBeat).join(), __pays.join(), floatingTexts.some(t => /CORE, TOXIC, ELECTRIC, FLUX \\u00b7 STAGE 2 OF 4/.test(t.text))]; o.rows.push(row());
        const q = __challenge('carrier_toxic'); o.s2 = q.forms.map(f => f.evolved + ':' + f.level).join(); o.s2deck = _cb.rob.tc.pool.length + _cb.rob.tc.hand.length; __win(q);
        __pays.length = 0; for (let s = 2; s <= 4; s++) { for (const id of ids) { if (circuitArenaBeat(id)) continue; __beat(id); } if (s < 4) o.rows.push(row()); } o.pays = __pays.slice(); o.packs = __packs; o.wards = ['core', 'toxic', 'electric', 'flux'].map(e => equipOwns('ward_' + e)).join();
        __pays.length = 0; for (const id of ids) __beat(id); o.last = [circuitArenaStage(), ids.map(circuitArenaBeat).join(), __pays.join('+'), __packs];
        const q4 = __challenge('carrier_flux'); o.s4 = q4.forms.map(f => f.evolved + ':' + f.level).join(); __win(q4);
        o.playable = ids.every(id => CIRCUIT_DECKS[id].stages.length === 4 && CIRCUIT_DECKS[id].stages.every(S => Object.keys(S.tactics).every(t => { const C = CARD_CHANCE[t]; return !!C && Object.values(S.tactics).every(n => n <= 3) && (C.attack || C.teamShield || t === 'mark' || C.contagion || C.kindle || C.cap || C.cloud || C.dump || C.field || (C.pull && C.target) || (C.guard && !C.openStance && !C.catchwire && !C.counter) || C.quake || C.wall || C.intercept || C.phase || C.swap || C.recycle || C.pass || C.rain || C.haze || C.load || C.teamFast || C.teamPace || C.hairTrigger || C.lateBloom || C.teamDose || C.teamReorder || C.release); /* OVERCLOCK, PACE TRADE, HAIR TRIGGER and LATE BLOOM, in SETUP: tests/setupphase.js, 2027-01-01; SMOKE BOMB: tests/smokebomb.js, 2026-12-29; PASS IT ON and HEAD RUSH: tests/newpeak.js, 2026-12-29; PHASE SWAP and SWAP: tests/flux.js, 2026-12-27; (the last four: _ccGuardPick's and _ccStand's, 2026-12-27, tests/core.js) */ }) && Object.keys(S.energy).every(e => e === __bot(id).def.style || e === 'none') && (S.energy[__bot(id).def.style] || 0) >= 0.7 * Object.values(S.energy).reduce((x, y) => x + y, 0)));
        o.half = Object.keys(CIRCUIT_DECKS).map(id => [1, 2, 3, 4].map(s => { const D = circuitDeckOf(id, s); return D.energy.length + '/' + D.tactics.length; }).join(' ')).join(' | ');
        o.saved = facilitySaveCollect().crob; return o; })()`);
    check('three of the four beaten: still stage 1; the fourth: ALL move up to stage 2 together (said on the screen), nobody beaten at it yet, the win paid at stage 1\'s rate', () => {
        same(JSON.stringify(stages.three), '[1,"true,true,true,false"]', 'three beaten'); same(JSON.stringify(stages.up), '[2,"false,false,false,false","10",true]', 'the fourth');
        same(stages.s2 + ' / ' + stages.s2deck, 'seeper:6,rotshard:6 / 11', 'the Toxic Carrier at stage 2: two forms at level 6, 11 tactic cards (2026-12-20; it was 6)');
    });
    check('each stage sends more forms at a higher level with a larger deck, and pays more: 2 forms from the first fight (the owner, 2027-01-02; it was 1): 2 at level 4 for ◆10; 2 at 6 for ◆20; 2 at 8 for ◆30; 3 at 10 for ◆40; its deck about half energy and half tactic cards at every stage, the tactic cards growing (rebuilt like the starters, the owner, 2026-12-20: 10 + 10, 10 + 11, 11 + 12, 12 + 13; it was 10 energy under 4, 6, 8 and 10), its energy its own element and at most 30% NEUTRAL; every card one the game has, at most 3 of it, and one the robots\' side can play', () => {
        same(stages.rows.map(r => r.stage + ':' + r.pay).join(), '1:10,2:20,3:30,4:40', 'the stages and their shards'); same(stages.rows.map(r => r.plain).join(), 'all,all,all,none', 'DOUBLE EIGHT\'s cards for every robot (but SNARE, whose deck is his own from the start: tests/snare.js) till the four are each beaten three times, then none');
        stages.rows.forEach((r, i) => { for (const b of r.bots) same([b.n, b.lv, b.en, b.tc, b.full].join(), [[2, 2, 2, 3][i], [4, 6, 8, 10][i], [10, 10, 11, 12][i], [10, 11, 12, 13][i], [2, 2, 2, 3][i]].join(), 'stage ' + r.stage + ': forms, level, energy, tactic cards, capsules lit (' + b.forms + ')'); });
        same(stages.rows[3].bots.map(b => b.forms).join(), 'jellyram+hornshell+hammerslug,seeper+rotshard+blightspider,electroskink+thunderhead+hovershell,mimic+voidstar+gooproxy', 'stage 4\'s forms');
        same(stages.s4, 'mimic:10,voidstar:10,gooproxy:10', 'the Flux Carrier\'s three out at stage 4'); same(stages.playable, true, 'a deck with a card the robots cannot play, more than 3 of one, or another element\'s energy'); same(stages.half, Array(12).fill('10/10 10/11 11/12 12/13').concat(['12/13', '10/16', '0/0'].map(d => Array(4).fill(d).join(' '))).join(' | '), 'every robot\'s deck, stage 1 to 4, energy/tactic: about half and half, the tactic cards growing (2026-12-20); the tournament\'s three (2027-01-02) one deck each, no stages: TOASTY\'s, BLAZE\'s (more cards to burn) and PROMO\'s, which is its sponsors\'');
        for (const r of stages.rows) for (const b of r.bots) ok(stages.rows.indexOf(r) === 0 || b.cards !== stages.rows[stages.rows.indexOf(r) - 1].bots[r.bots.indexOf(b)].cards, 'a stage whose deck did not change');
    });
    check('wins at stage 2, 3 and 4 pay ◆20, ◆30 and ◆40; the pack and ward were paid once a robot (four packs, four wards); at stage 4 all four beaten again stay at stage 4, each win ◆40', () => {
        same(stages.pays.join(), '20,20,20,30,30,30,30,40,40,40,40', 'the wins\' shards (the Toxic Carrier\'s stage 2 win was the check above)'); same(stages.packs + '|' + stages.wards, '4|true,true,true,true', 'packs and wards');
        same(JSON.stringify(stages.last), '[4,"true,true,true,true","40+40+40+40",4]', 'stage 4, all beaten, 160 shards, no more packs'); same(JSON.stringify(Object.assign({}, stages.saved, { line: undefined })), JSON.stringify({ beaten: IDS.split(','), stage: 4, beat: IDS.split(','), stages: {}, prize: IDS.split(',').map(id => id + ':3').concat(IDS.split(',').map(id => id + ':4')) }), 'the save');
    });

    group('THE SAVE');
    const B = await boot(Q), fire = B.J(`(function(){ __beat('carrier_core'); __beat('carrier_toxic'); const r = __bot('carrier_fire'); const b = __packs; circuitChallenge('carrier_fire', true); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1); __win(r); facilitySaveWrite();
        return { packs: __packs - b, beaten: r.beaten, save: JSON.parse(localStorage.getItem('${SAVE}')).crob, key: /^conduit_fp_/.test('${SAVE}'), fields: Object.keys(facilitySaveCollect()).length }; })()`);
    const store = snap(B), L = await boot(Q, Object.assign({}, store));
    const load = L.J(`(function(){ const o = { stage: circuitArenaStage(), beat: '${IDS}'.split(',').map(circuitArenaBeat).join(), beaten: circuitRobots().map(q => q.id + ':' + q.beaten).join(), n: circuitRobots().length };
        const r = __bot('carrier_fire'), b = __packs, w = equipOwns('ward_fire'); circuitChallenge('carrier_fire', true); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1); __win(r); o.firePacks = __packs - b;
        __pays.length = 0; __beat('carrier_core'); o.core = [__packs - b, __pays.join()].join(); __beat('carrier_electric'); o.el = __packs - b; __beat('carrier_flux'); o.up = circuitArenaStage(); return o; })()`);
    check('the save keeps every robot beaten once, the arena\'s stage and who is beaten at it, in one field (crob) of the game\'s own save (47 fields since GRAFT, 2027-01-01)', () => {
        same(JSON.stringify(Object.assign({}, fire.save, { line: undefined })), JSON.stringify({ beaten: ['carrier_core', 'carrier_toxic', 'carrier_fire'], stage: 1, beat: ['carrier_core', 'carrier_toxic'], stages: { carrier_fire: 2 }, prize: [] }), 'the save'); same(JSON.stringify([fire.packs, fire.beaten, fire.key, fire.fields]), '[1,true,true,47]', 'Toasty\'s first win, the key, the fields');
    });
    check('loaded, the stage and the beaten are as they were; THE FIRST WIN IS NOT PAID TWICE (until 2026-12-18 a robot\'s `beaten` was not saved, and a reload paid its pack and ward again): Toasty and the Core Carrier, beaten again, give no pack, the Core Carrier its ◆10; the two not yet beaten give theirs, and the fourth moves all up', () => {
        same(JSON.stringify([load.n, load.stage, load.beat]), '[15,1,"true,true,false,false"]', 'loaded'); ok(/carrier_fire:true/.test(load.beaten) && /carrier_ice:false/.test(load.beaten) && /carrier_core:true/.test(load.beaten) && /carrier_flux:false/.test(load.beaten), 'beaten once: ' + load.beaten);
        same(JSON.stringify([load.firePacks, load.core, load.el, load.up]), '[0,"0,10",1,2]', 'no pack for the two beaten before, one for the Electric Carrier, stage 2 after the Flux Carrier');
    });
    const old = JSON.parse(store[SAVE]); delete old.crob; const O = await boot(Q, Object.assign({}, store, { [SAVE]: JSON.stringify(old) }));
    const bad = JSON.parse(store[SAVE]); bad.crob = { beaten: 'x', stage: 99, beat: [3, null, 'carrier_fire', 'carrier_flux', 'nobody'] }; const M = await boot(Q, Object.assign({}, store, { [SAVE]: JSON.stringify(bad) }));
    const all = JSON.parse(store[SAVE]); all.crob = { beaten: [], stage: 2, beat: IDS.split(',') }; const U = await boot(Q, Object.assign({}, store, { [SAVE]: JSON.stringify(all) }));
    const N = await boot(Q);
    check('a game saved before (no crob) loads at stage 1 with nobody beaten at it, and a robot the card market\'s record says you have beaten counts as beaten once (no second pack); a new game: stage 1, nobody beaten', () => {
        const o = O.J(`({ stage: circuitArenaStage(), beat: '${IDS}'.split(',').map(circuitArenaBeat).join(), beaten: circuitRobots().filter(q => q.beaten).map(q => q.id).join(), n: circuitArenaRobots().length })`);
        same(JSON.stringify(o), JSON.stringify({ stage: 1, beat: 'false,false,false,false', beaten: 'carrier_fire,carrier_core,carrier_toxic', n: 4 }), 'the old save');
        same(JSON.stringify(N.J(`({ stage: circuitArenaStage(), beaten: circuitRobots().filter(q => q.beaten).length, beat: Object.keys(_ci.rec.beat).length })`)), '{"stage":1,"beaten":0,"beat":0}', 'a new game');
    });
    check('a malformed crob loads as far as it makes sense and throws nothing (a stage out of range: 1; a list that is no list: none; ids that are no arena robot\'s: dropped); all four beaten at a stage below the last and not moved up: moved up on load', () => {
        same(JSON.stringify(M.J(`({ stage: circuitArenaStage(), beat: Object.keys(_ci.rec.beat).join(), beaten: Object.keys(_ci.rec.beaten).length, n: circuitRobots().length })`)), '{"stage":1,"beat":"carrier_flux","beaten":0,"n":15}', 'the malformed one (the tournament\'s three in, 2027-01-02)');
        same(JSON.stringify(U.J(`({ stage: circuitArenaStage(), beat: Object.keys(_ci.rec.beat).length, full: circuitArenaRobots().map(q => q.full).join() })`)), '{"stage":3,"beat":0,"full":"2,2,2,2"}', 'all four beaten at 2');
    });

    // THE ROBOTS' REWARDS, AND STAGES FOR EVERY ROBOT (the owner, 2026-12-18: "So, no, I don't think the carriers should give followers or eggs. They can give maybe an energy card of their type and
    // say something like, encourage you to try out my element sometime. Yeah, they should definitely have stages. And maybe higher rewards you can get, cards of that type. Tactic cards, modify
    // cards."; "No Carrier, tutorial kept", "Every win", "Stages 3 and 4 only", "Each on its own"; docs/FACILITY-CIRCUIT.md §2.13)
    group('THE REWARDS: AN ENERGY CARD EVERY WIN, A CARD AT STAGES 3 AND 4; STAGES FOR THE OLDER THREE, EACH ON ITS OWN');
    const Z = await boot(Q);
    const HOOK = `globalThis.__outs = []; globalThis.__given = {}; { const cw = circuitWon, ea = energyAdd; let inWon = false; energyAdd = function (el, n) { const ok = ea.apply(this, arguments); if (ok && inWon) __given[el] = (__given[el] || 0) + n; return ok; }; circuitWon = function () { inWon = true; try { const o = cw.apply(this, arguments); __outs.push(o); return o; } finally { inWon = false; } }; }   /* (__given: the energy cards the win itself gives; a first win's pack deals energy cards of its own) */`;
    Z.run(`${HOOK}
        globalThis.__solo = function (id) { if (typeof dialogueClear === 'function') dialogueClear(); circuitHallPut(id); const r = __bot(id); __at([r.x + 1.2, r.y]); __tick(2); circuitChallenge(id, true); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1);
            const o = { forms: r.forms.map(f => f.evolved + ':' + f.level).join(), deck: _cb.rob ? _cb.rob.tc.pool.length + _cb.rob.tc.hand.length : null }; __outs.length = 0; __win(r); cardsPanelOpen = false; __tick(3); o.out = __outs[0] || null; return o; };`);
    const rew = Z.J(`(function(){ const o = {}, n0 = followers.length; followers.slice(1).forEach(f => { f.dead = true; f.deathProcessed = true; }); followers = followers.slice(0, 1);   /* (one follower: the old rule would have given an egg) */
        dialogueClear(); const a = __solo('carrier_core'); o.first = a.out; o.en = __given.core; o.line = [_dlgCur].concat(_dlgQueue).filter(Boolean).map(l => l.text || (l.pages && l.pages[0])).filter(t => /Try my element sometime/.test(t || '')).length;
        o.said = floatingTexts.some(t => /\\+1 CORE ENERGY CARD/.test(t.text)); o.egg = [circuitEggPending(), followers.length, [_dlgCur].concat(_dlgQueue).some(l => l && /^circuit:egg/.test(l.key || ''))];
        const b = __solo('carrier_core'); o.again = b.out; o.en2 = __given.core;
        o.types = Object.keys(CIRCUIT.prizes).map(id => id.replace('carrier_', '') + ':' + [3, 4].map(S => { const c = CIRCUIT.prizes[id][S]; return c + '/' + tacticType(c) + '/' + tacticElement(c); }).join(',')).join(' | ');
        const t3 = tacticOwned('quake');   /* (counted from here: a first win's booster pack can deal a QUAKE of its own, 2 in 40 of them, 2026-12-26) */
        _ci.rec.stage = 3; const c3 = __solo('carrier_core'); o.s3 = c3.out; o.q3 = tacticOwned('quake') - t3; const c3b = __solo('carrier_core'); o.s3b = c3b.out && c3b.out.card; o.q3b = tacticOwned('quake') - t3;
        circuitPrompt(__bot('carrier_toxic')); o.card3 = String(_ci.el.innerHTML); circuitPrompt(null);
        _ci.rec.stage = 4; const e0 = tacticOwned('elem_block'); const c4 = __solo('carrier_core'); o.s4 = c4.out; o.e4 = tacticOwned('elem_block') - e0; const c4b = __solo('carrier_core'); o.s4b = c4b.out && c4b.out.card;
        o.save = facilitySaveCollect().crob.prize.join(); return o; })()`);
    check('every win over a Carrier gives one energy card of its element, said on the screen, with its line ("Try my element sometime") after its line for losing; a rematch gives another; and no egg, with one follower', () => {
        same(JSON.stringify([rew.first && rew.first.energy, rew.en, rew.line, rew.said, rew.again && rew.again.energy, rew.en2]), '["core",1,1,true,"core",2]', 'the first win and the rematch'); same(JSON.stringify(rew.egg), '[null,1,false]', 'no egg waiting, one follower, no egg box');
    });
    check('the first win over a robot at stage 3 gives its tactic card, the first at stage 4 its MODIFY card, once each (the Core Carrier: QUAKE, then ELEMENTAL BLOCK), kept in the save; its CHALLENGE? card names the card while it is owed', () => {
        same(JSON.stringify([rew.first.card, rew.s3 && rew.s3.card, rew.q3, rew.s3b, rew.q3b, rew.s4 && rew.s4.card, rew.e4, rew.s4b]), '[null,"quake",1,null,1,"elem_block",1,null]', 'none at stage 1; QUAKE once at 3; ELEMENTAL BLOCK once at 4');
        same(rew.save, 'carrier_core:3,carrier_core:4', 'the save'); ok(/STAGE 3 OF 4/.test(rew.card3) && !/SHARDS|A WIN/.test(rew.card3), 'the Toxic Carrier\'s challenge at stage 3 (its stage, and no pay since the two bars of 2026-11-17lg): ' + rew.card3);
    });
    check('the picks are cards the game has, of the robot\'s own element, a MODIFY card at stage 4 where its element has one (flux has none: PHASE SWAP, an ACTION card); Brak has none (GROUND has no tactic card)', () => {
        same(rew.types, 'fire:on_a_roll/action/fire,inferno_lash/modify/fire | ice:mark/action/ice,shatter_tc/modify/ice | core:quake/action/core,elem_block/modify/core | toxic:contagion/action/toxic,corrode/modify/toxic | electric:static_field/action/electric,amped/modify/electric | flux:void_pull/action/flux,phase_swap_tc/action/flux | suds:undertow/action/water,riptide/modify/water | outofoffice:mend/action/blossom,bloom_burst/modify/blossom', 'each pick: its card, type and element');
    });
    const Y = await boot(Q); Y.run(`${HOOK} globalThis.__solo = ${Z.run('String(__solo)')};`);
    const solo = Y.J(`(function(){ const o = { fire: [], ice: [], brak: [] }, row = id => { const r = __bot(id), U = circuitLineup(r), D = circuitDeckOf(id); return [circuitStageOf(r), U.forms.join('+'), U.level, D.energy.length, D.tactics.length].join(':'); };
        o.arena0 = circuitArenaStage(); const sh = [];
        for (const [k, id] of [['fire', 'carrier_fire'], ['ice', 'carrier_ice'], ['brak', 'brak']]) { for (let n = 0; n < 5; n++) { o[k].push(row(id)); const w = __solo(id); sh.push(w.out ? w.out.shards : null); if (n === 1) o[k + '2'] = w.forms + '/' + w.deck; if (n === 0) o[k + 'E'] = w.out && w.out.energy; } o[k + 'Card'] = [tacticOwned(k === 'fire' ? 'on_a_roll' : 'mark'), tacticOwned(k === 'fire' ? 'inferno_lash' : 'shatter_tc')]; }
        o.sh = sh.join(); o.en = [__given.fire, __given.ice, __given.ground].join(); o.arena1 = circuitArenaStage(); o.others = [circuitStageOf('carrier_core')].join();
        circuitPrompt(__bot('carrier_fire')); o.card = String(_ci.el.innerHTML); circuitPrompt(null); o.save = facilitySaveCollect().crob; o.eggs = [circuitEggPending(), [...elementsHad].join()]; facilitySaveWrite(); return o; })()`);
    check('Toasty, the Ice Carrier and Brak have four stages, EACH ON ITS OWN: stage 1\'s tactic cards what each had (Brak one more HEAVY BLOW, 2026-12-20); each win moves that one up; +2 levels a stage, its deck about half energy and half tactic cards, a card or two more a stage (2026-12-20; it was two tactic cards more over 10 energy), forms of its element up to three; stage 4 stays; the arena\'s stage is not touched', () => {
        same(solo.fire.join(' '), '1:quillstone+embercowl:4:10:10 2:quillstone+embercowl:6:10:11 3:quillstone+embercowl:8:11:12 4:quillstone+embercowl+thermite:10:12:13 4:quillstone+embercowl+thermite:10:12:13', 'Toasty');
        same(solo.ice.join(' '), '1:maw+rimestar:6:10:10 2:maw+rimestar:8:10:11 3:maw+rimestar+igloo:10:11:12 4:maw+rimestar+igloo:12:12:13 4:maw+rimestar+igloo:12:12:13', 'the Ice Carrier');
        same(solo.brak.join(' '), '1:dustjaw+adobe+dustfeeler:7:10:10 2:dustjaw+adobe+dustfeeler:9:10:11 3:dustjaw+adobe+dustfeeler:11:11:12 4:dustjaw+adobe+dustfeeler:13:12:13 4:dustjaw+adobe+dustfeeler:13:12:13', 'Brak');
        same(solo.fire2 + ' | ' + solo.ice2, 'quillstone:6,embercowl:6/11 | maw:8,rimestar:8/11', 'what came out at stage 2, and the deck in the battle'); same([solo.arena0, solo.arena1, solo.others].join(), '1,1,1', 'the arena');
    });
    check('their wins pay ◆10, ◆20, ◆30, ◆40, ◆40 by that robot\'s stage, an energy card each win (Brak\'s GROUND card too: its GROUND egg, given first, makes GROUND\'s cards found), the stage 3 and 4 cards once (Brak none); their CHALLENGE? card says the stage and the pay; all kept in the save', () => {
        same(solo.sh, '10,20,30,40,40,10,20,30,40,40,10,20,30,40,40', 'the shards'); same(solo.en, '5,5,5', 'energy cards'); same([solo.fireE, solo.iceE, solo.brakE].join(), 'fire,ice,ground', 'the first win\'s energy card');
        ok(/STAGE 4 OF 4 \u00b7 BEATEN<\/i><h3>TOASTY</.test(solo.card), 'Toasty\'s challenge (its stage and BEATEN over its name; no pay since the two bars of 2026-11-17lg): ' + solo.card);
        same(JSON.stringify(solo.save.stages), '{"carrier_fire":4,"carrier_ice":4,"brak":4}', 'the stages saved'); same(solo.save.prize.join(), 'carrier_fire:3,carrier_fire:4,carrier_ice:3,carrier_ice:4', 'the cards saved'); same(JSON.stringify(solo.eggs), '[null,"ground"]', 'no Carrier egg; Brak\'s GROUND egg given');
    });
    const YS = { [SAVE]: Y.store.getItem(SAVE) }, YL = await boot(Q, Object.assign({}, YS));
    const oldS = JSON.parse(YS[SAVE]); delete oldS.crob.stages; delete oldS.crob.prize; const YO = await boot(Q, { [SAVE]: JSON.stringify(oldS) });
    const badS = JSON.parse(YS[SAVE]); badS.crob.stages = { carrier_fire: 9, carrier_ice: 'x', brak: 3, carrier_core: 4, nobody: 2 }; badS.crob.prize = ['carrier_fire:3', 'carrier_fire:7', 5, 'nobody:3']; const YB = await boot(Q, { [SAVE]: JSON.stringify(badS) });
    check('loaded, each is at its stage and its cards are not given twice; a save from before the stages (no `stages`, no `prize`) loads every one at stage 1; a malformed one loads what makes sense (a stage out of range or of an arena robot: 1)', () => {
        const st = "['carrier_fire', 'carrier_ice', 'brak', 'carrier_core'].map(id => circuitStageOf(id)).join() + '|' + Object.keys(_ci.rec.prize).join()";
        same(YL.J(st), '4,4,4,1|carrier_fire:3,carrier_fire:4,carrier_ice:3,carrier_ice:4', 'loaded'); same(YO.J(st), '1,1,1,1|', 'the save from before'); same(YB.J(st), '1,1,3,1|carrier_fire:3', 'the malformed one');
    });
    const T = await boot('?hexfloor&battles=cards&instinct');
    const tut = T.J(`(function(){ const o = { on: circuitTutorialOn() }; _ci.rec.stages.carrier_fire = 3; o.stage = circuitStageOf('carrier_fire'); const r = __bot('carrier_fire'); o.won = circuitWon(r, null); o.wonTut = circuitWon(r, { tut: true }); o.after = _ci.rec.stages.carrier_fire; delete _ci.rec.stages.carrier_fire;
        circuitPrompt(r); o.card = String(_ci.el.innerHTML); circuitPrompt(null); o.deck = circuitDeckOf('carrier_fire').tactics.length; return o; })()`);
    check('in the Circuit\'s tutorial nothing of this: a Carrier is at stage 1 whatever its record, a win there pays no shards, energy card or stage, and its CHALLENGE? card says no stage (its two egg battles: tests/circuittutorial.js, unchanged)', () => {
        same(JSON.stringify([tut.on, tut.stage, tut.won, tut.wonTut, tut.after, tut.deck]), '[true,1,null,null,3,10]', 'the tutorial on: stage 1, nothing paid, nothing moved, its deck of 10'); ok(!/STAGE/.test(tut.card) && !/SHARDS/.test(tut.card), 'its card: ' + tut.card);
    });

    group('EACH STYLE PLAYS ITS CARDS (the robots by the player\'s rules: the same battle, deck, hand, energy and Instinct as the other robots\')');
    const P = await boot(Q);
    const play = P.J(`(function(){ const out = {}; _ci.rec.stage = 4; for (const q of circuitArenaRobots()) q.full = 3;
        for (const f of followers) { f.health = f.maxHealth = 1e6; }
        for (const id of '${IDS}'.split(',')) { const o = out[id] = { threw: '' }; try { const q = __challenge(id); o.n = q.forms.length; for (const f of q.forms) f.health = f.maxHealth = 1e6; const R = _cb.rob; R.inst.level = Math.max(R.inst.level, 3);   /* (its hand at level 3 from the start: this play-through is of its cards being played without an error, not of its Instinct's pace, which the archetypes slowed, 2026-12-29: at its own pace, with yours only blocking and standing, a Carrier played no card at all in nine rounds about 1 run in 6) */ o.style = R.style; o.deck = (R.en.pool.length + R.en.hand.length + [...R.en.on.values()].reduce((n, L) => n + L.length, 0)) + ':' + (R.tc.pool.length + R.tc.hand.length);   /* (its energy, in its deck, its bank and on its forms, and its cards) */
                let rounds = 0; o.statuses = new Set(); for (let k = 0; k < 9 && cardBattleActive(); k++) { for (let i = 0; i < 400 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing); i++) __step(); try { _cbOrder(followers.find(f => !f.dead && _cb.squad.indexOf(f) >= 0 && !cardBattleBlockTired(f)), 'block');   /* (another each round: no block twice in a row, 2026-12-25) */ cardBattleEndTurn(); } catch (e) {} for (let i = 0; i < 1500 && (i < 6 || !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing)); i++) { __step(); for (const f of followers) { if (f.poisoned > 0) o.statuses.add('poison'); if (f.stunned > 0) o.statuses.add('stun'); if (f.blinded > 0) o.statuses.add('blind'); if (f.glitched > 0) o.statuses.add('glitch'); } } rounds = _cb.round; }
                o.rounds = rounds; o.played = [...new Set(R.played.map(p => p.id))].sort().join(); o.cards = R.played.length; o.surge = id === 'carrier_electric' ? R.played.every(p => (R.surges || []).indexOf(p.round) >= 0 || p.id === 'capacitor' || p.id === 'kindle') : null; o.inst = R.inst.level + R.inst.ticks > 0; o.statuses = [...o.statuses].sort().join(); o.on = cardBattlePhase();
                __win(q); o.stage = circuitArenaStage(); } catch (e) { o.threw = String(e && e.stack || e).slice(0, 400); try { cardBattleEnd(); cardBattleReset(); } catch (x) {} } }
        return out; })()`);
    for (const id of IDS.split(',')) check(id + ' at stage 4: three forms, a deck of 12 energy and 13 tactic cards (2026-12-20; it was 10 and 10), nine rounds (one of yours blocking, the rest standing) without an error, cards played from its hand', () => {
        const o = play[id]; same(o.threw, '', 'it threw'); same([o.n, o.deck].join(), '3,12:13', 'its forms and deck'); ok(o.rounds >= 6, 'rounds played: ' + o.rounds); ok(o.played.length > 0, 'it played no card in ' + o.rounds + ' rounds'); if (id === 'carrier_core') ok(o.cards >= 3, 'the Core Carrier sat on its cards: ' + o.cards + ' played in ' + o.rounds + ' rounds with yours standing off (THE LINE COMES UP, 2026-12-28: 6 or more in 22 fights measured; it was as few as none)');
        console.log('         (' + o.style + ' played: ' + o.played + '; statuses on yours: ' + (o.statuses || 'none') + ')');
    });
    check('the CHANNELER plays cards and casts only in the rounds it surges (but CAPACITOR and KINDLE, by a form that could not strike, 2026-12-26) (EVERY ROBOT A GAME PLAN, 2026-12-20: once its battery can pay for its Ultimate, or after 3 rounds of saving; it was every third round); the robots earn Instinct as the others do', () => {
        same(play.carrier_electric.surge, true, 'a card or a cast in a round it saved');
        ok(IDS.split(',').some(id => play[id].inst), 'no Instinct earned by any');
    });
    const unit = P.J(`(function(){ const o = {}, a = { x: 0, y: 0 }, mk = (x, y, more) => Object.assign({ x, y, health: 50, maxHealth: 100, level: 5 }, more || {}); const hd = _cbHexDist, pk = _cbFoePreyOk, ch = _cbCanHit; _cbHexDist = (p, q) => Math.round(Math.hypot(p.x - q.x, p.y - q.y)); _cbFoePreyOk = () => true; _cbCanHit = () => false;
        try { const A1 = mk(1, 0), B1 = mk(2, 0), C1 = mk(9, 0); o.stray = _ccStray(a, [A1, B1, C1]) === C1; o.strayAlone = _ccStray(a, [A1]) === null;
            const S1 = mk(1, 0, { level: 9, stunned: 30 }), S2 = mk(2, 0, { level: 7 }), S3 = mk(3, 0, { level: 3 }); o.strong = _ccStrong(a, [S3, S1, S2]) === S2; o.strongAll = _ccStrong(a, [S1]) === S1;
            const P1 = mk(1, 0, { toxicWeakened: 60 }), P2 = mk(5, 0), P3 = mk(3, 0, { slowed: 10 }); o.spread = _ccSpread(a, [P1, P2, P3]) === P2; o.spreadNone = _ccSpread(a, [P1, P3]) === null;
            const H = mk(4, 0); o.avenge = _ccAvenge(Object.assign({}, a, { _cbHitBy: H }), [A1, H]) === H; o.avengeNone = _ccAvenge(a, [A1]) === null; o.avengeGone = _ccAvenge(Object.assign({}, a, { _cbHitBy: H }), [A1]) === null;
        } finally { _cbHexDist = hd; _cbFoePreyOk = pk; _cbCanHit = ch; } return o; })()`);
    check('whom each style goes for: the TRICKSTER the one of yours farthest from its nearest ally; the CHANNELER the strongest not stunned; BLIGHT one with no harmful status; the BULWARK the one that struck it last (else, each, the battle\'s own choice)', () => {
        same(JSON.stringify(unit), JSON.stringify({ stray: true, strayAlone: true, strong: true, strongAll: true, spread: true, spreadNone: true, avenge: true, avengeNone: true, avengeGone: true }), 'the picks');
    });
    const P2 = await boot(Q);   // (a game of its own: nothing left over from the rounds above)
    const acts = P2.J(`(function(){ const o = {}; const sq = followers.filter(f => !f.dead);
        const fight = (id, stage) => { _ci.rec.stage = stage; const q = __challenge(id); for (const f of q.forms.concat(sq)) f.health = f.maxHealth = 1e6; for (let i = 0; i < 400 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing); i++) __step(); return [q, _cb.rob]; };
        /* its plan made again with this hand until the card is some form's turn (a form's block roll may take its turn instead), then that form's slot, as the battle calls it */
        const plan = (R, card, el, pre) => { for (let k = 0; k < 40; k++) { R.tc.pool = [card]; R.tc.hand = []; R.en.pool = []; R.en.hand = [el, el, el];   /* (not enough for an Ultimate, 4 since 2026-12-25) */ if (pre) pre(); const rf = DECK_RULE.refresh; DECK_RULE.refresh = false; try { _cbFoePlan(); } finally { DECK_RULE.refresh = rf; }   /* (a hand set by hand, to see the card played: the round's refresh, A FRESH HAND EVERY ROUND, 2026-12-27, is set aside for it; tests/onehand.js checks the refresh) */ for (const [a, pl] of R.plays) if (pl.act === card) return [a, pl]; } return [null, null]; };
        const at = f => { const s = _cb.slots.get(f); return s.x.toFixed(2) + ',' + s.y.toFixed(2); };
        /* the hexes between two fighters, set for the check (a battle begins with the two sides four hexes and more apart): yours 0 and 1 one and two hexes from every form, yours 0 and 1 beside each other, anyone else far */
        const hd = _cbHexDist, near = (p, q) => { const ip = sq.indexOf(p), iq = sq.indexOf(q); if (ip >= 0 && iq >= 0) return ip + iq === 1 ? 1 : 7; const i = ip >= 0 ? ip : iq; return i === 0 ? 1 : i === 1 ? 2 : 7; };
        try { let [q, R] = fight('carrier_toxic', 4); _cbHexDist = near; let [a, pl] = plan(R, 'noxious_cloud', 'toxic', () => { for (const f of sq) f.poisoned = 0; });
            o.cloud = !!a && a.element === 'toxic'; o.cloudWord = a ? circuitCardsSlot(a, _cb.foePlan.get(a).prey, false) : null; o.cloudHit = sq[0].poisoned > 0 && sq[1].poisoned > 0 && sq.slice(2).every(f => !(f.poisoned > 0));
            o.ticks = sq[0].poisonDamage > 0; o.spent = R.tc.used.concat(R.tc.pool).indexOf('noxious_cloud') >= 0 &&   /* (its deck near empty here: REFILLED, back in it, js/cardburn.js) */ R.played.some(p => p.id === 'noxious_cloud');
            [a, pl] = plan(R, 'contagion', 'toxic', () => { for (const f of sq) f.poisoned = f === sq[0] ? 600 : 0; }); o.contagion = !!a && pl.tgt === sq[0]; if (a) { circuitCardsSlot(a, _cb.foePlan.get(a).prey, false); o.contagion = o.contagion && sq[1].poisoned > 0 && sq.slice(2).every(f => !(f.poisoned > 0)); }
            _cbHexDist = hd; __win(q);
            [q, R] = fight('carrier_electric', 4); _cbHexDist = near; o.noJolt = !CIRCUIT_DECKS.carrier_electric.stages.some(S => S.tactics.static_field) && applyGlitch(sq[0], 60) === false;
            const B = q.forms[0], surge = (onB, back) => { R.tc.pool = []; R.en.pool = []; R.tc.used = []; R.en.used = []; R.tc.hand = ['amped', 'attune']; R.en.hand = []; for (const f of q.forms) R.en.on.delete(f); R.en.on.set(B, Array(onB).fill('electric')); R.save = { form: B, since: _cb.round - back }; _cbFoePlan(); return [...R.plays.values()].some(p => p.mods.length || p.cast); };   /* (its battery its Brawler, set for the check) */
            { const ch = _cbCanHit; _cbCanHit = () => true;   /* (every one of yours in its reach, for the check) */ try { o.saves = [surge(_ccUltCost(B) - 1, 0), surge(_ccUltCost(B), 0), surge(1, 3)].join(); } finally { _cbCanHit = ch; } } _cbHexDist = hd; __win(q);
            [q, R] = fight('carrier_flux', 1); { const f0 = q.forms[0], mine = sq.filter(f => _cb.squad.indexOf(f) >= 0); for (let k = 0; k < 3; k++) { const t = _ccStray(f0, mine) || mine[0], d = _cbHexDist(f0, t); if (d <= 4) break; const c = _cbSq(t); cardBattlePull(f0, c[0], c[1], d - 3, true); for (let i = 0; i < 200; i++) __step(); } o.pullSet = _cbHexDist(f0, _ccStray(f0, mine) || mine[0]); }   /* (its form stepped to within the card's 4 hexes of the one of yours it goes for, still out of its reach) */ { const pg = _ccPullGain; _ccPullGain = () => true; try { [a, pl] = plan(R, 'void_pull', 'flux'); } finally { _ccPullGain = pg; } } o.pull = !!a;   /* (whether its pull takes yours away from its friends is the battle's geometry here: that rule is checked in tests/cardbattle.js, TRICKSTER) */ if (a) { const t = pl.tgt, b0 = at(t), d0 = _cbHexDist(a, t); o.pullAim = t === _cb.foePlan.get(a).prey && d0 <= 4 && !_cbCanHit(a, t, 'basic'); o.pullWord = circuitCardsSlot(a, t, false); o.blind = t.blinded > 0; for (let i = 0; i < 200; i++) __step(); o.movedYours = at(t) !== b0 && _cbHexDist(a, t) < d0; } __win(q);
            [q, R] = fight('carrier_core', 4); const forms = q.forms.slice(); forms[0].health = forms[0].maxHealth * 0.3; R.tc.pool = []; _cbFoePlan(); o.hurt = forms.map(f => _cb.foePlan.get(f).u).join(); __win(q);
        } catch (e) { o.threw = String(e && e.stack || e).slice(0, 500); try { cardBattleEnd(); cardBattleReset(); } catch (x) {} } finally { _cbHexDist = hd; } return o; })()`);
    check('the new ACTION cards on the robots\' side, each its form\'s turn as MARK is, paid from its energy: BLIGHT\'s NOXIOUS CLOUD poisons every one of yours within 2 hexes of its toxic form and no other (the followers\' own poison, with a tick of damage), CONTAGION those beside a poisoned one; the CHANNELER plays nothing while its battery is a card short of its Ultimate, and its cards once it holds it, or after 3 rounds of saving (2026-12-20; it was every third round) (JOLT is not in its deck: a GLITCH takes on no follower); the TRICKSTER\'s VOID PULL blinds its prey out of reach and drags it nearer', () => {
        same(acts.threw || '', '', 'it threw'); same(JSON.stringify([acts.cloud, acts.cloudWord, acts.cloudHit, acts.ticks, acts.spent]), '[true,"NOXIOUS CLOUD",true,true,true]', 'NOXIOUS CLOUD: a toxic form\'s, its turn\'s word, yours in its hexes poisoned, the poison has a tick, the card used');
        same(acts.contagion, true, 'CONTAGION'); same(JSON.stringify([acts.noJolt, acts.saves]), '[true,"false,true,true"]', 'no JOLT in its decks (a glitch takes on no follower); saving a card short, its surge at its Ultimate\'s cost, its surge after 3 rounds');
        ok(acts.pullSet >= 2 && acts.pullSet <= 4, 'the check\'s set-up: its form ' + acts.pullSet + ' hexes from its prey'); same(JSON.stringify([acts.pull, acts.pullAim, acts.pullWord, acts.blind, acts.movedYours]), '[true,true,"VOID PULL",true,true]', 'VOID PULL: planned, on its prey out of reach within 4 hexes, its turn\'s word, blinded, pulled nearer');
    });
    check('the BULWARK\'s most hurt form (under half its health, one of yours able to come at it) is set to block and the other two to strike', () => { same(acts.hurt, '-1,1,1', 'their blocks, by its plan'); });


    group('NONE HELD IS PREY (2026-12-21; the owner, of the ICE CARRIER: "the playing out of the orders, it\'ll like freeze up [...] the turns are skipping")');
    const H = await boot(Q, null, 1);
    const held = H.J(`(function(){ const o = { threw: '' }; try {
        _ci.rec.stage = 4; const q = __challenge('carrier_ice'); const mine = _cb.squad.filter(f => f && !f.dead), maw = q.forms[0];
        for (const f of followers) f.health = f.maxHealth = 1e6; for (const f of q.forms) f.health = f.maxHealth = 1e6;
        for (let i = 0; i < 400 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing); i++) __step();
        /* every one of yours but the first held inside its FROST MAW, as its ABSOLUTE ZERO leaves them (js/elements.js) */
        const free = mine[0], inside = mine.slice(1); for (const f of inside) { f._swallowedBy = maw; f.untargetable = true; f.stunned = 1e6; }
        o.n = inside.length; o.preyOk = inside.map(f => q.forms.some(a => _cbFoePreyOk(a, f))).join(); o.freeOk = q.forms.some(a => _cbFoePreyOk(a, free)); o.yours = _ccYours().length;
        for (const f of inside) { f._swallowedBy = null; f.untargetable = false; f.stunned = 0; }
        /* then the fight itself, 16 rounds or more, till its second hold (40 at most: which of its forms gets the energy varies with the dice), everyone too tough to fall: its FROST MAW's ABSOLUTE ZERO swallows yours (twice in such a fight, measured), and no form of it may stand out a whole
           turn (foeMax) with no walk, cast or blow of its own: one that went for a follower inside the Maw did, its blow never landing (4 to 6 times in such a fight before the fix) */
        CARD_BATTLE.oneHand = false; _cb.rob.en.supply = null;   /* (its energy without end here: a fight this long outlasts any deck, ENERGY FROM THE DECK, 2026-12-25) */
        o.zero = 0; o.stood = 0; o.most = 0; let last = null, n = 0;
        const seen = new Map();   /* (SAFE AFTER RELEASE: each of yours, held or not as each of your turns begins) */
        const holds = () => Math.max(0, ...[...seen.values()].map(L => (L.join('').match(/1+/g) || []).length));
        for (let k = 0; k < 40 && (k < 16 || holds() < 2) && cardBattleActive(); k++) { for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing); i++) __step(); if (!cardBattleActive()) break;
            for (const f of _cb.squad) if (f && !f.dead) { if (!seen.has(f)) seen.set(f, []); seen.get(f).push(f._swallowedBy ? 1 : 0); }
            for (const f of _cb.squad.filter(f => f && !f.dead)) { try { _cbOrder(f, 'basic'); } catch (e) {} } try { cardBattleEndTurn(); } catch (e) {}
            for (let i = 0; i < 6000 && (i < 6 || !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing)) && cardBattleActive(); i++) { __step(); const T = _cb.turn, a = T && T.who === 'foe' && T.a && !T.walk && !T.cast && !T.lost && !T.field && !T.hit ? T.a : null;
                if (a && a === last) n++; else { if (n >= CARD_BATTLE.foeMax - 2) o.stood++; last = a; n = 0; } o.most = Math.max(o.most, n); } }
        o.gaps = []; for (const L of seen.values()) { const w = L.join(''); for (const m of w.matchAll(/1(0+)(?=1)/g)) o.gaps.push(m[1].length); } o.safe = CARD_ULT.safeTurns;   /* (the turns free between two holds) */
        o.zero = holds();   /* (the holds, counted on the one held most: the battle's log is cut to its last lines) */ o.foeMax = CARD_BATTLE.foeMax;
        for (const f of mine) { f._swallowedBy = null; f.untargetable = false; f.stunned = 0; } __win(q); } catch (e) { o.threw = String(e && e.stack || e).slice(0, 400); } return o; })()`);
    check('one of yours held inside a robot\'s form (ABSOLUTE ZERO) is no form\'s prey nor in its plan; one not held still is', () => {
        same(held.threw, '', 'it threw'); ok(held.n >= 1, 'none held'); same(held.preyOk, held.preyOk.split(',').map(() => 'false').join(), 'a held one is prey'); same(held.freeOk, true, 'the free one is prey'); same(held.yours, 1, 'the robot\'s plan sees (_ccYours)');
    });
    check('a fight of 16 rounds or more with the ICE CARRIER at stage 4, everyone too tough to fall: no form of it stands out a whole turn (foeMax) with no blow of its own landing', () => {
        same(held.threw, '', 'it threw'); ok(held.zero >= 2, 'ABSOLUTE ZERO cast ' + held.zero + ' times: the fight no longer tests it'); console.log('         (ABSOLUTE ZERO ' + held.zero + ' times; the longest stand ' + held.most + ' steps, foeMax ' + held.foeMax + ')'); same(held.stood, 0, 'turns stood out to the end');
    });
    check('SAFE AFTER RELEASE (the owner, 2026-12-21: "Safe after release"): one let go by ABSOLUTE ZERO is not swallowed again in the round it is let go nor the next (CARD_ULT.safeTurns 2): between two holds, its turns free are 3 or more (it was 1: swallowed again the round it came out, for good)', () => {
        same(held.threw, '', 'it threw'); console.log('         (turns free between holds: ' + (held.gaps.join(', ') || 'no second hold') + ')'); same(held.safe, 2, 'safeTurns'); ok(held.gaps.length >= 1, 'no second hold: the fight no longer tests it'); ok(held.gaps.every(g => g >= held.safe + 1), 'held again too soon: ' + held.gaps.join());
    });
    console.log(failures ? `\n${failures} FAILING` : '\nALL PASS');
    failLoudExit(failures);
})().catch(failLoudCatch);
