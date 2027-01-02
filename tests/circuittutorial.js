// THE CIRCUIT'S TUTORIAL (js/circuittutorial.js; docs/FACILITY-CIRCUIT.md §0, §4 R6). ASKED (the owner, 2026-12-05): "let's try to work on the new tutorial, and it's going to take place, it's
// going to be the way we implement the new hexagon tile map. It'll be hosted there, and it will bridge the gap between the two games, making it whole"; "Old facility + Circuit"; "Beat by beat";
// the first follower at level 8. Then the Carriers' eggs (2026-12-06: "the carriers are the ones that give you followers"; "Move it after battle 2", "Split across both", "Beat a Carrier, get its
// egg", "It spends an energy card"; 2026-12-11: "Fire, then the next", "Your choice", "Match your follower"; 2026-12-12: "Let's build out the tutorial more the carriers reward followers").
// Checked: with &tutorial=skip the hexagon floor as it was (three followers, the Main Hallway). A new game on the hexagon floor: no follower, no blackout, no class picker, no cards screen; you by
// the Crystal, its opening lines in order, the walk hint on screen only, the quest box; the lit ring; there, once the lines are read, three creatures hop out of the Crystal, one of each class, in
// none of your lists and held from the followers' AI; one hops over and lands by you: yours at level 8, unevolved, the other two back into the Crystal and gone. No evolve before battle 1. Battle 1:
// Toasty's one egg at your follower's level against your one follower; won, its box with the three classes (walked away from, it closes, the Carrier waiting where it is); the class chosen,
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
        same(r.obj && r.obj.key, 'ct:open', 'the quest box'); same(r.obj.title, 'THE CIRCUIT · WALK TO THE LIGHT', 'its title');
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
        same(JSON.stringify([r.beat, r.n, r.mine, r.squad, r.level, r.evolved, r.hp]), '["carrier",1,true,true,8,null,true]', 'the beat (on to Toasty), yours, level, form, health');
        same(JSON.stringify([r.show, r.gone, r.held]), '[0,0,false]', 'the ones on show, the other two left in the world, the AI holding yours');
    });
    check('NO EVOLVE BEFORE BATTLE 1 (the owner, 2026-12-06: "Move it after battle 2"): no "Feed it this.", no FEED IT, no card from the Crystal; the line at the pick, then the way to Toasty; it stays in its first form; the save holds the beat and who picked you', () => {
        const r = G.J(`(function(){ const f = circuitTutorialPicked(), st = energyHeldElements().length; __tick(120, true); return { lines: __ctLines(), feed: dialogueLines().some(l => /^ctut:feed/.test(l.key || '')), ev: f.evolved || null, st, st1: energyHeldElements().length, gift: circuitTutorialGift(f).length, choose: circuitTutorialChoose(),
            opts: _sfEvolveOpts(f, energyHeldElements()).length, obj: objectiveCurrent().key, ob: [objectiveCurrent().body, objectiveCurrent().hint], hint: circuitTutorialHint(), save: facilitySaveCollect().ctut, uid: followerUid(f), stored: JSON.parse(localStorage.getItem('${SAVE}') || 'null') }; })()`);
        same(r.lines.join(' | '), 'crystal:' + L.picked + ' | crystal:' + L.go, 'the lines'); same(L.picked, 'It picked you! It is your follower now.', 'the line at the pick (approved, the owner, 2026-12-12: "Keep all 3 sentences")');
        same(JSON.stringify([r.feed, r.ev, r.st, r.st1, r.gift, r.choose, r.opts]), '[false,null,0,0,0,false,0]', 'no box to feed it, its form, no card given, none after, the Crystal\'s cards, CHOOSE ITS EVOLUTION, its roster card\'s choices');
        same(JSON.stringify([r.obj, r.hint]), '["ct:carrier","GO TO THE MAIN HALLWAY · WALK UP TO TOASTY"]', 'the quest box, the hint'); same(r.ob.join(' / '), 'GO TO THE MAIN HALLWAY. FIND TOASTY, THE FIRE ROBOT. / WALK UP TO HIM. THEN TAP HIS WORDS.', 'its words');
        same(JSON.stringify(r.save), JSON.stringify({ beat: 'carrier', uid: r.uid }), 'the save'); same(JSON.stringify(r.stored && r.stored.ctut), JSON.stringify(r.save), 'written to storage at the beat');
    });
    const storeCarrier = { [SAVE]: G.store.getItem(SAVE) };

    group('BATTLE 1 · TOASTY: EGGS, 1 AGAINST 1, AT YOUR FOLLOWER\'S LEVEL (the owner: "Fire, then the next", "Match your follower")');
    check('what it sends out in this beat: one egg of its own form\'s (QUILLSTONE\'s: a fire Brawler), at your first follower\'s level, none evolving; the Ice Carrier\'s is its own forms (not its match yet); its CHALLENGE? card says so', () => {
        const r = G.J(`(function(){ const R = id => circuitRobots().find(q => q.id === id), U = circuitLineup(R('carrier_fire')), I = circuitLineup(R('carrier_ice')); circuitPrompt(R('carrier_fire')); const txt = document.getElementById('circuitPrompt') ? document.getElementById('circuitPrompt').innerHTML : ''; circuitPrompt(null);
            return { U, I: [I.tut, I.eggs, I.forms.join()], lv: circuitTutorialPicked().level, txt }; })()`);
        same(JSON.stringify([r.U.forms, r.U.eggs, r.U.level, r.U.evolve, r.U.tut]), JSON.stringify([['quillstone'], true, r.lv, null, true]), 'Toasty\'s line-up'); same(r.lv, 8, 'your follower\'s level');
        same(r.I.join('|'), 'false|false|maw,rimestar', 'the Ice Carrier\'s, outside its match');
        ok(!r.txt || (/<h3>TOASTY<\/h3>/.test(r.txt) && !/SENDS OUT/.test(r.txt)), 'the challenge: its name, no line-up under it (the owner, 2026-12-18): ' + r.txt.slice(0, 200));
    });
    const b1 = G.J(`(function(){ const r = __challenge('carrier_fire'), f = circuitTutorialPicked(); return { on: cardBattleActive(), foes: _cb.foes.map(a => [a.isRival, a.evolved || null, a.level, a.element, a.role, a.circuitEggOf, a.circuitRobot].join()), squad: _cbSquad().filter(u => u && u.isFollower).length, mine: _cbSquad().indexOf(f) >= 0, rob: !!_cb.rob, ev: _cb.rob ? _cb.rob.evolve : 'none' }; })()`);
    check('challenged: a card battle with its one egg (unevolved, level 8, fire, a Brawler, of the robot\'s side) against your one follower; the robot\'s cards in play, nothing to evolve', () => {
        same(b1.on, true, 'the battle'); same(b1.foes.join(' / '), 'true,,8,fire,brawler,quillstone,carrier_fire', 'its egg'); same(JSON.stringify([b1.squad, b1.mine, b1.rob, b1.ev]), '[1,true,true,null]', 'your followers in it, yours among them, its cards, no egg to evolve');
    });
    const w1 = G.J(`(function(){ const r = circuitRobots().find(q => q.id === 'carrier_fire'), st = energyHeldElements().length; __win(r); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:gift:carrier_fire');
        return { beat: circuitTutorialBeat(), beaten: r.beaten, lines: dialogueLines().filter(l => l.who === 'robot').map(l => l.text), crystal: dialogueLines().filter(l => l.who === 'crystal').map(l => l.text), ch: B && B.choices.map(c => c.label + '|' + c.sub).join(), hold: B && B.hold, who: B && B.name, obj: [objectiveCurrent().key, objectiveCurrent().body, objectiveCurrent().hint].join(' / '), held: circuitTutorialHoldsRobot(r), save: circuitTutorialSave().beat, stored: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat }; })()`);
    const storeEgg1 = { [SAVE]: G.store.getItem(SAVE) };
    check('won: on to its egg; Toasty says nothing (the Carriers are quiet in the tutorial), the Crystal says the egg line (the owner, 2026-12-26: "The Crystal says it") over the box with BRAWLER, MAGE and TECHNICIAN, each a fire egg at level 8 (the owner: "Your choice"), waiting; it stays where it is; the quest box; saved at the beat', () => {
        same(JSON.stringify([w1.beat, w1.beaten, w1.save, w1.stored]), '["egg1",true,"egg1","egg1"]', 'the beat, beaten, the save, in storage');
        same(JSON.stringify(w1.lines), '[]', 'no line of Toasty\'s'); ok(w1.crystal.indexOf("You won! Toasty gives you an egg. Pick one: Brawler, Mage or Technician.") >= 0, 'the Crystal\'s egg line: ' + JSON.stringify(w1.crystal));
        same(w1.ch, 'BRAWLER|◆ FIRE EGG · LV 8,MAGE|◆ FIRE EGG · LV 8,TECHNICIAN|◆ FIRE EGG · LV 8', 'the choices'); same(JSON.stringify([w1.hold, w1.who, w1.held]), '[true,"THE CRYSTAL",true]', 'it waits, its speaker (the Crystal), the Carrier held where it is');
        same(w1.obj, "ct:egg1 / PICK YOUR FIRE EGG. / TAP BRAWLER, MAGE OR TECHNICIAN.", 'the quest box');
    });
    G.run(`globalThis.__gift = function () { const B = [_dlgCur].concat(_dlgQueue).find(l => l && /^ctut:gift/.test(l.key || '')); return B ? B.choices.map(c => c.label).join() : null; };
        globalThis.__ob = function () { const o = objectiveCurrent(); return [o.key, o.body, o.hint].join(' / '); };`);
    const wa = G.J(`(function(){ const r = circuitRobots().find(q => q.id === 'carrier_fire'), x = r.x, y = r.y, back = [player.x, player.y]; __at(circuitTutorialSpots().stage); __tick(1); const a = { gift: __gift(), ob: __ob() }; __tick(900); a.still = r.x === x && r.y === y; a.gone = __gift();
        const C = CIRCUIT_TUTORIAL, dx = back[0] - r.x, dy = back[1] - r.y, d = Math.hypot(dx, dy) || 1; __at([r.x + dx / d * (C.talk - C.talkBack / 2), r.y + dy / d * (C.talk - C.talkBack / 2)]); __tick(1); a.edge = __gift(); __at(back); __tick(1); a.back = __gift(); a.obBack = __ob(); return a; })()`);
    check('walked away from Toasty: its box closes, the quest box says GO TALK TO TOASTY; it does not stroll off (15 seconds); within the margin still closed; back by it the box comes up again', () => {
        same(JSON.stringify([wa.gift, wa.gone, wa.still]), '[null,null,true]', 'the box away, a while later, the robot where it was');
        same(wa.ob, 'ct:egg1:talk / GO TALK TO TOASTY. IT HAS AN EGG FOR YOU. / IT IS WHERE YOU WON.', 'the quest box away');
        same(JSON.stringify([wa.edge, wa.back]), '[null,"BRAWLER,MAGE,TECHNICIAN"]', 'at the edge, back'); same(wa.obBack, w1.obj, 'the quest box back');
    });

    group('ITS EGG: YOUR CHOICE OF CLASS (follower 2)');
    const e1 = G.J(`(function(){ const st = energyCount('fire'), B = [_dlgCur].concat(_dlgQueue).find(l => l && /^ctut:gift/.test(l.key || '')), lk = { open: B.choices[1].fn(), now: eggLookNow(), n0: followers.length };   /* (THE EGG'S CLASS, CLOSE UP, 2026-12-28: a tap looks; CHOOSE there gives the egg) */
        eggLookClose(); lk.back = [eggLookShown(), followers.length, !![_dlgCur].concat(_dlgQueue).find(l => l && /^ctut:gift/.test(l.key || ''))].join(); B.choices[0].fn(); lk.first = eggLookNow(); B.choices[1].fn(); lk.sw = eggLookRole(); lk.all = eggLookForms('fire', CIRCUIT_TUTORIAL.classes).map(f => f.label + ':' + f.name + ':' + f.words.length).join('|');
        const a = eggLookChoose(), mid = { hop: !!a._ctHop, held: circuitTutorialHolds(a) }; lk.after = eggLookShown(); __tick(60, true);
        return { look: lk, mid, n: followers.length, f: [a.role, a.level, a.evolved || null, followers.indexOf(a) >= 0, partyMembers().indexOf(a) >= 0, a.health === a.maxHealth, !!a._ctHop].join(), d: Math.hypot(a.x - player.x, a.y - player.y), stand: facilityStandOk(a.x, a.y), card: energyCount('fire') - st, sac: energySacrificeOn(),
            beat: circuitTutorialBeat(), lines: __ctLines(), hint: circuitTutorialHint(), obj: __ob(), save: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat, nsaved: JSON.parse(localStorage.getItem('${SAVE}')).followers.length, gift: __gift(), held: circuitTutorialHoldsRobot(circuitRobots()[0]) }; })()`);
    const storeNext = { [SAVE]: G.store.getItem(SAVE) };
    check('THE EGG\'S CLASS, CLOSE UP (the owner, 2026-12-28: "whenever you choose a mage, brawler, or technician, it should zoom in and it should tell you what the different types do"; "Tap to look, then confirm"; "The creature it becomes"): a tap on a class in the Carrier\'s box opens the close-up on it and gives no egg: its class, the creature it becomes in the Carrier\'s element, what the class does; BACK leaves nothing chosen and the box up; another class looked at in its place; CHOOSE gives that class\'s egg and shuts it', () => {
        const k = e1.look; same(k.open, true, 'opened'); same(k.n0, 1, 'no egg given by the tap'); same(JSON.stringify([k.now.role, k.now.label, k.now.id, k.now.name]), '["sniper","MAGE","embercowl","EMBER HOOD"]', 'MAGE: EMBER HOOD');
        ok(k.now.words.length >= 2 && k.now.words.every(w => w.length > 4), 'what it does: ' + k.now.words.join(' / ')); same(k.back, 'false,1,true', 'BACK: shut, no egg, the box still up');
        same(JSON.stringify([k.first.role, k.first.name]), '["brawler","QUILLSTONE"]', 'BRAWLER: QUILLSTONE'); same(k.sw, 'sniper', 'another class in its place'); same(k.all, 'BRAWLER:QUILLSTONE:3|MAGE:EMBER HOOD:3|TECHNICIAN:THERMITE BURROWER:3', 'the three, each with its creature and its words'); same(k.after, false, 'CHOOSE shuts it');
    });
    check('MAGE chosen: a fire egg, a Mage, at level 8, unevolved, yours and in your squad; it hops from the Carrier to you (held from the AI on the way) and lands by you; with EVOLVING BY SACRIFICE its fire card comes with it into your stock, as any egg of an element\'s does', () => {
        same(JSON.stringify(e1.mid), '{"hop":true,"held":true}', 'on its hop'); same(e1.n, 2, 'your followers'); same(e1.f, 'sniper,8,,true,true,true,false', 'its class, level, form, yours, in the squad, full health, landed');
        ok(e1.d <= 2.6 && e1.stand, 'it landed ' + e1.d.toFixed(2) + ' tiles from you, standing: ' + e1.stand); same(JSON.stringify([e1.sac, e1.card]), '[true,1]', 'sacrifice on, its fire card');
    });
    check('then on to the next Carrier: the Crystal\'s line, the hint and quest box to the Ice Carrier in the Experiment Lab; Toasty\'s box gone and it free to stroll; saved at the beat, both followers in the save', () => {
        same(e1.lines.join(' | '), '', 'no line (the Crystal\'s line 3 cut, the owner, 2026-12-12: the quest box points the way)'); same(L.next, undefined, 'the cut line is gone from the code'); same(JSON.stringify([e1.beat, e1.hint, e1.gift, e1.held, e1.save, e1.nsaved]), '["next","GO TO THE MAIN HALLWAY · WALK UP TO THE ICE CARRIER",null,false,"next",2]', 'the beat, the hint, the box, the robot, the save');
        same(e1.obj, 'ct:next / GO TO THE MAIN HALLWAY. FIND THE ICE CARRIER, THE ICE ROBOT. / WALK UP TO IT. THEN TAP ITS WORDS.', 'the quest box');
    });

    group('BATTLE 2 · THE ICE CARRIER: EGGS, 2 AGAINST 2, ONE EVOLVED MID-FIGHT BY AN ENERGY CARD (the owner: "It spends an energy card")');
    const b2 = G.J(`(function(){ const q = circuitRobots().find(r => r.id === 'carrier_ice'), U = circuitLineup(q); __challenge('carrier_ice');
        const o = { U: [U.forms.join(), U.eggs, U.level, JSON.stringify(U.evolve)].join('|'), on: cardBattleActive(), foes: _cb.foes.map(a => [a.evolved || null, a.level, a.element, a.role, a.circuitEggOf].join()), squad: _cbSquad().filter(u => u && u.isFollower).length, ev: JSON.stringify(_cb.rob && _cb.rob.evolve) };
        for (let i = 0; i < 3000 && !(_cb.phase === 'on' && _cb.round >= 1); i++) _simStep(false);   /* (the turns begun: on THE BATTLE STAGE the battle is on at the cut, 2026-12-12) */ o.phase = _cb.phase; o.round = _cb.round; o.r1 = q.forms.map(a => a.evolved || null).join();
        const R = _cb.rob; R.en.hand = ['ice']; o.early = (_cb.round = 1, circuitCardsPlan(), q.forms.map(a => a.evolved || null).join());
        q.forms[0].health = Math.round(q.forms[0].maxHealth / 2); const u0 = R.en.used.length; R.en.hand = ['ice']; _cb.round = 2; circuitCardsPlan();
        o.r2 = q.forms.map(a => a.evolved || null).join(); o.hp = q.forms[0].health / q.forms[0].maxHealth; o.paid = R.en.used.length - u0; o.log = _cb.log.some(L => /ICE CARRIER · ICE ENERGY · .* EVOLVES INTO FROST MAW/.test(L.text));   /* (ICE ENERGY, its bank's since 2026-12-20; it said ICE ENERGY CARD) */
        o.said = dialogueLines().some(l => l.who === 'crystal' && l.text === CIRCUIT_TUTORIAL.lines.evolving); o.te = circuitTutorialRobotEvolve();
        R.en.hand = ['ice', 'ice']; _cb.round = 3; circuitCardsPlan(); o.r3 = q.forms.map(a => a.evolved || null).join();
        /* (THE ENERGY ITS EGG EVOLVES BY, SURE: 2026-12-19; its bank's since 2026-12-20) */ const sure = []; R.en.hand = []; R.en.pool = []; R.tc.pool = []; R.pile = []; R.en.on.clear(); R.en.on.set(q.forms[1], ['ice']); sure.push([_ccEvolveCard(R, 'ice'), R.en.hand.join(), R.en.on.size].join(':')); R.en.hand = []; R.en.used = ['fire', 'ice']; sure.push([_ccEvolveCard(R, 'ice'), R.en.hand.join(), R.en.used.join()].join(':')); o.sure = sure.join(' / '); return o; })()`);
    check('what it sends out in this beat: two eggs (FROST MAW\'s and RIMESTAR\'s: an ice Brawler and an ice Mage) at your first follower\'s level, one to evolve from round 2 (the agent\'s, provisional); challenged (it leads you out of the lab, NOT IN HERE), a card battle of its two eggs against your two followers', () => {
        same(b2.U, 'maw,rimestar|true|8|{"round":2}', 'the line-up'); same(b2.on, true, 'the battle'); same(b2.foes.join(' / '), ',8,ice,brawler,maw / ,8,ice,sniper,rimestar', 'its eggs');
        same(b2.squad, 2, 'your followers in it'); same(b2.ev, '{"round":2,"done":null}', 'its cards: an egg to evolve');
    });
    check('mid-fight: in round 1 no egg evolves; as round 2 begins the robot gives up an ice energy card from its hand and its first egg evolves into FROST MAW, keeping its share of health; said in the log, and by the Crystal; not again in round 3 (one egg only)', () => {
        same(JSON.stringify([b2.phase, b2.round, b2.r1, b2.early]), '["on",1,",",","]', 'the battle under way, round 1, the eggs as they came, the plan of round 1');
        same(b2.r2, 'maw,', 'round 2: the first egg evolved'); same(b2.paid, 1, 'one card paid (to its used pile)'); ok(Math.abs(b2.hp - 0.5) < 0.05, 'its share of health: ' + b2.hp);
        same(JSON.stringify([b2.log, b2.said, b2.te && b2.te.form, b2.te && b2.te.round]), '[true,true,"maw",2]', 'the log, the Crystal\'s line, the record'); same(b2.r3, 'maw,', 'round 3: no second');
        same(b2.sure, 'true:ice:0 / true:ice:fire,ice', 'THE ENERGY IS SURE on the round named (its chips\' cycle may give none of its element; 2026-12-20): with none in its bank or on its egg, one off another of its forms, else one made for the script (its used pile untouched)');
    });
    const w2 = G.J(`(function(){ const q = circuitRobots().find(r => r.id === 'carrier_ice'); __win(q); __at(_ctStand(q.x + 1.5, q.y)); __tick(3);   /* (THE BATTLE STAGE, 2026-12-12: after it you are back where you stood, in the lab's bay, not landed by the robot it led out: you walk up to it, as a player does) */ const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:gift:carrier_ice'); return { beat: circuitTutorialBeat(), ch: B && B.choices.map(c => c.label + '|' + c.sub).join(), who: B && B.name, obj: __ob(), save: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat }; })()`);
    const storeEgg2 = { [SAVE]: G.store.getItem(SAVE) };
    check('won: on to its egg; the Ice Carrier\'s box with the three classes, each an ice egg at level 8; saved at the beat', () => {
        same(JSON.stringify([w2.beat, w2.save, w2.who]), '["egg2","egg2","THE CRYSTAL"]', 'the beat, the save, its speaker (the Crystal)');
        same(w2.ch, 'BRAWLER|◆ ICE EGG · LV 8,MAGE|◆ ICE EGG · LV 8,TECHNICIAN|◆ ICE EGG · LV 8', 'the choices'); same(w2.obj, "ct:egg2 / PICK YOUR ICE EGG. / TAP BRAWLER, MAGE OR TECHNICIAN.", 'the quest box');
    });

    group('ITS EGG (follower 3), THEN YOUR FIRST FOLLOWER EVOLVES, THE FORM YOUR CHOICE');
    const e2 = G.J(`(function(){ dialogueClear(); const st = energyCount('ice'), a = circuitTutorialEgg('camper'); __tick(60, true); return { n: followers.length, f: [a.role, a.level, a.evolved || null, partyMembers().indexOf(a) >= 0].join(), card: energyCount('ice') - st, beat: circuitTutorialBeat(), lines: __ctLines(), hint: circuitTutorialHint(), obj: __ob(), save: JSON.parse(localStorage.getItem('${SAVE}')).ctut.beat }; })()`);
    const storeChoose = { [SAVE]: G.store.getItem(SAVE) };
    check('TECHNICIAN chosen: an ice egg, a Technician, level 8, in your squad (three followers); then the Crystal calls you back to its hall; away from it, the hint GO BACK TO THE CRYSTAL and the quest box GO TALK TO THE CRYSTAL; saved at the beat', () => {
        same(JSON.stringify([e2.n, e2.f, e2.card]), '[3,"camper,8,,true",1]', 'your followers, the egg, its ice card');
        same(e2.lines.join(' | '), 'crystal:' + L.back + ' | crystal:' + L.ready, 'the lines'); same(JSON.stringify([e2.beat, e2.hint, e2.save]), '["choose","GO BACK TO THE CRYSTAL","choose"]', 'the beat, the hint, the save');
        same(e2.obj, 'ct:choose:talk / GO TALK TO THE CRYSTAL. IT HAS A CARD FOR YOUR FOLLOWER. / OR USE A CARD OF YOUR OWN ON ITS ROSTER CARD.', 'the quest box');
    });
    const ch = G.J(`(function(){ dialogueClear(); __at(circuitTutorialSpots().stage); __tick(1); const f = circuitTutorialPicked(), F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'), gift = circuitTutorialGift(f);
        const o = { lines: __ctLines(), ch: F && F.choices.map(c => c.label + '|' + c.sub).join(), hold: F && F.hold, obj: __ob(), hint: circuitTutorialHint(), gift, forms: gift.every(el => !!evolutionForElement(f, el)), all: elementsFound().filter(el => energyElementOk(el) && !!evolutionForElement(f, el)).join(),
            opts: _sfEvolveOpts(f, energyHeldElements()).filter(o => o.gift).map(o => o.el).join(), mine: _sfEvolveOpts(f, energyHeldElements()).filter(o => !o.gift && gift.indexOf(o.el) >= 0).length, twice: _sfEvolveOpts(f, energyHeldElements()).length - new Set(_sfEvolveOpts(f, energyHeldElements()).map(o => o.el)).size, other: circuitTutorialGift(followers.find(u => u !== f)).length, ready: !energyEvolveWhyNot(f, null) };
        __at(hexFloorHallSpot()); __tick(1); o.away = [!!dialogueLines().find(l => l.key === 'ctut:feed'), circuitTutorialGift(f).length, circuitTutorialHint()].join(); __at(circuitTutorialSpots().stage); __tick(1); o.back = !!dialogueLines().find(l => l.key === 'ctut:feed'); return o; })()`);
    check('back at the Crystal: "Feed it this." (approved, word for word, moved here) with CHOOSE ITS EVOLUTION; the quest box; the Crystal\'s cards on the follower\'s roster card (one of each element found with a form for its class, marked THE CRYSTAL\'S CARD), and on no one else\'s; away, the box closes and the cards go; back, the box again', () => {
        same(ch.lines.join(' | '), 'crystal:Feed it this.', 'the line'); same(ch.ch, "CHOOSE ITS EVOLUTION|◆ PICK WHAT IT TURNS INTO", 'the button'); same(ch.hold, true, 'it waits');
        same(JSON.stringify([ch.obj, ch.hint]), JSON.stringify(['ct:choose / PICK WHAT YOUR FIRST FOLLOWER TURNS INTO. / TAP CHOOSE ITS EVOLUTION. THEN TAP ONE.', '']), 'the quest box, the hint');
        same(ch.gift.join(), ch.all, 'the Crystal\'s cards: every element with a form for its class'); ok(ch.gift.length >= 2 && ch.forms, 'a choice: ' + ch.gift.join()); same(ch.opts, ch.all, 'on its roster card\'s CHOOSE ITS EVOLUTION');
        same(JSON.stringify([ch.mine, ch.twice]), '[0,0]', 'a card you hold of an element the Crystal offers is shown once, as the Crystal\'s'); same(JSON.stringify([ch.other, ch.ready]), '[0,true]', 'on another follower, ready');
        same(ch.away, 'false,0,GO BACK TO THE CRYSTAL', 'away: the box, the cards, the hint'); same(ch.back, true, 'back: the box');
    });
    const ev = G.J(`(function(){ const f = circuitTutorialPicked(), sums = () => energyHeldElements().map(e => e + energyCount(e)).join(), s0 = sums(), choose = circuitTutorialChoose(), el = circuitTutorialGift(f).find(e => e !== 'fire' && e !== 'ice') || circuitTutorialGift(f)[0], want = evolutionForElement(f, el).id;
        const done = circuitTutorialGiftEvolve(f, el), s1 = sums(); __tick(1); return { choose, done, want, form: f.evolved, el: f.element === el, s0, s1, again: circuitTutorialGiftEvolve(f, el), beat: circuitTutorialBeat(), on: circuitTutorialOn(), lines: __ctLines(), hint: circuitTutorialHint(), obj: (objectiveCurrent() || {}).key || '',
            save: JSON.parse(localStorage.getItem('${SAVE}')).ctut, feed: dialogueLines().some(l => /^ctut:feed/.test(l.key || '')) }; })()`);
    // THE STARTER DECK'S PICK (2026-12-19; the owner: "Pick 1 of 3 starters", "After the tutorial's eggs"; js/decks.js STARTERS): the beat after the evolve, the last before you are let loose
    const storeDeck = { [SAVE]: G.store.getItem(SAVE) };
    const dk = G.J(`(function(){ const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:deck'), o = { ask: CIRCUIT_TUTORIAL.deck.ask, said: CIRCUIT_TUTORIAL.deck.done, box: B ? String(B.choices) : null, hold: B && B.hold, ps0: circuitTutorialPickState(), obj: __ob(), pend: starterPending(), own0: tacticIds().filter(id => tacticOwned(id) > 0).length, deck0: deckActive() ? deckCount(deckActive(), 'tactic') + ':' + deckCount(deckActive(), 'energy') : 'none', shop0: typeof starterBuyWhyNot };
        const P = id => { const r = circuitTutorialPickToggle(id), st = circuitTutorialPickState(); return [r, st.open, st.rows.filter(x => x.banners.length).length, starterPending(), starterPicked()].join(); };   /* (THE PICK'S PANEL, 2026-12-20: a row opened, another, shut) */
        o.tog = [P('shell'), P('shift'), P('shift'), P('nothing')].join(' / '); P('spark'); o.ps1 = circuitTutorialPickState(); const C = k => { const r = circuitTutorialPickChip(k), st = circuitTutorialPickState(); return [r, st.chip, st.rows[0].effect, starterPending()].join('|'); };   /* (a banner unfolded, another, folded, one of another deck) */
        o.chips = [C('tactic:heavy_blow'), C('energy:flux'), C('energy:flux'), C('tactic:perfect_block')]; C('tactic:quick_step'); P('spark'); o.chipShut = circuitTutorialPickState().chip; P('spark');
        o.bad = circuitTutorialDeck('nothing'); const ice0 = energyCount('ice'), fg0 = tacticOwned('res_frosted_ground'), hb0 = tacticOwned('heavy_blow');   /* (counted from before the pick: a Carrier's random prize card may be one of these, 2026-12-20) */ dialogueClear(); o.pick = circuitTutorialDeck('shell'); __tick(1); const d = deckActive(); o.ps2 = circuitTutorialPickState();   /* (TAKE SHELL: what its button calls) */
        o.got = [starterPicked(), d.name, deckCount(d), deckCount(d, 'energy'), deckHas(d, 'energy:none'), deckHas(d, 'energy:ice'), energyCount('ice') - ice0, STARTERS.shell.cards.map(c => (tacticOwned(c) >= 3) + '/' + deckHas(d, 'tactic:' + c)).join(), tacticOwned('res_frosted_ground') - fg0, tacticOwned('heavy_blow') - hb0, deckList().length].join(':');
        o.after = [circuitTutorialBeat(), circuitTutorialOn(), circuitTutorialHint(), dialogueLines().some(l => l.key === 'ctut:deck'), (objectiveCurrent() || {}).key || '', circuitTutorialDeck('spark')].join(); o.lines = __ctLines(); o.save = JSON.parse(localStorage.getItem('${SAVE}')); o.buy = [starterHas('shell'), starterHas('spark')].join(); return o; })()`);
    check('THE STARTER DECK\'S PICK (2026-12-19): after the evolve the Crystal asks, a box with the three (SPARK, SHELL, SHIFT; renamed 2026-12-20), each NAME · STYLE · DIFFICULTY, its line in the owner\'s words and its four cards, waiting; till then your deck is the ten NEUTRAL energy cards (a Carrier\'s prize cards are yours, in no deck); the one tapped is given (its 12 tactic cards, its RESONANCE card, 6 energy of its element, 2026-12-20), its deck of 25 built and in use; then the end, the save says so and which; the other two not sold (the owner, 2026-12-19: free at RP 1100 and 1200 once RP is built)', () => {
        same(dk.box, 'null', 'the Crystal\'s box: its line, no buttons (the decks are the panel\'s since 2026-12-20)'); same(dk.hold, true, 'it waits');
        const ps = dk.ps0, sum = f => f.reduce((t, x) => t + Number(x.split('\u00d7')[1]), 0);
        same([ps.title, ps.sub].join(' / '), 'PICK YOUR FIRST DECK / EACH DECK HAS 28 CARDS. TAKE ONE. YOU KEEP ALL 28.', 'THE PICK\'S PANEL (the owner, 2026-12-20: "it\'s not clear that the user is receiving a deck"): its heading');
        same(ps.rows.map(r => [r.head, r.tag, r.line, r.take, r.toggle].join('|')).join(' / '), 'SPARK \u00b7 ATTACK \u00b7 EASY|STARTER DECK \u00b7 28 CARDS|Hit first and hit hard. Push enemies back, break their blocks, and let one follower act twice.|TAKE SPARK|SHOW CARDS \u25be / SHELL \u00b7 DEFENSE \u00b7 EASY|STARTER DECK \u00b7 28 CARDS|Let them come to you. Block the hit, then strike back harder.|TAKE SHELL|SHOW CARDS \u25be / SHIFT \u00b7 CONTROL \u00b7 TRICKY|STARTER DECK \u00b7 28 CARDS|Move the fight. Pull, swap and shove enemies out of place, then hit them where they stand.|TAKE SHIFT|SHOW CARDS \u25be', 'each row a STARTER DECK of 25: NAME · STYLE · DIFFICULTY, its line (the owner\'s), TAKE, SHOW CARDS');
        same(ps.rows.map(r => r.strip.join(', ')).join(' / '), 'HEAVY BLOW \u00d73, GUARD BREAK \u00d73, QUICK STEP \u00d73, TAG TEAM \u00d73, WARP FIELD \u00d71, SPARE CHANGE \u00d71, POKE \u00d71, JAB \u00d71, \u25c6 6 NEUTRAL, \u25c6 6 FLUX / PERFECT BLOCK \u00d73, COUNTER \u00d73, BRACE \u00d73, BACKLASH \u00d73, FROSTED GROUND \u00d71, SPARE CHANGE \u00d71, POKE \u00d71, JAB \u00d71, \u25c6 6 NEUTRAL, \u25c6 6 ICE / UNDERTOW \u00d73, SWAP \u00d73, VOID PULL \u00d73, QUAKE \u00d73, RIPTIDE CURRENT \u00d71, SPARE CHANGE \u00d71, POKE \u00d71, JAB \u00d71, \u25c6 6 NEUTRAL, \u25c6 6 WATER', 'collapsed, each row\'s strip: its four cards ×3, its RESONANCE card, its energy by element');
        same(JSON.stringify([ps.open, ps.chip, ps.rows.map(r => r.banners.length)]), '[null,null,[0,0,0]]', 'shut by default: no row open, no banners');
        same(dk.tog, 'shell,shell,1,true, / shift,shift,1,true, / ,,0,true, / ,,0,true,', 'SHOW CARDS: SHELL opens; SHIFT opens and SHELL shuts (one at a time); SHIFT again shuts; a deck that is not one nothing; none of it picks (the pick still owed, nothing picked)');
        const sp = dk.ps1.rows[0]; same(JSON.stringify([dk.ps1.open, sp.toggle, dk.ps1.rows[1].banners.length, dk.ps1.rows[2].banners.length, sp.strip.length]), '["spark","HIDE CARDS \u25b4",0,0,0]', 'SPARK open: its button HIDE CARDS, its strip become its banners, the others shut');
        same(sp.banners.join(', '), 'HEAVY BLOW FREE \u00d73, GUARD BREAK FREE \u00d73, QUICK STEP FREE \u00d73, TAG TEAM FREE \u00d73, WARP FIELD 2 \u00d71, SPARE CHANGE FREE \u00d71, POKE FREE \u00d71, JAB FREE \u00d71, NEUTRAL ENERGY \u00d76, FLUX ENERGY \u00d76', 'open: a small banner a kind of card (the owner, 2026-12-20: "Just small little banners"), its NAME, its cost, how many; no card faces');
        same(sum(sp.banners), 28, 'its banners count 25');
        same(dk.chips.join(' / '), 'tactic:heavy_blow|tactic:heavy_blow|MODIFY \u00b7 FREE FOR BRAWLERS \u00b7 ANY OTHER CLASS 3 ENERGY \u00b7 This attack: +50% damage, all physical. PUSH each enemy hit 1 hex.|true / energy:flux|energy:flux|ENERGY \u00b7 NO COST \u00b7 In a battle: 1 FLUX energy, to pay what a card costs.|true / |||true / |||true', 'a banner tapped unfolds its effect (its type, its cost, its words), one at a time; tapped again it folds; one of another deck nothing; none of it picks');
        same(dk.chipShut, null, 'the row shut: no banner unfolded');
        dk.ps0.rows.forEach(r => same(r.strip.reduce((t, x) => t + Number(x.split(/[\u00d7 ]/).filter(Boolean).find(y => /^\d+$/.test(y))), 0), 28, r.id + '\'s strip counts 28'));
        same(JSON.stringify([dk.ps2.shown, dk.ps2.open, dk.ps2.chip]), '[false,null,null]', 'taken: the panel gone, no row open');
        same(dk.obj, 'ct:deck / PICK YOUR FIRST DECK: SPARK, SHELL OR SHIFT. / TAP SHOW CARDS TO LOOK. TAP TAKE TO KEEP IT.', 'the quest box');
        same(JSON.stringify([dk.pend, dk.deck0, dk.shop0, dk.bad]), '[true,"6:10","undefined",false]', 'before: the pick owed, the deck ten energy cards and THE STARTER PACK\'s six cards (the Carriers\' prize cards, ' + dk.own0 + ' kinds, are owned and in no deck), none sold, a deck that is not one refused');
        same(dk.pick, true, 'TAKE SHELL'); same(dk.got, 'shell:SHELL:28:12:6:6:6:true/3,true/3,true/3,true/3:1:0:2', 'SHELL is yours: its deck of 25 in use (12 energy: 6 NEUTRAL, 6 ICE given with it, 2026-12-20), each of its four cards ×3 owned (a prize card more of one) and ×3 in it, FROSTED GROUND, none of SPARK\'s; two decks: SHELL, and your first deck kept with THE STARTER PACK\'s cards in it (the owner, 2026-12-26: "you keep those cards")');
        same(dk.after, 'done,false,,false,story:board:look,false', 'the end: no beat running, no hint, no box, QUESTS on to the quest line (the Circuit\'s board, 2027-01-02), a second pick refused'); ok(dk.lines.some(l => l === 'crystal:' + dk.said), 'the Crystal\'s line: ' + dk.lines.join(' | '));
        same(JSON.stringify([dk.save.ctut.beat, dk.save.decks.starter, dk.save.decks.starters]), '["done","shell",["shell"]]', 'the save: the end, the starter picked'); same(dk.buy, 'true,false', 'SHELL is yours; SPARK is not, and no shop sells it (it will come free with RP, not built)');
    });
    const storeDone = { [SAVE]: G.store.getItem(SAVE) };
    check('one chosen: it evolves into that element\'s form for its class, the Crystal\'s card given and spent, the others never given (your stock as it was); "Better! Now you are ready." (approved); then the starter deck\'s pick (2026-12-19), the last beat before the end', () => {
        same(JSON.stringify([ev.choose, ev.done, ev.form === ev.want, ev.el, ev.s1 === ev.s0, ev.again]), '[true,true,true,true,true,false]', 'the choice showing, evolved, its form, its element, the stock, a second');
        same(ev.lines.join(' | '), 'crystal:' + L.better + ' | crystal:' + dk.ask, 'the line, then the starter deck\'s pick asked (2026-12-19)'); same(L.better, 'Better! Now you are ready.', 'the approved line');
        same(JSON.stringify([ev.beat, ev.on, ev.hint, ev.feed]), '["deck",true,"",false]', 'the beat (the starter deck\'s pick, the last before the end: 2026-12-19), running, the hint, the box'); same(ev.obj, 'ct:deck', 'the quest box'); same(ev.save && ev.save.beat, 'deck', 'the save');
    });

    group('THE GAME WITHOUT EVOLVING BY SACRIFICE (not the players\' game)');
    const N = await boot('?hexfloor');
    check('without EVOLVING BY SACRIFICE: picked, on to Toasty unevolved; at the evolve CHOOSE ITS EVOLUTION gives the forms as the box\'s own buttons, a tap the form at once', () => {
        toPick(N, [0.1, 0.7, 0.3, 0.2]);
        const r = N.J(`(function(){ const f = circuitTutorialPicked(), a = { pk: __pk, sac: energySacrificeOn(), lv: f.level, ev: f.evolved || null, beat: circuitTutorialBeat() }; dialogueClear(); __at(circuitTutorialSpots().stage); _ctGo('choose'); __tick(1);
            a.choose = circuitTutorialChoose(); const F = _dlgCur && _dlgCur.key === 'ctut:feed:forms' ? _dlgCur : null; a.n = F ? F.choices.length : 0; a.want = circuitTutorialGift(f).length; a.tap = F ? F.choices[0].fn() : null; __tick(1); a.form = !!f.evolved; a.after = circuitTutorialBeat(); return a; })()`);
        ok(r.pk && r.pk.d <= 1.8 && r.pk.stand, 'the landing: ' + JSON.stringify(r.pk));
        same(JSON.stringify([r.sac, r.lv, r.ev, r.beat]), '[false,8,null,"carrier"]', 'sacrifice, level, form, beat'); same(JSON.stringify([r.choose, r.n === r.want && r.n > 1, r.tap, r.form, r.after]), '[true,true,true,true,"deck"]', 'the box\'s buttons, a tap, evolved, on to the starter deck\'s pick (2026-12-19; it was the end)');
    });

    group('HOLD UNTIL THE BEAT (the owner, 2026-12-12: "Hold until the beat"): NO EVOLVING BEFORE THE CRYSTAL\'S EVOLVE BEAT, BY ANY CARD OR WAY');
    const P = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(P, [0.7, 0.1, 0.4, 0.8]);
    check('THE HOLD LIFTED (the owner, 2026-12-20: "Lift hold; keep level 8"; it was "Hold until the beat", 2026-12-12): in every beat from the pick to the evolve, nothing holds your follower; a card of your own may evolve it at once, at its level, and after battle 2 the tutorial goes straight on to the starter deck\'s pick', () => {
        const r = P.J(`(function(){ const f = circuitTutorialPicked(), lv = f.level; dialogueClear(); energyAdd('fire', 1); const holds = ['carrier', 'egg1', 'next', 'egg2'].map(b => { _ct.beat = b; return circuitTutorialEvolveHold(f); });
            _ct.beat = 'egg2'; const why = energyEvolveWhyNot(f, 'fire'); const out = [holds.every(h => h === null), why === null, !f.evolved, f.level === lv, _ctPastEvolve()]; _ct.beat = 'carrier'; return out.join(); })()`);   /* (allowed, not done here: the check below evolves it at the beat) */
        same(r, 'true,true,true,true,deck', 'no beat holds it; a card of your own may evolve it at once (no reason refuses it), at its own level; past the evolve beat, the starter deck\'s pick');
    });
    check('RELEASED AT THE BEAT: at the Crystal\'s evolve beat a card of your own evolves it as before (the Crystal\'s box goes, "Better..."); and in a game past the tutorial nothing is held', () => {
        const r = P.J(`(function(){ const f = circuitTutorialPicked(); dialogueClear(); _ctGo('choose'); const why = energyEvolveWhyNot(f, 'fire'), hold = circuitTutorialEvolveHold(f), ev = energyEvolve(f, 'fire'); __tick(1);
            return { why, hold, ev, beat: circuitTutorialBeat(), lines: __ctLines(), after: circuitTutorialEvolveHold(followers[0]) }; })()`);
        same(JSON.stringify([r.why, r.hold, r.ev, r.beat, r.after]), '[null,null,true,"deck",null]', 'at the beat: no reason, evolved, on to the starter deck\'s pick (2026-12-19; it was the end), nothing held after');
        ok(r.lines.some(l => /Better! Now you are ready\./.test(l)), 'the lines: ' + r.lines.join(' | '));
    });

    group('BATTLE 2 PLAYED OUT: ROUND 1 FOUGHT, THE EGG EVOLVES AS ROUND 2 BEGINS');
    const RB = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(RB, [0.3, 0.5, 0.1, 0.9]);
    const rb = RB.J(`(function(){ dialogueClear(); _ctGo('egg1'); circuitTutorialEgg('sniper'); __tick(60, true); const q = __challenge('carrier_ice'); for (let i = 0; i < 3000 && !(_cb.phase === 'on' && _cb.round >= 1); i++) _simStep(false);   /* (the turns begun: THE BATTLE STAGE, 2026-12-12) */
        const o = { beat: circuitTutorialBeat(), round0: _cb.round, foes: _cb.foes.length, squad: _cbSquad().filter(u => u && u.isFollower).length }; let k = 0;
        for (; k < 6000 && _cb.round < 2 && cardBattleActive(); k++) { if (cardBattleTurn() === 'you' && !_cb.playing) { const e = _cb.foes.find(_cbFoeOk); for (const m of _cbSquad()) if (m && m.isFollower) { try { cardBattlePlay(m, 'basic', null, e); } catch (x) {} } if (!cardBattleEndTurn()) { for (const m of _cbSquad()) if (m && m.isFollower) { try { cardBattlePlay(m, 'block'); } catch (x) {} } cardBattleEndTurn(); } } _simStep(false); }
        o.k = k; o.round = _cb.round; o.forms = q.forms.map(a => a.evolved || 'egg').join(); o.log = _cb.log.map(L => L.text).filter(t => /EVOLVES INTO/.test(t)); o.te = circuitTutorialRobotEvolve(); o.hp = q.forms.every(a => a.health > 0 && a.health <= a.maxHealth); return o; })()`);
    check('a real round 1 (your two followers strike, its two eggs act by its plan), then as round 2 begins the Ice Carrier gives up an ice card and its first egg still standing evolves (FROST MAW, or RIMESTAR if the Brawler egg fell), said once in the log', () => {
        same(JSON.stringify([rb.beat, rb.round0, rb.foes, rb.squad]), '["next",1,2,2]', 'the beat, round 1, its eggs, your followers'); ok(rb.round === 2, 'round 2 never began (' + rb.k + ' steps, round ' + rb.round + ')');
        ok(/^(maw,egg|egg,rimestar)$/.test(rb.forms), 'its eggs at round 2 (the first still standing evolved): ' + rb.forms); same(rb.log.length, 1, 'the log: ' + JSON.stringify(rb.log)); ok(/^ICE CARRIER · ICE ENERGY · ICE (BRAWLER|MAGE) EVOLVES INTO (FROST MAW|RIMESTAR)$/.test(rb.log[0] || ''), 'its words: ' + rb.log[0]);
        same(JSON.stringify([rb.te && rb.te.round, rb.hp]), '[2,true]', 'the record, its health');
    });

    // THE SCRIPTED LESSONS (the owner, 2026-12-12: "Scripted lessons"; FACILITY-CIRCUIT.md §0: the five-turn lesson split across both matches): every line the agent's draft, provisional
    const LX = (await boot('')).J('CIRCUIT_TUTORIAL.lessons');
    const LB = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(LB, [0.3, 0.5, 0.1, 0.9]);
    LB.run(`globalThis.__you = function () { for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && (_cb.turn.who === 'you' && !_cb.playing)); i++) _simStep(false); };
        globalThis.__ls = function () { const L = circuitTutorialLesson(); return { round: _cb.round, turn: _cb.turn && _cb.turn.who, step: L && L.step, done: L ? L.done.join() : '', hint: L ? L.hint : '', shown: (function () { try { _cbEls.at = -1e9; cardBattleScreen(); return _cbEls.turn ? String(_cbEls.turn._t || '') : 'none'; } catch (e) { return 'err ' + e.message; } })(), lines: dialogueLines().filter(l => /^ctut:(lesson|freeze)/.test(l.group || '')).map(l => l.text) }; };
        Object.defineProperty(globalThis, '__beeps', { get: () => (circuitTutorialLesson() || { beeps: [] }).beeps, configurable: true });`);
    // LESSONS 1 AND 2 OF THE REDESIGN (the owner, 2026-12-26: "You get to pick it"; "Looks good"): on the uniform battle screen the first thing asked is to tap your follower
    const LU = await boot('?hexfloor&engine=3d&battles=cards&instinct&uniform');
    toPick(LU, [0.3, 0.5, 0.1, 0.9]);
    LU.run(`globalThis.__you = function () { for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && (_cb.turn.who === 'you' && !_cb.playing)); i++) _simStep(false); };`);
    const lu = LU.J(`(function(){ __challenge('carrier_fire'); __you(); for (let i = 0; i < 40; i++) { frame++; facilityTutorialTick(); } const f = circuitTutorialPicked(), said = () => dialogueLines().filter(l => /^ctut:lesson/.test(l.group || '')).map(l => l.text), L0 = circuitTutorialLesson(), o = { uni: uniformOn(), step: L0.step, hint: L0.hint, said0: said() };
        o.refused = [_cbOrder(f, 'walk', null, { x: f.x + 1, y: f.y, tile: true }), _cb.say && _cb.say.text]; circuitTutorialLessonPicked(f); const L1 = circuitTutorialLesson(); o.after = [L1.step, L1.hint, L1.done.join()]; o.said1 = said(); circuitTutorialLessonPicked(f); o.again = said().length;
        const sq = cardBattleWalkSquares(f); o.walk = _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); o.done = circuitTutorialLesson().done.join(); return o; })()`);
    // A MAGE PICKED (the owner's player, from a game, 2026-12-28: "she's unable to drag one of her cards [...] attack because it's a mage and has no energy"): the dice above always pick a Technician,
    // so the picked follower is made a Mage (and, the control, a Brawler) before battle 1
    const mageRun = async role => { const G = await boot('?hexfloor&engine=3d&battles=cards&instinct&uniform'); toPick(G, [0.3, 0.5, 0.1, 0.9]);
        G.run(`globalThis.__you = function () { for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && (_cb.turn.who === 'you' && !_cb.playing)); i++) _simStep(false); };`);
        return G.J(`(function(){ const o = {}, f = circuitTutorialPicked(); f.role = '${role}'; _applyFollowerLevel(f, true); f.health = f.maxHealth; __challenge('carrier_fire'); __you(); for (let i = 0; i < 40; i++) { frame++; facilityTutorialTick(); }
            const basic = () => { const c = cardBattleCards(f).find(x => x.kind === 'basic'); return !!c && c.ready; }, st = () => [circuitTutorialLesson().step, circuitTutorialLesson().hint, _cb.en.hand.length, basic()];
            o.cost = cardBattleCost(f, 'basic', null); o.r1 = st(); circuitTutorialLessonPicked(f); const sq = cardBattleWalkSquares(f); cardBattlePlay(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); cardBattleEndTurn(); __you(); for (let i = 0; i < 40; i++) { frame++; facilityTutorialTick(); }
            o.r2 = st(); const e = _cb.foes.filter(_cbFoeOk)[0]; o.atk = cardBattlePlay(f, 'basic', null, e); o.done = circuitTutorialLesson().done.join();
            /* the top-up, on its own, in a round the lesson does not script: what the basic attacks cost, less what is held */ o.scripted = circuitTutorialLessonTopUp(); const LD = circuitTutorialLessonDraw; circuitTutorialLessonDraw = () => null; _cb.orders.length = 0; _cb.en.hand.length = 0; _cbStoreOf(_cb).length = 0; _cb.en.on.clear(); o.top = [circuitTutorialLessonTopUp(), _cb.en.hand.length, circuitTutorialLessonTopUp()]; _cb.en.hand.length = 0; _cb.en.on.set(f, ['none']); o.held = circuitTutorialLessonTopUp(); circuitTutorialLessonDraw = LD; return o; })()`); };
    const MG = await mageRun('sniper'), BR = await mageRun('brawler');
    group('A MAGE PICKED: ITS BASIC ATTACK COSTS ENERGY, AND THE LESSON HAS IT');
    check('battle 1 with a Mage (the owner\'s player, 2026-12-28: "unable to drag one of her cards [...] attack because it\'s a mage and has no energy"): the BASIC ATTACK lesson\'s round holds the 1 energy its basic attack costs, its card is ready, the hint is the lesson\'s, and the attack is ordered and the lesson passed (it had none, and the lesson could not be passed); a Brawler\'s round holds none, as before', () => {
        same(MG.cost, 1, 'a Mage\'s basic attack costs 1'); same(JSON.stringify(MG.r1), '["move","TAP YOUR FOLLOWER",0,false]', 'round 1, MOVE\'s: no energy yet');
        same(JSON.stringify(MG.r2), JSON.stringify(['attack', LX.hints.attack.replace('{BASIC}', 'BASIC ATTACK'), 1, true]), 'round 2, the BASIC ATTACK lesson: 1 energy in your hand, its card ready'); same(MG.atk, true, 'the attack ordered'); ok(/attack/.test(MG.done), 'the lesson passed: ' + MG.done);
        same(BR.cost, 0, 'a Brawler\'s costs nothing'); same(JSON.stringify(BR.r2.slice(0, 1).concat(BR.r2.slice(2))), '["attack",0,true]', 'a Brawler: no energy added, its card ready as before'); same(BR.atk, true, 'its attack ordered');
    });
    check('every round of a lesson match has the energy your followers\' basic attacks cost: with none in your hand, bank or on it a Mage gets 1, once; holding 1 on itself, none; a Brawler, never', () => {
        same(MG.scripted, 0, 'not in battle 1\'s scripted rounds: they hold what their lesson names'); same(JSON.stringify(MG.top), '[1,1,0]', 'a Mage: 1 added, then no more'); same(MG.held, 0, 'a Mage holding 1'); same(JSON.stringify(BR.top), '[0,0,0]', 'a Brawler');
    });
    group('THE REDESIGN · BATTLE 1, LESSONS 1 AND 2: PICK YOUR FOLLOWER, ITS CARD (the uniform battle screen)');
    check('round 1 opens on PICK: the Crystal asks you to tap your follower, the hint says so, and an order is refused till you have; picked, its card\'s line and then MOVE\'s, the hint MOVE\'s; MOVE then taken', () => {
        same(lu.uni, true, 'the uniform screen'); same(JSON.stringify([lu.step, lu.hint, lu.said0]), JSON.stringify(['move', LX.hints.pick, [LX.lines.pick]]), 'the pick asked'); same(JSON.stringify(lu.refused), JSON.stringify([false, LX.refuse + LX.hints.pick]), 'an order refused');
        same(JSON.stringify(lu.after), JSON.stringify(['move', LX.hints.move, 'pick']), 'picked: on to MOVE'); ok(lu.said1.indexOf(LX.lines.card) >= 0 && lu.said1.indexOf(LX.lines.move) >= 0 && lu.said1.indexOf(LX.lines.card) < lu.said1.indexOf(LX.lines.move), 'its card\'s line, then MOVE\'s: ' + JSON.stringify(lu.said1));
        same(lu.again, lu.said1.length, 'picked again: nothing said twice'); same(lu.walk, true, 'MOVE taken'); same(lu.done, 'pick,move', 'the steps done'); });
    const lu2 = LU.J(`(function(){ const o = {}; __win(circuitRobots().find(q => q.id === 'carrier_fire')); dialogueClear(); circuitTutorialEgg('sniper'); __tick(60, true); for (const f of followers) f.health = f.maxHealth; const four = () => ['jab', 'hunker', 'steady'].map(id => tacticOwned(id)).join(), own0 = four() + '|' + starterPackHad(); __challenge('carrier_ice'); __you();
        const sq = () => _cbSquad().filter(f => f && f.isFollower), said = () => dialogueLines().filter(l => /^ctut:lesson/.test(l.group || '')).map(l => l.text), LS = () => { const L = circuitTutorialLesson(); return [_cb.round, L.step, L.goal, L.hint, L.done.join(), L.passed.join()]; };
        const all = () => { for (const f of sq()) _cbOrder(f, 'basic', null, _cb.foes.find(_cbFoeOk)) || _cbOrder(f, 'block'); dialogueClear(); cardBattleEndTurn(); __you(); };
        o.r1 = LS(); o.said1 = said(); o.refused = circuitTutorialLessonGate(sq()[0], 'block', null) === null; all();
        o.r2 = LS(); o.said2 = said(); { const e = _cb.en.hand[0] || _cb.en.pool[0] || 'none'; while (_cb.en.hand.length < 3) _cb.en.hand.push(e); for (const id of ['steady', 'hunker']) if (_cb.tc.hand.indexOf(id) < 0) _cb.tc.hand.push(id); }   /* (a hand that leaves two sets and an energy card once the MODIFY card is paid for: the deal is by chance) */ const f0 = sq().find(f => cardBattleCards(f).some(c => c.kind === 'chance' && c.ready && tacticDef(c.id).half)), c0 = f0 && cardBattleCards(f0).find(c => c.kind === 'chance' && c.ready && tacticDef(c.id).half);
        o.place = !!c0 && cardBattlePlay(f0, 'chance', c0.id, true); o.why = o.place ? '' : (c0 ? c0.id + ' · ' : 'no card · ') + (_cb.say && _cb.say.text); o.r2b = LS(); o.said2b = said();
        o.set = uniHandSet('attack'); o.r2c = LS(); o.said2c = said(); o.en = _cb.en.hand.length; o.store = cardBattleStoreIn(_cb.en.hand[0]); o.r2d = LS(); o.bank = cardBattleStore().energy.length; uniHandSet(null); all();
        o.r3 = LS(); o.said3 = said(); circuitTutorialLessonPicked(sq()[0]); o.r3b = LS(); all();
        o.r4 = LS(); o.said4 = said(); o.released = circuitTutorialLesson().released; o.own = own0 + ' > ' + four() + '|' + starterPackHad() + '|' + ['jab', 'hunker', 'steady'].map(id => deckHas(deckActive(), deckKeyTactic(id))).join() + '|' + cardBattleLog().some(l => /DOUBLE EIGHT STARTER PACK/.test(l)); return o; })()`);
    group('THE REDESIGN · BATTLE 2, LESSONS 9 TO 16 ON THE UNIFORM BATTLE SCREEN: A GOAL EACH TIME, THE NEXT AT ONCE WHEN ONE IS MET (the owner, 2026-12-26: "Locked in battle 1, freer after")');
    check('round 1 · TWO ORDERS (nothing refused); round 2 · THE STARTER CARDS: JAB dropped on a follower, and THE SETS\' lesson comes at once (the lent cards\' line gone); a set tapped, THE BANK\'s; an energy card stored, nothing more to do', () => {
        same(JSON.stringify([lu2.r1.slice(0, 4), lu2.said1, lu2.refused]), JSON.stringify([[1, 'plan', null, LX.hints.plan], [LX.lines.plan], true]), 'round 1');
        same(JSON.stringify([lu2.r2.slice(0, 4), lu2.said2.indexOf(LX.lines.lent) >= 0]), JSON.stringify([[2, 'lent', 'lent', LX.hints.lent], true]), 'round 2: the lent cards');
        same(JSON.stringify([lu2.place || lu2.why, lu2.r2b.slice(1, 5), lu2.said2b.indexOf(LX.lines.lent), lu2.said2b.indexOf(LX.lines.sets) >= 0]), JSON.stringify([true, ['sets', 'sets', LX.hints.sets, 'plan,lent'], -1, true]), 'the card placed: the sets');
        same(JSON.stringify([lu2.set, lu2.r2c.slice(1, 5), lu2.said2c.indexOf(LX.lines.bank) >= 0, lu2.en > 0]), JSON.stringify(['attack', ['bank', 'bank', LX.hints.bank, 'plan,lent,sets'], true, true]), 'a set tapped: the bank, an energy card in the hand for it');
        same(JSON.stringify([lu2.store, lu2.r2d.slice(1, 6), lu2.bank]), JSON.stringify([true, ['bank', null, '', 'plan,lent,sets,bank', ''], 1]), 'stored: nothing passed');
    });
    check('round 3 · THE DICE (every die rolled) and the Instinct line; its card opened, the goal met; round 4 · THE FINISH; THE STARTER PACK is yours (the Crystal\'s gift as the match opened: two each of JAB, HUNKER and STEADY, kept)', () => {
        same(JSON.stringify([lu2.r3.slice(0, 4), lu2.said3.indexOf(LX.lines.dice) >= 0, lu2.said3.indexOf(LX.lines.instinct) >= 0]), JSON.stringify([[3, 'dice', 'dice', LX.hints.dice], true, true]), 'round 3');
        same(JSON.stringify(lu2.r3b.slice(1, 6)), JSON.stringify(['dice', null, '', 'plan,lent,sets,bank,instinct,dice', '']), 'its card opened');
        same(JSON.stringify([lu2.r4.slice(0, 4), lu2.released, lu2.said4.indexOf(LX.lines.finish) >= 0]), JSON.stringify([[4, 'finish', null, LX.hints.finish], true, true]), 'round 4: the finish');
        same(lu2.own, '0,0,0|false > 2,2,2|true|2,2,2|true', 'THE STARTER PACK: none of the three before the match; two of each yours after it, in your deck, the giving in the battle log');
    });
    // LESSON 7, UNDO (the owner's idea, 2026-12-26; UNDO on main since build 2026-11-17wu): battle 1 on the uniform screen, round 4
    const LV = await boot('?hexfloor&engine=3d&battles=cards&instinct&uniform');
    toPick(LV, [0.3, 0.5, 0.1, 0.9]);
    LV.run(`globalThis.__you = function () { for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && (_cb.turn.who === 'you' && !_cb.playing)); i++) _simStep(false); };`);
    const l7 = LV.J(`(function(){ const o = {}; __challenge('carrier_fire'); __you(); for (let i = 0; i < 40; i++) { frame++; facilityTutorialTick(); } const f = circuitTutorialPicked(), e = () => _cb.foes.find(_cbFoeOk), said = () => dialogueLines().filter(l => /^ctut:lesson/.test(l.group || '')).map(l => l.text), LS = () => { const L = circuitTutorialLesson(); _cbEls.popF = f;   /* (your follower picked, as the screen asks at each round's start: THE COMMAND ON THE SCREEN NOW, below) */ return [_cb.round, L.step, circuitTutorialLessonHint(), L.done.join()]; };
        const unpicked = () => { _cbEls.popF = player; const h = circuitTutorialLessonHint(); _cbEls.popF = f; return h; };
        const near = () => { const sq = cardBattleWalkSquares(f), g = e(); sq.sort((a, b) => Math.hypot(a[0] - g.x, a[1] - g.y) - Math.hypot(b[0] - g.x, b[1] - g.y)); return { x: sq[0][0], y: sq[0][1], tile: true }; }, end = () => { dialogueClear(); const r = cardBattleEndTurn(); __you(); return r; };
        circuitTutorialLessonPicked(f); _cbOrder(f, 'walk', null, near()); end(); _cbOrder(f, 'basic', null, e()); end(); cardBattleAttach(cardBattleEnergyHand()[0], f); _cbOrder(f, 'move', (cardBattleCards(f).find(c => c.kind === 'move') || {}).id, e()); end();
        const faces = () => [f, e()].map(u => (diceStateOf(u) || { faces: [] }).faces.length).join(); o.dice = [CARD_BATTLE.dice !== false, diceScheduledRound(3), circuitTutorialNoDice(), faces()];
        o.un4 = unpicked(); o.r4 = LS(); o.said4 = said(); o.atk = [_cbOrder(f, 'basic', null, e()), _cb.say && _cb.say.text]; const sq = cardBattleWalkSquares(f); o.walk = _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true });
        o.take = LS(); o.saidTake = said(); o.end = [cardBattleEndTurn(), _cb.say && _cb.say.text]; o.blk = [_cbOrder(f, 'block'), _cb.say && _cb.say.text]; o.undo = cardBattleUndo(); o.orders = _cb.orders.length;
        o.back = LS(); o.saidBack = said(); o.blk2 = [_cbOrder(f, 'block'), _cb.say && _cb.say.text]; o.hit = _cbOrder(f, 'basic', null, e()) || _cbOrder(f, 'move', (cardBattleCards(f).find(c => c.kind === 'move') || {}).id, e()); o.after = LS(); o.end2 = end();
        o.r5 = LS(); o.said5 = said(); o.released = circuitTutorialLesson().released; o.tap = [circuitTutorialTapHint(), targetFirstPick(e()), (targetFirstCards() || []).length > 0, circuitTutorialTapHint(), circuitTutorialLessonHint()]; targetFirstClose(true); _cbOrder(f, 'basic', null, e()) || _cbOrder(f, 'block'); o.tapEnd = end(); o.over = circuitTutorialBeat(); o.overIn = 0; for (let q = 0; q < 6 && circuitTutorialLesson(); q++) { o.overIn++; _cbOrder(f, 'basic', null, e()) || _cbOrder(f, 'walk', null, near()) || _cbOrder(f, 'block'); end(); }   /* (a blow can miss or be out of reach: the next one that lands knocks the egg out) */ o.over = circuitTutorialBeat(); if (circuitTutorialLesson()) o.r6 = [LS()[2], said().indexOf(CIRCUIT_TUTORIAL.lessons.lines.tap), circuitTutorialTapHint()]; o.dice5 = [diceScheduledRound(5), faces()]; return o; })()`);
    group('THE REDESIGN · BATTLE 1, LESSON 7: UNDO (the uniform battle screen; the owner\'s idea: "you fudged up and you need to undo a move")');
    check('round 4 · the Crystal asks for a MOVE back (an attack refused); the MOVE ordered, the Crystal takes it back in words and asks for UNDO (END TURN and any order refused); UNDO pressed, the MOVE is gone, "Good as new", and a hit is asked for (a block refused); the hit ordered, END TURN; round 5 · the finish, with its clean save', () => {
        same(JSON.stringify([l7.r4, l7.said4]), JSON.stringify([[4, 'undo', LX.hints.undoMove, 'pick,move,attack,energy'], [LX.lines.undoMove]]), 'round 4'); same(JSON.stringify(l7.atk), JSON.stringify([false, LX.refuse + LX.hints.undoMove]), 'an attack refused'); same(l7.walk, true, 'the MOVE ordered');
        same(JSON.stringify([l7.take.slice(1, 3), l7.saidTake.indexOf(LX.lines.undoTake) >= 0]), JSON.stringify([['undo', LX.hints.undo], true]), 'UNDO asked for'); same(JSON.stringify([l7.end, l7.blk]), JSON.stringify([[false, LX.refuse + LX.hints.undo], [false, LX.refuse + LX.hints.undo]]), 'END TURN and an order refused');
        same(JSON.stringify([l7.undo, l7.orders, l7.back.slice(1), l7.saidBack.indexOf(LX.lines.undoDone) >= 0]), JSON.stringify([true, 0, ['undo', LX.hints.attack.replace('{BASIC}', 'BASIC ATTACK'), 'pick,move,attack,energy,undo'], true]), 'UNDO: the MOVE gone, the line, a hit asked for');
        same(JSON.stringify([l7.blk2[0], l7.hit, l7.after[2], l7.end2]), JSON.stringify([false, true, LX.hints.end, true]), 'a block refused, the hit ordered, then the command is END TURN'); same(JSON.stringify([l7.r5.slice(0, 3), l7.said5, l7.released]), JSON.stringify([[5, 'free', LX.hints.tap], [LX.lines.free, LX.lines.tap], true]), 'round 5: the finish with its clean save, then TAP THE EGG');
    });
    check('TAP THE ENEMY (the owner, 2026-12-29: "The robot coaching your first battle says it in one line, and the enemy glows until you tap it. It shows once and never comes back."): asked for in round 5; the egg tapped, its attacks come up and the hint and the glow go; not said again the round after', () => {
        same(JSON.stringify(l7.tap), JSON.stringify([true, true, true, false, LX.hints.finish]), 'asked, tapped, its attacks up, gone (the command then: the aim)'); same(l7.un4, LX.hints.undoMove, 'round 4 with its cards down: the MOVE is asked all the same (LIKE A CHESS PIECE: the follower itself is dragged)');
        same(JSON.stringify([l7.tapEnd, l7.r6 || null, l7.over]), JSON.stringify([true, null, 'egg1']), 'THE FINISH: the next blow that lands after the lessons knocks its egg out, the match is won (round 5\'s, or the first after it that lands: a blow can miss; ' + l7.overIn + ' more rounds here)'); });

    check('NO DICE IN THE TUTORIAL\'S FIRST BATTLE (the owner, 2026-12-26: "Keep the dice out of tutorial battle 1"): the dice are on and rounds 3 and 5 are rolling rounds, yet neither your follower nor Toasty\'s egg has a face after them; battle 2 still rolls in round 3 (its dice lesson, above)', () => {
        same(JSON.stringify(l7.dice), JSON.stringify([true, true, true, '0,0']), 'after round 3'); same(JSON.stringify(l7.dice5), JSON.stringify([true, '0,0']), 'after round 5'); same(lu2.r3[1], 'dice', 'battle 2: the dice lesson in round 3');
    });

    // THE CARRIERS ARE QUIET IN THE TUTORIAL (the owner, 2026-12-26: "Keep the robots quiet in the tutorial")
    group('THE CARRIERS ARE QUIET IN THE TUTORIAL: NONE OF THEIR OWN LINES, A READOUT OVER TAP TO FIGHT WHEN YOU WALK UP');
    const qt = LB.J(`(function(){ const R = id => circuitRobots().find(x => x.id === id), fire = R('carrier_fire'), other = circuitRobots().find(x => !/^carrier_(fire|ice)$/.test(x.id)); dialogueClear();
        const o = { beat: circuitTutorialBeat(), quiet: [circuitTutorialQuiet(fire), circuitTutorialQuiet(R('carrier_ice')), other ? circuitTutorialQuiet(other) : false], talk: ['challenge', 'lose', 'win'].map(m => _ciTalk(fire, m)), said: dialogueLines().length };
        __at(_ctStand(fire.x + 1.5, fire.y)); _ciAskTick(); const L = dialogueLines().filter(l => l.group === 'circuit:ask'); o.ask = L.map(l => l.text); o.asking = circuitAsking() === fire; o.hello = CIRCUIT.lines.carrier_fire.hello; dialogueClear(); _ciAskStop(); return o; })()`);
    const qs = (await boot('?hexfloor&tutorial=skip')).J(`circuitTutorialQuiet(circuitRobots().find(x => x.id === 'carrier_fire'))`);
    check('while the tutorial is on, Toasty and the ice Carrier say none of their lines (challenged, beaten, winning: nothing said), another robot is not silenced; walked up to, Toasty asks with his readout, not his hello; the tutorial passed, he talks as any robot', () => {
        same(JSON.stringify([qt.beat, qt.quiet, qt.talk, qt.said]), JSON.stringify(['carrier', [true, true, false], [false, false, false], 0]), 'quiet');
        same(JSON.stringify([qt.ask, qt.asking]), JSON.stringify([[LX.beeps.ask], true]), 'the readout, asking'); ok(qt.hello && qt.ask.indexOf(qt.hello) < 0, 'not his hello'); same(qs, false, 'the tutorial passed: not silenced');
    });
    group('THE LESSONS · BATTLE 1, TOASTY: MOVING, ATTACKING, ENERGY (one a round, the Crystal naming the card)');
    const l1 = LB.J(`(function(){ __challenge('carrier_fire'); __you(); for (let i = 0; i < 40; i++) { frame++; facilityTutorialTick(); } const f = circuitTutorialPicked(), hn = () => cardBattleEnergyHand().length + ':' + cardBattleDeckState().hand.filter(x => x !== 'shuffle').length + ':' + cardBattleDeckState().left, o = { r1: __ls(), beeps: __beeps.slice() }; o.link = [cardBattleBank().link]; o.h1 = hn() + ':' + deckActive().name + ':' + starterPending();   /* (THE LESSON'S HAND AND BANK, 2026-12-20: the bank's energy : the cards : left in the deck) */
        o.att = [_cbOrder(f, 'basic', null, _cb.foes[0]), _cb.say && _cb.say.text]; const sq = cardBattleWalkSquares(f), e = _cb.foes[0]; sq.sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y));
        o.walk = _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); o.after = __ls(); o.calm = _cb.rob.played.length; dialogueClear(); cardBattleEndTurn(); __you(); o.r2 = __ls(); o.h2 = hn(); o.link.push(cardBattleBank().link); o.calm2 = _cb.rob.played.length;
        o.att2 = _cbOrder(f, 'basic', null, _cb.foes[0]); dialogueClear(); cardBattleEndTurn(); __you(); o.r3 = __ls(); o.h3 = hn(); o.link.push(cardBattleBank().link);
        o.bas3 = [_cbOrder(f, 'basic', null, _cb.foes[0]), _cb.say && _cb.say.text]; const h = cardBattleEnergyHand(); o.att3 = cardBattleAttach(h[0], f); o.then = __ls(); o.sec = (cardBattleCards(f).find(c => c.kind === 'move') || {}).name;
        o.egg = (function () { const g = _cb.foes[0], hp = g.health; { const D = typeof diceStateOf === 'function' ? diceStateOf(g) : null; if (D) D.faces = []; }   /* (its dice put away: a PHASE or AUTOTOMY face eats one hit whole, about one run in eight) */ applyDamage(g, 9999, f); const left = g.health; g.health = hp; return left; })(); o.calm3 = _cb.rob.played.length;
        o.mv = _cbOrder(f, 'move', (cardBattleCards(f).find(c => c.kind === 'move') || {}).id, _cb.foes[0]); dialogueClear(); cardBattleEndTurn(); __you(); o.r4 = __ls(); o.h4 = hn() + ':' + _cb.tc.opened; o.link.push(cardBattleBank().link);
        o.egg4 = (function () { const g = _cb.foes[0], hp = g.health; { const D = typeof diceStateOf === 'function' ? diceStateOf(g) : null; if (D) D.faces = []; } applyDamage(g, 9999, f); const left = g.health; g.health = hp; g.dead = false; return left; })();
        o.robotScript = JSON.stringify(circuitTutorialRobotScript(_cb.rob)); return o; })()`);
    check('round 1 · MOVE: the Crystal\'s line and the hint (on the page in the battle); the Carrier\'s readout as it begins; an attack refused (the step\'s card only), MOVE taken; the step done', () => {
        same(l1.r1.lines.join(' | '), LX.lines.move, 'the line'); same(JSON.stringify([l1.r1.round, l1.r1.step, l1.r1.hint, l1.r1.shown]), JSON.stringify([1, 'move', LX.hints.move, '◆ ' + LX.hints.move]), 'the round, the step, the hint, in the battle\'s banner');
        ok(l1.beeps.indexOf(LX.beeps.start) >= 0, 'the readout: ' + JSON.stringify(l1.beeps)); same(JSON.stringify(l1.att), JSON.stringify([false, LX.refuse + LX.hints.move]), 'an attack refused'); same(JSON.stringify([l1.walk, l1.after.done, l1.after.hint]), '[true,"move",""]', 'MOVE taken');
    });
    check('round 2 · BASIC ATTACK on the egg; round 3 · the energy card: an attack refused till it is attached, then the Crystal names its second attack; round 4 · free ("finish it"), the egg no longer kept up', () => {
        same(JSON.stringify([l1.r2.step, l1.r2.lines.join(), l1.r2.hint, l1.att2]), JSON.stringify(['attack', LX.lines.attack.replace('{BASIC}', 'BASIC ATTACK'), LX.hints.attack.replace('{BASIC}', 'BASIC ATTACK'), true]), 'round 2 (its basic attack named: {BASIC})');
        same(JSON.stringify([l1.r3.step, l1.r3.lines.join(), l1.r3.hint]), JSON.stringify(['energy', LX.lines.energy, LX.hints.energy]), 'round 3'); same(JSON.stringify(l1.bas3), JSON.stringify([false, LX.refuse + LX.hints.energy]), 'an attack before the energy');
        same(JSON.stringify([l1.att3, l1.then.done, l1.then.hint, l1.then.lines[0]]), JSON.stringify([true, 'move,attack,energy', 'DRAG ' + l1.sec + ' ONTO THE EGG', LX.lines.energyThenFree.replace('{SECOND}', l1.sec)]), 'attached: the second attack named (a follower not evolved: its second attack is free, so the line that is true of it, not the one about the 2ND mark)'); same(l1.mv, true, 'its second attack ordered');
        same(JSON.stringify([l1.r4.step, l1.r4.lines.join(), l1.r4.hint]), JSON.stringify(['free', LX.lines.freeNoUndo, '']), 'round 4 (till lesson 7, UNDO, is built: the line without its clean save)');
        const g4 = l1.link[3] ? l1.link[3].got : -1; same(JSON.stringify([l1.h1, l1.h2, l1.h3, l1.h4]), JSON.stringify(['0:0:0:DECK 1:true', '0:0:0', '1:0:0', g4 + ':0:0:true']), 'THE LESSON\'S HANDS AND BANK (ENERGY FROM INSTINCT, 2026-12-20; the agent\'s, provisional): the deck before the starter\'s pick is the ten NEUTRAL energy chips, so no card at all; the bank empty on the MOVE round and the BASIC ATTACK round (the MOVE round\'s end gains none), the one energy the BASIC ATTACK round\'s end brought on the energy round, then the energy round\'s end its Instinct level\'s');
    });
    check('THE LINK IN BATTLE 1 (ENERGY FROM INSTINCT, 2026-12-20): none as the MOVE round ends (its bank held for the lesson), the first energy shooting into the bank as the BASIC ATTACK round ends, then each round\'s end its level\'s', () => {
        same(JSON.stringify([l1.link[0], l1.link[1]]), '[null,null]', 'no link before the BASIC ATTACK round ends'); same(l1.link[2] && [l1.link[2].got, l1.link[2].level, l1.link[2].lost].join(), '1,1,0', 'the BASIC ATTACK round\'s end: +1 at Instinct 1');
        ok(l1.link[3] && l1.link[3].id === l1.link[2].id + 1 && l1.link[3].got === l1.link[3].level, 'the energy round\'s end: its level\'s: ' + JSON.stringify(l1.link[3]));
    });
    check('the robot\'s script: no tactic card in rounds 1 to 3 (its egg\'s plain hit), its egg kept at 1 health till round 4 (the lesson always comes), then neither', () => {
        same(JSON.stringify([l1.calm, l1.calm2, l1.calm3, l1.egg, l1.robotScript]), '[0,0,0,1,"{\\"calm\\":false}"]', 'its cards played, the egg kept, the script at round 4'); ok(l1.egg4 <= 0, 'round 4: the egg falls: ' + l1.egg4);
    });
    const l1c = LB.J(`(function(){ const f = circuitTutorialPicked(), e = _cb.foes.find(_cbFoeOk); f.health = 3; applyDamage(f, 9999, e); const o = { hp: f.health, beeps0: __beeps.length }; dialogueClear(); _cbOrder(f, 'block') || _cbOrder(f, 'basic', null, e);   /* (a block: a hit would knock the egg out now, THE FINISH) */ o.end0 = cardBattleEndTurn(); __you();
        o.r = __ls(); o.ord = _cbOrder(f, 'block') || _cbOrder(f, 'basic', null, e); o.end = cardBattleEndTurn(); o.beeps = __beeps.slice(o.beeps0); o.box = [_dlgCur].concat(_dlgQueue).some(l => l && (l.choices || []).length && /^ctut/.test(l.key || ''));
        f.health = 2; applyDamage(f, 9999, e); o.again = f.health; __win(circuitRobots().find(q => q.id === 'carrier_fire')); o.gone = circuitTutorialLesson(); o.beat = circuitTutorialBeat(); return o; })()`);
    check('YOU CANNOT LOSE, NO PAUSE (the owner, 2026-12-12: "Cut", "No pause; the follower just can\'t fall"): a blow that would fell your follower leaves it at 1; as your next round begins no pause, no box, no line, no readout: an order and END TURN as ever; spared again; the match won, the lesson over', () => {
        same(l1c.hp, 1, 'spared at 1 health'); same(JSON.stringify([l1c.r.step, l1c.r.hint, l1c.r.lines]), JSON.stringify(['free', '', []]), 'the next round: no pause, no line');
        same(JSON.stringify([l1c.end0, l1c.ord, l1c.end, l1c.box, l1c.beeps]), JSON.stringify([true, true, true, false, []]), 'an order, END TURN, no box, no readout');
        same(l1c.again, 1, 'spared again'); same(JSON.stringify([l1c.gone, l1c.beat]), '[null,"egg1"]', 'the lesson over, the egg beat');
    });

    group('THE LESSONS · BATTLE 2, THE ICE CARRIER, ON THE SCREEN BEFORE THE UNIFORM ONE: PLANNING A TURN, THE LENT CARDS, ITS EGG EVOLVING, THE DICE, THE FINISH (no freeze, no lent COUNTER: the owner, 2026-12-12; the redesign, 2026-12-26)');
    const l2 = LB.J(`(function(){ dialogueClear(); circuitTutorialEgg('sniper'); __tick(60, true); for (const f of followers) f.health = f.maxHealth; const q = __challenge('carrier_ice'); __you(); const sq = () => _cbSquad().filter(f => f && f.isFollower);
        const cnt = () => [_cb.tc.hand, _cb.tc.used, _cb.tc.pool].reduce((n, p) => n + p.filter(x => x === 'counter').length, 0); const o = { r1: __ls(), script: JSON.stringify(circuitTutorialRobotScript(_cb.rob)), n0: cnt(), ends: [], said: [], picks: 0, dice: CARD_BATTLE.dice !== false, deck: [_cb.tc.name, _cb.en.gives, _cb.tc.hand.concat(_cb.tc.pool).slice().sort().join(), _cb.en.hand.length + _cb.en.pool.length, _cb.tc.hand.some(id => tacticDef(id).half)] };
        const all = () => { for (const f of sq()) _cbOrder(f, 'basic', null, _cb.foes.find(_cbFoeOk)) || _cbOrder(f, 'block'); dialogueClear(); o.ends.push(cardBattleEndTurn()); __you(); o.said = o.said.concat(__ls().lines); };
        all(); o.r2 = __ls(); o.ev = q.forms.map(a => a.evolved || 'egg').join(); o.evLine = dialogueLines().some(l => l.text === CIRCUIT_TUTORIAL.lines.evolving); o.evBeep = __beeps.indexOf(CIRCUIT_TUTORIAL.lessons.beeps.evolve) >= 0;
        const f1 = sq()[0]; f1.health = 2; applyDamage(f1, 9999, _cb.foes.find(_cbFoeOk)); o.spared = f1.health;
        for (let k = 0; k < 6 && circuitTutorialLesson().step !== 'finish'; k++) { all(); }
        o.fin = __ls(); const L = circuitTutorialLesson(); o.evolved = L.evolved; o.released = L.released; o.passed = L.passed.join(); o.done = L.done.join(); o.n1 = cnt(); o.beeps = __beeps.slice(); o.boxes = [_dlgCur].concat(_dlgQueue).filter(l => l && (l.choices || []).length && /^ctut/.test(l.key || '')).length; return o; })()`);
    check('round 1 · PLANNING: the Crystal\'s line, the hint, and THE STARTER PACK given and dealt (JAB, HUNKER and STEADY twice each with your deck\'s ten energy, JAB in the opening hand); round 2 · THE LENT CARDS\' lesson, and its egg evolves (its line, approved; its readout); the robot plays its deck by its style (no script in battle 2)', () => {
        same(JSON.stringify(l2.deck.slice(1)), JSON.stringify([false, 'hunker,hunker,jab,jab,steady,steady', 10, true]), 'your deck with THE STARTER PACK in it (the owner, 2026-12-26: "you keep those cards"): DOUBLE EIGHT\'s three, two of each, and its ten energy');
        same(JSON.stringify([l2.r1.step, l2.r1.lines.join(), l2.r1.hint, l2.script]), JSON.stringify(['plan', LX.lines.plan, LX.hints.plan, 'null']), 'round 1');
        same(JSON.stringify([l2.r2.round, l2.r2.step, l2.r2.hint, l2.evLine, l2.evBeep]), JSON.stringify([2, 'lent', LX.hints.lent, true, true]), 'round 2'); ok(l2.r2.lines.indexOf(LX.lines.lent) >= 0, 'its line: ' + JSON.stringify(l2.r2.lines)); ok(/maw|rimestar/.test(l2.ev), 'an egg evolved: ' + l2.ev);
    });
    check('THE FINISH once every goal is met or passed (none met here: the lent cards\' passed after its round, the sets\' and the bank\'s passed over off the uniform screen, the dice\'s round 3\'s): its line and hint; no freeze (END TURN taken every round, no box), no COUNTER lent, the Instinct line once, no readout but the start and the evolve; a follower spared at 1 without a pause', () => {
        same(JSON.stringify([l2.fin.step, l2.released, l2.fin.round, l2.passed, l2.done]), JSON.stringify(['finish', true, l2.dice ? 4 : 3, l2.dice ? 'lent,dice,sets,bank' : 'lent,dice,sets,bank', 'plan,instinct']), 'the finish, its round, the goals passed (its egg evolved in round ' + l2.evolved + ')');
        same(l2.fin.hint, LX.hints.finish, 'its hint'); ok(l2.fin.lines.indexOf(LX.lines.finish) >= 0, 'its line: ' + JSON.stringify(l2.fin.lines));
        same(JSON.stringify([l2.ends.every(Boolean), l2.boxes, l2.n1]), JSON.stringify([true, 0, l2.n0]), 'END TURN every round, no box, COUNTER\'s copies as before (' + l2.n0 + ')');
        ok(!l2.said.some(t => /COUNTER|FREEZE|Hold it/i.test(t)), 'no COUNTER or coaching line: ' + JSON.stringify(l2.said)); ok(l2.said.indexOf(LX.lines.instinct) >= 0, 'the Instinct line (lesson 15): ' + JSON.stringify(l2.said));
        ok(l2.beeps.every(b => b === LX.beeps.start || b === LX.beeps.evolve), 'the readouts: ' + JSON.stringify(l2.beeps)); same(l2.spared, 1, 'a follower spared at 1');
        same(JSON.stringify(['counter', 'counterBack', 'coach'].filter(k => LX.lines[k]).concat(['big', 'freeze', 'coach'].filter(k => LX.beeps[k]), LX.buttons ? ['buttons'] : [])), '[]', 'no line, readout or button of the cut steps left');
    });
    check('the steps of battle 2 with every goal passed: plan, wait till the round after its egg evolved, then the finish; by round ' + LX.finishBy + ' at the latest if no egg has evolved', () => {
        const r = LB.J(`(function(){ const n = CIRCUIT_TUTORIAL.lessons.finishBy; const P = () => CIRCUIT_TUTORIAL.lessons.goals.slice(), L = { match: 'next', step: null, round: 1, evolved: 0, done: [], passed: P() }, a = _ctLNext(L); L.step = a; L.round = 2; L.evolved = 2; const b = _ctLNext(L); L.round = 3; const c = _ctLNext(L);
            const M = { match: 'next', step: 'wait', round: n - 1, evolved: 0, done: ['plan'], passed: P() }, d = _ctLNext(M); M.round = n; const e = _ctLNext(M); M.step = 'finish'; const g = _ctLNext(M); return [a, b, c, d, e, g]; })()`);
        same(r.join(), 'plan,wait,finish,wait,finish,finish', 'the steps');
    });

    group('SAVED AND LOADED AT EACH BEAT');
    const T = { carrier: storeCarrier, egg1: storeEgg1, next: storeNext, egg2: storeEgg2, choose: storeChoose, done: storeDone }, LD = {};
    for (const k of Object.keys(T)) LD[k] = await boot('?hexfloor&engine=3d&battles=cards&instinct', T[k]);
    const q = `({ beat: circuitTutorialBeat(), on: circuitTutorialOn(), n: followers.length, ev: followers.filter(f => f.evolved).length, lv: followers.map(f => f.level).join(), hint: circuitTutorialHint(), lines: __ctLines().filter(l => /^crystal:/.test(l) && !Object.values(CIRCUIT_TUTORIAL.lines.gift).some(g => l.indexOf(g) >= 0)), cards: __runStart, dark: facilityBlackout() })`;
    check('a game saved at each new beat comes back at it, its followers back, no line of the Crystal\'s said again (but the egg box, which is the Crystal\'s now and must come back), no cards screen, no blackout: carrier (1), egg1 (1), next (2), egg2 (2), choose (3), done (3, the first evolved)', () => {
        const got = Object.keys(T).map(k => { const r = LD[k].J(q); return [k, r.beat, r.n, !!r.ev, r.lv, r.lines.length, r.cards, r.dark].join(); });
        same(got.join(' / '), ['carrier,carrier,1,false,8,0,0,false', 'egg1,egg1,1,false,8,0,0,false', 'next,next,2,false,8,8,0,0,false', 'egg2,egg2,2,false,8,8,0,0,false', 'choose,choose,3,false,8,8,8,0,0,false', 'done,done,3,true,8,8,8,0,0,false'].join(' / '), 'each beat');
    });
    check('loaded at the egg: by the Carrier its box comes up with the three classes; loaded at the evolve: by the Crystal "Feed it this." with CHOOSE ITS EVOLUTION; the hints of the matches and the end', () => {
        const g = LD.egg1.J(`(function(){ const r = circuitRobots().find(q => q.id === 'carrier_fire'); __at(_ctStand(r.x + 1.5, r.y)); __tick(1); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:gift:carrier_fire'); return B ? B.choices.map(c => c.label).join() : null; })()`);
        const c = LD.choose.J(`(function(){ __at(circuitTutorialSpots().stage); __tick(1); const F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'); return F ? F.pages.join(' ') + '|' + F.choices[0].label : null; })()`);
        same(g, 'BRAWLER,MAGE,TECHNICIAN', 'the egg'); same(c, 'Feed it this.|CHOOSE ITS EVOLUTION', 'the evolve');
        same([LD.carrier.J('circuitTutorialHint()'), LD.next.J('circuitTutorialHint()'), LD.done.J('circuitTutorialHint()')].join(' / '), 'GO TO THE MAIN HALLWAY · WALK UP TO TOASTY / GO TO THE MAIN HALLWAY · WALK UP TO THE ICE CARRIER / ', 'the hints');
    });
    // A GAME THAT HAS THE OLD STARTER ALREADY (the owner, 2026-12-19: "Nothing changes for them"): saved at the evolve by a build before the three starters (its decks' record names no starter), it is offered no pick
    const oldChoose = JSON.parse(storeChoose[SAVE]); oldChoose.decks = { v: 1, tactics: Object.assign({}, G.J('TACTIC_START')), decks: [], use: 0 };
    const LK = await boot('?hexfloor&engine=3d&battles=cards&instinct', storeDeck), LC = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: JSON.stringify(oldChoose) });
    check('a game saved at the starter deck\'s pick comes back at it, its box up again, the pick still owed; a game saved before the three starters (it has the old one) is offered none: evolved, it ends, its twelve cards as they were', () => {
        const k = LK.J(`(function(){ __tick(2); const B = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:deck'); return [circuitTutorialBeat(), starterPending(), B ? circuitTutorialPickRows().length : 0, followers.length].join(); })()`);
        const c = LC.J(`(function(){ const f = circuitTutorialPicked(), b0 = circuitTutorialBeat(), p0 = starterPicked(); __at(circuitTutorialSpots().stage); __tick(1); circuitTutorialChoose(); const el = circuitTutorialGift(f)[0]; circuitTutorialGiftEvolve(f, el); __tick(2);
            return [b0, p0, !!f.evolved, circuitTutorialBeat(), dialogueLines().some(l => l.key === 'ctut:deck'), Object.keys(TACTIC_START).every(id => tacticOwned(id) === 1), tacticIds().filter(id => tacticOwned(id) > 0).length, typeof starterBuyWhyNot === 'undefined'].join(); })()`);
        same(k, 'deck,true,3,3', 'saved at the pick: back at it, owed, the three in its box'); same(c, 'choose,old,true,done,false,true,12,true', 'the old starter: no pick, the end, its twelve cards kept; none of the three sold (they will come with RP)');
    });
    const oldEvolve = JSON.parse(storeCarrier[SAVE]); oldEvolve.ctut = { beat: 'evolve', el: 'fire', uid: oldEvolve.ctut.uid };
    const oldWon = JSON.parse(storeCarrier[SAVE]); oldWon.ctut = { beat: 'won', el: null, uid: oldWon.ctut.uid };
    const LE = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: JSON.stringify(oldEvolve) }), LW = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: JSON.stringify(oldWon) });
    check('a game saved at the old evolve (FEED IT before the first match: superseded) comes back on the way to Toasty, its follower unevolved, no box; one saved at the old end ("won") stays passed (untouched)', () => {
        const e = LE.J(`({ beat: circuitTutorialBeat(), ev: followers.map(f => f.evolved || null).join(), feed: dialogueLines().some(l => /^ctut:feed/.test(l.key || '')), hint: circuitTutorialHint() })`), w = LW.J(q);
        same(JSON.stringify(e), JSON.stringify({ beat: 'carrier', ev: '', feed: false, hint: 'GO TO THE MAIN HALLWAY · WALK UP TO TOASTY' }), 'the old evolve');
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
    check('at the ring the three hop out and the 3D view draws them; one picks you: yours at level 8, unevolved, by you, drawn; no FEED IT; the hint to Toasty; its match: one egg, level 8, drawn, against your one follower', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.three, 'three', 'the beat at the ring'); ok(R.shown < 200, 'the three never landed'); same(R.drawn, 'true,true,true', 'drawn');
        ok(R.picked < 600, 'none picked you'); same(R.f, '8,,true,true,true', 'its level, form, in your squad, by you (' + R.d + ' tiles), drawn'); same(R.feed, false, 'no box to feed it');
        same(R.after, 'carrier,false,GO TO THE MAIN HALLWAY · WALK UP TO TOASTY', 'the beat, its form, the hint'); same(R.b1, ',8,quillstone,true|1', 'battle 1: its egg (form, level, what it grows into, drawn), your followers');
    });

    // THE PICK'S PANEL IN A REAL BROWSER at 1024 x 768 (the owner, 2026-12-20: "show the cards within them in a small expandable format"): a new game put at the pick; the panel measured shut, a row
    // opened by its SHOW CARDS, another, then TAKE SHIFT tapped
    const PK = realPage('dev&hexfloor&engine=3d&battles=cards&instinct', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state };
  try { gameState.running = true;
    var V = VIEW3D.view, dry = function (k) { V.dry(true); for (var i = 0; i < k; i++) render(); V.dry(false); render(); };
    var P = function () { return document.getElementById('ctPick'); }, W = window.innerWidth, H = window.innerHeight;
    var fit = function () { var el = P(); if (!el || el.style.display === 'none') return 'hidden'; var r = el.getBoundingClientRect(), bad = [];
      if (r.left < 0 || r.top < 0 || r.right > W + 0.5 || r.bottom > H + 0.5) bad.push('off screen ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(','));
      if (el.scrollWidth > el.clientWidth + 1) bad.push('wider inside ' + el.scrollWidth + '>' + el.clientWidth); if (el.scrollHeight > el.clientHeight + 1) bad.push('scrolls ' + el.scrollHeight + '>' + el.clientHeight);
      [].forEach.call(el.querySelectorAll('.ctp-row.open .ctp-ban, .ctp-fx.on, .ctp-take, .ctp-show'), function (f) { var q = f.getBoundingClientRect(); if (q.right > r.right + 0.5 || q.left < r.left - 0.5) bad.push('a part outside ' + f.className); });
      return bad.join(';') || 'fits'; };
    var st = function () { var el = P(); return [[].map.call(el.querySelectorAll('.ctp-row'), function (r) { return r.classList.contains('open') ? r.getAttribute('data-id') : ''; }).filter(Boolean).join('+') || 'none', el.querySelectorAll('.ctp-row.open .ctp-ban').length,
      [].reduce.call(el.querySelectorAll('.ctp-row.open .ctp-x'), function (t, b) { return t + Number(b.textContent.replace(/[^0-9]/g, '')); }, 0), starterPending()].join(); };
    dry(3); dialogueClear(); _ctGo('deck'); dry(60);
    out.size = W + 'x' + H; out.shut = P() ? [P().style.display, st(), fit(), P().querySelector('.ctp-title').textContent, [].map.call(P().querySelectorAll('.ctp-tag'), function (t) { return t.textContent; }).join('/')].join('|') : 'no panel';
    P().querySelectorAll('.ctp-show')[0].click(); dry(2); out.spark = [st(), fit(), P().querySelectorAll('.ctp-show')[0].textContent, P().querySelectorAll('.fc-card').length].join('|');
    P().querySelector('.ctp-row.open .ctp-ban').click(); dry(2); var fx = P().querySelectorAll('.ctp-fx.on'); out.chip = [fx.length, fx.length ? fx[0].textContent.slice(0, 30) : '', fit()].join('|');
    P().querySelector('.ctp-row.open .ctp-ban').click(); dry(2); out.chipFold = P().querySelectorAll('.ctp-fx.on').length + ',' + starterPending();
    P().querySelectorAll('.ctp-show')[1].click(); dry(2); out.shell = [st(), fit()].join('|');
    P().querySelectorAll('.ctp-show')[1].click(); dry(2); out.shutAgain = st();
    P().querySelectorAll('.ctp-take')[2].click(); dry(2); out.took = [starterPicked(), circuitTutorialBeat(), P().style.display].join();
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__ci'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`, '1024,768');
    group('IN A REAL BROWSER AT 1024 x 768: THE STARTER PICK\'S PANEL');
    check('THE PICK\'S PANEL (2026-12-20): under the Crystal\'s line, on screen, shut by default; SHOW CARDS opens one deck on its banners, a kind of card each (one row at a time), a banner unfolding its effect, all on screen with no scrolling; shut again; TAKE SHIFT picks SHIFT and the panel goes', () => {
        if (PK === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!PK.none, 'the page left no result'); same(PK.threw || '', '', 'it threw'); same((PK.errs || []).join(), '', 'page errors'); same(PK.size, '1024x768', 'the window');
        same(PK.shut, 'block|none,0,0,true|fits|PICK YOUR FIRST DECK|STARTER DECK \u00b7 28 CARDS/STARTER DECK \u00b7 28 CARDS/STARTER DECK \u00b7 28 CARDS', 'shut: up, no row open, on screen with no scrolling, its heading, each a STARTER DECK of 25');
        same(PK.spark, 'spark,10,28,true|fits|HIDE CARDS \u25b4|0', 'SPARK open: its ten banners, 28 cards, no card faces, on screen with no scrolling; not picked');
        same(PK.chip, '1|MODIFY \u00b7 FREE FOR BRAWLERS \u00b7 A|fits', 'HEAVY BLOW\'s banner tapped: its effect unfolded under it, still no scrolling'); same(PK.chipFold, '0,true', 'tapped again: folded; nothing picked');
        same(PK.shell, 'shell,10,28,true|fits', 'SHELL open, SPARK shut'); same(PK.shutAgain, 'none,0,0,true', 'shut again');
        same(PK.took, 'shift,done,none', 'TAKE SHIFT: SHIFT yours, the end, the panel gone');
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
function realPage(query, post, size) { const r = onePage(query, post, size); return r && r.none ? onePage(query, post, size) : r; }
function onePage(query, post, size) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=' + (size || '1180,820'), '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ci"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
