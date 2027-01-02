// THE ROBOTS ABOVE THE CARRIERS EXPLAIN THEMSELVES (the owner, 2026-12-29: "the more advanced robots. I want them to begin explaining their moves like with their cards and how their place
// style is in clever ways as they as you battle them whenever the battles play out the cards are revealed one by one if they trigger a instinct and mention instinct"; by question box:
// "Those four, and any robot above the Carriers later"; "A speech line by the robot's name at the top"; "Tap to continue"; "Explain a card the first time, then keep it short"; "My drafts in
// each voice, you edit after"; "What the card does and why now, truthfully"; "The robot says it, naming the archetype"; "it shouldn't just be cards. It should be like why they saved up for
// an attack or why now is the opportune time to use their ultimate"). js/circuittalk.js, docs/FACILITY-CIRCUIT.md §2.14.
// Run: node tests/circuittalk.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
async function boot(q) {
    const context = vm.createContext(makeBrowserSandbox({}, q));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__you = () => { for (let i = 0; i < 9000 && !__mine(); i++) _simStep(false); };
        globalThis.__go = id => { if (cardBattleActive()) cardBattleReset(); for (const f of followers) { f.health = f.maxHealth; f.dead = false; } let on = false; for (let k = 0; k < 4 && !on; k++) { const c = circuitChallenge(id, true); __you(); on = !!c && cardBattleActive(); if (!on) for (let i = 0; i < 400; i++) _simStep(false); } if (on) for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return on ? _cb.rob : null; };
        globalThis.__said = []; { const P = _ctkPush; _ctkPush = function (R, key, full, short, card) { const first = !_ctkState(R).seen[key]; const r = P.apply(this, arguments); if (r) __said.push((first ? 'FULL ' : 'short ') + key + ' | ' + (first ? full : short)); return r; }; }
        globalThis.__round = () => { for (const f of _cbSquad().filter(u => u.isFollower)) { const e = _cb.foes.filter(_cbFoeOk).find(x => _cbCanHit(f, x, 'basic')); if (!(e && cardBattlePlay(f, 'basic', null, e))) cardBattlePlay(f, 'block'); } const r = cardBattleEndTurn(); __you(); return r; };`);
    return { run, J };
}

(async () => {
    const G = await boot('?engine=3d&battles=cards&instinct&uniform&tutorial=skip'), J = G.J;

    group('WHO TALKS, AND ITS LINES');
    check('the robots above the Carriers have their lines: BRAK, SUDS, GRAVEL, SIR SALVAGE and OUT OF OFFICE; no Carrier has, and SNARE says nothing at all while he fights (the owner, 2026-12-29: he circles the ring "saying nothing"); each has its play style, whom it goes for, its blocks, its saving, its Ultimate and Secondary, a short call, its Instinct lines, and a plain line for a card with none of its own', () => {
        const r = J(`(function(){ const ids = CIRCUIT.robots.map(r => r.id), L = CIRCUIT_TALK.lines, need = ['style', 'prey', 'hurt', 'guard', 'save', 'ult', 'second', 'second1', 'tool', 'level', 'again', 'plain', 'inst', 'instAgain', 'variety', 'cards']; return { talk: ids.filter(id => !!circuitTalkOf({ id })).join(), quiet: ids.filter(id => /^carrier_/.test(id) && circuitTalkOf({ id })).join(), above: ids.filter(id => !/^carrier_/.test(id)).join(), miss: Object.keys(L).map(id => need.filter(k => !L[id][k]).map(k => id + '.' + k).join()).filter(Boolean).join(), extra: Object.keys(L).filter(id => ids.indexOf(id) < 0).join() }; })()`);
        ok(/^brak,suds,gravel,salvage(,outofoffice)?$/.test(r.talk.split(',').sort((p, q) => ['brak', 'suds', 'gravel', 'salvage', 'outofoffice'].indexOf(p) - ['brak', 'suds', 'gravel', 'salvage', 'outofoffice'].indexOf(q)).join()), 'who talks: ' + r.talk); same(r.talk.split(',').length, 5, 'five of them, OUT OF OFFICE since she came (2026-12-29)'); same(r.talk, r.above.split(',').filter(id => id !== 'snare').join(), 'every robot above the Carriers but SNARE'); ok(r.above.split(',').includes('snare'), 'SNARE among the robots'); same(r.quiet, '', 'no Carrier'); same(r.miss, '', 'lines missing'); same(r.extra, '', 'lines for no robot');
    });
    check('every card of each one\'s own decks, at every stage, has a line of its own, which names the card first; a line\'s blanks are only those the game fills ({T}, {N}, {MOVE}, {ARC}, {AN}, {COST}, {HAS}, {CARD}, {FACE}); a card with no line is said by its own face', () => {
        const r = J(`(function(){ const o = { miss: [], name: [], blank: [] }, L = CIRCUIT_TALK.lines; for (const id in L) { const D = CIRCUIT_DECKS[id]; const cards = new Set(); for (const st of (D && D.stages) || []) for (const c in st.tactics) cards.add(c); for (const c of cards) { const t = L[id].cards[c]; if (!t) o.miss.push(id + ':' + c); else if (t.toUpperCase().indexOf(CARD_CHANCE[c].name) !== 0) o.name.push(id + ':' + c); } for (const c in L[id].cards) if (!CARD_CHANCE[c]) o.miss.push(id + ':' + c + ' is no card'); const all = JSON.stringify(L[id]); for (const m of all.match(/\\{\\w+\\}/g) || []) if (['{T}', '{N}', '{MOVE}', '{ARC}', '{AN}', '{An}', '{COST}', '{HAS}', '{CARD}', '{FACE}', '{LV}'].indexOf(m) < 0) o.blank.push(id + ' ' + m); }
            const R = { id: 'brak', talk: null, plays: new Map() }; o.plain = _ctkFill(L.brak.plain, { CARD: CARD_CHANCE.poke.name, FACE: _ctkFace(CARD_CHANCE.poke) }); return o; })()`);
        same(r.miss.join(), '', 'cards with no line'); same(r.name.join(), '', 'lines that do not begin with their card\'s name'); same(r.blank.join(), '', 'blanks nothing fills'); same(r.plain, 'POKE. This attack: +10% damage.', 'a card with no line of its own');
    });

    group('IN A BATTLE WITH BRAK');
    const B = J(`(function(){ const o = {}; const R = __go('brak'); if (!R) return { none: true }; R.inst.level = 4; __said.length = 0; o.waits = circuitTalkWaits(); for (let q = 0; q < 6 && cardBattleActive(); q++) __round(); o.said = __said.slice(); o.holds = circuitTalkHolds();
        const full = o.said.filter(s => /^FULL /.test(s)), keys = full.map(s => s.slice(5).split(' | ')[0]); o.first = keys[0]; o.dup = keys.filter((k, i) => keys.indexOf(k) !== i).join(); o.cards = keys.filter(k => /^card:/.test(k)).length; o.shorts = o.said.filter(s => /^short card:/.test(s)).length;
        o.inst = o.said.find(s => /^FULL inst \\|/.test(s)) || ''; o.instShort = o.said.find(s => /^short inst \\|/.test(s)) || ''; o.unfilled = o.said.filter(s => /\\{\\w+\\}/.test(s)).join(' // '); o.save = o.said.find(s => /move:save/.test(s)) || ''; o.prey = o.said.find(s => /move:prey/.test(s)) || '';
        return o; })()`);
    check('its play style is said first, once; each card it plays is explained in full the first time and by a short call after; nothing is explained in full twice; no blank is left unfilled; in a test\'s page nothing waits', () => {
        ok(!B.none, 'the battle began'); same(B.first, 'style', 'the first thing said'); same(B.dup, '', 'explained in full twice'); ok(B.cards >= 2, 'cards explained: ' + B.cards + '\n' + B.said.join('\n')); same(B.unfilled, '', 'blanks left'); same([B.waits, B.holds].join(), 'false,false', 'waits, holds');
    });
    check('its moves are explained by its plan\'s own reasons: whom it goes for (one of yours not SLOWED yet, named), and its saving for SINKHOLE with the real cost and what it holds; its Instinct is said with the archetype\'s name, in full once and short after', () => {
        ok(/[A-Z ]+'s still got a spring in its step\. I collect those\./.test(B.prey), 'whom it goes for (the owner\'s pick, "Spring in its step"): ' + B.prey); ok(/SINKHOLE costs \d+\. I hold \d+\./.test(B.save), 'its saving: ' + B.save); ok(/\| See that\? An? (ATTACK|BLOCK|MOVE|HARVEST|HEAL|STATUS|SUPPLY) card, and then I actually did it\..*It's called Instinct\./.test(B.inst), 'its Instinct (the owner\'s pick, "Pays me for it"): ' + B.inst + '\n' + B.said.join('\n'));
        ok(!B.instShort || /\| (ATTACK|BLOCK|MOVE|HARVEST|HEAL|STATUS|SUPPLY)\. (Instinct\.|Paid again\.|Instinct\. Ka-ching\.)$/.test(B.instShort), 'its Instinct again: ' + B.instShort);
    });

    group('ONE BY ONE, AND TAP TO GO ON');
    const W = J(`(function(){ const o = {}; const R = __go('gravel'), a = _cb.foes.filter(_cbFoeOk)[0], e = _cbSquad().filter(u => u.isFollower)[0]; R.talk = null; CIRCUIT_TALK.wait = true;
        /* three things to say: its style, a card, another card */ circuitTalkCard(a, 'charge', ''); circuitTalkCard(a, 'heavy_blow', ''); const S = R.talk; const c1 = circuitTalkNow(); o.queued = S.q.length; o.first = c1.text.slice(0, 9) + '|' + c1.wait + '|' + (c1.card || '-'); o.holds = circuitTalkHolds();
        /* the turns wait: the battle's turn does not move while it holds */ const t0 = _cb.turn, r0 = _cb.round; for (let i = 0; i < 300; i++) _simStep(false); o.still = (_cb.turn === t0) + ':' + (_cb.round === r0) + ':' + (circuitTalkNow() === c1);
        /* a tap: the next, alone */ circuitTalkNext(); const c2 = circuitTalkNow(); o.second = c2.text.slice(0, 6) + '|' + c2.wait + '|' + c2.card; o.left = S.q.length; circuitTalkNext(); const c3 = circuitTalkNow(); o.third = c3.card + '|' + c3.wait; circuitTalkNext(); o.done = circuitTalkNow() === null && !circuitTalkHolds();
        /* said again: a short call that does not wait and passes by itself */ circuitTalkCard(a, 'charge', ''); const c4 = circuitTalkNow(); o.again = c4.text + '|' + c4.wait + '|' + circuitTalkHolds(); for (let i = 0; i <= CIRCUIT_TALK.hold + 2; i++) { frame++; circuitTalkTick(); } o.passed = circuitTalkNow() === null;
        /* SKIP TO END: nothing waits for the rest of the round */ circuitTalkCard(a, 'finish', ''); o.before = circuitTalkHolds(); _cbRead.skip = true; o.skipped = circuitTalkHolds(); _cbRead.skip = false; circuitTalkNext();
        /* where no finger can tap, nothing waits; ?talk=auto too */ CIRCUIT_TALK.wait = undefined; o.noFinger = circuitTalkWaits(); CIRCUIT_TALK.auto = true; CIRCUIT_TALK.wait = undefined; o.auto = circuitTalkWaits(); CIRCUIT_TALK.auto = false;
        /* its moves, by direct word: its Ultimate and why now, its Secondary, a block when hurt and on guard */ R.talk = null; __said.length = 0; circuitTalkMove(a, e, { cast: 'ult', id: null }, { n: 3 }); circuitTalkMove(a, e, { cast: 'move', id: 'x' }, { n: 2 }); R.plan = R.plan || {}; R.plan.why = new Map([[a, 'HURT \\u00b7 BLOCKS']]); circuitTalkBlock(a); R.plan.why.set(a, 'ON GUARD \\u00b7 BLOCKS'); circuitTalkBlock(a); circuitTalkInst('variety'); o.moves = __said.map(s => s.split(' | ')[1]);
        /* the battle's end forgets it */ circuitTalkEnd(); o.ended = R.talk === null; return o; })()`);
    check('what it has to say is said one at a time, in the order it was played: its style first, then each card with its card beside it; a line said for the first time holds the battle\'s turns till it is tapped; a tap brings the next, alone', () => {
        same(W.queued, 2, 'waiting behind the first'); same(W.first, 'No tricks|true|-', 'its style, waiting'); same(W.holds, true, 'it holds'); same(W.still, 'true:true:true', 'the turn, the round and the line after 300 frames'); same(W.second, 'CHARGE|true|charge', 'the next'); same(W.left, 1, 'one left'); same(W.third, 'heavy_blow|true', 'the last'); same(W.done, true, 'nothing left, nothing held');
    });
    check('a card said again is a short call that does not wait and passes by itself; SKIP TO END lets nothing wait; where no finger can tap (a test\'s page) and with ?talk=auto nothing waits', () => { same(W.again, 'CHARGE. Same as before. Still works.|false|false', 'said again'); same(W.passed, true, 'passed by itself'); same([W.before, W.skipped].join(), 'true,false', 'SKIP TO END'); same([W.noFinger, W.auto].join(), 'false,false', 'no finger, auto'); });
    check('not just its cards: its Ultimate and why now (paid for, and how many of yours it takes in), its Secondary, a block when hurt and when on guard, three kinds of card in a round; the battle\'s end forgets it all', () => {
        ok(/Paid up, 3 of yours in it\. Dinner bell\.$/.test(W.moves[1] || ''), 'its Ultimate: ' + W.moves.join(' / ')); ok(/2 of yours in one bite\. Efficient\.$/.test(W.moves[2] || ''), 'its Secondary: ' + W.moves[2]); same(W.moves[3], 'This one\'s cracked. It blocks. GRINDSTONE never does. He eats his feelings.', 'hurt'); same(W.moves[4], 'Two of yours on this one. It blocks. Even rocks can count to two.', 'on guard'); ok(/^TRIPLE PLAY\. Three kinds of card in a round\./.test(W.moves[5] || ''), 'TRIPLE PLAY: ' + W.moves[5]); same(W.ended, true, 'forgotten');
    });

    group('NOTHING HAPPENS WHILE A LINE WAITS (the owner, 2026-12-29: "I got taken out by a creature when the chat box is up, and the creature just continues to attack while the chat box is up. It happened with Out of Office, and now it happened with Brack")');
    check('a line that comes up as a robot\'s creature strikes (its Instinct, the first time) holds the whole world: over 600 steps nobody is hurt, nobody moves, the turn and the game\'s clock stand; before the fix that creature struck again and again; a tap, and the battle plays on to your turn', () => {
        const r = J(`(function(){ const o = {}; const R = __go('brak'); R.talk = null; for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; const hp = () => _cbSquad().reduce((n, u) => n + u.health, 0), at = () => _cbSquad().concat(_cb.foes).map(u => Math.round(u.x * 100) + ',' + Math.round(u.y * 100)).join(';');
            let h0 = hp(); for (let rd = 0; rd < 8 && hp() === h0 && cardBattleActive(); rd++) { __you(); for (const f of _cbSquad().filter(u => u.isFollower)) cardBattlePlay(f, 'block'); cardBattleEndTurn(); h0 = hp(); for (let i = 0; i < 20000 && hp() === h0 && !__mine(); i++) _simStep(false); } o.struck = hp() < h0;   /* (round after round till one of its creatures reaches one of yours and strikes) */ const T = _cb.turn; o.who = T && T.who;
            /* its blow has just landed: the line that waits */ CIRCUIT_TALK.wait = true; R.talk = null; circuitTalkInst('attack'); o.holds = circuitTalkHolds(); o.freezes = circuitTalkFreezes(); const h1 = hp(), a1 = at(), f1 = frame; for (let k = 0; k < 600; k++) _simStep(false);
            o.lost = h1 - hp(); o.moved = at() !== a1; o.clock = frame - f1; o.turn = _cb.turn === T; o.line = (circuitTalkNow() || {}).text || '';
            /* and without the stand-still, what it did: the same 600 steps */ const F = circuitTalkFreezes; circuitTalkFreezes = () => false; const h2 = hp(); for (let k = 0; k < 600; k++) _simStep(false); o.before = h2 - hp() > 0; circuitTalkFreezes = F;
            /* tapped: on it goes */ for (let k = 0; k < 40 && circuitTalkHolds(); k++) circuitTalkNext(); CIRCUIT_TALK.wait = undefined; for (let k = 0; k < 20000 && !__mine(); k++) _simStep(false); o.mine = __mine(); o.round = _cb.round; return o; })()`);
        ok(r.struck && r.who === 'foe', 'a robot\'s creature struck in its turn: ' + r.who); same([r.holds, r.freezes].join(), 'true,true', 'the line waits, the world stands'); same(r.lost, 0, 'health lost while it waited'); same(r.moved, false, 'somebody moved'); same(r.clock, 0, 'the game\'s clock'); same(r.turn, true, 'the same turn'); ok(r.line.length > 20, 'the line: ' + r.line);
        same(r.before, true, 'without the stand-still it went on striking (what the owner met)'); ok(r.mine && r.round > 1, 'played on to your turn: round ' + r.round);
    });

    group('ITS CATCH PHRASE, THE CALLS BETWEEN, TRIPLE PLAY (the owner, 2026-12-29: "They should say their catch phrase every time they get an instinct level"; "At each new Instinct level"; "Ka Ching but not all the time"; "TRIPLE PLAY")');
    check('each robot has a catch phrase, said at every new Instinct level with the level and what it draws, never waiting; BRAK\'s is "Feel that rumble?", the owner\'s pick; the +1s between levels are one of a few short calls in turn, "Ka-ching" among BRAK\'s and not every time; a Secondary on one of yours has a line of its own; three archetypes in a round is TRIPLE PLAY for you and the robots', () => {
        const r = J(`(function(){ const o = {}; const R = __go('brak'), a = _cb.foes.filter(_cbFoeOk)[0], e = _cbSquad().filter(u => u.isFollower)[0]; R.talk = null; CIRCUIT_TALK.wait = true; __said.length = 0;
            R.inst.level = INSTINCT.start; R.inst.ticks = 0; circuitInstTick(INSTINCT.perLevel, a); const S = R.talk; o.level = S.q.map(c => c.text + '|' + c.wait).join(' // '); circuitInstTick(INSTINCT.perLevel, a); o.again = S.q.length + ':' + S.q[S.q.length - 1].text; R.talk = null;
            circuitTalkInst('attack'); const calls = []; for (let i = 0; i < 6; i++) { __said.length = 0; circuitTalkInst('attack'); calls.push(__said[0].split(' | ')[1]); } o.calls = calls.join(' / '); __said.length = 0; circuitTalkMove(a, e, { cast: 'move', id: 'x' }, { n: 1 }); circuitTalkMove(a, e, { cast: 'move', id: 'y' }, { n: 2 }); o.sec = __said.map(x => x.split(' | ')[1]).slice(-2);   /* (his play style is said before them, the first thing of a battle) */
            o.catch = Object.keys(CIRCUIT_TALK.lines).map(id => CIRCUIT_TALK.lines[id].level.split(/[?.!] /)[0]).join(' / '); o.bonus = INSTINCT_ARC.bonus.label; CIRCUIT_TALK.wait = undefined; return o; })()`);
        same(r.level, 'Feel that rumble? Instinct 2. I draw 2 a round now.|false', 'a new level: his catch phrase, not waiting'); ok(/^2:Feel that rumble\? Instinct 3\./.test(r.again), 'every level: ' + r.again);
        same(r.calls, 'ATTACK. Instinct. / ATTACK. Paid again. / ATTACK. Instinct. Ka-ching. / ATTACK. Instinct. / ATTACK. Paid again. / ATTACK. Instinct. Ka-ching.', 'the calls between, in turn: Ka-ching one time in three');
        ok(/^[A-Z ]+\. I can pay for it, and [A-Z ]+ is standing right in it\.$/.test(r.sec[0] || ''), 'a Secondary on one: ' + r.sec[0]); ok(/Why hit one of you when 2 are lined up for it\?$/.test(r.sec[1] || ''), 'on two: ' + r.sec[1]);
        same(r.catch, 'Feel that rumble / Mind the filters, please / No stopping / Have at thee / Shall we dance', 'the five catch phrases'); same(r.bonus, 'TRIPLE PLAY', 'its name');
    });

    group('THE CARRIERS, THE TUTORIAL, AND ITS PLACE IN THE GAME');
    check('a Carrier says nothing; SIR SALVAGE\'s style is his longer game\'s once his play has changed; the game calls it where a card is told, a turn is given, a form blocks and Instinct is paid, holds the turns while a line waits, and shows it by the robot\'s name', () => {
        const r = J(`(function(){ const o = {}; const R = __go('carrier_fire'); __said.length = 0; for (let q = 0; q < 3 && cardBattleActive(); q++) __round(); o.carrier = __said.length + ':' + (R && R.talk ? 'talk' : 'none'); const S = __go('salvage'); S.talk = null; __said.length = 0; const late0 = circuitPlayLate; circuitPlayLate = () => true; circuitTalkCard(_cb.foes.filter(_cbFoeOk)[0], 'brace', ''); o.late = __said[0]; circuitPlayLate = late0; return o; })()`);
        same(r.carrier, '0:none', 'a Carrier'); ok(/Twice bested, I fight a longer game/.test(r.late || ''), 'his longer game: ' + r.late);
        const C = rd('js/circuitcards.js'), M = rd('js/cardbattle.js'), H = rd('game.html');
        ok(/circuitTalkCard\(a, id, what\)/.test(C) && /circuitTalkMove\(a, prey, res, cast\)/.test(C) && /circuitTalkBlock\(a\)/.test(C) && /circuitTalkInst\(k\)/.test(C) && /circuitTalkEnd\(\)/.test(C), 'the robots\' side'); ok(/if \(typeof circuitTalkHolds === "function" && circuitTalkHolds\(\)\) return;/.test(M) && /circuitTalkTick\(\)/.test(M), 'the battle'); ok(/circuitTalkFreezes\(\)\) return;/.test(rd('js/game.js')), 'the game\'s step'); ok(/#cbTalk \{[^}]*position: absolute/.test(H) && /#cbTalkTap \{[^}]*pointer-events: auto/.test(H) && /js\/circuittalk\.js\?v=/.test(H), 'the page');
    });

    check('THE BATTLE\'S PICTURE UNDER A WAITING LINE (the owner, 2027-01-01, OUT OF OFFICE\'s line on STEADY over a black screen: "it just lapsed that needed one tap"): after a card played has been shown with its player alone, or a montage, one frame of the game is let through before the world stands still again, and only one', () => {
        const r = J(`(function(){ const R = __go('brak'); if (!R) return { none: true }; const o = {}, doc = document; R.talk = { seen: {}, q: [], cur: { text: 'A line that waits.', card: null, wait: true, first: true, at: _cbF() }, style: true };
            /* a real page's line and its tap catcher, as the freeze asks of a real page: stood in for here */ const holds = () => circuitTalkHolds(), fz = () => circuitTalkFreezes();
            _cb.cardPlays = 0; _cb.montages = 0; _cb.cpq = []; o.first = [fz(), fz()];   /* (the count is met once, then it holds) */
            _cb.cardPlays = 1; o.afterShow = [fz(), fz(), fz()]; _cb.montages = 1; o.afterMontage = [fz(), fz()]; _cb.cardPlays = 2; _cb.cpq = [{ id: 'steady' }]; o.pending = fz(); _cb.cpq = []; o.then = [fz(), fz()]; o.holds = holds(); R.talk = null; return o; })()`);
        ok(!r.none, 'no battle'); same(JSON.stringify(r.afterShow), '[false,true,true]', 'after a card\'s show: one frame through, then still'); same(JSON.stringify(r.afterMontage), '[false,true]', 'after a montage'); same(r.pending, true, 'with a show still to come: still (its frame comes after it)'); same(JSON.stringify(r.then), '[false,true]', 'once it has been'); same(r.holds, true, 'the line waits all the while');
    });
    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
