// THE CIRCUIT'S TUTORIAL (js/circuittutorial.js; docs/FACILITY-CIRCUIT.md §0, §4 R6). ASKED (the owner, 2026-12-05): "let's try to work on the new tutorial, and it's going to take place, it's
// going to be the way we implement the new hexagon tile map. It'll be hosted there, and it will bridge the gap between the two games, making it whole"; "Old facility + Circuit"; "Beat by beat";
// the first follower at level 8. Then the Carriers' eggs (2026-12-06: "the carriers are the ones that give you followers"; "Move it after battle 2", "Split across both", "Beat a Carrier, get its
// egg", "It spends an energy card"; 2026-12-11: "Fire, then the next", "Your choice", "Match your follower"; 2026-12-12: "Let's build out the tutorial more the carriers reward followers").
// Checked: with &tutorial=skip the hexagon floor as it was (three followers, the Main Hallway). A new game on the hexagon floor: no follower, no blackout, no class picker, no cards screen; you by
// the Crystal, its opening lines in order, the walk hint on screen only, the quest box; the lit ring; there, once the lines are read, three creatures hop out of the Crystal, one of each class, in
// none of your lists and held from the followers' AI; one hops over and lands by you: yours at level 8, unevolved, the other two back into the Crystal and gone. No evolve before battle 1. Battle 1:
// the Fire Carrier's one egg at your follower's level against your one follower; won, its box with the three classes (walked away from, it closes, the Carrier waiting where it is); the class chosen,
// a fire egg at that level hops to you. Battle 2: the Ice Carrier's two eggs against your two followers, one evolved by an energy card as round 2 begins; won, its egg. Then, at the Crystal, "Feed it
// this." and CHOOSE ITS EVOLUTION with the Crystal's cards; the form chosen; "Better...". Saved and loaded at each beat; old saves (the superseded evolve, the old end, no record) handled. In a real
// browser (no Chromium: it says so and passes) the opening, the pick and battle 1's egg drawn, with no error.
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

// a game in a sandbox: `pre` runs before the game starts (to watch what the start calls), `store` is the storage it starts with
async function boot(search, store, pre) {
    const sb = makeBrowserSandbox(store || {}); sb.location.search = search || '';
    const context = vm.createContext(sb);
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run(`globalThis.__runStart = 0; { const e = equipRunStart; equipRunStart = function () { __runStart++; return e.apply(this, arguments); }; } ${pre || ''}
        gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;
        globalThis.__tick = function (n, npc) { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); if (npc) actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); } };
        globalThis.__at = function (s) { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        globalThis.__ctLines = function () { return dialogueLines().filter(l => /^ctut/.test(l.group || '')).map(l => l.who + ':' + l.text); };
        globalThis.__challenge = function (id) { CARD_BATTLE.force3d = true; dialogueClear(); const r = circuitRobots().find(q => q.id === id); __at(_ctStand(r.x + 1.5, r.y)); circuitChallenge(id); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) { frame++; facilityTutorialTick(); } return r; };   // (a Carrier challenged from by it, its battle begun: NOT IN HERE leads you out first)
        globalThis.__win = function (r) { r.forms.forEach(f => { f.health = 0; f.dead = true; }); for (let i = 0; i < 5; i++) { frame++; facilityTutorialTick(); } cardBattleEnd(); for (let i = 0; i < 5; i++) { frame++; facilityTutorialTick(); } };   // (every form of it down: the Circuit's win, then the battle ended)`);
    return { run, J, store: sb.localStorage };
}
const SAVE = 'conduit_fp_save';
// a new game played to the pick: at the ring, the lines read, the three out, one picks you (the dice fixed)
function toPick(G, rnd) {
    G.run(`CIRCUIT_TUTORIAL.rnd = (function () { const q = ${JSON.stringify(rnd)}; let i = 0; return function () { return q[i++ % q.length]; }; })();
        __at(circuitTutorialSpots().stage); __tick(1); dialogueClear(); __tick(1); dialogueClear();
        globalThis.__pk = null; { const o = _ctPicked; _ctPicked = function (p) { __pk = { d: Math.hypot(p.x - player.x, p.y - player.y), role: p.role, stand: facilityStandOk(p.x, p.y) }; return o(p); }; }
        for (let i = 0; i < 400 && circuitTutorialBeat() === 'three'; i++) __tick(1, true);`);
}

(async () => {
    const L = (await boot('')).J('CIRCUIT_TUTORIAL.lines');

    group('WITH &tutorial=skip: THE GAME AS IT WAS');
    // (Retired 2026-12-12: the old ground floor is the capsule's, frozen (capsule/README.md); the check that the old floor has no beat and its old tutorial is gone with it.)
    const SKIP = await boot('?hexfloor&tutorial=skip');
    check('?hexfloor&tutorial=skip (a builder\'s switch): the hexagon floor as it was before: three followers, you in the Main Hallway\'s middle, no beat, no hint', () => {
        const r = SKIP.J(`(function(){ const s = hexFloorHallSpot(); return { beat: circuitTutorialBeat(), n: followers.length, at: !!s && Math.hypot(player.x - s[0], player.y - s[1]) < 0.01, hint: circuitTutorialHint(), dark: facilityBlackout() }; })()`);
        same(JSON.stringify(r), '{"beat":null,"n":3,"at":true,"hint":"","dark":false}', 'the start');
    });

    group('BEAT 1 · THE OPENING (a new game on the hexagon floor)');
    const G = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    check('it starts in the Crystal\'s hall with no one: no follower, no blackout, no class picker, no cards screen asked for; the beat is the opening', () => {
        const r = G.J(`({ beat: circuitTutorialBeat(), on: circuitTutorialOn(), n: followers.length, squad: partyMembers().length, dark: facilityBlackout(), picker: classPickerOpen, cards: __runStart, panel: typeof cardsPanelOpen !== 'undefined' && cardsPanelOpen })`);
        same(JSON.stringify(r), '{"beat":"open","on":true,"n":0,"squad":0,"dark":false,"picker":false,"cards":0,"panel":false}', 'the start');
    });
    check('the hall\'s spots: you start further from the Crystal than the lit ring, the three\'s row nearer still; each on ground you can stand on, clear of the furniture; you stand on the start', () => {
        const r = G.J(`(function(){ const S = circuitTutorialSpots(), d = s => Math.hypot(s[0] - crystal.x, s[1] - crystal.y), all = [S.start, S.stage].concat(S.row);
            return { order: d(S.start) > d(S.stage) && S.row.every(s => d(s) < d(S.stage)), stand: all.every(s => facilityStandOk(s[0], s[1]) && _ctClear(s[0], s[1])), apart: Math.min(Math.hypot(S.row[0][0] - S.row[1][0], S.row[0][1] - S.row[1][1]), Math.hypot(S.row[2][0] - S.row[1][0], S.row[2][1] - S.row[1][1])) > 0.5,
                you: Math.hypot(player.x - S.start[0], player.y - S.start[1]) < 0.01 }; })()`);
        same(JSON.stringify(r), '{"order":true,"stand":true,"apart":true,"you":true}', 'the spots');
    });
    check('the Crystal\'s opening, in order (the player\'s "?" after its first line); moving is taught by the hint on screen only (no line speaks of it); the quest box says where to go', () => {
        const r = G.J(`({ lines: __ctLines(), hint: circuitTutorialHint(), obj: objectiveCurrent() })`);
        same(r.lines.join(' | '), ['crystal:' + L.open[0], 'player:' + L.you, 'crystal:' + L.open[1], 'crystal:' + L.open[2]].join(' | '), 'the lines');
        ok(!r.lines.some(l => /\b(tap|walk|move)\b/i.test(l)), 'a line speaks of moving'); same(r.hint, 'TAP THE FLOOR TO WALK', 'the hint');
        same(r.obj && r.obj.key, 'ct:open', 'the quest box'); same(r.obj.title, 'THE CIRCUIT · STEP INTO THE LIGHT', 'its title');
    });
    check('the lit ring: ripples spread from it again and again while you are away from it', () => {
        const r = G.J(`(function(){ const S = circuitTutorialSpots(), n0 = elementEffects.length; let k = 0; const push = elementEffects.push; elementEffects.push = function (e) { if (e && e.type === 'ring' && Math.hypot(e.x - S.stage[0], e.y - S.stage[1]) < 0.01) k++; return push.apply(this, arguments); };
            __tick(80); elementEffects.push = push; return { k, beat: circuitTutorialBeat() }; })()`);
        ok(r.k >= 3, 'ripples in 80 frames: ' + r.k); same(r.beat, 'open', 'the beat (you never moved)');
    });
    check('at the ring the hint goes; while the Crystal is still talking nothing comes; with its lines read, the next beat', () => {
        const r = G.J(`(function(){ __at(circuitTutorialSpots().stage); __tick(5); const a = { beat: circuitTutorialBeat(), hint: circuitTutorialHint() }; dialogueClear(); __tick(1); return [a, { beat: circuitTutorialBeat(), lines: __ctLines() }]; })()`);
        same(JSON.stringify(r[0]), '{"beat":"open","hint":""}', 'at the ring, the lines unread'); same(r[1].beat, 'three', 'the lines read');
        same(r[1].lines.join(), 'crystal:' + L.three, 'the Crystal\'s line');
    });

    group('BEAT 2 · THE PICK');
    check('three creatures hop out of the Crystal to their row, one of each class (a Brawler, a Mage, a Technician), in none of your lists, never saved, held from the followers\' AI', () => {
        const r = G.J(`(function(){ __tick(2 * CIRCUIT_TUTORIAL.popEvery + CIRCUIT_TUTORIAL.hop + 10, true); const S = circuitTutorialSpots(), T = actors.filter(a => a._ctShow);
            const out = { n: T.length, roles: T.map(a => a.role).sort().join(), followers: followers.length, squad: partyMembers().length, saved: facilitySaveCollect().followers.length, flying: T.some(a => a._flight),
                atRow: T.every(a => S.row.some(s => Math.hypot(a.x - s[0], a.y - s[1]) < 0.01)), held: T.every(a => circuitTutorialHolds(a)), unevolved: T.every(a => !a.evolved), obj: objectiveCurrent().key };
            const a = T[0], x = a.x, y = a.y; for (let i = 0; i < 30; i++) { frame++; updateNPC(a); } out.still = a.x === x && a.y === y; return out; })()`);
        same(JSON.stringify([r.n, r.roles, r.followers, r.squad, r.saved, r.flying, r.atRow]), '[3,"brawler,camper,sniper",0,0,0,false,true]', 'the three, their classes, your lists, the save, landed in their row');
        same(JSON.stringify([r.held, r.still, r.unevolved, r.obj]), '[true,true,true,"ct:three"]', 'held from the AI, standing still, first forms, the quest box');
    });
    check('one hops over and picks you: it lands by you on ground you can stand on; it is yours (your followers, your squad) at level 8, unevolved, full health; the other two hop back into the Crystal and are gone', () => {
        G.run(`dialogueClear(); CIRCUIT_TUTORIAL.rnd = () => 0.5; globalThis.__pk = null; { const o = _ctPicked; _ctPicked = function (p) { __pk = { d: Math.hypot(p.x - player.x, p.y - player.y), stand: facilityStandOk(p.x, p.y) }; return o(p); }; }
            for (let i = 0; i < 400 && circuitTutorialBeat() === 'three'; i++) __tick(1, true);`);
        const r = G.J(`(function(){ const f = circuitTutorialPicked(); __tick(60, true); return { pk: __pk, beat: circuitTutorialBeat(), n: followers.length, mine: followers[0] === f, squad: partyMembers().indexOf(f) >= 0, level: f.level, evolved: f.evolved || null, hp: f.health === f.maxHealth,
            show: actors.filter(a => a._ctShow).length, gone: actors.filter(a => a.isFollower && a !== f && !a.isRival).length, held: circuitTutorialHolds(f) }; })()`);
        ok(r.pk, 'none picked you'); ok(r.pk.d <= 1.8, 'it landed ' + r.pk.d.toFixed(2) + ' tiles from you'); ok(r.pk.stand, 'it landed where it cannot stand');
        same(JSON.stringify([r.beat, r.n, r.mine, r.squad, r.level, r.evolved, r.hp]), '["carrier",1,true,true,8,null,true]', 'the beat (on to the Fire Carrier), yours, level, form, health');
        same(JSON.stringify([r.show, r.gone, r.held]), '[0,0,false]', 'the ones on show, the other two left in the world, the AI holding yours');
    });
    check('NO EVOLVE BEFORE BATTLE 1 (the owner, 2026-12-06: "Move it after battle 2"): no "Feed it this.", no FEED IT, no card from the Crystal; the line at the pick, then the way to the Fire Carrier; it stays in its first form; the save holds the beat and who picked you', () => {
        const r = G.J(`(function(){ const f = circuitTutorialPicked(), st = energyHeldElements().length; __tick(120, true); return { lines: __ctLines(), feed: dialogueLines().some(l => /^ctut:feed/.test(l.key || '')), ev: f.evolved || null, st, st1: energyHeldElements().length, gift: circuitTutorialGift(f).length, choose: circuitTutorialChoose(),
            opts: _sfEvolveOpts(f, energyHeldElements()).length, obj: objectiveCurrent().key, ob: [objectiveCurrent().body, objectiveCurrent().hint], hint: circuitTutorialHint(), save: facilitySaveCollect().ctut, uid: followerUid(f), stored: JSON.parse(localStorage.getItem('${SAVE}') || 'null') }; })()`);
        same(r.lines.join(' | '), 'crystal:' + L.picked + ' | crystal:' + L.go, 'the lines'); same(L.picked, 'It picked you. Good instinct. But nobody walks onto my stage in their first form.', 'the line at the pick (approved, the owner, 2026-12-12: "Keep all 3 sentences")');
        same(JSON.stringify([r.feed, r.ev, r.st, r.st1, r.gift, r.choose, r.opts]), '[false,null,0,0,0,false,0]', 'no box to feed it, its form, no card given, none after, the Crystal\'s cards, CHOOSE ITS EVOLUTION, its roster card\'s choices');
        same(JSON.stringify([r.obj, r.hint]), '["ct:carrier","CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM"]', 'the quest box, the hint'); same(r.ob.join(' / '), 'CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM. / ONE EGG AGAINST ONE. WALK UP TO IT AND TAP IT.', 'its words');
        same(JSON.stringify(r.save), JSON.stringify({ beat: 'carrier', uid: r.uid }), 'the save'); same(JSON.stringify(r.stored && r.stored.ctut), JSON.stringify(r.save), 'written to storage at the beat');
    });
    const storeCarrier = { [SAVE]: G.store.getItem(SAVE) };

    group('BATTLE 1 · THE FIRE CARRIER: EGGS, 1 AGAINST 1, AT YOUR FOLLOWER\'S LEVEL (the owner: "Fire, then the next", "Match your follower")');
    check('what it sends out in this beat: one egg of its own form\'s (QUILLSTONE\'s: a fire Brawler), at your first follower\'s level, none evolving; the Ice Carrier\'s is its own forms (not its match yet); its CHALLENGE? card says so', () => {
        const r = G.J(`(function(){ const R = id => circuitRobots().find(q => q.id === id), U = circuitLineup(R('carrier_fire')), I = circuitLineup(R('carrier_ice')); circuitPrompt(R('carrier_fire')); const txt = document.getElementById('circuitPrompt') ? document.getElementById('circuitPrompt').innerHTML : ''; circuitPrompt(null);
            return { U, I: [I.tut, I.eggs, I.forms.join()], lv: circuitTutorialPicked().level, txt }; })()`);
        same(JSON.stringify([r.U.forms, r.U.eggs, r.U.level, r.U.evolve, r.U.tut]), JSON.stringify([['quillstone'], true, r.lv, null, true]), 'the Fire Carrier\'s line-up'); same(r.lv, 8, 'your follower\'s level');
        same(r.I.join('|'), 'false|false|maw,rimestar', 'the Ice Carrier\'s, outside its match');
        ok(!r.txt || /SENDS OUT 1 EGG AT LEVEL 8: FIRE BRAWLER EGG · A WIN: ONE OF ITS EGGS/.test(r.txt), 'the CHALLENGE? card: ' + r.txt.slice(0, 200));
    });
    const b1 = G.J(`(function(){ const r = __challenge('carrier_fire'), f = circuitTutorialPicked(); return { on: cardBattleActive(), foes: _cb.foes.map(a => [a.isRival, a.evolved || null, a.level, a.element, a.role, a.circuitEggOf, a.circuitRobot].join()), squad: _cbSquad().filter(u => u && u.isFollower).length, mine: _cbSquad().indexOf(f) >= 0, rob: !!_cb.rob, ev: _cb.rob ? _cb.rob.evolve : 'none' }; })()`);
    check('challenged: a card battle with its one egg (unevolved, level 8, fire, a Brawler, of the robot\'s side) against your one follower; the robot\'s cards in play, nothing to evolve', () => {
        same(b1.on, true, 'the battle'); same(b1.foes.join(' / '), 'true,,8,fire,brawler,quillstone,carrier_fire', 'its egg'); same(JSON.stringify([b1.squad, b1.mine, b1.rob, b1.ev]), '[1,true,true,null]', 'your followers in it, yours among them, its cards, no egg to evolve');
    });
    const w1 = G.J(`(function(){ const r = circuitRobots().find(q => q.id === 'carrier_fire'), st = energyHeldElements().length; __win(r); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:gift:carrier_fire');
        return { beat: circuitTutorialBeat(), beaten: r.beaten, lines: dialogueLines().filter(l => l.who === 'robot').map(l => l.text), ch: B && B.choices.map(c => c.label + '|' + c.sub).join(), hold: B && B.hold, who: B && B.name, obj: [objectiveCurrent().key, objectiveCurrent().body, objectiveCurrent().hint].join(' / '), held: circuitTutorialHoldsRobot(r), save: circuitTutorialSave().beat, stored: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat }; })()`);
    const storeEgg1 = { [SAVE]: G.store.getItem(SAVE) };
    check('won: on to its egg; the Fire Carrier\'s line, then its box with BRAWLER, MAGE and TECHNICIAN, each a fire egg at level 8 (the owner: "Your choice"), waiting; it stays where it is; the quest box; saved at the beat', () => {
        same(JSON.stringify([w1.beat, w1.beaten, w1.save, w1.stored]), '["egg1",true,"egg1","egg1"]', 'the beat, beaten, the save, in storage');
        ok(w1.lines.indexOf("A deal's a deal. One of my eggs is yours. Pick its class.") > w1.lines.indexOf('Ha! You hit harder than you look. Take the pack. You earned it.'), 'its lines: ' + JSON.stringify(w1.lines));
        same(w1.ch, 'BRAWLER|◆ FIRE EGG · LV 8,MAGE|◆ FIRE EGG · LV 8,TECHNICIAN|◆ FIRE EGG · LV 8', 'the choices'); same(JSON.stringify([w1.hold, w1.who, w1.held]), '[true,"FIRE CARRIER",true]', 'it waits, its speaker, held where it is');
        same(w1.obj, "ct:egg1 / CHOOSE YOUR FIRE EGG'S CLASS. / TAP BRAWLER, MAGE OR TECHNICIAN.", 'the quest box');
    });
    G.run(`globalThis.__gift = function () { const B = [_dlgCur].concat(_dlgQueue).find(l => l && /^ctut:gift/.test(l.key || '')); return B ? B.choices.map(c => c.label).join() : null; };
        globalThis.__ob = function () { const o = objectiveCurrent(); return [o.key, o.body, o.hint].join(' / '); };`);
    const wa = G.J(`(function(){ const r = circuitRobots().find(q => q.id === 'carrier_fire'), x = r.x, y = r.y, back = [player.x, player.y]; __at(circuitTutorialSpots().stage); __tick(1); const a = { gift: __gift(), ob: __ob() }; __tick(900); a.still = r.x === x && r.y === y; a.gone = __gift();
        const C = CIRCUIT_TUTORIAL, dx = back[0] - r.x, dy = back[1] - r.y, d = Math.hypot(dx, dy) || 1; __at([r.x + dx / d * (C.talk - C.talkBack / 2), r.y + dy / d * (C.talk - C.talkBack / 2)]); __tick(1); a.edge = __gift(); __at(back); __tick(1); a.back = __gift(); a.obBack = __ob(); return a; })()`);
    check('walked away from the Fire Carrier: its box closes, the quest box says GO TALK TO THE FIRE CARRIER; it does not stroll off (15 seconds); within the margin still closed; back by it the box comes up again', () => {
        same(JSON.stringify([wa.gift, wa.gone, wa.still]), '[null,null,true]', 'the box away, a while later, the robot where it was');
        same(wa.ob, 'ct:egg1:talk / GO TALK TO THE FIRE CARRIER: IT HAS AN EGG FOR YOU. / IT WAITS WHERE YOU BEAT IT.', 'the quest box away');
        same(JSON.stringify([wa.edge, wa.back]), '[null,"BRAWLER,MAGE,TECHNICIAN"]', 'at the edge, back'); same(wa.obBack, w1.obj, 'the quest box back');
    });

    group('ITS EGG: YOUR CHOICE OF CLASS (follower 2)');
    const e1 = G.J(`(function(){ const st = energyCount('fire'), B = [_dlgCur].concat(_dlgQueue).find(l => l && /^ctut:gift/.test(l.key || '')), a = B.choices[1].fn(), mid = { hop: !!a._ctHop, held: circuitTutorialHolds(a) }; __tick(60, true);
        return { mid, n: followers.length, f: [a.role, a.level, a.evolved || null, followers.indexOf(a) >= 0, partyMembers().indexOf(a) >= 0, a.health === a.maxHealth, !!a._ctHop].join(), d: Math.hypot(a.x - player.x, a.y - player.y), stand: facilityStandOk(a.x, a.y), card: energyCount('fire') - st, sac: energySacrificeOn(),
            beat: circuitTutorialBeat(), lines: __ctLines(), hint: circuitTutorialHint(), obj: __ob(), save: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat, nsaved: JSON.parse(localStorage.getItem('${SAVE}')).followers.length, gift: __gift(), held: circuitTutorialHoldsRobot(circuitRobots()[0]) }; })()`);
    const storeNext = { [SAVE]: G.store.getItem(SAVE) };
    check('MAGE chosen: a fire egg, a Mage, at level 8, unevolved, yours and in your squad; it hops from the Carrier to you (held from the AI on the way) and lands by you; with EVOLVING BY SACRIFICE its fire card comes with it into your stock, as any egg of an element\'s does', () => {
        same(JSON.stringify(e1.mid), '{"hop":true,"held":true}', 'on its hop'); same(e1.n, 2, 'your followers'); same(e1.f, 'sniper,8,,true,true,true,false', 'its class, level, form, yours, in the squad, full health, landed');
        ok(e1.d <= 2.6 && e1.stand, 'it landed ' + e1.d.toFixed(2) + ' tiles from you, standing: ' + e1.stand); same(JSON.stringify([e1.sac, e1.card]), '[true,1]', 'sacrifice on, its fire card');
    });
    check('then on to the next Carrier: the Crystal\'s line, the hint and quest box to the Ice Carrier in the Experiment Lab; the Fire Carrier\'s box gone and it free to stroll; saved at the beat, both followers in the save', () => {
        same(e1.lines.join(' | '), '', 'no line (the Crystal\'s line 3 cut, the owner, 2026-12-12: the quest box points the way)'); same(L.next, undefined, 'the cut line is gone from the code'); same(JSON.stringify([e1.beat, e1.hint, e1.gift, e1.held, e1.save, e1.nsaved]), '["next","CHALLENGE THE ICE CARRIER IN THE EXPERIMENT LAB",null,false,"next",2]', 'the beat, the hint, the box, the robot, the save');
        same(e1.obj, 'ct:next / CHALLENGE THE ICE CARRIER IN THE EXPERIMENT LAB. / TWO EGGS AGAINST TWO. WALK UP TO IT AND TAP IT.', 'the quest box');
    });

    group('BATTLE 2 · THE ICE CARRIER: EGGS, 2 AGAINST 2, ONE EVOLVED MID-FIGHT BY AN ENERGY CARD (the owner: "It spends an energy card")');
    const b2 = G.J(`(function(){ const q = circuitRobots().find(r => r.id === 'carrier_ice'), U = circuitLineup(q); __challenge('carrier_ice');
        const o = { U: [U.forms.join(), U.eggs, U.level, JSON.stringify(U.evolve)].join('|'), on: cardBattleActive(), foes: _cb.foes.map(a => [a.evolved || null, a.level, a.element, a.role, a.circuitEggOf].join()), squad: _cbSquad().filter(u => u && u.isFollower).length, ev: JSON.stringify(_cb.rob && _cb.rob.evolve) };
        for (let i = 0; i < 3000 && _cb.phase !== 'on'; i++) _simStep(false); o.phase = _cb.phase; o.round = _cb.round; o.r1 = q.forms.map(a => a.evolved || null).join();
        const R = _cb.rob; R.en.hand = ['ice']; o.early = (_cb.round = 1, circuitCardsPlan(), q.forms.map(a => a.evolved || null).join());
        q.forms[0].health = Math.round(q.forms[0].maxHealth / 2); const u0 = R.en.used.length; R.en.hand = ['ice']; _cb.round = 2; circuitCardsPlan();
        o.r2 = q.forms.map(a => a.evolved || null).join(); o.hp = q.forms[0].health / q.forms[0].maxHealth; o.paid = R.en.used.length - u0; o.log = _cb.log.some(L => /ICE CARRIER · ICE ENERGY CARD · .* EVOLVES INTO FROST MAW/.test(L.text));
        o.said = dialogueLines().some(l => l.who === 'crystal' && l.text === CIRCUIT_TUTORIAL.lines.evolving); o.te = circuitTutorialRobotEvolve();
        R.en.hand = ['ice', 'ice']; _cb.round = 3; circuitCardsPlan(); o.r3 = q.forms.map(a => a.evolved || null).join(); return o; })()`);
    check('what it sends out in this beat: two eggs (FROST MAW\'s and RIMESTAR\'s: an ice Brawler and an ice Mage) at your first follower\'s level, one to evolve from round 2 (the agent\'s, provisional); challenged (it leads you out of the lab, NOT IN HERE), a card battle of its two eggs against your two followers', () => {
        same(b2.U, 'maw,rimestar|true|8|{"round":2}', 'the line-up'); same(b2.on, true, 'the battle'); same(b2.foes.join(' / '), ',8,ice,brawler,maw / ,8,ice,sniper,rimestar', 'its eggs');
        same(b2.squad, 2, 'your followers in it'); same(b2.ev, '{"round":2,"done":null}', 'its cards: an egg to evolve');
    });
    check('mid-fight: in round 1 no egg evolves; as round 2 begins the robot gives up an ice energy card from its hand and its first egg evolves into FROST MAW, keeping its share of health; said in the log, and by the Crystal; not again in round 3 (one egg only)', () => {
        same(JSON.stringify([b2.phase, b2.round, b2.r1, b2.early]), '["on",1,",",","]', 'the battle under way, round 1, the eggs as they came, the plan of round 1');
        same(b2.r2, 'maw,', 'round 2: the first egg evolved'); same(b2.paid, 1, 'one card paid (to its used pile)'); ok(Math.abs(b2.hp - 0.5) < 0.05, 'its share of health: ' + b2.hp);
        same(JSON.stringify([b2.log, b2.said, b2.te && b2.te.form, b2.te && b2.te.round]), '[true,true,"maw",2]', 'the log, the Crystal\'s line, the record'); same(b2.r3, 'maw,', 'round 3: no second');
    });
    const w2 = G.J(`(function(){ const q = circuitRobots().find(r => r.id === 'carrier_ice'); __win(q); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:gift:carrier_ice'); return { beat: circuitTutorialBeat(), ch: B && B.choices.map(c => c.label + '|' + c.sub).join(), who: B && B.name, obj: __ob(), save: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat }; })()`);
    const storeEgg2 = { [SAVE]: G.store.getItem(SAVE) };
    check('won: on to its egg; the Ice Carrier\'s box with the three classes, each an ice egg at level 8; saved at the beat', () => {
        same(JSON.stringify([w2.beat, w2.save, w2.who]), '["egg2","egg2","ICE CARRIER"]', 'the beat, the save, its speaker');
        same(w2.ch, 'BRAWLER|◆ ICE EGG · LV 8,MAGE|◆ ICE EGG · LV 8,TECHNICIAN|◆ ICE EGG · LV 8', 'the choices'); same(w2.obj, "ct:egg2 / CHOOSE YOUR ICE EGG'S CLASS. / TAP BRAWLER, MAGE OR TECHNICIAN.", 'the quest box');
    });

    group('ITS EGG (follower 3), THEN YOUR FIRST FOLLOWER EVOLVES, THE FORM YOUR CHOICE');
    const e2 = G.J(`(function(){ dialogueClear(); const st = energyCount('ice'), a = circuitTutorialEgg('camper'); __tick(60, true); return { n: followers.length, f: [a.role, a.level, a.evolved || null, partyMembers().indexOf(a) >= 0].join(), card: energyCount('ice') - st, beat: circuitTutorialBeat(), lines: __ctLines(), hint: circuitTutorialHint(), obj: __ob(), save: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat }; })()`);
    const storeChoose = { [SAVE]: G.store.getItem(SAVE) };
    check('TECHNICIAN chosen: an ice egg, a Technician, level 8, in your squad (three followers); then the Crystal calls you back to its hall; away from it, the hint GO BACK TO THE CRYSTAL and the quest box GO TALK TO THE CRYSTAL; saved at the beat', () => {
        same(JSON.stringify([e2.n, e2.f, e2.card]), '[3,"camper,8,,true",1]', 'your followers, the egg, its ice card');
        same(e2.lines.join(' | '), 'crystal:' + L.back + ' | crystal:' + L.ready, 'the lines'); same(JSON.stringify([e2.beat, e2.hint, e2.save]), '["choose","GO BACK TO THE CRYSTAL","choose"]', 'the beat, the hint, the save');
        same(e2.obj, 'ct:choose:talk / GO TALK TO THE CRYSTAL: IT HAS A CARD FOR YOUR FOLLOWER. / OR EVOLVE IT WITH A CARD OF YOUR OWN, ON ITS ROSTER CARD.', 'the quest box');
    });
    const ch = G.J(`(function(){ dialogueClear(); __at(circuitTutorialSpots().stage); __tick(1); const f = circuitTutorialPicked(), F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'), gift = circuitTutorialGift(f);
        const o = { lines: __ctLines(), ch: F && F.choices.map(c => c.label + '|' + c.sub).join(), hold: F && F.hold, obj: __ob(), hint: circuitTutorialHint(), gift, forms: gift.every(el => !!evolutionForElement(f, el)), all: elementsFound().filter(el => energyElementOk(el) && !!evolutionForElement(f, el)).join(),
            opts: _sfEvolveOpts(f, energyHeldElements()).filter(o => o.gift).map(o => o.el).join(), mine: _sfEvolveOpts(f, energyHeldElements()).filter(o => !o.gift && gift.indexOf(o.el) >= 0).length, twice: _sfEvolveOpts(f, energyHeldElements()).length - new Set(_sfEvolveOpts(f, energyHeldElements()).map(o => o.el)).size, other: circuitTutorialGift(followers.find(u => u !== f)).length, ready: !energyEvolveWhyNot(f, null) };
        __at(hexFloorHallSpot()); __tick(1); o.away = [!!dialogueLines().find(l => l.key === 'ctut:feed'), circuitTutorialGift(f).length, circuitTutorialHint()].join(); __at(circuitTutorialSpots().stage); __tick(1); o.back = !!dialogueLines().find(l => l.key === 'ctut:feed'); return o; })()`);
    check('back at the Crystal: "Feed it this." (approved, word for word, moved here) with CHOOSE ITS EVOLUTION; the quest box; the Crystal\'s cards on the follower\'s roster card (one of each element found with a form for its class, marked THE CRYSTAL\'S CARD), and on no one else\'s; away, the box closes and the cards go; back, the box again', () => {
        same(ch.lines.join(' | '), 'crystal:Feed it this.', 'the line'); same(ch.ch, "CHOOSE ITS EVOLUTION|◆ THE CRYSTAL'S ENERGY CARD · ITS FORM YOUR CHOICE", 'the button'); same(ch.hold, true, 'it waits');
        same(JSON.stringify([ch.obj, ch.hint]), JSON.stringify(['ct:choose / CHOOSE YOUR FIRST FOLLOWER\'S EVOLUTION. / TAP CHOOSE ITS EVOLUTION, THEN A FORM.', '']), 'the quest box, the hint');
        same(ch.gift.join(), ch.all, 'the Crystal\'s cards: every element with a form for its class'); ok(ch.gift.length >= 2 && ch.forms, 'a choice: ' + ch.gift.join()); same(ch.opts, ch.all, 'on its roster card\'s CHOOSE ITS EVOLUTION');
        same(JSON.stringify([ch.mine, ch.twice]), '[0,0]', 'a card you hold of an element the Crystal offers is shown once, as the Crystal\'s'); same(JSON.stringify([ch.other, ch.ready]), '[0,true]', 'on another follower, ready');
        same(ch.away, 'false,0,GO BACK TO THE CRYSTAL', 'away: the box, the cards, the hint'); same(ch.back, true, 'back: the box');
    });
    const ev = G.J(`(function(){ const f = circuitTutorialPicked(), sums = () => energyHeldElements().map(e => e + energyCount(e)).join(), s0 = sums(), choose = circuitTutorialChoose(), el = circuitTutorialGift(f).find(e => e !== 'fire' && e !== 'ice') || circuitTutorialGift(f)[0], want = evolutionForElement(f, el).id;
        const done = circuitTutorialGiftEvolve(f, el), s1 = sums(); __tick(1); return { choose, done, want, form: f.evolved, el: f.element === el, s0, s1, again: circuitTutorialGiftEvolve(f, el), beat: circuitTutorialBeat(), on: circuitTutorialOn(), lines: __ctLines(), hint: circuitTutorialHint(), obj: (objectiveCurrent() || {}).key || '',
            save: JSON.parse(localStorage.getItem('${SAVE}')).ctut, feed: dialogueLines().some(l => /^ctut:feed/.test(l.key || '')) }; })()`);
    const storeDone = { [SAVE]: G.store.getItem(SAVE) };
    check('one chosen: it evolves into that element\'s form for its class, the Crystal\'s card given and spent, the others never given (your stock as it was); "Better. Now you look like a contestant." (approved); the part built ends: no beat running, no hint, the save says done', () => {
        same(JSON.stringify([ev.choose, ev.done, ev.form === ev.want, ev.el, ev.s1 === ev.s0, ev.again]), '[true,true,true,true,true,false]', 'the choice showing, evolved, its form, its element, the stock, a second');
        same(ev.lines.join(' | '), 'crystal:' + L.better, 'the line'); same(L.better, 'Better. Now you look like a contestant.', 'the approved line');
        same(JSON.stringify([ev.beat, ev.on, ev.hint, ev.feed]), '["done",false,"",false]', 'the beat, running, the hint, the box'); ok(!/^ct:/.test(ev.obj), 'the quest box: ' + ev.obj); same(ev.save && ev.save.beat, 'done', 'the save');
    });

    group('THE GAME WITHOUT EVOLVING BY SACRIFICE (not the players\' game)');
    const N = await boot('?hexfloor');
    check('without EVOLVING BY SACRIFICE: picked, on to the Fire Carrier unevolved; at the evolve CHOOSE ITS EVOLUTION gives the forms as the box\'s own buttons, a tap the form at once', () => {
        toPick(N, [0.1, 0.7, 0.3, 0.2]);
        const r = N.J(`(function(){ const f = circuitTutorialPicked(), a = { pk: __pk, sac: energySacrificeOn(), lv: f.level, ev: f.evolved || null, beat: circuitTutorialBeat() }; dialogueClear(); __at(circuitTutorialSpots().stage); _ctGo('choose'); __tick(1);
            a.choose = circuitTutorialChoose(); const F = _dlgCur && _dlgCur.key === 'ctut:feed:forms' ? _dlgCur : null; a.n = F ? F.choices.length : 0; a.want = circuitTutorialGift(f).length; a.tap = F ? F.choices[0].fn() : null; __tick(1); a.form = !!f.evolved; a.after = circuitTutorialBeat(); return a; })()`);
        ok(r.pk && r.pk.d <= 1.8 && r.pk.stand, 'the landing: ' + JSON.stringify(r.pk));
        same(JSON.stringify([r.sac, r.lv, r.ev, r.beat]), '[false,8,null,"carrier"]', 'sacrifice, level, form, beat'); same(JSON.stringify([r.choose, r.n === r.want && r.n > 1, r.tap, r.form, r.after]), '[true,true,true,true,"done"]', 'the box\'s buttons, a tap, evolved, the end');
    });

    group('HOLD UNTIL THE BEAT (the owner, 2026-12-12: "Hold until the beat"): NO EVOLVING BEFORE THE CRYSTAL\'S EVOLVE BEAT, BY ANY CARD OR WAY');
    const P = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(P, [0.7, 0.1, 0.4, 0.8]);
    check('in every beat from the pick to the evolve (both matches, both eggs; before the pick you have no follower) a card of your own (a pack\'s, an egg\'s) cannot evolve any follower: refused with the reason (EVOLVE NOW\'s card, the roster picture, the Cards sheet\'s pick say it); the stock untouched', () => {
        const r = P.J(`(function(){ const f = circuitTutorialPicked(), out = []; dialogueClear(); energyAdd('fire', 1);
            for (const b of ['carrier', 'egg1', 'next', 'egg2']) { _ct.beat = b; out.push([b, energyEvolve(f, 'fire'), energyEvolveWhyNot(f, 'fire'), energyEvolveWhyNot(f, null), _sfEvolveOpts(f, energyHeldElements()).length, energyCount('fire'), !!f.evolved].join()); }
            _ct.beat = 'carrier'; return { out, why: CIRCUIT_TUTORIAL.holdWhy, rival: circuitTutorialEvolveHold({ team: 'red', isRival: true }) }; })()`);
        const w = r.why; same(w, 'NOT YET · THE CRYSTAL SAYS WHEN', 'the reason (the agent\'s words, provisional)');
        same(r.out.join(' / '), ['carrier', 'egg1', 'next', 'egg2'].map(b => [b, false, w, w, 0, 1, false].join()).join(' / '), 'each beat: refused, the reason, none to choose on the roster card, the card kept, unevolved');
        same(r.rival, null, 'a robot\'s egg is not held (it evolves mid-fight by its own card)');
    });
    check('the roster card says it where EVOLVE NOW would be (dim, the reason); the game without EVOLVING BY SACRIFICE does not evolve it on its own either (js/evolution.js evoCheck)', () => {
        const r = P.J(`(function(){ const f = circuitTutorialPicked(), lab = { textContent: '' }, cls = new Set(), pic = { classList: { toggle: (c, on) => on ? cls.add(c) : cls.delete(c) }, querySelector: () => lab, setAttribute() {}, removeAttribute() {} };
            _sfPicEvolve({ pic }, 'hold', circuitTutorialEvolveHold(f)); const a = [lab.textContent, cls.has('evo-wait'), cls.has('evo-now')];
            const s0 = energySacrificeOn; energySacrificeOn = () => false; f.energy = ['fire']; const ev = evoCheck(f); energySacrificeOn = s0; f.energy = []; return { a, ev, form: f.evolved || null }; })()`);
        same(JSON.stringify(r), JSON.stringify({ a: ['NOT YET · THE CRYSTAL SAYS WHEN', true, false], ev: false, form: null }), 'the picture, evoCheck');
    });
    check('RELEASED AT THE BEAT: at the Crystal\'s evolve beat a card of your own evolves it as before (the Crystal\'s box goes, "Better..."); and in a game past the tutorial nothing is held', () => {
        const r = P.J(`(function(){ const f = circuitTutorialPicked(); dialogueClear(); _ctGo('choose'); const why = energyEvolveWhyNot(f, 'fire'), hold = circuitTutorialEvolveHold(f), ev = energyEvolve(f, 'fire'); __tick(1);
            return { why, hold, ev, beat: circuitTutorialBeat(), lines: __ctLines(), after: circuitTutorialEvolveHold(followers[0]) }; })()`);
        same(JSON.stringify([r.why, r.hold, r.ev, r.beat, r.after]), '[null,null,true,"done",null]', 'at the beat: no reason, evolved, the end, nothing held after');
        ok(r.lines.some(l => /Better\. Now you look like a contestant\./.test(l)), 'the lines: ' + r.lines.join(' | '));
    });

    group('BATTLE 2 PLAYED OUT: ROUND 1 FOUGHT, THE EGG EVOLVES AS ROUND 2 BEGINS');
    const RB = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(RB, [0.3, 0.5, 0.1, 0.9]);
    const rb = RB.J(`(function(){ dialogueClear(); _ctGo('egg1'); circuitTutorialEgg('sniper'); __tick(60, true); const q = __challenge('carrier_ice'); for (let i = 0; i < 3000 && _cb.phase !== 'on'; i++) _simStep(false);
        const o = { beat: circuitTutorialBeat(), round0: _cb.round, foes: _cb.foes.length, squad: _cbSquad().filter(u => u && u.isFollower).length }; let k = 0;
        for (; k < 6000 && _cb.round < 2 && cardBattleActive(); k++) { if (cardBattleTurn() === 'you' && !_cb.playing) { const e = _cb.foes.find(_cbFoeOk); for (const m of _cbSquad()) if (m && m.isFollower) { try { cardBattlePlay(m, 'basic', null, e); } catch (x) {} } if (!cardBattleEndTurn()) { for (const m of _cbSquad()) if (m && m.isFollower) { try { cardBattlePlay(m, 'block'); } catch (x) {} } cardBattleEndTurn(); } } _simStep(false); }
        o.k = k; o.round = _cb.round; o.forms = q.forms.map(a => a.evolved || 'egg').join(); o.log = _cb.log.map(L => L.text).filter(t => /EVOLVES INTO/.test(t)); o.te = circuitTutorialRobotEvolve(); o.hp = q.forms.every(a => a.health > 0 && a.health <= a.maxHealth); return o; })()`);
    check('a real round 1 (your two followers strike, its two eggs act by its plan), then as round 2 begins the Ice Carrier gives up an ice card and its first egg still standing evolves (FROST MAW, or RIMESTAR if the Brawler egg fell), said once in the log', () => {
        same(JSON.stringify([rb.beat, rb.round0, rb.foes, rb.squad]), '["next",1,2,2]', 'the beat, round 1, its eggs, your followers'); ok(rb.round === 2, 'round 2 never began (' + rb.k + ' steps, round ' + rb.round + ')');
        ok(/^(maw,egg|egg,rimestar)$/.test(rb.forms), 'its eggs at round 2 (the first still standing evolved): ' + rb.forms); same(rb.log.length, 1, 'the log: ' + JSON.stringify(rb.log)); ok(/^ICE CARRIER · ICE ENERGY CARD · ICE (BRAWLER|MAGE) EVOLVES INTO (FROST MAW|RIMESTAR)$/.test(rb.log[0] || ''), 'its words: ' + rb.log[0]);
        same(JSON.stringify([rb.te && rb.te.round, rb.hp]), '[2,true]', 'the record, its health');
    });

    // THE SCRIPTED LESSONS (the owner, 2026-12-12: "Scripted lessons"; FACILITY-CIRCUIT.md §0: the five-turn lesson split across both matches): every line the agent's draft, provisional
    const LX = (await boot('')).J('CIRCUIT_TUTORIAL.lessons');
    const LB = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(LB, [0.3, 0.5, 0.1, 0.9]);
    LB.run(`globalThis.__you = function () { for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && (_cb.turn.who === 'pick' || (_cb.turn.who === 'you' && !_cb.playing))); i++) _simStep(false); };
        globalThis.__ls = function () { const L = circuitTutorialLesson(); return { round: _cb.round, turn: _cb.turn && _cb.turn.who, step: L && L.step, done: L ? L.done.join() : '', frozen: L && L.frozen, hint: L ? L.hint : '', shown: (function () { try { _cbEls.at = -1e9; cardBattleScreen(); return _cbEls.turn ? String(_cbEls.turn._t || '') : 'none'; } catch (e) { return 'err ' + e.message; } })(), lines: dialogueLines().filter(l => /^ctut:(lesson|freeze)/.test(l.group || '')).map(l => l.text) }; };
        Object.defineProperty(globalThis, '__beeps', { get: () => (circuitTutorialLesson() || { beeps: [] }).beeps, configurable: true });`);
    group('THE LESSONS · BATTLE 1, THE FIRE CARRIER: MOVING, ATTACKING, ENERGY (one a round, the Crystal naming the card)');
    const l1 = LB.J(`(function(){ __challenge('carrier_fire'); __you(); for (let i = 0; i < 40; i++) { frame++; facilityTutorialTick(); } const f = circuitTutorialPicked(), o = { r1: __ls(), beeps: __beeps.slice() };
        o.att = [_cbOrder(f, 'basic', null, _cb.foes[0]), _cb.say && _cb.say.text]; const sq = cardBattleWalkSquares(f), e = _cb.foes[0]; sq.sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y));
        o.walk = _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); o.after = __ls(); o.calm = _cb.rob.played.length; dialogueClear(); cardBattleEndTurn(); __you(); o.r2 = __ls(); o.calm2 = _cb.rob.played.length;
        o.att2 = _cbOrder(f, 'basic', null, _cb.foes[0]); dialogueClear(); cardBattleEndTurn(); __you(); o.r3 = __ls();
        o.bas3 = [_cbOrder(f, 'basic', null, _cb.foes[0]), _cb.say && _cb.say.text]; const h = cardBattleEnergyHand(); o.att3 = cardBattleAttach(h[0], f); o.then = __ls(); o.sec = (cardBattleCards(f).find(c => c.kind === 'move') || {}).name;
        o.egg = (function () { const g = _cb.foes[0], hp = g.health; applyDamage(g, 9999, f); const left = g.health; g.health = hp; return left; })(); o.calm3 = _cb.rob.played.length;
        o.mv = _cbOrder(f, 'move', (cardBattleCards(f).find(c => c.kind === 'move') || {}).id, _cb.foes[0]); dialogueClear(); cardBattleEndTurn(); __you(); o.r4 = __ls();
        o.egg4 = (function () { const g = _cb.foes[0], hp = g.health; applyDamage(g, 9999, f); const left = g.health; g.health = hp; g.dead = false; return left; })();
        o.robotScript = JSON.stringify(circuitTutorialRobotScript(_cb.rob)); return o; })()`);
    check('round 1 · MOVE: the Crystal\'s line and the hint (on the page in the battle); the Carrier\'s readout as it begins; an attack refused (the step\'s card only), MOVE taken; the step done', () => {
        same(l1.r1.lines.join(' | '), LX.lines.move, 'the line'); same(JSON.stringify([l1.r1.round, l1.r1.step, l1.r1.hint, l1.r1.shown]), JSON.stringify([1, 'move', LX.hints.move, '◆ ' + LX.hints.move]), 'the round, the step, the hint, in the battle\'s banner');
        ok(l1.beeps.indexOf(LX.beeps.start) >= 0, 'the readout: ' + JSON.stringify(l1.beeps)); same(JSON.stringify(l1.att), JSON.stringify([false, LX.refuse + LX.hints.move]), 'an attack refused'); same(JSON.stringify([l1.walk, l1.after.done, l1.after.hint]), '[true,"move",""]', 'MOVE taken');
    });
    check('round 2 · BASIC ATTACK on the egg; round 3 · the energy card: an attack refused till it is attached, then the Crystal names its second attack; round 4 · free ("finish it"), the egg no longer kept up', () => {
        same(JSON.stringify([l1.r2.step, l1.r2.lines.join(), l1.r2.hint, l1.att2]), JSON.stringify(['attack', LX.lines.attack, LX.hints.attack, true]), 'round 2');
        same(JSON.stringify([l1.r3.step, l1.r3.lines.join(), l1.r3.hint]), JSON.stringify(['energy', LX.lines.energy, LX.hints.energy]), 'round 3'); same(JSON.stringify(l1.bas3), JSON.stringify([false, LX.refuse + LX.hints.energy]), 'an attack before the energy');
        same(JSON.stringify([l1.att3, l1.then.done, l1.then.hint, l1.then.lines[0]]), JSON.stringify([true, 'move,attack,energy', 'NOW DRAG ' + l1.sec + ' ONTO THE EGG', 'Now drag ' + l1.sec + ' onto the egg.']), 'attached: the second attack named'); same(l1.mv, true, 'its second attack ordered');
        same(JSON.stringify([l1.r4.step, l1.r4.lines.join(), l1.r4.hint]), JSON.stringify(['free', LX.lines.free, '']), 'round 4');
    });
    check('the robot\'s script: no tactic card in rounds 1 to 3 (its egg\'s plain hit), its egg kept at 1 health till round 4 (the lesson always comes), then neither', () => {
        same(JSON.stringify([l1.calm, l1.calm2, l1.calm3, l1.egg, l1.robotScript]), '[0,0,0,1,"{\\"calm\\":false}"]', 'its cards played, the egg kept, the script at round 4'); ok(l1.egg4 <= 0, 'round 4: the egg falls: ' + l1.egg4);
    });
    const l1c = LB.J(`(function(){ const f = circuitTutorialPicked(), e = _cb.foes.find(_cbFoeOk); f.health = 3; applyDamage(f, 9999, e); const o = { hp: f.health }; dialogueClear(); _cbOrder(f, 'basic', null, e) || _cbOrder(f, 'block'); cardBattleEndTurn(); __you();
        o.r = __ls(); o.ord = [_cbOrder(f, 'basic', null, e), _cb.say && _cb.say.text]; o.end = cardBattleEndTurn(); o.beep = __beeps.indexOf(CIRCUIT_TUTORIAL.lessons.beeps.coach) >= 0; const B = [_dlgCur].concat(_dlgQueue).find(l => l && /^ctut:freeze:coach/.test(l.key || ''));
        o.btn = B && B.choices.map(c => c.label).join(); B.choices[0].fn(); o.after = __ls(); f.health = 2; applyDamage(f, 9999, e); o.again = f.health; o.coachAgain = !!circuitTutorialLesson() && circuitTutorialLesson().coach.length; __win(circuitRobots().find(q => q.id === 'carrier_fire')); o.gone = circuitTutorialLesson(); o.beat = circuitTutorialBeat(); return o; })()`);
    check('YOU CANNOT LOSE: a blow that would fell your follower leaves it at 1; as your next round begins the Crystal pauses the fight (no order, no END TURN; its readout) and names BLOCK; GOT IT, and the hint names BLOCK on it; spared again, not coached again; the match won, the lesson over', () => {
        same(l1c.hp, 1, 'spared at 1 health'); same(JSON.stringify([l1c.r.frozen, l1c.r.lines[0]]), JSON.stringify(['coach', LX.lines.coach.replace('{NAME}', 'TECHNICIAN').replace('{NAME}', 'TECHNICIAN')].map(x => x)).replace(/TECHNICIAN/g, l1c.r.lines[0] ? l1c.r.lines[0].match(/your (\w+):/)[1] : 'TECHNICIAN'), 'the Crystal\'s pause');
        same(JSON.stringify([l1c.ord[0], l1c.ord[1], l1c.end, l1c.beep, l1c.btn]), JSON.stringify([false, LX.refuse + 'TAP ' + LX.buttons.coach.label, false, true, LX.buttons.coach.label]), 'frozen: an order, END TURN, the readout, its button');
        ok(/^DRAG BLOCK ONTO \w+/.test(l1c.after.hint) && !l1c.after.frozen, 'GOT IT: ' + JSON.stringify(l1c.after)); same(l1c.again, 1, 'spared again'); same(JSON.stringify([l1c.gone, l1c.beat]), '[null,"egg1"]', 'the lesson over, the egg beat');
    });

    group('THE LESSONS · BATTLE 2, THE ICE CARRIER: PLANNING A TURN, ITS EGG EVOLVING, COUNTER LENT AT ITS BIG HIT, INSTINCT, THE FINISH');
    const l2 = LB.J(`(function(){ dialogueClear(); circuitTutorialEgg('sniper'); __tick(60, true); for (const f of followers) f.health = f.maxHealth; const q = __challenge('carrier_ice'); __you(); const sq = () => _cbSquad().filter(f => f && f.isFollower); const o = { r1: __ls(), stack: _cb.rob.tc.hand.indexOf(CIRCUIT_TUTORIAL.lessons.bigCard) >= 0 };
        const all = () => { for (const f of sq()) _cbOrder(f, 'basic', null, _cb.foes.find(_cbFoeOk)) || _cbOrder(f, 'block'); dialogueClear(); cardBattleEndTurn(); __you(); };
        all(); o.r2 = __ls(); o.ev = q.forms.map(a => a.evolved || 'egg').join(); o.evLine = dialogueLines().some(l => l.text === CIRCUIT_TUTORIAL.lines.evolving); o.evBeep = __beeps.indexOf(CIRCUIT_TUTORIAL.lessons.beeps.evolve) >= 0;
        for (let k = 0; k < 8 && !(circuitTutorialLesson().frozen === 'counter'); k++) { if (circuitTutorialLesson().frozen === 'coach') { circuitTutorialLessonTake(); o.coached = true; } if (_cb.turn.who === 'pick') { o.natural = __ls(); instinctPick('energy'); __you(); continue; } all(); }
        const L = circuitTutorialLesson(); globalThis.__dbg = __ls(); o.big = L.big; o.bigBeep = __beeps.indexOf(CIRCUIT_TUTORIAL.lessons.beeps.big) >= 0; o.fr = __ls(); const f0 = sq()[0];
        o.n0 = [_cb.tc.hand, _cb.tc.used, _cb.tc.pool].reduce((n, p) => n + p.filter(x => x === 'counter').length, 0);
        o.ordF = _cbOrder(f0, 'basic', null, _cb.foes.find(_cbFoeOk)); o.endF = cardBattleEndTurn(); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:freeze:counter'); if (!B) throw new Error('no freeze box: ' + JSON.stringify(__dbg)); o.btn = B.choices.map(c => c.label + '|' + c.sub).join(); B.choices[0].fn();
        const who = _cbSquad().find(f => f && unitTypeLabel(f) === circuitTutorialLesson().lent.name); o.taken = __ls(); o.inHand = _cb.tc.hand.indexOf('counter') >= 0; o.cost = cardBattleCost(who, 'chance', 'counter'); o.listed = tacticCostFor('counter', who.role);
        o.refused = [_cbOrder(who, 'basic', null, _cb.foes.find(_cbFoeOk)), _cb.say && _cb.say.text]; o.played = _cbOrder(who, 'chance', 'counter', who);
        for (const f of sq()) if (f !== who) _cbOrder(f, 'basic', null, _cb.foes.find(_cbFoeOk)) || _cbOrder(f, 'block'); dialogueClear(); cardBattleEndTurn(); __you();
        o.back = __ls(); o.n1 = [_cb.tc.hand, _cb.tc.used, _cb.tc.pool].reduce((n, p) => n + p.filter(x => x === 'counter').length, 0); o.free = circuitTutorialLentFree('counter'); o.inst = cardBattleInstinct();
        if (_cb.turn.who === 'pick') { instinctPick('tactic'); __you(); } o.fin = __ls(); o.released = circuitTutorialLesson().released; return o; })()`);
    check('round 1 · PLANNING: the Crystal\'s line, the hint; round 2 · its egg evolves (its line, approved; its readout); the card for its big hit kept in its hand (its own deck\'s ELEMENTAL SURGE)', () => {
        same(JSON.stringify([l2.r1.step, l2.r1.lines.join(), l2.r1.hint, l2.stack]), JSON.stringify(['plan', LX.lines.plan, LX.hints.plan, true]), 'round 1');
        same(JSON.stringify([l2.r2.round, l2.r2.step, l2.r2.hint, l2.evLine, l2.evBeep]), JSON.stringify([2, 'wait', LX.hints.wait, true, true]), 'round 2'); ok(/maw|rimestar/.test(l2.ev), 'an egg evolved: ' + l2.ev);
    });
    check('ITS BIG HIT (a MODIFY card on its hit; its readout), then as your next round begins the Crystal FREEZES the fight (no order, no END TURN) and lends COUNTER: TAKE COUNTER', () => {
        same(l2.fr.frozen, 'counter', 'frozen');
        if (l2.big) { same(l2.bigBeep, true, 'its readout'); ok(l2.fr.round === l2.big.round + 1, 'the round after its big hit (' + l2.big.round + '): ' + l2.fr.round); }
        else ok(l2.fr.round === LX.counterBy, 'no big hit (the dice): lent at round ' + LX.counterBy + ' all the same: ' + l2.fr.round);
        ok(/^FREEZE! That was a big hit\. Here, borrow my COUNTER\. Drag it onto your \w+: it blocks, and hits back the first one to strike it\.$/.test(l2.fr.lines[0] || ''), 'the line: ' + l2.fr.lines[0]);
        same(JSON.stringify([l2.ordF, l2.endF, l2.btn]), JSON.stringify([false, false, LX.buttons.counter.label + '|' + LX.buttons.counter.sub]), 'an order, END TURN, the button');
    });
    check('COUNTER in your hand, free this round on the follower it names (listed: its class card\'s cost); another card on that follower refused; COUNTER played; the round over, taken back with a wink (your deck as it was) and Instinct\'s choice comes, the Crystal saying what it is; chosen, the finish', () => {
        same(JSON.stringify([l2.taken.frozen, l2.inHand, l2.cost]), '[null,true,0]', 'taken: in your hand, free'); ok(l2.listed >= 0, 'its listed cost: ' + l2.listed); ok(/^DRAG COUNTER ONTO \w+/.test(l2.taken.hint), 'the hint: ' + l2.taken.hint);
        same(JSON.stringify([l2.refused[0], l2.refused[1] && l2.refused[1].indexOf(LX.refuse) === 0, l2.played]), '[false,true,true]', 'another refused, COUNTER played');
        same(l2.n1, l2.n0, 'COUNTER taken back: your deck\'s copies as before (' + l2.n0 + ')'); same(l2.free, false, 'no longer free'); ok(l2.back.lines.indexOf(LX.lines.counterBack) >= 0 || /counter/i.test(JSON.stringify(l2.back.lines)), 'the wink: ' + JSON.stringify(l2.back.lines));
        ok(l2.natural ? l2.natural.lines.indexOf(LX.lines.instinct) >= 0 : (l2.back.turn === 'pick' && l2.back.lines.indexOf(LX.lines.instinct) >= 0 && l2.back.hint === LX.hints.instinct), 'Instinct\'s choice and the line: ' + JSON.stringify([l2.natural, l2.back]));
        same(JSON.stringify([l2.fin.step, l2.released]), JSON.stringify(['finish', true]), 'the finish'); ok(l2.fin.hint === LX.hints.finish || /^FROZEN · TAP GOT IT$/.test(l2.fin.hint), 'its hint (or the Crystal coaching first): ' + l2.fin.hint); ok(l2.fin.lines.indexOf(LX.lines.finish) >= 0, 'its line: ' + JSON.stringify(l2.fin.lines));
    });
    check('COUNTER comes by round ' + LX.counterBy + ' at the latest, if the robot has landed no big hit; after it Instinct, unless its choice came already', () => {
        const r = LB.J(`(function(){ const L = { match: 'next', step: 'wait', round: CIRCUIT_TUTORIAL.lessons.counterBy - 1, big: null, done: ['plan'] }, a = _ctLNext(L); L.round++; const b = _ctLNext(L); L.step = 'counter'; const c = _ctLNext(L); L.done.push('instinct'); const d = _ctLNext(L); return [a, b, c, d]; })()`);
        same(r.join(), 'wait,counter,instinct,finish', 'the steps');
    });

    group('SAVED AND LOADED AT EACH BEAT');
    const T = { carrier: storeCarrier, egg1: storeEgg1, next: storeNext, egg2: storeEgg2, choose: storeChoose, done: storeDone }, LD = {};
    for (const k of Object.keys(T)) LD[k] = await boot('?hexfloor&engine=3d&battles=cards&instinct', T[k]);
    const q = `({ beat: circuitTutorialBeat(), on: circuitTutorialOn(), n: followers.length, ev: followers.filter(f => f.evolved).length, lv: followers.map(f => f.level).join(), hint: circuitTutorialHint(), lines: __ctLines().filter(l => /^crystal:/.test(l)), cards: __runStart, dark: facilityBlackout() })`;
    check('a game saved at each new beat comes back at it, its followers back, no line of the Crystal\'s said again, no cards screen, no blackout: carrier (1), egg1 (1), next (2), egg2 (2), choose (3), done (3, the first evolved)', () => {
        const got = Object.keys(T).map(k => { const r = LD[k].J(q); return [k, r.beat, r.n, !!r.ev, r.lv, r.lines.length, r.cards, r.dark].join(); });
        same(got.join(' / '), ['carrier,carrier,1,false,8,0,0,false', 'egg1,egg1,1,false,8,0,0,false', 'next,next,2,false,8,8,0,0,false', 'egg2,egg2,2,false,8,8,0,0,false', 'choose,choose,3,false,8,8,8,0,0,false', 'done,done,3,true,8,8,8,0,0,false'].join(' / '), 'each beat');
    });
    check('loaded at the egg: by the Carrier its box comes up with the three classes; loaded at the evolve: by the Crystal "Feed it this." with CHOOSE ITS EVOLUTION; the hints of the matches and the end', () => {
        const g = LD.egg1.J(`(function(){ const r = circuitRobots().find(q => q.id === 'carrier_fire'); __at(_ctStand(r.x + 1.5, r.y)); __tick(1); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:gift:carrier_fire'); return B ? B.choices.map(c => c.label).join() : null; })()`);
        const c = LD.choose.J(`(function(){ __at(circuitTutorialSpots().stage); __tick(1); const F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'); return F ? F.pages.join(' ') + '|' + F.choices[0].label : null; })()`);
        same(g, 'BRAWLER,MAGE,TECHNICIAN', 'the egg'); same(c, 'Feed it this.|CHOOSE ITS EVOLUTION', 'the evolve');
        same([LD.carrier.J('circuitTutorialHint()'), LD.next.J('circuitTutorialHint()'), LD.done.J('circuitTutorialHint()')].join(' / '), 'CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM / CHALLENGE THE ICE CARRIER IN THE EXPERIMENT LAB / ', 'the hints');
    });
    const oldEvolve = JSON.parse(storeCarrier[SAVE]); oldEvolve.ctut = { beat: 'evolve', el: 'fire', uid: oldEvolve.ctut.uid };
    const oldWon = JSON.parse(storeCarrier[SAVE]); oldWon.ctut = { beat: 'won', el: null, uid: oldWon.ctut.uid };
    const LE = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: JSON.stringify(oldEvolve) }), LW = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: JSON.stringify(oldWon) });
    check('a game saved at the old evolve (FEED IT before the first match: superseded) comes back on the way to the Fire Carrier, its follower unevolved, no box; one saved at the old end ("won") stays passed (untouched)', () => {
        const e = LE.J(`({ beat: circuitTutorialBeat(), ev: followers.map(f => f.evolved || null).join(), feed: dialogueLines().some(l => /^ctut:feed/.test(l.key || '')), hint: circuitTutorialHint() })`), w = LW.J(q);
        same(JSON.stringify(e), JSON.stringify({ beat: 'carrier', ev: '', feed: false, hint: 'CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM' }), 'the old evolve');
        same(JSON.stringify([w.beat, w.on, w.n, w.hint]), '["won",false,1,""]', 'the old end');
    });
    const OLD = JSON.parse(SKIP.J(`(function(){ facilitySaveWrite(); return localStorage.getItem('${SAVE}'); })()`) || 'null');
    const LO = OLD ? await boot('?hexfloor', { [SAVE]: JSON.stringify(OLD) }) : null;
    check('an old save (followers, no record of the tutorial) loaded on the hexagon floor: it is passed, the followers back, no beat, no hint', () => {
        ok(OLD && OLD.followers && OLD.followers.length === 3 && OLD.ctut === undefined, 'the old save: ' + JSON.stringify(OLD && { n: OLD.followers && OLD.followers.length, ctut: OLD.ctut }));
        const r = LO.J(`({ want: circuitTutorialWanted(facilitySaveLoad()), beat: circuitTutorialBeat(), n: followers.length, hint: circuitTutorialHint() })`);
        same(JSON.stringify(r), '{"want":false,"beat":null,"n":3,"hint":""}', 'the start');
    });
    check('js/circuittutorial.js keeps nothing in storage of its own (its record is in the game\'s save) and rolls its dice only through CIRCUIT_TUTORIAL.rnd', () => {
        const src = rd('js/circuittutorial.js').split('\n').filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/\s\/\/\s.*$/, '')).join('\n');   // (the code without its comments)
        ok(!/localStorage|sessionStorage/.test(src), 'it touches storage'); same((src.match(/Math\.random/g) || []).length, 1, 'its rolls of Math.random (one: in _ctRnd)');
    });

    // THE REAL PAGE: the hexagon floor in the 3D view with card battles and Instinct; a new game played through both beats. The frames no check looks at are not drawn.
    const R = realPage('dev&hexfloor&engine=3d&battles=cards&instinct', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  try { gameState.running = true;
    var V = VIEW3D.view, dry = function (k, until) { V.dry(true); for (var i = 0; i < k && !(until && until()); i++) render(); V.dry(false); render(); return i; };
    var el = function () { var h = document.getElementById('ctHint'); return h ? (h.style.display === 'none' ? '' : h.textContent) : null; };
    dry(3); out.open = [circuitTutorialBeat(), followers.length, el(), facilityBlackout(), document.body.classList.contains('cardsOpen')].join();
    var S = circuitTutorialSpots(); player.x = player.targetX = player.visualX = S.stage[0]; player.y = player.targetY = player.visualY = S.stage[1]; player.fpPath = null;
    dry(3); dialogueClear(); dry(3); dialogueClear(); out.three = circuitTutorialBeat();
    out.shown = dry(200, function () { return actors.filter(function (a) { return a._ctShow && !a._flight; }).length === 3; });
    out.drawn = actors.filter(function (a) { return a._ctShow; }).map(function (a) { return V.has ? V.has(a) : null; }).join();
    CIRCUIT_TUTORIAL.rnd = function () { return 0.5; };
    out.picked = dry(600, function () { if (circuitTutorialBeat() === 'three') dialogueClear(); return circuitTutorialBeat() === 'carrier'; });
    var f = circuitTutorialPicked(); out.f = f ? [f.level, f.evolved || null, partyMembers().indexOf(f) >= 0, Math.hypot(f.x - player.x, f.y - player.y) <= 1.8, V.has ? V.has(f) : null].join() : null; out.d = f ? Math.hypot(f.x - player.x, f.y - player.y).toFixed(2) : null;
    var cs = [dialogueCurrent()].concat(_dlgQueue).filter(Boolean); out.feed = cs.some(function (l) { return /^ctut:feed/.test(l.key || ''); });
    dry(40); out.after = [circuitTutorialBeat(), !!f.evolved, el()].join();
    var r = circuitRobots().filter(function (q) { return q.id === 'carrier_fire'; })[0], at = _ctStand(r.x + 1.5, r.y); dialogueClear();
    player.x = player.targetX = player.visualX = at[0]; player.y = player.targetY = player.visualY = at[1]; player.fpPath = null; dry(3); circuitChallenge('carrier_fire');
    out.b1 = dry(600, function () { return _cb.phase === 'on'; }) < 600 ? _cb.foes.map(function (a) { return [a.evolved || null, a.level, a.circuitEggOf, V.has ? V.has(a) : null].join(); }).join('/') + '|' + _cbSquad().filter(function (u) { return u && u.isFollower; }).length : 'no battle';
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__ci'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);
    group('IN A REAL BROWSER: A NEW GAME ON THE HEXAGON FLOOR, IN THE 3D VIEW WITH CARD BATTLES AND INSTINCT');
    check('it starts with no error, the view ready: the opening, no follower, the walk hint on the page, no blackout, no cards screen', () => {
        if (R === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!R.none, 'the page left no result'); same(R.threw || '', '', 'it threw'); same((R.errs || []).join(), '', 'page errors'); same(R.start + ',' + R.view, 'done,ready', 'the start and the view (' + R.error + ')');
        same(R.open, 'open,0,TAP THE FLOOR TO WALK,false,false', 'the beat, the followers, the hint, the blackout, the cards screen');
    });
    check('at the ring the three hop out and the 3D view draws them; one picks you: yours at level 8, unevolved, by you, drawn; no FEED IT; the hint to the Fire Carrier; its match: one egg, level 8, drawn, against your one follower', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.three, 'three', 'the beat at the ring'); ok(R.shown < 200, 'the three never landed'); same(R.drawn, 'true,true,true', 'drawn');
        ok(R.picked < 600, 'none picked you'); same(R.f, '8,,true,true,true', 'its level, form, in your squad, by you (' + R.d + ' tiles), drawn'); same(R.feed, false, 'no box to feed it');
        same(R.after, 'carrier,false,CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM', 'the beat, its form, the hint'); same(R.b1, ',8,quillstone,true|1', 'battle 1: its egg (form, level, what it grows into, drawn), your followers');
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ci"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
