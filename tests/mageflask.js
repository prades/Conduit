// THE ENEMY CARD STARTS A BATTLE, AND MAGES SET OFF THE FLASKS (the owner, 2026-12-06: "Should also be able to target a wild creatures that you see you can start a battle with them, and it will start
// a battle with it and every creature near it as a team", of where: "I want it to pop up on the little roster under it", "It's the pop-up that happens when card battles are turned off and you get near a
// creature"; "Also, you should be able to target explosive items on the map with mages to make them explode", asked: "It can be done in and outside of a battle", the blast "As today", the card "Basic
// attack"). docs/CARD-BATTLES.md §2.89, docs/FACILITY.md (the hazard containers).
//   THE ENEMY CARD    with card battles on and none going, the creature nearest you in sight is on the enemy card; its button reads BATTLE · n (it and those near it, the battle's group) and starts that battle
//   A FLASK, OUTSIDE  a flask locked is on the card; its button sends the squad's Mages, who shoot it from afar (no battle begins); it goes off as ever, the creatures near it hurt
//   A FLASK, INSIDE   in your round a Mage's basic attack card let go on an explosive flask in the battle's room is its order: at END TURN its turn is the shot, the flask goes off, everyone within its
//                     blast hurt (yours too), the card paid and counted; nobody else's card, nor the acid flask, nor one out of the room; a flask gone before its order is lost, its energy
//                     back; out of its sight, its turn is a walk toward it (the owner, 2026-12-06: "Walk toward it"; build 2026-11-17hs); the auras light it; the 3D view hides a flask that went off and draws its blast where the battle's camera has it (source: no 3D in the sandbox)
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
process.on('unhandledRejection', e => { console.log('UNHANDLED', e && e.stack || e); process.exit(1); });
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const sb = makeBrowserSandbox({}); sb.location.search = '?instinct&oldsewers';   /* (and the old Sewers, for their acid flask: gone from the game since 2026-12-07, THE UNDERGROUND in their place; the suites' switch, js/facilitymap.js OLD_SEWERS_ON) */   // (the new game: the players' game off the web)
    const context = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;
        if (_fp.tut && _fp.tut.script) { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } classPickerOpen = false;
        CARD_BATTLE.on = true; CARD_BATTLE.force3d = true;   /* (card battles where you stand: no 3D view in the sandbox) */
        globalThis.__fresh = () => { cardBattleReset(); actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
            respawnQueue.length = 0; selectedUnits.clear(); followerProjectiles = []; elementEffects.length = 0; hazardsReset(); for (const s of hazardSolids()) if (s.open) facilitySolidSet(s.id, false); targetSet(null); frame = 2000; };
        globalThis.__flask = id => hazardSolids().find(s => s.id === id);
        globalThis.__put = (x, y) => { const c = _fpNearestCellOpen(x, y); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null; };
        globalThis.__squad = (list) => { const out = []; for (const [el, role] of list) { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.role = role; f.returningToCrystal = false; f.spawnProtection = 0;
            const c = _fpNearestCellOpen(player.x + 0.5 + out.length * 0.4, player.y + 0.5); f.x = c[0]; f.y = c[1]; f.health = f.maxHealth = 400; out.push(f); } partyTick(); return out; };
        globalThis.__ant = (x, y, hp) => { const e = __foe(crystal.x, crystal.y, { exact: true }); const c = _fpNearestCellOpen(x, y); e.x = c[0]; e.y = c[1]; e.moveSpeed = 0; e.baseMoveSpeed = 0; e.provoked = false; e.state = 'wander'; e.spawnProtection = 0;
            e.health = e.maxHealth = hp || 500; return e; };
        globalThis.__steps = (n, until) => { for (let i = 0; i < n; i++) { _simStep(false); if (until && until()) return i + 1; } return n; };
        globalThis.__yourRound = () => { const ok = __steps(900, () => cardBattleActive() && _cb.turn && _cb.turn.who === 'you' && !!_cb.lay && !_cb.intro); if (ok && _cb.en && _cb.round === 1 && !_cb.en.hand.length) _cb.en.hand = ['none', 'none'];   /* (the bank two NEUTRAL on the first round, as the opening hand's energy cards were when these were written: a Mage pays for its shot; ENERGY FROM INSTINCT, 2026-12-20, a battle's bank starts empty) */ return ok; };`);

    group('0. THE GAME');
    check('the new game (?instinct): card battles with the planned turn and energy in the hand; the arena\'s two explosive flasks and the sewers\' acid one are on the map', () => {
        const o = J(`({ on: cardBattleOn(), plan: CARD_BATTLE.plan === true, energy: CARD_BATTLE.energy === true, x1: !!__flask('hazard_x1') && __flask('hazard_x1').kind, x2: !!__flask('hazard_x2') && __flask('hazard_x2').kind, c1: !!__flask('hazard_c1') && __flask('hazard_c1').kind })`);
        same(o.on, true, 'card battles not on'); same(o.plan, true, 'no planned turn'); same(o.energy, true, 'no energy in the hand');
        same(o.x1, 'hazard_explosive', 'hazard_x1'); same(o.x2, 'hazard_explosive', 'hazard_x2'); same(o.c1, 'hazard_corrosive', 'hazard_c1');
    });

    group('1. THE ENEMY CARD starts a battle with the creature nearest you and those near it');
    const card = J(`(function(){ __fresh(); const s = __flask('hazard_x2'), c = hazardCentre(s); __put(c[0] - 13.5, c[1] - 11.8);   /* (the north rim, where a row of floor runs fourteen tiles east: south-east of the flask is the curved wall since 2026-12-18) */ const fs = __squad([['electric', 'sniper']]);
        const a = __ant(player.x + 2.5, player.y), b = __ant(player.x + 3.2, player.y + 0.8), far = __ant(player.x + 14, player.y);
        const o = { nearest: targetNearest(true) === a, strict: targetNearest() === null, n: cardBattleGroupSize(a), farN: cardBattleGroupSize(far) };
        _tgIndexUpdate && _tgIndexUpdate(); o.subject = targetIndexSubject() === a;
        const html = mixToolFoeHTML(a, mixToolAttackPool(a), true); o.word = /BATTLE<i class="mt-fa-n"><s> \\u00b7 <\\/s>2</.test(html) && /aria-label="Battle /.test(html); o.attackWord = />ATTACK</.test(html);
        o.went = mixToolAttack(a); o.active = cardBattleActive(); o.foes = cardBattleFoes().length; o.both = cardBattleFoes().indexOf(a) >= 0 && cardBattleFoes().indexOf(b) >= 0; o.notFar = cardBattleFoes().indexOf(far) < 0;
        o.during = cardBattleGroupSize(b); o.nearestDuring = targetNearest(true) === null || cardBattleFoes().indexOf(targetNearest(true)) >= 0;
        cardBattleReset(); CARD_BATTLE.on = false; o.off = cardBattleGroupSize(a); o.offWord = />BATTLE</.test(mixToolFoeHTML(a, mixToolAttackPool(a), false)); o.offAttack = />ATTACK</.test(mixToolFoeHTML(a, mixToolAttackPool(a), false)); CARD_BATTLE.on = true;
        return o; })()`);
    check('with no battle on, the creature nearest you is the card\'s (targetNearest(true)), though your squad and gun still go for nothing (targetNearest() finds none: either a battle or none, §2.35)', () => {
        same(card.nearest, true, 'not the nearest'); same(card.strict, true, 'the squad\'s own pick found one'); same(card.subject, true, 'not the card\'s');
    });
    check('its button reads BATTLE · 2 (it and the one near it; the far one is no part), not ATTACK, and starts that battle', () => {
        same(card.n, 2, 'the group'); same(card.word, true, 'no BATTLE · 2'); same(card.attackWord, false, 'ATTACK on it');
        same(card.went, 1, 'the button did nothing'); same(card.active, true, 'no battle'); same(card.both, true, 'not both in it'); same(card.notFar, true, 'the far one in it');
    });
    check('in a battle the card offers no other battle; with card battles off the card is as before (ATTACK, no BATTLE)', () => {
        same(card.during, 0, 'a battle offered in a battle'); same(card.nearestDuring, true, 'a creature outside the battle on the card');
        same(card.off, 0, 'a battle offered with the switch off'); same(card.offWord, false, 'BATTLE with the switch off'); same(card.offAttack, true, 'no ATTACK with the switch off');
    });

    group('2. A FLASK OUTSIDE A BATTLE: the Mages shoot it from afar');
    const out = J(`(function(){ __fresh(); const s = __flask('hazard_x1'), c = hazardCentre(s); __put(c[0] + 4, c[1]); const fs = __squad([['electric', 'sniper'], ['fire', 'brawler']]);
        const ant = __ant(c[0] - 1.2, c[1]), t = hazardTarget(s); targetSet(t, true); _tgIndexUpdate && _tgIndexUpdate();
        const o = { subject: targetIndexSubject() === t, name: targetName(t), pool: mixToolAttackPool(t).map(f => f.role), html: />ATTACK</.test(mixToolFoeHTML(t, mixToolAttackPool(t), true)) && !/>BATTLE</.test(mixToolFoeHTML(t, mixToolAttackPool(t), true)) };
        const h0 = ant.health; o.went = mixToolAttack(t); o.ordered = fs.map(f => !!(f.attackOrder && f.attackOrder.target === t));
        o.steps = __steps(1200, () => s.open); o.open = !!s.open; o.hurt = h0 - ant.health; o.battle = cardBattleActive();
        __fresh(); __put(c[0] + 4, c[1]); __squad([['fire', 'brawler']]); const t2 = hazardTarget(s); const n0 = floatingTexts.length; o.none = mixToolAttack(t2); return o; })()`);
    check('a flask locked is the enemy card\'s (EXPLOSIVE FLASK), its button ATTACK, and only the Mages are sent (the owner, 2026-11-13: "Only mages sounds good")', () => {
        same(out.subject, true, 'not on the card'); same(out.name, 'EXPLOSIVE FLASK', 'its name'); same(out.html, true, 'not ATTACK'); same(JSON.stringify(out.pool), '["sniper"]', 'who is sent');
        same(out.went, 1, 'nobody sent'); same(JSON.stringify(out.ordered), '[true,false]', 'the orders');
    });
    check('the Mage shoots it and it goes off as ever: the creature beside it hurt, and no battle begins (a flask is no creature)', () => {
        same(out.open, true, 'it did not go off in ' + out.steps + ' steps'); ok(out.hurt > 0, 'the ant beside it unhurt'); same(out.battle, false, 'a battle began');
    });
    check('with no Mage in the squad, nobody is sent', () => same(out.none, 0, 'someone was sent'));

    group('3. A FLASK IN A BATTLE: a Mage\'s basic attack card on it');
    // THE BATTLE STAGE (2026-12-12; js/battlestage.js, docs/BATTLE-STAGE.md): every battle on the hexagon floor is fought on the stage, whose field is clear (the owner: "Clear field only"), so no
    // flask stands in a battle there: what is checked first. The flask in a battle is the map's rule, kept for a battle laid out on the map (where the stage cannot be used): groups 3 and 4 run with
    // the stage off. Whether the arena's flasks come onto the stage is open (BATTLE-STAGE.md).
    check('ON THE STAGE no flask is a battle\'s target: the battle by the arena\'s flask is on the stage, and its flasks are not in it', () => {
        const r = J(`(function(){ __fresh(); const s = __flask('hazard_x1'), c = hazardCentre(s); __put(c[0] + 4, c[1]); __squad([['electric', 'sniper']]); const ant = __ant(c[0] - 1.2, c[1]); cardBattleChoose(ant);
            const o = { room: facilityRoomIdAt(player.x, player.y), flasks: cardBattleFlasks().length }; cardBattleReset(); return o; })()`);
        same(JSON.stringify(r), '{"room":"battle_stage","flasks":0}', 'on the stage, no flask');
    });
    run('BATTLE_STAGE.on = false;');
    const inb = J(`(function(){ __fresh(); const s = __flask('hazard_x1'), c = hazardCentre(s); __put(c[0] + 4, c[1]); const fs = __squad([['electric', 'sniper'], ['fire', 'brawler']]); const mage = fs[0], brawler = fs[1];
        const ant = __ant(c[0] - 1.2, c[1]), ant2 = __ant(c[0] - 1.0, c[1] + 1.4); const o = { chose: cardBattleChoose(ant) }; o.round = __yourRound();
        const t = hazardTarget(s), acid = hazardTarget(__flask('hazard_c1'));
        o.flasks = cardBattleFlasks().map(x => x.solid.id).sort(); o.mage = cardBattleFlask(mage, t); o.brawler = cardBattleFlask(brawler, t); o.acid = cardBattleFlask(mage, acid); o.you = cardBattleFlask(player, t);
        { const q = cardHexStand(c[0] + 3, c[1], 1.2) || [c[0] + 3, c[1]]; mage.x = q[0]; mage.y = q[1]; _cb.slots.set(mage, { x: q[0], y: q[1] }); }   /* (the Mage on a hex three tiles from the flask: since 2026-12-13 the flask stands a row south, on the arena's bowl's floor, and the line-up put it a little farther) */
        o.preview = cardBattlePreview(mage, 'basic', null, t); o.previewB = cardBattlePreview(brawler, 'basic', null, t);
        _cbEls && (_cbEls.popF = mage); o.aura = _caList({ kind: 'basic', id: null }).filter(u => u.isHazardTarget).map(u => u.solid.id).sort();
        o.wrongCard = cardBattlePlay(brawler, 'basic', null, t);
        const en0 = _cbEnCount(mage); o.order = cardBattlePlay(mage, 'basic', null, t); o.orders = cardBattleOrders().map(x => x.kind + ':' + (x.target && x.target.isHazardTarget ? x.target.solid.id : x.target ? 'foe' : 'none'));
        const h0 = ant.health, m0 = mage.health; ant.x = c[0] - 1.2; ant.y = c[1]; _cb.slots.set(ant, { x: ant.x, y: ant.y });   /* (kept beside it: the line-up moves the creatures to their squares) */
        const mx = mage.x, my = mage.y; mage.x = c[0] + 1.5; mage.y = c[1]; _cb.slots.set(mage, { x: mage.x, y: mage.y });   /* (and the Mage within its blast, to see yours hurt too) */
        o.end = cardBattleEndTurn(); o.kind = _cb.turn && _cb.turn.kind; o.mayFoe = cardBattleMayTarget(ant2, mage);
        o.steps = __steps(600, () => s.open); o.open = !!s.open; o.antHurt = h0 - ant.health; o.mageHurt = m0 - mage.health; o.log = (_cb.log || []).map(e => e.text + (e.kind === 'hit' && e.bad ? ' [bad]' : ''));
        o.after = __steps(600, () => !_cb.turn || _cb.turn.kind !== 'flask'); o.turnAfter = _cb.turn ? _cb.turn.who : null; o.active = cardBattleActive();
        o.used = typeof marketUses === 'function' ? marketUses(marketAttackKey(mage, 'basic', null)) : null;
        return o; })()`);
    check('the battle\'s room\'s explosive flasks are its targets (both of the arena\'s): for a Mage of yours, not a Brawler, not the cube, not the acid one', () => {
        same(inb.chose, true, 'no battle'); ok(inb.round < 900, 'never your round'); same(JSON.stringify(inb.flasks), '["hazard_x1","hazard_x2"]', 'the flasks');
        same(inb.mage, true, 'the Mage'); same(inb.brawler, false, 'a Brawler'); same(inb.acid, false, 'the acid flask'); same(inb.you, false, 'the cube');
    });
    check('dragged over it, a Mage\'s basic card says what letting go does (SETS IT OFF, the blast\'s reach, YOURS TOO); a Brawler\'s says nothing; the auras light it for the Mage\'s card', () => {
        ok(inb.preview && inb.preview.ok === 'now' && /SETS IT OFF/.test(inb.preview.text) && /2 TILES, YOURS TOO/.test(inb.preview.text), 'the Mage\'s: ' + JSON.stringify(inb.preview));
        same(inb.previewB, null, 'the Brawler\'s'); same(JSON.stringify(inb.aura), '["hazard_x1"]', 'the auras (the flask within the Mage\'s basic reach, 3 tiles since 2026-12-11; the other farther)');
    });
    check('a Brawler\'s card on it is not played; the Mage\'s is its order, held on the flask (the planned turn)', () => {
        same(inb.wrongCard, false, 'the Brawler\'s played'); same(inb.order, true, 'the Mage\'s refused'); same(JSON.stringify(inb.orders), '["basic:hazard_x1"]', 'the orders');
    });
    check('at END TURN its turn is the shot: nobody else struck meanwhile; the flask goes off, the creature beside it and your Mage within its blast hurt (the blast as today), and the battle goes on', () => {
        same(inb.end, true, 'END TURN'); same(inb.kind, 'flask', 'its turn'); same(inb.mayFoe, false, 'it went for a creature too');
        same(inb.open, true, 'it did not go off in ' + inb.steps + ' steps'); ok(inb.antHurt > 0, 'the ant beside it unhurt'); ok(inb.mageHurt > 0, 'your Mage within its blast unhurt');
        ok(inb.after < 600, 'its turn never ended'); same(inb.active, true, 'the battle ended');
    });
    check('THE BATTLE LOG (build hn) has the shot and the blast: "SHOOTS THE FLASK", then a BLAST line for each one it hurt, the creature\'s and your Mage\'s (the Mage\'s marked as yours hurt)', () => {
        const L = inb.log || [], i = L.findIndex(x => / \u00b7 SHOOTS THE FLASK$/.test(x));
        ok(i >= 0, 'no line for the shot: ' + JSON.stringify(L.slice(-6)));
        const after = L.slice(i + 1), blast = after.filter(x => /^BLAST \u2192 /.test(x));
        ok(blast.some(x => !/\[bad\]$/.test(x)), 'no BLAST line for the creature: ' + JSON.stringify(after));
        ok(blast.some(x => /\[bad\]$/.test(x)), 'no BLAST line for your Mage: ' + JSON.stringify(after));
    });

    group('4. A FLASK GONE BEFORE ITS ORDER, ONE OUT OF SIGHT, AND THE ONES OUT OF REACH');
    const gone = J(`(function(){ __fresh(); const s = __flask('hazard_x1'), c = hazardCentre(s); __put(c[0] + 4, c[1]); const fs = __squad([['electric', 'sniper']]); const mage = fs[0];
        const ant = __ant(c[0] - 1.2, c[1]); cardBattleChoose(ant); __yourRound(); const t = hazardTarget(s), o = {};
        o.order = cardBattlePlay(mage, 'basic', null, t); facilitySolidSet(s.id, true); o.dead = t.dead; o.ok = cardBattleFlask(mage, t); o.preview = cardBattlePreview(mage, 'basic', null, t);
        o.end = cardBattleEndTurn(); o.say = _cb.say && _cb.say.text; o.notFlask = !_cb.turn || _cb.turn.kind !== 'flask';
        facilitySolidSet(s.id, false); cardBattleReset();
        return o; })()`);
    check('a flask that went off before its order plays is no target: the order is lost (ITS FLASK IS GONE), its energy back, and no shot', () => {
        same(gone.order, true, 'not ordered'); same(gone.dead, true, 'still there'); same(gone.ok, false, 'still a target'); same(gone.preview, null, 'a word over a gone flask');
        same(gone.end, true, 'END TURN'); ok(/ITS FLASK IS GONE/.test(gone.say || ''), 'said: ' + gone.say); same(gone.notFlask, true, 'a shot at nothing');
    });
    const far = J(`(function(){ __fresh(); const s = __flask('hazard_x1'), c = hazardCentre(s); __put(c[0] + 4, c[1]); const fs = __squad([['electric', 'sniper']]); const mage = fs[0];
        const ant = __ant(c[0] - 1.2, c[1]); cardBattleChoose(ant); __yourRound(); const t = hazardTarget(s), o = {};
        const G = _cbGrid(mage); let best = null, bd = -1; for (const q of (G && G.cells) || []) { const k = G.K(q[0], q[1]); if (G.taken.has(k) && k !== G.k0) continue; if (_cbHitsFrom(q[0], q[1], mage, t, 'basic', null)) continue; const d = Math.hypot(q[0] - c[0], q[1] - c[1]); if (d > bd) { bd = d; best = q; } }
        o.square = !!best; if (!best) return o; mage.x = best[0]; mage.y = best[1]; _cb.slots.set(mage, { x: mage.x, y: mage.y });   /* (moved to the battle's square farthest from the flask that has no shot at it) */
        o.can = _cbCanHit(mage, t, 'basic', null); o.preview = cardBattlePreview(mage, 'basic', null, t); o.aura = _caList ? (_cbEls && (_cbEls.popF = mage), _caList({ kind: 'basic', id: null }).some(u => u === t)) : null;
        o.order = cardBattlePlay(mage, 'basic', null, t); o.orders = _cb.orders.map(x => x.kind + ':' + (x.target && x.target.isHazardTarget ? x.target.solid.id : 'other') + ':' + x.inReach);
        const d0 = Math.hypot(mage.x - c[0], mage.y - c[1]); o.end = cardBattleEndTurn(); o.kind = _cb.turn && _cb.turn.kind; o.walk = !!(_cb.turn && _cb.turn.walk); o.mine = !!(_cb.turn && _cb.turn.f === mage);
        o.steps = __steps(900, () => !_cb.turn || _cb.turn.f !== mage); o.open = !!s.open; o.nearer = d0 - Math.hypot(mage.x - c[0], mage.y - c[1]);
        o.round = __yourRound(); const card = cardBattleCards(mage).find(x => x.kind === 'basic'); o.ready = !!(card && card.ready);
        cardBattleReset(); return o; })()`);
    check('a flask out of the Mage\'s sight: its card says TOO FAR: WALKS CLOSER and is its order; at END TURN its turn is the walk toward it, the flask untouched, and the card ready in the next round (the owner, 2026-12-06: "Walk toward it", as for an enemy out of reach, §2.39)', () => {
        same(far.square, true, 'no square out of its sight in the arena'); same(far.can, false, 'it could shoot it from there');
        ok(far.preview && far.preview.ok === 'walk' && /TOO FAR: WALKS CLOSER/.test(far.preview.text), 'the word: ' + JSON.stringify(far.preview)); same(far.aura, false, 'lit as a shot now');
        same(far.order, true, 'not ordered'); same(JSON.stringify(far.orders), '["basic:hazard_x1:false"]', 'the orders');
        same(far.end, true, 'END TURN'); same(far.mine, true, 'not its turn'); same(far.kind, 'basic', 'its turn'); same(far.walk, true, 'no walk');
        ok(far.steps < 900, 'its walk never ended'); same(far.open, false, 'the flask went off'); ok(far.nearer > 0.5, 'not nearer it: ' + far.nearer);
        ok(far.round < 900, 'never your round again'); same(far.ready, true, 'its card not ready');
    });
    check('a flask out of the battle\'s room is no target (the old Sewers\' acid flask, in a battle in the arena; the Nest\'s till the Nest went, 2026-12-11)', () => {
        const o = J(`(function(){ __fresh(); const s = __flask('hazard_x1'), c = hazardCentre(s); __put(c[0] + 4, c[1]); const fs = __squad([['electric', 'sniper']]); const ant = __ant(c[0] - 1.2, c[1]); cardBattleChoose(ant); __yourRound();
            const n = __flask('hazard_c1'); const r = { room: _cb.lay && _cb.lay.room, has: !!n, ok: n ? cardBattleFlask(fs[0], hazardTarget(n)) : null }; cardBattleReset(); return r; })()`);
        same(o.room, 'arena', 'the battle\'s room'); same(o.has, true, 'no Sewers flask'); same(o.ok, false, 'the Sewers\' flask a target');
    });

    run('BATTLE_STAGE.on = true;');
    group('5. THE 3D VIEW AND THE ROBOTS (the code and the docs: no 3D in the sandbox; checked in a real browser at the build)');
    check('the view hides a flask that went off (its solid off its tile) and draws its blast in a battle after the 2D over the picture is wiped, where the battle\'s camera has it', () => {
        ok(/function hazardSync\(\)[\s\S]{0,400}GM\.solidOpen\(id\)/.test(rd('view3d/gameview.js')) && /try \{ hazardSync\(\); \} catch/.test(rd('view3d/gameview.js')), 'view3d/gameview.js hazardSync');
        ok(/solidOpen\(id\)/.test(rd('view3d/gamemap.js')), 'view3d/gamemap.js solidOpen');
        ok(/_view3dBattle2D\(\); if \(typeof drawHazardBlasts === "function"\) drawHazardBlasts\(\);/.test(rd('js/view3d.js')), 'js/view3d.js view3dWorldEnd');
        ok(/function _hzAt\(x, y, gx, gy\)[\s\S]{0,600}screenNow/.test(rd('js/hazards.js')) && /const w = _hzAt\(b\.x, b\.y, gx, gy\)/.test(rd('js/hazards.js')), 'js/hazards.js _hzAt');
    });
    check('the robots\' side: the gap is written down (FACILITY-CIRCUIT §4: no flask on the hexagon floor, the robots\' Mages shoot none)', () => {
        ok(/flask/i.test(rd('docs/FACILITY-CIRCUIT.md')) && /cardBattleFlask/.test(rd('docs/FACILITY-CIRCUIT.md')), 'docs/FACILITY-CIRCUIT.md');
    });

    console.log(failures ? `\n${failures} failing` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
