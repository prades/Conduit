// THE HOLD'EM TABLE (docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-24: a Texas Hold'em table in The Casino, "Where you can see the table, you can see the
// creature, the players at the table", personality bots tight/loose/bluffer with tells). js/holdem.js, its station in js/facilitygrow.js.
//   THE HANDS   the evaluator: every category, the wheel, kickers, best five of seven, split pots
//   THE GAME    blinds, betting rounds, fold/check/call/raise/all-in, side pots, no chip created or destroyed, buy-in/cash-out shard accounting, leaving mid-hand
//   THE BOTS    personalities act like themselves (tight folds trash to a big raise, the bluffer bluffs, the station calls), tells fire more on the bluff for
//               the bluffer, and no bot peeks: its decision is the same whatever the player's hole cards are
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT } = require('./domstub.js');
const { failLoud } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

const ctx = { console, shardCount: 0, STATION_KINDS: {},
    ELEMENTS: [{ id: 'fire', color: '#ff3300' }, { id: 'ice', color: '#99ddff' }, { id: 'electric', color: '#ffee33' }, { id: 'flux', color: '#9933ff' }] };
vm.createContext(ctx);
vm.runInContext(rd('js/holdem.js'), ctx, { filename: 'js/holdem.js' });
const run = e => vm.runInContext(e, ctx);
const C = (r, s) => ({ r, s: s || 'fire' });
ctx.C = C;
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
ctx.rnd = seeded(12345);
// a rigged deck: popOrder is the order cards leave the deck (seat 0's two, seat 1's two, …, flop, turn, river)
function rigged(popOrder) {
    ctx.__pop = popOrder;
    return run(`(function(){ const used = new Set(__pop.map(c => c.r + c.s)), rest = [];
        for (const s of HE.suits) for (let r = 2; r <= 14; r++) if (!used.has(r + s)) rest.push({ r, s });
        return rest.concat(__pop.slice().reverse()); })()`);
}
function freshTable(shards) {
    run('_he = heNewTable()'); ctx.shardCount = shards;
    return run('heBuyIn()');
}
function playOut(playerPolicy) {
    let guard = 0;
    while (!run('_he.hand.over') && guard++ < 300) {
        const t = run('_he.hand.turn'); if (t < 0) break;
        if (t === 0) { const L = run('heLegal(0)'); const a = playerPolicy(L); run(`heAct(0, ${JSON.stringify(a[0])}, ${a[1] || 0})`); }
        else run('heBotAct(' + t + ', rnd)');
    }
    ok(run('_he.hand.over'), 'the hand never ended');
}

group('THE HANDS (the evaluator)');
check('every category, in order, straight flush down to high card', () => {
    const hands = [
        [C(14), C(13), C(12), C(11), C(10)],                       // straight flush
        [C(9), C(9, 'ice'), C(9, 'electric'), C(9, 'flux'), C(2)],
        [C(9), C(9, 'ice'), C(9, 'electric'), C(4), C(4, 'ice')],
        [C(2), C(5), C(8), C(11), C(13)],                          // flush (all fire)
        [C(5), C(6, 'ice'), C(7, 'electric'), C(8, 'flux'), C(9)],
        [C(9), C(9, 'ice'), C(9, 'electric'), C(4), C(2, 'ice')],
        [C(9), C(9, 'ice'), C(4), C(4, 'electric'), C(2, 'flux')],
        [C(9), C(9, 'ice'), C(13), C(7, 'electric'), C(2, 'flux')],
        [C(14), C(13, 'ice'), C(9, 'electric'), C(7, 'flux'), C(2)],
    ];
    ctx.__hands = hands;
    const cats = run('__hands.map(h => heEval(h).score[0])');
    same(cats.join(), '8,7,6,5,4,3,2,1,0', 'the categories');
    const names = run('__hands.map(h => heEval(h).name)');
    same(names[0], 'A STRAIGHT FLUSH', 'the top name'); same(names[8], 'HIGH CARD', 'the bottom name');
});
check('the wheel is a five-high straight: it beats a pair, loses to a six-high straight, and is a straight flush suited', () => {
    ctx.__a = [C(14, 'ice'), C(2, 'electric'), C(3, 'flux'), C(4, 'fire'), C(5, 'ice')];
    ctx.__b = [C(6, 'ice'), C(2, 'electric'), C(3, 'flux'), C(4, 'fire'), C(5, 'ice')];
    ctx.__c = [C(14), C(2), C(3), C(4), C(5)];
    same(run('heEval(__a).score.join()'), '4,5', 'the wheel');
    ok(run('heCmpScore(heEval(__b).score, heEval(__a).score)') > 0, 'six-high beats the wheel');
    same(run('heEval(__c).score.join()'), '8,5', 'the suited wheel');
});
check('kickers decide: pair of aces with a king beats pair of aces with a queen; two pair and full house compare in order', () => {
    ctx.__a = [C(14), C(14, 'ice'), C(13, 'electric'), C(7, 'flux'), C(2)];
    ctx.__b = [C(14, 'electric'), C(14, 'flux'), C(12), C(11, 'ice'), C(9, 'electric')];
    ok(run('heCmpScore(heEval(__a).score, heEval(__b).score)') > 0, 'the king kicker wins');
    ctx.__a = [C(13), C(13, 'ice'), C(4, 'electric'), C(4, 'flux'), C(2)];
    ctx.__b = [C(12), C(12, 'ice'), C(11, 'electric'), C(11, 'flux'), C(14)];
    ok(run('heCmpScore(heEval(__a).score, heEval(__b).score)') > 0, 'kings-up beats queens-up');
    ctx.__a = [C(9), C(9, 'ice'), C(9, 'electric'), C(2), C(2, 'ice')];
    ctx.__b = [C(8), C(8, 'ice'), C(8, 'electric'), C(14), C(14, 'ice')];
    ok(run('heCmpScore(heEval(__a).score, heEval(__b).score)') > 0, 'nines full beats eights full of aces');
});
check('best five of seven: the board plays, and a hole card improves it', () => {
    ctx.__board = [C(14), C(13), C(12), C(11), C(10)];   // a royal board
    ctx.__a = [C(2, 'ice'), C(3, 'flux')];
    same(run('heEval(__a.concat(__board)).name'), 'A STRAIGHT FLUSH', 'the board plays');
    ctx.__board = [C(9), C(9, 'ice'), C(9, 'electric'), C(4, 'flux'), C(2, 'ice')];
    ctx.__a = [C(4), C(3, 'flux')]; ctx.__b = [C(14, 'flux'), C(13, 'ice')];
    ok(run('heCmpScore(heEval(__a.concat(__board)).score, heEval(__b.concat(__board)).score)') > 0, 'the full house beats trip nines with an ace');
});

group('THE GAME (blinds, rounds, pots)');
check('the deck is 52: A,K,Q,J,10..2 in fire/ice/electric/flux', () => {
    const d = run('heDeck(rnd)');
    same(d.length, 52, 'the size');
    same(new Set(d.map(c => c.r + c.s)).size, 52, 'all different');
    same([...new Set(d.map(c => c.s))].sort().join(), 'electric,fire,flux,ice', 'the suits');
});
check('buy-in takes shards, cash-out returns the stack, a short purse buys in short, too little is refused', () => {
    let r = freshTable(700);
    ok(r.ok && r.amount === 500, 'the buy-in'); same(ctx.shardCount, 200, 'the purse after');
    same(run('_he.seats[0].stack'), 500, 'the stack');
    run('_he.seats[0].stack = 640');
    r = run('heCashOut()'); ok(r.ok && r.amount === 640, 'the cash-out'); same(ctx.shardCount, 840, 'the purse after cash-out');
    r = freshTable(120); ok(r.ok && r.amount === 120, 'a short buy-in'); same(ctx.shardCount, 0, 'the purse emptied');
    r = freshTable(5); ok(!r.ok, 'under the big blind refused'); same(ctx.shardCount, 5, 'nothing taken');
});
check('a hand: blinds posted, the button moves, hole cards dealt, action starts after the big blind', () => {
    freshTable(1000);
    ok(run('heStartHand(rnd)').ok, 'the deal');
    same(run('_he.button'), 0, 'the button on you first');
    same(run('_he.seats[1].bet'), 5, 'small blind'); same(run('_he.seats[2].bet'), 10, 'big blind');
    same(run('_he.hand.turn'), 3, 'seat 3 first to act');
    ok(run('_he.seats.every(s => s.hole.length === 2)'), 'two cards each');
    same(run('hePot()'), 15, 'the blinds in the pot');
    playOut(L => L.canCheck ? ['check'] : ['fold']);
    ok(run('heStartHand(rnd)').ok, 'the next hand');
    same(run('_he.button'), 1, 'the button moved');
    playOut(L => L.canCheck ? ['check'] : ['fold']);
});
check('illegal actions are refused: no check facing a bet, no acting out of turn, a raise is at least the minimum', () => {
    freshTable(1000);
    // rig: you are first to act facing the big blind (button seat 3 would need rotation; instead fold round to you)
    run('heStartHand(rnd)');
    run('heAct(3, "fold"); heAct(4, "fold"); heAct(5, "fold")');
    same(run('_he.hand.turn'), 0, 'your turn');
    ok(!run('heAct(0, "check")').ok, 'no free check');
    ok(!run('heAct(1, "call")').ok, 'not their turn');
    ok(run('heAct(0, "raise", 12)').ok, 'a small raise is lifted to the minimum');
    same(run('_he.seats[0].bet'), 20, 'raised to twice the big blind');
    playOut(L => L.canCheck ? ['check'] : ['call']);
});
check('everyone folds to the big blind: they win the blinds, chips conserved', () => {
    freshTable(1000);
    run('heStartHand(rnd)');
    const before = run('heChips()');
    run('heAct(3, "fold"); heAct(4, "fold"); heAct(5, "fold"); heAct(0, "fold"); heAct(1, "fold")');
    ok(run('_he.hand.over'), 'the hand is over');
    same(run('_he.seats[2].stack'), 505, 'seat 2 keeps the small blind');
    same(run('heChips()'), before, 'no chip made or lost');
});
check('a split pot: identical straights split it, odd chip to the first seat after the button', () => {
    freshTable(1000);
    // you and LEDGER both make the same straight; everyone else folds after calling a little
    const pop = [C(10, 'fire'), C(9, 'ice'), C(10, 'ice'), C(9, 'flux'),
        C(2, 'electric'), C(3, 'electric'), C(4, 'flux'), C(6, 'ice'), C(7, 'electric'), C(8, 'flux'),
        C(2, 'ice'), C(4, 'electric'), C(11, 'fire'), C(12, 'ice'), C(13, 'electric'), C(5, 'flux'), C(3, 'ice')];
    ctx.__deck = rigged(pop);
    run('heStartHand(null, __deck)');
    run('heAct(3, "call"); heAct(4, "fold"); heAct(5, "fold"); heAct(0, "call"); heAct(1, "call"); heAct(2, "check")');
    // flop J Q K: the straight is made for both; check it down, ORB-9 folds to a bet
    let guard = 0;
    while (!run('_he.hand.over') && guard++ < 60) {
        const t = run('_he.hand.turn'); if (t < 0) break;
        if (t === 3) run('heAct(3, "fold")');
        else { const L = run('heLegal(' + t + ')'); run('heAct(' + t + ', ' + JSON.stringify(L.canCheck ? 'check' : 'call') + ')'); }
    }
    ok(run('_he.hand.showdown'), 'it reached showdown');
    const w = run('_he.hand.winners');
    same(w.length, 2, 'two winners');
    same(Math.abs(w[0].amount - w[1].amount) <= 1, true, 'split evenly (odd chip aside)');
    same(run('heChips()'), 3000, 'chips conserved');
});
check('side pots: a short all-in can only win the main pot; the rest goes to the best of the others; chips conserved', () => {
    freshTable(1000);
    run('_he.seats[0].stack = 100');   // you, short
    // you: aces full; LEDGER: kings full; FIZZ: queens full. Board A K Q … everyone gets it in.
    const pop = [C(14, 'fire'), C(14, 'ice'), C(13, 'fire'), C(13, 'ice'), C(12, 'fire'), C(12, 'ice'),
        C(2, 'electric'), C(3, 'electric'), C(4, 'flux'), C(6, 'flux'), C(7, 'electric'), C(8, 'flux'),
        C(14, 'electric'), C(13, 'electric'), C(12, 'electric'), C(5, 'flux'), C(3, 'ice')];
    ctx.__deck = rigged(pop);
    run('heStartHand(null, __deck)');
    const before = run('heChips()');
    run('heAct(3, "fold"); heAct(4, "fold"); heAct(5, "fold")');
    run('heAct(0, "raise", 100)');            // you all-in for 100
    run('heAct(1, "raise", 400)');            // LEDGER over the top
    run('heAct(2, "call")');                  // FIZZ calls 400
    let guard = 0;
    while (!run('_he.hand.over') && guard++ < 60) {
        const t = run('_he.hand.turn'); if (t < 0) break;
        const L = run('heLegal(' + t + ')'); run('heAct(' + t + ', ' + JSON.stringify(L.canCheck ? 'check' : 'call') + ')');
    }
    ok(run('_he.hand.over'), 'the hand ended');
    same(run('_he.seats[0].stack'), 300, 'you win the main pot only (3 × 100)');
    same(run('_he.seats[1].stack'), 500 - 400 + 600, 'LEDGER wins the side pot (2 × 300)');
    same(run('_he.seats[2].stack'), 100, 'FIZZ loses their 400');
    same(run('heChips()'), before, 'chips conserved');
});
check('an uncalled bet comes back: raise, everyone folds, the excess is returned', () => {
    freshTable(1000);
    run('heStartHand(rnd)');
    run('heAct(3, "fold"); heAct(4, "fold"); heAct(5, "fold"); heAct(0, "raise", 200); heAct(1, "fold"); heAct(2, "fold")');
    ok(run('_he.hand.over'), 'over');
    same(run('_he.seats[0].stack'), 515, 'you keep the blinds, the rest came back');
    same(run('heChips()'), 3000, 'chips conserved');
});
check('leaving mid-hand folds and cashes out the rest of the stack; nothing is lost to the closing', () => {
    freshTable(1000);   // purse 500 left, stack 500
    run('heStartHand(rnd)');
    run('heAct(3, "call"); heAct(4, "call"); heAct(5, "call")');
    run('heAct(0, "raise", 50)');   // 50 committed
    const r = run('heCashOut()');
    ok(r.ok && r.amount === 450, 'the uncommitted stack comes back: ' + JSON.stringify(r));
    same(ctx.shardCount, 950, 'the purse holds all but the committed 50');
    playOut(L => ['check']);   // the bots finish the hand without you (your seat is folded; playOut only drives bots)
});
check('sixty bot hands conserve chips and always end', () => {
    freshTable(100000);
    ctx.rnd = seeded(777);
    for (let hand = 0; hand < 60; hand++) {
        if (run('_he.seats[0].stack') < 10) run('heBuyIn()');
        ok(run('heStartHand(rnd)').ok, 'hand ' + hand + ' dealt');
        const before = run('heChips()');
        playOut(L => L.canCheck ? ['check'] : (L.toCall <= 20 ? ['call'] : ['fold']));
        same(run('heChips()'), before, 'hand ' + hand + ' conserved chips');
        same(run('_he.hand.pot'), 0, 'hand ' + hand + ' pot paid out');
    }
});

group('THE BOTS (personalities and tells)');
function botFacing(seat, hole, raiseTo) {
    freshTable(1000);
    const pop = [];
    for (let i = 0; i < 6; i++) { if (i === seat) pop.push(hole[0], hole[1]); else if (i === 0) pop.push(C(14, 'flux'), C(13, 'flux')); else pop.push(C(2 + i, 'electric'), C(3 + i, 'flux')); }
    pop.push(C(5, 'ice'), C(6, 'ice'), C(7, 'ice'), C(8, 'ice'), C(9, 'ice'));
    ctx.__deck = rigged(pop);
    run('heStartHand(null, __deck)');
    // fold round until the seat before the bot, who raises big; simpler: fold to the bot after a raise from seat 3
    let guard = 0;
    while (run('_he.hand.turn') !== seat && guard++ < 12) {
        const t = run('_he.hand.turn');
        if (t === 3 && seat !== 3) run('heAct(3, "raise", ' + raiseTo + ')');
        else run('heAct(' + t + ', "fold")');
    }
    same(run('_he.hand.turn'), seat, 'the bot is to act');
}
check('the TIGHT robot folds trash to a big raise; the CALLING STATION calls with the same trash far more often', () => {
    let tightFolds = 0, stationCalls = 0; const N = 14;
    for (let k = 0; k < N; k++) {
        ctx.rnd = seeded(1000 + k);
        botFacing(1, [C(7, 'ice'), C(2, 'flux')], 120);
        if (run('heBotDecide(1, rnd)').action === 'fold') tightFolds++;
        ctx.rnd = seeded(1000 + k);
        botFacing(4, [C(11, 'ice'), C(7, 'ice')], 30);
        if (run('heBotDecide(4, rnd)').action === 'call') stationCalls++;
    }
    ok(tightFolds >= N - 2, 'tight folded ' + tightFolds + '/' + N);
    ok(stationCalls >= N / 2, 'the station called ' + stationCalls + '/' + N);
});
check('the BLUFFER sometimes bluff-raises weak hands; the TIGHT robot almost never does', () => {
    let bluffs = 0, tightBluffs = 0; const N = 40;
    for (let k = 0; k < N; k++) {
        // checked to them on the flop with nothing: seat the bot postflop by playing a rigged hand to the flop
        for (const [seat, hole] of [[3, [C(7, 'ice'), C(2, 'flux')]], [1, [C(7, 'ice'), C(2, 'flux')]]]) {
            freshTable(1000);
            const pop = [];
            for (let i = 0; i < 6; i++) { if (i === seat) pop.push(hole[0], hole[1]); else pop.push(C(10 + (i % 3), i % 2 ? 'electric' : 'flux'), C(4 + i, 'electric')); }
            pop.push(C(14, 'fire'), C(13, 'ice'), C(9, 'flux'), C(5, 'flux'), C(3, 'ice'));
            // keep the rigged cards unique
            const seen = new Set(); let okDeck = true;
            for (const c of pop) { const key = c.r + c.s; if (seen.has(key)) okDeck = false; seen.add(key); }
            if (!okDeck) continue;
            ctx.__deck = rigged(pop);
            run('heStartHand(null, __deck)');
            let guard = 0;
            while (run('_he.hand.street') === 0 && guard++ < 20) {
                const t = run('_he.hand.turn'); if (t < 0) break;
                const L = run('heLegal(' + t + ')');
                run('heAct(' + t + ', ' + JSON.stringify(L.canCheck ? 'check' : 'call') + ')');
            }
            guard = 0;
            while (run('_he.hand.turn') !== seat && guard++ < 8) {
                const t = run('_he.hand.turn'); if (t < 0) break;
                run('heAct(' + t + ', "check")');
            }
            if (run('_he.hand.turn') !== seat) continue;
            ctx.rnd = seeded(5000 + k * 17 + seat);
            const d = run('heBotDecide(' + seat + ', rnd)');
            if (d.action === 'raise' && d.bluff) { if (seat === 3) bluffs++; else tightBluffs++; }
        }
    }
    ok(bluffs >= 3, 'the bluffer bluffed ' + bluffs + ' times in ' + N);
    ok(tightBluffs <= 1, 'the tight bot bluffed ' + tightBluffs + ' times');
});
check('no bot peeks: the same seed gives the same decision whatever your hole cards are', () => {
    const decisions = [];
    for (const mine of [[C(14, 'flux'), C(14, 'electric')], [C(7, 'flux'), C(2, 'electric')]]) {
        freshTable(1000);
        const pop = [mine[0], mine[1], C(11, 'fire'), C(10, 'fire'), C(9, 'ice'), C(8, 'ice'),
            C(13, 'electric'), C(12, 'electric'), C(6, 'flux'), C(5, 'flux'), C(4, 'ice'), C(3, 'ice'),
            C(14, 'fire'), C(9, 'electric'), C(2, 'flux'), C(7, 'ice'), C(5, 'electric')];
        ctx.__deck = rigged(pop);
        run('heStartHand(null, __deck)');
        run('heAct(3, "raise", 60); heAct(4, "fold"); heAct(5, "fold"); heAct(0, "fold")');
        same(run('_he.hand.turn'), 1, 'LEDGER to act');
        ctx.rnd = seeded(31337);
        const d = run('heBotDecide(1, rnd)');
        decisions.push(d.action + ':' + (d.amount || 0) + ':' + d.tell);
    }
    same(decisions[0], decisions[1], 'the decision did not depend on your cards');
});
check("the BLUFFER's tell fires mostly when bluffing, the TIGHT robot's mostly when strong (the rates in the table)", () => {
    const W = run('HE_WAYS');
    ok(W.BLUFFER.tellBluff > W.BLUFFER.tellValue + 0.3, 'the bluffer tells on bluffs');
    ok(W.TIGHT.tellValue > W.TIGHT.tellBluff + 0.3, 'the tight robot tells on strength');
    same(run('_he = heNewTable(), _he.seats.slice(1).map(s => s.pers).join()'), 'TIGHT,LOOSE,BLUFFER,CALLING STATION,AGGRESSIVE', 'the five ways');
});
check('WHO SITS AT IT: five of the game\'s own robots, random, never one twice, one of each way of playing, Carriers among them; a broke one leaves and another sits', () => {
    const ids = [...rd('js/circuit.js').matchAll(/\{ id: "(\w+)", style: "/g)].map(m => m[1]);
    same(run('HE_BOTS').filter(b => !b.clinic && !ids.includes(b.id)).map(b => b.id).join(), '', 'every one a robot of the Circuit\'s, HIT or STAND');
    const seen = new Set(); let carriers = 0;
    for (let n = 0; n < 60; n++) { const T = run('heNewTable(rnd)').seats.slice(1); same(new Set(T.map(s => s.name)).size, 5, 'five different'); same(new Set(T.map(s => s.pers)).size, 5, 'one of each way'); for (const s of T) { seen.add(s.name); if (/CARRIER/.test(s.name)) carriers++; } }
    same(seen.size, run('HE_BOTS.length'), 'all of them turn up'); ok(carriers > 20, 'Carriers join');
    run('_he = heNewTable(rnd); heBuyIn(100)'); ctx.shardCount = 500; run('heBuyIn()'); const was = run('_he.seats[1].name'); run('_he.seats[1].stack = 0; heStartHand(rnd)');
    ok(run('_he.seats[1].name') !== was, 'the broke one left'); ok(new RegExp(was + ' is broke').test(run('_he.log.join()')), 'and it is said'); same(new Set(run('_he.seats').map(s => s.name)).size, 6, 'still all different');
});
check('THE BAR: the better the hand, the smaller the target; it runs end to end and back; a tap in the target hits, out of it misses', () => {
    ok(run('heBarWidth(0.3)') > run('heBarWidth(0.6)') && run('heBarWidth(0.6)') > run('heBarWidth(0.95)'), 'narrower for a better hand');
    freshTable(1000); const width = (a, b) => { ctx.__deck = rigged([a, b]); run('_he.hand = null; heStartHand(null, __deck)'); const B = run('heBarMake(rnd, 0)'); return B.to - B.from; };
    const aces = width(C(14), C(14, 'ice')), rags = width(C(7), C(2, 'ice')); ok(aces < rags - 2, 'aces ' + aces + ' characters against seven-two ' + rags);
    const N = run('HE_BAR.n'), S = run('HE_BAR.sweep'); for (let i = 0; i < 60; i++) { const B = run('heBarMake(rnd, 0)'); ok(B.from >= 4 && B.to <= N - 1, 'the target is on the bar, off its start'); }
    const stop = t => { ctx.__b = { at: 0, from: 16, to: 24, cell: 0, hit: null }; return run('heBarStop(__b, ' + S * t + ')'); };
    same(run('heBarCell({ at: 0 }, ' + S * 0.999 + ')'), N - 1, 'at the far end'); same(run('heBarCell({ at: 0 }, ' + S * 1.5 + ')'), N / 2, 'and back');
    same([0.39, 0.41, 0.59, 0.61, 1.45, 1.7].map(stop).join(), 'false,true,true,false,true,false', 'on the green, off it');
});
check('THE BAR: on a miss the raise goes in, and ONE robot that would have folded and can still beat you calls; on a hit, or if it cannot beat you, it folds', () => {
    // seat 1 holds kings, you hold a pair of queens on a board with no help; the others are out. River, so who beats whom is certain
    const play = (hit, bot1, bot2) => { freshTable(1000); const pop = [C(12), C(12, 'ice'), bot1[0], bot1[1], bot2[0], bot2[1], C(3), C(4, 'ice'), C(3, 'ice'), C(4), C(3, 'flux'), C(5, 'ice'), C(9), C(8, 'ice'), C(2, 'electric'), C(6, 'flux'), C(11, 'electric')];
        ctx.__deck = rigged(pop); run('heStartHand(null, __deck)'); run('heAct(3, "fold"); heAct(4, "fold"); heAct(5, "fold"); heAct(0, "call"); heAct(1, "call"); heAct(2, "check")');
        for (let st = 1; st < 3; st++) run('while (_he.hand.street === ' + st + ') heAct(_he.hand.turn, "check")'); run('while (_he.hand.turn !== 0) heAct(_he.hand.turn, "check")'); same(run('_he.hand.street'), 3, 'the river');
        const keep = run('heBotDecide'); run('heBotDecide = () => ({ action: "fold", bluff: false, tell: false, equity: 0 })'); run('heBarRaise(300, ' + hit + '); heBotAct(1, rnd); if (!_he.hand.over && _he.hand.turn === 2) heBotAct(2, rnd)'); ctx.__k = keep; run('heBotDecide = __k');
        ok(run('_he.hand.over'), 'the hand ended'); return run('_he.seats.map(s => s.folded ? "f" : "in").join()'); };
    const K = [C(13), C(13, 'ice')], A = [C(14), C(14, 'ice')], low = [C(7), C(4, 'flux')];
    same(play(false, K, A), 'in,in,f,f,f,f', 'one stays, only one'); same(run('_he.hand.winners[0].seat'), 1, 'and it beats you');
    same(play(true, K, A), 'in,f,f,f,f,f', 'a hit: both fold'); same(play(false, low, low), 'in,f,f,f,f,f', 'a worse hand folds all the same'); same(play(false, low, A), 'in,f,in,f,f,f', 'the one that beats you is the one that stays');
    const src = rd('js/holdem.js'); same((src.match(/heBarRaise\(/g) || []).length, 2, 'a raise of yours goes in through the bar alone'); ok(!/_hePlayerAct\("raise"/.test(src) && /k < HE_BAR\.full\) return;/.test(src), 'and only with the knob all the way across');
});
check('the station is registered and the table is placed in The Casino', () => {
    same(run('STATION_KINDS.holdem.name'), "THE HOLD'EM TABLE", 'its name');
    same(run('STATION_KINDS.holdem.verb'), "PLAY HOLD'EM", 'its verb');
    const grow = rd('js/facilitygrow.js');
    ok(/sd_casino_holdem/.test(grow) && /kind: "holdem"/.test(grow), 'placed by facilitygrow');
    ok(/kind: "holdem_table"/.test(grow) && !/sd_casino_holdem[^\n]*roulette_table/.test(grow), 'its own table model on the map, not the roulette table');
    ok(/holdem_table\.4x3/.test(rd('design/props/models/casino.js')), 'the oval poker-table model exists');
    const atlas = JSON.parse(rd('design/props/out/casino.json'));
    ok(!!atlas.cells['holdem_table.4x3'] && !atlas.cells['holdem_table.4x3'].edge, 'baked into the casino sheet, not clipped');
    const src = rd('js/holdem.js');
    ok(!/kind: "shadow"/.test(src), 'the grey shadow balls are gone');
    // THE LITERAL ZOOM (the owner, 2026-12-24): the actual game's engine/graphics, its map camera into the map table, play there — no separate scene/renderer
    ok(!/WebGLRenderer|new THREE\.Scene|requestAnimationFrame\(loop\)|camWide|camNear|he-stage/.test(src), 'holdem.js makes no renderer, scene or stage of its own');
    ok(/function heCam\(\)/.test(src) && /function heViewState\(\)/.test(src), 'it gives the view its camera and what stands at the table');
    const gv = rd('view3d/gameview.js'), gm = rd('view3d/gamemap.js');
    ok(/GM\.battleCam \|\| GM\.holdemCam/.test(gv) && /function holdemTick/.test(gv), 'the view eases its own camera to the table and draws the robots/cards in its scene');
    ok(/get holdemCam/.test(gm) && /get holdem\(\)/.test(gm), 'through the view bridge, as a card battle\'s camera is');
    ok(/js\/holdem\.js/.test(rd('game.html')), 'loaded by game.html');
});

check("the camera: on the map as usual, eased into the table, back out on leaving (heCam, cardBattleCam's shape)", () => {
    run('_heCam = { k: 0, from: 0, target: 0, at: 0, freeze: null, table: null, orig: null, closing: false }');
    same(run('heCam()'), null, 'no table, no camera');
    run("_heCam.table = { x: -236.5, y: 260 }; _heCamTo(1, 0)");
    same(run('heCam()'), null, 'at the map end of the zoom, the map camera as usual');
    run('_heCamTo(1, 0.58)');
    const mid = run('heCam()');
    ok(mid && Math.abs(mid.k - 0.58) < 1e-9 && Math.abs(mid.x - (-236.5 + run('HE_CAM.aimX'))) < 1e-9 && mid.zoom > 1 && mid.zoom < 1.6 && mid.dir === Math.PI / 4 && mid.side === true, 'mid-zoom: into the table from its south-east side, the map\'s own oblique as blackjack\'s camera (due south read square/mock, the owner 2026-12-24)');
    run('_heCamTo(1, 1)');
    same(run('heCam().k'), 1, 'landed on the table');
    const st = run('heViewState()');
    ok(st && st.x === -236.5 && st.seatsAt.length === 6 && st.seats.length === 6, 'the view is told the seats at that table');
    run('_heCam.closing = true; _heCamTo(0, 0)');
    same(run('heCam()'), null, 'leaving: back to the map camera');
    same(run('_heCam.table'), null, 'and the table let go once the zoom out lands');
});

console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
process.exit(failures ? 1 : 0);
