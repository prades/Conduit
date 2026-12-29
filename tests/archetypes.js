// ARCHETYPES: A CARD AND ITS ACTION (the owner, 2026-12-28: "there's archetypes within the cards like attacking, blocking, moving, and harvesting maybe, and you get instinct from using cards and
// performing the action"; "Card plus the matching action"; "Replace the element match"; "Yes: only gaining new energy"; "I tag by what each does, shown on the card").
// js/cardbattle.js ARCHETYPES, js/circuitcards.js (the robots'), js/cardface.js (the mark), docs/INSTINCT-BATTLES.md §9.50.
// Run: node tests/archetypes.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

async function boot() {
    const sb = makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip');
    const context = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__you = function () { for (let i = 0; i < 9000 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing); i++) _simStep(false); };
        globalThis.__tot = function (I) { I = I || _cb.inst; return (I.level - INSTINCT.start) * INSTINCT.perLevel + I.ticks; };
        globalThis.__fresh = function () { if (cardBattleActive()) cardBattleReset(); for (const f of followers) { f.health = f.maxHealth; f.dead = false; } let on = false; for (let k = 0; k < 4 && !on; k++) { on = circuitChallenge('carrier_fire', true); __you(); on = on && cardBattleActive(); if (!on) for (let i = 0; i < 400; i++) _simStep(false); } for (const u of _cbSquad().concat(_cb.foes)) { u.health = u.maxHealth = 1e6; } _cb.inst.level = INSTINCT.start; _cb.inst.ticks = 0; _cb.inst.arc = _instArcFresh(_cbEnergyAll(_cb)); return _cbSquad().filter(u => u.isFollower); };
        globalThis.__arc = function () { return cardBattleInstinct().arc; };`);
    return { run, J };
}

(async () => {
    const G = await boot(), J = G.J;

    group('EVERY CARD\'S ARCHETYPES');
    check('the nine: ATTACK, BLOCK, MOVE, HARVEST, HEAL, STATUS, CONTROL, SUPPLY, SABOTAGE; every tactic card is of one, of two or of none; a card on an attack is ATTACK and nothing more, a card on a block BLOCK and nothing more ("side effects don\'t count"); two orders and RESONANCE none ("Leave both out"); every card of the table is a card of the game; the count of each', () => {
        const r = J(`(function(){ const ids = Object.keys(CARD_CHANCE), o = { bad: [], n: {}, two: [] }; for (const id of ids) { const C = CARD_CHANCE[id], L = cardArchetypes(id); for (const k of L) if (INSTINCT_ARC.kinds.indexOf(k) < 0) o.bad.push(id + ' ' + k); if (L.length > 2 || new Set(L).size !== L.length) o.bad.push(id + ' ' + L.join());
                if (C.attack && !C.team && L.join() !== 'attack') o.bad.push(id + ' on an attack: ' + L.join()); if (C.guard && L.join() !== 'block') o.bad.push(id + ' on a block: ' + L.join()); if ((C.res || C.twice || C.ap) && L.length) o.bad.push(id + ' should be none'); if (L.length > 1) o.two.push(id); if (!L.length) o.n.none = (o.n.none || 0) + 1; for (const k of L) o.n[k] = (o.n[k] || 0) + 1; }
            o.table = Object.keys(CARD_ARCS).filter(id => !CARD_CHANCE[id]).join(); o.kinds = INSTINCT_ARC.kinds.join(); o.some = ['heavy_blow', 'inferno_lash', 'seep', 'hazmat', 'perfect_block', 'cover', 'swap', 'kindle', 'restore', 'rally', 'noxious_cloud', 'undertow', 'void_pull', 'bad_batch', 'rain_check', 'quick_step', 'res_ember_forge'].map(id => id + '=' + (cardArchetypes(id).join('+') || 'none')).join(' '); return o; })()`);
        same(r.kinds, 'attack,block,move,harvest,heal,status,control,supply,sabotage', 'the nine'); same(r.bad.join(), '', 'cards sorted against their kind'); same(r.table, '', 'the table\'s cards');
        same(r.some, 'heavy_blow=attack inferno_lash=attack seep=attack hazmat=block perfect_block=block cover=block swap=move+supply kindle=harvest+supply restore=heal+harvest rally=heal noxious_cloud=status undertow=control void_pull=control+status bad_batch=sabotage rain_check=supply quick_step=none res_ember_forge=none', 'seventeen of them');
        same(['attack', 'block', 'move', 'harvest', 'heal', 'status', 'control', 'supply', 'sabotage', 'none'].map(k => k + ' ' + r.n[k]).join(', '), 'attack 72, block 23, move 6, harvest 8, heal 10, status 12, control 4, supply 14, sabotage 3, none 23', 'how many of each'); same(r.two.length, 13, 'cards of two');
    });
    check('the marks are on the card\'s face: each archetype\'s word in a plate, two for a card of two, on every maker\'s card; a card of none has none', () => {
        const r = J(`(function(){ const ids = Object.keys(CARD_CHANCE).filter(id => tacticFaceModel(id)), bad = []; for (const id of ids) { const L = cardArchetypes(id), h = cardFaceHTML(tacticFaceModel(id)), got = []; h.replace(/<span class="fc-arc" data-arc="([a-z]+)"[^>]*>.*?<\\/svg>([A-Z]+)<\\/span>/g, (m, k, w) => { got.push(k + ':' + w); return m; }); if (got.join() !== L.map(k => k + ':' + INSTINCT_ARC.label[k]).join()) bad.push(id + ' ' + got.join()); } return { n: ids.length, bad: bad.join() }; })()`);
        ok(r.n > 150, 'cards with a face: ' + r.n); same(r.bad, '', 'cards whose marks are not their archetypes\''); ok(/\.fc-card \.fc-arcs \{[^}]*position: absolute/.test(rd('game.html')), 'the marks\' style');
    });

    group('AN ORDER\'S ARCHETYPES: ATTACK, BLOCK, MOVE');
    const A = J(`(function(){ const o = {}; let sq = __fresh(); const f = sq[0], g = sq[1];
        /* an attack with no card; then a card with no attack; then both */ instinctAction(f, 'basic', null); o.noCard = __tot() + ' ' + __arc(); instinctAction(g, 'chance', 'heavy_blow'); o.noAct = __tot() + ' ' + __arc(); instinctAction(g, 'basic', null); o.both = __tot() + ' ' + __arc();
        /* once a round, the whole squad */ instinctAction(g, 'chance', 'fester'); instinctAction(g, 'move', null); instinctAction(f, 'chance', 'fester'); o.once = __tot() + ' ' + __arc();
        /* the wrong action */ sq = __fresh(); instinctAction(sq[0], 'chance', 'heavy_blow'); instinctAction(sq[0], 'block', null); instinctAction(sq[0], 'walk', null); o.wrong = __tot() + ' ' + __arc();
        /* the card of another follower */ sq = __fresh(); instinctAction(sq[0], 'chance', 'heavy_blow'); instinctAction(sq[1], 'basic', null); o.notIts = __tot() + ' ' + __arc();
        /* a card that is the action itself */ sq = __fresh(); instinctAction(sq[0], 'chance', 'perfect_block'); o.guard = __tot() + ' ' + __arc(); instinctAction(sq[1], 'chance', 'cover'); o.cover = __tot(); instinctAction(sq[0], 'chance', 'smoke_step'); o.smoke = __tot() + ' ' + __arc();
        sq = __fresh(); instinctAction(sq[0], 'chance', 'tremor_step'); o.stride = __tot(); instinctAction(sq[0], 'walk', null); o.strideWalk = __tot() + ' ' + __arc();
        /* a card of no archetype */ sq = __fresh(); instinctAction(sq[0], 'chance', 'quick_step'); instinctAction(sq[0], 'basic', null); o.none = __tot() + ' ' + __arc();
        /* taken back; with another follower's pair still there it stays */ sq = __fresh(); instinctAction(sq[0], 'chance', 'perfect_block'); o.t1 = __tot(); instinctUnaction(sq[0], 'chance', 'perfect_block'); o.t2 = __tot() + ' ' + __arc(); instinctAction(sq[0], 'chance', 'perfect_block'); instinctAction(sq[1], 'chance', 'hunker'); instinctUnaction(sq[0], 'chance', 'perfect_block'); o.t3 = __tot() + ' ' + __arc();
        /* the count starts over as your next round begins */ sq = __fresh(); instinctAction(sq[0], 'chance', 'heavy_blow'); instinctRoundArc(); o.round = __arc() + '|'; instinctAction(sq[0], 'basic', null); o.late = __tot();
        return o; })()`);
    check('an attack with no card earns nothing; an ATTACK card with no attack nothing; the card and its follower\'s attack in the same round: 1', () => { same(A.noCard, '0 0:attack=0/1', 'no card'); same(A.noAct, '0 0:attack=0/1 1:attack=1/0', 'no attack yet'); same(A.both, '1 0:attack=0/1 1:attack=1/1 paid:attack', 'both: 1'); });
    check('once a round for the whole squad (the owner: "Each archetype once a round, squad-wide"): a second ATTACK card, a second attack, and another follower\'s card and attack earn no more', () => { same(A.once, '1 0:attack=1/1 1:attack=2/2 paid:attack', 'still 1'); });
    check('the action must be the card\'s, and its own follower\'s ("Same follower, as you chose"): an ATTACK card with a BLOCK and a MOVE earns nothing; another\'s attack does not pay for it', () => { same(A.wrong, '0 0:attack=1/0,block=0/1,move=0/1', 'the wrong actions'); same(A.notIts, '0 0:attack=1/0 1:attack=0/1', 'another\'s attack'); });
    check('a card that is the action itself pays as it is played: a card on a BLOCK; COVER, once more nothing (BLOCK is paid); SMOKE STEP, its MOVE; TREMOR STEP, which readies a MOVE, waits for the MOVE', () => { same(A.guard, '1 0:block=1/1 paid:block', 'PERFECT BLOCK'); same(A.cover, 1, 'COVER: BLOCK is paid already'); same(A.smoke, '2 0:block=1/1,move=1/1 1:block=1/1 paid:block,move', 'SMOKE STEP'); same(A.stride, 0, 'TREMOR STEP alone'); same(A.strideWalk, '1 0:move=1/1 cards:status=1 paid:move', 'with its MOVE'); });
    check('a card of no archetype earns nothing with any action; a card taken back takes its 1 back, unless another follower\'s card and action still hold it; the count starts over as your round begins', () => { same(A.none, '0 0:attack=0/1', 'QUICK STEP and an attack'); same(A.t1, 1, 'played'); same(A.t2, '0 ', 'taken back'); same(A.t3, '1 1:block=1/1 paid:block', 'another\'s holds it'); same(A.round, '|', 'anew'); same(A.late, 0, 'last round\'s card'); });

    group('A RESULT\'S ARCHETYPES: HEAL, STATUS, CONTROL, SUPPLY, SABOTAGE ("The result happening")');
    const Rz = J(`(function(){ const o = {}; let sq = __fresh(); let e = _cb.foes.filter(_cbFoeOk)[0]; const ctx = () => { _cb.instCtx = {}; };
        /* HEAL: the card alone; one of yours really healed; a heal at full health is none */ sq[0].health = sq[0].maxHealth; instinctAction(sq[0], 'chance', 'mend'); healUnit(sq[0], 50, sq[0]); o.healFull = __tot() + ' ' + __arc(); sq[1].health = sq[1].maxHealth - 100; healUnit(sq[1], 50, sq[0]); o.heal = __tot() + ' ' + __arc(); healUnit(sq[1], 20, sq[0]); o.healOnce = __tot();
        /* a harmful status off one of yours is HEAL's too */ sq = __fresh(); instinctAction(sq[0], 'chance', 'cleanse'); sq[1].burning = 60; _cbTcWash(sq[1]); o.wash = __tot();
        /* a heal with no HEAL card */ sq = __fresh(); sq[1].health = sq[1].maxHealth - 100; healUnit(sq[1], 50, sq[0]); o.healNoCard = __tot() + ' ' + __arc();
        /* STATUS: a STATUS card and an enemy newly burning: the match, and no plain tick with it */ sq = __fresh(); e = _cb.foes.filter(_cbFoeOk)[0]; e.burning = 0; ctx(); instinctAction(sq[0], 'chance', 'noxious_cloud'); o.st0 = __tot(); applyBurn(e, 1, 60); o.st1 = __tot() + ' ' + __arc();
        /* CONTROL: UNDERTOW and an enemy moved */ sq = __fresh(); e = _cb.foes.filter(_cbFoeOk)[0]; ctx(); instinctAction(sq[0], 'chance', 'undertow'); instinctStatus(e, 'knockback'); o.ctl = __tot() + ' ' + __arc();
        /* SUPPLY and SABOTAGE: the hooks on the deck's own moves */ sq = __fresh(); ctx(); instinctAction(sq[0], 'chance', 'rain_check'); o.sup0 = __tot(); instinctResult(_cb, 'supply'); o.sup = __tot() + ' ' + __arc(); instinctAction(sq[0], 'chance', 'bad_batch'); instinctResult(_cb, 'sabotage'); o.sab = __tot();
        /* a card of two archetypes can pay for both */ sq = __fresh(); e = _cb.foes.filter(_cbFoeOk)[0]; e.blinded = 0; ctx(); instinctAction(sq[0], 'chance', 'void_pull'); instinctStatus(e, 'knockback'); o.two1 = __tot(); _cbTcStatus(e, 'blind', 1, sq[0]); o.two2 = __tot() + ' ' + __arc();
        _cb.instCtx = null; return o; })()`);
    check('HEAL: a HEAL card and one of yours really regaining health: 1, once a round; a heal at full health is no result; a harmful status off one of yours counts; a heal with no HEAL card earns nothing', () => { same(Rz.healFull, '0 cards:heal=1', 'at full health'); same(Rz.heal, '1 cards:heal=1 res:heal=1 paid:heal', 'healed'); same(Rz.healOnce, 1, 'once'); same(Rz.wash, 1, 'a status cleared'); same(Rz.healNoCard, '0 res:heal=1', 'no card'); });
    check('STATUS and CONTROL: the card alone nothing; an enemy newly given a status, or moved: 1, and no plain tick on top of it', () => { same(Rz.st0, 0, 'NOXIOUS CLOUD alone'); same(Rz.st1, '1 cards:status=1 res:status=1 paid:status', 'a burn lands'); same(Rz.ctl, '1 cards:control=1 res:control=1 paid:control', 'UNDERTOW and a pull'); });
    check('SUPPLY and SABOTAGE: the card and a card of yours moved, a card of theirs dumped or burned; the game\'s own draw, recycle, ice, trade, dump and burn report them', () => {
        same(Rz.sup0, 0, 'RAIN CHECK alone'); same(Rz.sup, '1 cards:supply=1 res:supply=1 paid:supply', 'a card drawn'); same(Rz.sab, 2, 'BAD BATCH and a card dumped');
        const B = rd('js/cardburn.js'); for (const [w, re] of [['draw', /instinctResult\(H, "supply"\);\s+\/\* \(ARCHETYPES: a card drawn/], ['recycle', /cards recycled are SUPPLY's result/], ['ice', /a card put ON ICE\) \*\//], ['trade', /ARCHETYPES: a TRADE/], ['own dump', /its own deck's cards moved/], ['dump', /instinctResult\(_instOther\(H\), "sabotage"\);\s+\/\* \(ARCHETYPES: SABOTAGE/], ['burn', /burned by the other side is that side's SABOTAGE/]]) ok(re.test(B), 'the hook: ' + w);
    });
    check('a card of two archetypes can pay for both (the owner: "Yes, and it can pay for both"): VOID PULL, CONTROL as the enemy is pulled, STATUS as it is blinded', () => { same(Rz.two1, 1, 'the pull'); same(Rz.two2, '2 cards:control=1,status=1 res:control=1,status=1 paid:control,status', 'and the blind'); });

    group('ONE TICK AN ATTACK OR A CARD (the owner: "Im scared fire ramps up too fast"; "Every attack and every card: 1 in total")');
    const P = J(`(function(){ const o = {}; let sq = __fresh(); const E = _cb.foes.filter(_cbFoeOk); const t = () => __tot();
        /* one blow, a burn, a slow, a stun and a push: 1 (the robots' check below has a burn on all three of yours in one blow) */ for (const e of E) e.burning = e.slowed = e.stunned = 0; _cb.instCtx = {}; let t0 = t(); applyBurn(E[0], 1, 60); applySlow(E[0], 60, 0.6); applyStun(E[0], 30); instinctStatus(E[0], 'knockback'); o.spread = t() - t0; o.n = E.length;
        /* the next blow: its own 1 */ for (const e of E) e.burning = 0; _cb.instCtx = {}; t0 = t(); applyBurn(E[0], 1, 60); o.next = t() - t0;
        /* an attack that earned by its ATTACK card: its status and its push add nothing */ sq = __fresh(); const e = _cb.foes.filter(_cbFoeOk)[0]; e.burning = 0; _cb.instCtx = {}; instinctAction(sq[0], 'chance', 'inferno_lash'); instinctAction(sq[0], 'basic', null); const t1 = t(); applyBurn(e, 1, 60); instinctStatus(e, 'knockback'); o.card = t1 + ' ' + t();
        /* ATTACK paid already this round: a later attack's burn is that attack's 1 */ e.burning = 0; _cb.instCtx = {}; instinctAction(sq[1], 'chance', 'fester'); instinctAction(sq[1], 'basic', null); const t2 = t(); applyBurn(e, 1, 60); o.later = t() - t2;
        /* a block that holds and a walk nearer: as they were (INSTINCT_BLOCK, instinctWalkEnd untouched) */ o.block = INSTINCT_BLOCK.tick + ':' + INSTINCT_BLOCK.spine; _cb.instCtx = null; return o; })()`);
    check('one blow that burns, slows, stuns and pushes earns 1 (it was 1 for each); the next blow its own 1', () => { same(P.spread, 1, 'one blow, four of them'); same(P.next, 1, 'the next blow'); });
    check('an attack that earned by its ATTACK card earns no more for its status or its push; with ATTACK paid already this round, a later attack\'s status is that attack\'s 1; blocks as they were', () => { same(P.card, '1 1', 'INFERNO LASH: 1 in total'); same(P.later, 1, 'a later attack: its burn'); same(P.block, '1:1', 'a block that holds: 1, Spine-legged 1 more'); });

    group('TEAM CARDS AND HARVEST');
    const T = J(`(function(){ const o = {}; let sq = __fresh();
        _cb.tc.hand.push('hold_the_line', 'huddle'); _cbTcSpend('hold_the_line'); o.team0 = __tot() + ' ' + __arc(); instinctAction(sq[1], 'block', null); o.team1 = __tot() + ' ' + __arc(); _cbTcSpend('huddle'); instinctAction(sq[0], 'block', null); o.team2 = __tot();
        sq = __fresh(); instinctAction(sq[0], 'walk', null); _cb.tc.hand.push('overclock'); _cbTcSpend('overclock'); o.teamLate = __tot() + ' ' + __arc();
        sq = __fresh(); instinctAction(sq[0], 'chance', 'spare_change'); o.hv0 = __tot() + ' ' + __arc(); _cbStoreOf(_cb).push('core'); instinctRoundArc(); o.hv1 = __tot(); o.hvLog = (_cb.log || []).some(L => /HARVEST .* MORE ENERGY/.test(L.text || L));
        sq = __fresh(); instinctAction(sq[0], 'chance', 'spare_change'); instinctRoundArc(); o.hvSame = __tot();
        sq = __fresh(); _cbStoreOf(_cb).push('core'); instinctRoundArc(); o.hvNoCard = __tot();
        sq = __fresh(); _cb.tc.hand.push('power_share'); _cbTcSpend('power_share'); _cbStoreOf(_cb).push('core'); instinctRoundArc(); o.hvTeam = __tot();
        sq = __fresh(); instinctAction(sq[0], 'chance', 'spare_change'); instinctAction(sq[1], 'chance', 'pay_dirt'); _cbStoreOf(_cb).push('core', 'core'); instinctRoundArc(); o.hvOnce = __tot();
        return o; })()`);
    check('a TEAM card (you play it) pays when a follower of yours does its action that round, whichever comes first; once a round', () => { same(T.team0, '0 team:block=1', 'HOLD THE LINE alone'); same(T.team1, '1 1:block=0/1 team:block=1 paid:block', 'a follower blocks: 1'); same(T.team2, 1, 'HUDDLE and another block: no more'); same(T.teamLate, '1 0:move=0/1 team:move=1 paid:move', 'a MOVE first, OVERCLOCK after'); });
    check('HARVEST (the owner: "Yes: only gaining new energy"): a HARVEST card played and more energy held as the round ends than as it began: 1, settled as the next round begins, and the log says so; the card with no more energy nothing; more energy with no card nothing; a TEAM card of HARVEST counts; once a round', () => {
        same(T.hv0, '0 cards:harvest=1', 'SPARE CHANGE played: nothing yet'); same(T.hv1, 1, 'more energy at the round\'s end'); same(T.hvLog, true, 'the log'); same(T.hvSame, 0, 'no more energy'); same(T.hvNoCard, 0, 'no card'); same(T.hvTeam, 1, 'POWER SHARE'); same(T.hvOnce, 1, 'two cards: once');
    });

    group('IN A BATTLE, AND THE ROBOTS');
    const B = J(`(function(){ const o = {}; let sq = __fresh(); const f = sq[0]; CARD_BATTLE.chances.primary = 0;
        _cb.tc.hand.push('hold_the_line'); _cbTcSpend('hold_the_line'); o.blockOrder = cardBattlePlay(f, 'block'); cardBattleEndTurn(); for (let i = 0; i < 4000 && _cb.playing; i++) _simStep(false); o.blockPaid = __tot() >= 1;
        /* a real turn: BASIC ATTACK ordered on an enemy beside it, an ATTACK card put on that attack, END TURN: the 1 comes as the attack is made */ { sq = __fresh(); const f2 = sq[0], e2 = _cb.foes.filter(_cbFoeOk)[0], fq = _cbSq(e2), tk = {}; _cb.slots.forEach(v => { tk[cardHexKey(v.x, v.y)] = 1; }); const h = cardHexNb(fq[0], fq[1]).find(c => !tk[cardHexKey(c[0], c[1])]); _cb.slots.set(f2, { x: h[0], y: h[1] }); f2.x = f2.targetX = h[0]; f2.y = f2.targetY = h[1];
            _cb.en.on.set(f2, ['fire', 'fire', 'fire', 'fire']); _cb.tc.hand.push('fester'); o.order = cardBattlePlay(f2, 'basic', null, e2); o.placed = _cbTcPlace(f2, 'fester', e2, 'basic'); o.plan = __tot() + ' ' + __arc(); e2._cbBlock = false; cardBattleEndTurn(); for (let i = 0; i < 6000 && _cb.playing; i++) _simStep(false); o.played = __tot() >= 1; }
        /* a robot's forms */ sq = __fresh(); const R = _cb.rob, a = _cb.foes.filter(_cbFoeOk)[0], b = _cb.foes.filter(_cbFoeOk)[1] || a, mine = _cbSquad().filter(u => u.isFollower); const rz = () => { R.inst.level = INSTINCT.start; R.inst.ticks = 0; R.inst.arc = null; _cb.instCtx = {}; };
        rz(); _ccInstEl(a, a.element); _ccInstEl(a, a.element); o.robPair = __tot(R.inst); _ccInstCard(a, 'raw_power'); o.robBoth = __tot(R.inst) + ' ' + _instArcSay(R.inst); circuitBlockedTake(a, ['raw_power']); o.robBlocked = __tot(R.inst);
        rz(); _ccInstCard(b, 'perfect_block'); o.robGuard = __tot(R.inst); _ccInstCard(null, 'hold_the_line'); circuitInstAct(b, 'block'); o.robOnce = __tot(R.inst);
        rz(); R.inst.arc = _instArcFresh(_cbEnergyAll(R)); _ccInstCard(a, 'spare_change'); _cbStoreOf(R).push('core'); _ccArcRound(R); o.robHarvest = __tot(R.inst);
        /* its STATUS card and a burn on one of yours; a burn on three of yours in one blow with no card */ rz(); for (const u of mine) u.burning = 0; _ccInstCard(a, 'noxious_cloud'); applyBurn(mine[0], 1, 60); o.robStatus = __tot(R.inst); rz(); for (const u of mine) u.burning = 0; for (const u of mine) applyBurn(u, 1, 60); o.robSpread = __tot(R.inst) + ' of ' + mine.length;
        /* its HEAL card and a form of its healed */ rz(); _ccInstCard(a, 'mend'); a.health = a.maxHealth - 100; healUnit(a, 50, a); o.robHeal = __tot(R.inst); _cb.instCtx = null;
        return o; })()`);
    check('in a battle: a BLOCK order played out with HOLD THE LINE earns its 1; BASIC ATTACK ordered with an ATTACK card on it: nothing while you plan, the 1 as the attack is made', () => { same(B.blockOrder, true, 'the order'); same(B.blockPaid, true, 'paid as it played'); same(B.order, true, 'the attack\'s order'); ok(!!B.placed, 'the card on it'); same(B.plan, '0 0:attack=1/0', 'while you plan'); same(B.played, true, 'as the attack is made'); });
    check('the robots by the same rule: two attacks of a form with no card nothing; a card and its attack 1; a blocked attack takes it back; a card on its block 1, a TEAM card and a block no more (once a round); its HARVEST; its STATUS card and a burn on one of yours 1; a burn on all of yours in one blow 1; its HEAL card and a form healed 1', () => {
        same(B.robPair, 0, 'two attacks, no card'); ok(/^1 e\d+:attack=1\/2 paid:attack$/.test(B.robBoth), 'a card and its attack: ' + B.robBoth); same(B.robBlocked, 0, 'blocked: taken back'); same(B.robGuard, 1, 'a card on its block'); same(B.robOnce, 1, 'once a round'); same(B.robHarvest, 1, 'its HARVEST'); same(B.robStatus, 1, 'its STATUS'); ok(/^1 of [23]$/.test(B.robSpread), 'one blow: ' + B.robSpread); same(B.robHeal, 1, 'its HEAL');
    });
    check('the pop-out says the rule: an ATTACK card, a BLOCK card, a HEAL card, a card of two, a card of none, a follower\'s own BASIC ATTACK', () => {
        const r = J(`[cardInfo({ k: 'tactic', id: 'fester' }).inst, cardInfo({ k: 'tactic', id: 'hunker' }).inst, cardInfo({ k: 'tactic', id: 'rally' }).inst, cardInfo({ k: 'tactic', id: 'void_pull' }).inst, cardInfo({ k: 'tactic', id: 'quick_step' }).inst, cardInfo({ k: 'attack', kind: 'basic', f: followers[0] }).inst]`);
        ok(/^ATTACK card: \+1 with the attack it is on/.test(r[0]), r[0]); ok(/^BLOCK card: \+1 as it is played/.test(r[1]), r[1]); ok(/^HEAL card: \+1 when one of yours regains health/.test(r[2]), r[2]); ok(/CONTROL card: \+1 when an enemy is pushed or pulled.*STATUS card: \+1 when an enemy gets a new status/.test(r[3]), r[3]); ok(/^No archetype/.test(r[4]), r[4]); ok(/\+1 with an ATTACK card on this follower this round/.test(r[5]), r[5]);
    });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
