// THE DAMAGE SYSTEM (docs/COMBAT.md §7; js/damage.js, js/helpers.js applyDamage, js/levels.js _applyFollowerLevel).
// ASKED (the owner, 2026-11-02): six damage types; each race and each follower subclass weak to some (×1.3), resisting some (×0.7); "every single one of their
// attacks is half special and half physical ... And special attack is basically elemental damage." Every rule below is the owner's (docs/COMBAT.md §7.2 to §7.8):
//   THE TABLES    the six types, the race chart, the subclass chart, every form's attacks, the retired forms
//   THE SPLIT     a follower's hit is its number × (½ ATK + ½ SP.ATK), an Elemental attack ¼ and ¾; SP.ATK lifts only the elemental part; the retune keeps a class's average
//   THE ROWS      the physical part by its type, the elemental part by Elemental and the element triangle; ice on core: the elemental part does nothing
//   THE STATS     evolving raises SP.ATK too; each form's lean
//   THE OTHERS    an enemy's hit (half and half when it has an element), a clone's bite, the player's hits
//   THE WORDS     a word for each part that met a weakness or a resistance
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
function near(a, b, m, eps) { if (!(Math.abs(a - b) <= (eps || 1e-6))) throw new Error(`${m}: expected ${b}, got ${a}`); }
function sameJSON(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({})); vm.runInContext(FOE, context);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // a stand-in follower (the numbers are what dmgApply reads) and a stand-in target (a race, an element, or neither)
    run(`globalThis.__src = (o) => Object.assign({ isFollower: true, role: 'brawler', element: 'fire', evolved: 'quillstone', stats: { attack: 20, specialAttack: 10 } }, o || {});
         globalThis.__tgt = (o) => Object.assign({ x: 0, y: 0 }, o || {});
         globalThis.__noWords = () => { floatingTexts.length = 0; };`);

    // ENERGY POWER (js/energy.js, build 2026-11-13y) is checked on its own first; the rest of this suite is the damage system at the baseline, ONE card of its element (power 1), as it was before the rule
    group('ENERGY POWER: an evolved follower\'s cards of its own element scale the ELEMENTAL part of its hits (the owner, 2026-11-13: 25 / 100 / 125 / 150%; "Hit damage only")');
    check('with none, one, two and three cards of its element the elemental part of an everyday hit and of a move is 0.25, 1, 1.25 and 1.5 of the baseline and the physical part does not move; a card of another element adds nothing; an Ultimate\'s hit (a special) is not scaled; an unevolved follower is not scaled', () => {
        const r = J(`(function(){ spawnFollowerAtCrystal('fire', 'brawler'); const f = followers[followers.length - 1]; f.evolved = 'quillstone'; f.level = 20; _applyFollowerLevel(f, true);
            const mk = () => { const p = __foe(5, 5, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.health = p.maxHealth = 1e9; return p; };
            const split = (cards, hit) => { f.energy = cards; return dmgApply(mk(), 20, f, 'fire', hit); };   /* (what lands on an ant: its physical part x its row, plus its elemental part x the power x the ant's Elemental row) */
            const o = {};
            o.main = [[null, null, null], ['fire', null, null], ['fire', 'fire', null], ['fire', 'fire', 'fire']].map(c => split(c, DMG_HIT_MAIN)); o.alt = [[null, null, null], ['fire', null, null], ['fire', 'fire', null], ['fire', 'fire', 'fire']].map(c => split(c, DMG_HIT_ALT));
            o.other = split(['ice', 'ice', 'ice'], DMG_HIT_MAIN); o.mixed = split(['fire', 'ice', 'ice'], DMG_HIT_MAIN); o.special = [split([null, null, null], DMG_HIT_SPECIAL), split(['fire', 'fire', 'fire'], DMG_HIT_SPECIAL)];
            delete f.evolved; f.energy = ['fire']; o.egg = energyPower(f); followers.splice(followers.indexOf(f), 1); actors = actors.filter(a => a !== f); return o; })()`);
        // the hit is P + k x E for a power k: so from none (0.25) to one (1), two (1.25) and three (1.5) cards it grows by 0.75 E, 1 E and 1.25 E
        for (const [nm, T] of [['everyday', r.main], ['a move', r.alt]]) { const E = (T[1] - T[0]) / 0.75; ok(E > 0, nm + ': a card of its element added nothing: ' + T); near(T[2] - T[0], E, nm + ', two cards', 1e-6); near(T[3] - T[0], 1.25 * E, nm + ', three cards', 1e-6); ok(T[0] - 0.25 * E > 0, nm + ': no physical part left: ' + T); }
        near(r.other, r.main[0], 'three ICE cards on a FIRE form gave power', 1e-9); near(r.mixed, r.main[1], 'one FIRE and two ICE cards: one card\'s power', 1e-9);
        near(r.special[0], r.special[1], 'an Ultimate\'s hit was scaled', 1e-9); ok(r.egg === 1, 'an unevolved follower\'s power: ' + r.egg);
    });
    run('energyPower = () => 1;');   // (from here on: the baseline)

    group('THE TABLES (docs/COMBAT.md §7.2, §7.3, §7.4, §7.8)');
    check('six damage types', () => sameJSON(J('DMG_TYPES'), ['slashing', 'piercing', 'projectile', 'crushing', 'earthquake', 'elemental'], 'the types'));
    check('the subclass chart: two weaknesses and two resistances each, as drafted and approved', () => {
        const S = J('DMG_SUBCLASS');
        sameJSON(S.spinelegged, { weak: ['crushing', 'earthquake'], resist: ['slashing', 'piercing'] }, 'spine-legged (the Crustacean, renamed)');
        sameJSON(S.mollusk, { weak: ['slashing', 'piercing'], resist: ['crushing', 'earthquake'] }, 'mollusk');
        sameJSON(S.elemental, { weak: ['earthquake', 'projectile'], resist: ['slashing', 'piercing'] }, 'elemental');
        sameJSON(S.drone, { weak: ['crushing', 'elemental'], resist: ['piercing', 'projectile'] }, 'drone');
        sameJSON(S.jelly, { weak: ['slashing', 'elemental'], resist: ['crushing', 'projectile'] }, 'jelly');
        sameJSON(S.golem, { weak: ['crushing', 'earthquake'], resist: ['piercing', 'projectile'] }, 'golem ("cracked by force", the owner, 2026-12-25)');
    });
    check('every form in the game has its attacks; every retired form maps to a form that is not retired', () => {
        const r = J(`(function(){ const miss = [], bad = []; for (const k in EVOLUTIONS) { const d = EVOLUTIONS[k]; if (d.legacy) { const to = DMG_RETIRED[k]; if (!to || !EVOLUTIONS[to] || EVOLUTIONS[to].legacy) bad.push(k); } else if (!DMG_FORM[k]) miss.push(k); } return { miss, bad }; })()`);
        sameJSON(r, { miss: [], bad: [] }, 'missing forms, bad retired maps');
    });
    check('the followers\' attack table (§7.4): main and alternate types of all eighteen forms', () => {
        const T = J(`(function(){ const o = {}; for (const k in DMG_FORM) o[k] = [dmgFormType({ evolved: k, role: EVOLUTIONS[k].role }, 'main'), dmgFormType({ evolved: k, role: EVOLUTIONS[k].role }, 'alt')]; return o; })()`);
        const want = { quillstone: ['piercing', 'projectile'], maw: ['slashing', 'piercing'], staticorb: ['crushing', 'piercing'], seeper: ['slashing', 'earthquake'], mimic: ['slashing', 'earthquake'],
            thunderhead: ['elemental', 'elemental'], voidstar: ['elemental', 'elemental'], embercowl: ['elemental', 'elemental'], rimestar: ['projectile', 'projectile'], hornshell: ['projectile', 'elemental'],
            rotshard: ['projectile', 'elemental'], thermite: ['piercing', 'crushing'], blightspider: ['piercing', 'elemental'], hovershell: ['crushing', 'earthquake'], igloo: ['crushing', 'elemental'] };
        for (const k in want) sameJSON(T[k], want[k], k);
        sameJSON([T.jellyram[0], T.hammerslug[0], T.gooproxy[0]], ['crushing', 'piercing', 'crushing'], 'the Core\'s and the Flux\'s mains');
    });
    check('THE FOUR TYPES PER ELEMENT (the owner, 2026-11-13: "each damage type, represented like piercing, slashing, crushing and magic or elemental"; builds 2026-11-13j and k): each element\'s forms cover the four among their main and alternate attacks, EXCEPT these gaps, left until the owner says where each goes (Jelly Ram\'s ram, Thermite\'s spikes, Goo Proxy\'s slam and Seeper\'s eruption were put back to what they were: "you can change"): core Slashing, fire Slashing, flux Piercing, toxic Crushing, blossom Slashing; WATER since stage 3 (its second attacks Slashing, Elemental, Piercing: docs/WATER-LINE.md). ONE EXCEPTION, THE OWNER\'S OWN (2026-12-11, asked with the exception named in the option: docs/GROUND-LINE.md §3.5): GROUND has no Slashing attack, and since DUSTJAW\'s bite became a Crushing hood chomp (the owner, 2026-12-29) no Piercing one (js/damage.js DMG_NO_TYPE)', () => {
        const r = J(`(function(){ const m = {}; for (const k of Object.keys(EVOLUTIONS)) { const d = EVOLUTIONS[k]; if (d.legacy || !d.role) continue; const t = DMG_FORM[k]; (m[d.element] = m[d.element] || new Set()).add(t.main).add(t.alt); if (t.extra) m[d.element].add(t.extra); } const o = [], skipped = []; for (const e of Object.keys(m).sort()) for (const x of ['slashing', 'piercing', 'crushing', 'elemental']) if (!m[e].has(x)) ((DMG_NO_TYPE[e] || []).indexOf(x) >= 0 ? skipped : o).push(e + ' ' + x); return { o, skipped, no: DMG_NO_TYPE }; })()`);
        sameJSON(r.o.filter(x => /^rock /.test(x)), ['rock piercing'], 'ROCK, with its everyday attacks only (docs/ROCK-LINE.md §7), has no Piercing attack: its second attacks are not built');
        sameJSON(r.o.filter(x => /^metal /.test(x)), ['metal crushing', 'metal elemental'], 'METAL has no Elemental attack, and Crushing only in its Ultimate, SKY DROP (docs/METAL-LINE.md: chain Slashing, knives and prongs Piercing)');
        r.o = r.o.filter(x => !/^(rock|metal) /.test(x)); ok(r.o.join() === '', 'an element lacks a type (the five gaps were filled by the extra attacks, builds 2026-11-13v and w): ' + r.o.join());
        sameJSON(r.no, { ground: ['slashing', 'piercing'] }, 'the cells left out on purpose'); sameJSON(r.skipped, ['ground slashing', 'ground piercing'], 'GROUND has neither (were one of its forms given such an attack, the table is out of date)');
    });
    check('an element special is Elemental for everyone; an egg hits with its scythe legs (Slashing), an egg Mage\'s shot is a shot', () => {
        ok(J(`dmgFormType({ evolved: 'maw', role: 'brawler' }, 'special')`) === 'elemental', 'special');
        ok(J(`dmgFormType({ role: 'brawler' }, 'main')`) === 'slashing', 'egg brawler');
        ok(J(`dmgFormType({ role: 'camper' }, 'main')`) === 'slashing', 'egg technician');
        ok(J(`dmgFormType({ role: 'sniper' }, 'main')`) === 'projectile', 'egg mage shot');
    });
    check('a retired form copies its replacement (BUNKER BLOOM as QUILLSTONE, PETAL BLAZE Elemental; REAVER as THUNDERHEAD), its row too', () => {
        ok(J(`dmgFormType({ evolved: 'bloom', role: 'brawler' }, 'main')`) === 'piercing', 'bloom main');
        ok(J(`dmgFormType({ evolved: 'bloom', role: 'brawler' }, 'alt')`) === 'elemental', 'PETAL BLAZE');
        ok(J(`dmgFormType({ evolved: 'reaver', role: 'sniper' }, 'main')`) === 'elemental', 'reaver');
        ok(J(`dmgSubclass({ evolved: 'caldera' })`) === 'spinelegged', 'caldera takes SEEPER\'s subclass');
        ok(J(`dmgLean({ evolved: 'halo' })`) === 2, 'CINDER HALO takes EMBER HOOD\'s lean');
    });

    group('THE SPLIT (docs/COMBAT.md §7.6)');
    check('a half-and-half attack: the elemental share of the hit is SP.ATK ÷ (ATK + SP.ATK)', () => {
        const r = J(`(function(){ __noWords(); const s = __src(), t = __tgt(); const all = dmgApply(t, 10, s, 'fire', DMG_HIT_MAIN); const s2 = __src({ stats: { attack: 20, specialAttack: 0.000001 } }); return { all, k: 10 / 20 * dmgNorm(s, 'atk', 0.5) }; })()`);
        // phys = k × ½ × 20, elem = k × ½ × 10: the elemental share is 10 / 30
        near(r.all, r.k * 0.5 * 20 + r.k * 0.5 * 10, 'the total', 1e-9);
    });
    check('an Elemental attack (THUNDERHEAD\'s shot) leans elemental: ¼ ATK and ¾ SP.ATK', () => {
        const r = J(`(function(){ const s = __src({ role: 'sniper', element: 'electric', evolved: 'thunderhead', stats: { attack: 10, specialAttack: 15 } }), t = __tgt(); const k = 10 / 15 * dmgNorm(s, 'sp', 0.75); return { all: dmgApply(t, 10, s, 'electric', DMG_HIT_SHOT), want: k * 0.25 * 10 + k * 0.75 * 15 }; })()`);
        near(r.all, r.want, 'the total', 1e-9);
    });
    check('raising SP.ATK raises only the elemental part: a +10% SP.ATK lifts a Brawler\'s hit less than a Mage\'s Elemental shot', () => {
        const r = J(`(function(){ const t = __tgt();
            const b = s => dmgApply(t, 10 / 18 * s.stats.attack, s, 'ice', DMG_HIT_MAIN), m = s => dmgApply(t, 10 / 15 * s.stats.specialAttack, s, 'electric', DMG_HIT_SHOT);   // (a shot's number reads SP.ATK, as the game's does)
            const B0 = __src({ evolved: 'maw', element: 'ice', stats: { attack: 18, specialAttack: 6 } }), B1 = __src({ evolved: 'maw', element: 'ice', stats: { attack: 18, specialAttack: 6.6 } });
            const M0 = __src({ role: 'sniper', evolved: 'thunderhead', element: 'electric', stats: { attack: 10, specialAttack: 15 } }), M1 = __src({ role: 'sniper', evolved: 'thunderhead', element: 'electric', stats: { attack: 10, specialAttack: 16.5 } });
            return { brawler: b(B1) / b(B0) - 1, mage: m(M1) / m(M0) - 1 }; })()`);
        near(r.brawler, 0.025, 'a wild Brawler\'s main attack: +2.5%', 1e-6);
        ok(r.mage > 0.07 && r.mage < 0.09, 'a cunning Mage\'s Elemental shot: about +8% (got ' + r.mage + ')');
    });
    check('the retune: at its class\'s average stats, an attack does what it did when it read one stat', () => {
        const r = J(`(function(){ const t = __tgt(), out = [];
            for (const role of ['brawler', 'sniper', 'camper']) { const m = _dmgClassMeans(role);
                const s = __src({ role, evolved: null, stats: { attack: m.a, specialAttack: m.s } });
                out.push(dmgApply(t, 2 * m.a, s, null, DMG_HIT_MAIN) / (2 * m.a), dmgApply(t, 2 * m.s, s, null, DMG_HIT_SPECIAL) / (2 * m.s)); }
            return out; })()`);
        for (const x of r) near(x, 1, 'the class average is kept', 1e-9);
    });
    check('the retune evens out each form\'s lean (§7.7): an evolved form at its class\'s average stats does what it did before (ATK attacks ×EVOLVE_MULT, SP.ATK ones not)', () => {
        const r = J(`(function(){ const t = __tgt(), out = {};
            for (const [id, role] of [['quillstone', 'brawler'], ['maw', 'brawler'], ['staticorb', 'brawler'], ['thunderhead', 'sniper'], ['hornshell', 'sniper'], ['hammerslug', 'camper'], ['igloo', 'camper'], ['bloom', 'brawler']]) {
                const m = _dmgClassMeans(role), L = dmgLean({ evolved: id }) * DMG_LEAN_STEP;
                const s = __src({ role, evolved: id, stats: { attack: m.a * EVOLVE_MULT * (1 - L), specialAttack: m.s * EVOLVE_MULT * (1 + L) } });
                out[id] = [dmgApply(t, 2 * s.stats.attack, s, null, DMG_HIT_MAIN) / (2 * m.a * EVOLVE_MULT), dmgApply(t, 2 * s.stats.attack, s, null, DMG_HIT_ALT) / (2 * m.a * EVOLVE_MULT),
                    dmgApply(t, 0.5 * s.stats.specialAttack, s, null, DMG_HIT_SHOT) / (0.5 * m.s), dmgApply(t, 2 * s.stats.specialAttack, s, null, DMG_HIT_SPECIAL) / (2 * m.s)]; }
            return out; })()`);
        for (const id in r) r[id].forEach((x, i) => near(x, 1, id + ' ' + ['main', 'alt', 'shot', 'special'][i] + ': the class average kept, lean and all', 1e-9));
    });

    group('THE ROWS AND THE TRIANGLE (docs/COMBAT.md §7.3, §7.6, §7.8)');
    check('the physical part meets the target\'s row by its type; the elemental part the row\'s Elemental (a robot\'s form by its subclass\'s row: the races\' rows went with the creatures, 2026-12-11)', () => {
        const r = J(`(function(){ const s = __src(), k = dmgApply(__tgt(), 10, s, null, DMG_HIT_MAIN), base = { phys: 0, elem: 0 };
            const kk = 10 / 20 * dmgNorm(s, 'atk', 0.5); base.phys = kk * 0.5 * 20; base.elem = kk * 0.5 * 10;
            return { base, soft: dmgApply(__tgt({ isFollower: true, team: 'red', evolved: 'voidstar' }), 10, s, null, DMG_HIT_MAIN), hard: dmgApply(__tgt({ isFollower: true, team: 'red', evolved: 'staticorb' }), 10, s, null, DMG_HIT_MAIN) }; })()`);
        near(r.soft, r.base.phys * 1.75 + r.base.elem, 'QUILLSTONE\'s Piercing on a VOIDSTAR (a mollusk: weak to Piercing)', 1e-9);
        near(r.hard, r.base.phys * 0.7 + r.base.elem * 1.75, 'on a STATIC ORB (a drone: resists Piercing, weak to Elemental)', 1e-9);
    });
    check('the element triangle acts on the elemental part only (fire on ice, the wheel of twelve: that part ×1.75)', () => {
        const r = J(`(function(){ const s = __src(), kk = 10 / 20 * dmgNorm(s, 'atk', 0.5); return { got: dmgApply(__tgt({ element: 'ice' }), 10, s, 'fire', DMG_HIT_MAIN), want: kk * 0.5 * 20 + kk * 0.5 * 10 * 1.75 }; })()`);
        near(r.got, r.want, 'fire on ice', 1e-9);
    });
    check('ice on fire (beaten by it, the wheel of twelve): the elemental part ×0.7, the physical part lands (ice on core was ×0.5 till the wheel)', () => {
        const r = J(`(function(){ const s = __src({ element: 'ice', evolved: 'maw' }), kk = 10 / 20 * dmgNorm(s, 'atk', 0.5); return { got: dmgApply(__tgt({ element: 'fire' }), 10, s, 'ice', DMG_HIT_MAIN), want: kk * 0.5 * 20 + kk * 0.5 * 10 * 0.7 }; })()`);
        near(r.got, r.want, 'the physical part whole and the elemental part ×0.7', 1e-9);
        ok(r.got > 0, 'the hit lands');
    });
    check('an Elemental attack\'s physical quarter has no type: no row moves it', () => {
        const r = J(`(function(){ const s = __src({ role: 'sniper', element: 'electric', evolved: 'thunderhead', stats: { attack: 10, specialAttack: 15 } }), k = 10 / 15 * dmgNorm(s, 'sp', 0.75);
            return { got: dmgApply(__tgt({ isFollower: true, team: 'red', evolved: 'gooproxy' }), 10, s, 'electric', DMG_HIT_SHOT), want: k * 0.25 * 10 + k * 0.75 * 15 * 1.75 }; })()`);
        near(r.got, r.want, 'a GOO PROXY (a drone since 2026-12-26, a jelly before, both weak to Elemental; a spider that resisted it till the creatures went, 2026-12-11): only the Elemental part is moved', 1e-9);
    });
    check('a follower is hit by its subclass\'s row (QUILLSTONE, a GOLEM since 2026-12-25 and spine-legged before, both resisting Piercing; GOLEM\'s own row since 2026-12-25 does not resist Slashing); an egg by none', () => {
        const r = J(`(function(){ const ant = { team: 'red' }; return { quill: dmgApply({ isFollower: true, evolved: 'quillstone', role: 'brawler' }, 10, ant, null, { type: 'piercing' }), egg: dmgApply({ isFollower: true, role: 'brawler' }, 10, ant, null, { type: 'piercing' }) }; })()`);
        near(r.quill, 7, 'resisted', 1e-9); near(r.egg, 10, 'an egg has no row', 1e-9);
    });

    group('THE OTHERS (docs/COMBAT.md §7.8)');
    check('an enemy with an element splits its hit half and half; one without is all physical', () => {
        const r = J(`(function(){ const tgt = { isFollower: true, evolved: 'quillstone', role: 'brawler', element: 'fire' };
            return { plain: dmgApply(tgt, 10, { team: 'red' }, null, { type: 'piercing' }), toxic: dmgApply(tgt, 10, { team: 'red', element: 'toxic' }, null, { type: 'piercing' }) }; })()`);   // (Piercing: the QUILLSTONE, a GOLEM, resists it; Slashing till GOLEM's row, 2026-12-25)
        near(r.plain, 7, 'all Piercing, resisted', 1e-9);
        near(r.toxic, 5 * 0.7 + 5 * 1.75, 'half Piercing (resisted), half toxic (toxic beats fire)', 1e-9);
    });
    check('the player\'s hits are all of their type: the gun\'s Projectile on a THUNDERHEAD (weak to Projectile; a moth till the creatures went, 2026-12-11); ARC WARDEN\'s zap all Elemental (electric on a water STATIC ORB, weak to Elemental). The lash\'s Slashing and the punch\'s Crushing went with them (build 2026-11-17at)', () => {
        const r = J(`(function(){ const me = { isPlayer: true, team: 'green' };
            return { gun: dmgApply({ isFollower: true, team: 'red', evolved: 'thunderhead' }, 10, me, null, DMG_HIT_GUN), arc: dmgApply({ isFollower: true, team: 'red', evolved: 'staticorb', element: 'water' }, 10, me, 'electric', DMG_HIT_ARC), gone: [typeof DMG_HIT_LASH, typeof DMG_HIT_PUNCH].join(), kinds: [DMG_HIT_GUN.type, DMG_HIT_GUN.player, DMG_HIT_ARC.type, DMG_HIT_ARC.player].join() }; })()`);
        near(r.gun, 17.5, 'gun on a THUNDERHEAD', 1e-9); near(r.arc, 30, 'the zap (1.75 × 1.75 is past three times: it is capped there, build 2026-11-17dd)', 1e-9); sameJSON(r.gone, 'undefined,undefined', 'the lash\'s and the punch\'s kinds of hit'); sameJSON(r.kinds, 'projectile,true,elemental,true', 'the two kinds left');
    });
    check('a player\'s weapon with an element still sets the triangle on the whole hit, as before', () => {
        near(J(`dmgApply({ team: 'red', element: 'ice' }, 10, { isPlayer: true, element: 'fire' }, null, DMG_HIT_GUN)`), 17.5, 'fire laser on an ice enemy', 1e-9);
    });

    group('THE STATS (docs/COMBAT.md §7.6, §7.7)');
    check('each form\'s lean, by the rule (Elemental species +1, GOLEM +1 provisionally, spine-legged and mollusk −1, an Elemental main attack +1 more; the QUILLSTONE a GOLEM since 2026-12-25, −1 before)', () => {
        const L = J(`(function(){ const o = {}; for (const k in DMG_FORM) o[k] = dmgLean({ evolved: k }); return o; })()`);
        sameJSON(L, { quillstone: 1, maw: 1, staticorb: 0, electroskink: -1, jellyram: 0, seeper: -1, mimic: 0, thunderhead: 2, voidstar: 0, embercowl: 2, rimestar: 0, hornshell: -1, rotshard: 1, coralcrab: 1, sundew: -1, shrub: 2, hammerslug: -1, gooproxy: 0, thermite: 0, blightspider: -1, hovershell: 0, igloo: 1, hydrastone: 1, tidestrider: -1, divepod: 0, dustjaw: -1, adobe: 2, dustfeeler: -1, grindstone: 1, capstone: 2, amberlash: -1, deadweight: -1, silverhood: 1, acceleratorbug: 0 }, 'the leans');   // (the GROUND forms: a Mollusk, an Elemental with an Elemental main attack, a Spine-legged; the owner, 2026-12-12)   // (the water forms: Elemental, Spine-legged, Drone; the owner, 2026-11-29)   // (the THORNWHIP, BLOOM's Mage: Elemental, and an Elemental SEED SHOT, build 2026-11-08j)
        ok(J(`dmgLean({})`) === 0, 'an egg has none');
    });
    check('evolving raises SP.ATK by EVOLVE_MULT too, and the lean tilts the evolved stats (THUNDERHEAD two steps toward SP.ATK, QUILLSTONE one, a GOLEM since 2026-12-25: it leaned toward ATK as a spine-legged form)', () => {
        const r = J(`(function(){ const mk = (el, type, pers, evo) => { spawnFollowerAtCrystal(el, type); const f = followers[followers.length - 1]; f.personality = pers; f.base = applyPersonality(pers); f.level = 10; f.evolved = evo ? evolutionFor(f).id : null; _applyFollowerLevel(f, true); const s = { a: f.stats.attack, s: f.stats.specialAttack, form: f.evolved }; return s; };
            return { egg: mk('electric', 'sniper', 'cunning', false), thunder: mk('electric', 'sniper', 'cunning', true), eggB: mk('fire', 'brawler', 'aggressive', false), quill: mk('fire', 'brawler', 'aggressive', true) }; })()`);
        ok(r.thunder.form === 'thunderhead' && r.quill.form === 'quillstone', 'the forms');
        near(r.thunder.s, Math.round(Math.round(r.egg.s * 1.25) * 1.2), 'THUNDERHEAD\'s SP.ATK: ×1.25, then +20%', 0);
        near(r.thunder.a, Math.round(Math.round(r.egg.a * 1.25) * 0.8), 'THUNDERHEAD\'s ATK: ×1.25, then −20%', 0);
        near(r.quill.a, Math.round(Math.round(Math.round(r.eggB.a * 1.25) * 0.9) * 0.75), 'QUILLSTONE\'s ATK: ×1.25, then −10%, then its cut to three quarters (the owner, 2026-12-28)', 0);
        near(r.quill.s, Math.round(Math.round(Math.round(r.eggB.s * 1.25) * 1.1) * 0.75), 'QUILLSTONE\'s SP.ATK: ×1.25, then +10%, then its cut', 0);
    });

    group('THE WORDS, AND WHAT KEEPS THE OLD RULE');
    check('a word for each part that met a weakness or a resistance, beside the creature (the owner, 2026-11-02); ice on fire says ICE RESIST; one set every 12 frames', () => {
        const r = J(`(function(){ __noWords(); frame = 1000; const s = __src(); const t = __tgt({ isFollower: true, team: 'red', evolved: 'staticorb', element: 'toxic' });
            dmgApply(t, 10, s, 'fire', DMG_HIT_MAIN); const first = floatingTexts.map(x => x.text), place = floatingTexts.map(x => [x.dx, x.dy, x.text.length]);
            dmgApply(t, 10, s, 'fire', DMG_HIT_MAIN); const again = floatingTexts.length;
            __noWords(); frame = 2000; dmgApply(__tgt({ element: 'fire' }), 10, __src({ element: 'ice', evolved: 'maw' }), 'ice', DMG_HIT_MAIN);
            return { first, place, again, ice: floatingTexts.map(x => x.text) }; })()`);
        sameJSON(r.first, ['PIERCING RESIST', 'FIRE WEAK!'], 'QUILLSTONE on a toxic STATIC ORB (a toxic scorpion till the creatures went, 2026-12-11): Piercing resisted; fire on toxic ×0.7 × Elemental weak ×1.75 = 1.225, more than a plain hit now (0.91 and FIRE RESIST till build 2026-11-17dd)');
        // beside it: to its right, each word's left edge (its centre less half its width, about 3.3 px a letter) past the creature's side; the elemental part's word under the physical part's
        ok(r.place.every(p => p[0] - p[2] * 3.3 >= 24), 'a word reaches over the creature: ' + JSON.stringify(r.place));
        ok(r.place[1][1] > r.place[0][1], 'the elemental part\'s word is not under the physical part\'s: ' + JSON.stringify(r.place));
        ok(r.again === 2, 'no second set within 12 frames');
        sameJSON(r.ice, ['ICE RESIST'], 'ice on fire');
    });
    check('a hit that says nothing keeps the triangle on the whole hit (a burn\'s tick); a set amount and a reflected hit are never split', () => {
        const r = J(`(function(){ __noWords(); const t = __tgt({ health: 1000, maxHealth: 1000, element: 'ice', team: 'red', speciesName: 'scorpion' });
            const h0 = t.health; applyDamage(t, 10, null, 'fire'); const tick = h0 - t.health;
            const h1 = t.health; applyDamage(t, 10, null, null, false, true, DMG_HIT_MAIN); const fixed = h1 - t.health;   // (as the Kinetic Launcher's set amount: no source, js/techabilities.js)
            return { tick, fixed }; })()`);
        ok(r.tick > 10, 'the tick still meets the triangle (fire on ice): ' + r.tick);
        near(r.fixed, 10, 'a set amount is left as it is', 1e-9);
    });

    group('WATER, SOAKED AND THE BURN\'S CHANGE (docs/WATER-LINE.md, stage 1; js/elements.js, js/combat.js; the owner, 2026-11-29)');
    check('WATER\'s match-ups: strong against FIRE, weak against ELECTRIC, ICE and BLOOM, at ×1.75 and ×0.7 both ways; ×1 with the rest; and the element chart whole: every pair as the owner picked it, each element beating three', () => {
        const m = (a, d) => run(`getElementMultiplier(${JSON.stringify(a)}, ${JSON.stringify(d)})`);
        near(m('water', 'fire'), 1.75, 'water on fire'); near(m('fire', 'water'), 0.7, 'fire on water');
        near(m('electric', 'water'), 1.75, 'electric on water'); near(m('water', 'electric'), 0.7, 'water on electric');
        near(m('blossom', 'water'), 1.75, 'bloom on water'); near(m('water', 'blossom'), 0.7, 'water on bloom');
        near(m('ice', 'water'), 1.75, 'ice on water'); near(m('water', 'ice'), 0.7, 'water on ice');
        for (const e of ['flux', 'core', 'toxic', 'water', 'none']) { near(m('water', e), 1, 'water on ' + e); near(m(e, 'water'), 1, e + ' on water'); }
        // THE ELEMENT CHART (js/elements.js; the owner, 2026-12-11, docs/COMBAT.md §11; the wheel of twelve till then): the owner's picks, pair by pair
        const CHART = { fire: ['ice', 'blossom', 'metal'], water: ['fire', 'rock', 'ground'], electric: ['water', 'core', 'metal'], ice: ['blossom', 'water', 'ground'], flux: ['toxic', 'electric', 'rock'], toxic: ['blossom', 'fire', 'ground'],
            core: ['ice', 'flux', 'light'], blossom: ['water', 'rock', 'ground'], ground: ['electric', 'fire', 'metal'], rock: ['ice', 'light', 'fire'], light: ['flux', 'toxic', 'ice'], metal: ['ice', 'rock', 'blossom'] }, E = Object.keys(CHART);
        sameJSON(J('ELEMENT_BEATS'), CHART, 'the chart');
        const M = J('(function () { const o = {}; for (const a in ELEMENT_BEATS) for (const d in ELEMENT_BEATS) o[a + ">" + d] = getElementMultiplier(a, d); return o; })()');
        for (const a of E) for (const d of E) near(M[a + '>' + d], CHART[a].includes(d) ? 1.75 : CHART[d].includes(a) ? 0.7 : 1, a + ' on ' + d);
        for (const a of E) { sameJSON(CHART[a].length, 3, a + ' beats three'); for (const d of CHART[a]) ok(!CHART[d].includes(a) && d !== a, a + ' and ' + d + ' beat each other'); }
        sameJSON(J('Object.keys(ELEMENT_BEATEN_BY).map(e => e + ":" + ELEMENT_BEATEN_BY[e].length).join()'), 'fire:4,water:3,electric:2,ice:5,flux:2,toxic:2,core:1,blossom:4,ground:4,rock:4,light:2,metal:3', 'how many beat each');
        sameJSON([m('fire', 'none'), m('none', 'fire'), m('fire', 'nothing'), m('magnetic', 'metal'), m('fire', 'flux'), m('ice', 'core'), m('core', 'ice')], [1, 1, 1, 1, 1, 0.7, 1.75], 'off the chart, and the old triangles gone');
    });
    check('WATER is in the list, blue, and nothing makes it yet: not found, never a recruit\'s draw (even with every element online), no energy card', () => {
        const r = J(`(function(){ const e = ELEMENTS.find(x => x.id === 'water'), keep = unlockedElements; unlockedElements = new Set(ELEMENTS.map(x => x.id)); const pool = recruitElementPool(); unlockedElements = keep;
            return { label: e && e.label, col: e && e.color, unfound: e && e.unfound, found: elementsFound().includes('water'), owned: elementsOwned().includes('water'), pool: pool.includes('water'), energy: energyElementOk('water'), word: elementWord('water') }; })()`);
        sameJSON(r, { label: 'WATER', col: '#2f8cff', unfound: true, found: false, owned: false, pool: false, energy: true, word: 'WATER' }, 'WATER');
    });
    check('SOAKED: its own timer, 3 s; refreshed, never stacked (the longer time wins); it slows nothing (the owner, 2026-12-04: "Soaked is really just [...] extra damage"), and a slow it had is left as it was', () => {
        const r = J(`(function(){ const t = __tgt({ team: 'red', health: 100, maxHealth: 100 }); const a = applySoak(t, SOAKED.frames), s1 = [t.soaked, t.slowed || 0];
            const b = applySoak(t, 30), s2 = t.soaked; const u = __tgt({ team: 'red', health: 100, maxHealth: 100 }); applySlow(u, 60, 0.3); applySoak(u, SOAKED.frames);
            return { a, b, s1, s2, u: [u.soaked, u.slowed, u.slowFactor], n: [SOAKED.frames, SOAKED.extra, SOAKED.elements.join(), SOAKED.turnChance, 'slow' in SOAKED, 'electric' in SOAKED] }; })()`);
        sameJSON(r.n, [180, 1.25, 'electric,toxic,ice', 0.25, false, false], 'the numbers (the chance the owner\'s; the rest provisional)'); ok(r.a === true && r.b === false, 'fresh, then refreshed: ' + r.a + ' ' + r.b);
        sameJSON(r.s1, [180, 0], 'soaked, not slowed'); ok(r.s2 === 180, 'a shorter soak does not cut it: ' + r.s2); sameJSON(r.u, [180, 60, 0.3], 'the slow it had, as it was');
    });
    check('SOAKED runs out by itself, counted with what changes what is done to a unit (a card battle\'s "take"), not with its own turn ("act")', () => {
        const r = J(`(function(){ const t = __tgt({ team: 'red', health: 100, maxHealth: 100 }); applySoak(t, 10); for (let i = 0; i < 10; i++) statusTimersStep(t, 'act'); const act = t.soaked;
            for (let i = 0; i < 10; i++) statusTimersStep(t, 'take'); return { act, take: t.soaked }; })()`);
        sameJSON(r, { act: 10, take: 0 }, 'its timer');
    });
    check('SOAKED: the electric, toxic or ice part of a hit on it ×1.25 (the physical part as it was); fire, flux, core and water unchanged; a plain hit of the three (no kind) ×1.25 whole, of another not', () => {
        const r = J(`(function(){ const o = {}; for (const [el, form] of [['electric', 'staticorb'], ['toxic', null], ['ice', null]]) { const s = __src(form ? { element: el, evolved: form } : { element: el }), dry = __tgt(), wet = __tgt({ soaked: 60 }), kk = 10 / 20 * dmgNorm(s, 'atk', 0.5);
                const e0 = dmgApply(dry, 10, s, el, DMG_HIT_MAIN), e1 = dmgApply(wet, 10, s, el, DMG_HIT_MAIN); o[el] = { e0, e1, want: kk * 0.5 * 20 + kk * 0.5 * 10 * 1.25 }; }
            for (const el of ['fire', 'flux', 'core', 'water']) { const f = __src({ element: el }); o[el] = dmgApply(__tgt({ soaked: 60 }), 10, f, el, DMG_HIT_MAIN) / dmgApply(__tgt(), 10, f, el, DMG_HIT_MAIN); }
            const p = (soaked, el) => { const t = __tgt({ health: 1000, maxHealth: 1000, team: 'red', soaked }); applyDamage(t, 10, null, el); return 1000 - t.health; };
            o.plain = ['electric', 'toxic', 'ice', 'fire'].map(el => +(p(60, el) / p(0, el)).toFixed(4)); return o; })()`);
        for (const el of ['electric', 'toxic', 'ice']) { near(r[el].e1, r[el].want, el + ' on a soaked target', 1e-9); ok(r[el].e1 > r[el].e0, el + ': more than on a dry one'); }
        for (const el of ['fire', 'flux', 'core', 'water']) near(r[el], 1, el + ' on a soaked target', 1e-9);
        sameJSON(r.plain, [1.25, 1.25, 1.25, 1], 'a plain hit: electric, toxic, ice, fire');
    });
    check('SOAKED: a follower\'s poison ticks on a soaked enemy ×1.25 (the owner: "extra damage from [...] poison"), on a dry one as ever', () => {
        const r = J(`(function(){ const tick = (soaked) => { const t = __tgt({ team: 'red', health: 1000, maxHealth: 1000, soaked }); t.poisoned = DOT_TICK * 4; t.poisonDamage = 2; for (let i = 0; i < DOT_TICK * 4; i++) { statusTimersStep(t, 'act'); if (soaked) t.soaked = soaked; } return 1000 - t.health; };
            return { dry: tick(0), wet: tick(999) }; })()`);
        ok(r.dry > 0, 'the poison ticked: ' + r.dry); near(r.wet, r.dry * 1.25, 'soaked', 1e-6);
    });
    check('a primary attack can carry SOAKED: the status\'s word and colour and its timer, no slow (the three water forms carry it since stage 2, and no other form)', () => {
        const r = J(`(function(){ const keep = PRIMARY_STATUS.quillstone; PRIMARY_STATUS.quillstone = 'soak'; __noWords(); const src = __src({ team: 'green', power: 10 }), t = __tgt({ team: 'red', health: 100, maxHealth: 100 });
            const k = primaryStatusOnHit(src, t, () => 0); PRIMARY_STATUS.quillstone = keep; return { k, soaked: t.soaked, slowed: t.slowed || 0, words: floatingTexts.map(x => x.text + x.color) }; })()`);
        sameJSON(r, { k: 'soak', soaked: 180, slowed: 0, words: ['SOAKED#5fb4ff'] }, 'the status');
        sameJSON(J('Object.keys(PRIMARY_STATUS).filter(k => PRIMARY_STATUS[k] === "soak").sort()'), ['divepod', 'hydrastone', 'tidestrider'], 'the forms that soak');
    });
    check('BURNED, changed: while it burns, the physical part of a Slashing, Piercing or Crushing hit on it ×1.25 (the elemental part as it was); Earthquake and Projectile unchanged; the tick kept', () => {
        const r = J(`(function(){ const s = __src(), kk = 10 / 20 * dmgNorm(s, 'atk', 0.5), cold = __tgt(), hot = __tgt({ burning: 60 });
            const q0 = dmgApply(cold, 10, s, 'fire', DMG_HIT_MAIN), q1 = dmgApply(hot, 10, s, 'fire', DMG_HIT_MAIN), en = t => ({ type: t }), o = {};
            for (const ty of ['slashing', 'piercing', 'crushing', 'earthquake', 'projectile']) o[ty] = dmgApply(hot, 10, null, null, en(ty)) / dmgApply(cold, 10, null, null, en(ty));
            const b = __tgt({ health: 1000, maxHealth: 1000, team: 'red' }); applyBurn(b, 3, 60); for (let i = 0; i < 20; i++) statusTimersStep(b, 'act');
            return { q0, q1, want: kk * 0.5 * 20 * 1.25 + kk * 0.5 * 10, o, tick: 1000 - b.health, n: [BURN_PHYSICAL.mult, BURN_PHYSICAL.types.join()] }; })()`);
        sameJSON(r.n, [1.25, 'slashing,piercing,crushing'], 'the provisional number and the types'); near(r.q1, r.want, 'QUILLSTONE\'s Piercing on a burning target', 1e-9); ok(r.q1 > r.q0, 'more than on one not burning');
        sameJSON(Object.values(r.o).map(x => +x.toFixed(6)), [1.25, 1.25, 1.25, 1, 1], 'an enemy\'s hit of each type on a burning target, against one not burning');
        near(r.tick, 3, 'the burn still ticks (one tick of 3 in 20 frames)', 1e-9);
    });

    group('THE WATER FORMS (docs/WATER-LINE.md, stage 2; the owner, 2026-11-29: the bolt Projectile, the jet Crushing; Elemental, Spine-legged, Drone; each soaks)');
    check('HYDRA STONE, TIDESTRIDER and DIVEPOD: water, a Brawler, a Mage and a Technician, the forms the game gives water\'s three roles; their everyday attacks named; a second attack and an Ultimate each since stage 3', () => {
        const r = J(`['hydrastone', 'tidestrider', 'divepod'].map(id => { const d = EVOLUTIONS[id]; return [d.name, d.element, d.role, d.hit || d.shot, (evolutionFor({ isFollower: true, element: 'water', role: d.role }) || {}).id, evoMoveIds(d).length, !!FORM_ULTIMATES[id], formUltPending(id)]; })`);
        sameJSON(r, [['HYDRA STONE', 'water', 'brawler', 'WAVE SPLASH', 'hydrastone', 1, true, false], ['TIDESTRIDER', 'water', 'sniper', 'WATER BOLT', 'tidestrider', 1, true, false], ['DIVEPOD', 'water', 'camper', 'WATER JET', 'divepod', 1, true, false]], 'the forms');
        ok(J(`elementsFound().indexOf('water') < 0 && energyPackRoll(Math.random, 40).indexOf('water') < 0`), 'water is still not found: no player can get one (its energy card exists since stage 4, but none is dealt)');
    });
    check('their damage types, subclasses, rows and leans: the wave splash and the jet Crushing, the bolt Projectile; their second attacks Slashing, Elemental, Piercing (stage 3); Elemental, Spine-legged, Drone', () => {
        const r = J(`['hydrastone', 'tidestrider', 'divepod'].map(id => [dmgFormType({ evolved: id, role: EVOLUTIONS[id].role }, 'main'), dmgFormType({ evolved: id, role: EVOLUTIONS[id].role }, 'alt'), dmgSubclass({ evolved: id }), dmgLean({ evolved: id })])`);
        sameJSON(r, [['crushing', 'slashing', 'golem', 1], ['projectile', 'elemental', 'spinelegged', -1], ['crushing', 'piercing', 'drone', 0]], 'types, subclass, lean');
        const w = J(`(function(){ const s = __src({ element: 'water', evolved: 'hydrastone' }), t = __tgt(), kk = 10 / 20 * dmgNorm(s, 'atk', 0.5); return { got: dmgApply(t, 10, s, 'water', DMG_HIT_MAIN), want: kk * 0.5 * 20 + kk * 0.5 * 10 }; })()`);
        near(w.got, w.want, 'the Hydra Stone\'s splash splits as every follower\'s hit', 1e-9);
    });
    check('each everyday hit soaks on a quarter of its hits (PRIMARY_STATUS), as a primary attack\'s status; the numbers of the hits the agent\'s (0.55 and 0.45 x attack)', () => {
        const r = J(`(function(){ const out = {}; for (const id of ['hydrastone', 'tidestrider', 'divepod']) { const src = __src({ team: 'green', power: 10, evolved: id, element: 'water', role: EVOLUTIONS[id].role }); let n = 0;
            for (let i = 0; i < 8; i++) { __noWords(); const t = __tgt({ team: 'red', health: 100, maxHealth: 100 }); if (primaryStatusOnHit(src, t, () => i / 8) === 'soak' && t.soaked === SOAKED.frames) n++; } out[id] = n; }
            return { out, n: [ELEMENT_ATTACKS.water.splash, ELEMENT_ATTACKS.water.jet, PRIMARY_STATUS_CHANCE] }; })()`);
        sameJSON(r.out, { hydrastone: 2, tidestrider: 2, divepod: 2 }, 'soaked on the draws under 25% (2 of 8)'); sameJSON(r.n, [0.55, 0.45, 0.25], 'the numbers');
    });

    group('GROUND, THE NINTH ELEMENT (docs/GROUND-LINE.md §5, stage 1; the owner, 2026-12-11: "Start building")');
    check('GROUND is in the list, a dusty tan (the agent\'s, provisional), with its word and its icon, and nothing makes it yet: not found, not one of yours, never a recruit\'s draw (even with every element online) nor the Crystal\'s (300 made)', () => {
        const r = J(`(function(){ const e = ELEMENTS.find(x => x.id === 'ground'), keep = unlockedElements; unlockedElements = new Set(ELEMENTS.map(x => x.id)); const pool = recruitElementPool();
            let made = 0; for (let i = 0; i < 300; i++) { spawnFollowerAtCrystal(); const f = followers.pop(); if (f && f.element === 'ground') made++; const k = actors.indexOf(f); if (k >= 0) actors.splice(k, 1); for (const el in followerByElement) { const q = followerByElement[el].indexOf(f); if (q >= 0) followerByElement[el].splice(q, 1); } }
            unlockedElements = keep;
            return { label: e && e.label, col: e && e.color, unfound: e && e.unfound, found: elementsFound().includes('ground'), owned: elementsOwned().includes('ground'), pool: pool.includes('ground'), made, word: elementWord('ground'), icon: ELEMENT_ICON.ground, drawn: typeof ICONS.ground === 'function' && /<path/.test(ICONS.ground('#b9925e')) }; })()`);
        sameJSON(r, { label: 'GROUND', col: '#b9925e', unfound: true, found: false, owned: false, pool: false, made: 0, word: 'GROUND', icon: 'ground', drawn: true }, 'GROUND');
    });
    check('GROUND\'s match-ups, as the owner picked them (docs/COMBAT.md §11): it beats ELECTRIC, FIRE and METAL; WATER, ICE, TOXIC and BLOOM beat it; ×1.75 and ×0.7 both ways; ×1 with the rest and with itself', () => {
        const m = (a, d) => run(`getElementMultiplier(${JSON.stringify(a)}, ${JSON.stringify(d)})`);
        for (const e of ['electric', 'fire', 'metal']) { near(m('ground', e), 1.75, 'ground on ' + e); near(m(e, 'ground'), 0.7, e + ' on ground'); }
        for (const e of ['water', 'ice', 'toxic', 'blossom']) { near(m(e, 'ground'), 1.75, e + ' on ground'); near(m('ground', e), 0.7, 'ground on ' + e); }
        for (const e of ['flux', 'core', 'rock', 'light', 'ground', 'none']) { near(m('ground', e), 1, 'ground on ' + e); near(m(e, 'ground'), 1, e + ' on ground'); }
    });
    check('the INFO panel has GROUND\'s entry: what it beats and what beats it, its status SLOWED with the game\'s own numbers (25% of hits, ×0.6 speed, 2 s), and who to beat for it ("not found yet" till 2026-12-28, though Brak had given it since 2026-12-13); METAL\'s, ROCK\'s and WATER\'s name their robots too', () => {
        const e = J(`(function(){ const x = infoEntries().find(q => q.id === 'el_ground'); return x ? { title: x.title || x.name, rows: (x.rows || []).map(r => r.slice(0, 2).join(' ')), text: JSON.stringify(x) } : null; })()`);
        ok(e, 'no entry'); for (const w of ['BEATS ELECTRIC', 'BEATS FIRE', 'BEATS METAL', 'WEAK TO WATER', 'WEAK TO ICE', 'WEAK TO TOXIC', 'WEAK TO BLOOM']) ok(e.rows.some(r => r.indexOf(w) === 0), 'its rows lack ' + w + ': ' + e.rows.join(' | '));
        ok(e.rows.some(r => /^SLOWED 25% of hits · ×0\.6 speed · 2/.test(r)), 'its SLOWED row: ' + e.rows.join(' | ')); ok(e.rows.some(r => r === 'FOUND beat BRAK'), 'who to beat: ' + e.rows.join(' | ')); ok(/It is found by beating BRAK, its robot in The Underground/.test(e.text) && !/not in the game/.test(e.text), 'its words');
        sameJSON(J(`['water', 'ground', 'rock', 'metal'].map(id => ((infoEntries().find(q => q.id === 'el_' + id) || { rows: [] }).rows.find(r => r[0] === 'FOUND') || [])[1]).join()`), 'beat SUDS,beat BRAK,beat GRAVEL,beat SIR SALVAGE', 'the four');
    });
    check('GROUND has its card since its stage 4 (docs/GROUND-LINE.md §5.8; `nocard` gone, which kept it out from stage 1): a GROUND energy card can be added, held, priced and read from a save, as WATER\'s; never dealt by a pack (GROUND is `unfound`); its ward exists, not dealt or sold (equipWardReady); no element has `nocard` now', () => {
        const r = J(`(function(){ const keep = JSON.stringify(energySaveCollect()); const o = { ok: energyElementOk('ground'), card: energyCardOk('ground'), add: energyAdd('ground', 1), n: energyCount('ground'), held: energyHeld().includes('ground'),
            pool: energyPackPool().includes('ground'), price: typeof shopBaseValue === 'function' ? shopBaseValue('energy:ground') === shopBaseValue('energy:water') : false, ward: EQUIP_WARDS.some(w => w[2] === 'ground') && !equipWardReady(equipCard('ward_ground')), saved: (function(){ energySaveApply({ ground: 3, fire: 2 }); return energyCount('ground') + '/' + energyCount('fire'); })(),
            others: ELEMENTS.filter(e => !e.none && e.id !== 'ground').every(e => energyElementOk(e.id)), flag: ELEMENTS.filter(e => e.nocard).map(e => e.id).join() };
            energySaveApply(JSON.parse(keep)); return o; })()`);
        sameJSON(r, { ok: true, card: true, add: true, n: 1, held: true, pool: false, price: true, ward: true, saved: '3/2', others: true, flag: '' }, 'GROUND\'s card');
    });

    group('THE GROUND FORMS (docs/GROUND-LINE.md §5.2, stage 2; the owner, 2026-12-11: "Start building"; the bite Piercing, the gravel Elemental, the rubble blast Projectile; each slows; names and numbers place-holders)');
    check('DUSTJAW, ADOBE and DUST FEELER: ground, a Brawler, a Mage and a Technician, the forms the game gives GROUND\'s three roles, each in a 192 px cell; their everyday attacks named (place-holders); DUSTJAW AND ADOBE HAVE THEIR SECOND ATTACK AND THEIR ULTIMATE SINCE STAGE 3 (BULLDOZE, FROM UNDER till 2026-12-29, and SINKHOLE, BOULDER and FORT, in a card battle and in real time: tests/groundmoves.js); DUST FEELER has NO second attack and NO Ultimate yet (left out until its turn of stage 3, not on BASH); GROUND still not found and still without a card', () => {
        const r = J(`['dustjaw', 'adobe', 'dustfeeler'].map(id => { const d = EVOLUTIONS[id]; return [d.name, d.element, d.role, d.hit || d.shot, (evolutionFor({ isFollower: true, element: 'ground', role: d.role }) || {}).id, evoMoveIds(d).length, !!FORM_ULTIMATES[id], formUltPending(id), d.cell]; })`);
        sameJSON(r, [['DUSTJAW', 'ground', 'brawler', 'HOOD CHOMP', 'dustjaw', 1, true, false, 192], ['ADOBE', 'ground', 'sniper', 'GRAVEL', 'adobe', 1, true, false, 192], ['DUST FEELER', 'ground', 'camper', 'RUBBLE BLAST', 'dustfeeler', 1, true, false, 192]], 'the forms');
        ok(J(`elementsFound().indexOf('ground') < 0 && elementsOwned().indexOf('ground') < 0 && recruitElementPool().indexOf('ground') < 0`), 'GROUND is still not found: no player can get one (its card since stage 4, never dealt: the check above)');
        sameJSON(J(`['dustjaw', 'adobe', 'dustfeeler'].map(id => [typeof ENERGY_COSTS !== 'undefined' && !!ENERGY_COSTS[id], typeof TECH_ABILITIES !== 'undefined' && !!TECH_ABILITIES.ground])`), [[true, false], [true, false], [true, false]], 'a card-battle cost for all three (stage 3, their turns), and no Technician utility yet');
    });
    check('their damage types, tags, rows and leans: the hood chomp Crushing ("DUSTJAW: Crushing", 2026-12-29; the worm\'s bite was Piercing), the gravel Elemental, the blast Projectile; DUSTJAW\'s second attack Crushing (BULLDOZE), ADOBE\'s Earthquake (its BOULDER: "earthquake damage to tiles around it"), DUST FEELER with no second type yet (an alt reads as the main); THEIR SPECIES TAGS, the owner\'s picks (2026-12-12): DUSTJAW Spine-legged (since 2026-12-29; a Mollusk before), ADOBE an Elemental (a GOLEM since 2026-12-24, its row GOLEM\'s own since 2026-12-25), DUST FEELER Spine-legged, each with its species\' two weaknesses and two resistances and its lean (−1, +2 with ADOBE\'s Elemental main attack, −1)', () => {
        const r = J(`['dustjaw', 'adobe', 'dustfeeler'].map(id => { const row = dmgRow({ isFollower: true, evolved: id }); return [dmgFormType({ evolved: id, role: EVOLUTIONS[id].role }, 'main'), dmgFormType({ evolved: id, role: EVOLUTIONS[id].role }, 'alt'), dmgSubclass({ evolved: id }), dmgLean({ evolved: id }), row ? row.weak.join() : null, row ? row.resist.join() : null]; })`);
        sameJSON(r, [['crushing', 'crushing', 'spinelegged', -1, 'crushing,earthquake', 'slashing,piercing'], ['elemental', 'earthquake', 'golem', 2, 'crushing,earthquake', 'piercing,projectile'], ['projectile', 'projectile', 'spinelegged', -1, 'crushing,earthquake', 'slashing,piercing']], 'types, tag, lean, weak to, resists');
        const w = J(`(function(){ const s = __src({ element: 'ground', evolved: 'dustjaw' }), t = __tgt(), kk = 10 / 20 * dmgNorm(s, 'atk', 0.5); return { got: dmgApply(t, 10, s, 'ground', DMG_HIT_MAIN), want: kk * 0.5 * 20 + kk * 0.5 * 10 }; })()`);
        near(w.got, w.want, 'DUSTJAW\'s bite splits as every follower\'s hit', 1e-9);
        const m = J(`(function(){ const s = __src({ element: 'ground', evolved: 'dustjaw' }), base = dmgApply(__tgt(), 10, s, 'ground', DMG_HIT_MAIN), on = el => dmgApply(__tgt({ isFollower: true, element: el }), 10, s, 'ground', DMG_HIT_MAIN) / base; return [on('fire'), on('electric'), on('water'), on('ice'), on('flux')]; })()`);
        ok(m[0] > 1 && m[1] > 1 && m[2] < 1 && m[3] < 1 && Math.abs(m[4] - 1) < 1e-9, 'its bite on a fire, electric, water, ice and flux follower (GROUND beats fire and electric; water and ice beat it): ' + m.map(x => +x.toFixed(3)).join());
    });
    check('each species pick changes what hurts it (the owner, 2026-12-12): a plain hit of each of the six types on DUSTJAW, ADOBE and DUST FEELER against the same hit on an egg: a weakness ×1.75, a resistance ×0.7, the rest as they come; ADOBE\'s BRICK ARMOUR (its ability, stage 3: tests/groundmoves.js) ×0.7 more on a Slashing, Piercing or Crushing hit, so its species alone is read with the armour off', () => {
        const r = J(`(function(){ const ant = { team: 'red' }, o = {}; for (const id of ['dustjaw', 'adobe', 'dustfeeler']) { const role = EVOLUTIONS[id].role; o[id] = DMG_TYPES.map(t => +(dmgApply({ isFollower: true, evolved: id, role: role }, 10, ant, null, { type: t }) / dmgApply({ isFollower: true, role: role }, 10, ant, null, { type: t })).toFixed(3)); }
            const arm = o.adobe; GROUND_MOVES.armour.adobe = 0; o.adobe = DMG_TYPES.map(t => +(dmgApply({ isFollower: true, evolved: 'adobe', role: 'sniper' }, 10, ant, null, { type: t }) / dmgApply({ isFollower: true, role: 'sniper' }, 10, ant, null, { type: t })).toFixed(3)); GROUND_MOVES.armour.adobe = 1;
            return { types: DMG_TYPES.join(), o: o, arm: arm }; })()`);
        ok(r.types === 'slashing,piercing,projectile,crushing,earthquake,elemental', 'the six types, in order: ' + r.types);
        sameJSON(r.o, { dustjaw: [0.7, 0.7, 1, 1.75, 1.75, 1], adobe: [1, 0.7, 0.7, 1.75, 1.75, 1], dustfeeler: [0.7, 0.7, 1, 1.75, 1.75, 1] }, 'DUSTJAW and DUST FEELER (Spine-legged): weak to Crushing and Earthquake, resist Slashing and Piercing; ADOBE (a GOLEM: "cracked by force", 2026-12-25): weak to Crushing and Earthquake, resists Piercing and Projectile; DUST FEELER (Spine-legged): weak to Crushing and Earthquake, resists Slashing and Piercing');
        sameJSON(r.arm, [0.7, 0.49, 0.7, 1.225, 1.75, 1], 'ADOBE with its BRICK ARMOUR: Slashing ×0.7, Piercing ×0.7 twice, Crushing ×1.75 then ×0.7');
    });
    check('each everyday hit slows on a quarter of its hits (PRIMARY_STATUS), as a primary attack\'s status: ×0.6 speed for 120 frames, the game\'s own SLOWED; the numbers of the hits the agent\'s (0.55 and 0.45 x attack, the other Brawlers\' and Technicians\')', () => {
        const r = J(`(function(){ const out = {}; for (const id of ['dustjaw', 'adobe', 'dustfeeler']) { const src = __src({ team: 'green', power: 10, evolved: id, element: 'ground', role: EVOLUTIONS[id].role }); let n = 0;
            for (let i = 0; i < 8; i++) { __noWords(); const t = __tgt({ team: 'red', health: 100, maxHealth: 100 }); if (primaryStatusOnHit(src, t, () => i / 8) === 'slow' && t.slowed === PRIMARY_STATUS_FX.slow.frames) n++; } out[id] = n; }
            return { out, n: [ELEMENT_ATTACKS.ground.bite, ELEMENT_ATTACKS.ground.blast, PRIMARY_STATUS_CHANCE, PRIMARY_STATUS_FX.slow.frames, PRIMARY_STATUS_FX.slow.factor], slow: Object.keys(PRIMARY_STATUS).filter(k => EVOLUTIONS[k] && EVOLUTIONS[k].element === 'ground').sort() }; })()`);
        sameJSON(r.out, { dustjaw: 2, adobe: 2, dustfeeler: 2 }, 'slowed on the draws under 25% (2 of 8)'); sameJSON(r.n, [0.55, 0.45, 0.25, 120, 0.6], 'the numbers'); sameJSON(r.slow, ['adobe', 'dustfeeler', 'dustjaw'], 'the GROUND forms that carry it');
    });

    group('THE ROCK FORMS (docs/ROCK-LINE.md §7; the owner, 2026-12-26: "Yes, put all three in the test chamber"; the chew Crushing, the beam Elemental, the whip Slashing; no status)');
    check('GRINDSTONE, CAPSTONE and AMBERLASH: rock, a Brawler, a Mage and a Technician, the forms the game gives ROCK\'s three roles; their everyday attacks named (place-holders); a second attack and an Ultimate each since stage 3 (js/rockmoves.js, tests/rockmoves.js); ROCK not found: no player can get one', () => {
        const r = J(`['grindstone', 'capstone', 'amberlash'].map(id => { const d = EVOLUTIONS[id]; return [d.name, d.element, d.role, d.hit || d.shot, (evolutionFor({ isFollower: true, element: 'rock', role: d.role }) || {}).id, evoMoveIds(d).length, !!FORM_ULTIMATES[id], formUltPending(id), d.cell]; })`);
        sameJSON(r, [['GRINDSTONE', 'rock', 'brawler', 'GRINDING CHEW', 'grindstone', 1, true, false, 192], ['CAPSTONE', 'rock', 'sniper', 'CRYSTAL BEAM', 'capstone', 1, true, false, 192], ['AMBERLASH', 'rock', 'camper', 'TONGUE WHIP', 'amberlash', 1, true, false, 192]], 'the forms');
        ok(J(`elementsFound().indexOf('rock') < 0 && elementsOwned().indexOf('rock') < 0 && recruitElementPool().indexOf('rock') < 0`), 'ROCK is not found');
    });
    check('their damage types, tags, rows and leans, THE OWNER\'S SPECIES PICKS (2026-12-26): GRINDSTONE an Elemental, CAPSTONE a GOLEM, AMBERLASH a Mollusk, each with its species\' own weaknesses and resistances; ROCK beats ice and fire; water, flux and BLOOM beat it', () => {
        const r = J(`['grindstone', 'capstone', 'amberlash'].map(id => { const row = dmgRow({ isFollower: true, evolved: id }); return [dmgFormType({ evolved: id, role: EVOLUTIONS[id].role }, 'main'), dmgSubclass({ evolved: id }), row.weak.join(), row.resist.join()]; })`), as = J(`['jellyram', 'adobe', 'hammerslug'].map(id => dmgSubclass({ evolved: id }))`);
        sameJSON(r.map(x => x.slice(0, 2)), [['crushing', 'elemental'], ['elemental', 'golem'], ['slashing', 'mollusk']], 'types and tags'); ok(as.indexOf('golem') >= 0, 'the GOLEM row: ' + as);
        const same2 = J(`[['grindstone', 'embercowl'], ['capstone', 'adobe'], ['amberlash', 'hammerslug']].map(p => JSON.stringify(dmgRow({ isFollower: true, evolved: p[0] })) === JSON.stringify(dmgRow({ isFollower: true, evolved: p[1] })))`); sameJSON(same2, [true, true, true], 'each its species\' row (as the EMBER COWL\'s, ADOBE\'s, HAMMER SLUG\'s)');
        const m = J(`(function(){ const s = __src({ element: 'rock', evolved: 'grindstone' }), base = dmgApply(__tgt(), 10, s, 'rock', DMG_HIT_MAIN), on = el => dmgApply(__tgt({ isFollower: true, element: el }), 10, s, 'rock', DMG_HIT_MAIN) / base; return ['ice', 'fire', 'water', 'flux', 'blossom', 'toxic'].map(on); })()`);
        ok(m[0] > 1 && m[1] > 1 && m[2] < 1 && m[3] < 1 && m[4] < 1 && Math.abs(m[5] - 1) < 1e-9, 'its chew on ice, fire, water, flux, BLOOM and toxic: ' + m.map(x => +x.toFixed(3)).join());
    });
    check('no everyday status ("ROCK does no status"): none of the three has one, on any roll; the hits\' numbers the agent\'s (0.55 and 0.45 x attack, the other Brawlers\' and Technicians\')', () => {
        sameJSON(J(`['grindstone', 'capstone', 'amberlash'].map(id => { const src = __src({ team: 'green', power: 10, evolved: id, element: 'rock', role: EVOLUTIONS[id].role }); let n = 0; for (let i = 0; i < 8; i++) { __noWords(); if (primaryStatusOnHit(src, __tgt({ team: 'red', health: 100, maxHealth: 100 }), () => i / 8)) n++; } return n; })`), [0, 0, 0], 'statuses put on');
        sameJSON(J(`[ELEMENT_ATTACKS.rock.chew, ELEMENT_ATTACKS.rock.whip]`), [0.55, 0.45], 'the numbers');
    });

    group('THE METAL FORMS (docs/METAL-LINE.md §1 to §4 the owner\'s answers, §6 as built)');
    check('DEADWEIGHT, SILVERHOOD and the ACCELERATOR BUG: metal, a Brawler, a Mage and a Technician; their kinds of damage and species the owner\'s picks; a second attack and an Ultimate each; METAL not found: no player can get one', () => {
        const r = J(`['deadweight', 'silverhood', 'acceleratorbug'].map(id => { const d = EVOLUTIONS[id]; return [d.name, d.element, d.role, d.hit || d.shot, (evolutionFor({ isFollower: true, element: 'metal', role: d.role }) || {}).id, dmgFormType({ evolved: id, role: d.role }, 'main'), dmgSubclass({ evolved: id }), evoMoveIds(d).length, !!FORM_ULTIMATES[id], formUltPending(id)].join(); })`);
        sameJSON(r, ['DEADWEIGHT,metal,brawler,CHAIN WHIP,deadweight,slashing,spinelegged,1,true,false', 'SILVERHOOD,metal,sniper,TWIN KNIVES,silverhood,piercing,elemental,1,true,false', 'ACCELERATOR BUG,metal,camper,PRONG JAB,acceleratorbug,piercing,drone,1,true,false'], 'the forms');
        ok(J(`elementsFound().indexOf('metal') < 0 && elementsOwned().indexOf('metal') < 0 && recruitElementPool().indexOf('metal') < 0 && elementCardsFound().indexOf('metal') < 0`), 'METAL is not found');
        const m = J(`(function(){ const s = __src({ element: 'metal', evolved: 'deadweight' }), base = dmgApply(__tgt(), 10, s, 'metal', DMG_HIT_MAIN), on = el => dmgApply(__tgt({ isFollower: true, element: el }), 10, s, 'metal', DMG_HIT_MAIN) / base; return ['ice', 'rock', 'blossom', 'fire', 'electric', 'ground'].map(on); })()`);
        ok(m.slice(0, 3).every(x => x > 1) && m.slice(3).every(x => x < 1), 'its whip on ice, rock, BLOOM, fire, electric and ground (the chart): ' + m.map(x => +x.toFixed(3)).join());
    });

    console.log(failures ? `\n${failures} failing` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
