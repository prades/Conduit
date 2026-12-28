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

    group('EVERY CARD\'S ARCHETYPE');
    check('every tactic card is of ATTACK, BLOCK, MOVE or HARVEST, or of none; a card on an attack is ATTACK, a card on a block BLOCK; two orders, RESONANCE and DIRECT cards none; the count of each (a change here is a card that came, or one sorted anew)', () => {
        const r = J(`(function(){ const ids = Object.keys(CARD_CHANCE), o = { bad: [], n: {} }; for (const id of ids) { const C = CARD_CHANCE[id], k = cardArchetype(id); if (k && INSTINCT_ARC.kinds.indexOf(k) < 0) o.bad.push(id + ' ' + k); if (C.attack && !C.team && k !== 'attack') o.bad.push(id + ' on an attack'); if (C.guard && k !== 'block') o.bad.push(id + ' on a block'); if ((C.res || C.direct || C.twice || C.ap) && k) o.bad.push(id + ' should be none'); o.n[k || 'none'] = (o.n[k || 'none'] || 0) + 1; }
            o.some = ['heavy_blow', 'perfect_block', 'cover', 'swap', 'kindle', 'power_share', 'hold_the_line', 'overclock', 'landslide', 'focus', 'rally', 'quick_step', 'cold_storage'].map(id => id + '=' + cardArchetype(id)).join(' '); return o; })()`);
        same(r.bad.join(), '', 'cards sorted against their kind'); same(r.some, 'heavy_blow=attack perfect_block=block cover=block swap=move kindle=harvest power_share=harvest hold_the_line=block overclock=move landslide=attack focus=attack rally=null quick_step=null cold_storage=null', 'thirteen of them');
        same(['attack', 'block', 'move', 'harvest', 'none'].map(k => k + ' ' + r.n[k]).join(', '), 'attack 73, block 23, move 6, harvest 8, none 52', 'how many of each');
    });
    check('its mark is on the card\'s face: the archetype\'s word in a plate, on every maker\'s card; a card of none has no mark', () => {
        const r = J(`(function(){ const ids = Object.keys(CARD_CHANCE).filter(id => tacticFaceModel(id)), bad = []; for (const id of ids) { const k = cardArchetype(id), h = cardFaceHTML(tacticFaceModel(id)), m = /<span class="fc-arc" data-arc="([a-z]+)"[^>]*>.*?<\\/svg>([A-Z]+)<\\/span>/.exec(h); if (k ? !m || m[1] !== k || m[2] !== INSTINCT_ARC.label[k] : !!m) bad.push(id); } return { n: ids.length, bad: bad.join(), css: 0 }; })()`);
        ok(r.n > 150, 'cards with a face: ' + r.n); same(r.bad, '', 'cards whose mark is not their archetype\'s'); ok(/\.fc-card \.fc-arc \{[^}]*position: absolute/.test(rd('game.html')), 'the mark\'s style');
    });

    group('A CARD AND ITS ACTION');
    const A = J(`(function(){ const o = {}; let sq = __fresh(); const f = sq[0], g = sq[1], e = _cb.foes.filter(_cbFoeOk)[0];
        /* an attack with no card; then a card with no attack; then both */ instinctAction(f, 'basic', null); o.noCard = __tot() + ' ' + __arc(); instinctAction(g, 'chance', 'heavy_blow'); o.noAct = __tot() + ' ' + __arc(); instinctAction(g, 'basic', null); o.both = __tot() + ' ' + __arc();
        /* once a follower an archetype a round */ instinctAction(g, 'chance', 'fester'); instinctAction(g, 'move', null); o.once = __tot() + ' ' + __arc();
        /* another follower's own */ instinctAction(f, 'chance', 'fester'); o.other = __tot() + ' ' + __arc();
        /* the wrong action */ sq = __fresh(); instinctAction(sq[0], 'chance', 'heavy_blow'); instinctAction(sq[0], 'block', null); instinctAction(sq[0], 'walk', null); o.wrong = __tot() + ' ' + __arc();
        /* the card of another follower */ sq = __fresh(); instinctAction(sq[0], 'chance', 'heavy_blow'); instinctAction(sq[1], 'basic', null); o.notIts = __tot() + ' ' + __arc();
        /* BLOCK: a card on a block is the block itself; a card that guards by itself; MOVE: a card that moves it; one that readies a MOVE waits for it */
        sq = __fresh(); instinctAction(sq[0], 'chance', 'perfect_block'); o.guard = __tot() + ' ' + __arc(); instinctAction(sq[1], 'chance', 'cover'); o.cover = __tot(); instinctAction(sq[0], 'chance', 'swap'); o.swap = __tot() + ' ' + __arc();
        sq = __fresh(); instinctAction(sq[0], 'chance', 'tremor_step'); o.stride = __tot(); instinctAction(sq[0], 'walk', null); o.strideWalk = __tot() + ' ' + __arc();
        /* a card of no archetype */ sq = __fresh(); instinctAction(sq[0], 'chance', 'rally'); instinctAction(sq[0], 'basic', null); o.none = __tot() + ' ' + __arc();
        /* taken back */ sq = __fresh(); instinctAction(sq[0], 'chance', 'perfect_block'); o.t1 = __tot(); instinctUnaction(sq[0], 'chance', 'perfect_block'); o.t2 = __tot() + ' ' + __arc();
        /* the count starts over as your next round begins */ sq = __fresh(); instinctAction(sq[0], 'chance', 'heavy_blow'); instinctRoundArc(); o.round = __arc() + '|'; instinctAction(sq[0], 'basic', null); o.late = __tot();
        return o; })()`);
    check('an attack with no card earns nothing; an ATTACK card with no attack nothing; the card and its follower\'s attack in the same round: 1', () => { same(A.noCard, '0 0:attack=0/1', 'no card'); same(A.noAct, '0 0:attack=0/1 1:attack=1/0', 'no attack yet'); same(A.both, '1 0:attack=0/1 1:attack=1/1*', 'both: 1'); });
    check('once a follower, an archetype, a round: a second ATTACK card and a second attack of its earn no more; another follower\'s card and attack its own 1', () => { same(A.once, '1 0:attack=0/1 1:attack=2/2*', 'the same follower again'); same(A.other, '2 0:attack=1/1* 1:attack=2/2*', 'another follower'); });
    check('the action must be the card\'s: an ATTACK card with a BLOCK and a MOVE earns nothing; and its own follower\'s: another\'s attack does not pay for it', () => { same(A.wrong, '0 0:attack=1/0,block=0/1,move=0/1', 'the wrong actions'); same(A.notIts, '0 0:attack=1/0 1:attack=0/1', 'another\'s attack'); });
    check('a card that is the action itself pays as it is played: a card on a BLOCK, COVER, SWAP; TREMOR STEP, which readies a MOVE, waits for the MOVE', () => { same(A.guard, '1 0:block=1/1*', 'PERFECT BLOCK'); same(A.cover, 2, 'COVER'); same(A.swap, '3 0:block=1/1*,move=1/1* 1:block=1/1*', 'SWAP, its MOVE; the same follower\'s BLOCK was its own 1'); same(A.stride, 0, 'TREMOR STEP alone'); same(A.strideWalk, '1 0:move=1/1*', 'with its MOVE'); });
    check('a card of no archetype earns nothing with any action; a card taken back takes its 1 back; the count starts over as your round begins (a card of last round does not pay for this round\'s attack)', () => { same(A.none, '0 0:attack=0/1', 'RALLY and an attack'); same(A.t1, 1, 'played'); same(A.t2, '0 ', 'taken back'); same(A.round, '|', 'anew'); same(A.late, 0, 'last round\'s card'); });

    group('TEAM CARDS AND HARVEST');
    const T = J(`(function(){ const o = {}; let sq = __fresh();
        /* a TEAM card waits for a follower's action; once an archetype a round */ _cb.tc.hand.push('hold_the_line', 'huddle'); _cbTcSpend('hold_the_line'); o.team0 = __tot() + ' ' + __arc(); instinctAction(sq[1], 'block', null); o.team1 = __tot() + ' ' + __arc(); _cbTcSpend('huddle'); instinctAction(sq[0], 'block', null); o.team2 = __tot();
        /* the action first, the TEAM card after */ sq = __fresh(); instinctAction(sq[0], 'walk', null); _cb.tc.hand.push('overclock'); _cbTcSpend('overclock'); o.teamLate = __tot() + ' ' + __arc();
        /* HARVEST: a HARVEST card and more energy at the round's end than at its start */ sq = __fresh(); const E0 = _cbEnergyAll(_cb); instinctAction(sq[0], 'chance', 'kindle'); o.hv0 = __tot() + ' ' + __arc(); _cbStoreOf(_cb).push('core'); instinctRoundArc(); o.hv1 = __tot(); o.hvLog = (_cb.log || []).some(L => /HARVEST .* MORE ENERGY/.test(L.text || L));
        sq = __fresh(); instinctAction(sq[0], 'chance', 'kindle'); instinctRoundArc(); o.hvSame = __tot();   /* the card, no more energy */
        sq = __fresh(); _cbStoreOf(_cb).push('core'); instinctRoundArc(); o.hvNoCard = __tot();   /* more energy, no card */
        sq = __fresh(); _cb.tc.hand.push('power_share'); _cbTcSpend('power_share'); _cbStoreOf(_cb).push('core'); instinctRoundArc(); o.hvTeam = __tot();   /* a TEAM card of HARVEST */
        sq = __fresh(); instinctAction(sq[0], 'chance', 'kindle'); instinctAction(sq[1], 'chance', 'spare_change'); _cbStoreOf(_cb).push('core', 'core'); instinctRoundArc(); o.hvOnce = __tot();   /* once a round */
        o.all = [_cbEnergyAll(_cb) >= 0, typeof E0].join(); return o; })()`);
    check('a TEAM card (you play it) pays when a follower of yours does its action that round, whichever comes first; once an archetype a round', () => { same(T.team0, '0 team:block=1/0', 'HOLD THE LINE alone'); same(T.team1, '1 1:block=0/1 team:block=1/0*', 'a follower blocks: 1'); same(T.team2, 1, 'HUDDLE and another block: no more'); same(T.teamLate, '1 0:move=0/1 team:move=1/0*', 'a MOVE first, OVERCLOCK after'); });
    check('HARVEST (the owner: "Yes: only gaining new energy"): a HARVEST card played and more energy held as the round ends than as it began: 1, settled as the next round begins, and the log says so; the card with no more energy nothing; more energy with no card nothing; a TEAM card of HARVEST counts; once a round', () => {
        same(T.hv0, '0 hv=1', 'KINDLE played: nothing yet'); same(T.hv1, 1, 'more energy at the round\'s end'); same(T.hvLog, true, 'the log'); same(T.hvSame, 0, 'no more energy'); same(T.hvNoCard, 0, 'no card'); same(T.hvTeam, 1, 'POWER SHARE'); same(T.hvOnce, 1, 'two cards: once');
    });

    group('IN A BATTLE, AND THE ROBOTS');
    const B = J(`(function(){ const o = {}; let sq = __fresh(); const f = sq[0], e = _cb.foes.filter(_cbFoeOk)[0]; CARD_BATTLE.chances.primary = 0;
        /* a BLOCK order played out, with a BLOCK card that is not the block itself: none exists, so the order with a TEAM card */ _cb.tc.hand.push('hold_the_line'); _cbTcSpend('hold_the_line'); o.blockOrder = cardBattlePlay(f, 'block'); cardBattleEndTurn(); for (let i = 0; i < 4000 && _cb.playing; i++) _simStep(false); o.blockPaid = __tot() >= 1;
        /* a real turn: BASIC ATTACK ordered on an enemy beside it, an ATTACK card put on that attack, END TURN: the 1 comes as the attack is made */ { sq = __fresh(); const f2 = sq[0], e2 = _cb.foes.filter(_cbFoeOk)[0], fq = _cbSq(e2), tk = {}; _cb.slots.forEach(v => { tk[cardHexKey(v.x, v.y)] = 1; }); const h = cardHexNb(fq[0], fq[1]).find(c => !tk[cardHexKey(c[0], c[1])]); _cb.slots.set(f2, { x: h[0], y: h[1] }); f2.x = f2.targetX = h[0]; f2.y = f2.targetY = h[1];
            _cb.en.on.set(f2, ['fire', 'fire', 'fire', 'fire']); _cb.tc.hand.push('fester'); o.order = cardBattlePlay(f2, 'basic', null, e2); o.placed = _cbTcPlace(f2, 'fester', e2, 'basic'); o.plan = __tot() + ' ' + __arc(); e2._cbBlock = false; cardBattleEndTurn(); for (let i = 0; i < 6000 && _cb.playing; i++) _simStep(false); o.played = __tot() >= 1; }
        /* a robot's form: a card and its attack; its block; a blocked attack takes it back */ const R = _cb.rob, a = _cb.foes.filter(_cbFoeOk)[0], b = _cb.foes.filter(_cbFoeOk)[1] || a; R.inst.level = INSTINCT.start; R.inst.ticks = 0; R.inst.arc = null;
        _ccInstEl(a, a.element); _ccInstEl(a, a.element); o.robPair = __tot(R.inst); _ccInstCard(a, 'raw_power'); o.robBoth = __tot(R.inst) + ' ' + _instArcSay(R.inst); circuitBlockedTake(a, ['raw_power']); o.robBlocked = __tot(R.inst);
        R.inst.arc = null; R.inst.ticks = 0; _ccInstCard(b, 'perfect_block'); o.robGuard = __tot(R.inst); _ccInstCard(null, 'hold_the_line'); circuitInstAct(b, 'block'); o.robTeam = __tot(R.inst);
        R.inst.arc = null; R.inst.ticks = 0; R.inst.arc = _instArcFresh(_cbEnergyAll(R)); _ccInstCard(a, 'kindle'); _cbStoreOf(R).push('core'); _ccArcRound(R); o.robHarvest = __tot(R.inst);
        return o; })()`);
    check('in a battle: a BLOCK order played out with HOLD THE LINE earns its 1', () => { same(B.blockOrder, true, 'the order'); same(B.blockPaid, true, 'paid as it played'); });
    check('a real turn: BASIC ATTACK ordered, an ATTACK card put on it: nothing while you plan, the 1 as the attack is made', () => { same(B.order, true, 'the order'); ok(!!B.placed, 'the card on it'); same(B.plan, '0 0:attack=1/0', 'while you plan: the card, its attack to come'); same(B.played, true, 'as the attack is made'); });
    check('the robots by the same rule: two attacks of a form with no card nothing (the element match is gone for them too); a card and its attack 1; a blocked attack takes it back; a card on its block 1; its TEAM card with a form\'s block 1; its HARVEST', () => {
        same(B.robPair, 0, 'two attacks, no card'); ok(/^1 e\d+:attack=1\/2\*$/.test(B.robBoth), 'a card and its attack: ' + B.robBoth); same(B.robBlocked, 0, 'blocked: taken back'); same(B.robGuard, 1, 'a card on its block'); same(B.robTeam, 2, 'its TEAM card'); same(B.robHarvest, 1, 'its HARVEST');
    });
    check('the pop-out says the rule: an ATTACK card, a BLOCK card, a card of none, a follower\'s own BASIC ATTACK', () => {
        const r = J(`[cardInfo({ k: 'tactic', id: 'fester' }).inst, cardInfo({ k: 'tactic', id: 'hunker' }).inst, cardInfo({ k: 'tactic', id: 'rally' }).inst, cardInfo({ k: 'attack', kind: 'basic', f: followers[0] }).inst]`);
        ok(/^ATTACK card: \+1 with the attack it is on/.test(r[0]), r[0]); ok(/^BLOCK card: \+1 as it is played/.test(r[1]), r[1]); ok(/^No archetype/.test(r[2]), r[2]); ok(/\+1 with an ATTACK card on this follower this round/.test(r[3]), r[3]);
    });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
