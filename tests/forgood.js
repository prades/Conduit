// EVERY CARD YOURS FOR GOOD, AND NO GAME OVER (the owner, 2026-12-06: "There's no need for the selection of cards to bring with you on your campaign anymore. The game pretty much has no room for
// you to die anymore, so I kind of want to keep it that way. It's just about building the best deck you can"; asked, "Every card yours for good", "Remove game over too", "New game only", "All cards and
// decks", "Can't be destroyed", and of the followers: "they just come back full health at the end of the fight"). The new game only (js/decks.js decksInGame: the players' game, ?instinct off the web);
// the 2D game as it was. docs/INSTINCT-BATTLES.md §2.9 and §9.17, docs/FACILITY.md (the Crystal's power).
//   THE CARDS        no screen to choose a hand; a pack's cards are yours for good at once and can be worn with no hand; nothing to unlock; a duplicate pays as before; an old save's cards found are kept
//   NEW GAME         your tactic cards, energy cards and decks are kept apart from the run (conduit_fp_keep) and a fresh game takes them back; the facility and the squad restart; the 2D game keeps nothing
//   THE CRYSTAL      no creature's bite drains it, no raid comes, nothing hurts the cube; safety nets: at 0 it is put back, a knockdown is free; the 2D game ends as it did
//   THE FALLEN       a squad member that falls in a card battle waits for its end (in a real-time fight, until no fight is near), then comes back beside you, at full health, in the squad, free
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

async function boot(search, store) {
    const sb = makeBrowserSandbox(store || {}); sb.location.search = search || '';
    const ctx = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) { /* the page's own boot check says */ } } try { vm.runInContext(FOE, ctx); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, ctx), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; health = PLAYER_HITS;
        if (_fp.tut && _fp.tut.script) { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } classPickerOpen = false;
        globalThis.__crystal = (h, max) => { crystal.maxHealth = max || 300; crystal.health = h; _crystalDrawnAt = -1e9; };
        globalThis.__pack = () => EQUIP_PACKS.find(p => p.keep !== 'forever' && !p.unlockNeedsFind) || EQUIP_PACK;
        globalThis.__cards = ids => ids.filter(id => !equipPackIsTactic(id));`);
    return { run, J };
}

(async () => {
    const OLD = await boot('');                 // the 2D game (a test, a file: the plain address)
    const NEW = await boot('?instinct');        // the new game (the players' game: the plain address over the web)

    group('0. WHICH GAME');
    check('the rule is the new game\'s (decksInGame: ?instinct, the plain address over the web) and nothing else: the 2D game has a hand, a game over and a Crystal that can be destroyed', () => {
        same(OLD.J('[decksInGame(), equipAllForGood(), crystalNoEnd(), cardsKeepOn()].join()'), 'false,false,false,false', 'the 2D game');
        same(NEW.J('[decksInGame(), equipAllForGood(), crystalNoEnd(), cardsKeepOn()].join()'), 'true,true,true,true', 'the new game');
        same(NEW.J('DECKS.keepKey'), 'conduit_fp_keep', 'the kept cards\' key (the facility\'s own, conduit_fp_*)');
    });

    group('1. THE CARDS: no hand, every card yours for good');
    check('no screen opens to choose a hand at a fresh run, though the collection has cards in it; the 2D game still opens it', () => {
        const r = NEW.J(`(function(){ const id = Object.keys(equipCards())[0]; equipOwnedSet().add(id); return { run: equipRunStart(), cap: equipHandCap() }; })()`);
        same(r.run, false, 'the new game opened the hand\'s screen');
        ok(/if \(equipAllForGood\(\)\) return false;/.test(rd('js/cards.js')), 'the run\'s start does not step aside for the new game');
    });
    check('the cards screen names no hand, no run and no \u25c6 to keep a card (the owner, 2026-12-18: the screen that asks for three cards "shouldn\'t exist right now")', () => {
        const r = NEW.J(`(function(){ return { good: _cdForGood(), tag: _cdNewTag(), sub: _cdPackSub(EQUIP_PACK) }; })()`);
        same(r.good, true, 'the new game\'s words are not on'); same(r.tag, 'NEW \u00b7 YOURS FOR GOOD', 'a new card\'s tag');
        ok(!/FOR THIS RUN|KEEPS ONE/.test(r.sub) && /YOURS FOR GOOD/.test(r.sub), 'a pack\'s line: ' + r.sub);
        const src = rd('js/cardsui.js');
        ok(/_cdForGood\(\) \? \(owned \+ tacMine\.length\) \+ " OF " \+ \(all\.length \+ tac\.length\) \+ " CARDS YOURS"/.test(src), 'the header still counts a hand');
        ok(/_cdForGood\(\) \? "YOUR SHARDS" : "YOUR SHARDS \u00b7 A CARD COSTS/.test(src), 'the header still names a card\'s cost');
    });
    check('a pack\'s cards are tactic cards for your decks, yours for good at once, and no equipment card is in it (the owner, 2026-12-23: "remove equipment cards from the packs"); none found for the run only, no hand', () => {
        const n = NEW.J(`(function(){ equipHand = []; equipFound = []; shardCount = 0; const P = __pack(); const before = {}; tacticIds().forEach(id => before[id] = tacticOwned(id));
            const ids = equipPackOpen(4242, P, true, true);
            return { opened: !!ids, n: ids.length, tactic: ids.every(id => equipPackIsTactic(id)), equip: __cards(ids).length, gained: ids.every(id => tacticOwned(deckKeyId(id)) === before[deckKeyId(id)] + 1), found: equipFound.length, hand: equipHand.length }; })()`);
        same(n.opened, true, 'the pack did not open'); same(n.n, 4, 'its cards'); same(n.tactic, true, 'not all tactic cards'); same(n.equip, 0, 'an equipment card in the pack'); same(n.gained, true, 'a tactic card not yours for good'); same(n.found, 0, 'found for the run only'); same(n.hand, 0, 'a hand');
        const o = OLD.J(`(function(){ equipHand = []; equipFound = []; shardCount = 0; const P = __pack(); const ids = equipPackOpen(4242, P, true, true); return { equip: __cards(ids).length, tactic: ids.every(id => equipPackIsTactic(id)) }; })()`);
        same(o.equip, 0, 'the 2D game: an equipment card in the pack'); same(o.tactic, true, 'the 2D game: not all tactic cards');
    });
    check('the same pack again deals more copies of its tactic cards (no equipment duplicate to pay out, since 2026-12-23)', () => {
        const r = NEW.J(`(function(){ shardCount = 0; const P = __pack(); const before = {}; tacticIds().forEach(id => before[id] = tacticOwned(id));
            equipPackOpen(4242, P, true, true); const L = equipPackLast; return { dupes: L.dupes.length, equip: __cards(L.ids).length, paid: L.paid, gained: L.ids.every(id => tacticOwned(deckKeyId(id)) === before[deckKeyId(id)] + 1) }; })()`);
        same(r.dupes, 0, 'an equipment duplicate'); same(r.equip, 0, 'an equipment card'); same(r.paid, 0, 'a duplicate paid'); same(r.gained, true, 'the copies were not kept');
    });
    check('nothing to unlock: a card not yours says where it comes from (gear since 2026-12-29, js/gear.js: its company\'s challenges, its element\'s robot, or the card shop for OFFBRAND\'s five; in no pack since 2026-12-23); a card yours is worn with no hand; the 2D game still unlocks for ◆' + 1000, () => {
        const r = NEW.J(`(function(){ const all = Object.keys(equipCards()); const no = all.find(id => !equipOwns(id)); const yes = all.find(id => equipOwns(id)); equipHand = []; equipFound = []; return { why: ['ember_plating', 'ward_fire', 'gambler'].map(id => equipOwns(id) ? 'yours' : equipUnlockWhyNot(id)), noUse: equipUsable(no), yesUse: equipUsable(yes) }; })()`);
        same(r.why.join(' | '), "FROM GRUDGE HEAVY'S CHALLENGES | BEAT FIRE'S ROBOT TO WIN IT | IN THE CARD SHOP \u00b7 SINGLES", 'the reasons'); same(r.noUse, false, 'a card not yours worn'); same(r.yesUse, true, 'a card yours not worn');
        const o = OLD.J(`(function(){ shardCount = 0; const no = Object.keys(equipCards()).find(id => !equipOwns(id)); return equipUnlockWhyNot(no); })()`);
        ok(/^NEED ◆/.test(o) || o === null, 'the 2D game\'s unlock: ' + o);
    });
    check('a card bought at the shop is yours for good, as it was (equipGrant)', () => {
        same(NEW.J(`(function(){ const id = Object.keys(equipCards()).find(id => !equipOwns(id)); equipGrant(id); return equipOwns(id) && equipUsable(id); })()`), true, 'a bought card');
    });
    check('a game saved with a hand and cards found for its run: in the new game they are all kept for good, written, and the hand is gone; the 2D game puts the hand back', () => {
        const r = NEW.J(`(function(){ const all = Object.keys(equipCards()); const h = all.find(id => equipOwns(id)); const f = all.filter(id => !equipOwns(id)).slice(0, 2); equipSaveApply({ hand: [h], found: f, player: [] });
            const rec = JSON.parse(localStorage.getItem(EQUIP.key) || '{}'); return { hand: equipHand.length, owned: f.every(id => equipOwns(id)), written: f.every(id => (rec.owned || []).indexOf(id) >= 0), use: equipUsable(h) && f.every(id => equipUsable(id)) }; })()`);
        same(r.hand, 0, 'a hand kept'); same(r.owned, true, 'the found cards not kept'); same(r.written, true, 'not written'); same(r.use, true, 'not to be worn');
        const o = OLD.J(`(function(){ const h = Object.keys(equipCards())[0]; equipOwnedSet().add(h); equipSaveApply({ hand: [h], found: [], player: [] }); return equipHand.join(); })()`);
        ok(o.length > 0, 'the 2D game lost its hand');
    });

    group('2. NEW GAME keeps every card and deck');
    {
        const store = {};
        const A = await boot('?instinct', store);
        const a = A.J(`(function(){ tacticAdd('heavy_blow', 2); energyAdd('fire', 3); const i = deckNew('MY BEST'); deckAdd(i, deckKeyTactic('heavy_blow')); tacticAdd('focus', 1); deckAdd(i, deckKeyTactic('focus')); deckInUse = i; facilitySaveWrite(); const before = { heavy: tacticOwned('heavy_blow'), fire: energyCount('fire'), decks: decks.length, use: deckInUseIndex() };
            const myBest = Object.assign({}, decks[i].cards); facilityNewGame(); return { before, myBest, saveGone: localStorage.getItem(FS.key) === null, kept: JSON.parse(localStorage.getItem(DECKS.keepKey) || 'null') }; })()`);
        const B = await boot('?instinct', store);
        const b = B.J(`({ heavy: tacticOwned('heavy_blow'), fire: energyCount('fire'), decks: decks.map(d => d.name).join('|'), cards: JSON.stringify((decks.find(d => d.name === 'MY BEST') || {}).cards || null), use: deckInUseIndex(), followers: followers.length })`);
        check('  the run is thrown away and the cards are kept apart (v 1: tactics, decks, the deck in use, energy)', () => {
            same(a.saveGone, true, 'the run\'s save is still there'); ok(a.kept && a.kept.v === 1, 'nothing kept'); same(a.kept.tactics.heavy_blow, a.before.heavy, 'the tactic cards kept'); same(a.kept.energy.fire, a.before.fire, 'the energy cards kept'); same(a.kept.decks.length, a.before.decks, 'the decks kept'); same(a.kept.use, a.before.use, 'the deck in use');
        });
        check('  the next fresh game has them: the tactic cards, the energy cards, the deck and its cards, the deck in use', () => {
            same(b.heavy, a.before.heavy, 'the tactic cards'); same(b.fire, a.before.fire, 'the energy cards'); ok(/MY BEST/.test(b.decks), 'the deck: ' + b.decks); same(b.cards, JSON.stringify(a.myBest), 'its cards'); ok(Object.keys(a.myBest).length === 2, 'the deck had no cards: ' + JSON.stringify(a.myBest)); same(b.use, a.before.use, 'the deck in use');
        });
        for (const k of Object.keys(store)) if (k !== 'conduit_fp_keep' && k !== 'conduit_fp_cards') delete store[k];   // (a fresh 2D game: no run saved, only what is kept)
        const C = await boot('', store);
        check('  the 2D game neither writes nor takes them', () => {
            same(C.J(`[cardsKeepWrite(), cardsKeepApply(), decks.some(d => d.name === 'MY BEST'), energyCount('fire') === ${a.before.fire}].join()`), 'false,false,false,false', 'the 2D game took the kept cards');
        });
        check('  a kept record that is not ours (garbage, an old shape) is read past: the run starts as before', () => {
            const r = B.J(`(function(){ const o = []; for (const t of ['nonsense{', '{"v":2}', 'null', '[]']) { localStorage.setItem(DECKS.keepKey, t); o.push(cardsKeepApply()); } return o.join(); })()`);
            same(r, 'false,false,false,false', 'a bad record was taken');
        });
    }

    group('3. THE CRYSTAL is safe, no raid comes, nothing hurts the cube, and there is no game over');
    check('nothing hurts the cube (hurtPlayer refused, since 2026-12-04); the 2D game\'s cube is hurt', () => {
        same(NEW.J(`(function(){ health = PLAYER_HITS; player.invuln = 0; const r = hurtPlayer(5, 0, null); const h = health; health = PLAYER_HITS; return r + ':' + (h === PLAYER_HITS); })()`), 'false:true', 'the new game\'s cube');
        same(OLD.J(`(function(){ health = PLAYER_HITS; player.invuln = 0; hurtPlayer(5, 0, null); const h = health; health = PLAYER_HITS; player.invuln = 0; return h < PLAYER_HITS; })()`), true, 'the 2D game\'s cube');
    });
    check('the safety nets: a Crystal at 0 by any way is put back to its sliver and the game goes on; a knockdown (nothing causes one) with no power is free; the 2D game\'s are the end', () => {
        const r = NEW.J(`(function(){ __crystal(0); gameState.running = true; _simStep(false); const o = { h: Math.round(crystal.health), running: gameState.running };   /* (the idle refill adds a little in the frame) */
            __crystal(20); health = 0; _simStep(false); o.free = [health, gameState.running, Math.round(crystal.health)].join(); __crystal(300); return o; })()`);
        same(r.running, true, 'the game ended'); same(r.h, 3, 'put back to the sliver'); same(r.free, NEW.J('PLAYER_HITS') + ',true,20', 'a knockdown with no power');
        const o = OLD.J(`(function(){ __crystal(0); gameState.running = true; _simStep(false); const a = gameState.running; __crystal(20); gameState.running = true; health = 0; _simStep(false); const b = gameState.running; __crystal(300); gameState.running = true; health = PLAYER_HITS; return [a, b].join(); })()`);
        same(o, 'false,false', 'the 2D game went on');
    });

    group('4. THE FALLEN come back at the fight\'s end, at full health');
    NEW.run(`globalThis.__squad = (n) => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; respawnQueue.length = 0; selectedUnits.clear(); cardBattleReset(); frame = 1000;
            const c = hexFloorHallSpot(); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;   /* (the old Crystal Chamber's middle until 2026-12-12: the game is on the hexagon floor, so the Main Hallway's middle, where a game there starts you; fail-loud showed the old room was not there, and the suite had stopped short since the switch) */
            for (let i = 0; i < n; i++) { spawnFollowerAtCrystal(['electric', 'core', 'fire'][i % 3]); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.5 + i * 0.2; f.y = player.y + 0.5; } partyTick(); return followers.slice(); };
        globalThis.__ant = (x, y) => { const e = __foe(crystal.x, crystal.y, { exact: true }); const c = _fpNearestCellOpen(x, y); e.x = c[0]; e.y = c[1]; e.moveSpeed = 0; e.baseMoveSpeed = 0; e.provoked = false; e.state = 'wander'; return e; };`);
    const fallen = NEW.J(`(function(){ __crystal(300); const fs = __squad(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 1e6; const chose = cardBattleChoose(a); for (let i = 0; i < 3; i++) _simStep(false);
        const f = fs[0], uid = followerUid(f), draws = [], _cd = crystalDraw; crystalDraw = (k, c) => { draws.push(k); return _cd(k, c); }; for (const u of fs) u.health = u.maxHealth; const o = { chose, active: cardBattleActive() };   /* (what the Crystal pays for, by kind: a turret's shot is not the return) */
        f.health = 0; f.dead = true; for (let i = 0; i < 400; i++) { _simStep(false); if (!cardBattleActive()) break; }
        o.held = respawnQueue.filter(e => e.uid === uid || e.cbHold).map(e => !!e.cbHold).join(); o.stillOn = cardBattleActive(); o.back = followers.some(x => followerUid(x) === uid && !x.dead);
        cardBattleEnd(); let near = null; for (let i = 0; i < 900 && near === null; i++) { _simStep(false); const g = followers.find(x => followerUid(x) === uid && !x.dead); if (g) near = Math.hypot(g.x - player.x, g.y - player.y); }   /* (where it is as it reappears) */
        const g = followers.find(x => followerUid(x) === uid && !x.dead); o.after = g ? { full: g.health === g.maxHealth, squad: partyMembers().indexOf(g) >= 0, near, fell: !!g.fell } : null;
        o.queue = respawnQueue.length; o.paid = draws.filter(k => k === 'follower').length; crystalDraw = _cd; CARD_BATTLE.on = false; CARD_BATTLE.force3d = false; return o; })()`);
    check('a member of the battle\'s squad that falls in it is held while the battle is on (not back, not waiting at the Crystal)', () => {
        same(fallen.chose, true, 'the battle did not begin'); same(fallen.active, true, 'the battle is not on'); same(fallen.stillOn, true, 'the battle ended with one still standing'); same(fallen.held, 'true', 'not held'); same(fallen.back, false, 'back before the end');
    });
    check('as the battle ends it is back at once, at full health, beside you (within 2.5 tiles), in the squad, not waiting at the Crystal, the Crystal paying nothing', () => {
        ok(fallen.after, 'not back'); same(fallen.after.full, true, 'not at full health'); same(fallen.after.squad, true, 'not in the squad'); ok(fallen.after.near <= 2.6, 'not beside you: ' + fallen.after.near); same(fallen.after.fell, false, 'waiting at the Crystal'); same(fallen.queue, 0, 'still queued'); same(fallen.paid, 0, 'the Crystal paid');
    });
    check('the whole squad down (the last fall ends the battle, and you are sent to the Crystal, §9.16): every one back at full health beside you there, in the squad, the Crystal paying nothing', () => {
        const r = NEW.J(`(function(){ __crystal(300); const fs = __squad(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 1e6; cardBattleChoose(a); for (let i = 0; i < 3; i++) _simStep(false);
            const draws = [], _cd = crystalDraw; crystalDraw = (k, c) => { draws.push(k); return _cd(k, c); }; const uids = fs.map(f => followerUid(f));
            fs[0].health = 0; fs[0].dead = true; _simStep(false); fs[1].health = 0; fs[1].dead = true; const at = {};   /* (where each is as it reappears: after, it follows you about) */
            for (let i = 0; i < 400; i++) { _simStep(false); for (const u of uids) if (!(u in at)) { const g = followers.find(x => followerUid(x) === u && !x.dead); if (g) at[u] = Math.hypot(g.x - player.x, g.y - player.y); } }
            const back = uids.map(u => { const g = followers.find(x => followerUid(x) === u && !x.dead); return g ? (g.health === g.maxHealth) + ':' + (partyMembers().indexOf(g) >= 0) + ':' + !!g.fell + ':' + (at[u] <= 2.6) : 'none'; });
            crystalDraw = _cd; CARD_BATTLE.on = false; CARD_BATTLE.force3d = false; return { back: back.join(), paid: draws.filter(k => k === 'follower').length, q: respawnQueue.length, home: Math.hypot(player.x - crystal.x, player.y - crystal.y) < 4 }; })()`);
        same(r.home, true, 'not sent to the Crystal'); same(r.back, 'true:true:false:true,true:true:false:true', 'each one: full health, in the squad, not waiting, beside you'); same(r.paid, 0, 'the Crystal paid'); same(r.q, 0, 'still queued');
    });
    // WHOLE AGAIN (the owner, 2026-12-26: "After each battle, the followers' health should uh, heal up completely")
    NEW.run(`globalThis.__mend = (how) => { __crystal(300); const fs = __squad(3); const out = fs.pop(); out.post = 'arena'; partyTick(); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 1e6;
            const chose = cardBattleChoose(a); for (let i = 0; i < 400 && _cb.phase !== 'on'; i++) _simStep(false); const o = { chose, phase: _cb.phase, n: (_cb.squad || []).length };
            fs[0].health = 1; fs[1].health = fs[1].maxHealth * 0.5; fs[1].burning = 180; fs[1].burnDamage = 2; fs[1].poisoned = 180; fs[1].poisonDamage = 2; out.health = 3; for (let i = 0; i < 5; i++) _simStep(false);
            o.during = fs.map(f => f.health < f.maxHealth).join(); const texts = floatingTexts.length;
            let seen = null; const _mb = marketBattleEnd; marketBattleEnd = r => { seen = seen || fs.map(f => f.health < f.maxHealth).join(); return _mb(r); };
            if (how === 'win') { a.health = 0; a.dead = true; for (let i = 0; i < 60 && _cb.phase === 'on'; i++) _simStep(false); } else if (how === 'forfeit') o.gave = cardBattleForfeit(); else cardBattleEnd();
            marketBattleEnd = _mb; o.market = seen; o.over = _cb.phase !== 'on'; o.full = fs.map(f => f.health === f.maxHealth).join(); o.greens = floatingTexts.filter(t => /^\\+\\d+$/.test(t.text) && t.color === '#7dff9a').length; o.dots = fs.map(f => (f.burning || 0) + (f.poisoned || 0)).join();
            if (typeof cardBattleSurrenderHide === 'function') cardBattleSurrenderHide(); for (let i = 0; i < 400; i++) _simStep(false); o.later = fs.map(f => !f.dead && f.health === f.maxHealth).join(); o.other = out.health; out.post = undefined; CARD_BATTLE.on = false; CARD_BATTLE.force3d = false; return o; };`);
    for (const [how, words] of [['win', 'won'], ['forfeit', 'forfeited'], ['end', 'ended any other way']]) check('WHOLE AGAIN: a battle ' + words + ': every follower still standing is back at full health, hurt until then, a burn and a poison gone with the wounds, and it stays full', () => {
        const r = NEW.J(`__mend('${how}')`); same(r.chose, true, 'the battle did not begin'); same(r.phase, 'on', 'the battle is not on'); same(r.n, 2, 'the squad in it'); same(r.during, 'true,true', 'healed while the battle was on'); if (how === 'forfeit') same(r.gave, true, 'not forfeited');
        same(r.over, true, 'the battle is still on'); same(r.full, 'true,true', 'not at full health as it ends'); same(r.greens, 2, 'the green +n over each'); same(r.dots, '0,0', 'still burning or poisoned'); same(r.later, 'true,true', 'not at full health 400 frames after');
        same(r.market, 'true,true', 'the card market read the squad after the heal, not as the battle left it'); same(r.other, 3, 'a follower holding a room, not in the battle, was healed');
    });
    check('WHOLE AGAIN is the new game\'s: the 2D game\'s followers keep their wounds', () => {
        same(OLD.J(`(function(){ const f = { isFollower: true, health: 3, maxHealth: 20 }, was = _cb.squad; _cb.squad = [f]; const n = cardBattleMendSquad(); _cb.squad = was; return n + ':' + f.health; })()`), '0:3', 'the 2D game healed one');
    });
    check('A REAL-TIME FALL (no card battle on): a squad member that falls comes back free, at full health, beside you, in the squad, with nothing to wait for (it waited while a fight was near: an alarm up, or a creature after someone, till the creatures and the alarms went, 2026-12-11)', () => {
        const r = NEW.J(`(function(){ __crystal(300); const fs = __squad(2); CARD_BATTLE.on = false;
            const draws = [], _cd = crystalDraw; crystalDraw = (k, c) => { draws.push(k); return _cd(k, c); }; const f = fs[0], uid = followerUid(f); f.health = 0; f.dead = true;
            const o = { gone: typeof crystalFightNear }; let near = null; for (let i = 0; i < 300 && near === null; i++) { _simStep(false); const g = followers.find(x => followerUid(x) === uid && !x.dead); if (g) near = Math.hypot(g.x - player.x, g.y - player.y); }
            const g = followers.find(x => followerUid(x) === uid && !x.dead); o.after = g ? [g.health === g.maxHealth, partyMembers().indexOf(g) >= 0, !!g.fell, near <= 2.6].join() : 'none'; o.paid = draws.filter(k => k === 'follower').length; o.q = respawnQueue.length; crystalDraw = _cd; return o; })()`);
        same(r.gone, 'undefined', 'crystalFightNear'); same(r.after, 'true,true,false,true', 'back: full health, in the squad, not waiting, beside you'); same(r.paid, 0, 'the Crystal paid'); same(r.q, 0, 'still queued');
    });
    check('a follower holding a room (posted) that falls is not held: its return as before', () => {
        same(NEW.J(`(function(){ const fs = __squad(1); const f = fs[0]; f.post = 'arena'; const uid = followerUid(f); f.health = 0; f.dead = true; _simStep(false); const e = respawnQueue.find(q => q.uid === uid) || respawnQueue[0]; const r = e ? !!e.rtHold + ':' + !!e.cbHold : 'none'; respawnQueue.length = 0; return r; })()`), 'false:false', 'a posted follower held');
    });
    check('the 2D game (and a fall outside a card battle) holds nothing: the return as before, at the Crystal', () => {
        same(OLD.J(`(function(){ const f = { isFollower: true }; return typeof cardBattleHoldsFallen === 'function' ? cardBattleHoldsFallen(f) : false; })()`), false, 'the 2D game held one');
        same(NEW.J(`(function(){ cardBattleReset(); return cardBattleHoldsFallen(followers[0]); })()`), false, 'held with no battle on');
    });

    group('5. THE WORDS');
    check('NEW GAME\'s question in the new game says what is kept; the 2D game\'s as before; a follower\'s card menu with no cards says NO CARDS YET in the new game', () => {
        const src = rd('js/facilityplay.js'), ui = rd('js/cardsui.js');
        ok(/cardsKeepOn\(\) \? confirm\("Start a new facility game\? The facility and your squad restart\. Your cards and decks are kept\."\) : confirm\("Start a new facility game\? Your saved progress will be lost\."\)/.test(src), 'NEW GAME\'s question');
        ok(/equipAllForGood\(\) \? "NO CARDS YET" : "NO CARDS IN YOUR HAND"/.test(ui), 'the empty card menu');
    });

    console.log(failures ? `\n${failures} FAILED` : '\nall passed');
    failLoudExit(failures);
})().catch(failLoudCatch);
