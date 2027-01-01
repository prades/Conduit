// battle 1 in the sandbox, played to its end by the game's own calls: the egg's health round by round
const fs = require('fs'), vm = require('vm'), path = require('path'); const T = '/home/user/Conduit/tests/';
const { ROOT, scriptOrder, makeBrowserSandbox } = require(T + 'domstub.js'); const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
(async () => { const sb = makeBrowserSandbox({}); sb.location.search = '?hexfloor&engine=3d&battles=cards&instinct&uniform'; const context = vm.createContext(sb); const run = s => vm.runInContext(s, context);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const out = run(`(function(){ gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100; CARD_BATTLE.force3d = true;
        const tick = n => { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } }, at = s => { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        CIRCUIT_TUTORIAL.rnd = (function(){ const q=[0.3,0.5,0.1,${process.argv[2] || 0.9}]; let i=0; return () => q[i++ % q.length]; })();
        at(circuitTutorialSpots().stage); dialogueClear(); for (let i = 0; i < 2000 && circuitTutorialBeat() !== 'carrier'; i++) { tick(1); dialogueClear(); }
        const r = circuitRobots().find(q => q.id === 'carrier_fire'); at(_ctStand(r.x + 1.5, r.y)); dialogueClear(); circuitChallenge('carrier_fire'); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) tick(1);
        const you = () => { for (let i = 0; i < 8000 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing); i++) _simStep(false); };
        you(); const f = circuitTutorialPicked(), o = ['follower: ' + unitTypeLabel(f) + ' hp ' + f.health + ', egg hp ' + _cb.foes[0].health];
        _cb.popPick = f; _cbEls.popF = f; circuitTutorialLessonPicked(f);
        for (let k = 0; k < 14 && cardBattleActive(); k++) { const L = _ct.lesson, e = _cb.foes.find(_cbFoeOk), cmd = circuitTutorialLessonHint(); let did = ''; _cbEls.popF = f;
            if (L.want === 'walk') { const sq = cardBattleWalkSquares(f).sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y)); did = 'walk ' + _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); if (L.step === 'undo') { did += ' undo ' + cardBattleUndo(); did += ' basic ' + _cbOrder(f, 'basic', null, e); } }
            else if (L.want === 'attach') { const h = cardBattleEnergyHand(); did = 'attach ' + cardBattleAttach(h[0], f) + ' second ' + _cbOrder(f, 'move', (cardBattleCards(f).find(c => c.kind === 'move') || {}).id, e); }
            else { const b = cardBattleCards(f).find(c => c.kind === 'basic'); did = 'basic(ready ' + (b && b.ready) + (b && b.why ? ', ' + b.why : '') + ') ' + _cbOrder(f, 'basic', null, e); if (!_cb.orders.length) { const sq = cardBattleWalkSquares(f).sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y)); did += ' -> walk ' + (sq.length ? _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }) : 'no spot'); } }
            const n0 = _cb.log.length, hp0 = e.health; dialogueClear(); const ended = cardBattleEndTurn(); you();
            o.push('r' + (k + 1) + ' [' + L.step + '/' + L.want + ', released ' + !!L.released + '] cmd "' + cmd + '" | ' + did + ' | end ' + ended + ' | egg ' + Math.round(hp0 * 10) / 10 + ' -> ' + (e.dead ? 'DOWN' : Math.round(e.health * 10) / 10) + ' | you ' + Math.round(f.health) + ' | log: ' + _cb.log.slice(n0).map(x => x.text).join(' ; ').slice(0, 260)); }
        o.push('active ' + cardBattleActive() + ', beat ' + circuitTutorialBeat());
        /* BATTLE 2 */ for (let i = 0; i < 60; i++) tick(1); dialogueClear(); o.push('egg: ' + circuitTutorialEgg('brawler')); for (let i = 0; i < 600 && circuitTutorialBeat() !== 'next'; i++) { tick(1); actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); } o.push('beat ' + circuitTutorialBeat() + ', followers ' + followers.length);
        const r2 = circuitRobots().find(q => q.id === 'carrier_ice'); at(_ctStand(r2.x + 1.5, r2.y)); dialogueClear(); circuitChallenge('carrier_ice'); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) tick(1); you();
        const F = () => _cbSquad().filter(u => u && u.isFollower), E = () => _cb.foes.filter(_cbFoeOk); o.push('battle 2: yours ' + F().map(u => unitTypeLabel(u) + ' ' + Math.round(u.health)).join(', ') + ' | its ' + _cb.foes.map(a => (a.evolved || 'egg') + ' ' + Math.round(a.health)).join(', '));
        for (let k = 0; k < 20 && cardBattleActive(); k++) { const L = _ct.lesson, cmd0 = (_cbEls.popF = null, circuitTutorialLessonHint()); const did = [];
            for (const u of F()) { _cbEls.popF = u; const e = E().slice().sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0]; if (!e) break; let ok = _cbOrder(u, 'basic', null, e); if (!ok) { const sq = cardBattleWalkSquares(u).sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y)); ok = sq.length ? 'walk ' + _cbOrder(u, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }) : 'nothing'; } did.push(ok); }
            const cmd1 = circuitTutorialLessonHint(); dialogueClear(); const ended = cardBattleEndTurn(); you();
            o.push('r' + (k + 1) + ' [' + L.step + '] "' + cmd0 + '" -> "' + cmd1 + '" | ' + did.join(',') + ' | end ' + ended + ' | its ' + _cb.foes.map(a => (a.evolved || 'egg') + ' ' + (a.dead ? 'DOWN' : Math.round(a.health))).join(', ') + ' | yours ' + F().map(u => Math.round(u.health)).join(', ')); }
        o.push('active ' + cardBattleActive() + ', beat ' + circuitTutorialBeat()); return o.join('\\n'); })()`);
    console.log(out); process.exit(0); })();
