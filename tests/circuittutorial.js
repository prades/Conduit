// THE CIRCUIT'S TUTORIAL, beats 1 and 2 (js/circuittutorial.js; docs/FACILITY-CIRCUIT.md §0, §4 R6). ASKED (the owner, 2026-12-05): "let's try to work on the new tutorial, and it's going to
// take place, it's going to be the way we implement the new hexagon tile map. It'll be hosted there, and it will bridge the gap between the two games, making it whole"; "Old facility + Circuit";
// "Beat by beat"; of the evolve lines, "Yes lines good"; the first follower at level 8.
// Checked: without ?hexfloor nothing of it; with &tutorial=skip the hexagon floor as it was (three followers, the Main Hallway). A new game on the hexagon floor: no follower, no blackout, no
// class picker, no cards screen; you by the Crystal, its opening lines in order, the walk hint on screen only, the quest box; the lit ring; there, once the lines are read, three creatures hop out
// of the Crystal, one of each class, in none of your lists and held from the followers' AI; one hops over and lands by you: yours at level 8, unevolved, the other two back into the Crystal and gone;
// the approved lines word for word and FEED IT with its card; fed, it takes its element's form (with EVOLVING BY SACRIFICE the card given and spent, without it the form at once), then the Fire
// Carrier's hint and lines; the Fire Carrier beaten ends it. Saved and loaded at each beat; an old save has it passed. In a real browser (no Chromium: it says so and passes) the same, with no error.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
process.on('unhandledRejection', () => {});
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
        globalThis.__ctLines = function () { return dialogueLines().filter(l => /^ctut/.test(l.group || '')).map(l => l.who + ':' + l.text); };`);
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

    group('WITHOUT ?hexfloor, AND WITH &tutorial=skip: THE GAME AS IT WAS');
    const OFF = await boot('?hexfloor=off');   // (the old floor, the way back since the switch, 2026-12-12)
    check('without ?hexfloor: no beat, not wanted for a new game, the three starting followers, the old tutorial in its blackout, no hint, the quest box the old tutorial\'s', () => {
        const r = OFF.J(`({ beat: circuitTutorialBeat(), want: circuitTutorialWanted(null), n: followers.length, dark: facilityBlackout(), hint: circuitTutorialHint(), obj: (objectiveCurrent() || {}).key || null, save: facilitySaveCollect().ctut === undefined })`);
        same(JSON.stringify([r.beat, r.want, r.n, r.dark, r.hint, r.save]), '[null,false,3,true,"",true]', 'beat, wanted, followers, blackout, hint, saved'); ok(!/^ct:/.test(r.obj || ''), 'the quest box is the Circuit\'s: ' + r.obj);
    });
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
        same(JSON.stringify([r.beat, r.n, r.mine, r.squad, r.level, r.evolved, r.hp]), '["evolve",1,true,true,8,null,true]', 'the beat, yours, level, form, health');
        same(JSON.stringify([r.show, r.gone, r.held]), '[0,0,false]', 'the ones on show, the other two left in the world, the AI holding yours');
    });
    check('the approved lines word for word (the owner: "Yes lines good"), then FEED IT with its card in the Crystal\'s box; the quest box (FEED IT or a pack\'s card); the save holds the beat, the card and who picked you', () => {
        const r = G.J(`(function(){ const F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'); return { lines: __ctLines(), ch: F && F.choices.map(c => c.label + '|' + c.sub), hold: F && F.hold, obj: objectiveCurrent().key, ob: [objectiveCurrent().body, objectiveCurrent().hint], shop: STATION_KINDS.card_shop.name, save: facilitySaveCollect().ctut, el: circuitTutorialSave().el,
            label: energyLabel(circuitTutorialSave().el), uid: followerUid(circuitTutorialPicked()), fits: !!evolutionForElement(circuitTutorialPicked(), circuitTutorialSave().el), stored: JSON.parse(localStorage.getItem('${SAVE}') || 'null') }; })()`);
        same(r.lines.join(' | '), 'crystal:It picked you. Good instinct. But nobody walks onto my stage in their first form. | crystal:Feed it this.', 'the lines');
        same((r.ch || []).join(), 'FEED IT|◆ ' + r.label + ' ENERGY CARD', 'the choice'); same(r.hold, true, 'the line waits for the tap');
        same(r.obj, 'ct:evolve', 'the quest box'); same(r.fits, true, 'the card\'s element has a form for its class');
        same(r.ob.join(' / '), "FEED IT THE CRYSTAL'S CARD, OR A CARD FROM A PACK. / TAP FEED IT, OR BUY A PACK AT THE CARD SHOP.", 'the quest box\'s words (either way: the owner, 2026-12-07)'); ok(r.ob[1].indexOf(r.shop) >= 0, 'the shop named as the game names it: ' + r.shop);
        same(JSON.stringify(r.save), JSON.stringify({ beat: 'evolve', el: r.el, uid: r.uid }), 'the save'); same(JSON.stringify(r.stored && r.stored.ctut), JSON.stringify(r.save), 'written to storage at the beat');
    });
    check('FEED IT with EVOLVING BY SACRIFICE: the card given and spent (none left), the form of its element and class; a flash; then "Better…", the way to the Fire Carrier, its hint and quest box', () => {
        const r = G.J(`(function(){ const f = circuitTutorialPicked(), el = circuitTutorialSave().el, d = evolutionForElement(f, el), want = Object.keys(EVOLUTIONS).find(k => EVOLUTIONS[k] === d), s0 = energyCount(el);
            for (let i = 0; i < 6 && !(_dlgCur && _dlgCur.key === 'ctut:feed'); i++) { dialogueTick(); if (_dlgCur && _dlgCur.key !== 'ctut:feed') { _dlgCur.shown = 999; dialogueAdvance(); dialogueAdvance(); } }   // (the line before it read, as a player would)
            const F = _dlgCur && _dlgCur.key === 'ctut:feed' ? _dlgCur : null; if (!F) return { noFeed: __ctLines() }; const fed = F.choices[0].fn(); __tick(1);
            return { sac: energySacrificeOn(), s0, s1: energyCount(el), fed, want, form: f.evolved, el: f.element === el, beat: circuitTutorialBeat(), lines: __ctLines(), hint: circuitTutorialHint(), obj: objectiveCurrent().key, again: circuitTutorialFeed() }; })()`);
        ok(!r.noFeed, 'FEED IT never came up: ' + JSON.stringify(r.noFeed)); same(JSON.stringify([r.sac, r.s0, r.fed, r.s1]), '[true,0,true,0]', 'sacrifice on, the stock before, fed, the stock after'); same(r.form, r.want, 'its form'); same(r.el, true, 'its element');
        same(r.lines.join(' | '), 'crystal:' + L.better + ' | crystal:' + L.go, 'the lines'); same(r.lines[0], 'crystal:Better. Now you look like a contestant.', 'the approved line');
        same(JSON.stringify([r.beat, r.hint, r.obj, r.again]), '["carrier","CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM","ct:carrier",false]', 'the beat, the hint, the quest box, a second feed');
    });
    check('the Fire Carrier beaten ends it: no beat running, no hint, the quest box no longer the Circuit\'s; the save says it is passed', () => {
        const r = G.J(`(function(){ dialogueClear(); circuitRobots().find(q => q.id === 'carrier_fire').beaten = true; __tick(1); return { beat: circuitTutorialBeat(), on: circuitTutorialOn(), hint: circuitTutorialHint(), obj: (objectiveCurrent() || {}).key || '', save: circuitTutorialSave() }; })()`);
        same(JSON.stringify([r.beat, r.on, r.hint]), '["won",false,""]', 'the beat'); ok(!/^ct:/.test(r.obj), 'the quest box: ' + r.obj); same(r.save && r.save.beat, 'won', 'the save');
    });

    group('THE GAME WITHOUT EVOLVING BY SACRIFICE');
    const N = await boot('?hexfloor');
    check('without EVOLVING BY SACRIFICE (the 2D rules): FEED IT gives the form at once, no card kept', () => {
        toPick(N, [0.1, 0.7, 0.3, 0.2]);
        const r = N.J(`(function(){ const f = circuitTutorialPicked(), el = circuitTutorialSave().el, d = evolutionForElement(f, el), want = Object.keys(EVOLUTIONS).find(k => EVOLUTIONS[k] === d);
            return { pk: __pk, sac: energySacrificeOn(), lv: f.level, fed: circuitTutorialFeed(), want, form: f.evolved, el: f.element === el, stock: energyCount(el), beat: circuitTutorialBeat() }; })()`);
        ok(r.pk && r.pk.d <= 1.8 && r.pk.stand, 'the landing: ' + JSON.stringify(r.pk));
        same(JSON.stringify([r.sac, r.lv, r.fed, r.el, r.stock, r.beat]), '[false,8,true,true,0,"carrier"]', 'sacrifice, level, fed, element, cards kept, beat'); same(r.form, r.want, 'its form');
    });

    group('EVOLVED ANOTHER WAY: A CARD OF YOUR OWN, FROM A PACK (the owner, 2026-12-07: "You don\'t need to do that [...] that text bubble should go away")');
    const P = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(P, [0.7, 0.1, 0.4, 0.8]);
    const atPack = P.J(`(function(){ const f = circuitTutorialPicked(), el = circuitTutorialSave().el, els = elementsFound().filter(e => energyElementOk(e) && !!evolutionForElement(f, e)), el2 = els.find(e => e !== el) || el;
        const box0 = !!dialogueLines().find(l => l.key === 'ctut:feed'); dialogueClear(); _ctFeedLine();   // (the lines before it read: the box with FEED IT showing, as when you walk off to the shop)
        energyAdd(el2, 1); const ev = energyEvolve(f, el2), saved = localStorage.getItem('${SAVE}'); __tick(1);
        return { box0, ev, other: el2 !== el, form: f.evolved, el2: f.element === el2, beat: circuitTutorialBeat(), feed: dialogueLines().some(l => l.key === 'ctut:feed'), lines: __ctLines(), hint: circuitTutorialHint(), obj: objectiveCurrent().key,
            gift: energyCount(el), spent: energyCount(el2), again: circuitTutorialFeed(), saved }; })()`);
    check('the box with FEED IT up, the follower evolved with a pack\'s card instead (another element): the beat passed, the box gone, "Better…" and the way to the Fire Carrier, its hint and quest box; the Crystal\'s card never given', () => {
        same(JSON.stringify([atPack.box0, atPack.ev, atPack.other, !!atPack.form, atPack.el2]), '[true,true,true,true,true]', 'the box before, evolved, another element than the Crystal\'s card, its form, its element');
        same(JSON.stringify([atPack.beat, atPack.feed, atPack.hint, atPack.obj]), '["carrier",false,"CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM","ct:carrier"]', 'the beat, the box, the hint, the quest box');
        same(atPack.lines.join(' | '), 'crystal:' + L.better + ' | crystal:' + L.go, 'the lines');
        same(JSON.stringify([atPack.gift, atPack.spent, atPack.again]), '[0,0,false]', 'the Crystal\'s card (never given), the pack\'s card (spent), FEED IT after');
    });
    const LP = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: atPack.saved });
    check('a game saved the moment it evolved another way (the save still at the evolve) comes back past it: on the way to the Fire Carrier, no box, no line said again', () => {
        same(JSON.parse(atPack.saved).ctut.beat, 'evolve', 'the save it was written with');
        const r = LP.J(`({ beat: circuitTutorialBeat(), feed: dialogueLines().some(l => l.key === 'ctut:feed'), lines: __ctLines(), hint: circuitTutorialHint(), forms: followers.map(f => !!f.evolved) })`);
        same(JSON.stringify([r.beat, r.feed, r.lines.length, r.hint, r.forms.join()]), '["carrier",false,0,"CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM","true"]', 'the beat, the box, the lines, the hint, the follower');
    });

    group('WALKED AWAY FROM THE CRYSTAL (the owner, 2026-12-11: "If you walk away from somebody for a quest, it should close [...] whenever you go back the quest for the dialog box comes back up")');
    const W = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(W, [0.4, 0.9, 0.2, 0.6]);
    W.run(`globalThis.__feed = function () { const F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'); return F ? F.choices.map(c => c.label).join() : null; };
        globalThis.__dC = function () { return Math.hypot(player.x - crystal.x, player.y - crystal.y); };
        globalThis.__ob = function () { const o = objectiveCurrent(); return [o.key, o.body, o.hint].join(' / '); };`);
    const w0 = W.J(`({ beat: circuitTutorialBeat(), feed: __feed(), d: __dC(), C: [CIRCUIT_TUTORIAL.talk, CIRCUIT_TUTORIAL.talkBack], ob: __ob() })`);
    check('by the Crystal at the ring: its box with FEED IT is up, the quest box says to feed it or use a pack\'s card', () => {
        same(JSON.stringify([w0.beat, w0.feed]), '["evolve","FEED IT"]', 'the beat, the box'); ok(w0.d < w0.C[0] - w0.C[1], 'the ring is ' + w0.d.toFixed(2) + ' tiles from the Crystal, past its talk range');
        same(w0.ob, "ct:evolve / FEED IT THE CRYSTAL'S CARD, OR A CARD FROM A PACK. / TAP FEED IT, OR BUY A PACK AT THE CARD SHOP.", 'the quest box');
    });
    const w1 = W.J(`(function(){ const h = hexFloorHallSpot(); __at(h); __tick(1); const a = { d: __dC(), feed: __feed(), ob: __ob(), beat: circuitTutorialBeat() }; __tick(30); a.still = __feed();
        const C = CIRCUIT_TUTORIAL, u = circuitTutorialSpots().dir; __at([crystal.x + u[0] * (C.talk - C.talkBack / 2), crystal.y + u[1] * (C.talk - C.talkBack / 2)]); __tick(1); a.edge = __feed();
        const fl = floatingTexts.length; __at(circuitTutorialSpots().stage); __tick(1); a.back = __feed(); a.obBack = __ob();
        for (let i = 0; i < 6 && !(_dlgCur && _dlgCur.key === 'ctut:feed'); i++) { dialogueTick(); if (_dlgCur && _dlgCur.key !== 'ctut:feed') { _dlgCur.shown = 999; dialogueAdvance(); dialogueAdvance(); } }   // (the line before it read, as a player would)
        a.cur = dialogueCurrent() && dialogueCurrent().key; a.drop = floatingTexts.length - fl; return a; })()`);
    check('walked away (the Main Hallway): the box closes at once and stays closed; the quest box says GO TALK TO THE CRYSTAL (or a pack\'s card); the beat still the evolve', () => {
        ok(w1.d > w0.C[0], 'the Main Hallway is only ' + w1.d.toFixed(2) + ' tiles from the Crystal');
        same(JSON.stringify([w1.feed, w1.still, w1.beat]), '[null,null,"evolve"]', 'the box, a moment later, the beat');
        same(w1.ob, 'ct:evolve:talk / GO TALK TO THE CRYSTAL: IT HAS A CARD FOR YOUR FOLLOWER. / OR EVOLVE IT WITH A CARD FROM A PACK, AT THE CARD SHOP.', 'the quest box');
    });
    check('coming back: just inside the range the box stays closed (the margin, no flicker on the edge); back at the ring it comes up again with FEED IT, the quest box as before, the card not dropped again', () => {
        same(w1.edge, null, 'at the edge, within the margin'); same(JSON.stringify([w1.back, w1.cur, w1.drop]), '["FEED IT","ctut:feed",0]', 'the box back, showing, no second drop');
        same(w1.obBack, w0.ob, 'the quest box');
    });
    const w2 = W.J(`(function(){ const f = circuitTutorialPicked(), F = [_dlgCur].concat(_dlgQueue).find(l => l && l.key === 'ctut:feed'); const fed = F.choices[0].fn(); __tick(1);
        __at(hexFloorHallSpot()); __tick(1); __at(circuitTutorialSpots().stage); __tick(1); return { fed, form: !!f.evolved, beat: circuitTutorialBeat(), feed: __feed(), ob: objectiveCurrent().key }; })()`);
    check('FEED IT after coming back evolves it as ever; past the evolve, walking away and back brings no box', () => {
        same(JSON.stringify([w2.fed, w2.form, w2.beat, w2.feed, w2.ob]), '[true,true,"carrier",null,"ct:carrier"]', 'fed, evolved, the beat, the box, the quest box');
    });

    group('SAVED AND LOADED');
    const E = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    toPick(E, [0.2, 0.6, 0.95, 0.4]);
    const atEvolve = E.J(`({ beat: circuitTutorialBeat(), uid: followerUid(circuitTutorialPicked()), el: circuitTutorialSave().el, role: circuitTutorialPicked().role, pk: __pk })`);
    const storeEvolve = { [SAVE]: E.store.getItem(SAVE) };
    check('the picked one is any of the three (a third roll): picked, yours, the beat to evolve', () => {
        same(atEvolve.beat, 'evolve', 'the beat'); ok(atEvolve.pk && atEvolve.pk.d <= 1.8 && atEvolve.pk.stand, 'the landing: ' + JSON.stringify(atEvolve.pk)); ok(storeEvolve[SAVE], 'nothing saved');
    });
    const LE = await boot('?hexfloor&engine=3d&battles=cards&instinct', storeEvolve);
    check('a game saved at the evolve comes back at it: the same follower (level 8, unevolved), the same card, you at the ring; only "Feed it this." and its button (the line before it not said again)', () => {
        const r = LE.J(`(function(){ const f = circuitTutorialPicked(), S = circuitTutorialSpots(); return { beat: circuitTutorialBeat(), n: followers.length, uid: f && followerUid(f), lv: f && f.level, ev: f && (f.evolved || null), el: circuitTutorialSave().el,
            at: Math.hypot(player.x - S.stage[0], player.y - S.stage[1]) < 0.01, lines: __ctLines(), cards: __runStart, dark: facilityBlackout() }; })()`);
        same(JSON.stringify([r.beat, r.n, r.uid, r.lv, r.ev, r.el, r.at]), JSON.stringify(['evolve', 1, atEvolve.uid, 8, null, atEvolve.el, true]), 'the beat, the follower, the card, where you are');
        same(r.lines.join(' | '), 'crystal:Feed it this.', 'the lines'); same(JSON.stringify([r.cards, r.dark]), '[0,false]', 'no cards screen, no blackout');
    });
    LE.run(`circuitTutorialFeed(); __tick(1);`);
    const atCarrier = LE.J(`({ beat: circuitTutorialBeat(), form: circuitTutorialPicked().evolved })`);
    const LC = await boot('?hexfloor&engine=3d&battles=cards&instinct', { [SAVE]: LE.store.getItem(SAVE) });
    check('a game saved on the way to the Fire Carrier comes back on it: its hint and quest box, the evolved follower, no line said again', () => {
        const r = LC.J(`({ beat: circuitTutorialBeat(), hint: circuitTutorialHint(), obj: objectiveCurrent().key, lines: __ctLines(), forms: followers.map(f => f.evolved || null) })`);
        same(atCarrier.beat, 'carrier', 'fed after the load'); ok(atCarrier.form, 'it did not evolve after the load');
        same(JSON.stringify([r.beat, r.hint, r.obj, r.lines.length, r.forms.join()]), JSON.stringify(['carrier', 'CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM', 'ct:carrier', 0, atCarrier.form]), 'the beat, the hint, the quest box, the lines, the follower');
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
    out.picked = dry(600, function () { if (circuitTutorialBeat() === 'three') dialogueClear(); return circuitTutorialBeat() === 'evolve'; });
    var f = circuitTutorialPicked(); out.f = f ? [f.level, f.evolved || null, partyMembers().indexOf(f) >= 0, Math.hypot(f.x - player.x, f.y - player.y) <= 1.8, V.has ? V.has(f) : null].join() : null; out.d = f ? Math.hypot(f.x - player.x, f.y - player.y).toFixed(2) : null;
    var cs = [dialogueCurrent()].concat(_dlgQueue).filter(Boolean), F = cs.filter(function (l) { return l.key === 'ctut:feed'; })[0]; out.feed = F ? F.choices.map(function (c) { return c.label; }).join() : null;
    var elx = circuitTutorialSave().el; out.fed = F ? F.choices[0].fn() : null; dry(40);
    out.after = [circuitTutorialBeat(), !!f.evolved, energyCount(elx), el()].join();
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__ci'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);
    group('IN A REAL BROWSER: A NEW GAME ON THE HEXAGON FLOOR, IN THE 3D VIEW WITH CARD BATTLES AND INSTINCT');
    check('it starts with no error, the view ready: the opening, no follower, the walk hint on the page, no blackout, no cards screen', () => {
        if (R === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!R.none, 'the page left no result'); same(R.threw || '', '', 'it threw'); same((R.errs || []).join(), '', 'page errors'); same(R.start + ',' + R.view, 'done,ready', 'the start and the view (' + R.error + ')');
        same(R.open, 'open,0,TAP THE FLOOR TO WALK,false,false', 'the beat, the followers, the hint, the blackout, the cards screen');
    });
    check('at the ring the three hop out and the 3D view draws them; one picks you: yours at level 8, by you, drawn; FEED IT evolves it and spends the card; the hint to the Fire Carrier', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.three, 'three', 'the beat at the ring'); ok(R.shown < 200, 'the three never landed'); same(R.drawn, 'true,true,true', 'drawn');
        ok(R.picked < 600, 'none picked you'); same(R.f, '8,,true,true,true', 'its level, form, in your squad, by you (' + R.d + ' tiles), drawn'); same(R.feed, 'FEED IT', 'the button');
        same(R.fed, true, 'fed'); same(R.after, 'carrier,true,0,CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM', 'the beat, evolved, the card spent, the hint');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();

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
