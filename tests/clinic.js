// HIT AND STAND'S CLINIC (js/clinic.js, view3d/clinicbots.js, design/props/models/clinic.js; docs/FACILITY-CIRCUIT.md §0, "HIT AND STAND, THE CHARACTER INTERVIEW"). ASKED (the owner, 2026-12-26, in
// question boxes): two robots in a clinic in The Underground, a mechanic and a medic, always arguing; "HIT AND STAND: rival advice"; the door opens with your first loss there; you hear them down the
// hall; a tip from the fight you lost and one about the rival who beat you; no new loss, they bicker and gossip; each calls the other a fraud in private; "line down the middle"; "Pair A"; then, the
// same day: "Yes, build HIT and STAND's clinic".
// Checked: the door shut and the room out of reach until a loss down there, then open for good; a real battle lost to each rival read into a true report; every element word of a tip held to the chart,
// every follower they name one of that rival's; the first visit word for word as the owner picked it; something new at each loss, the old ones again at a tap; credit after a win; the last word; the
// hall; the save, and a spoilt one; a battle you walk out of is no loss; the pair's bodies made with three.js itself; their pictures and the furniture there.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__at = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__tick = n => { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } };
        globalThis.__room = id => { const c = partyRoomCells(id); return c[c.length >> 1]; };
        /* a battle with a rival: two rounds of blows, then every one of yours goes down to its hits */
        globalThis.__truth = null; const fightEnd = clinicFightEnd; clinicFightEnd = function () { const F = _cb.foes.filter(f => f && !f.dead && f.health > 0); __truth = { low: F.length ? Math.round(Math.min(...F.map(f => f.health / f.maxHealth)) * 100) / 100 : null, hit: _cb.log.some(e => e.kind === 'hit' && !e.bad && e.dmg > 0) }; return fightEnd(); };   /* (the fight as it stood as it closed, to hold the report to) */
        globalThis.__league = id => { if (id !== 'snare') return; _fp.quests.league = Object.assign(QUEST_FRESH.league(), { metAt: 1, yesAt: 2, cleared: 'smash,blast,rig', brought: 'smash,blast,rig', builtAt: 3, doneAt: 4, nightAt: 5, egg: 'paid' }); leagueReset(); _lg.spoke = true; snareRobot().in = false; };   /* (SNARE, 2027-01-01: at his ring only once the underground league is open) */
        globalThis.__lose = (id, out) => { __league(id); [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth; });
            dialogueClear(); const r = circuitRobots().find(q => q.id === id), o = {}; __at(r.x + 1.5, r.y); __steps(5, () => false); for (let k = 0; k < 4 && !cardBattleActive(); k++) { (circuitHallPut(id), circuitChallenge(id, true)); if (!__steps(3000, __mine)) __steps(400, () => false); }
            if (!cardBattleActive()) return { no: true }; if (out) { cardBattleReset(); __steps(300, () => !circuitActive()); return { rep: _clv.fight, losses: r.losses }; }
            for (let n = 0; cardBattleActive() && n < 6; n++) { if (__mine()) { const f = _cbSquad()[0], a = _cb.foes.filter(_cbFoeOk)[0]; if (f && a) cardBattlePlay(f, 'basic', null, a); cardBattleEndTurn(); } const rd = _cb.round; __steps(4000, () => !cardBattleActive() || (__mine() && _cb.round > rd));
                if (n >= 1 && cardBattleActive()) { const F = _cb.foes.filter(_cbFoeOk); _cbSquad().slice().forEach((f, i) => { for (let k = 0; k < 6 && !f.dead && f.health > 0; k++) applyDamage(f, 1e6, F[i % F.length], F[0].element); }); }   /* (again till it is down: one hit takes a third of its health at most, and in the rounds between yours could win) */ __steps(400, () => !cardBattleActive()); }
            __steps(60, () => false); o.over = !cardBattleActive() && !circuitActive(); o.losses = r.losses; o.r = _cl.rec[id] && _cl.rec[id].r; o.truth = __truth; o.foes = circuitRobots().find(q => q.id === id).def.forms.join(); return o; };
        /* a loss, and all that comes of it without a step or a tap of yours: where you and your squad are set down, what is said, till the clinic speaks (or a while) */
        globalThis.__wake = id => { __league(id); const o = {}, down = cardBattleSquadDownHome, rm = u => (facilityRoomAt(u.x, u.y, _fp.F) || {}).id; let w = null; floatingTexts.length = 0; cardBattleSquadDownHome = function () { const r = down(), p = facilityPath(player.x, player.y, -201.5, 262), e = p && p[p.length - 1]; w = { room: rm(player), crystal: Math.hypot(player.x - crystal.x - 2, player.y - crystal.y) < 0.01, out: !!e && Math.hypot(e[0] + 201.5, e[1] - 262) < 1.5, word: floatingTexts.map(t => t.text).filter(t => /SQUAD IS DOWN/.test(t)).join() }; return r; };
            const l = __lose(id); cardBattleSquadDownHome = down; o.no = l.no; o.w = w; o.box = []; for (let i = 0; i < 1500; i++) { const L = dialogueLines()[0], t = L ? L.name + ': ' + L.text : ''; if (t && o.box[o.box.length - 1] !== t) o.box.push(t); if (dialogueCurrent() && dialogueCurrent().group === 'clinic') break; _simStep(false); }
            o.room = rm(player); o.squad = partyMembers().map(f => rm(f) + ':' + (f.health === f.maxHealth)).join(); o.open = _cl.open; return o; };
        /* the whole of a visit, a tap at a time: the lines as they are said */
        globalThis.__visit = () => { const said = []; __at(_clv.at[0], _clv.at[1] + 2); dialogueClear(); __tick(2); for (let i = 0; i < 40; i++) { const c = dialogueCurrent(); if (!c || c.group !== 'clinic') break; said.push(dialogueLines()[0].name.toLowerCase() + ': ' + dialogueLines()[0].text); if (c.choices) break; c.onTap(); } return said; };
        globalThis.__out = () => { dialogueClear(); __at(-201.5, 262); __tick(2); };`);
    if (!J(`followers.length >= 3 && typeof clinicState === 'function'`)) { console.log('  FAIL the harness'); process.exit(1); }

    group('THE DOOR');
    const PROPS = 'clinic_door,clinic_crack,clinic_table,clinic_bench,clinic_drums,clinic_cabinet,clinic_bed';
    check('the room is on the map with its furniture, each piece drawn, the one table on the line; shut: no way in from the channel or by the High Ledge Room, nobody seen, no voice', () => {
        const r = J(`(function(){ const o = {}, F = _fp.F, S = id => F.solids.find(s => s.id === 'sd_' + id); o.there = '${PROPS}'.split(',').filter(id => !S(id)).join(); o.kinds = '${PROPS}'.split(',').map(id => S(id).kind).filter(k => k !== 'secret_door' && PS_FAMILY[k] !== 'clinic').join();
            o.name = FACILITY_MAP.rooms.find(q => q.id === 'sd_ne_offices').label; const way = (x, y) => { const p = facilityPath(x, y, _clv.at ? _clv.at[0] : -191.5, 258.5); if (!p || !p.length) return false; const e = p[p.length - 1]; return Math.hypot(e[0] + 191.5, e[1] - 258.5) < 1.5; };
            clinicHere(); globalThis.__way = way; o.way = [way(-201.5, 258), way(-188.5, 266)].join(); o.view = clinicView(); o.states = facilityPropStates('sd_clinic_door').join(); o.st = facilityPropState('sd_clinic_door'); const n0 = floatingTexts.length; __at(-201.5, 258); __tick(400); o.voice = floatingTexts.length - n0; return o; })()`);
        same(r.there, '', 'missing'); same(r.kinds, '', 'not drawn'); ok(/clinic/i.test(r.name), 'its name: ' + r.name); same(r.way, 'false,false', 'shut'); same(r.view, null, 'nobody'); same(r.states, 'shut,open', 'the door\'s states'); same(r.st, null, 'as found'); same(r.voice, 0, 'quiet');
    });
    check('a battle you walk out of is no loss, and one lost upstairs is not theirs: the door stays shut', () => {
        const r = J(`(function(){ const o = __lose('brak', true); o.open = _cl.open; const c = circuitRobots().find(q => !/^sd_/.test(q.def.room)); o.up = clinicLost(c); o.open2 = _cl.open; return o; })()`);
        ok(!r.no, 'the battle'); same(r.open, false, 'after walking out'); same(r.up, false, 'upstairs'); same(r.open2, false, 'still shut');
    });

    group('A REAL LOSS');
    const L = {};
    check('lost to BRAK: the battle read into a report, each part of it true of the fight; both ways in open for good; the pair stand either side of the line', () => {
        const r = L.brak = J(`__lose('brak')`); ok(!r.no && r.over, 'the battle ended: ' + JSON.stringify(r)); ok(r.losses >= 1, 'the robot\'s own count'); const R = r.r;
        ok(R && R.t >= 2 && R.t < 12, 'rounds ' + JSON.stringify(R)); ok(R.first && ['QUILLSTONE', 'ROTSHARD', 'IGLOO SKATER'].includes(R.first.name) && R.first.at <= R.t, 'the first down'); ok(R.foe && R.foe.k > 0 && R.foe.k <= 1, 'who hurt most');
        same(R.weak && [R.weak.name, R.weak.el, R.weak.by].join(), 'QUILLSTONE,fire,ground', 'the one weak to GROUND'); same(R.f && R.f.k, r.truth.low, 'its creature nearest to going down, its share of health as the fight closed'); same(R.best !== null, r.truth.hit, 'yours that did most: one, unless every blow of yours missed (about 1 fight in 20 here)');
        const o = J(`(function(){ const o = { open: _cl.open, way: [__way(-201.5, 258), __way(-188.5, 266)].join(), st: [facilityPropState('sd_clinic_door'), facilityPropState('sd_clinic_crack')].join() }, V = clinicView(); o.v = V.map(q => q.clinic + (q.x < _clv.at[0] ? ' west' : ' east')).join(); o.free = V.every(q => facilityWalkable(q.x, q.y)); return o; })()`);
        same(o.open, true, 'open'); same(o.way, 'true,true', 'both ways'); same(o.st, 'open,open', 'drawn open'); same(o.v, 'hit west,stand east', 'each on its own side'); same(o.free, true, 'on free floor');
    });
    check('down the hall: until you come, their shouting, a few tiles ahead of you on your way there, bigger the nearer you are; never upstairs', () => {
        const r = J(`(function(){ const o = {}; dialogueClear(); floatingTexts.length = 0; __at(-201.5, 272); __tick(600); const T = floatingTexts.slice(); o.said = T.map(t => t.text).join('|'); const P = [player.x, player.y], C = _clv.at; o.ahead = T.every(t => Math.hypot(t.x - P[0], t.y - P[1]) < 10); o.small = T[0].size; floatingTexts.length = 0; __at(-201.5, 258); __tick(300); o.big = floatingTexts[0] && floatingTexts[0].size;
            floatingTexts.length = 0; __at(0, 20.8); __tick(600); o.up = floatingTexts.filter(t => /SWING|Sit|HARDER|No\\.|SITTING/.test(t.text)).length; return o; })()`);
        ok(/^ONE MORE SWING!\|No\./.test(r.said), 'the words: ' + r.said); ok(r.ahead, 'ahead of you'); ok(r.big > r.small, 'bigger nearer: ' + r.small + ' then ' + r.big); same(r.up, 0, 'upstairs');
    });

    group('YOU WAKE IN THE CLINIC');
    check('a loss in The Underground sets you down in the clinic (the owner, 2026-12-27: "whenever you lose [...] a fight in Underground, you teleport to the clinic"), your squad back beside you at full health, a way out; the rival has its last word, then HIT starts on you by himself; a loss upstairs: the Crystal, as ever', () => {
        J(`(globalThis.__keep = JSON.parse(JSON.stringify(clinicSave())), clinicApply(null), 1)`);
        const u = J(`__wake('carrier_fire')`); same([u.no, u.w.crystal, u.open].join(), ',true,false', 'upstairs: the Crystal, the clinic shut'); ok(/BACK TO THE CRYSTAL/.test(u.w.word), u.w.word); ok(!u.box.some(l => /^(HIT|STAND)/.test(l)), 'upstairs, the clinic speaks: ' + u.box.join(' / '));
        for (const [id, nm] of [['brak', 'BRAK'], ['suds', 'SUDS'], ['gravel', 'GRAVEL'], ['salvage', 'SIR SALVAGE'], ['snare', 'SNARE'], ['outofoffice', 'OUT OF OFFICE']]) { const r = J(`(clinicApply(null), __wake('${id}'))`); same([r.no, r.w && r.w.room, r.w && r.w.crystal, r.w && r.w.out, r.open].join(), ',sd_ne_offices,false,true,true', nm + ': the clinic, not the Crystal, a way out, open'); ok(/YOU WAKE IN THE CLINIC/.test(r.w.word), r.w.word);
            same(r.room, 'sd_ne_offices', nm + ': still there'); same(r.squad, 'sd_ne_offices:true,sd_ne_offices:true,sd_ne_offices:true', nm + ': the squad'); same(r.box.map(l => l.split(':')[0]).join(), nm + (id === 'snare' ? ',SIDE QUEST' : '') + ',HIT', nm + ': who speaks (SIDE QUEST calls SNARE\'s fights: js/snare.js)'); ok(/One more swing! ONE!/.test(r.box[r.box.length - 1]), r.box.join(' / ')); }
    });
    check('a loss while their last visit was half heard: they talk about the new fight, not the old one', () => {
        const r = J(`(function(){ clinicApply(null); __wake('brak'); dialogueCurrent().onTap(); const o = { talk: !!_clv.talk, w: __wake('suds') }; o.last = _cl.last; o.v = __visit(); clinicApply(__keep); __at(-201.5, 262); dialogueClear(); _clv.lastWord = null; return o; })()`);
        ok(r.talk, 'half heard'); same(r.last, 'suds', 'the last loss'); ok(r.v.some(l => /SUDS|HYDRA STONE|SOAKED/.test(l)) && !r.v.some(l => /BRAK|DUSTJAW|SINKHOLE/.test(l)), r.v.join('\n'));
    });

    group('THE VISITS');
    let first = null;
    check('the first: THE REPLAY word for word as the owner picked it, the vow, no charge, then two from the fight and two about BRAK; every blank filled', () => {
        first = J(`__visit()`); same(first.slice(0, 5).join(' / '), 'hit: One more swing! ONE! / stand: There was no one left to swing. / hit: Details! / stand: ...We have a visitor. / hit: Good! YOU tell him!', 'the replay');
        ok(/No charge/.test(first[5]) && /vow/.test(first[5]), 'the vow: ' + first[5]); same(first.length, 11, 'how many: ' + first.join('\n')); same(first.slice(6, 10).map(l => l.split(':')[0]).join(), 'hit,stand,hit,stand', 'by turns'); ok(!first.some(l => /[{}]|undefined|null|NaN/.test(l)), 'a blank left: ' + first.join('\n'));
        const F = J(`_cl.rec.brak.r`); ok(first.slice(6, 8).some(l => l.includes(F.best) || l.includes(F.first.name) || l.includes(F.weak.name)), 'from the fight');
    });
    check('walk off and they fight for the last word; back with no new loss: gossip, and the old tips again at a tap on the rival', () => {
        const r = J(`(function(){ const o = {}; floatingTexts.length = 0; __out(); __tick(500); o.last = floatingTexts.filter(t => t.world).map(t => t.text).join('|'); o.back = __visit(); const c = dialogueCurrent(); o.ch = c && c.choices ? c.choices.map(q => q.label).join() : ''; c.choices[0].fn(); o.again = []; for (let i = 0; i < 12; i++) { const q = dialogueCurrent(); if (!q || q.group !== 'clinic') break; o.again.push(dialogueLines()[0].text); q.onTap(); } return o; })()`);
        same(r.last, 'HIT HARDER!|Live longer.|HARDER!|Longer.|HARDER!!', 'the last word'); same(r.back.length, 3, 'a word and the question: ' + r.back.join('\n')); ok(/SNARE/.test(r.back[0]), 'gossip on a holder'); same(r.ch, 'BRAK,NOTHING', 'whom to hear of'); same(r.again.join('\n'), first.slice(6, 10).map(l => l.replace(/^\w+: /, '')).join('\n'), 'the same tips');
    });
    check('a second loss to BRAK: a new argument, not one tip said before', () => {
        const l = J(`__lose('brak')`); ok(!l.no, 'the battle'); const v = J(`(__out(), __visit())`); ok(/BRAK AGAIN/.test(v[0]), 'the argument: ' + v[0]); same(v.length, 6, 'how many: ' + v.join('\n')); const old = first.slice(6, 10); ok(!v.some(q => old.includes(q)), 'said before: ' + v.filter(q => old.includes(q)).join());
    });
    check('SUDS, GRAVEL, SIR SALVAGE, SNARE and OUT OF OFFICE: each its own argument and tips, only of the rival you lost to', () => {
        for (const [id, own, nm] of [['suds', /BATHWATER/, 'SUDS'], ['gravel', /CHEWED/, 'GRAVEL'], ['salvage', /SPARE PARTS/, 'SIR SALVAGE'], ['snare', /STRING/, 'SNARE'], ['outofoffice', /VACATION/, 'OUT OF OFFICE']]) { const l = J(`__lose('${id}')`); ok(!l.no && l.r, id + ': the battle'); const v = J(`(__out(), __visit())`); ok(own.test(v[0]), nm + ': ' + v[0]); const rest = ['BRAK', 'SUDS', 'GRAVEL', 'SIR SALVAGE', 'SNARE', 'OUT OF OFFICE'].filter(n => n !== nm); ok(!v.some(q => rest.some(n => q.includes(n))), 'another rival: ' + v.join('\n')); ok(!v.some(q => /[{}]|undefined/.test(q)), 'a blank left'); }
        same(J(`(__out(), __visit(), dialogueCurrent().choices.map(q => q.label).join())`), 'BRAK,SUDS,GRAVEL,SIR SALVAGE,SNARE,OUT OF OFFICE,NOTHING', 'all six to hear again');
    });
    check('beat one they advised you on and both take the credit, once; a rival they never spoke of, none', () => {
        const r = J(`(function(){ const o = {}, b = circuitRobots().find(q => q.id === 'brak'); o.none = clinicWon(circuitRobots().find(q => !_cl.rec[q.id])); o.won = clinicWon(b); __out(); o.v = __visit(); __out(); o.v2 = __visit(); o.twice = clinicWon(b); return o; })()`);
        same(r.none, false, 'not advised'); same(r.won, true, 'advised'); ok(/You beat BRAK! That was MY tip/.test(r.v[0]) && /because you were still standing/.test(r.v[1]), 'the credit: ' + r.v.join('\n')); ok(!r.v2.some(l => /You beat BRAK/.test(l)), 'once'); same(r.twice, false, 'not again without a new loss');
    });
    check('in private each calls the other a fraud; not while they have a loss to talk over', () => {
        const r = J(`(function(){ const o = {}; o.h = clinicPrivate('hit'); o.hs = dialogueLines()[0].text; dialogueClear(); o.s = clinicPrivate('stand'); o.ss = dialogueLines()[0].text; dialogueClear(); const n = _cl.n; _cl.n++; o.busy = clinicPrivate('hit'); _cl.n = n; return o; })()`);
        ok(r.h && /STAND/.test(r.hs) && /FRAUD/.test(r.hs), r.hs); ok(r.s && /HIT/.test(r.ss) && /fraud/.test(r.ss), r.ss); same(r.busy, false, 'busy');
    });

    group('THE TIPS ARE TRUE');
    check('every element a tip names is as hard, or as soft, on that rival\'s creatures as it says; no strong one left out; every creature named is that rival\'s', () => {
        const T = J('CLINIC_LINES.rival'), info = J(`Object.fromEntries(clinicRivals().map(id => [id, { forms: CIRCUIT.robots.find(q => q.id === id).forms.map(f => EVOLUTIONS[f].name.toUpperCase()) }]))`);
        const chart = J(`Object.fromEntries(clinicRivals().map(id => [id, Object.fromEntries(ELEMENTS.map(e => [e.label, getElementMultiplier(e.id, CIRCUIT.robots.find(q => q.id === id).style)]))]))`), labels = J('ELEMENTS.map(e => e.label)');
        // SNARE (2027-01-01) sends three elements, so his tips name a creature with each: every pair as the chart has it
        { const S = T.snare, F = J(`CIRCUIT.robots.find(q => q.id === 'snare').forms.map(f => [EVOLUTIONS[f].name.toUpperCase(), EVOLUTIONS[f].element])`), m = (l, n) => J(`getElementMultiplier(ELEMENTS.find(e => e.label === '${l}').id, '${F.find(f => f[0] === n)[1]}')`), hard = S.hit.find(t => /go in HARD/.test(t)), mix = S.hit.find(t => /SOFT/.test(t)); same((hard.match(/(\w+) for (\w+)/g) || []).length, 3, 'one for each: ' + hard); for (const [, l, n] of hard.matchAll(/(\w+) for (\w+)/g)) ok(m(l, n) > 1, l + ' on ' + n); const q = mix.match(/^(\w+) hits (\w+) HARD and (\w+) SOFT/); ok(q && m(q[1], q[2]) > 1 && m(q[1], q[3]) < 1, mix);
            same(J('[SNARE.wires, SNARE.feel].join()'), '3,2', 'three wires, felt from two'); ok(/Three wires/.test(S.stand[0]) && /two hexes/.test(S.stand[2]), 'and said so'); }
        for (const id of Object.keys(T).filter(q => q !== 'snare')) { const own = J(`CIRCUIT.robots.find(q => q.id === '${id}').style`).toUpperCase().replace('BLOSSOM', 'BLOOM'), hard = T[id].hit.find(t => /HARD/.test(t) && /is all/.test(t)), soft = T[id].hit.find(t => /SOFT/.test(t)); ok(hard && soft, id + ': its two element tips');
            const words = t => labels.filter(l => new RegExp('\\b' + l + '\\b').test(t.replace(/is all \w+!/, ''))); const H = words(hard), S = words(soft); ok(new RegExp('is all ' + own + '!').test(hard), id + ' is all ' + own);
            const strong = labels.filter(l => chart[id][l] > 1), weak = labels.filter(l => chart[id][l] < 1); same(H.slice().sort().join(), strong.sort().join(), id + ': hits harder'); ok(S.length >= 2 && S.every(l => weak.includes(l)), id + ': hits soft ' + S + ' of ' + weak);
            const named = [...new Set(T[id].hit.concat(T[id].stand).join(' ').match(/DUSTJAW|ADOBE|DUST FEELER|HYDRA STONE|TIDESTRIDER|DIVEPOD|GRINDSTONE|CAPSTONE|AMBERLASH|DEADWEIGHT|SILVERHOOD|ACCELERATOR BUG|SUNDEW|THORNWHIP|STONEPETAL/g) || [])]; ok(named.length && named.every(n => info[id].forms.includes(n)), id + ' names ' + named + ', sends ' + info[id].forms); }
    });
    check('the rules they tell are the game\'s: SOAKED one time in four, slowed walks fewer hexes, SINKHOLE takes those touching, CAPSTONE stores, AMBERLASH is not picked, GRINDSTONE heals; every robot down there has its lines', () => {
        const src = f => rd(f); same(J('SOAKED.turnChance'), 0.25, 'soaked'); ok(J('ROCK_MOVES.chew') > 0 && J('ROCK_MOVES.charge.each') > 0, 'the chew and the charge'); ok(/touching/i.test(src('js/groundmoves.js')), 'sinkhole'); ok(/JUST A ROCK/.test(src('js/rockmoves.js')) && /a turn without attacking stores power, its next beam hits harder/.test(src('js/rockmoves.js')) && /each time it chews an enemy it heals/.test(src('js/rockmoves.js')), 'the rock three');
        ok(J('METAL_MOVES.speed.each > 0 && METAL_MOVES.wound > 1 && METAL_MOVES.near.more > 0') && J(`METAL_MOVES.ult.silverhood === 'everyone'`), 'the metal three: DEADWEIGHT\'s speed, SILVERHOOD\'s wounds, ACCELERATOR BUG\'s neighbours, a knife for everyone');
        const down = J(`CIRCUIT.robots.filter(q => /^sd_/.test(q.room || '')).map(q => q.id).join()`); same(down, J('clinicRivals().join()'), 'a robot of The Underground without its lines');
    });
    check('three tips about each rival from each of them, six bits of gossip and none on how to beat a holder; the words plain: no dash, no code', () => {
        const T = J('CLINIC_LINES'); for (const id of Object.keys(T.rival)) same([T.rival[id].hit.length, T.rival[id].stand.length].join(), '3,3', id); const G = T.gossip.flat().map(q => q[1]).join(' '); for (const n of ['SNARE', 'SURGE', 'GRAFT']) ok(G.includes(n), n); ok(!/weak|beat (SNARE|SURGE|GRAFT)|ELECTRIC|TOXIC|SURGE is/.test(G), 'a hint'); ok(!/[\u2013\u2014]|\\u/.test(JSON.stringify(T)), 'a dash');
    });

    group('THE SAVE');
    check('all of it kept: the door, what was heard, the reports, the turns; a game from before it, or a spoilt one, starts it shut or drops the bad part', () => {
        const r = J(`(function(){ const flat = v => v && typeof v === 'object' && !Array.isArray(v) ? '{' + Object.keys(v).sort().map(k => k + ':' + flat(v[k])).join() + '}' : JSON.stringify(v); const o = {}, a = flat(clinicState()), s = JSON.parse(JSON.stringify(facilitySaveCollect())).clinic; clinicApply(null); o.fresh = [_cl.open, _cl.n].join(); clinicApply(s); o.same = flat(clinicState()) === a; if (!o.same) o.diff = [a, flat(clinicState())];
            o.bad = [5, 'x', [], {}, { n: -3 }, { n: 2, rec: 7, l: 'nobody', cr: 'x', i: { a: 1 } }, { n: 1, l: 'brak', rec: { brak: { n: 1, r: { t: 'x', f: { name: 5 }, weak: { name: '<b>', el: 'cheese', by: 'fire' } }, h: 'zz', s: [], k: 1e99 } } }].map(d => { try { clinicApply(d); const v = _cl.open ? clinicVisit() : []; return !_cl.open || (v.length && !v.some(l => /undefined|NaN|\\{/.test(l[1]))) ? 1 : 0; } catch (e) { return String(e.message); } }).join(); clinicApply(s); return o; })()`);
        const o = J(`(function(){ const s = JSON.parse(JSON.stringify(facilitySaveCollect())).clinic, at = u => (facilityRoomAt(u.x, u.y, _fp.F) || {}).id, f = followers[0], x = f.x, y = f.y, o = {}; __at(..._clv.at.map((v, i) => v + 2 * i)); f.x = -190; f.y = 256; o.in = [at(player), at(f)].join(); clinicApply(null); __tick(1); o.out = [at(player), at(f)].join(); o.apart = Math.hypot(player.x - f.x, player.y - f.y) > 0.8;
            __at(..._clv.at.map((v, i) => v + 2 * i)); clinicApply(s); __tick(1); o.stay = at(player); __at(-201.5, 262); f.x = x; f.y = y; return o; })()`); same(o.in, 'sd_ne_offices,sd_ne_offices', 'inside'); ok(!/ne_offices|ne_crack|ne_door|undefined/.test(o.out), 'saved in the old office, set down outside the shut door: ' + o.out); ok(o.apart, 'not on one another'); same(o.stay, 'sd_ne_offices', 'with the door open, left where they were');
        same(r.fresh, 'false,0', 'a game before it'); ok(r.same, 'as it was: ' + JSON.stringify(r.diff || '')); same(r.bad, '1,1,1,1,1,1,1', 'the spoilt ones');
    });

    group('THE LOOK');
    check('the pair (the owner: "HIT wide, STAND tall", "Pair A"; view3d/clinicbots.js), made with three.js itself: both stand on the floor, HIT wider than tall, STAND taller than HIT; HIT\'s lid flaps while he shouts and he steps while he walks; STAND moves less', () => {
        const c = vm.createContext({ console, Math, Float32Array, Uint16Array, Uint32Array }); c.window = c.self = c.globalThis = c; vm.runInContext(rd('vendor/three.min.js'), c); vm.runInContext('var T = THREE, PI = Math.PI;', c);
        vm.runInContext('function cbox(w, h, d, b, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }', c); vm.runInContext(rd('view3d/clinicbots.js'), c);
        const r = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const o = {}, box = B => { const b = new T.Box3().setFromObject(B.holder); return [b.min.y, b.max.y, b.max.x - b.min.x]; }; const H = view3dHit(T), S = view3dStand(T); o.h = box(H); o.s = box(S);
            const most = (B, talk, walk) => { let m = 0; for (let f = 0; f < 200; f++) { B.tick(f, walk ? f * 0.03 : 0, talk); for (const g of B.moving) m = Math.max(m, Math.abs(g.rotation.x), Math.abs(g.rotation.z)); } return m; }; const feet = (B, w) => { let m = 0; for (let f = 0; f < 200; f++) { B.tick(f, w ? f * 0.03 : 0, 0); m = Math.max(m, B.moving[1].position.y, B.moving[2].position.y); } return m; };
            o.still = most(H, 0, 0); o.loud = most(H, 1, 0); o.stand = most(S, 1, 0); o.feet = [feet(H, 1) > 0.05, (H.tick(0, 9), feet(H, 0) < 0.05)].join(); return o; })())`, c));
        ok(Math.abs(r.h[0]) < 0.03 && Math.abs(r.s[0]) < 0.03, 'on the floor: ' + r.h[0] + ', ' + r.s[0]); ok(r.s[1] > 1.2 && r.s[1] < 1.5 && r.s[1] > r.h[1], 'STAND the taller: ' + r.s[1] + ' to ' + r.h[1]); ok(r.h[2] > 1.1 && r.h[2] > r.s[2] * 1.5, 'HIT the wider: ' + r.h[2] + ' to ' + r.s[2]); ok(r.loud > r.still + 0.2, 'the lid'); ok(r.stand < r.loud, 'STAND hardly moves'); ok(/^true/.test(r.feet), 'he steps');
    });
    check('the view draws them where the clinic has them, their pictures are in the talking box, their room has its furniture', () => {
        ok(/view3dHit\(T\) : view3dStand\(T\)/.test(rd('view3d/gameview.js')) && /clinicView\(\)/.test(rd('view3d/gamemap.js')) && /clinicbots\.js/.test(rd('tools/view3d.js')), 'the view'); for (const f of ['img/hud/robot-hit.png', 'img/hud/robot-stand.png', 'img/props/clinic.png']) ok(fs.existsSync(path.join(ROOT, f)), f); ok(/robot-hit\.png/.test(rd('js/dialogue.js')) && /robot-stand\.png/.test(rd('js/dialogue.js')), 'the talking box');
        same(J(`Object.keys(PROP_ATLAS.clinic.cells).join()`), 'clinic_door.1x3.shut,clinic_door.1x3.open,clinic_table.2x1,garage_bench.3x1,garage_drums,ward_cabinet.2x1,ward_bed.2x1', 'the furniture');
    });
    failLoudExit(failures);
})().catch(failLoudCatch);
