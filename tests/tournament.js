// THE BEGINNER TOURNAMENT (js/tournament.js; docs/FACILITY-CIRCUIT.md §0) AND PEDAL DOWN (js/cardburn.js). ASKED (the owner, 2027-01-02, by interview): "MATCH 1: TOASTY", "TOASTY: same but stronger", then BLAZE ("burns out", "overheats
// and reboots", "PEDAL DOWN": burn your whole hand, only to be won from him), then PROMO ("new sponsor every 2 rounds", "three random sponsors", "logos on its chest", "nothing changes", "wakes up"); "LOSE: start over"; "Yes, start
// building the three fights". Checked in real battles: when the doors open and what the Crystal asks; each opponent coming in, its three and its deck; TOASTY in one place at a time; REDLINE, the blow it makes, the deck run dry; the
// reboot, the card once; the sponsors, their cards and their turns; a win, a loss, running away; a save in the middle; and the card's own rule.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log("  FAIL " + name + " — " + e.message + (process.env.STACK ? e.stack : "")); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false; CARD_BATTLE.setup = false; /* (a hand with a field card in it would stop END TURN once for SETUP: tests/setupphase.js) */
        globalThis.__B = _bzPlace(); globalThis.__at = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till && till()) return true; _simStep(false); } return !!(till && till()); };
        globalThis.__box = () => { const c = dialogueCurrent(); return c ? { who: c.name, pages: c.pages, c: c.choices ? c.choices.map(q => [q.label, q.sub]) : null, key: c.key } : null; };
        globalThis.__pick = l => { const c = dialogueCurrent(), q = c && c.choices && c.choices.find(q => q.label === l); if (!q) return false; q.fn(); return true; };
        /* frames go by, what is said is read and put in __said, until a question is asked (or till) */
        globalThis.__said = []; globalThis.__talk = (n, till) => { let last = null; for (let i = 0; i < n; i++) { if (till && till()) return true; frame++; facilityTutorialTick(); if (typeof resultsOn === 'function' && resultsOn()) resultsClose(); const c = dialogueCurrent(); if (c && c !== last) { last = c; __said.push(c.name + ': ' + c.pages.join(' / ')); } if (c && c.choices) return true; if (c && i % 24 === 23) dialogueAdvance(); } return false; };
        globalThis.__open = at => { if (cardBattleActive()) cardBattleReset(); __steps(300, () => !circuitActive() && !battleStageOn()); dialogueClear(); __said.length = 0; const Q = storyState(); Q.seenAt = Q.toldAt = Q.lightsAt = Q.formAt = Q.blazeAt = 1; Q.stamps = 4; for (const id of BOARD.four) { circuitRobots().find(r => r.id === id).beaten = true; _ci.rec.beaten[id] = 1; }
            _fp.quests.tourney = Object.assign(QUEST_FRESH.tourney(), { toldAt: 1, at: at || 0 }); tourneyReset(); _tn.F = _fp.F; for (const r of _ci.robots) if (r.def.tourney) { r.in = true; r.beaten = false; r.wins = 0; } _bz.mode = 'laps'; _bz.scene = null; followers.forEach((f, i) => { f.dead = false; f.health = f.maxHealth; }); __at(__B[0] + 2.5, __B[1] + 2.5); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* match n: its question, FIGHT, your first round */
        globalThis.__fight = n => { __open(n); if (!__talk(2500)) return 'no question ' + JSON.stringify(__box()); const o = __box(); if (!__pick('FIGHT')) return 'no FIGHT ' + JSON.stringify(o); if (!__steps(3000, __mine)) return 'no battle'; dialogueClear(); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return ''; };
        /* your round ended, one of yours blocking; nobody hurt */
        globalThis.__end = () => { const n = _cb.round; for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; if (!_cb.orders.length) cardBattlePlay(_cbSquad()[0], 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        /* the battle over: won, or lost */
        globalThis.__over = win => { for (const a of win ? _cb.foes.slice() : partyMembers()) a.health = 0; const o = __steps(3000, () => !cardBattleActive()) && __steps(1500, () => !circuitActive()); return o; };
        globalThis.__tac = R => R.tc.pool.concat(R.tc.hand, R.tc.used || [], R.tc.gone || []);`);
    if (!J(`followers.length >= 3 && typeof tourneyTick === 'function' && !!__B`)) { console.log('  FAIL the harness'); process.exit(1); }

    group('THE DOORS');
    check("shut till the board's four WINs are up; then the Crystal says so once, and asks as you walk into the arena; NOT YET lets you be till you walk in again", () => {
        const r = J(`(function(){ const o = {}; __open(); circuitRobots().find(r => r.id === BOARD.four[3]).beaten = false; delete _ci.rec.beaten[BOARD.four[3]]; o.shut = tourneyOpen(); o.none = __talk(400); __open(); o.open = tourneyOpen(); tourneyState().toldAt = 0; o.asked = __talk(1500); o.said = __said.slice(); o.box = __box(); __pick('NOT YET'); o.quiet = __talk(500); o.at = tourneyState().at; __at(__B[0] + 30, __B[1]); __talk(5); __at(__B[0] + 2.5, __B[1] + 2.5); o.again = __talk(800); return o; })()`);
        same(r.shut, false, 'three WINs'); same(r.none, false, 'asked too soon'); same(r.open, true, 'four'); ok(/doors are OPEN/.test(r.said[0]), r.said[0]); same(r.asked, true, 'asked'); same(r.box.c.map(c => c[0]).join(), "I'M IN,NOT YET", 'the answers'); ok(/start over/.test(r.box.pages.join()), 'the rule is said'); same(r.quiet, false, 'asked twice'); same(r.at, 0, 'not in'); same(r.again, true, 'walked in again');
    });
    check('it asks for three followers', () => {
        const r = J(`(function(){ __open(); const was = tourneySquad; tourneySquad = () => 2; const q = __talk(500); tourneySquad = was; return [q, __said.join(), tourneyState().at]; })()`); same(r[0], false, 'no question'); ok(/Three followers/.test(r[1]) && /two/.test(r[1]), r[1]); same(r[2], 0, 'not in');
    });

    group('MATCH 1: TOASTY');
    check("the Crystal calls him, he walks in and asks; his three, at his own level, with his own deck: none of DOUBLE EIGHT's cards, though the other robots still play them", () => {
        const r = J(`(function(){ const o = {}; __open(); __talk(900); o.in = __pick("I'M IN"); o.at = tourneyState().at; o.q = __talk(2500); o.said = __said.join(' | '); o.box = __box(); o.hall = circuitRobots().find(r => r.id === 'carrier_fire').in; o.here = tourneyRobot(1).in; __pick('FIGHT'); o.on = __steps(3000, __mine); const R = _cb.rob; o.id = R.id; o.forms = _cb.foes.map(f => f.evolved).sort().join(); o.lv = _cb.foes.map(f => f.level).join(); o.def = tourneyRobot(1).def.level; o.cheap = __tac(R).filter(c => cardMakerOf(c) === 'double8'); o.eight = circuitDeck88(); o.n = [R.en.pool.length + R.en.hand.length, __tac(R).length]; return o; })()`);
        same(r.in, true, 'in'); same(r.at, 1, 'match 1'); same(r.q, true, 'asks'); ok(/Match one/.test(r.said) && /TOASTY/.test(r.said), r.said); same(r.box.who, 'TOASTY', 'who'); ok(/MATCH 1 OF 3/.test(r.box.c[0][1]) && /LEVEL 6/.test(r.box.c[0][1]), r.box.c[0][1]); same(r.hall, true, 'not in the Main Hallway too'); same(r.here, false, 'in the arena');
        same(r.on, true, 'the battle'); same(r.id, 'tourney_toasty', 'the robot'); same(r.forms, 'embercowl,quillstone,thermite', 'his three'); same(r.lv, [r.def, r.def, r.def].join(), 'level'); same(r.eight, true, "DOUBLE EIGHT's cards are out there"); same(r.cheap.length, 0, 'his own: ' + r.cheap); same(r.n.join('/'), '12/13', 'his deck');
    });
    check('beaten: he stays for his own last words, then he is gone and the Crystal calls BLAZE; he is back at the Main Hallway', () => {
        const r = J(`(function(){ const o = {}; o.over = __over(true); o.at = tourneyState().at; o.b = tourneyState().beat1; o.stays = !tourneyRobot(1).in; __said.length = 0; __talk(900, () => tourneyRobot(1).in); o.gone = tourneyRobot(1).in; __talk(900, () => __said.some(s => /BLAZE/.test(s))); o.said = __said.join(' | '); o.has = tourneyHas('carrier_fire'); return o; })()`);
        same(r.over, true, 'over'); same(r.at, 2, 'match 2'); same(r.b, 1, 'kept'); same(r.stays, true, 'there for his line'); same(r.gone, true, 'gone after'); ok(/One down/.test(r.said) && /BLAZE/.test(r.said), r.said); same(r.has, false, 'the hallway has him');
    });

    group('MATCH 2: BLAZE');
    check('he drives to the middle and stops there; two fire and one electric, at level 7', () => {
        const r = J(`(function(){ const o = {}; o.why = __fight(2); o.mode = _bz.mode; const R = _cb.rob; o.id = R.id; o.forms = _cb.foes.map(f => f.evolved).sort().join(); o.el = _cb.foes.map(f => f.element).sort().join(); o.lv = _cb.foes[0].level; o.d = Math.hypot(tourneyRobot(2).homeX - __B[0], tourneyRobot(2).homeY - __B[1]); return o; })()`);
        same(r.why, '', 'the battle'); same(r.mode, 'stand', 'parked'); same(r.forms, 'electroskink,embercowl,thermite', 'his three'); same(r.el, 'electric,fire,fire', 'elements'); same(r.lv, 7, 'level'); ok(r.d < 4, 'in the middle: ' + r.d);
    });
    check('REDLINE: three cards off his own deck burned as each round begins, his side hitting harder for each, and said on his tile; the deck run dry, nothing to burn and no more than anyone', () => {
        const r = J(`(function(){ const o = { r: [] }, R = _cb.rob, see = () => [_cb.round, R.red, cardBurned(R), _cbPileLeft(R), +tourneyHitMult().toFixed(3), (tourneyTile({ id: R.id }) || {}).text || '']; o.r.push(see());
            for (let i = 0; i < 12 && !R.dry; i++) { if (!__end()) break; o.r.push(see()); } o.dry = R.dry; o.last = see(); o.each = TOURNEY.redline.each; return o; })()`);
        same(r.r[0].slice(1, 3).join(), '3,3', 'round 1'); same(r.r[0][4], +(1 + 3 * r.each).toFixed(3), 'its blow'); same(r.r[0][5], 'REDLINE +' + Math.round(300 * r.each) + '%', 'the tile'); ok(r.r[1][2] >= 6, 'round 2 burns three more: ' + r.r[1]); same(r.dry, true, 'runs dry: ' + JSON.stringify(r.r)); ok(r.r.length >= 5 && r.r.length <= 11, 'in ' + r.r.length + ' rounds'); same(r.last[4], 1, 'no harder'); same(r.last[5], 'OUT OF GAS', 'the tile');
    });
    check('the blow itself: the same hit does as much more as REDLINE says', () => {
        const r = J(`(function(){ __fight(2); const R = _cb.rob, f = _cb.foes[0], t = _cbSquad()[0], hit = red => { const was = [R.red, _cb.phase, _cb.turn]; R.red = red; _cb.phase = 'on'; _cb.turn = { who: 'foe', a: f, kind: 'basic' }; const m = cardBattleSet3Mult(f, t, 10, 'fire'); [R.red, _cb.phase, _cb.turn] = was; return m; }; const a = hit(0), b = hit(3), c = hit(1); return [b / a, c / a, TOURNEY.redline.each]; })()`);
        ok(Math.abs(r[0] - (1 + 3 * r[2])) < 1e-6, 'three: ' + r[0]); ok(Math.abs(r[1] - (1 + r[2])) < 1e-6, 'one: ' + r[1]);
    });
    check('beaten: he overheats, his screen goes black, he starts up calm and gives you PEDAL DOWN; the card is yours once, and the scene is played again without it the next time', () => {
        const r = J(`(function(){ const o = {}; __fight(2); const n0 = tacticOwned('pedal_down'); __over(true); o.card = tacticOwned('pedal_down') - n0; o.at = tourneyState().at; o.boot = !!_tn.boot; __said.length = 0; let off = 0, boot = 0; o.end = __talk(4000, () => { off = Math.max(off, _bz.v.off || 0); boot = Math.max(boot, _bz.v.boot || 0); return !_tn.boot; }); o.off = off; o.boots = boot; o.back = [_bz.v.off, _bz.v.boot]; o.said = __said.join(' | ');
            const Q = Object.assign({}, tourneyState()); __fight(2); tourneyState().card = 1; const n1 = tacticOwned('pedal_down'); __over(true); __said.length = 0; __talk(4000, () => !_tn.boot); o.twice = tacticOwned('pedal_down') - n1; o.said2 = __said.join(' | '); return o; })()`);
        same(r.card, 1, 'the card'); same(r.at, 3, 'match 3'); same(r.boot, true, 'the scene'); same(r.end, true, 'it ends'); same(r.off, 1, 'black'); ok(r.boots > 0.9, 'starts up'); same(r.back.join(), '0,0', 'his screen back'); ok(/One more lap/.test(r.said) && /unplug/.test(r.said) && /quiet in here/.test(r.said) && /PEDAL DOWN/.test(r.said) && /still faster/.test(r.said), r.said);
        same(r.twice, 0, 'a second card'); ok(/quiet in here/.test(r.said2) && !/PEDAL DOWN/.test(r.said2), r.said2);
    });

    group('MATCH 3: PROMO');
    check('three companies at random for each fight, three elements, one follower of each class, their logos on its chest before you say FIGHT', () => {
        const r = J(`(function(){ const o = { s: [] }; for (let i = 0; i < 25; i++) { __open(3); tourneySponsorsRoll(); const L = tourneySponsorList(); o.s.push([L.map(s => s.m).join(), new Set(L.map(s => s.m)).size, new Set(L.map(s => EVOLUTIONS[s.form].element)).size, L.map(s => EVOLUTIONS[s.form].role).sort().join(), L.every(s => CARD_MAKERS[s.m].els.split(' ').indexOf(EVOLUTIONS[s.form].element) >= 0)]); } __open(3); o.q = __talk(2500); o.box = __box(); const P = tourneyRobot(3); o.logos = P.logos.join(); o.list = tourneySponsorList().map(s => s.m).join(); return o; })()`);
        for (const s of r.s) { same(s[1], 3, 'companies ' + s); same(s[2], 3, 'elements ' + s); same(s[3], 'brawler,camper,sniper', 'classes ' + s); same(s[4], true, 'a follower of an element of its company'); } ok(new Set(r.s.map(s => s[0])).size > 8, 'not the same three'); same(r.q, true, 'asks'); ok(/Welcome to the final/.test(r.box.pages[0]), r.box.pages[0]); ok(/THE FINAL/.test(r.box.c[0][1]), r.box.c[0][1]); same(r.logos, r.list, 'its chest');
    });
    check("every two rounds the next one: that company's cards and no other's in its deck, its way of playing, the next logo and the rounds left shown; round and round", () => {
        const r = J(`(function(){ const o = { r: [] }; o.why = __fight(3); const R = _cb.rob; for (let i = 0; i < 7; i++) { const T = tourneyTile({ id: R.id }), S = R.sponList; o.r.push({ n: _cb.round, now: T.now, next: T.next, left: T.left, by: [...new Set(R.tc.pool.concat(R.tc.hand).map(cardMakerOf))], m: S[T.now].m, want: _tnCards(S[T.now]).map(cardMakerOf), prey: R.P.prey, play: CIRCUIT_PLAY[TOURNEY_SPONSORS[S[T.now].m].play].prey, chest: tourneyRobot(3).spon }); if (!__end()) break; } return o; })()`);
        same(r.why, '', 'the battle'); same(r.r.length, 7, 'seven rounds'); same(r.r.map(x => x.now).join(), '0,0,1,1,2,2,0', 'the sponsors'); same(r.r.map(x => x.left).join(), '2,1,2,1,2,1,2', 'rounds left'); for (const x of r.r) { same(x.next, (x.now + 1) % 3, 'the next'); for (const m of x.by) same(m, x.m, 'round ' + x.n + ": a card of another company's"); for (const m of x.want) same(m, x.m, 'its list'); same(x.prey, x.play, 'its way'); same(x.chest, x.now, 'lit on its chest'); }
    });
    check('beaten, it wakes up and stays while you do; the tournament is won, and the Crystal says so', () => {
        const r = J(`(function(){ const o = {}; __fight(3); __over(true); const Q = tourneyState(); o.q = [Q.at, Q.wins, Q.wonAt > 0, Q.beat3]; const P = tourneyRobot(3); o.awake = P.awake; __said.length = 0; __talk(1500, () => __said.some(s => /confetti/.test(s))); __talk(400); o.stays = !P.in; o.said = __said.join(' | '); o.lose = CIRCUIT.lines.promo.lose; __at(__B[0] + 30, __B[1]); __talk(20); o.gone = P.in; return o; })()`);
        same(r.q.join(), '0,1,true,1', 'won'); same(r.awake, 1, 'awake'); ok(/On MY stage/.test(r.said), r.said); same(r.stays, true, 'still there'); same(r.lose, 'Wait. I lost? I LOST! Nobody told me it FEELS like this! Again! Do it again!', 'its words, as approved'); same(r.gone, true, 'gone when you are');
    });

    group('LOSING, LEAVING, SAVING');
    check('lose a match and you start over from match 1', () => {
        const r = J(`(function(){ const o = {}; __fight(2); __over(false); const Q = tourneyState(); o.q = [Q.at, Q.lost, Q.best]; __said.length = 0; __talk(900, () => __said.some(s => /starts over/.test(s))); o.said = __said.join(' | '); o.boot = !!_tn.boot; followers.forEach(f => { f.dead = false; f.health = f.maxHealth; }); __at(__B[0] + 30, __B[1]); __talk(5); __at(__B[0] + 2.5, __B[1] + 2.5); o.ask = __talk(900); o.pages = (__box() || {}).pages; o.in = __pick("I'M IN"); o.at = tourneyState().at; return o; })()`);
        same(r.q.join(), '0,1,2', 'out of it'); ok(/starts over/.test(r.said), r.said); same(r.boot, false, 'no reboot for him'); same(r.ask, true, 'asked again'); same(r.in, true, 'in again'); same(r.at, 1, 'from match 1');
    });
    check('between matches you may walk off and come back to the same one; the match and its sponsors are in the save', () => {
        const r = J(`(function(){ const o = {}; __open(3); __talk(2500); const was = tourneyState().spons; __pick('NOT YET'); __at(__B[0] + 30, __B[1]); __talk(30); o.off = tourneyRobot(3).in; o.at = tourneyState().at; const S = JSON.parse(JSON.stringify(_fp.quests)); __at(__B[0] + 2.5, __B[1] + 2.5); o.q = __talk(2500); o.who = __box().who; o.same = tourneyState().spons === was && was.split(',').length === 3; o.save = [S.tourney.at, S.tourney.spons === was]; return o; })()`);
        same(r.off, true, 'it waits elsewhere'); same(r.at, 3, 'your place'); same(r.q, true, 'back'); same(r.who, 'PROMO', 'who'); same(r.same, true, 'the same sponsors'); same(r.save.join(), '3,true', 'saved');
    });

    group('PEDAL DOWN');
    check('the rest of your hand burned, cards and energy, +40% for each; +55% OVERLOADED; not with nothing else to burn; taken back, you have them all again', () => {
        const r = J(`(function(){ __fight(1); const o = {}, f = _cbSquad()[0], a = _cb.foes[0], put = (tc, en) => { _cb.tc.hand = tc.slice(); _cb.en.hand = en.slice(); _cb.en.on.clear(); _cb.pile = []; _cbPileSync(_cb); _cbRefresh(); }; f.evolved = 'quillstone'; f.element = 'fire'; f.role = 'brawler';
            const q = _cbSq(a), h = cardHexNb(q[0], q[1]).find(c => !_cbSquad().concat(_cb.foes).some(u => { const s = _cbSq(u); return Math.hypot(s[0] - c[0], s[1] - c[1]) < 0.4; })); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; _cb.slots.set(f, { x: h[0], y: h[1] });
            put(['pedal_down'], []); _cb.en.on.set(f, ['fire', 'fire']); o.alone = cardBattlePlay(f, 'chance', 'pedal_down', a); o.why = _cb.say && _cb.say.text;
            const see = () => [_cb.tc.hand.slice().sort().join(), _cb.en.hand.slice().sort().join(), cardBurned(_cb)].join(':');
            const one = w => { put(['charge', 'pedal_down', 'mend'], ['fire', 'toxic', 'fire', 'ice']); if (w) cardWaySet('pedal_down', w); const was = see(), b0 = cardBurned(_cb), did = cardBattlePlay(f, 'chance', 'pedal_down', a), m = (f._cbMods || []).slice(-1)[0], on = [did, _cb.tc.hand.length, _cb.en.hand.length, cardBurned(_cb) - b0, m && +m.C.mult.toFixed(3)]; const back = cardBattleUndo(); return { on, back, same: see() === was, was, now: see() }; };
            o.n = one(''); o.over = one('over'); return o; })()`);
        same(r.alone, false, 'alone'); ok(/NO OTHER CARD TO BURN/.test(r.why || ''), 'why: ' + r.why);
        // (two of the four energy pay for it: two energy and two cards go in the fire)
        same(r.n.on.join(), 'true,0,0,4,2.6', 'NORMAL'); same(r.n.back && r.n.same, true, 'taken back: ' + r.n.was + ' / ' + r.n.now); same(r.over.on.slice(0, 3).join() + ',' + r.over.on[4], 'true,0,0,3.2', 'OVERLOADED'); same(r.over.same, true, 'taken back: ' + r.over.was + ' / ' + r.over.now);
    });
    check('only from BLAZE: in no pack, no shop, no can, no bet, and found by nobody', () => {
        const r = J(`[tacticPrize('pedal_down'), tacticFound('pedal_down'), shopBaseValue(deckKeyTactic('pedal_down')), CARD_CHANCE.pedal_down.cost, CARD_CHANCE.pedal_down.pedal, CARD_WAYS.pedal_down.over.pedal, !!CARD_WAYS.pedal_down.cheap, cardMakerOf('pedal_down')]`);
        same(r.join(), 'true,false,0,2,0.4,0.55,false,grudge', 'the card');
    });

    group("THEIR BODIES");
    check("PROMO's in the view's bundle and drawn, light enough for an old iPad; its stickers its sponsors', the one it plays for lit; asleep on its feet, a yawn now and then, and awake once beaten; its portrait; BLAZE's screen black, then starting up", () => {
        const V = rd('dist/view3d.js'), G = rd('view3d/gameview.js'); ok(/view3dPromo\(/.test(V) && /promo \? view3dPromo\(T\)/.test(G) && /blaze \? view3dBlaze\(T\)/.test(G), 'not drawn'); ok(/"promo"\) return _dlgBodyPic\("img\/hud\/robot-promo\.png"\)/.test(rd('js/dialogue.js')) && fs.existsSync(path.join(ROOT, 'img/hud/robot-promo.png')), 'no portrait');
        const T = require('../vendor/three.min.js'), stub = log => new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => { if (k === 'fillRect' && log) log.push([t.fillStyle, ...a]); return { addColorStop() {}, width: 1 }; }, set: (t, k, v) => { t[k] = v; return true; } }), cvs = [], doc = { createElement: () => { const L = [], g = stub(L), c = { width: 1, height: 1, style: {}, log: L, getContext: () => g }; cvs.push(c); return c; } };
        const P = new Function('document', rd('view3d/promobot.js') + '\nreturn view3dPromo;')(doc)(T); let tri = 0, n = 0; P.holder.traverse(o => { if (o.isMesh) { n++; tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); ok(tri < 24000, tri + ' triangles in ' + n + ' parts'); ok(P.moving.length >= 7, 'parts that move: ' + P.moving.length);
        const face = cvs.filter(c => c.width === 240 && c.height === 128)[0]; ok(face, 'its face'); const draw = (f, r) => { for (let i = 0; i < 80; i++) P.tick(f, 0, r); return face.log.length; }, R = { logos: ['grudge', 'kelvin', 'newpeak'], spon: 1 };
        const stick = cvs.filter(c => c.width === 128 && c.height === 128); same(stick.length, 3, 'its stickers'); P.tick(20, 0, R); const a0 = draw(20, R), a1 = draw(515, R), a2 = draw(20, Object.assign({ awake: 1 }, R)); ok(a1 > a0, 'no yawn'); ok(a2 > a1, 'it does not wake'); const y = P.moving[0].position.y; P.tick(27, 0, Object.assign({ awake: 1 }, R)); ok(Math.abs(P.moving[0].position.y - y) > 0.01, 'awake, it does not bounce');
        const B = new Function('document', rd('view3d/blazebot.js') + '\nreturn view3dBlaze;')(doc)(T), fire = []; B.holder.traverse(o => { if (o.isInstancedMesh) fire.push(o); }); const at = { walked: 0, spin: 0, steer: 0, lean: 0, dive: 0, mad: 1 }; B.tick(100, at); const hot = fire[0].count; B.tick(200, Object.assign({}, at, { off: 1, boot: 0 })); ok(hot > 0 && fire[0].count === 0, 'his fire with his screen black: ' + hot + ' ' + fire[0].count); B.tick(300, Object.assign({}, at, { off: 1, boot: 1 })); ok(fire[0].count > 0, 'and after');
    });

    check("a card played by one of them (js/cardacts.js): TOASTY moves as TOASTY; BLAZE and PROMO each a strike and a gathering of their own, made with parts their bodies have; BLAZE drawn there from his own numbers, none of them lost", () => {
        const T = require('../vendor/three.min.js'), g2 = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {}, width: 1 }), set: (t, k, v) => { t[k] = v; return true; } }), doc = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => g2 }) }, make = (f, n) => new Function('document', rd(f) + '\nreturn ' + n + ';')(doc)(T), A = new Function(rd('js/cardacts.js') + '\nreturn CARD_ACT;')();
        ok(A.D.tourney_toasty === A.D.carrier_fire, 'TOASTY'); for (const [id, B] of [['tourney_blaze', make('view3d/blazebot.js', 'view3dBlaze')], ['promo', make('view3d/promobot.js', 'view3dPromo')]]) for (const m of ['strike', 'gather']) { ok(A.D[id] && A.D[id][m] !== A.D.any[m], id + ' ' + m); let moved = 0; for (let t = 0; t < 5000; t += 50) { const a = A.at(id, m, t, 560).a; for (const k in a.j) { ok(B.parts[k] && B.moving.indexOf(B.parts[k]) >= 0, id + ' has no moving ' + k); for (const n in a.j[k]) { ok(Number.isFinite(a.j[k][n]), id + ' ' + k + '.' + n); moved = Math.max(moved, Math.abs(a.j[k][n])); } } } ok(moved > 0.3, id + ' ' + m + ' hardly moves: ' + moved); }
        ok(/b\.C\.ride\) b\.C\.tick\(\(o\.t \|\| 0\) \* 60, u\)/.test(rd('view3d/gameview.js')), 'BLAZE is drawn from a number, not from himself');
    });

    group('THE PLACES THE ARENA TURNS INTO (view3d/arenaplaces.js): drawn, and not switched on');
    check('off, the battle is in the arena as it is; on, TOASTY is on the asteroid, BLAZE on the beach, PROMO in the barley, the field and its rules the same, none of the arena\'s ring steps or things round it; a robot that is not one of the three keeps the arena', () => {
        const r = J(`(function(){ const o = { off: [], on: [] }, was = [_ci.active, _bs.back, _bs.look, _bs.hex]; try { const B = _bzPlace(); for (const on of [false, true]) { TOURNEY.places = on; for (const id of TOURNEY_IDS.concat('carrier_core')) { _ci.active = { r: _ci.robots.find(q => q.id === id) }; const L = battleStageLook(B[0], B[1]); o[on ? 'on' : 'off'].push([id, L.bowl, L.place || '-'].join(':')); } } o.keys = new Set(TOURNEY_IDS.map(id => { _ci.active = { r: _ci.robots.find(q => q.id === id) }; return battleStageLook(B[0], B[1]).key; })).size;
            TOURNEY.places = 'ruins'; _ci.active = { r: tourneyRobot(1) }; o.one = tourneyScene(); _ci.active = null; o.none = tourneyScene(); } finally { TOURNEY.places = undefined; _ci.active = was[0]; } return o; })()`);
        same(r.off.join(), 'tourney_toasty:true:-,tourney_blaze:true:-,promo:true:-,carrier_core:true:-', 'switched off'); same(r.on.join(), 'tourney_toasty:true:asteroid,tourney_blaze:true:beach,promo:true:barley,carrier_core:true:-', 'switched on'); same(r.keys, 3, 'a look each'); same([r.one, r.none].join(), 'ruins,', 'one place for all, to look at; no fight, no place');
    });
    check('each place is made and moves with no error, nothing of it standing on the hexes, no more of it than an old iPad can draw', () => {
        const vc = vm.createContext({ console: { log() {}, warn() {}, error(m) { throw new Error(m); } }, Math, Float32Array, Uint16Array, Uint32Array }); vc.window = vc.self = vc.globalThis = vc; for (const f of ['vendor/three.min.js', 'view3d/arenaplaces.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), vc);
        const r = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const T = THREE, hexes = []; for (let q = -4; q <= 4; q++) for (let s = -4; s <= 4; s++) if (Math.abs(q + s) <= 4) hexes.push([q + s / 2, s * Math.sqrt(3) / 2]); const out = {}; for (const id of ['asteroid', 'dusk', 'barley', 'ruins']) { const N = view3dPlace(T, id, { toon() {}, tag() {}, lit: null, turn: 0.3, hexes, logo: () => null }), o = out[id] = { tris: 0, calls: 0, on: 0, nan: 0 }; for (const s of [0, 0.5, 7]) N.tick(s); N.g.updateMatrixWorld(true); const v = new T.Vector3(), m4 = new T.Matrix4(), c = Math.cos(0.3), s = Math.sin(0.3), H = hexes.map(h => [h[0] * c - h[1] * s, h[0] * s + h[1] * c]);
            N.g.traverse(m => { if (!m.isMesh) return; o.calls++; const P = m.geometry.attributes.position, n = m.isInstancedMesh ? m.count : 1; o.tris += n * (m.geometry.index ? m.geometry.index.count : P.count) / 3; for (let i = 0; i < n; i++) { if (m.isInstancedMesh) { m.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); if (!Number.isFinite(v.x + v.y + v.z)) o.nan++; if (H.some(h => Math.hypot(h[0] - v.x, h[1] - v.z) < 0.5)) o.on++; } else for (let j = 0; j < P.count; j++) { v.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld); if (!Number.isFinite(v.x + v.y + v.z)) o.nan++; if (v.y > 0.05 && v.y < 3 && H.some(h => Math.hypot(h[0] - v.x, h[1] - v.z) < 0.5)) o.on++; } } }); } return out; })())`, vc));
        for (const id in r) { same(r[id].nan, 0, id + ': points that are no number'); same(r[id].on, 0, id + ': standing on the field'); ok(r[id].tris > 200 && r[id].tris < 170000, id + ': triangles ' + r[id].tris); ok(r[id].calls < 40, id + ': drawings ' + r[id].calls); } console.log('       ' + Object.keys(r).map(id => id + ' ' + Math.round(r[id].tris / 1000) + 'k in ' + r[id].calls).join(', '));
    });
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passed'); failLoudExit(failures);
})().catch(failLoudCatch);
