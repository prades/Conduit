// SIDE QUEST'S OFFER AND THE THREE DRAINS (js/league.js, design/props/models/league.js; docs/FACILITY-CIRCUIT.md §0.L). ASKED (the owner, 2026-12-29): "after you finish it, this is where side quest comes
// in, and he asks you basically if you'll help him clean the sewers up and make a underground league [...] And if you decline, and only if you leave the underground, then you'll have to [...] complete the
// Lucky 88 sponsorship"; "Side Quest: takes the credit", "Drains: by class", "Drains: spread out", "Warning: keep it", "League: after a few fights", "NO REFUNDS: all at once".
// Checked: nothing of him before the fish is beaten; the scene word for word, his crowd of two there and gone home after; yes, no, asked again; LAST CALL at both ways out, STAY and LEAVE; the league open without
// you after three battles won, and only as you come down again; the drains on the map, one a class, far apart, each worked by its own class and no other (every form of the two that strike); one piece at a time;
// the place done up as the third is cleared and not before; the quest box; the save, an older one and a spoilt one.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;
        globalThis.__at = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__with = (x, y) => { __at(x, y); partyMembers().forEach((f, i) => { const p = _fpNearestCell(x + 1 + i % 2, y + (i >> 1)); f.x = p[0]; f.y = p[1]; f._fpPath = null; }); };
        globalThis.__tick = n => { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } };
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till && till()) return true; _simStep(false); } return !!(till && till()); };
        globalThis.__box = () => { const c = dialogueCurrent(); return c ? { who: c.id, name: c.name, pages: c.pages, c: c.choices ? c.choices.map(q => [q.label, q.sub]) : null, group: c.group } : null; };
        globalThis.__pick = l => { const c = dialogueCurrent(), q = c && c.choices && c.choices.find(q => q.label === l); if (!q) return false; q.fn(); return true; };
        globalThis.__hush = () => { for (let i = 0; i < 30 && dialogueCurrent() && !dialogueCurrent().choices && !dialogueCurrent().hold; i++) dialogueAdvance(); if (dialogueCurrent()) dialogueClear(); };   /* (a robot's question held: let go, not answered) */
        /* a fresh quest, the fish beaten (or not), and you at a spot */
        globalThis.__new = (pup, at, rec) => { dialogueClear(); _fp.quests.suds = Object.assign(QUEST_FRESH.suds(), pup ? { pupTook: 1, pupAt: 5, pupGot: 'brawler' } : {}); _fp.quests.league = Object.assign(QUEST_FRESH.league(), rec || {}); _lgCrowd(false); leagueReset(); for (const id of ['brak', 'gravel']) { const r = circuitRobots().find(q => q.id === id); r.walk = null; r.goal = null; r.x = r.homeX; r.y = r.homeY; r.hush = true; } _lgDoors(); __at(at[0], at[1]); };
        globalThis.__RJ = [-208, 308]; globalThis.__Q = () => leagueState();
        globalThis.__crew = (a, b, c) => { [a, b, c].forEach((q, i) => { const f = followers[i]; f.role = q[0]; f.evolved = q[1] || null; f.element = q[2] || 'none'; f.dead = false; f.health = f.maxHealth; f.job = null; f.attackOrder = null; f.stance = 'follow'; f.post = null; f.attackCooldown = 0; f._shotWind = 0; f._abBusy = null; f._burrow = null; f.currentWill = f.maxWill || 100; }); };`);
    if (!J(`followers.length >= 3 && typeof leagueTick === 'function' && undergroundOn()`)) { console.log('  FAIL the harness'); process.exit(1); }
    const REC = `(function(){ const Q = __Q(); return { met: Q.metAt > 0, no: Q.noAt > 0, yes: Q.yesAt > 0, left: Q.leftAt > 0, open: Q.openAt > 0, built: Q.builtAt > 0, done: Q.doneAt > 0, wins: Q.wins, cleared: Q.cleared, brought: Q.brought, carry: Q.carry, found: Q.found }; })()`;

    group('HE COMES IN');
    check('before the fish is beaten: nobody on the rail, no words, no quest, a tap on the drains does nothing', () => {
        const r = J(`(function(){ __new(false, __RJ); __tick(200); const o = { v: leagueView(), b: __box(), q: leagueObjective(), s: leagueSection() }; const a = leagueDrainAt('smash'); __at(a[0] + 1, a[1]); __tick(5); o.tap = leagueTap(..._ciScreen({ x: a[0] - 0.8, y: a[1] }, 34)); o.work = leagueWork('smash'); return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ v: null, b: null, q: null, s: null, tap: false, work: false }), 'before');
    });
    check('the fish beaten: SUDS has his say first, then SIDE QUEST, word for word as the owner passed it, BRAK and GRAVEL by the rail; the two answers', () => {
        const r = J(`(function(){ __new(true, __RJ); const o = {}; dialogueSay(circuitSpeaker(circuitSuds()), 'It coughed the little one up!', { key: 'suds:pup:won', group: 'suds:pup', now: true }); leaguePupBeaten(); __tick(3); o.first = __box().name; o.crowd = ['brak', 'gravel'].map(id => { const r = circuitRobots().find(q => q.id === id); return Math.hypot(r.x - LEAGUE.rail[0], r.y - LEAGUE.rail[1]) < 5; }).join(); o.sq = !!leagueView().sq; __hush(); __tick(3); o.box = __box(); o.met = __Q().metAt > 0; return o; })()`);
        same(r.first, 'SUDS', 'who first'); same(r.crowd, 'true,true', 'the crowd of two'); same(r.sq, true, 'him'); same(r.box.name, 'SIDE QUEST', 'then'); same(r.met, true, 'met');
        same(r.box.pages.join(' | '), "The belly! The burp! The BIG WAVE! And who set that fight up? Go on. Who? | ME! Thank you. Thank you both. Tell your friends. | And you. You were fine. I had you at five to one, and the house did very well. | Look at this place. A round room, water on all sides, an echo like a stadium. And it stinks, because it's a drain. | So here's the deal. You help me clean it up, and I open a league. Circuit battles, underground rules. None of the Crystal's polite clapping. | You do the dirty work, I do the talking. And there's an outfit in it for you.", 'his words');
        same(JSON.stringify(r.box.c), JSON.stringify([['HELP SIDE QUEST', 'CLEAN UP, BUILD THE LEAGUE'], ['NO THANKS', 'YOU CAN CHANGE YOUR MIND UNTIL YOU LEAVE']]), 'the answers');
    });
    check('his back to you till he turns on you; the crowd does not ask you for a fight while they watch, and walks home once you have answered', () => {
        const r = J(`(function(){ __new(true, __RJ); leaguePupBeaten(); __tick(40); const o = { dir: leagueView().sq.dir, asks: __box().group }; for (let i = 0; i < 4; i++) { dialogueAdvance(); dialogueAdvance(); } __tick(120); o.dir2 = leagueView().sq.dir; o.to = Math.atan2(player.y - LEAGUE.rail[1], player.x - LEAGUE.rail[0]); __pick('HELP SIDE QUEST'); __hush(); __tick(3); const B = circuitRobots().find(q => q.id === 'brak'); o.walks = !!B.walk; __at(-247, 266); __tick(4000); o.room = (facilityRoomAt(B.x, B.y, _fp.F) || {}).id; return o; })()`);
        ok(Math.abs(r.dir + Math.PI / 2) < 0.7, 'turned to his crowd over the water: ' + r.dir); same(r.asks, 'league', 'who speaks'); ok(Math.abs(Math.atan2(Math.sin(r.dir2 - r.to), Math.cos(r.dir2 - r.to))) < 0.35, 'then to you: ' + r.dir2 + ' ' + r.to); same(r.walks, true, 'BRAK walks'); same(r.room, 'sd_sw_storage', 'and is home');
    });

    group('YES AND NO');
    check('YES: his deal struck, the quest in the box with the three drains, and no more asking', () => {
        const r = J(`(function(){ __new(true, __RJ); __tick(3); const o = { obj0: leagueObjective().title }; o.p = __pick('HELP SIDE QUEST'); o.say = __box().pages.join(' '); o.rec = ${REC}; __hush(); __tick(300); o.quiet = __box(); o.obj = leagueObjective(); o.now = objectiveCurrent().key; o.sec = leagueSection(); o.box = questBoxSections().some(s => s.id === 'league'); return o; })()`);
        same(r.obj0, "SIDE QUEST'S OFFER", 'before'); same(r.say, 'DEAL! No take-backs, the crowd heard you. Both of them. Three drains are blocked. One wants a smash, one wants a blast, one wants somebody clever.', 'his words'); ok(r.rec.yes && !r.rec.no, 'kept'); same(r.quiet, null, 'he lets you go');
        same(r.obj.body, 'SOLID RUST IN THE WEST HALL: A BRAWLER. OLD GREASE IN THE HIGH LEDGE ROOM: A MAGE. A JAMMED PUMP IN THE DRAIN HALL: A TECHNICIAN.', 'the quest'); same(r.now, 'league:drains:3', 'the objective'); same(r.sec.steps.length, 3, 'its steps'); same(r.box, true, 'in the quest box');
    });
    check('NO: the offer stands: tapped, he asks again; walked off and back, he asks again; and a yes then is a yes', () => {
        const r = J(`(function(){ __new(true, __RJ); __tick(3); __pick('NO THANKS'); const o = { say: __box().pages.join(' '), rec: ${REC} }; __hush(); __tick(5); const p = _ciScreen({ x: LEAGUE.rail[0], y: LEAGUE.rail[1] }, LEAGUE.rail[2] + 26); o.miss = leagueTap(p[0] + 300, p[1]); o.tap = leagueTap(p[0], p[1]); o.again = __box().pages[0]; o.c = __box().c.length; __at(-224, 294); __tick(5); o.off = (__box() || {}).group === 'league'; __hush(); __at(...__RJ); __tick(5); o.back = __box().pages[0]; o.yes = __pick('HELP SIDE QUEST'); o.rec2 = ${REC}; return o; })()`);
        same(r.say, "No? A NO, everybody! I had that at twenty to one. Offer stands till you walk out of these sewers. Then it's gone, and so is the outfit.", 'his words'); ok(r.rec.no && !r.rec.yes && !r.rec.left, 'kept'); same(r.miss, false, 'a tap beside him'); same(r.tap, true, 'a tap on him'); same(r.again, 'Back already? The odds said you would be.', 'again'); same(r.c, 2, 'the answers'); same(r.off, false, 'walked off'); same(r.back, r.again, 'back'); ok(r.yes && r.rec2.yes, 'yes after a no');
    });

    group('LAST CALL');
    for (const [id, nm] of [['portal_underground_arena', 'the way up to the arena'], ['portal_underground_subway', 'the Subway']]) check(nm + ': on a no he calls after you and the door waits; STAY walks you back in with the offer standing; LEAVE ends it, and out you go', () => {
        const r = J(`(function(){ const o = {}, P = facilityPortal('${id}'), go = () => { _fp.portalCool = 0; __at(P.x, P.y); }; __new(true, __RJ); __tick(3); __pick('NO THANKS'); __hush(); go(); __tick(30); const b = __box(); o.say = b.pages.join(' '); o.c = b.c.map(q => q[0]).join(); o.held = _fp.portal.phase; __pick('STAY'); o.way = [Math.abs(player.targetX - P.ax) + Math.abs(player.targetY - P.ay) < 0.1, _fp.portal.phase]; __at(P.ax, P.ay); __tick(5); o.rec = ${REC}; o.box = __box(); go(); __tick(5); o.twice = !!__box() && __box().c.length; __pick('LEAVE'); __tick(3); o.out = _fp.portal.phase; o.rec2 = ${REC}; __tick(200); o.room = facilityRoomAt(player.x, player.y, _fp.F).id; o.box2 = __box(); return o; })()`);
        same(r.say, 'LAST CALL! Walk out now and you can buy your sunglasses like everybody else!', 'his words'); same(r.c, 'STAY,LEAVE', 'the two'); same(r.held, 'idle', 'the door waits'); same(r.way.join(), 'true,idle', 'back in'); ok(r.rec.no && !r.rec.left && r.box === null, 'the offer stands'); same(r.twice, 2, 'asked again at the door'); same(r.out, 'out', 'out you go'); ok(r.rec2.left && !r.rec2.yes, 'the offer over'); ok(!/^sd_/.test(r.room), 'upstairs: ' + r.room);
    });
    check('with a yes, or before he has asked, or never answered, the doors are doors', () => {
        const r = J(`[{ yesAt: 3, metAt: 1, noAt: 2 }, {}, { metAt: 1 }].map(rec => { __new(true, [-247, 266], rec); const P = facilityPortal('portal_underground_arena'); _fp.portal.phase = 'idle'; _fp.portalCool = 0; __at(P.x, P.y); __tick(2); const p = _fp.portal.phase; __tick(200); return p + (__Q().leftAt ? ' left' : ''); }).join()`);
        same(r, 'out,out,out', 'the doors');
    });
    check('left on a no: what he says after; the third battle won opens the league, not a lost one, and only the next time you come down', () => {
        const r = J(`(function(){ const o = {}; __new(true, __RJ, { metAt: 1, noAt: 2, leftAt: 3 }); __tick(3); o.say = __box().pages[0]; o.obj = leagueObjective(); o.yes = leagueHelp(); __hush(); leagueFightEnd(true); leagueFightEnd(false); leagueFightEnd(true); o.two = __Q().wins; __at(0, 20.8); __tick(3); __at(-247, 266); __tick(3); o.early = __Q().openAt > 0; leagueFightEnd(true); __tick(30); o.here = __Q().openAt > 0; __at(0, 20.8); __tick(3); o.up = __Q().openAt > 0; __at(-247, 266); __tick(3); o.open = __Q().openAt > 0; o.built = leagueView().built; __at(...__RJ); __tick(3); o.say2 = __box().pages[0]; o.more = leagueFightEnd(true); return o; })()`);
        same(r.say, "Oh, it's the no. We're doing it without you. It's going great. It's going FINE.", 'after the no'); same(r.obj, null, 'no quest'); same(r.yes, false, 'too late'); same(r.two, 2, 'two won'); same([r.early, r.here, r.up, r.open, r.built].join(), 'false,false,false,true,true', 'opened as you come down again'); same(r.say2, "The league's open. No hard feelings. Some feelings.", 'open'); same(r.more, 0, 'counted no further');
    });
    check('a real battle won is one of them (js/cardbattle.js cardBattleEnd)', () => ok(/leagueFightEnd\(!_cb\.mkRan && _cb\.foes\.length > 0/.test(rd('js/cardbattle.js')), 'the hook'));

    group('THE THREE DRAINS');
    check('on the map, one a class, each in its own corner and drawn blocked; you can walk to each; none near another or Round Junction', () => {
        const r = J(`(function(){ __new(true, __RJ, { metAt: 1, yesAt: 2 }); return LEAGUE.order.map(id => { const D = LEAGUE.drains[id], s = _lgSolid(id), a = leagueDrainAt(id), p = facilityPath(-208, 308, a[0], a[1]), e = p && p[p.length - 1]; return { id, role: D.role, fam: PS_FAMILY[s.kind], st: facilityPropStates(D.prop).join(), now: facilityPropState(D.prop), at: a, way: !!e && Math.hypot(e[0] - a[0], e[1] - a[1]) < 1.2, free: facilityWalkable(Math.round(a[0]), Math.round(a[1]), _fp.F) }; }); })()`);
        same(r.map(q => q.role).join(), 'brawler,sniper,camper', 'a class each'); for (const q of r) { same([q.fam, q.st, q.now, q.way, q.free].join('|'), 'league|blocked,clear|blocked|true|true', q.id); ok(Math.hypot(q.at[0] + 208, q.at[1] - 297) > 24, q.id + ' too near Round Junction'); for (const p of r) if (p !== q) ok(Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1]) > 14, 'two together'); }
    });
    check('come near one: his line of it, once; without its class in the squad he says whose job it is', () => {
        const r = J(`LEAGUE.order.map(id => { __new(true, __RJ, { metAt: 1, yesAt: 2 }); const a = leagueDrainAt(id), D = LEAGUE.drains[id], no = ['brawler', 'sniper', 'camper'].filter(q => q !== D.role); __crew([no[0]], [no[1]], [no[0]]); __at(a[0] + D.side[0] * 2, a[1] + D.side[1]); __tick(4); const o = [__box().pages[0]]; __hush(); __tick(20); o.push(__box()); const s = D.side; leagueTap(..._ciScreen({ x: a[0] - s[0] * 0.8, y: a[1] - s[1] * 0.8 }, 34)); o.push(__box().pages[0], !!_lg.work); return o; })`);
        same(JSON.stringify(r), JSON.stringify([['Solid rust. Somebody big, please.', null, 'Wrong crew for this one. Bring me a BRAWLER.', false], ["That's grease. Old grease. Don't touch it. Blow it up.", null, 'Wrong crew for this one. Bring me a MAGE.', false], ["The pump's jammed. Hitting it doesn't help. I've tried.", null, 'Wrong crew for this one. Bring me a TECHNICIAN.', false]]), 'his lines');
    });
    check('a Brawler smashes, a Mage blasts from afar, a Technician rigs, on a tap: the drain runs clear, you have its piece; the count is the count; SUDS hears the water', () => {
        const r = J(`(function(){ __new(true, __RJ, { metAt: 1, yesAt: 2, found: 'smash,blast,rig' }); __crew(['brawler', 'quillstone', 'fire'], ['sniper', 'rotshard', 'toxic'], ['camper', 'igloo', 'ice']); const o = []; for (const id of ['blast', 'smash', 'rig']) { const D = LEAGUE.drains[id], a = leagueDrainAt(id), s = D.side; __hush(); __with(a[0] + s[0] * 3, a[1] + s[1]); __steps(3); const q = { id, tap: leagueTap(..._ciScreen({ x: a[0] - s[0] * 0.8, y: a[1] - s[1] * 0.8 }, 34)), who: _lg.work && _lg.work.f.role }; const f = _lg.work && _lg.work.f; let far = 0; q.t = 0; __steps(1600, () => { q.t++; if (f && _lg.work && _lg.work.n) far = Math.max(far, Math.hypot(f.x - a[0], f.y - a[1])); return leagueCleared(id); }); q.far = far; q.ok = leagueCleared(id); q.st = facilityPropState(D.prop); q.say = __box() && __box().pages[0]; q.carry = __Q().carry; q.back = f && f.stance === 'follow' && !f.job && !f.attackOrder; q.built = leagueBuilt(); __hush(); if (id === 'blast') { __steps(90, () => !!__box()); q.suds = __box(); q.suds = q.suds && q.suds.name + ': ' + q.suds.pages[0]; __hush(); } __at(...__RJ); __tick(5); q.brought = __box() && __box().pages.join(' '); q.left = __Q().carry; o.push(q); } o.push(${REC}); return o; })()`);
        const [b, s, t, rec] = r; for (const [q, role] of [[b, 'sniper'], [s, 'brawler'], [t, 'camper']]) { same([q.tap, q.who, q.ok, q.st, q.carry, q.back, q.left].join('|'), 'true|' + role + '|true|clear|' + q.id + '|true|', q.id + ' ' + JSON.stringify(q)); }
        ok(b.far > 2, 'the Mage from afar: ' + b.far); same(b.say, 'BOOM! They felt that upstairs. Good. One down!', 'first'); same(s.say, 'HEAR that? That\'s water going where water goes! Two down!', 'second'); same(t.say, "It's humming! It has never hummed!", 'third'); same(b.suds, 'SUDS: The filters are breathing! Oh, the little ones will love this.', 'SUDS');
        same([b.brought, s.brought, t.brought].join(' | '), "Seats! For everyone who pays. | Lights! Now they can see me. | A gate! For everyone who doesn't. Look at it. LOOK at it. This was a drain this morning.", 'the pieces');
        same([b.built, s.built, t.built].join(), 'false,false,true', 'NO REFUNDS: all at once, as the third is cleared'); ok(rec.done && rec.built && rec.cleared === 'blast,smash,rig' && rec.brought === 'blast,smash,rig', JSON.stringify(rec));
    });
    check('one piece at a time; walked away from, or called back, the work stops and nothing is lost', () => {
        const r = J(`(function(){ const o = {}; __new(true, __RJ, { metAt: 1, yesAt: 2, found: 'smash,blast,rig', cleared: 'rig', carry: 'rig' }); __crew(['brawler'], ['sniper'], ['camper']); const a = leagueDrainAt('smash'); __with(a[0] + 3, a[1]); __steps(3); __hush(); o.full = leagueWork('smash'); o.say = __box().pages[0]; __Q().carry = ''; __hush(); o.go = leagueWork('smash'); const f = _lg.work.f; f.attackOrder = null; __steps(3); o.off = _lg.work; o.st = f.stance; o.go2 = leagueWork('smash'); __at(-208, 300); __steps(1700, () => !_lg.work); o.off2 = _lg.work; o.rec = ${REC}; return o; })()`);
        same(r.full, false, 'hands full'); same(r.say, 'One piece at a time! Bring me the gate first.', 'his words'); same([r.go, r.off, r.st, r.go2, r.off2].join('|'), 'true||follow|true|', 'stopped'); same(r.rec.cleared, 'rig', 'nothing cleared');
    });
    check('every Brawler and Mage of the game can do it, evolved or not, with its own attack', () => {
        const forms = J(`Object.keys(EVOLUTIONS).map(k => [k, EVOLUTIONS[k].role === 'hybrid' ? 'brawler' : EVOLUTIONS[k].role, EVOLUTIONS[k].element]).filter(q => q[1] === 'brawler' || q[1] === 'sniper')`).concat([[null, 'brawler', 'none'], [null, 'sniper', 'none'], [null, 'brawler', 'fire'], [null, 'sniper', 'ice']]); const bad = [];
        for (const [form, role, el] of forms) { const id = role === 'brawler' ? 'smash' : 'blast'; let r; try { r = J(`(function(){ __new(true, __RJ, { metAt: 1, yesAt: 2, found: 'smash,blast,rig' }); __crew(['${role}', ${JSON.stringify(form)}, '${el}'], ['camper'], ['camper']); const a = leagueDrainAt('${id}'), s = LEAGUE.drains.${id}.side; __with(a[0] + s[0] * 3, a[1] + s[1] * 2); __steps(2); __hush(); const w = leagueWork('${id}'), ok = __steps(1490, () => leagueCleared('${id}')); return { w, ok, x: followers[0].x, bat: cardBattleActive() }; })()`); } catch (e) { r = { err: e.message }; } if (!r.ok || r.bat || !Number.isFinite(r.x)) bad.push((form || 'unevolved ' + el) + ' ' + JSON.stringify(r)); }
        ok(forms.length > 20, 'the forms: ' + forms.length); same(bad.join(' | '), '', 'could not');
    });

    check('the one sent walks past the others: in the tight corner by the rust the squad\'s spacing held it behind them for good, one time in four (found 2026-12-29)', () => {
        const r = J(`(function(){ __new(true, __RJ, { metAt: 1, yesAt: 2, found: 'smash,blast,rig' }); __crew(['brawler'], ['camper'], ['camper']); const a = leagueDrainAt('smash'); __with(a[0] + 3, a[1]); __steps(2); __hush(); leagueWork('smash'); const f = followers[0]; __steps(1); const far = Math.hypot(f.x - a[0], f.y - a[1]) > 1.6, let_ = f._hexStep === frame + 1; __steps(400, () => Math.hypot(f.x - a[0], f.y - a[1]) <= 1.5); __steps(2); return [far, let_, f._hexStep <= frame].join(); })()`);
        same(r, 'true,true,true', 'let past on its way, not once it is there');
    });

    group('THE SAVE');
    check('kept: the answer, the drains, the piece in your hands, the place done up; the drains drawn as they stand after a load; a game saved before it: a fresh quest; a spoilt one mended', () => {
        const r = J(`(function(){ const o = {}; __new(true, [-247, 266], { metAt: 1, yesAt: 2, found: 'smash,rig', cleared: 'smash,rig', brought: 'smash', carry: 'rig' }); const s = JSON.parse(JSON.stringify(questSnapshot())); __new(true, [-247, 266]); questApply(s); leagueReset(); __tick(2); o.same = JSON.stringify(__Q()) === JSON.stringify(s.league); o.st = LEAGUE.order.map(id => facilityPropState(LEAGUE.drains[id].prop)).join(); delete s.league; questApply(s); leagueReset(); __tick(2); o.old = __Q().yesAt === 0 && __Q().cleared === ''; o.st2 = LEAGUE.order.map(id => facilityPropState(LEAGUE.drains[id].prop)).join(); s.league = { yesAt: 'x', cleared: 'smash,junk,,smash', carry: 'junk', metAt: -4, noAt: null }; questApply(s); leagueReset(); __tick(40); o.bad = [leagueCleared('smash'), leagueObjective() === null || !!leagueObjective().key, __Q().metAt >= 0].join(); return o; })()`);
        same(r.same, true, 'the record'); same(r.st, 'clear,blocked,clear', 'drawn'); same(r.old, true, 'an older game'); same(r.st2, 'blocked,blocked,blocked', 'drawn again'); same(r.bad, 'true,true,true', 'a spoilt one');
    });

    check('the flask that floated in the old pool: there till the place is done up, then gone for good, blown up just before or not, and after a load', () => {
        const r = J(`(function(){ const o = {}, F = () => _fp.F.solids.find(s => s.id === 'sd_pup_flask'), S = () => !!F().open; facilitySolidSet('sd_pup_flask', false); __new(true, [-247, 266], { metAt: 1, yesAt: 2, cleared: 'smash,blast' }); __tick(3); o.before = S(); leagueState().builtAt = 5; __tick(1); o.gone = S();
            __tick(HAZARD.back + 200); for (let i = 0; i < 5; i++) hazardsTick(); o.still = S(); facilitySolidSet('sd_pup_flask', false); leagueReset(); __tick(1); o.load = S();
            __new(true, [-247, 266], { metAt: 1, yesAt: 2 }); facilitySolidSet('sd_pup_flask', false); hazardTrigger(F(), 0); hazardsTick(); o.blown = S(); leagueState().builtAt = 5; frame += HAZARD.back + 500; __tick(1); hazardsTick(); __tick(1); hazardsTick(); o.after = S(); o.never = hazardState('sd_pup_flask').back === null;
            __new(true, [-247, 266], {}); facilitySolidSet('sd_pup_flask', false); return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ before: false, gone: true, still: true, load: true, blown: true, after: true, never: true }), 'the flask');
    });

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit ? failLoudExit(failures ? 1 : 0) : process.exit(failures ? 1 : 0);
})().catch(typeof failLoudCatch === 'function' ? failLoudCatch : e => { console.log('FAIL ' + e.stack); process.exit(1); });
