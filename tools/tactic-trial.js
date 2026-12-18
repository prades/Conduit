// THE TACTIC CARDS' TRIAL (build 2026-11-17ga; the owner, 2026-12-05, asked what should happen to the seventeen cards' untested numbers: "Run a measured trial now"): `node tools/tactic-trial.js` plays each of
// step 5's tactic cards (js/cardbattle.js CARD_CHANCE, `tc: 5`; docs/INSTINCT-BATTLES.md §2.6b) in a scripted card battle and writes design/tactic-trial.json, with a table on the console. The battle: the trial's
// squad (the Quillstone, the Thunderhead, the Jelly Ram at level 10, the cap, on the same base stats, as tools/balance-trial.js has them) against three standing 1,000,000-HP ants that do not act, one beside the follower
// under test, the second beside the first and the third two hexes from it, both off to the side so a push has room; the ants neutral, no weakness or resistance (as the balance trial's dummy). The follower is given enough energy to pay any card; the hand holds the card alone. The card is placed (on the first enemy where it takes
// one), then the follower's basic hit on that enemy is ordered (a card that lets it act twice: two hits), END TURN plays the round out, and the enemies' phase follows; a card that lasts (VIRULENCE) is followed for
// its turns, a basic hit a round. Tallied: the energy paid; the damage over the follower's plain basic hit (the same round with no card); every status the card put on an enemy, in turns (the game's own
// _cbTcStatus, applyWeaken, applySoak); the hexes it asked an enemy pushed or pulled (cardBattlePush) and the hexes the enemy was moved (its slot before and after); the Instinct ticks it earned. CRUSHING TIDE
// is run twice, the knockback's roll low and high; UNDERTOW is dropped on the far enemy (two hexes off), the second enemy moved out of its way. (DRENCH and BACKWASH were cut, 2026-12-06: docs/TACTIC-VETTING.md.)
// HONEST LIMITS: one squad, one layout (the enemies in a row beside the follower: a status's spread and a push's room depend on where enemies stand); standing enemies with no weakness or resistance (an ant is
// weak to Crushing, which the trial's basic hit may be: the damage is a comparison, not a figure); POISONED is measured as turns, not as the damage it keeps off (the enemy deals 60% while poisoned, js/predator.js);
// SOAKED as turns, not the extra electric, toxic or ice damage it draws; SHREDDED as turns (+25% on every hit). The numbers it proposes are the agent's reading of the table, provisional until a playtest.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require(path.join(__dirname, '..', 'tests', 'domstub.js'));
const { FOE } = require(path.join(__dirname, '..', 'tests', 'testfoe.js'));   // (the enemy: a robot's form, the wild creatures gone 2026-12-11)
process.on('unhandledRejection', () => {});
const rd = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
(async () => {
    const context = vm.createContext(makeBrowserSandbox({})); vm.runInContext(FOE, context);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; for (const s of hazardSolids()) if (s.room === "arena") facilitySolidSet(s.id, true);');   // (the arena's floor, its hazard containers off it, as the balance trial has it)
    // the battle's helpers, as tests/cardbattle.js has them
    run(`globalThis.__cell = (room, k) => { const cs = partyRoomCells(room); return cs[Math.floor(cs.length * (k === undefined ? 0.5 : k))]; };
        globalThis.__fresh = (n) => { CARD_BATTLE.byClass = false; CARD_BATTLE.showAll = false; CARD_BATTLE.foeBlock.on = false; CARD_BATTLE.deal.rnd = null; CARD_BATTLE.conduit.on = false; CARD_BATTLE.deal.chance = 2; cardBattleReset();
            actors = actors.filter(a => !a.isRival && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); frame = 1000;
            const c = __cell('arena'); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
            for (let i = 0; i < n; i++) { spawnFollowerAtCrystal(['fire', 'electric', 'core'][i % 3]); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.5 + i * 0.2; f.y = player.y + 0.5; } partyTick(); return followers.slice(); };
        globalThis.__ant = (x, y) => { const e = __foe(x, y); e.provoked = false; e.state = 'wander'; return e; };   // (a robot's form of no element, standing: tests/testfoe.js; the neutral ants it was are gone, 2026-12-11)
        globalThis.__ticks = (n) => { for (let i = 0; i < n; i++) { frame++; cardBattleTick(); } };
        globalThis.__live = (n) => { for (let i = 0; i < n; i++) _simStep(false); };
        globalThis.__walker = (x, y) => { const e = __ant(x, y); e.moveSpeed = e.baseMoveSpeed = 0.04; e.health = e.maxHealth = 1e6; e.canAct = false; return e; };
        globalThis.__nextTo = (u, t) => { const s = _cb.slots.get(t), o = _cbSq(u), H = cardHexRoom(), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== u).map(e => cardHexKey(e[1].x, e[1].y))), c = [];
            for (const [x, y] of cardHexNb(s.x, s.y)) { const k = cardHexKey(x, y); if (!taken.has(k) && H && H.keys.has(k) && facilitySeesFrom(x, y, s.x, s.y)) c.push([Math.hypot(x - o[0], y - o[1]), x, y]); }
            c.sort((p, q) => p[0] - q[0]); if (!c.length) return false; const [, x, y] = c[0]; _cb.slots.set(u, { x, y }); u.x = x; u.y = y; if (Number.isFinite(u.visualX)) { u.visualX = x; u.visualY = y; } return true; };
        globalThis.__foeBy = (t) => { const b = __walker(t.x + 1, t.y); _cb.foes.push(b); _cb.slots.set(b, { x: b.x, y: b.y }); __nextTo(b, t); return b; };
        // an enemy on a free hex of the room at hex distance d from t, as far from f as it can be (room for a push to move it; the layout is still a row)
        // u onto the free hex of the room (in sight of t) that scores highest by score(h) (a hex centre; -1: not this one), and snapped to it
        globalThis.__placeAt = (u, t, score) => { const H = cardHexRoom(), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== u).map(e => cardHexKey(e[1].x, e[1].y))), st = _cb.slots.get(t); let best = null, bd = -1;
            for (const k of H.keys) { const [q, r] = k.split(',').map(Number), h = cardHexAt(q, r); if (taken.has(k)) continue; const v = score(h); if (v > bd && facilitySeesFrom(h[0], h[1], st.x, st.y)) { bd = v; best = h; } }
            if (!best) return false; _cb.slots.set(u, { x: best[0], y: best[1] }); u.x = best[0]; u.y = best[1]; if (Number.isFinite(u.visualX)) { u.visualX = best[0]; u.visualY = best[1]; } return true; };
        globalThis.__hexOf = (u) => { const s = _cb.slots.get(u); return cardHex(s.x, s.y); };
        // an enemy at hex distance d from a and d + 1 from f, as far to the side of the line f→a as it can be (so a push on a, or on it, has room)
        globalThis.__foeAt = (a, f, d) => { const b = __walker(a.x + 1, a.y); _cb.foes.push(b); _cb.slots.set(b, { x: b.x, y: b.y }); const ha = __hexOf(a), hf = __hexOf(f), behind = [ha[0] + (ha[0] - hf[0]) * 3, ha[1] + (ha[1] - hf[1]) * 3];
            if (!__placeAt(b, a, h => __hexD(h, ha) === d && __hexD(h, hf) === d + 1 ? Math.hypot(h[0] - behind[0], h[1] - behind[1]) : -1)) __nextTo(b, a); return b; };
        globalThis.__snapTo = (e) => { const s = _cb.slots.get(e); if (s) { e.x = s.x; e.y = s.y; if (Number.isFinite(e.visualX)) { e.visualX = s.x; e.visualY = s.y; } e.kbVX = e.kbVY = 0; } };
        globalThis.__enSet = (f, els) => { _cb.en.on.set(f, els.slice()); };
        globalThis.__playOut = () => { for (let i = 0; i < 3000 && cardBattleActive() && (cardBattlePlaying() || (_cb.turn && _cb.turn.who === 'act')); i++) { __live(1); __snap(); } };
        globalThis.__toYou = () => { for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing); i++) { if (_cb.turn && _cb.turn.who === 'pick') instinctPick('energy'); __live(1); __snap(); } };
        globalThis.__hex = (e) => { const s = _cb.slots.get(e); return s ? cardHex(s.x, s.y) : null; };
        globalThis.__hexD = (p, q) => { const A = cardHexQR(p[0], p[1]), B = cardHexQR(q[0], q[1]), cube = k => { const x = k[0] - (k[1] - _cbHexOdd(k[1])) / 2, z = k[1]; return [x, -x - z, z]; }, u = cube(A), v = cube(B); return Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1]), Math.abs(u[2] - v[2])); };
        // the battle, the squad in it, the three enemies in a row from the follower under test
        globalThis.__arena = (who, bFar) => { __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; CARD_BATTLE.dealt = true; CARD_BATTLE.instinct = true; CARD_BATTLE.chance = true; CARD_BATTLE.plan = true; CARD_BATTLE.energy = true; CARD_BATTLE.deck = true;
            const forms = ['quillstone', 'thunderhead', 'jellyram']; followers.forEach((u, i) => { u.evolved = forms[i]; u.element = EVOLUTIONS[u.evolved].element; u.role = EVOLUTIONS[u.evolved].role; u._moltAt = -9999; energyFill(u); u.base = { hp: 20, defense: 10, attack: 14, speed: 12, specialAttack: 14, accuracy: 10, will: 24, resonance: 0 }; u.level = LEVEL_CAP; _applyFollowerLevel(u, true); u.health = u.maxHealth = 1e6; });
            energyReset(); energyAdd('fire', 4); energyAdd('electric', 3); energyAdd('ice', 2); deckReset(); const a = __walker(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const f = followers[who]; __nextTo(f, a); __snapTo(a); for (const u of followers) if (u !== f) { const ha = __hexOf(a), hf = __hexOf(f); if (!__placeAt(u, f, h => __hexD(h, hf) === 2 && __hexD(h, ha) === 3 ? 1 : -1)) __nextTo(u, f); } const b = __foeAt(a, f, 1), c = __foeAt(a, f, 2); if (bFar) { const hf = __hexOf(f); __placeAt(b, a, h => __hexD(h, hf) >= 5 ? 1 : -1); } for (const e of [a, b, c]) e.speciesName = 'dummy'; _cb.tc.hand = []; _cb.tc.pool = []; _cb.en.hand = []; return { f, foes: [a, b, c] }; };
        // the tallies: every status a card puts on an enemy (the game's own setters, wrapped), every push or pull it asks, as they happen
        globalThis.__T = null; globalThis.__snap = () => {};
        (function(){ const st = _cbTcStatus, pw = applyWeaken, ps = applySoak, push = cardBattlePush;
            _cbTcStatus = function(t, kind, turns) { const r = st.apply(this, arguments); const T = globalThis.__T; if (T && T.foes.indexOf(t) >= 0) T.st.push([T.foes.indexOf(t), kind, turns, !!r]); return r; };
            applyWeaken = function(t, frames, factor) { const r = pw.apply(this, arguments); const T = globalThis.__T; if (T && T.foes.indexOf(t) >= 0 && !T.inSt) T.raw.push([T.foes.indexOf(t), 'poison', frames / (CARD_BATTLE.turnSec * 60), !!r]); return r; };
            applySoak = function(t, frames) { const r = ps.apply(this, arguments); const T = globalThis.__T; if (T && T.foes.indexOf(t) >= 0) T.raw.push([T.foes.indexOf(t), 'soak', frames / (CARD_BATTLE.turnSec * 60), !!r]); return r; };
            cardBattlePush = function(t, dx, dy, tiles, to) { const r = push.apply(this, arguments); const T = globalThis.__T; if (T && T.foes.indexOf(t) >= 0) T.push.push([T.foes.indexOf(t), to ? 'pull' : 'push', tiles, !!r]); return r; };
        })();`);
    const CARDS = J('Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].tc)');
    const who = C => C.role === 'sniper' ? 1 : C.role === 'camper' ? 2 : 0;   // (the Brawler unless the card is a class's)
    // one round (or more) with the card, against the same round with none
    const trial = (id, o) => J(`(function(){ const id = ${JSON.stringify(id)}, o = ${JSON.stringify(o)}, C = id ? CARD_CHANCE[id] : null, N = CARD_BATTLE.turnSec * 60;
        const { f, foes } = __arena(o.who, !!(C && C.pull)); const [a, b, c] = foes;   /* (a pull: the second enemy out of the way, so the far one has a free hex to come to) */ if (o.toxic) f.element = 'toxic'; if (id) _cb.tc.hand = [id];
        const d0 = foes.map(e => _cbHexDist(f, e)), h0 = foes.map(__hex), hp0 = foes.map(e => e.health), tk0 = _cb.inst.ticks + _cb.inst.level * INSTINCT.perLevel;
        if (o.pre) { for (const [i, k, n] of o.pre) { if (k === 'poison') applyWeaken(foes[i], N * n, 0.6); else if (k === 'soak') applySoak(foes[i], N * n); else foes[i][k] = N * n; } }
        if (o.preSelf) { f.soaked = N; f.burning = N; const g = followers.find(u => u !== f && _cbHexDist(u, f) <= 1); if (g) g.slowed = N; }
        const en = ['fire', 'electric', 'core', 'ice', 'toxic', 'water', 'fire']; if (C && C.el) en.unshift(C.el, C.el, C.el); __enSet(f, en.slice(0, 7)); const en0 = cardBattleEnergyOf(f).length;
        const T = { foes, st: [], raw: [], push: [] }; globalThis.__T = T; globalThis.__snap = () => { for (const e of foes) __snapTo(e); };   /* (the enemies stand on their hexes: a body that drifted would re-square its hex and undo a push) */ let placed = null, say = '', paid = 0, linger = 0, washed = 0;
        if (C) { if (o.rnd !== undefined) CARD_BATTLE.deal.rnd = () => o.rnd; const before = _CB_HARM.map(k => a[k] || 0);
            placed = cardBattlePlay(f, 'chance', id, C.pull ? c : C.target || C.attack ? a : null);   /* (a pull on the far enemy: the near one has nowhere to come) */ say = _cb.say ? _cb.say.text : ''; CARD_BATTLE.deal.rnd = null; paid = en0 - cardBattleEnergyOf(f).length;
            if (C.linger) linger = _CB_HARM.reduce((s, k, i) => s + Math.max(0, (a[k] || 0) - before[i]) / N, 0);
            if (C.wash) washed = /(\\d+) STATUS/.exec(say) ? parseInt(/(\\d+) STATUS/.exec(say)[1]) : 0; }
        const rounds = o.rounds || 1, dmgR = []; let second = null, h1 = null;
        for (let r = 0; r < rounds; r++) { if (r > 0) { __enSet(f, en.slice(0, 7)); }
            if (!_cbSpent(f)) cardBattlePlay(f, 'basic', null, a); if (C && C.twice && r === 0) { const mv = evoMoveIds(followerMoveDef(f))[0]; second = cardBattlePlay(f, 'move', mv, a) ? mv : (cardBattlePlay(f, 'basic', null, a) ? 'basic' : null); }
            cardBattleEndTurn(); __playOut(); dmgR.push(foes.reduce((s, e, i) => s + (hp0[i] - e.health), 0)); if (r === 0) h1 = foes.map(__hex); __toYou(); }
        globalThis.__T = null; globalThis.__snap = () => {};
        const moved = foes.map((e, i) => h0[i] && h1[i] ? __hexD(h0[i], h1[i]) : 0), d1 = foes.map(e => _cbHexDist(f, e));
        return { who: unitTypeLabel(f), placed, say, paid, dmg: dmgR[dmgR.length - 1], dmgRounds: dmgR, st: T.st, raw: T.raw.filter(r => !T.st.some(s => s[0] === r[0] && s[1] === r[1] && Math.abs(s[2] - r[2]) < 1e-6)), push: T.push, moved, d0, d1, linger, washed, ticks: _cb.inst.ticks + _cb.inst.level * INSTINCT.perLevel - tk0, rounds, extra: f._cbExtra || 0, second }; })()`);
    const base = {}; for (const w of [0, 1, 2]) base[w] = trial(null, { who: w }); base.t = trial(null, { who: 2, toxic: true });
    const out = [], defs = J('CARD_CHANCE');
    for (const id of CARDS) {
        const C = defs[id], w = C.elOnly === 'toxic' ? 2 : who(C), o = { who: w };
        if (C.elOnly === 'toxic') o.toxic = true; if (C.cond === 'status' || C.linger) o.pre = [[0, 'soak', 2], [0, 'poison', 2]]; if (C.contagion) o.pre = [[0, 'poison', 2]]; if (C.cond === 'burned') o.pre = [[0, 'burning', 2]]; if (C.cond === 'slowed') o.pre = [[0, 'slowed', 2]];   /* (THE NEXT SET, 2026-12-06: FLASHPOINT on a burned enemy, SHATTER on a slowed one) */ if (C.wash) o.preSelf = true; if (C.virulent) o.rounds = C.virulent + 1;
        const runs = C.knock ? [Object.assign({ rnd: 0.1 }, o), Object.assign({ rnd: 0.9 }, o)] : [o];
        const R = runs.map(x => trial(id, x)), b = (C.elOnly === 'toxic' ? base.t : base[w]);
        if (C.cond === 'status') R.push(trial(id, { who: w }));   // (FESTER on an enemy with no status too)
        out.push({ id, name: C.name, el: C.el, cost: C.cost, own: !!C.own, role: C.role || null, who: R[0].who, runs: R.map((r, i) => ({ note: C.knock ? (i ? 'the roll high' : 'the roll low') : C.cond === 'status' ? (i ? 'no status on it' : 'a status on it') : null, placed: r.placed, say: r.say, paid: r.paid, dmg: r.dmg, base: b.dmg, extra: r.dmg - b.dmg * r.rounds, dmgRounds: r.dmgRounds, baseRounds: b.dmgRounds[0], second: r.second,
            statuses: (C.twice ? [] : r.st).filter(s => s[3]).map(s => ({ foe: s[0], kind: s[1], turns: s[2] })).concat((C.twice ? [] : r.raw).filter(s => s[3]).map(s => ({ foe: s[0], kind: s[1], turns: s[2] }))), refreshed: r.st.filter(s => !s[3]).length, pushes: (C.twice ? [] : r.push).filter(p => p[3]).map(p => ({ foe: p[0], how: p[1], hexes: p[2] })), moved: r.moved, dist: [r.d0, r.d1], linger: r.linger, washed: r.washed, ticks: r.ticks, rounds: r.rounds, secondAction: r.extra })) });
        process.stderr.write(id + ' ');
    }
    const build = /BUILD_VERSION = "([^"]+)"/.exec(rd('js/config.js'))[1];
    fs.writeFileSync(path.join(ROOT, 'design/tactic-trial.json'), JSON.stringify({ build, squad: 'Quillstone, Thunderhead, Jelly Ram at level 10, the cap (the balance trial\'s base); three standing ants in a row', base: { brawler: base[0].dmg, mage: base[1].dmg, technician: base[2].dmg }, cards: out }, null, 1) + '\n');
    console.log('\ndesign/tactic-trial.json written for build ' + build + '\n');
    console.log('| card | cost | who | paid | with the card | without | over | statuses (turns) | pushed/pulled (asked → moved) | ticks | note |\n|---|---|---|---|---|---|---|---|---|---|---|');
    for (const c of out) for (const r of c.runs) {
        const st = {}; for (const s of r.statuses) { const k = s.kind + ' ' + s.turns + 't'; st[k] = (st[k] || 0) + 1; } const stW = Object.entries(st).map(([k, n]) => k + ' ×' + n).join(', ') + (r.refreshed ? ' (+' + r.refreshed + ' refreshed)' : '') + (r.linger ? ' lengthened ' + r.linger + 't' : '') + (r.washed ? ' washed ' + r.washed : '');
        const pu = r.pushes.map(p => p.how + ' ' + p.hexes).join(', ') + (r.pushes.length ? ' → ' + r.moved.join('/') : '');
        console.log('| ' + c.name + ' | ' + c.cost + (c.own ? '!' : '') + ' | ' + c.who.toLowerCase() + ' | ' + r.paid + ' | ' + Math.round(r.dmg) + (r.rounds > 1 ? ' (' + r.rounds + ' rounds)' : '') + ' | ' + Math.round(r.base * r.rounds) + ' | ' + (r.extra >= 0 ? '+' : '') + Math.round(r.extra) + ' | ' + (stW || '—') + ' | ' + (pu || '—') + ' | ' + r.ticks + ' | ' + (r.note || '') + (r.second ? ' second order: ' + r.second + ' (its own effects not counted)' : '') + (r.placed ? '' : ' NOT PLACED: ' + r.say) + ' |');
    }
})();
