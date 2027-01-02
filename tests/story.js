// THE QUEST LINE after the tutorial, and THE BOARD (js/story.js, js/flipboard.js, view3d/flipboard.js, design/props/models/flipboard.js; docs/QUEST-LINE.md). ASKED (the owner, 2027-01-01): "I need you to hone in and dedicate yourself to
// figuring out a quest and storyline that can be implemented into the game [...] as it lets the player go after the tutorial"; "STORY: yes, that's it", "BOARD: four wins", "UNDERGROUND: no hint", "BOARD SPOT: yes,
// there", "CHAPTER 2: THE LOUDER SHOW"; of its look "I don't like the marquee [...] I like the second one more"; of signing it (2027-01-02) "I don't wanna have it to where you draw your name".
// Checked: nothing of it while the tutorial is on; then there is always something to do, upstairs and down, and never two things at once; the board on the map, in reach, looked at, over with the four beaten once each, nothing on it to sign; what the Crystal says and
// when, never over somebody else nor in a battle; no word of The Underground till you have been down; Chapter 2 step by step with the league's own words first; an old save at the right step, one signed while you could sign too;
// the flaps landing on the right letters; the wall's piece in the view's bundle.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); }

(async () => {
    const load = async q => { const context = vm.createContext(makeBrowserSandbox({}, q)); for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
        const run = s => vm.runInContext(s, context); run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;`); return { run, J: s => JSON.parse(run('JSON.stringify(' + s + ')')) }; };
    const { run, J } = await load('?engine=3d&battles=cards&instinct&uniform&tutorial=skip');
    run(`globalThis.__at = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__tick = n => { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } };
        globalThis.__box = () => { const c = dialogueCurrent(); return c ? { who: c.id, name: c.name, text: c.pages.join(' / '), group: c.group } : null; };
        globalThis.__hush = () => { for (let i = 0; i < 40 && dialogueCurrent() && !dialogueCurrent().choices && !dialogueCurrent().hold; i++) dialogueAdvance(); if (dialogueCurrent()) dialogueClear(); };
        globalThis.__hear = (n, g) => { const L = []; for (let i = 0; i < n; i++) { __tick(1); const c = dialogueCurrent(); if (c && c.group === (g || 'story')) { L.push((c.name || c.id) + ': ' + c.pages.join(' / ')); dialogueAdvance(); while (dialogueCurrent() === c) dialogueAdvance(); } else if (c && !c.choices) dialogueAdvance(); else if (c) dialogueClear(); } return L; };
        globalThis.__win = ids => { for (const r of circuitRobots()) { r.beaten = ids.includes(r.id); if (r.beaten) _ci.rec.beaten[r.id] = 1; else delete _ci.rec.beaten[r.id]; } };
        globalThis.__FAR = [26, 42]; globalThis.__BY = [23.2, 27]; globalThis.__RJ = [-208, 308];
        globalThis.__new = (at, story, lg, su) => { dialogueClear(); boardClose(); __win([]); _fp.quests.story = Object.assign(QUEST_FRESH.story(), story || {}); _fp.quests.league = Object.assign(QUEST_FRESH.league(), lg || {}); _fp.quests.tourney = QUEST_FRESH.tourney(); tourneyReset(); _fp.quests.suds = Object.assign(QUEST_FRESH.suds(), su || {}); _lgCrowd(false); leagueReset(); storyReset(); _bdv = null; _mp.egg = null; if (typeof _mpOff === 'function') _mpOff(); __at(at[0], at[1]); _ct.beat = null; };
        globalThis.__obj = () => { const o = objectiveCurrent(); return o && [o.title, o.body, o.hint]; }; globalThis.__qb = () => questBoxSections().map(s => s.title + ': ' + s.steps.map(q => q.mark + q.text).join(', '));`);
    if (!J(`typeof storyTick === 'function' && storyOn() && undergroundOn()`)) { console.log('  FAIL the harness'); process.exit(1); }
    run('blazeBoardDue = blazePackDue = () => false;');   // (BLAZE's two scenes, and his step: tests/blaze.js)
    const FOUR = ['carrier_core', 'carrier_toxic', 'carrier_electric', 'carrier_flux'];

    group('WHEN');
    check('with the tutorial on there is none of it: no objective of its own, no chapter, no station, no word', () => {
        const r = J(`(function(){ __new(__BY); _ct.beat = 'meet'; const on = circuitTutorialOn(), o = { on, story: storyOn(), obj: storyObjective(), s: storySections().length, look: storyLook(), gone: stationGone(_fp.stations.find(s => s.id === 'st_board')), show: boardShow() }; _ct.beat = null; o.after = storyOn(); return o; })()`);
        same(r, { on: true, story: false, obj: null, s: 0, look: false, gone: true, show: false, after: true }, 'the tutorial');
    });
    check('after it QUESTS always has something to do, wherever you are, and the first is the board', () => {
        const r = J(`(function(){ __new(__FAR); const o = { up: __obj(), qb: __qb() }; __at(...__RJ); __tick(2); o.down = __obj(); o.key = objectiveCurrent().key; return o; })()`);
        same(r.up, ['LOOK AT THE BIG BOARD', 'THAT IS WHERE THE WINS GO.', 'ON THE WALL OF THE MAIN HALLWAY, BESIDE THE WATER.'], 'upstairs'); same(r.qb, ['CHAPTER 1  \u00b7  GET ON THE BOARD: \u25b6LOOK AT THE BIG BOARD, \u25cbBEAT THE FOUR ROBOTS  \u00b7  0/4'], 'the list'); ok(r.down && r.down[0], 'nothing to do down there');
    });
    check('ten seconds after the tutorial the Crystal sends you to it, once; not if you have been; a game with no tutorial record is not told', () => {
        const r = J(`(function(){ const o = {}; __new(__FAR); _ct.beat = 'done'; o.early = __hear(550); o.then = __hear(200); o.again = __hear(900); __new(__FAR, { seenAt: 5 }); _ct.beat = 'done'; o.seen = __hear(900); __new(__FAR); o.old = __hear(900); _ct.beat = null; return o; })()`);
        same(r, { early: [], then: ["THE CRYSTAL: Oh! One more thing. See my big board? That's where the WINs go. Go and look!"], again: [], seen: [], old: [] }, 'told');
    });

    group('THE BOARD');
    check('on the map: on the Main Hallway\'s north wall between the west pool and the first palm, nothing else there (its left end hangs over the very tip of the pool\'s kerb, under 0.3 of a tile); the two machines by the palms; floor to stand on all along it', () => {
        const r = J(`(function(){ const F = _fp.F, s = F.solids.find(q => q.id === 'hx_board'), b = s.bb, inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }, hit = F.solids.filter(q => { if (q === s || !q.poly) return false; for (let x = b[0] + 0.3; x < b[2]; x += 0.05) for (let y = b[1] + 0.02; y < b[3]; y += 0.1) if (inside(x, y, q.poly)) return true; return false; }).map(q => q.id), at = k => { const q = F.solids.find(p => p.id === k); return +((q.bb[0] + q.bb[2]) / 2).toFixed(1); }; return { bb: b.map(v => +v.toFixed(2)), hit, pool: at('hx_pool_b') < b[0], palm: at('hx_plant_1') > b[2], cooler: at('hx_cooler_1'), vend: at('hx_vending_1'), walk: [21, 22, 23, 24, 25].map(x => facilityWalkable(x, 27, F)).join() }; })()`);
        same(r, { bb: [21.05, 25.5, 25.25, 25.98], hit: [], pool: true, palm: true, cooler: 27, vend: 29, walk: 'true,true,true,true,true' }, 'its place');
    });
    check('in reach from before it, a tap anywhere on it is its own, and there is nothing to sign; the four count once each, in any order', () => {
        const r = J(`(function(){ __new(__BY); facilityStationTick(); const s = _fp.stations.find(q => q.id === 'st_board'), K = STATION_KINDS.the_board, o = { near: _fp.stationNear && _fp.stationNear.id, verb: K.verbFn() }; const p = _ciScreen({ x: 24.6, y: 25.98 }, 120), q = _ciScreen({ x: 27.5, y: 25.98 }, 120); o.hit = [boardHit(s, p[0], p[1]), boardHit(s, q[0], q[1]), boardHit(s, p[0], p[1] + 400)];
            o.can = []; const ids = ['carrier_flux', 'carrier_core', 'carrier_electric', 'carrier_toxic']; for (let i = 0; i <= 4; i++) { __win(ids.slice(0, i)); o.can.push([boardCount(), boardBeaten().map(Number).join('')]); } o.verb2 = K.verbFn(); __win(['carrier_fire', 'carrier_ice', 'suds']); o.others = boardCount(); o.sign = Object.keys(globalThis).concat(Object.keys(QUEST_FRESH.story())).filter(k => /^board.*Sig|^sig/i.test(k)).length; return o; })()`);
        same(r, { near: 'st_board', verb: 'LOOK AT THE BOARD', hit: [true, false, false], can: [[0, '0000'], [1, '0001'], [2, '1001'], [3, '1011'], [4, '1111']], verb2: 'LOOK AT THE BOARD', others: 0, sign: 0 }, 'reach and rule');
    });
    check('what the Crystal says as you stand before it, once; the count if you have beaten some already', () => {
        const r = J(`(function(){ const o = {}; __new(__BY); o.first = __hear(300); o.again = __hear(300); o.q = storyState().seenAt > 0; __new(__BY); __win(['carrier_core', 'carrier_flux']); o.two = __hear(300)[0]; __new(__BY); __win(${JSON.stringify(FOUR)}); o.all = __hear(300); o.key = objectiveCurrent().key; return o; })()`);
        same(r.first, ['THE CRYSTAL: This is THE BOARD. Beat a robot, and up goes a WIN. / CORE, TOXIC, ELECTRIC and FLUX. Beat all four.', 'YOU: ?', 'THE CRYSTAL: The top one? Nobody asks about that one.'], 'first'); same(r.again, [], 'again'); ok(r.q, 'not noted'); ok(/You have 2 already/.test(r.two), r.two); ok(/beat all four already/.test(r.all[0]), r.all[0]); ok(/Nobody asks about that one\. \/ The doors are OPEN! THE BEGINNER TOURNAMENT, in the arena\. Bring three followers!/.test(r.all[2]), r.all[2]); same([r.all.length, r.key], [3, 'story:beginner:m1'], 'with all four beaten before');
    });
    check('a word a WIN, in order, the objective counting; two at once are one word; nothing twice after a load', () => {
        const r = J(`(function(){ const o = { say: [], obj: [] }, ids = ['carrier_toxic', 'carrier_core', 'carrier_flux', 'carrier_electric']; __new(__FAR, { seenAt: 1, toldAt: 1 }); for (let i = 1; i <= 4; i++) { __win(ids.slice(0, i)); o.say.push(...__hear(300)); o.obj.push(__obj().slice(0, 2).join(' | ')); } const d = questSnapshot(); _fp.quests = {}; questApply(JSON.parse(JSON.stringify(d))); storyReset(); o.load = __hear(600); __new(__FAR, { seenAt: 1 }); __win(ids.slice(0, 2)); o.both = __hear(300); return o; })()`);
        same(r.say, ['THE CRYSTAL: One! The crowd is on its feet. I forgot to buy chairs.', 'THE CRYSTAL: Two! I felt that one in my speakers!', 'THE CRYSTAL: Three! One more. I can hardly look!', "THE CRYSTAL: FOUR! Look at that. It's official. / The doors are OPEN! THE BEGINNER TOURNAMENT, in the arena. Bring three followers!"], 'the words');
        same(r.obj, ['BEAT THE FOUR ROBOTS  \u00b7  1/4 | STILL TO BEAT: CORE, ELECTRIC AND FLUX.', 'BEAT THE FOUR ROBOTS  \u00b7  2/4 | STILL TO BEAT: ELECTRIC AND FLUX.', 'BEAT THE FOUR ROBOTS  \u00b7  3/4 | STILL TO BEAT: ELECTRIC.', 'MATCH 1: TOASTY | THE BEGINNER TOURNAMENT IS OPEN. BRING THREE FOLLOWERS.'], 'the objective'); same(r.load, [], 'after a load'); same(r.both, ['THE CRYSTAL: Two! I felt that one in my speakers!'], 'two at once');
    });
    check('never in a battle, and never over somebody else: the word waits', () => {
        const r = J(`(function(){ const o = {}; __new(__FAR, { seenAt: 1 }); const was = cardBattleActive; cardBattleActive = () => true; __win(['carrier_core']); __tick(400); o.fight = __box(); cardBattleActive = was; dialogueSay('crystal', 'Something else.', { group: 'other', key: 'x', hold: true }); __tick(300); o.over = __box().group; dialogueClear(); __tick(60); o.soon = __box(); __tick(60); o.then = __box().group; __hush(); return o; })()`);
        same(r, { fight: null, over: 'other', soon: null, then: 'story' }, 'manners');
    });
    check('the fourth WIN ends Chapter 1, wherever you are: a tick, and Chapter 3\'s doors; beaten but never looked at, it is the board first; a game signed while you could sign (the build before) is past it too, its name dropped', () => {
        const r = J(`(function(){ const o = {}; __new(__FAR, { seenAt: 1 }); __win(${JSON.stringify(FOUR)}); o.obj = __obj(); o.qb = __qb(); __new(__FAR); __win(${JSON.stringify(FOUR)}); o.unseen = [objectiveCurrent().key, __qb().length]; __new(__FAR); __win(${JSON.stringify(FOUR)}); const d = questSnapshot(); d.story = { toldAt: 1, seenAt: 2, signedAt: 3, stamps: 4, shown: 15, sig: 'AAAABBBB' }; questApply(d); storyReset(); o.old = [objectiveCurrent().key, 'sig' in storyState(), 'signedAt' in storyState()]; o.say = __hear(600, 'tourney'); return o; })()`);
        same(r, { obj: ['MATCH 1: TOASTY', 'THE BEGINNER TOURNAMENT IS OPEN. BRING THREE FOLLOWERS.', 'THE ARENA.'], qb: ['CHAPTER 3  \u00b7  THE BEGINNER TOURNAMENT: \u25b6MATCH 1: TOASTY, \u25cbMATCH 2: BLAZE, \u25cbTHE FINAL: PROMO', 'CHAPTER 1  \u00b7  GET ON THE BOARD  \u2713: '], unseen: ['story:board:look', 1], old: ['story:beginner:m1', false, false], say: ["THE CRYSTAL: I picked the music! And the doors are OPEN: THE BEGINNER TOURNAMENT, in the arena. Bring three followers!"] }, 'the end of it');
    });

    group('THE LOUDER SHOW');
    check('not a word of The Underground till you have gone down by yourself; then it is there, upstairs too, and only what is done and next', () => {
        const r = J(`(function(){ const o = {}; __new(__FAR); __tick(700); const all = JSON.stringify([__qb(), __obj(), STORY.lines]); o.hint = /UNDERGROUND|SUDS|SIDE QUEST|LOUDER|CLINIC/i.test(all); o.n = __qb().length; __at(...__RJ); __tick(2); o.down = __qb(); __at(...__FAR); __tick(2); o.up = __qb().map(t => t.split(':')[0]); o.obj = objectiveCurrent().key; return o; })()`);
        same(r.hint, false, 'a hint'); same(r.n, 1, 'one chapter'); same(r.down[0], 'CHAPTER 2  \u00b7  THE LOUDER SHOW: \u25b6BEAT SUDS', 'down'); same(r.up, ['CHAPTER 1  \u00b7  GET ON THE BOARD', 'CHAPTER 2  \u00b7  THE LOUDER SHOW'], 'up again'); same(r.obj, 'story:board:look', 'upstairs its own');
    });
    check('step by step, something to do at each, SUDS\'s and the league\'s own words where they have any; never told of the clinic', () => {
        const r = J(`(function(){ const o = [], at = (name, lg, su, beat) => { __new(__RJ, { downAt: 1 }, lg, su); if (beat) __win(['suds']); const c = storyChapter('louder'), i = storyStep(c), ob = objectiveCurrent(); o.push([name, c.steps[i] ? c.steps[i].id : 'over', !!(ob && ob.title && ob.body), ob && ob.key.split(':')[0]]); };
            at('new'); at('suds beaten', {}, {}, true); at('the pup beaten', {}, { pupTook: 1, pupAt: 5 }); at('offered', { metAt: 5 }, { pupTook: 1, pupAt: 5 }); at('yes', { metAt: 5, yesAt: 6 }, { pupTook: 1, pupAt: 5 }); at('no and left', { metAt: 5, noAt: 6, leftAt: 7, wins: 1 }, { pupTook: 1, pupAt: 5 }); at('built', { metAt: 5, yesAt: 6, cleared: 'smash,blast,rig', brought: 'smash,blast,rig', builtAt: 8, doneAt: 9 }, { pupTook: 1, pupAt: 5 }); at('open without you', { metAt: 5, noAt: 6, leftAt: 7, wins: 3, openAt: 9, builtAt: 9 }, { pupTook: 1, pupAt: 5 }); at('opening night won', { metAt: 5, yesAt: 6, cleared: 'smash,blast,rig', brought: 'smash,blast,rig', builtAt: 8, doneAt: 9, nightAt: 10, snWins: 1 }, { pupTook: 1, pupAt: 5 });
            return { o, clinic: /CLINIC|HIT AND STAND/i.test(JSON.stringify(STORY_CHAPTERS.map(c => c.steps.map(s => [_stT(s.title), _stT(s.text), _stT(s.hint)])))) }; })()`);
        same(r.o.map(q => q.slice(0, 3)), [['new', 'suds', true], ['suds beaten', 'pup', true], ['the pup beaten', 'offer', true], ['offered', 'offer', true], ['yes', 'league', true], ['no and left', 'league', true], ['built', 'night', true], ['open without you', 'night', true], ['opening night won', 'over', true]], 'the steps'); same(r.clinic, false, 'the clinic'); ok(r.o.some(q => q[3] !== 'story'), 'their own words never come first: ' + JSON.stringify(r.o.map(q => q[3])));
    });
    check('the lights upstairs stutter once, the first time you come up after the league took the power: the Crystal blames TOASTY', () => {
        const r = J(`(function(){ const o = {}; __new(__RJ, { seenAt: 1, toldAt: 1 }, { metAt: 5, yesAt: 6, cleared: 'smash,blast,rig', brought: 'smash,blast,rig', builtAt: 8, doneAt: 9 }, { pupTook: 1, pupAt: 5 }); __tick(30); __hush(); o.down = storyFlick(); __at(...__FAR); o.say = []; o.low = 1; for (let i = 0; i < 900; i++) { o.say.push(...__hear(1)); o.low = Math.min(o.low, storyFlick()); } o.end = storyFlick(); o.twice = __hear(900); return o; })()`);
        same(r, { down: 1, say: ['THE CRYSTAL: Who turned my lights down? TOASTY?', 'TOASTY: Why is it ALWAYS me?!'], low: 0.3, end: 1, twice: [] }, 'the lights');
    });

    group('KEPT');
    check('the record in the save and back; an old save with no word of it opens at its step; a spoilt one is none, and nothing breaks', () => {
        const r = J(`(function(){ const o = {}; __new(__FAR, { seenAt: 3, toldAt: 2, stamps: 2, downAt: 7 }); const d = JSON.parse(JSON.stringify(questSnapshot())); _fp.quests = {}; questApply(d); o.back = ['seenAt', 'toldAt', 'stamps', 'downAt'].map(k => storyState()[k]); delete d.story; questApply(d); __win(['carrier_core']); o.old = objectiveCurrent().key; d.story = { seenAt: 'x', downAt: NaN, stamps: -4 }; questApply(d); o.bad = [storyState().seenAt, storyState().downAt, storyState().stamps]; o.qb = __qb().length > 0; return o; })()`);
        same(r, { back: [3, 2, 2, 7], old: 'story:board:look', bad: [0, 0, 0], qb: true }, 'the save');
    });

    group('ITS FACE');
    const draw = o => J(`(function(){ const L = [], R = boardRows(1350, 780); let low = 0; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'fillText' ? (t, x, y) => { L.push([t, Math.round(x), Math.round(y)]); } : k === 'fillRect' ? (x, y, w, h) => { low = Math.max(low, y + h); } : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }); boardPaint(g, 1350, 780, ${o}); const at = (r, c) => { const x = R.x0 + c * R.cw, y = R.y(r); return L.filter(q => q[1] > x && q[1] < x + R.cw && q[2] > y && q[2] < y + R.h(r)).map(q => q[0]); }; const rows = []; for (let r = 0; r < BOARD.rows.length; r++) { let s = ''; for (let c = 3; c < 19; c++) s += at(r, c)[0] || ' '; rows.push(s.trimEnd()); } return { rows, win: L.filter(q => q[0] === 'WIN').length, foot: Math.round(R.y(BOARD.rows.length)), low: Math.round(low), all: L.length }; })()`);
    check('still, every name is spelled out on its line, a WIN beside each beaten; the lines fill it to its foot and there is none for a name of yours ("I don\'t wanna have it to where you draw your name")', () => {
        const N = ['', 'BLAZE', 'TOASTY', 'ICE CARRIER', 'CORE CARRIER', 'TOXIC CARRIER', 'ELECTRIC CARRIER', 'FLUX CARRIER'], a = draw(`{ beat: [true, false, false, true] }`), d = draw(`{ beat: [true, true, true, true] }`); same([a.rows, a.win], [N, 2], 'the lines'); same([d.rows, d.win, d.foot, d.low], [N, 4, 780, 780], 'all four beaten');
        ok(J(`BOARD.rows.every(r => r.length + BOARD.from <= BOARD.cols)`), 'a name too long for its line');
    });
    check('the flaps turn and always land: every kind of turning ends, with the same words as a still board', () => {
        const r = J(`['"all"', '[1]', '[0, 1, 2, 3]'].map(t => { const o = { beat: [true, true, true, true], turn: JSON.parse(t), t: 0 }; let on = 0, end = 0; for (o.t = 0; o.t < 6000; o.t += 10) { let n = 0; for (let r = 0; r < 8; r++) for (let c = 0; c < 19; c++) if (_bdTurns(o, r, c) > 0) n++; if (n) { on++; end = o.t; } if (n && !boardTurning(o)) return 'still turning after its end'; } return on > 20 && end < 2700; })`); same(r, [true, true, true], 'the turns');
        const a = draw(`{ beat: [true, true, true, true], turn: 'all', t: 9000 }`); same(a.rows[6], 'ELECTRIC CARRIER', 'landed'); const m = draw(`{ beat: [true, true, true, true], turn: 'all', t: 800 }`); ok(m.all > a.all && m.rows[6] !== a.rows[6], 'nothing moves');
    });
    check('on the wall: it rattles in as you come near and not again while you stay, a new WIN turns over, and it is drawn again only when something on it changes', () => {
        const r = J(`(function(){ const o = {}; __new(__FAR, { seenAt: 1, toldAt: 1 }); _bdv = null; frame++; boardView(); o.far = _bdv.turn; __at(...__BY); frame++; o.in = boardView().turn; frame += 200; boardView(); o.rest = _bdv.turn; const a = _bdv.stamp; frame += 300; boardView(); o.same = _bdv.stamp === a; __win(['carrier_toxic']); frame++; o.win = boardView().turn; frame += 200; boardView(); __at(...__FAR); frame += 5000; boardView(); __at(...__BY); frame++; o.back = boardView().turn; return o; })()`);
        same(r, { far: null, in: 'all', rest: null, same: true, win: [1], back: 'all' }, 'on the wall');
    });
    check('in the 3D view\'s bundle, and the game hands it what it draws', () => { const d = rd('dist/view3d.js'); ok(/view3dFlipboard/.test(d) && /PROPS\.flipboard/.test(d), 'dist/view3d.js'); ok(/get board\(\)/.test(rd('view3d/gamemap.js')), 'view3d/gamemap.js'); ok(!/marquee/i.test(rd('js/hexfloormap.js') + rd('js/propatlas.js')), 'the marquee is still on the map'); });
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
