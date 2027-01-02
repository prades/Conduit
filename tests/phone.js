// THE PHONE LAYOUT (js/phone.js, docs/PHONE.md). The owner, 2027-01-02: "Start the phone layout"; "you don't have to travel around the map. It just shows you the opponents you have unlocked
// and lets you play against them"; "modular so you click it and it pops up and hide the other stuff and also remove those HP bars at the very top"; "We're not changing the layout for the
// pads or the computer".
// Held here, STAGE 1 (the home screen): only with ?phone, and nothing of it without; the opponents open in the hallway's line then downstairs, two at the start and one more for each robot
// first beaten; a tap on an unlocked one starts its own card battle from anywhere, a locked one's does nothing; the home screen is up when no battle is on and down while one is; the old
// phone layout's pieces are hidden on the phone.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
async function game(q) {
    const context = vm.createContext(makeBrowserSandbox({}, q));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 390; canvas.height = 844; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; for (let i = 0; i < 40; i++) _simStep(false);
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__till = (n, f) => { for (let i = 0; i < n; i++) { if (f()) return true; _simStep(false); } return f(); };`);
    return { run, J };
}

(async () => {
    const P = await game('?phone&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'), N = await game('?hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip');

    group('THE SWITCH');
    check('only with ?phone: the address rule says so, never for the website\'s background, and without it nothing of the phone runs (the iPad\'s and the computer\'s game untouched)', () => {
        const cfg = rd('js/config.js'), i = cfg.indexOf('function enginePlan('), j = cfg.indexOf('const ENGINE_PLAN'), plan = new Function(cfg.slice(i, j) + '; return enginePlan;')();
        same([plan('https:', '').phone, plan('https:', '?phone').phone, plan('file:', '?phone&engine=3d').phone, plan('https:', '?attract&phone').phone, plan('https:', '?phonebook').phone, plan('https:', '?x=1&phone').phone], [false, true, true, false, false, true], 'the rule');
        same(N.J('[phoneOn(), phoneHomeUp(), phoneFight("carrier_fire"), phoneOpen("cards"), _ph.timer === null, _ph.el === null]'), [false, false, false, false, true, true], 'without the word'); N.run('phoneSync()'); same(N.run('_ph.el === null'), true, 'no screen made');
        same(P.J('[phoneOn(), _ph.timer !== null]'), [true, true], 'with it');
    });
    check('its file is loaded with the game and in its boot check; a real phone is still turned away (the gate is as it was)', () => {
        const g = rd('game.html'); ok(/<script src="js\/phone\.js\?v=/.test(g) && /"js\/phone\.js": "PHONE"/.test(g), 'in game.html, and in its boot check');
        ok(/if \(phone && !\/\[\?&\]\(attract\|anydevice\)\\b\/\.test\(q\)\) \{ window\.__phoneGate = true;/.test(g), 'the gate');
    });
    check('the old phone layout\'s pieces are hidden on the phone: the health bars at the very top (the owner), its NEW GAME chip, round menu, tool strip and the map\'s squad bar', () => {
        ok(/body\.phone #topHud, body\.phone #facilityNewChip, body\.phone #radialRoot, body\.phone #mixTool, body\.phone #squadBar \{ display: none !important; \}/.test(rd('game.html')), 'the rule');
    });

    group('WHO IS UNLOCKED');
    check('the order is the hallway\'s line of Carriers, then downstairs; two are open in a new game', () => {
        const o = P.J('phoneOrder()'); same(o.slice(0, 6), P.J('CIRCUIT.hall.line'), 'the hallway\'s line first'); same(o.slice(6), P.J('PHONE.after'), 'then downstairs'); ok(o.indexOf('snare') < 0, 'SNARE is not on it yet');
        same(P.J('[phoneUnlocked(), phoneLocked()]'), [o.slice(0, 2), o.length - 2], 'a new game');
    });
    check('each robot first beaten opens one more, in order; beaten twice opens no more; all beaten, all open', () => {
        const o = P.J('phoneOrder()');
        same(P.J(`(function(){ const was = JSON.stringify(_ci.rec.beaten), out = []; _ci.rec.beaten.carrier_fire = 1; out.push(phoneUnlocked().length); _ci.rec.beaten.carrier_fire = 1; out.push(phoneUnlocked().length); _ci.rec.beaten.carrier_ice = 1; out.push(phoneUnlocked()); for (const id of phoneOrder()) _ci.rec.beaten[id] = 1; out.push(phoneUnlocked().length, phoneLocked()); _ci.rec.beaten = JSON.parse(was); for (const r of _ci.robots) r.beaten = !!_ci.rec.beaten[r.id]; return out; })()`), [3, 3, o.slice(0, 4), o.length, 0], 'opened');
    });

    group('THE HOME SCREEN AND A BATTLE');
    check('up when nothing of a battle is on; it lists the unlocked opponents, how many are locked, and the four things to open', () => {
        P.run('phoneSync()'); same(P.J('[phoneHomeUp(), phoneBusy(), _ph.up]'), [true, false, true], 'up');
        const h = P.run('phoneHomeHTML()'); for (const id of P.J('phoneUnlocked()')) ok(h.indexOf('data-id="' + id + '"') > 0, 'no plate for ' + id); ok(h.indexOf('data-id="carrier_core"') < 0, 'a locked one is shown');
        ok(/WIN TO UNLOCK MORE \u00b7 9 LOCKED/.test(h), 'the locked line: ' + h.slice(-400)); for (const k of ['deck', 'cards', 'shop', 'roster']) ok(h.indexOf('data-open="' + k + '"') > 0, 'no button for ' + k);
    });
    check('a locked opponent\'s tap does nothing; an unlocked one\'s starts its own battle from wherever you are, and the home screen is down while it is on', () => {
        same(P.J('[phoneFight("brak"), phoneFight("nobody"), !!_ci.active]'), [false, false, false], 'locked, unknown');
        const r = P.J(`(function(){ player.x = player.targetX = player.visualX = 2; player.y = player.targetY = player.visualY = 2; const ok = phoneFight('carrier_fire'), busy = phoneBusy(); const got = __till(3000, __mine); phoneSync(); return { ok, busy, got, foes: (_cb.foes || []).length, up: phoneHomeUp(), shown: _ph.up, again: phoneFight('carrier_ice') }; })()`);
        same([r.ok, r.busy, r.got, r.up, r.shown, r.again], [true, true, true, false, false, false], 'the tap: ' + JSON.stringify(r)); ok(r.foes >= 1, 'its forms');
    });
    check('a robot of downstairs, once unlocked, is battled from the phone too', () => {
        const r = P.J(`(function(){ cardBattleReset(); if (typeof battleStageLeave === 'function') battleStageLeave(true); _ci.active = null; for (let i = 0; i < 60; i++) _simStep(false); for (const id of phoneOrder().slice(0, 6)) _ci.rec.beaten[id] = 1; const ok = phoneFight('brak'), got = __till(3000, __mine); return { ok, got, foes: (_cb.foes || []).map(f => f.evolved) }; })()`);
        same([r.ok, r.got], [true, true], 'BRAK: ' + JSON.stringify(r)); same(r.foes.slice().sort(), ['adobe', 'dustfeeler', 'dustjaw'], 'its three');
    });

    group('STAGE 2: THE BATTLE SCREEN (js/phonebattle.js)');
    // (a fresh battle with TOASTY on the phone, your planning turn, SETUP ended if there was one)
    const fresh = () => P.run(`(function(){ if (cardBattleActive()) cardBattleReset(); if (typeof battleStageLeave === 'function') battleStageLeave(true); _ci.active = null; for (let i = 0; i < 60; i++) _simStep(false); _pb.sel = _pb.aim = _pb.arm = _pb.pop = null; _pb.key = ''; phoneFight('carrier_fire'); __till(3000, __mine); if (_cb.setup) { cardSetupDone(); __till(600, () => __mine() && !_cb.setup); } phoneBattleSync(); return cardBattleActive(); })()`);
    check('only on the phone: its file is loaded, the iPad\'s battle screen is hidden there by one rule (all but the robot\'s talk and the captions), the camera asks it for the field\'s part of the screen, and without ?phone it is never up', () => {
        const g = rd('game.html'), c = rd('js/cardbattle.js');
        ok(/<script src="js\/phonebattle\.js\?v=/.test(g) && /"js\/phonebattle\.js": "PHONE_BATTLE"/.test(g), 'in game.html, and in its boot check');
        ok(/body\.phone #cbScreen > \*:not\(#cbTalk\):not\(#cbTalkTap\):not\(\.cb-read\) \{ display: none !important; \}/.test(g), 'the rule that hides the iPad\'s');
        ok(/function _cbIdleOpen\(\) \{\n    if \(typeof phoneBattleOpen === "function"\) \{ const r = phoneBattleOpen\(\); if \(r\) return r; \}/.test(c), 'the camera\'s hook');
        ok(/if \(typeof phoneOn === "function" && phoneOn\(\)\) return;/.test(rd('js/playercombat.js')), 'the old GUARD and STUN are not drawn on the phone');
        ok(/if \(typeof phoneOn === "function" && phoneOn\(\)\) \{ _QUESTBTN\.r = 0; return; \}/.test(rd('js/questbox.js')) && /if \(typeof phoneOn === "function" && phoneOn\(\)\) \{ _SETTINGSBTN\.r = 0; return; \}/.test(rd('js/settings.js')), 'nor the old round QUEST and SET buttons');
        same(N.J('[phoneBattleUp(), phoneBattleOpen(), _pb.timer === null]'), [false, null, true], 'without the word');
    });
    check('a battle on: the screen is up, the field is the top part of the screen for the camera, a creature of yours is picked', () => {
        ok(fresh(), 'a battle'); const r = P.J('({ up: phoneBattleUp(), open: (function(){ const was = PHONE_BATTLE.view; PHONE_BATTLE.view = "side"; const o = phoneBattleOpen(); PHONE_BATTLE.view = was; return o; })()   /* (at its plain size: a near view takes it bigger, another check\'s) */, sel: _pbSquad().indexOf(_pbSel()), n: _pbSquad().length, cube: _pbSquad().indexOf(player), H: canvas.height, W: canvas.width })');
        same([r.up, r.sel >= 0, r.cube], [true, true, -1], 'up, picked, the cube not a tab'); ok(r.n >= 1, 'a squad'); ok(r.open && r.open[0] >= 0 && r.open[2] <= r.W && r.open[3] <= r.H * 0.5 && r.open[1] < r.open[3], 'the field\'s part: ' + JSON.stringify(r.open));
    });
    check('THE STRIP: its own cards first (attack, secondary, ultimate, block, MOVE), then the hand\'s; a MODIFY card is never a tile', () => {
        const r = P.J(`(function(){ const f = _pbSel(); _cb.tc.hand = ['heavy_blow', 'quick_step', 'poke']; _pb.key = ''; phoneBattleSync(); const T = phoneBattleTiles(f); return { kinds: T.map(c => c.kind), ids: T.filter(c => c.kind === 'chance').map(c => c.id), types: ['heavy_blow', 'quick_step', 'poke'].map(tacticType) }; })()`);
        const rank = k => ['basic', 'move', 'ult', 'block', 'walk'].indexOf(k) < 0 ? 5 : ['basic', 'move', 'ult', 'block', 'walk'].indexOf(k); for (let i = 1; i < r.kinds.length; i++) ok(rank(r.kinds[i - 1]) <= rank(r.kinds[i]), 'the order: ' + r.kinds.join(','));
        ok(r.kinds.indexOf('basic') === 0 && r.kinds.indexOf('walk') > 0, 'its own: ' + r.kinds.join(',')); r.types.forEach((t, i) => { const id = ['heavy_blow', 'quick_step', 'poke'][i]; same(r.ids.indexOf(id) >= 0, t !== 'modify', id + ' (' + t + ') as a tile'); });
        ok(r.types.indexOf('modify') >= 0, 'a MODIFY card was in the hand: ' + r.types.join(','));
    });
    check('A MODIFY CARD LIGHTS WHAT IT FITS, by the game\'s own rule (a dry run: nothing placed, nothing paid); the lit tile says CAN BE MODIFIED', () => {
        const r = P.J(`(function(){ const f = _pbSel(), ids = _cb.tc.hand.filter(id => tacticType(id) === 'modify'), hand0 = _cb.tc.hand.slice(), placed0 = _cb.tcPlaced.length; _pb.key = ''; phoneBattleSync(); const M = _pbMods(f), want = {}; for (const on of ['basic', 'move', 'ult']) want[on] = ids.filter(id => !CARD_CHANCE[id].guard && cardBattleMayPlace(f, id, on));
            const T = phoneBattleTiles(f), lit = T.map((c, i) => /class="pb-t[^"]* lit/.test(_pbTileHTML(f, c, i)) ? c.kind : null).filter(Boolean); return { M, want, lit, html: phoneBattleHTML().indexOf('CAN BE MODIFIED') > 0, same: JSON.stringify(_cb.tc.hand) === JSON.stringify(hand0) && _cb.tcPlaced.length === placed0 }; })()`);
        for (const on of ['basic', 'move', 'ult']) same(r.M[on].slice().sort(), r.want[on].slice().sort(), 'lit for ' + on); ok(r.same, 'the dry run placed or took something');
        const any = ['basic', 'move', 'ult'].filter(on => r.M[on].length); ok(any.length > 0, 'nothing could be modified: ' + JSON.stringify(r.M)); for (const on of any) if (on !== 'ult') ok(r.lit.indexOf(on) >= 0, on + ' is not lit: ' + r.lit.join(',')); ok(r.html, 'the words');
    });
    check('A TAP ON A LIT ATTACK ASKS: with the card, or just it. With the card: the card is laid on that attack and the attack is ordered on the enemy aimed at', () => {
        const r = P.J(`(function(){ const f = _pbSel(), T = phoneBattleTiles(f), on = ['basic', 'move'].find(k => _pb.mods[k].length && T.some(c => c.kind === k && c.ready)); if (!on) return { none: JSON.stringify(_pb.mods) + T.map(c => c.kind + ':' + c.ready).join(',') };
            const i = T.findIndex(c => c.kind === on && c.ready), id = _pb.mods[on][0]; _pb.aim = _pbFoes()[0]; const a = phoneBattleTile(i), pop = _pb.pop && _pb.pop.kind, html = phoneBattleHTML(), n0 = _cb.orders.length, b = phoneBattleMod(id);
            return { a, pop, asks: html.indexOf('data-mod="' + id + '"') > 0 && html.indexOf('data-mod=""') > 0, b, orders: _cb.orders.length - n0, kind: _cb.orders.length ? _cb.orders[_cb.orders.length - 1].kind : null, target: _cb.orders.length && _cb.orders[_cb.orders.length - 1].target === _pbFoes()[0], placed: cardBattleTcPlaced(f).indexOf(id) >= 0, inHand: _cb.tc.hand.indexOf(id) >= 0, on }; })()`);
        ok(!r.none, 'no lit, ready attack to try: ' + r.none); same([r.a, r.pop, r.asks, r.b, r.orders, r.kind, r.target, r.placed], [true, 'mod', true, true, 1, r.on, true, true], 'the tap and the answer: ' + JSON.stringify(r));
    });
    check('a tap on BLOCK orders it at once; UNDO takes the last thing back; END TURN with nothing ordered is refused in the game\'s own words, and with an order the round plays out', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const f = _pbSel(), T = phoneBattleTiles(f), i = T.findIndex(c => c.kind === 'block' && c.ready), e0 = phoneBattleEnd(), say0 = _pbSaid(), a = phoneBattleTile(i), n1 = _cb.orders.length, k1 = n1 ? _cb.orders[0].kind : null, u = phoneBattleUndo(), n2 = _cb.orders.length, b = phoneBattleTile(phoneBattleTiles(f).findIndex(c => c.kind === 'block' && c.ready)), e1 = phoneBattleEnd(); return { i, e0, say0, a, n1, k1, u, n2, b, e1, playing: !!_cb.playing }; })()`);
        ok(r.i >= 0, 'no BLOCK tile'); same([r.e0, /GIVE A FOLLOWER A CARD/.test(r.say0), r.a, r.n1, r.k1, r.u, r.n2, r.b, r.e1, r.playing], [false, true, true, 1, 'block', true, 0, true, true, true], 'the taps: ' + JSON.stringify(r));
        same(P.J('[_pbMine(), phoneBattleTile(0), phoneBattleEnd(), phoneBattleUndo()]'), [false, false, false, false], 'while the round plays nothing is taken');
        ok(/class="pb-low wait play"/.test(P.run('phoneBattleHTML()')), 'the low part is not marked as playing'); const g2 = rd('game.html');
        ok(/#phoneBattle \.pb-low\.play > \* \{ display: none; \}/.test(g2) && /body\.phone #cbScreen \.cb-read \{ top: auto; right: auto; left: [^;]+; bottom: calc\(10px \+/.test(g2), 'the cards away while it plays, the caption condensed at the bottom (the owner: "hide the cards whenever the battle is playing out")');
    });
    check('an attack that wants an enemy, with several out and none aimed at, waits for the tap (TAP AN ENEMY); not ready, it says why and orders nothing', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const f = _pbSel(), T = phoneBattleTiles(f); const extra = { health: 5, maxHealth: 5, team: 'red', x: f.x + 2, y: f.y, dead: false }; const foes0 = _cb.foes.slice(); const two = _pbFoes().length >= 2;
            const i = T.findIndex(c => (c.kind === 'basic' || c.kind === 'move') && c.ready && _pbAim(f, c) === 'foe'), j = T.findIndex(c => !c.ready); let arm = null, say = '', o = 0;
            if (i >= 0 && two) { _pb.aim = null; _pb.pop = null; phoneBattleTile(i, true);   /* (plain: past a lit attack's question, which is another check's) */ arm = _pb.arm && _pb.arm.want; say = _pbSaid(); o = _cb.orders.length; _pb.arm = null; }
            let off = null; if (j >= 0) { const n = _cb.orders.length; _pb.pop = null; off = [phoneBattleTile(j), _cb.orders.length - n, !!_pbSaid()]; } return { two, i, arm, say, o, j, off }; })()`);
        if (r.two && r.i >= 0) same([r.arm, r.say, r.o], ['foe', 'TAP AN ENEMY', 0], 'waiting: ' + JSON.stringify(r)); if (r.j >= 0) same(r.off, [false, 0, true], 'not ready');
        ok((r.two && r.i >= 0) || r.j >= 0, 'nothing to try: ' + JSON.stringify(r));
    });
    check('THE ORDER (the owner: "those little icons of the creatures and when they go"): both sides in the round\'s own order (the iPad\'s line\'s), a tie marked, yours and theirs told apart; a tap on an enemy\'s picture aims at it and again opens its pop-out, on one of yours picks it; as the round plays the one going is first and those done are gone', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const L = phoneBattleOrder(), R = cardBattleRoundOrder(); _pb.orderUs = L.map(s => s.u); const fi = L.findIndex(s => s.side === 'foe'), yi = L.findIndex(s => s.side === 'you' && s.u !== _pb.sel);
            const a1 = phoneBattleOrderTap(fi), aim = _pb.aim === L[fi].u, pop0 = !!_pb.pop; const a2 = phoneBattleOrderTap(fi), pop = _pb.pop && _pb.pop.kind; _pb.pop = null; const b = yi >= 0 ? (phoneBattleOrderTap(yi), _pb.sel === L[yi].u) : true;
            return { n: L.length, same: JSON.stringify(L.map(s => [R.findIndex(q => q.u === s.u), s.side, s.same])) === JSON.stringify(R.map((s, i) => [i, s.side, s.same])), sides: [L.some(s => s.side === 'you'), L.some(s => s.side === 'foe')], a1, aim, pop0, a2, pop, b, all: _pbSquad().length + _pbFoes().length }; })()`);
        same([r.n, r.same, r.sides, r.a1, r.aim, r.pop0, r.a2, r.pop, r.b], [r.all, true, [true, true], true, true, false, true, 'foe', true], 'the line and its taps: ' + JSON.stringify(r));
        const g = rd('game.html'), j = rd('js/phonebattle.js'); ok(/#phoneBattle \.pb-order \{ position: absolute;/.test(g) && /#phoneBattle \.pb-o\.foe > span/.test(g), 'its style'); ok(/_fxFace\(s\.u\)/.test(j) && /s\.same \? "=" : /.test(j) && /now \? "NOW" : /.test(j), 'a picture each, the tie\'s mark, NOW');
        const p2 = P.J(`(function(){ const f = _pbSel(), T = phoneBattleTiles(f); phoneBattleTile(T.findIndex(c => c.kind === 'block' && c.ready)); phoneBattleEnd(); __till(2000, () => _cb.playing && _cb.sqAll.some(s => s.done) && !!_cb.slot); const L = phoneBattleOrder(), R = cardBattleRoundOrder(); return { playing: !!_cb.playing, first: L.length ? !!L[0].now : null, gone: R.filter(s => s.done && !s.now).every(s => L.every(q => q.u !== s.u)), less: L.length < R.length }; })()`);
        same([p2.playing, p2.first, p2.gone, p2.less], [true, true, true, true], 'as it plays out: ' + JSON.stringify(p2));
    });
    check('YOUR RIVAL (the owner: "the enemy rivals icon and click it to reveal information about his followers [...] his instinct level and other stuff"): its chip on the battle screen with its name, INSTINCT level, bank, hand, deck and discard, the iPad\'s tile\'s own numbers; a tap opens its roster, every follower with its health, energy and statuses, one down marked DOWN and not to be tapped; a follower tapped there is aimed at and the roster closes', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const I = phoneBattleRival(), C = _cfRobInfo(), h = phoneBattleHTML(), open = phoneBattleRivalOpen(), kind = _pb.pop && _pb.pop.kind, L = _pbRoster(), sheet = phoneBattleHTML();
            const rows = (sheet.match(/class="pb-fr[^"]*"/g) || []).length, names = L.every(u => sheet.indexOf('<b>' + _pbName(u) + '</b>') > 0), hp = L.every(u => sheet.indexOf(' ' + _cbHpShown(u.health) + ' / ' + _cbHpShown(u.maxHealth) + ' \u00b7 ') > 0) && (sheet.match(/ ENERGY [0-9]+/g) || []).length >= L.length;   /* (a symbol before each: GLASS AND ICONS) */
            let down = null; if (L.length > 1) { const u = L[L.length - 1], was = [u.health, u.dead]; u.health = 0; u.dead = true; const s2 = phoneBattleHTML(); down = [/class="pb-fr down"[^>]* disabled>/.test(s2), s2.indexOf('<em>DOWN</em>') > 0, phoneBattleRosterTap(L.length - 1)]; u.health = was[0]; u.dead = was[1]; }
            _pb.aim = null; const tap = phoneBattleRosterTap(0), aim = _pb.aim === L[0], shut = _pb.pop === null;
            return { same: [I.name === C.name, I.level === C.level, I.hand === C.hand, I.deck === C.deck, I.used === C.used, I.forms === C.forms], bank: I.bank, chip: [h.indexOf('class="pb-rival"') > 0, h.indexOf('<b>' + I.name + '</b>') > 0, h.indexOf('INSTINCT ' + I.level) > 0, new RegExp('<u title="HAND">.*? ' + I.hand + '</u><u title="DECK">.*? ' + I.deck + '</u><u title="DISCARD">.*? ' + I.used + '</u>').test(h),   /* (a symbol and its number each: GLASS AND ICONS) */ h.indexOf('data-rpic') > 0], open, kind, n: L.length, rows, names, hp, stats: ['HAND', 'DECK', 'DISCARD'].every(w => sheet.indexOf('<small>' + w + '</small>') > 0) && sheet.indexOf('INSTINCT ' + I.level) > 0, down, tap, aim, shut }; })()`);
        same(r.same, [true, true, true, true, true, true], 'the iPad\'s tile\'s numbers'); same(r.chip, [true, true, true, true, true], 'the chip'); ok(r.bank === null || /^\d+\/\d+$/.test(r.bank), 'its bank: ' + r.bank);
        same([r.open, r.kind, r.rows, r.names, r.hp, r.stats], [true, 'rival', r.n, true, true, true], 'the roster: ' + JSON.stringify(r)); ok(r.n >= 1, 'no followers'); if (r.down) same(r.down, [true, true, false], 'one down'); same([r.tap, r.aim, r.shut], [true, true, true], 'a follower tapped');
        const g = rd('game.html'), j = rd('js/phonebattle.js'); ok(/#phoneBattle \.pb-rival \{/.test(g) && /#phoneBattle \.pb-fr\.down/.test(g), 'its style'); ok(/_dlgRobotPic\(I\.col, I\.id\)/.test(j) && /_fxFace\(u\)/.test(j), 'the robot\'s own picture, and each follower\'s');
    });
    check('THE WAY OF LOOKING (the owner: "new perspectives [...] zoomed in be a little bit behind the followers"): the game\'s own view changes nothing; a drafted view stands the camera behind your followers (on the far side of them from the enemy), lower and nearer; off the phone the battle\'s camera is given back as it is', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const was = PHONE_BATTLE.view, S = _pbSquad(), F = _pbFoes(), c = L => [L.reduce((a, u) => a + u.x, 0) / L.length, L.reduce((a, u) => a + u.y, 0) / L.length], s = c(S), e = c(F), back = Math.atan2(s[1] - e[1], s[0] - e[0]), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
            const mk = () => ({ k: 1, x: 1, y: 2, pitch: 36 * Math.PI / 180, yaw: 0.6, zoom: 1, dir: 0.4, side: true }); PHONE_BATTLE.view = 'side'; const open0 = phoneBattleOpen(), a = phoneBattleCam(mk(), 0.4);
            PHONE_BATTLE.view = 'behind'; _pb.camB = null; const b = phoneBattleCam(mk(), 0.4), open1 = phoneBattleOpen(); PHONE_BATTLE.view = 'shoulder'; _pb.camB = null; const d = phoneBattleCam(mk(), 0.4); PHONE_BATTLE.view = was; _pb.camB = null;
            return { a: [a.dir, a.pitch, a.zoom, a.x, a.y], off: Math.abs(wrap(b.dir - back)), pitch: [Math.round(b.pitch * 180 / Math.PI), Math.round(d.pitch * 180 / Math.PI)], turn: Math.round(Math.abs(wrap(d.dir - back)) * 180 / Math.PI), kept: [b.x, b.y, b.zoom], wider: (open1[2] - open1[0]) / (open0[2] - open0[0]), names: Object.keys(PHONE_BATTLE.views), def: PHONE_BATTLE.view }; })()`);
        same(r.a, [0.4, 36 * Math.PI / 180, 1, 1, 2], 'the game\'s own view'); ok(r.off < 0.001, 'straight behind: off by ' + r.off); same(r.pitch, [30, 24], 'how low'); same(r.turn, 24, 'over a shoulder'); same(r.kept, [1, 2, 1], 'its aim and nearness are the battle\'s own (the nearness comes by the field\'s part)'); ok(r.wider > 1.1, 'the field\'s part is not taken bigger: ' + r.wider);
        same([r.names, r.def], [['side', 'close', 'threequarter', 'behind', 'shoulder', 'low'], 'close'], 'the views, and the one in use (the owner: "3/4", then "Build on 3 and 4")');
        { const V = P.J('PHONE_BATTLE.views'), C = V.close, A = V.shoulder, B = V.low, mid = (k) => C[k] >= Math.min(A[k], B[k]) && C[k] <= Math.max(A[k], B[k]); ok(mid('turn') && mid('pitch') && mid('near') && C.behind === 1, 'CLOSE lies between the third and fourth pictures, SHOULDER and LOW: ' + JSON.stringify(C)); } ok(/return typeof phoneBattleCam === "function" \? phoneBattleCam\(CAM, L \? _cbCamDir\(L\) : undefined\) : CAM;/.test(rd('js/cardbattle.js')), 'the camera\'s hook');
        same(N.J('(function(){ const C = { k: 1, x: 1, y: 2, pitch: 0.5, yaw: 0.6, zoom: 1, dir: 0.4, side: true }, D = phoneBattleCam(C, 0.4); return [D === C, D.dir, D.pitch]; })()'), [true, 0.4, 0.5], 'off the phone');
    });
    check('PICKING A TARGET IS FROM ABOVE, GRADUALLY (the owner: "whenever you pick up an attack that needs a target. It switches perspective to a top down", "But gradually"): while a card waits for its target the camera tilts up over the field by the clock, a little each frame, to nearly straight down, the field\'s part at its plain size; let go, it eases back; it never turns, and off the phone nothing moves', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const mk = () => ({ k: 1, x: 1, y: 2, pitch: 36 * Math.PI / 180, yaw: 0.6, zoom: 1, dir: 0.4, side: true }), deg = c => c.pitch * 180 / Math.PI, was = PHONE_BATTLE.view, now = () => performance.now(); PHONE_BATTLE.view = 'side';
            _pb.arm = null; _pb.camT = 0; _pb.camAt = now(); const rest = deg(phoneBattleCam(mk(), 0.4)), open0 = phoneBattleOpen();
            _pb.arm = { i: 0, kind: 'basic', want: 'foe' }; _pb.camAt = now() - 16; const c1 = phoneBattleCam(mk(), 0.4), t1 = _pb.camT, p1 = deg(c1), d1 = c1.dir; _pb.camAt = now() - 16; phoneBattleCam(mk(), 0.4); const t2 = _pb.camT;
            for (let i = 0; i < 40; i++) { _pb.camAt = now() - 200; phoneBattleCam(mk(), 0.4); } const top = deg(phoneBattleCam(mk(), 0.4)), tT = _pb.camT; PHONE_BATTLE.view = 'behind'; const openTop = phoneBattleOpen(); PHONE_BATTLE.view = 'side';
            _pb.arm = null; _pb.camAt = now() - 16; phoneBattleCam(mk(), 0.4); const t3 = _pb.camT; for (let i = 0; i < 40; i++) { _pb.camAt = now() - 200; phoneBattleCam(mk(), 0.4); } const back = deg(phoneBattleCam(mk(), 0.4)), tB = _pb.camT; PHONE_BATTLE.view = was; _pb.camT = 0;
            return { rest, t1, t2, p1, d1, top, tT, t3, back, tB, same: JSON.stringify(openTop) === JSON.stringify(open0), aim: PHONE_BATTLE.aimView }; })()`);
        same(Math.round(r.rest), 36, 'at rest'); ok(r.t1 > 0 && r.t1 < 0.12 && r.t2 > r.t1 && r.t2 < 0.2, 'a little each frame: ' + r.t1 + ', ' + r.t2); ok(r.p1 > 36 && r.p1 < 40, 'the first frame\'s tilt: ' + r.p1); same(r.d1, 0.4, 'it does not turn');
        same([Math.round(r.top), r.tT], [r.aim.pitch, 1], 'over the field'); same(r.aim.pitch, 58, 'a little tilted, not straight down (the owner, of 74: "Not so 90° make it a little tilted")'); ok(r.same, 'the field\'s part at its plain size while picking'); ok(r.t3 < 1 && r.t3 > 0.85, 'back a little each frame: ' + r.t3); same([Math.round(r.back), r.tB], [36, 0], 'back as it was');
        same(N.J('(function(){ _pb.arm = { i: 0 }; const C = { pitch: 0.5, dir: 0.4 }, D = phoneBattleCam(C, 0.4); _pb.arm = null; return [D.pitch, _pb.camT]; })()'), [0.5, 0], 'off the phone');
    });
    check('THE CARD ITSELF ON EACH TILE (the owner: "I want to see the card on those [attacks]"): each tile has a place for its card\'s own face, made by the game\'s own makers as the iPad\'s hand makes it, and the held card opens at full size', () => {
        ok(fresh(), 'a battle'); const h = P.run('phoneBattleHTML()'), n = P.run('_pb.tileL.length'); same((h.match(/class="pb-cf" data-card="\d+"/g) || []).length, n, 'a place on each tile'); ok(n >= 3, 'tiles'); same(P.run('_pb.tileF === _pbSel()'), true, 'whose cards');
        const j = rd('js/phonebattle.js'), g = rd('game.html'); ok(/t\.innerHTML = _cbCardHTML\(c\);/.test(j) && /if \(!_cfFace\(d, f\)\) return null; return d\.querySelector\("\.fc-card"\) \|\| null;/.test(j), 'the game\'s own makers'); ok(/data-card-read="1"/.test(j) && /phoneBattleCardFace\(_pbSel\(\), P\.c\)/.test(j), 'the held card');
        ok(/#phoneBattle \.pb-cf > \.fc-card \{ position: absolute; left: 0; top: 0; transform: scale\(0\.5245\); transform-origin: 0 0; \}/.test(g) && /#phoneBattle \.pb-t\.faced > \.pb-tg, #phoneBattle \.pb-t\.faced > b,/.test(g), 'its size, and the plain words away under it');
    });
    check('GLASS, AND ICONS (the owner: "More icons and glass design"): the blocks are the game\'s glass, leaning, their insides upright; health, energy, INSTINCT, the hand, the deck and the bank each have the game\'s own symbol, a creature\'s tab its little picture and its class\'s mark, the foot\'s buttons the iPad\'s own marks; the home screen\'s plates the robots\' own pictures', () => {
        ok(fresh(), 'a battle'); const h = P.run('phoneBattleHTML()'), g = rd('game.html'), ix = id => h.indexOf('data-ix="' + id + '"') > 0;
        for (const id of ['heart', 'brain', 'hand', 'deck', 'power']) ok(ix(id), 'no symbol for ' + id); ok(ix('brawler') || ix('mage') || ix('technician'), 'no class\'s mark on a tab'); ok(/class="pb-tab[^"]*" data-tab="0"><span class="pb-in"><span class="pb-fc tab" data-face="\d+">/.test(h), 'a creature\'s picture on its tab');
        same((h.match(/class="pb-emb"/g) || []).length, 3, 'the three buttons\' marks'); ok(/>UNDO<\/b>/.test(h) && />FORFEIT<\/b>/.test(h) && />END TURN<\/b>/.test(h), 'their words kept');
        ok(/#phoneBattle, #phoneHome \{ --pg: linear-gradient/.test(g) && /#phoneBattle \.pb-tab \{[^}]*background: var\(--pgl\), var\(--pg\); box-shadow: var\(--plip\); transform: skewX\(var\(--psk\)\)/.test(g) && /#phoneBattle \.pb-foot button \{[^}]*transform: skewX\(var\(--psk\)\)/.test(g), 'glass, leaning'); ok(/body:not\(\.noblur\) #phoneBattle \.pb-top,/.test(g), 'no blur where the game has none');
        P.run('if (cardBattleActive()) cardBattleReset(); if (typeof battleStageLeave === "function") battleStageLeave(true); _ci.active = null; for (let i = 0; i < 60; i++) _simStep(false);'); const hm = P.run('phoneHomeHTML()');
        ok(/class="ph-pic" data-rob="carrier_fire" data-col="#[0-9a-f]+"/i.test(hm) && hm.indexOf('data-ix="fire"') > 0 && hm.indexOf('data-ix="creature"') > 0, 'the home\'s plates: ' + hm.slice(0, 300)); for (const id of ['deck', 'hand', 'shard', 'roster']) ok(hm.indexOf('data-ix="' + id + '"') > 0, 'no symbol on the home\'s button: ' + id);
    });
    check('UNDO (the owner: "check undo"): an order is taken back with what it paid; a MODIFY card laid with its attack comes back to the hand with the attack\'s order; with nothing to take back it says so and changes nothing; a creature can be ordered again after', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const o = {}, f = _pbSel(); _cb.tc.hand = ['heavy_blow', 'poke', 'quick_step']; _cb.en.hand = ['none', 'none', 'none']; _pb.key = ''; phoneBattleSync(); _pb.aim = _pbFoes()[0];
            o.none = [phoneBattleUndo(), _cb.orders.length];
            const T = phoneBattleTiles(f), i = T.findIndex(c => (c.kind === 'basic' || c.kind === 'move') && c.ready), e0 = _pbEnergy(), h0 = _cb.tc.hand.slice().sort().join();
            o.order = [phoneBattleTile(i, true), _cb.orders.length, _cb.acted.has(f)]; o.undo = [phoneBattleUndo(), _cb.orders.length, _cb.acted.has(f), _pbEnergy() === e0];
            _pb.key = ''; phoneBattleSync(); const on = ['basic', 'move'].find(k => _pb.mods && _pb.mods[k].length && phoneBattleTiles(f).some(c => c.kind === k && c.ready));
            if (on) { const j = phoneBattleTiles(f).findIndex(c => c.kind === on && c.ready), id = _pb.mods[on][0]; phoneBattleTile(j); const ok = phoneBattleMod(id); o.mod = [ok, _cb.orders.length, cardBattleTcPlaced(f).indexOf(id) >= 0, _cb.tc.hand.indexOf(id) < 0 || _cb.tc.hand.filter(x => x === id).length < h0.split(',').filter(x => x === id).length];
                let n = 0; while (n < 6 && cardBattleUndoLast()) { phoneBattleUndo(); n++; } o.back = [_cb.orders.length, cardBattleTcPlaced(f).length, _cb.tc.hand.slice().sort().join() === h0, _pbEnergy() === e0, n >= 1]; }
            _pb.key = ''; phoneBattleSync(); const k2 = phoneBattleTiles(f).findIndex(c => (c.kind === 'basic' || c.kind === 'move') && c.ready); o.again = [phoneBattleTile(k2, true), _cb.orders.length]; o.on = on || null; return o; })()`);
        same(r.none, [false, 0], 'nothing to take back'); same(r.order, [true, 1, true], 'an order'); same(r.undo, [true, 0, false, true], 'taken back, its energy with it');
        ok(r.on, 'no lit attack to lay a MODIFY card on'); same(r.mod, [true, 1, true, true], 'the card laid with its attack'); same(r.back, [0, 0, true, true, true], 'both back: no order, no card laid, the hand and the energy as they were'); same(r.again, [true, 1], 'ordered again after');
    });
    check('A WHOLE BATTLE BY THE PHONE\'S OWN CALLS (the owner: "Make sure the full battle can be conducted"): round after round, each creature given an attack on the enemy aimed at (or a block), END TURN, whatever stops the game for a tap answered, until the battle is over; its page closed, the home screen is back and the robot is marked beaten', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const o = { rounds: 0, orders: 0, stuck: null, setups: 0 }, over = () => !cardBattleActive();
            const wait = () => { for (let i = 0; i < 9000; i++) { if (over() || __mine()) return true; if (typeof cardPlayHolds === 'function' && cardPlayHolds() && typeof cardPlayTap === 'function') cardPlayTap(); if (typeof circuitTalkHolds === 'function' && circuitTalkHolds()) circuitTalkNext(); _simStep(false); } return over() || __mine(); };
            for (let n = 0; n < 40 && !over(); n++) { if (!wait()) { o.stuck = 'waiting for your turn, round ' + _cb.round + ' who ' + (_cb.turn && _cb.turn.who); break; } if (over()) break;
                if (_pbSetup()) { o.setups++; phoneBattleEnd(); if (!wait() || over()) continue; }
                o.rounds++; for (const f of _pbSquad()) { if (_cbSpent(f)) continue; _pb.sel = f; _pb.key = ''; phoneBattleSync(); _pb.aim = _pbFoes()[0] || null; const T = phoneBattleTiles(f); let i = T.findIndex(c => (c.kind === 'basic' || c.kind === 'move') && c.ready); if (i < 0) i = T.findIndex(c => c.kind === 'block' && c.ready); if (i < 0) continue;
                    const n0 = _cb.orders.length; phoneBattleTile(i, true); if (_pb.arm) _pbPlay(f, T[i], _pb.aim); o.orders += _cb.orders.length - n0; }
                if (!_cb.orders.length) { o.stuck = 'no order could be given, round ' + _cb.round; break; } if (!phoneBattleEnd()) { o.stuck = 'END TURN refused: ' + _pbSaid(); break; } }
            o.over = over(); o.phase = _cb.phase; o.busy = phoneBusy(); o.foesLeft = (_cb.foes || []).filter(_cbFoeOk).length; o.mine = _pbSquad().length;
            for (let i = 0; i < 400 && typeof resultsOn === 'function' && !resultsOn() && phoneBusy(); i++) _simStep(false); o.page = typeof resultsOn === 'function' && resultsOn(); if (o.page) resultsClose(true); for (let i = 0; i < 200; i++) _simStep(false); phoneSync(); phoneBattleSync();
            o.home = phoneHomeUp(); o.screen = phoneBattleUp(); o.beaten = phoneBeaten('carrier_fire'); return o; })()`);
        ok(!r.stuck, 'the battle stood still: ' + r.stuck); ok(r.over, 'not over after ' + r.rounds + ' rounds: ' + JSON.stringify(r)); ok(r.rounds >= 1 && r.orders >= r.rounds, 'rounds and orders: ' + r.rounds + ', ' + r.orders);
        ok(r.foesLeft === 0 || r.mine === 0, 'one side is down: ' + JSON.stringify(r)); same([r.home, r.screen], [true, false], 'the home screen back, the battle screen down: ' + JSON.stringify(r)); if (r.foesLeft === 0) ok(r.beaten, 'the robot beaten is marked so');
    });
    check('SETUP IS A SCREEN OF ITS OWN: in your go of SETUP the strip holds only the hand\'s cards SETUP takes, the top says SETUP and the button END SETUP, which ends it', () => {
        ok(fresh(), 'a battle'); const r = P.J(`(function(){ const f = _pbSel(); _cb.tc.hand = ['stalk', 'heavy_blow', 'quick_step']; _cb.setup = { round: _cb.round, first: 'you', next: 'you', passed: { you: false, foe: true }, n: { you: 0, foe: 0 }, on: 'you', card: null, by: null }; _pb.key = ''; phoneBattleSync();
            const T = phoneBattleTiles(f), h = phoneBattleHTML(), yours = cardSetupYours(), e = phoneBattleEnd(); __till(400, () => !_cb.setup); phoneBattleSync(); return { yours, kinds: T.map(c => c.kind), ids: T.map(c => c.id), top: /SETUP(<small>| \u00b7 )BEFORE YOUR TURN/.test(h),   /* (beside the rival's chip the phase is two lines) */ btn: h.indexOf('>END SETUP<') > 0, e, after: !!_cb.setup, btn2: phoneBattleHTML().indexOf('>END TURN<') > 0 }; })()`);
        ok(r.yours, 'your go of SETUP'); ok(r.kinds.every(k => k === 'chance' || k === 'team'), 'only the hand\'s: ' + r.kinds.join(',')); ok(r.ids.indexOf('stalk') >= 0 && r.ids.indexOf('quick_step') < 0, 'what SETUP takes: ' + r.ids.join(','));
        same([r.top, r.btn, r.e, r.after, r.btn2], [true, true, true, false, true], 'the words and the end: ' + JSON.stringify(r));
        const g = rd('game.html'), j = rd('js/phonebattle.js'); ok(/\(c\.ready && _pbSetup\(\) \? " slit" : ""\)/.test(j) && /_pb\.el\.className = "on" \+ \(sg \? " setup-go" : ""\)/.test(j), 'A MORE READABLE SETUP on the phone: a card you can play lit, the screen marked');
        ok(/#phoneBattle\.setup-go \.pb-field::after \{ content: ""; position: absolute; left: 0; right: 0; top: 0; bottom: 0;/.test(g) && /body\.phone\.cb-on\.cb-setup-go #cbScreen::before \{ display: none; \}/.test(g), 'its field\'s edges blurred, and the iPad\'s sheet kept off the phone (it lay over the whole screen)');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures ? 1 : 0);
})().catch(failLoudCatch);
