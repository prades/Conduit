// EVOLUTION (js/evolution.js) — the fire brawler molts into the QUILLSTONE (once the Bunker Bloom),
// the electric mage into the THUNDERHEAD (once the Reaver), and so on through the forms.
//
// THE REPORTED CASE: "Make the Bunker Bloom an evolution of the fire brawler
// and the Reaver an evolution of the electric sniper." Asked: automatically at
// a level; a stat boost and a signature move.
// The page boots the facility (js/init.js); its tutorial director would level every follower to TUT.followerLevel, which is switched off here (the levels are the fixture's).
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner, asked whether to move the suites still set up on the old ground floor: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): from the
// switch until then this suite ran on the old floor, the way back; it runs on the tests' own game now, the hexagon floor ('?tutorial=skip'), its set-ups on the floor's rooms and areas. What
// only the old floor had is retired where it was checked, each with a dated note; a check that changed for the floor says so where it is.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)

let failures = 0;
function check(name, fn) {
    try { fn(); console.log('  ok   ' + name); }
    catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); }
}
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const sb = makeBrowserSandbox({});
    const context = vm.createContext(sb); vm.runInContext(FOE, context);
    for (const rel of scriptOrder()) {
        try { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), context, { filename: rel }); } catch (e) {}
    }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = src => vm.runInContext(src, context);
    vm.runInContext('globalThis.__arm = (f, id) => { const d = evolvedDef(f); f.alt = id || (f.move && evoMoveAllowed(f, d, f.move) ? f.move : evoMoveIds(d)[0]); f._altLive = null; f._altWind = 1; };', context);   // (the alternate as a chosen mode, js/moves.js: __arm locks a follower on its alternate and fires it on the next evolutionTick)
    run(`gameState.running = true; facilityBlackoutSet(false); unlockedElements = new Set(ELEMENTS.map(e => e.id)); TUT.followerLevel = 0;`);
    // THE OPEN FIELD. Most scenes here are staged off the map (around x 20, y 2): an open field with nothing in it, where a move's own mechanics are measured (its damage, jumps, waits, stuns). Since build
    // 2026-11-06i every move needs sight (the owner: "Need sight"), and SONIC ROLL's dash a straight walk; off the map there is no floor, so here, between two points both off the map, sight and a straight walk
    // are taken as clear. On the map they are the game's own: the moves' sight there is tested in tests/cover.js, and the scenes put on real floor here (QUILL BURST, HEXFIRE) use it.
    run(`{ const sees = facilitySeesFrom, los = facilityLosFrom, off = (x, y) => !facilityRoomAt(x, y, _fp.F);
        facilitySeesFrom = (x0, y0, x1, y1) => (off(x0, y0) && off(x1, y1)) || sees(x0, y0, x1, y1);
        facilityLosFrom = (x0, y0, x1, y1) => (off(x0, y0) && off(x1, y1)) || los(x0, y0, x1, y1); }`);

    // A follower of this element and role, one XP short of `lv`.
    const mk = (el, role, lv) => run(`(function(){
        spawnFollowerAtCrystal('${el}'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.role = '${role}';
        const L = Math.min(${lv}, LEVEL_CAP); f.level = L - 1; f.xp = xpForLevel(L) - 1; _applyFollowerLevel(f, true); globalThis.__f = f; return followers.length - 1; })()`);   /* (a level asked above the cap is the cap: 10 since build 2026-11-17gj; the checks' "level 20" is history) */
    const lvlUp = `gainXp(__f, 5);`;

    console.log('\nWHO EVOLVES, AND WHEN');
    check('THE ASK: a FIRE BRAWLER reaching level 20 becomes the QUILLSTONE (design No. 354, which replaced the Bunker Bloom), there and then', () => {
        mk('fire', 'brawler', 20);
        const r = run(`(function(){ const before = !!__f.evolved; ${lvlUp} return { before, evo: __f.evolved, lv: __f.level, molt: __f._moltAt === frame, tag: unitTypeLabel(__f) }; })()`);
        ok(!r.before, 'evolved before level 20');
        same(r.evo, 'quillstone', 'its form'); same(r.lv, Math.min(20, run('LEVEL_CAP')), 'level'); ok(r.molt, 'no molt started');
        same(r.tag, 'QUILLSTONE', 'its tag'); ok(run('EVOLUTIONS.bloom.legacy === true'), 'the Bunker Bloom is no longer handed out');
    });
    check('THE ASK: an ELECTRIC SNIPER reaching its level becomes the THUNDERHEAD (design No. 541, which replaced the Reaver)', () => {
        mk('electric', 'sniper', 20); run(lvlUp);
        same(run('__f.evolved'), 'thunderhead', 'its form'); same(run('unitTypeLabel(__f)'), 'THUNDERHEAD', 'its tag'); ok(run('EVOLUTIONS.reaver.legacy === true'), 'the Reaver is no longer handed out');
    });
    check('THE ASK: a FLUX SNIPER (the void mage) reaching level 20 becomes the VOIDSTAR (design No. 637, which replaced the Serpent)', () => {
        mk('flux', 'sniper', 20); run(lvlUp);
        const r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f) })');
        same(r.evo, 'voidstar', 'its form'); same(r.tag, 'VOIDSTAR', 'its tag'); ok(run('EVOLUTIONS.serpent.legacy === true'), 'the Serpent is no longer handed out');
        mk('flux', 'brawler', 20); run(lvlUp); same(run('__f.evolved'), 'mimic', 'a flux brawler is the Rift Mimic');
        same(run('unitTypeLabel(__f)'), 'RIFT MIMIC', 'its tag'); same(run('__f.role'), 'brawler', 'its role');
        mk('flux', 'hybrid', 20); run(lvlUp); same(run('__f.evolved'), 'mimic', 'a hybrid fights as a brawler');
        mk('flux', 'camper', 20); run(lvlUp); same(run('__f.evolved'), 'gooproxy', 'a flux technician is the Goo Proxy');
    });
    check('THE ASK ("the old core brawler is going to be switched to the technician class"; "Swap it"): a CORE TECHNICIAN becomes the HAMMER SLUG (design No. 467); a core brawler is the Jelly Ram now; an ELECTRIC BRAWLER becomes the STATIC ORB', () => {
        mk('core', 'camper', 20); run(lvlUp); same(run('__f.evolved'), 'hammerslug', 'core technician'); same(run('unitTypeLabel(__f)'), 'HAMMER SLUG', 'its tag'); same(run('__f.role'), 'camper', 'its role'); ok(run('EVOLUTIONS.warden.legacy === true'), 'the Aegis Warden is handed out again');
        mk('core', 'brawler', 20); run(lvlUp); same(run('__f.evolved'), 'jellyram', 'a core brawler (its new form, the Jelly Ram)');
        mk('electric', 'brawler', 20); run(lvlUp); same(run('__f.evolved'), 'electroskink', 'electric brawler (the Electro Skink since build 2026-11-08a)');
        same(run('unitTypeLabel(__f)'), 'ELECTRO SKINK', 'its tag'); ok(run('EVOLUTIONS.staticorb.aside === true && !EVOLUTIONS.staticorb.legacy'), 'the Static Orb is set aside, kept whole (METAL\'s Brawler to be)'); ok(run('EVOLUTIONS.prism.legacy === true'), 'the Prism Hood design went to the fire mage'); ok(run('EVOLUTIONS.voltring.legacy === true'), 'the Volt Ring placeholder is no longer handed out'); ok(run('EVOLUTIONS.manta.legacy === true'), 'the Storm Manta is no longer handed out');
        mk('electric', 'sniper', 20); run(lvlUp); same(run('__f.evolved'), 'thunderhead', 'the electric sniper is the Thunderhead');
    });
    check('THE ASK: a FIRE SNIPER becomes the CINDER HALO (design No. 90, the ring drone); a fire brawler is still the Bunker Bloom', () => {
        mk('fire', 'sniper', 20); run(lvlUp);
        const r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role })');
        same(r.evo, 'embercowl', 'its form'); same(r.tag, 'EMBER HOOD', 'its tag'); ok(run('EVOLUTIONS.halo.legacy === true'), 'the Cinder Halo design went to the electric brawler'); same(r.role, 'sniper', 'its role');
        mk('fire', 'brawler', 20); run(lvlUp); same(run('__f.evolved'), 'quillstone', 'the fire brawler');
    });
    check('THE ASK: a TOXIC SNIPER becomes the ROTSHARD (design No. 101, the crystal eaten by its pool); a toxic BRAWLER the SEEPER (No. 578, which replaced the Caldera); a toxic technician the BLIGHT SPIDER', () => {
        mk('toxic', 'sniper', 20); run(lvlUp);
        const r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role })');
        same(r.evo, 'rotshard', 'its form'); same(r.tag, 'ROTSHARD', 'its tag'); same(r.role, 'sniper', 'its role');
        mk('toxic', 'brawler', 20); run(lvlUp); same(run('__f.evolved'), 'seeper', 'a toxic brawler is the Seeper'); same(run('unitTypeLabel(__f)'), 'SEEPER', 'its tag'); ok(run('EVOLUTIONS.caldera.legacy === true'), 'the Caldera is no longer handed out');
        mk('toxic', 'camper', 20); run(lvlUp); same(run('__f.evolved'), 'blightspider', 'a toxic technician is the Blight Spider');
    });
    check('THE ASK: a CORE MAGE (the role id is still "sniper") becomes the HORNSHELL (design No. 220, which replaced the Petal Aegis); a core technician is the Hammer Slug, a core brawler the Jelly Ram', () => {
        mk('core', 'sniper', 20); run(lvlUp);
        const r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role })');
        same(r.evo, 'hornshell', 'its form'); same(r.tag, 'HORNSHELL', 'its tag'); same(r.role, 'sniper', 'its role id');
        ok(run('EVOLUTIONS.petal.legacy === true'), 'the Petal Aegis is no longer handed out'); same(run('evolutionFor({ isFollower: true, element: "core", role: "sniper" }).id'), 'hornshell', 'evolutionFor');
        mk('core', 'camper', 20); run(lvlUp); same(run('__f.evolved'), 'hammerslug', 'the core technician');
        mk('core', 'brawler', 20); run(lvlUp); same(run('__f.evolved'), 'jellyram', 'a core brawler is the Jelly Ram');
    });
    check('THE ASK: the ranged role is a MAGE and the post-holding role a TECHNICIAN on screen (their ids stay "sniper" and "camper")', () => {
        same(run('roleLabel("sniper")'), 'MAGE', 'sniper'); same(run('roleLabel("brawler")'), 'BRAWLER', 'brawler'); same(run('roleLabel("camper")'), 'TECHNICIAN', 'camper'); same(run('roleLabel("hybrid")'), 'HYBRID', 'hybrid'); same(run('roleLabel(null)'), '', 'none');
        mk('flux', 'sniper', 5); same(run('unitTypeLabel(__f)'), 'FLUX MAGE', 'the tag over a unit');
        
        const HTML = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
        ok(!/<strong>Sniper<\/strong>/.test(HTML) && /<strong>Mage<\/strong>/.test(HTML), 'the index still describes a Sniper');
    });
    check('THE ASK: an ICE BRAWLER becomes the FROST MAW (design No. 156) (the ice technician is the Igloo Skater, the ice mage the Rimestar)', () => {
        mk('ice', 'brawler', 20); run(lvlUp);
        const r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role })');
        same(r.evo, 'maw', 'its form'); same(r.tag, 'FROST MAW', 'its tag'); same(r.role, 'brawler', 'its role');
        mk('ice', 'hybrid', 20); run(lvlUp); same(run('__f.evolved'), 'maw', 'a hybrid fights as a brawler');
    });
    check('…every element and role has its form now; nobody evolves before level 8 (energy cards, build 2026-11-09s: it was 10)', () => {
        for (const el of ['fire', 'electric', 'flux', 'core', 'toxic', 'ice']) for (const role of ['brawler', 'sniper', 'camper']) ok(run(`!!evolutionFor({ isFollower: true, element: '${el}', role: '${role}' })`), 'no form for a ' + el + ' ' + role);
        mk('fire', 'brawler', 7); run(lvlUp); same(run('__f.evolved || null'), null, 'a fire brawler at 7');
        mk('fire', 'brawler', 8); run(lvlUp); same(run('__f.evolved'), 'quillstone', 'a fire brawler at 8');
        same(run('EVOLVE_LEVEL'), 8, 'THE ASK (the owner, 2026-11-09: "when they reach level 8 and they have an energy card"): they evolve at level 8');
    });
    check('THE ASK ("add the new technician forms now"): a FLUX TECHNICIAN becomes the GOO PROXY, a FIRE one the THERMITE BURROWER, an ICE one the IGLOO SKATER; each stays a technician', () => {
        for (const [el, id, name] of [['flux', 'gooproxy', 'GOO PROXY'], ['fire', 'thermite', 'THERMITE BURROWER'], ['ice', 'igloo', 'IGLOO SKATER'], ['toxic', 'blightspider', 'BLIGHT SPIDER'], ['electric', 'hovershell', 'MANTA RAY']]) {
            mk(el, 'camper', 20); run(lvlUp);
            const r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role, molt: __f._moltAt === frame })');
            same(r.evo, id, el + ' technician'); same(r.tag, name, el + ' tag'); same(r.role, 'camper', el + ' role'); ok(r.molt, el + ': no molt');
            same(run(`evolutionFor({ isFollower: true, element: '${el}', role: 'camper' }).id`), id, el + ' evolutionFor');
        }
        same(run('Object.values(EVOLUTIONS).filter(d => !d.legacy && d.role === "camper").map(d => d.id).sort().join()'), 'acceleratorbug,amberlash,blightspider,coralcrab,divepod,dustfeeler,gooproxy,hammerslug,hovershell,igloo,thermite', 'the technicians\' forms (BLOOM\'s coral crab since build 2026-11-08m; GROUND\'s DUST FEELER since its stage 2, made only in the test chamber: docs/GROUND-LINE.md §5.2)');
    });
    check('THE ASK ("they help traverse the battlefield and provide exploration tools [...] I will put them in later"): the new technicians\' forms had no signature move of their own: BASH was their second attack (build 2026-11-07ss, "BASH for now") until each got its own (build 2026-11-09c, the owner\'s picks: tests/ninemoves.js), and on their normal attack they fire none', () => {
        for (const [id, nm, mid] of [['gooproxy', 'PHASE SWAP', 'phase_swap'], ['igloo', 'SKATE CHARGE', 'skate_charge'], ['blightspider', 'VENOM BITE', 'venom_bite'], ['hovershell', 'SHOCK ZAP', 'shock_zap'], ['rimestar', 'ICICLE VOLLEY', 'icicle_volley']]) {   // (the Thermite Burrower has MAGMA VENT since build 2026-11-06m: tests/followercombat.js)
 same(run('EVOLUTIONS.' + id + '.move || null'), nm, id + '\'s move'); same(run('JSON.stringify(EVOLUTIONS.' + id + '.moves || null)'), JSON.stringify([mid]), id + '\'s moves'); same(run(`evoMoveOf({ evolved: '${id}' })`), null, id + ' fires a move on its normal attack'); }
        const r = run(`(function(){ followers.length = 0; spawnFollowerAtCrystal('flux'); const f = followers[0]; f.returningToCrystal = false; f.role = 'camper'; f.evolved = 'gooproxy'; f._moltAt = -1e9; f._sigCd = 0;
            const t0 = floatingTexts.length, fx0 = elementEffects.length; for (let i = 0; i < 400; i++) evolutionTick();
            return { role: f.role, texts: floatingTexts.length - t0, fx: elementEffects.length - fx0, sig: f._sigAt === undefined }; })()`);
        same(r.role, 'camper', 'its role'); same(r.texts, 0, 'a move was announced'); same(r.fx, 0, 'a move went off'); ok(r.sig, 'a move was marked as fired');
    });
    check('THE ASK ("do the Jelly Ram and Ice Mage now"): a CORE BRAWLER becomes the JELLY RAM (design No. 860), with no move (its AEGIS BURST went with the followers\' shield); an ICE MAGE becomes the RIMESTAR (No. 861), with no move (it was still an Ice Mage to the specimens, till the Specimens went, 2026-12-11)', () => {
        mk('core', 'brawler', 20); run(lvlUp);
        let r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role, move: evoMoveOf(__f) && evoMoveOf(__f).id })');
        same(r.evo, 'jellyram', 'core brawler'); same(r.tag, 'JELLY RAM', 'its tag'); same(r.role, 'brawler', 'its role'); same(r.move, null, 'its move');
        mk('ice', 'sniper', 20); run(lvlUp);
        r = run('({ evo: __f.evolved, tag: unitTypeLabel(__f), role: __f.role, move: evoMoveOf(__f) })');
        same(r.evo, 'rimestar', 'ice mage'); same(r.tag, 'RIMESTAR', 'its tag'); same(r.role, 'sniper', 'its role'); same(r.move, null, 'its move');
        same(run('Object.values(EVOLUTIONS).filter(d => !d.legacy && d.role === "brawler" && d.element === "core").map(d => d.id).join()'), 'jellyram', 'the core brawler\'s forms');
    });
    check('a follower already past level 20 (an old save) evolves on the next tick', () => {
        const r = run(`(function(){ spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1]; f.role = 'brawler'; f.level = 34; f.xp = xpForLevel(34); _applyFollowerLevel(f, true);
            frame = Math.ceil((frame + 1) / 30) * 30; evolutionTick(); return f.evolved; })()`);
        same(r, 'quillstone', 'its form');
    });

    console.log('\nWHAT IT GAINS');
    check('THE ASK: health and power × EVOLVE_MULT — and they survive the next level-up', () => {
        // The control is a plain follower of the same stats that cannot evolve (every element and role has a form now, so its form is switched off for the check); the twin is a fire brawler turned Bunker Bloom.
        const r = run(`(function(){ const evoFor = evolutionFor; evolutionFor = f => f.__control ? null : evoFor(f); try { mkTwin = (ev) => { spawnFollowerAtCrystal(ev ? 'fire' : 'toxic'); const f = followers[followers.length - 1]; f.role = ev ? 'brawler' : 'camper';
                f.base = { hp: 40, attack: 12, defense: 10, specialAttack: 10, accuracy: 10, will: 20, speed: 10 }; f.level = LEVEL_CAP - 1; f.xp = xpForLevel(LEVEL_CAP - 1); if (ev) f.evolved = 'bloom'; _applyFollowerLevel(f, true); return f; };
            const a = mkTwin(false), b = mkTwin(true); a.__control = true; b._moltAt = -1e9;
            const r1 = { hp: b.maxHealth / a.maxHealth, pw: b.power / a.power, lean: dmgLean(b) };
            a.xp = xpForLevel(LEVEL_CAP); b.xp = xpForLevel(LEVEL_CAP); gainXp(a, 1); gainXp(b, 1);
            return { r1, r2: { hp: b.maxHealth / a.maxHealth, pw: b.power / a.power, lv: [a.level, b.level], ctl: a.evolved || null } }; } finally { evolutionFor = evoFor; } })()`);
        const M = run('EVOLVE_MULT'); same(r.r2.ctl, null, 'the control evolved');
        ok(Math.abs(r.r1.hp - M) < 0.05 && Math.abs(r.r1.pw - M * (1 - run('DMG_LEAN_STEP') * r.r1.lean)) < 0.1, 'at evolving (power: × EVOLVE_MULT, then its form\'s lean, docs/COMBAT.md §7.7): ' + JSON.stringify(r.r1));
        ok(Math.abs(r.r2.hp - M) < 0.05 && Math.abs(r.r2.pw - M * (1 - run('DMG_LEAN_STEP') * r.r1.lean)) < 0.1 && r.r2.lv[1] === run('LEVEL_CAP'), 'after a level-up: ' + JSON.stringify(r.r2));
    });
    check('THE ASK: PETAL BLAZE — a ring of fire that hits and burns everything close, then waits', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1]; f.role = 'brawler'; f.evolved = 'bloom'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x) => { const p = __foe(x, 2, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const near = mkP(21), far = mkP(24);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const out = { near: 1e6 - near.health, burn: near.burning > 0, far: 1e6 - far.health, cd: f._sigCd };
            near.health = 1e6; evolutionTick(); out.again = 1e6 - near.health;
            near.dead = far.dead = true; return out; })()`);
        ok(r.near > 0 && r.burn, 'the close one: ' + JSON.stringify(r));
        same(r.far, 0, 'damage 4 tiles away');
        ok(r.cd > 150 && r.again === 0, 'it fired again at once: ' + JSON.stringify(r));
    });
    // QUILL BURST: the roll-and-splash volley (2026-10-30) is SUPERSEDED by the owner's follower combat brief (2026-11-02): five quills at once, each stopping at its first enemy, no
    // splash, no roll (docs/FOLLOWER-COMBAT-REDESIGN.md). The quills' own checks are in tests/followercombat.js; here, that the Quillstone fires it and the Bunker Bloom keeps its own move.
    check('QUILL BURST (the redesign): the Quillstone turns and fires five quills at once (QUILL_FIRE frames after the cast) at the nearest enemy in reach, then waits; the Bunker Bloom keeps its ring of fire (PETAL BLAZE)', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0; followerProjectiles.length = 0;
            const c = [..._fp.cellsP.values()].find(q => _fp.cellsP.has((q[0] + 5) + ',' + q[1]) && facilitySeesFrom(q[0], q[1], q[0] + 5, q[1]));   // (on the floor, in sight: a move that flies is aimed only at what the follower sees, Milestone Two)
            spawnFollowerAtCrystal('fire'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'quillstone'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = c[0]; f.y = c[1]; f.stance = 'hold';
            const p = __foe(c[0] + 3, c[1], { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
            frame++; __arm(f); evolutionTick(); for (let i = 0; i < QUILL_FIRE; i++) { frame++; evolutionTick(); }   // (it turns, and its quills leave QUILL_FIRE frames after: build 2026-11-11n)
            const q = followerProjectiles.filter(x => x.kind === 'quill'), out = { n: q.length, cd: f._sigCd, src: q.every(x => x.source === f) };
            followerProjectiles.length = 0; p.dead = true; return out; })()`);
        same(r.n, 5, 'quills'); same(r.cd, 120, 'its wait (half the old 240 since build 2026-11-10a)'); ok(r.src, 'the quills are its own');
        same(run(`MOVES.petal_blaze.fn.toString().indexOf('petalBlaze(') >= 0 && MOVES.quill_burst.fn.toString().indexOf('quillBurst(') >= 0 && MOVES.quill_burst.fn.toString().indexOf('petalBlaze') < 0`), true, 'the two moves');
    });
    // ARC VOLLEY (the charged arc that jumps to the ones beside it) left the THUNDERHEAD with the redesign (the owner, 2026-11-02, "Its everyday shot": CHAIN LIGHTNING is its shot, STATIC VORTEX
    // its move; tests/followercombat.js). The REAVER keeps it, checked next.
    check('the THUNDERHEAD (the electric mage) fires STATIC VORTEX now, not ARC VOLLEY', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); elementEffects.length = 0;
            spawnFollowerAtCrystal('electric'); const f = followers[followers.length - 1]; f.role = 'sniper'; f.evolved = 'thunderhead'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const p = __foe(24, 2, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
            frame++; __arm(f); evolutionTick();
            const out = { vortex: elementEffects.filter(e => e.type === 'staticVortex').length, move: evoMoveOf(f).id, cd: f._sigCd };
            p.dead = true; elementEffects.length = 0; return out; })()`);
        same(r.vortex, 1, 'a vortex cast'); same(r.move, 'static_vortex', 'its move'); same(r.cd, 165, 'its wait (half the old 330 since build 2026-11-10a)');
    });

    check('the legacy REAVER still fires ARC VOLLEY for a follower already evolved into it', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            spawnFollowerAtCrystal('electric'); const f = followers[followers.length - 1]; f.role = 'sniper'; f.evolved = 'reaver'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP(24, 2), b = mkP(25.5, 2.5), c = mkP(26.8, 1.5), lone = mkP(32, 2), tooFar = mkP(20, 40);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, out = { a: d(a), b: d(b), c: d(c), lone: d(lone), arcs: (f._arcPts || []).length };
            [a, b, c, lone, tooFar].forEach(p => p.dead = true); return out; })()`);
        ok(r.a > r.b && r.b > 0 && r.c > 0, 'the arc and its jumps: ' + JSON.stringify(r));
        same(r.lone, 0, 'damage to one out of reach of any jump');
        same(r.arcs, 3, 'arcs drawn');
    });

    // HEXFIRE: the six instant rounds that set their targets burning are SUPERSEDED by the owner's follower combat brief (2026-11-02): a fire shot that lands as a stationary burning circle,
    // enemies only (tests/followercombat.js). Here, that the Ember Hood and the retired Cinder Halo (which shares its replacement's move) both fire it.
    check('HEXFIRE (the redesign; since build 2026-11-12h no shot: the owner, "it barely hits the enemy when they\'re rushing towards you", "no projectile"): the Ember Hood and the retired Cinder Halo open one burning circle at once under the nearest enemy in reach, then wait', () => {
        const r = run(`(function(){ const out = {};
            for (const evo of ['embercowl', 'halo']) { actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0; followerProjectiles.length = 0;
                const c = [..._fp.cellsP.values()].find(q => _fp.cellsP.has((q[0] + 5) + ',' + q[1]) && facilitySeesFrom(q[0], q[1], q[0] + 5, q[1]));   // (on the floor, in sight: Milestone Two)
                spawnFollowerAtCrystal('fire'); const f = followers[0]; f.role = 'sniper'; f.evolved = evo; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = c[0]; f.y = c[1];
                const p = __foe(c[0] + 5, c[1], { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
                frame++; __arm(f); evolutionTick();
                const h = elementEffects.filter(x => x.type === 'hexfire' && x.by === f); out[evo] = { n: h.length, shots: followerProjectiles.filter(x => x.kind === 'hex').length, under: h.length && Math.hypot(h[0].x - p.x, h[0].y - p.y) < 1e-9, cd: f._sigCd };
                followerProjectiles.length = 0; elementEffects.length = 0; p.dead = true; }
            return out; })()`);
        for (const evo of ['embercowl', 'halo']) { same(r[evo].n, 1, evo + ': its circles'); same(r[evo].shots, 0, evo + ': its shots (none)'); ok(r[evo].under, evo + ': the circle is not under the enemy'); same(r[evo].cd, 165, evo + ': its wait (half the old 330 since build 2026-11-10a)'); }
    });

    check('THE ASK: CORRODE SHOT eats the armour of the enemy it hits, with a weaker corrosion splashed over its neighbours; since build 2026-11-07ss it is the Rotshard\'s EVERYDAY SHOT (the design notes\' primary), ROTTEN DECOY its second attack', () => {
        same(run('EVOLUTIONS.rotshard.shot'), 'CORRODE SHOT', 'its everyday shot'); same(run('JSON.stringify(evoMoveIds(EVOLUTIONS.rotshard))'), '["rotten_decoy"]', 'its second attack');
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('toxic'); const f = followers[0]; f.role = 'sniper'; f.evolved = 'rotshard'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP(24, 2), b = mkP(25, 2.8), far = mkP(40, 2), apart = mkP(24, 7);
            frame++; const hook = evoShotOnHit(f, 5); if (hook) hook(a);   // (its shot lands on a: what the shot does where it lands)
            const out = { hook: typeof hook, sa: [a.defenseShredded, a.defenseShredFactor], sb: [b.defenseShredded, b.defenseShredFactor], sfar: far.defenseShredded || 0, sapart: apart.defenseShredded || 0 };
            [a, b, far, apart].forEach(p => p.dead = true); return out; })()`);
        same(r.hook, 'function', 'the shot does nothing where it lands');
        ok(r.sa[0] >= run('ROT_SHRED_FRAMES') && r.sa[1] <= run('ROT_SHRED'), 'the target\'s armour: ' + JSON.stringify(r));
        ok(r.sb[0] > 0 && r.sb[0] < r.sa[0] && r.sb[1] > r.sa[1] && r.sb[1] < 1, 'the neighbour\'s weaker corrosion: ' + JSON.stringify(r));
        same(r.sfar, 0, 'corroded out of range'); same(r.sapart, 0, 'corroded beyond the splash');
    });

    check('THE ASK: GRAVITY SLAM — it flattens and slams: hits, shoves and slows everything close; a beetle is too heavy to shove', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('flux'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'mimic'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (sp, x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = sp; if (sp === 'beetle') p.isBoss = true; p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP('ant', 21.2, 2), b = mkP('ant', 20, 3.4), beetle = mkP('beetle', 18.8, 2), far = mkP('ant', 25, 2);
            const a0 = Math.hypot(a.x - f.x, a.y - f.y), beetle0 = beetle.x;
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, out = { a: d(a), b: d(b), beetle: d(beetle), far: d(far), pushed: Math.hypot(a.x - f.x, a.y - f.y) - a0, beetleMoved: beetle.x !== beetle0, slowed: a.slowed > 0 && b.slowed > 0, sf: a.slowFactor, farSlowed: far.slowed > 0, cd: f._sigCd };
            [a, b, beetle, far].forEach(p => p.dead = true); return out; })()`);
        ok(r.a > 0 && r.b > 0 && r.beetle > 0, 'the slam hit: ' + JSON.stringify(r));
        same(r.far, 0, 'damage outside the slam'); ok(!r.farSlowed, 'slowed outside the slam');
        ok(r.pushed > 0.3 && r.slowed && r.sf === run('MIMIC_SLOW') && r.sf < 1, 'shoved and slowed: ' + JSON.stringify(r)); ok(!r.beetleMoved, 'a beetle was shoved'); ok(r.cd > 150, 'it did not wait');
    });

    check('REPORTED ("Remove the bubble shield from the followers and all relevant abilities"): nothing puts a shield on a follower now. The core forms (the Jelly Ram, the Hornshell, the Hammer Slug, the old Aegis Warden and Petal Aegis) have no move and cast nothing with an enemy and a hurt ally in reach; core has no special (a core follower\'s attacks are its physical, Shield Bash) and no ultimate; a creature\'s shield still soaks a hit', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0; const o = {};
            o.moves = ['jellyram', 'hornshell', 'hammerslug', 'warden', 'petal'].filter(id => evoMoveOf({ evolved: id }, EVOLUTIONS[id])).join();
            o.left = ['aegisBurst', 'aegisBloom'].filter(n => typeof globalThis[n] === 'function').join() + (typeof WARDEN_SHIELD !== 'undefined' || typeof PETAL_SHIELD !== 'undefined' ? ',constants' : '');
            o.special = typeof ELEMENT_ATTACKS.core.special; o.ult = typeof FOLLOWER_ULTIMATES; o.otherUlts = typeof ELEMENT_ATTACKS.core.physical;   // (no element has an ultimate since build 2026-11-09b: each evolved form has its own)
            const mkP = (x) => { const p = __foe(x, 2, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            o.cast = [];
            for (const id of ['jellyram', 'hornshell', 'hammerslug', 'warden', 'petal']) {
                followers.length = 0; actors = actors.filter(a => !(!!a && !!a.isRival));
                spawnFollowerAtCrystal('core'); const f = followers[0]; f.role = EVOLUTIONS[id].role; f.evolved = id; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
                spawnFollowerAtCrystal('fire'); const al = followers[1]; al.returningToCrystal = false; al.x = 21; al.y = 2; al.health = Math.round(al.maxHealth * 0.3); al.shielded = false; al.shieldAmount = 0;
                const p = mkP(21.4); for (let k = 0; k < 3; k++) { frame++; __arm(f); evolutionTick(); }
                if (al.shielded || f.shielded) o.cast.push(id);   // (no shield: since build 2026-11-07ss the Jelly Ram, Hornshell and Hammer Slug have BASH, which rams the enemy and shields nobody)
                p.dead = true;
            }
            // a core follower's attacks, many of them, with a hurt ally beside it: Shield Bash every time, never a shield on anyone
            followers.length = 0; actors = actors.filter(a => !(!!a && !!a.isRival));
            spawnFollowerAtCrystal('core'); const c = followers[0]; c.returningToCrystal = false; c.role = 'hybrid'; c.x = 20; c.y = 2;
            spawnFollowerAtCrystal('fire'); const al2 = followers[1]; al2.returningToCrystal = false; al2.x = 20.5; al2.y = 2.5; al2.shielded = false;
            const tgt = mkP(21); let bashes = 0;
            for (let k = 0; k < 200; k++) { c.attackCooldown = 0; c.currentWill = 100; c.invulnerable = 0; const h0 = tgt.health; followerAttack(c, tgt); if (tgt.health < h0) bashes++; if (al2.shielded || c.shielded || c.invulnerable > 0) { o.shieldedBy = k; break; } }
            o.bashes = bashes;
            // a creature's shield is the creatures' own and still works: it soaks the hit
            tgt.shielded = true; tgt.shieldAmount = 50; const h1 = tgt.health; applyDamage(tgt, 10, c, 'core'); o.soak = [tgt.health === h1, tgt.shieldAmount]; tgt.dead = true;
            return o; })()`);
        same(r.moves, '', 'core forms with a move'); same(r.left, '', 'the shield moves are still defined'); same(r.cast.join(), '', 'cast with an enemy in reach');
        same(r.special, 'undefined', 'core still has a special (Radiant Pulse)'); same(r.ult, 'undefined', 'an element still has an ultimate (Shield Grant was core\'s; every element\'s is gone since build 2026-11-09b)'); same(r.otherUlts, 'function', 'core\'s physical (Shield Bash)');
        same(r.shieldedBy, undefined, 'a core follower\'s attack shielded someone'); same(r.bashes, 200, 'every attack a Shield Bash that hit');
        same(r.soak.join(), 'true,40', 'a creature\'s shield did not soak the hit');
        const draw = fs.readFileSync(path.join(ROOT, 'js/draw.js'), 'utf8'), helpers = fs.readFileSync(path.join(ROOT, 'js/helpers.js'), 'utf8');
        ok(!/_drawFollowerShield|ellipse\(px, py - 32, 17, 22/.test(draw), 'the bubble is still drawn'); ok(!/_shieldHitAt/.test(draw + helpers), 'the bubble\'s hit flash is still kept');
        ok(/isFollower && typeof actor\.ultimateCharge === "number" && typeof followerUltimate === "function" && followerUltimate\(actor\)/.test(draw), 'the bar is not drawn only for a follower with an Ultimate (its form\'s own or its element\'s: a core form without its own has none)');
    });
    check('THE ASK: ERUPTION — the crater bursts over everything close: toxic damage and eaten armour', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('toxic'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'seeper'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP(21.2, 2), b = mkP(20, 3.5), far = mkP(24, 2);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, out = { a: d(a), b: d(b), far: d(far), sa: [a.defenseShredded, a.defenseShredFactor], sb: [b.defenseShredded, b.defenseShredFactor], sfar: far.defenseShredded || 0, cd: f._sigCd };
            [a, b, far].forEach(p => p.dead = true);
            const lone = mkP(24, 2); frame++; __arm(f); f._sigAt = undefined; evolutionTick(); out.loneCast = f._sigAt !== undefined; lone.dead = true; return out; })()`);
        ok(r.a > 0 && r.b > 0 && r.a === r.b, 'both in the blast take the same: ' + JSON.stringify(r)); same(r.far, 0, 'damage outside the blast');
        ok(r.sa[0] >= run('CALDERA_SHRED_FRAMES') && r.sa[1] === 0.5 && r.sb[1] === 0.5, 'armour eaten (it takes double): ' + JSON.stringify(r));
        same(r.sfar, 0, 'armour eaten outside the blast'); ok(r.cd > 150, 'it did not wait'); ok(!r.loneCast, 'it erupted with nothing in reach');
    });

    check('the legacy CALDERA still erupts for a follower already evolved into it', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('toxic'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'caldera'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP(21.2, 2), b = mkP(20, 3.5), far = mkP(24, 2);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, out = { a: d(a), b: d(b), far: d(far), sa: [a.defenseShredded, a.defenseShredFactor], sb: [b.defenseShredded, b.defenseShredFactor], sfar: far.defenseShredded || 0, cd: f._sigCd };
            [a, b, far].forEach(p => p.dead = true);
            const lone = mkP(24, 2); frame++; __arm(f); f._sigAt = undefined; evolutionTick(); out.loneCast = f._sigAt !== undefined; lone.dead = true; return out; })()`);
        ok(r.a > 0 && r.b > 0 && r.a === r.b, 'both in the blast take the same: ' + JSON.stringify(r)); same(r.far, 0, 'damage outside the blast');
        ok(r.sa[0] >= run('CALDERA_SHRED_FRAMES') && r.sa[1] === 0.5 && r.sb[1] === 0.5, 'armour eaten (it takes double): ' + JSON.stringify(r));
        same(r.sfar, 0, 'armour eaten outside the blast'); ok(r.cd > 150, 'it did not wait'); ok(!r.loneCast, 'it erupted with nothing in reach');
    });

    check('THE ASK: CHOMP — the fangs slam down on the nearest enemy: ice damage, frozen stiff; the ones beside it slowed', () => {
        const r = run(`(function(){ let out0; actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('ice'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'maw'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP(21.2, 2), b = mkP(21.9, 2.8), far = mkP(24, 2), apart = mkP(21.2, 5);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            out0 = { early: 1e6 - a.health, jaws: elementEffects.some(e => e.type === 'mawchomp') }; for (let i = 0; i < MAW_CHOMP.snap + 12; i++) updateElementEffects();   // (the bite lands as the jaws shut)
            const d = p => 1e6 - p.health, out = { early: out0.early, jaws: out0.jaws, a: d(a), b: d(b), far: d(far), stunA: a.hitStun || 0, stunB: b.hitStun || 0, realA: a.stunned || 0, realB: b.stunned || 0, slowA: a.slowed > 0, slowB: a.slowed > 0 && b.slowed > 0, sf: b.slowFactor, farSlow: far.slowed > 0, apartSlow: apart.slowed > 0, cd: f._sigCd };
            [a, b, far, apart].forEach(p => p.dead = true);
            const lone = mkP(23.5, 2); frame++; __arm(f); f._sigAt = undefined; evolutionTick(); out.loneCast = f._sigAt !== undefined; lone.dead = true; return out; })()`);
        ok(r.jaws && r.early === 0, 'the Maw rears up first, no bite yet: ' + JSON.stringify(r)); ok(r.a > 0 && r.b === 0, 'one bite, into the nearest, as the jaws shut: ' + JSON.stringify(r)); ok(r.stunA >= 60 && r.stunB === 0, 'frozen stiff (only the one bitten): ' + JSON.stringify(r)); ok(r.realA >= 60 && r.realB === 0, 'the stun is real, not a number nothing reads (only the one bitten): ' + JSON.stringify(r));
        ok(r.slowB && r.sf <= 0.6 && r.sf > 0 && !r.farSlow && !r.apartSlow, 'the ones beside it slowed: ' + JSON.stringify(r)); ok(r.cd > 125, 'it did not wait'); ok(!r.loneCast, 'it bit at something out of reach');
    });

    check('the VOIDSTAR (the void mage) fires MAELSTROM (build 2026-11-12r; the owner: "Make like a little maelstrom AoE effect that throws like purple crystals everywhere and does damage and disorients them"; it replaced SINGULARITY SHOT): a swirl opens on the nearest enemy it can see, everything in it is bitten and BLINDED (a boss is bitten, not blinded), the beat comes round every MAEL_TICK frames, what is outside is not touched, it ends, and it waits its wind-up', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            spawnFollowerAtCrystal('flux'); const f = followers[followers.length - 1]; f.role = 'sniper'; f.evolved = 'voidstar'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (sp, x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = sp; if (sp === 'beetle') p.isBoss = true; p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const tgt = mkP('ant', 25, 2), mate = mkP('ant', 26.2, 2.4), boss = mkP('ant', 25.6, 1.3), apart = mkP('ant', 29, 2), tooFar = mkP('ant', 40, 2); boss.isBoss = true;
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, e = elementEffects.find(q => q.type === 'maelstrom');
            const first = { tgt: d(tgt), mate: d(mate), boss: d(boss), apart: d(apart), far: d(tooFar), tb: tgt.blinded || 0, mb: mate.blinded || 0, bb: boss.blinded || 0, ab: apart.blinded || 0 };
            tgt.blinded = 0; for (let i = 0; i < 31; i++) { frame++; updateElementEffects(); }
            const second = { tgt: d(tgt), tb: tgt.blinded || 0 }, still = !!e && e.x === 25 && e.y === 2;
            for (let i = 0; i < 200; i++) { frame++; updateElementEffects(); }
            const out = { first, second, still, ended: !elementEffects.some(q => q.type === 'maelstrom'), cd: f._sigCd, at: f._maelAt !== undefined, move: EVOLUTIONS.voidstar.move, ids: evoMoveIds(EVOLUTIONS.voidstar).join(), k: [MAEL_RANGE, MAEL_RADIUS, MAEL_LIFE, MAEL_TICK, MAEL_BITE, MAEL_BLIND].join() };
            [tgt, mate, boss, apart, tooFar].forEach(p => p.dead = true); return out; })()`);
        const F = r.first; ok(F.tgt > 0 && F.mate > 0 && F.boss > 0, 'not everything in it was bitten: ' + JSON.stringify(r)); same(F.tb, 45, 'the target\'s blind'); same(F.mb, 45, 'the one beside it\'s blind'); same(F.bb, 0, 'a boss was blinded'); same(F.apart, 0, 'one outside it was bitten'); same(F.ab, 0, 'one outside it was blinded'); same(F.far, 0, 'one out of reach was hit');
        ok(r.second.tgt > F.tgt, 'no second beat: ' + JSON.stringify(r.second)); same(r.second.tb, 45, 'the beat starts the blind afresh'); ok(r.still, 'it moved'); ok(r.ended, 'it did not end'); ok(r.cd > 150, 'it did not wait: ' + r.cd); ok(r.at, 'when it went off'); same(r.move, 'MAELSTROM', 'its move'); same(r.ids, 'maelstrom', 'its moves'); same(r.k, '6.5,1.8,180,30,0.3,45', 'its reach, radius, life, beat, bite and blind');
    });

    check('A PRIMARY ATTACK CARRIES A STATUS (build 2026-11-13j; the owner, 2026-11-13: "the primary attacks should add stuff like stun, slow, poisoned, and blinded, and perhaps burning"; approved the table, 25% a hit): the fifteen forms with a primary attack each add theirs on about a quarter of their plain hits; a move\'s hit, a technician and a hit that is not a follower\'s add none; a boss is not stunned or blinded', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); const out = { forms: {}, alt: 0, camper: 0, boss: 0, bossSlow: 0, k: PRIMARY_STATUS_CHANCE };
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.health = p.maxHealth = 1e9; p.update = () => {}; return p; };
            const mk = (id, role, el) => { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.role = role; f.evolved = id; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); return f; };
            const flag = { soak: t => t.soaked > 0, stun: t => t.stunned > 0, slow: t => t.slowed > 0, poison: t => t.toxicWeakened > 0, blind: t => t.blinded > 0, burn: t => t.burning > 0, glitch: t => t.glitched > 0, bleed: t => t.bleeding > 0 }; out.odds = PRIMARY_STATUS_ODDS;
            const clear = t => { t.soaked = t.stunned = t.slowed = t.toxicWeakened = t.blinded = t.burning = t.glitched = t.bleeding = 0; t.health = t.maxHealth; };
            const t = mkP(30, 30), boss = mkP(31, 30); boss.isBoss = true;
            for (const id of Object.keys(PRIMARY_STATUS)) { const d = EVOLUTIONS[id], f = mk(id, d.role, d.element); let n = 0; for (let i = 0; i < 400; i++) { clear(t); applyDamage(t, 5, f, null, false, false, DMG_HIT_MAIN); if (flag[PRIMARY_STATUS[id]](t)) n++; } out.forms[id] = [PRIMARY_STATUS[id], n];
                let a = 0; for (let i = 0; i < 200; i++) { clear(t); applyDamage(t, 5, f, null, false, false, DMG_HIT_ALT); if (flag[PRIMARY_STATUS[id]](t)) a++; } out.alt += a; }
            const c = mk('hammerslug', 'camper', 'core'); for (let i = 0; i < 200; i++) { clear(t); applyDamage(t, 5, c, null, false, false, DMG_HIT_MAIN); if (Object.values(flag).some(g => g(t))) out.camper++; }
            const th = mk('thunderhead', 'sniper', 'electric'), mf = mk('maw', 'brawler', 'ice'); for (let i = 0; i < 200; i++) { clear(boss); applyDamage(boss, 5, th, null, false, false, DMG_HIT_SHOT); if (boss.stunned > 0 || boss.blinded > 0) out.boss++; clear(boss); applyDamage(boss, 5, mf, null, false, false, DMG_HIT_MAIN); if (boss.slowed > 0) out.bossSlow++; }
            actors.forEach(a => { if (!!a && !!a.isRival) a.dead = true; }); return out; })()`);
        same(Object.keys(r.forms).length, 24, 'twenty-four forms (METAL\'s three bleed: docs/METAL-LINE.md §6; the three water forms soak: docs/WATER-LINE.md stage 2; the three GROUND forms slow: docs/GROUND-LINE.md §5.2)'); same(['dustjaw', 'adobe', 'dustfeeler'].map(id => r.forms[id] && r.forms[id][0]).join(), 'slow,slow,slow', 'the GROUND forms\' status'); same(r.k, 0.25, 'PRIMARY_STATUS_CHANCE');
        for (const id in r.forms) { const odds = r.odds[id] !== undefined ? r.odds[id] : 0.25, want = 400 * odds; ok(odds === 1 ? r.forms[id][1] === 400 : Math.abs(r.forms[id][1] - want) < 35 + want * 0.05, id + ' (' + r.forms[id][0] + ', ' + odds * 100 + '%) landed ' + r.forms[id][1] + ' of 400'); }
        same(JSON.stringify(r.odds), JSON.stringify({ sundew: 1, maw: 0.5 }), 'the forms with a chance of their own (build 2026-11-14o, the status buffs: SUNDEW\'s sting poisons every hit, the Frost Maw\'s bite slows half the time)'); same([r.forms.hornshell[0], r.forms.sundew[0], r.forms.maw[0]].join(), 'glitch,poison,slow', 'the Hornshell\'s shot glitches, SUNDEW\'s sting poisons, the Maw\'s bite slows');
        same(r.alt, 0, 'a move\'s hit added a status'); same(r.camper, 0, 'a technician added a status'); same(r.boss, 0, 'a boss was stunned or blinded'); ok(r.bossSlow > 20, 'a boss can be slowed: ' + r.bossSlow);
    });

    check('CHOMP COOLS DOWN (build 2026-11-13x): a Frost Maw locked on CHOMP that has to walk in first bites once, then waits its 2.5 s after the bite is over before the next (until then its cooldown never started when it walked in, and it bit again every 15 frames: 79 bites in 20 seconds where 7 were meant)', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            const p = __foe(21.5, 2, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
            spawnFollowerAtCrystal('ice'); const f = followers[followers.length - 1]; f.role = 'brawler'; f.evolved = 'maw'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2; f.energy = ['ice', 'ice', 'ice']; f.alt = 'chomp'; f.altBoth = false; f._altReadyAt = 0; f._altLive = null;
            const keepB = mawBite, at = []; mawBite = function (who) { if (who === f) at.push(frame); return keepB.apply(this, arguments); };   /* (its own bites: an earlier check's Maw may still stand here) */
            const f00 = frame; try { for (let i = 0; i < 600; i++) { frame++; evolutionTick(); updateElementEffects(); p.x = 21.5; p.y = 2; p.stunned = 0; } } finally { mawBite = keepB; }
            const out = { bites: at.length, gaps: at.slice(1).map((t, i) => t - at[i]), walked: MAW_STAND < 1.5, cd: moveWindupFrames('chomp') }; p.dead = true; followers.splice(followers.indexOf(f), 1); actors = actors.filter(a => a !== f); return out; })()`);
        ok(r.walked, 'it did not have to walk in'); ok(r.bites >= 3 && r.bites <= 4, 'bites in 10 seconds: ' + r.bites + ' (gaps ' + r.gaps.join() + ')'); for (const g of r.gaps) ok(g >= r.cd, 'a bite ' + g + ' frames after the last, under its cooldown of ' + r.cd);
    });

    check('THE FOUR EXTRA ATTACKS (build 2026-11-13v; the owner, 2026-11-13: an extra attack on certain followers fills the coverage grid, open with 2 energy cards): EMBER SLASH (Quillstone: one enemy, Slashing, left burning), RIFT IMPALE (Rift Mimic: it pops up under the enemy, Piercing), BLADE ROLL (Hammer Slug: every enemy on its line, Slashing), BRIAR SWEEP (Thornwhip: every enemy round it, Slashing, pushed out); each is its form\'s second move, locked with one card and open with two', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); const out = {};
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const mk = (id) => { const d = EVOLUTIONS[id]; spawnFollowerAtCrystal(d.element); const f = followers[followers.length - 1]; f.role = d.role; f.evolved = id; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2; f.energy = [d.element, null, null]; return f; };
            const d = p => Math.round((1e6 - p.health) * 100) / 100, clear = () => actors.forEach(a => { if (!!a && !!a.isRival) a.dead = true; });
            const keepStand = typeof facilityStandOk === 'function' ? facilityStandOk : null; if (keepStand) facilityStandOk = () => true;   // (the check's open floor: RIFT IMPALE asks for a spot one can stand on)
            try { for (const [id, mv] of [['quillstone', 'ember_slash'], ['mimic', 'rift_impale'], ['hammerslug', 'blade_roll'], ['shrub', 'briar_sweep'], ['seeper', 'toxic_stomp']]) {
                const f = mk(id), def = evolvedDef(f), o = out[mv] = { second: evoMoveIds(def)[1], one: evoMoveAllowed(f, def, mv), first: evoMoveAllowed(f, def, evoMoveIds(def)[0]) };
                f.energy = [f.element, f.element, null]; o.two = evoMoveAllowed(f, def, mv); o.type = DMG_FORM[id].extra; o.info = !!MOVE_INFO[MOVES[mv].name] && MOVE_INFO[MOVES[mv].name]().length >= 3; o.reach = moveReach(mv) > 0;
                const a = mkP(21.2, 2), b = mkP(22.4, 2), far = mkP(40, 2); frame++; o.fired = MOVES[mv].fn(f); o.atOnce = d(a); o.hidden = (f._fxHideUntil || 0) > frame; for (let i = 0; i < 70; i++) { frame++; updateElementEffects(); } o.a = d(a); o.b = d(b); o.far = d(far); o.burn = a.burning || 0; o.glitch = a.glitched || 0; o.close = !!MOVES[mv].close; o.at = [Math.round(f.x * 10) / 10, f.y]; o.pushed = Math.abs((a.kbVX || 0)) + Math.abs((a.kbVY || 0)) > 0; o.cd = f._sigCd;
                clear(); frame++; o.none = MOVES[mv].fn(f); followers.splice(followers.indexOf(f), 1); actors = actors.filter(x => x !== f); } } finally { if (keepStand) facilityStandOk = keepStand; }
            return out; })()`);
        for (const mv in r) { const o = r[mv]; same(o.second, mv, mv + ' is its form\'s second move'); same(o.first, true, mv + ': its first move with one card'); same(o.one, false, mv + ' open with one card'); same(o.two, true, mv + ' locked with two cards'); same(o.fired, true, mv + ' did not fire'); ok(o.a > 0, mv + ' did not hurt the near enemy'); same(o.far, 0, mv + ' hit one out of reach'); same(o.none, false, mv + ' fired at nothing'); ok(o.cd > 0, mv + ' did not wait'); same(o.info, true, mv + ' INFO'); same(o.reach, true, mv + ' reach'); }
        same([r.ember_slash.type, r.rift_impale.type, r.blade_roll.type, r.briar_sweep.type, r.toxic_stomp.type].join(), 'slashing,piercing,slashing,slashing,crushing', 'their types');
        same(r.toxic_stomp.b, 0, 'TOXIC STOMP (the Seeper, build 2026-11-13w: "a stomp attack by the seeper") hit one outside its circle');
        ok(r.ember_slash.b > 0, 'EMBER SLASH did not slash the second enemy on its line (it dashes through them since build 2026-11-14a: "It should hit multiple enemies")'); ok(r.ember_slash.burn > 0, 'EMBER SLASH left no burn'); same(r.ember_slash.at.join(), '24,2', 'EMBER SLASH did not dash its length'); same(r.ember_slash.close, false, 'EMBER SLASH is still a close move');
        same(r.rift_impale.b, 0, 'RIFT IMPALE hit a second enemy'); same(r.rift_impale.atOnce, 0, 'RIFT IMPALE hit before it reappeared (it glitches out first: build 2026-11-14a)'); same(r.rift_impale.hidden, true, 'RIFT IMPALE: it was not out of sight between its two places'); same(r.blade_roll.atOnce, 0, 'BLADE ROLL sliced an enemy 1.2 tiles off at the cast (it rolls there at a slow pace: build 2026-11-14a)'); same(r.blade_roll.hidden, true, 'BLADE ROLL: its body was drawn with its ball'); same(r.rift_impale.glitch, 30, 'RIFT IMPALE glitches the enemy it impales (build 2026-11-13x)'); same(r.briar_sweep.close, true, 'BRIAR SWEEP is a close move: the Thornwhip walks in (build 2026-11-13x)'); same(r.rift_impale.at.join(), '21.2,2', 'RIFT IMPALE did not end under the enemy');
        ok(r.blade_roll.b > 0, 'BLADE ROLL did not slice the second enemy on its line'); same(r.blade_roll.at.join(), '24,2', 'BLADE ROLL did not roll its length');
        ok(r.briar_sweep.b === 0 && r.briar_sweep.pushed, 'BRIAR SWEEP: only what is within its circle, pushed: ' + JSON.stringify(r.briar_sweep));
    });

    check('SWEET SCENT POISONS (build 2026-11-13k; the owner, 2026-11-13: SWEET SCENT Elemental, "have it poison"): the puff that lures the enemies in reach also poisons them (a boss is lured by nothing and poisoned by nothing); its type is Elemental', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.health = p.maxHealth = 1e9; p.update = () => {}; return p; };
            spawnFollowerAtCrystal('blossom'); const f = followers[followers.length - 1]; f.role = 'brawler'; f.evolved = 'sundew'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 32; f.y = 51; f._nectar = 0;   /* (on open floor: round (40, 40) is the sewer culvert's alcove and its rock since build 2026-11-16e) */
            const a = mkP(34, 51), b = mkP(35, 51), boss = mkP(33.5, 51.5); boss.isBoss = true; const far = mkP(60, 40);
            frame++; const ok = sweetScent(f); const o = { ok, a: a.toxicWeakened || 0, f: a.toxicWeakenFactor, b: b.toxicWeakened || 0, boss: boss.toxicWeakened || 0, far: far.toxicWeakened || 0, stun: a.stunned || 0, bossStun: boss.stunned || 0, lured: !!a._scentBy, type: DMG_FORM.sundew.alt, k: [SCENT_POISON_FRAMES, SCENT_POISON_FACTOR].join() };
            [a, b, boss, far].forEach(p => p.dead = true); return o; })()`);
        same(r.ok, true, 'it fired'); same(r.lured, true, 'lured'); same(r.stun, 60, 'the puff\'s stun (1 s since build 2026-11-14p)'); same(r.bossStun, 0, 'a boss stunned'); same(r.a, 180, 'the one in reach poisoned'); same(r.b, 180, 'another'); same(r.f, 0.6, 'its factor'); same(r.boss, 0, 'a boss poisoned'); same(r.far, 0, 'one out of reach poisoned'); same(r.type, 'elemental', 'its type'); same(r.k, '180,0.6', 'its numbers');
    });

    check('THE STATUS BUFFS ON THREE MOVES (build 2026-11-14o; the owner, 2026-11-14: "make status the buff", and a pick for each): PHASE SWAP glitches the enemy it swaps with (1.5 s); SHOCK ZAP arcs to the nearest other enemy within 2.5 tiles of its target, glitched too and not hurt, and not to one farther; an icicle freezes what it hits, never a boss', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); const out = {};
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const mk = (id) => { const d = EVOLUTIONS[id]; spawnFollowerAtCrystal(d.element); const f = followers[followers.length - 1]; f.role = d.role; f.evolved = id; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2; f.energy = [d.element, d.element, d.element]; return f; };
            const d = p => 1e6 - p.health, clear = () => actors.forEach(a => { if (!!a && !!a.isRival) a.dead = true; }), gone = f => { followers.splice(followers.indexOf(f), 1); actors = actors.filter(x => x !== f); };
            const keepStand = typeof facilityStandOk === 'function' ? facilityStandOk : null; if (keepStand) facilityStandOk = () => true;
            try {
                { const f = mk('gooproxy'), a = mkP(22, 2), b = mkP(26, 2); frame++; out.swap = { fired: phaseSwap(f), a: a.glitched || 0, b: b.glitched || 0, k: SWAP_GLITCH }; clear(); gone(f); }
                { const f = mk('hovershell'), a = mkP(22, 2), b = mkP(23.5, 2), far = mkP(28, 2); frame++; out.zap = { fired: shockZap(f), a: a.glitched || 0, b: b.glitched || 0, far: far.glitched || 0, hurtA: d(a) > 0, hurtB: d(b), arc: ZAP_ARC }; clear(); gone(f); }
                // (the icicles fly here: in the open field off the map nothing stops a shot, as nothing stops sight above; and only the Rimestar and the boss are in the frame. Until build 2026-11-14s
                // the field's missing floor stopped every icicle on its first step, and the boss was hurt only when a Brawler left by the checks before happened to strike it that frame: a pass by luck)
                { const boss = mkP(22, -60); boss.isBoss = true; const f = mk('rimestar'); f.y = -60; const keepActors = actors, others = followers.filter(q => q !== f).map(q => [q, q.x, q.y, q.stunned]), keepStop = facilityShotStopAt, off = (x, y) => !facilityRoomAt(x, y, _fp.F);
                  facilityShotStopAt = function (x0, y0, x1, y1) { return off(x0, y0) && off(x1, y1) ? null : keepStop.apply(this, arguments); }; actors = [f, boss]; for (const o of others) { o[0].x += 500; o[0].stunned = 1e4; } elementEffects.length = 0;   /* (2026-12-12, on the hexagon floor: the two stand far off the map (at y 2 the floor's north wall was three tiles off and put them back on it, out of the icicles' way), and only the Rimestar is near: a Frost Maw left by the checks before chomped the boss) */
                  try { frame++; icicleVolley(f); for (let i = 0; i < 80 && followerProjectiles.length; i++) { frame++; if (typeof updateFollowerProjectiles === 'function') updateFollowerProjectiles(); else render(); } }
                  finally { actors = keepActors; for (const o of others) { o[0].x = o[1]; o[0].y = o[2]; o[0].stunned = o[3]; } facilityShotStopAt = keepStop; }
                  out.boss = { stun: boss.stunned || 0, slow: boss.slowed || 0, hit: d(boss) > 0 }; clear(); gone(f); }
            } finally { if (keepStand) facilityStandOk = keepStand; }
            return out; })()`);
        same(r.swap.fired, true, 'PHASE SWAP did not fire'); same(r.swap.a, 90, 'the swapped enemy\'s glitch'); same(r.swap.b, 0, 'PHASE SWAP glitched another enemy');
        same(r.zap.fired, true, 'SHOCK ZAP did not fire'); same(r.zap.a, 30, 'its target\'s glitch'); same(r.zap.b, 30, 'the arc\'s glitch'); same(r.zap.far, 0, 'it arced to one farther than ' + r.zap.arc + ' tiles'); same(r.zap.hurtA, true, 'its target was not hurt'); same(r.zap.hurtB, 0, 'the arc hurt the second enemy');
        ok(r.boss.hit, 'the icicles did not reach the boss'); same(r.boss.stun, 0, 'an icicle froze a boss'); ok(r.boss.slow > 0, 'no icicle slowed the boss (it is slowed, not frozen: the icicles themselves reached it)');
    });

    check('BLIND is a lower chance of hitting (build 2026-11-13h; the owner: "Blinded doesn\'t mean that they don\'t hit. It means that they have a lower chance of hitting"; chosen: change blind everywhere, 50%): each hit a blinded enemy deals misses about half the time, a hit that is reflected never misses, an unblinded creature never misses', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = 'ant'; p.team = 'red'; p.health = p.maxHealth = 1e9; p.update = () => {}; return p; };
            const src = mkP(10, 10), tgt = mkP(11, 10); tgt.team = 'green';
            const hits = (blind, reflected) => { src.blinded = blind; let n = 0; for (let i = 0; i < 1000; i++) { const h0 = tgt.health; applyDamage(tgt, 5, src, null, !!reflected, true); if (tgt.health < h0) n++; tgt.health = tgt.maxHealth; } return n; };
            const out = { clear: hits(0), blind: hits(100), refl: hits(100, true), k: BLIND_MISS };
            [src, tgt].forEach(p => p.dead = true); return out; })()`);
        same(r.k, 0.5, 'BLIND_MISS'); same(r.clear, 1000, 'an unblinded creature missed'); same(r.refl, 1000, 'a reflected hit missed'); ok(r.blind > 420 && r.blind < 580, 'a blinded creature hit ' + r.blind + ' of 1000');
    });

    check('a Voidstar saved locked on SINGULARITY SHOT comes back locked on MAELSTROM, and the legacy Serpent keeps SINGULARITY SHOT', () => {
        const r = run(`(function(){ const v = { evolved: 'voidstar', isFollower: true }, sp = { evolved: 'serpent', isFollower: true };
            return { carried: moveAltCarried(v, 'singularity_shot'), serpent: moveAltCarried(sp, 'singularity_shot'), bash: moveAltCarried(v, 'maelstrom'), serpentIds: evoMoveIds(EVOLUTIONS.serpent).join() }; })()`);
        same(r.carried, 'maelstrom', 'a saved SINGULARITY SHOT on a Voidstar'); same(r.serpent, 'singularity_shot', 'the Serpent\'s saved choice'); same(r.serpentIds, 'singularity_shot', 'the Serpent\'s move'); same(r.bash, 'maelstrom', 'a saved MAELSTROM is kept');
    });

    check('the legacy SERPENT still fires SINGULARITY SHOT for a follower already evolved into it', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival));
            spawnFollowerAtCrystal('flux'); const f = followers[followers.length - 1]; f.role = 'sniper'; f.evolved = 'serpent'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (sp, x, y) => { const p = __foe(x, y, { exact: true }); p.speciesName = sp; if (sp === 'beetle') p.isBoss = true; p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const tgt = mkP('ant', 25, 2), mate = mkP('ant', 26.5, 2.5), beetle = mkP('beetle', 25.5, 1.2), apart = mkP('ant', 29, 2), tooFar = mkP('ant', 40, 2);
            const m0 = Math.hypot(mate.x - tgt.x, mate.y - tgt.y), b0 = Math.hypot(beetle.x - tgt.x, beetle.y - tgt.y);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, out = { tgt: d(tgt), mate: d(mate), mateIn: m0 - Math.hypot(mate.x - tgt.x, mate.y - tgt.y), beetleIn: b0 - Math.hypot(beetle.x - tgt.x, beetle.y - tgt.y),
                slowed: mate.slowed > 0, apartMoved: apart.x !== 29, cd: f._sigCd };
            [tgt, mate, beetle, apart, tooFar].forEach(p => p.dead = true); return out; })()`);
        ok(r.tgt > 0, 'no hit on the target: ' + JSON.stringify(r));
        ok(r.mateIn > 0.5 && r.slowed, 'the one beside it was not dragged in and slowed: ' + JSON.stringify(r));
        same(r.beetleIn, 0, 'a beetle was dragged');
        ok(!r.apartMoved, 'one out of the pull\'s reach was moved');
        ok(r.cd > 150, 'it did not wait: ' + r.cd);
    });

    check('the HAMMER SLUG (the core technician now): one evolved while it was the core brawler is a technician now', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('core'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'hammerslug'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            frame++; evolutionTick(); return { role: f.role }; })()`);
        same(r.role, 'camper', 'a hammer slug evolved as a brawler is not a technician now');
    });
    check('THE ASK: SONIC ROLL (it was STATIC RUSH, renamed and kept as it is) — it dashes to the nearest enemy, hits it, shocks two more, and stuns them all', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('electric'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'manta'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const mkP = (x, y) => { const p = __foe(x, y, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {}; return p; };
            const a = mkP(23, 2), b = mkP(24.5, 2.4), c = mkP(25.8, 1.6), far = mkP(24, 8);
            frame++; __arm(f); evolutionTick();   // a new frame: the unit index is rebuilt per frame
            const d = p => 1e6 - p.health, out = { dist: Math.hypot(a.x - f.x, a.y - f.y), a: d(a), b: d(b), c: d(c), far: d(far), stun: [a, b, c].every(p => p.hitStun >= MANTA_STUN), real: [a, b, c].every(p => p.stunned > 0), cd: f._sigCd };
            [a, b, c, far].forEach(p => p.dead = true); return out; })()`);
        ok(r.dist < 1 && r.a > r.b && r.b > 0 && r.c > 0, 'the dash and the shocks: ' + JSON.stringify(r));
        same(r.far, 0, 'damage to one out of reach'); ok(r.stun, 'not all stunned'); ok(r.real, 'not all really stunned (js/combat.js applyStun)'); ok(r.cd > 125, 'it did not wait');
    });
    check('the PRISM HOOD runs the same SONIC ROLL (dash, shock, stun) as the Storm Manta did', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('electric'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'prism'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const p = __foe(23, 2, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
            frame++; __arm(f); evolutionTick(); const out = { dist: Math.hypot(p.x - f.x, p.y - f.y), dmg: 1e6 - p.health, stun: p.hitStun >= MANTA_STUN }; p.dead = true; return out; })()`);
        ok(r.dist < 1 && r.dmg > 0 && r.stun, 'the prism hood did not rush: ' + JSON.stringify(r));
    });

    check('the STATIC ORB (the electric brawler) runs SONIC ROLL by default: dash, shock, stun', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('electric'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'staticorb'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const p = __foe(23, 2, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
            frame++; __arm(f); evolutionTick(); const out = { dist: Math.hypot(p.x - f.x, p.y - f.y), dmg: 1e6 - p.health, stun: p.hitStun >= MANTA_STUN }; p.dead = true; return out; })()`);
        ok(r.dist < 1 && r.dmg > 0 && r.stun, 'the prism hood did not rush: ' + JSON.stringify(r));
    });

    check('the legacy VOLT RING still runs SONIC ROLL', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0;
            spawnFollowerAtCrystal('electric'); const f = followers[0]; f.role = 'brawler'; f.evolved = 'voltring'; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.x = 20; f.y = 2;
            const p = __foe(23, 2, { exact: true }); p.team = 'red'; p.provoked = true; p.health = p.maxHealth = 1e6; p.update = () => {};
            frame++; __arm(f); evolutionTick(); const out = { dist: Math.hypot(p.x - f.x, p.y - f.y), dmg: 1e6 - p.health, stun: p.hitStun >= MANTA_STUN }; p.dead = true; return out; })()`);
        ok(r.dist < 1 && r.dmg > 0 && r.stun, 'the prism hood did not rush: ' + JSON.stringify(r));
    });

    check('the PRISM HOOD animates smoothly like the others: one idle frame per 7 steps, no twitch', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower);
            spawnFollowerAtCrystal('electric'); const f = followers[0]; f.returningToCrystal = false; f.role = 'brawler'; f.evolved = 'prism'; f._moltAt = -1e9; f.x = 20; f.y = 2; f.dirX = 1; f.dirY = 0;
            const d = EVOLUTIONS.prism, cols = []; for (let i = 0; i < 28; i++) { frame++; cols.push(_evoFrame(f, d, frame).col); }
            return { tw: !!d.twitch, changes: cols.filter((c, i) => i && c !== cols[i - 1]).length }; })()`);
        ok(!r.tw, 'the prism hood still has a twitch'); ok(r.changes >= 3 && r.changes <= 5, 'it should advance a frame every 7 steps: ' + JSON.stringify(r));
    });

    check('THE TEN THAT WALK IN PLACE HOLD STILL STANDING (the owner, 2026-11-09: "the salamander needs to stop moving, but the thunderhead looks fine"; "The 10 that walk in place"): standing, one idle column; walking, the loop; attacking, the attack; the Thunderhead keeps its idle loop', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower);
            const mk = (el, role, evo) => { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.role = role; f.evolved = evo; f._moltAt = -1e9; f.x = 20; f.y = 2; f.dirX = 1; f.dirY = 0; return f; };
            const sk = mk('electric', 'brawler', 'electroskink'), th = mk('electric', 'sniper', 'thunderhead'), D = EVOLUTIONS, stand = [], walk = [], after = [], th0 = [];
            for (let i = 0; i < 28; i++) { frame++; stand.push(_evoFrame(sk, D.electroskink, frame).col); th0.push(_evoFrame(th, D.thunderhead, frame).col); }
            for (let i = 0; i < 28; i++) { frame++; sk.walkCycle = (sk.walkCycle || 0) + 2; walk.push(_evoFrame(sk, D.electroskink, frame).col); }
            for (let i = 0; i < 20; i++) { frame++; after.push(_evoFrame(sk, D.electroskink, frame).col); }
            sk.state = 'attack'; sk.attackAnim = 1.5; frame++; const atk = _evoFrame(sk, D.electroskink, frame).col; sk.state = 'idle';
            return { keys: Object.keys(EVO_STILL).sort().join(), held: EVO_STILL.electroskink, after: EVO_STILL_AFTER, stand, walk, tail: after, atk, th0, thHas: 'thunderhead' in EVO_STILL }; })()`);
        same(r.keys, 'blightspider,coralcrab,electroskink,hammerslug,hornshell,seeper,shrub,sundew,thermite,voidstar', 'the forms that hold still standing');
        ok(r.stand.every(c => c === r.held), 'the Electro Skink squirms standing: ' + r.stand);
        ok(r.walk.filter((c, i) => i && c !== r.walk[i - 1]).length >= 3, 'the Electro Skink does not walk its loop while it moves: ' + r.walk);
        ok(r.tail.slice(r.after).every(c => c === r.held), 'it does not settle still once it stops: ' + r.tail);
        ok(r.atk >= 8, 'its attack does not play over the hold: ' + r.atk);
        ok(!r.thHas && r.th0.filter((c, i) => i && c !== r.th0[i - 1]).length >= 3, 'the Thunderhead lost its idle loop: ' + r.th0);
    });

    console.log('\nIT STAYS EVOLVED');
    check('its role is fixed: a role switch skips it', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower); ELEMENTS.forEach(e => { followerByElement[e.id] = []; }); if (typeof ccClearSelection === 'function') ccClearSelection();
            spawnFollowerAtCrystal('electric'); const e = followers[0]; e.role = 'sniper'; e.evolved = 'reaver';
            spawnFollowerAtCrystal('fire'); const p = followers[1]; p.role = 'brawler';
            selectedRole = null; squadMode = 'all'; cycleCommandPoolRoles();
            return { e: e.role, p: p.role }; })()`);
        same(r.e, 'sniper', 'the evolved one'); same(r.p, 'sniper', 'the other one (brawler → sniper)');
    });
    check('its role is put back if anything changes it', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower);
            spawnFollowerAtCrystal('core'); const w = followers[0]; w.role = 'brawler'; w.evolved = 'warden'; w._moltAt = -1e9; w.role = 'camper';
            frame++; evolutionTick(); return { w: w.role }; })()`);
        same(r.w, 'brawler', 'the warden put back to its role');
    });
    check('it is saved, and loads back evolved with its boosted stats (the facility\'s save, js/facilitysave.js)', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower); respawnQueue.length = 0;
            spawnFollowerAtCrystal('fire'); const f = followers[0]; f.role = 'brawler'; f.level = LEVEL_CAP; f.xp = xpForLevel(LEVEL_CAP); _applyFollowerLevel(f, true); evoCheck(f);
            const snap = followerRosterSnapshot(); const hp = f.maxHealth;
            followers.length = 0; actors = actors.filter(a => !a.isFollower);
            spawnFollowerFromSave(snap[0]); const g = followers[0];
            return { saved: snap[0].evolved, evo: g.evolved, hp: g.maxHealth, was: hp }; })()`);
        same(r.saved, 'quillstone', 'in the save'); same(r.evo, 'quillstone', 'after loading'); same(r.hp, r.was, 'its health after loading');
    });
    check('it comes back from the dead as the same machine — its element and role too', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower); respawnQueue.length = 0;
            spawnFollowerAtCrystal('electric'); const f = followers[0]; f.role = 'sniper'; f.level = LEVEL_CAP; f.xp = xpForLevel(LEVEL_CAP); _applyFollowerLevel(f, true); evoCheck(f);
            f.health = 0; f.dead = true;
            for (let i = 0; i < 400 && !followers.some(x => !x.dead); i++) render();
            const g = followers.find(x => !x.dead);
            return g ? { evo: g.evolved, el: g.element, role: g.role } : null; })()`);
        ok(r, 'it never respawned');
        same(r.evo, 'thunderhead', 'its form'); same(r.el, 'electric', 'its element'); same(r.role, 'sniper', 'its role');
    });

    console.log('\nTHE LOOK');
    check('the sheets are in the build, 8 facings × 16 frames of each form\'s cell (144 px; the Electro Skink\'s 192, build 2026-11-08b, and the THORNWHIP\'s, build 2026-11-08j)', () => {
        for (const id of run('Object.keys(EVOLUTIONS)')) {
            const b = fs.readFileSync(path.join(ROOT, 'img/evo', id + '.png')), C = run('EVOLUTIONS.' + id + '.cell') || 144, N = run('EVOLUTIONS.' + id + '.consume') ? 24 : run('EVOLUTIONS.' + id + '.burst') ? 40 : run('EVOLUTIONS.' + id + '.chomp') ? 32 : (run('EVOLUTIONS.' + id + '.lash') || run('EVOLUTIONS.' + id + '.stomp') || run('EVOLUTIONS.' + id + '.shard') || run('EVOLUTIONS.' + id + '.flare') || run('EVOLUTIONS.' + id + '.pull') || run('EVOLUTIONS.' + id + '.reach') || run('EVOLUTIONS.' + id + '.split')) ? (run('EVOLUTIONS.' + id + '.blaze') || run('EVOLUTIONS.' + id + '.fan') || run('EVOLUTIONS.' + id + '.goo') || run('EVOLUTIONS.' + id + '.spit') || run('EVOLUTIONS.' + id + '.wave') ? 32 : 24) : 16;   // (SUNDEW's has a third block, CONSUME's: build 2026-11-08k; the Quillstone's has 40 columns, its dive and QUILL BURST's three blocks: build 2026-11-11n; the Frost Maw's has 32 and a 192 px cell, CHOMP's two blocks: build 2026-11-11v)
            const P = run('JSON.stringify(EVO_PACK["img/evo/' + id + '.png"] || null)'), pk = P && JSON.parse(P);   // (cropped since build 2026-11-09r, js/evopack.js: its grid as baked, its size as cropped; or a full grid, left whole)
            if (pk) { same(pk.cols + 'x' + pk.rows + '@' + pk.cell, N + 'x8@' + C, id + ' grid as baked'); same(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), pk.w + 'x' + pk.h, id + ' size as cropped'); }
            else same(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), (N * C) + 'x' + (8 * C), id + ' size');
        }
        same(run('Object.keys(EVOLUTIONS).filter(k => (EVOLUTIONS[k].cell || 144) !== 144).join()'), 'quillstone,maw,electroskink,hovershell,shrub,sundew,coralcrab,hydrastone,tidestrider,divepod,dustjaw,adobe,dustfeeler,deadweight,silverhood,acceleratorbug,grindstone,capstone,amberlash', 'the forms in a bigger cell');   // (the GROUND line's three, stage 2: each fills about 110 to 140 px of its 192 px cell, the worm's lunge the widest)   // (the MANTA RAY's, id hovershell: room for its tails, build 2026-11-17de); (the THORNWHIP's: room for its whip, build 2026-11-08j; SUNDEW's, build 2026-11-08k; the QUILLSTONE's: room for its dive and its turn, build 2026-11-11n)
        ok(/js\/evolution\.js/.test(fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8')), 'not loaded by the game');
    });
    check('the pools of material are on a sheet of their own (rotshard, mimic), the same size as the body sheet', () => {
        for (const id of ['rotshard', 'mimic', 'maw', 'seeper']) {
            const b = fs.readFileSync(path.join(ROOT, 'img/evo', id + '_g.png')), pk = JSON.parse(run('JSON.stringify(EVO_PACK["img/evo/' + id + '_g.png"] || null)')), body = JSON.parse(run('JSON.stringify(EVO_PACK["img/evo/' + id + '.png"] || null)'));
            if (pk) { same(pk.cols + 'x' + pk.rows + '@' + pk.cell, (body ? body.cols + 'x' + body.rows + '@' + body.cell : '16x8@144'), id + ' ground sheet: the body\'s grid, as baked'); same(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), pk.w + 'x' + pk.h, id + ' ground sheet size as cropped'); }   // (cropped as the body's since build 2026-11-09r)
            else same(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), '2304x1152', id + ' ground sheet size');
            same(run('EVOLUTIONS.' + id + '.ground'), 'img/evo/' + id + '_g.png', id + ' ground path');
        }
        for (const id of run('Object.keys(EVOLUTIONS)').filter(id => !['rotshard', 'mimic', 'maw', 'seeper'].includes(id))) same(run('EVOLUTIONS.' + id + '.ground || null'), null, id + ' has no pool');
    });
    check('THE ASK: a pool lies on the FLOOR — painted by each floor tile, clipped to it, under whatever stands there — not drawn with the unit', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower);
            const fake = { complete: true, naturalWidth: 2304 };
            EVOLUTIONS.rotshard._img = fake; EVOLUTIONS.rotshard._gimg = fake; EVOLUTIONS.mimic._img = fake; EVOLUTIONS.mimic._gimg = fake;
            canvas.width = 800; canvas.height = 600; player.visualX = 20; player.visualY = 2;
            const mk = (el, role, evo, x, y) => { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.role = role; f.evolved = evo; f._moltAt = -1e9; f.x = x; f.y = y; return f; };
            const a = mk('toxic', 'sniper', 'rotshard', 20.5, 2.5), b = mk('flux', 'brawler', 'mimic', 22.5, 2.5), egg = mk('fire', 'brawler', null, 20.5, 2.5);
            const rec = () => { const c = { draws: 0, clips: 0, ellipses: 0, globalAlpha: 1 }; for (const m of ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'stroke', 'fillRect', 'arc', 'addColorStop']) c[m] = () => {};
                c.clip = () => { c.clips++; }; c.drawImage = () => { c.draws++; }; c.ellipse = () => { c.ellipses++; }; c.createRadialGradient = () => ({ addColorStop() {} }); return c; };
            evoGroundBegin();
            const onTile = (tx, ty) => { const g = rec(); drawEvoGroundOnTile(tx, ty, (tx - 20 - (ty - 2)) * TILE_W + 400, (tx - 20 + (ty - 2)) * TILE_H + 300, g); return g; };
            const out = { own: onTile(20, 2), front: onTile(19, 1), far: onTile(20, 8), other: onTile(22, 2), list: _evoGround.length };
            const body = rec(); drawEvolvedFollower(a, 300, 300, body); out.body = body;
            frame = frame + 1; a._moltAt = frame - 5; evoGroundBegin(); out.molting = _evoGround.length;   // still the egg: no pool yet
            return out; })()`);
        same(r.list, 2, 'two pools to paint (the egg has none)');
        ok(r.own.draws === 1 && r.own.clips === 1, 'its own tile paints its pool, clipped: ' + JSON.stringify(r.own));
        ok(r.front.draws === 1 && r.front.clips === 1, 'a neighbouring tile paints its share too: ' + JSON.stringify(r.front));
        same(r.far.draws, 0, 'a tile far from every pool paints none');
        ok(r.other.draws === 1, 'the other pool (the mimic\'s) is painted on its own tile: ' + JSON.stringify(r.other));
        ok(r.body.draws === 1 && r.body.ellipses === 0, 'the body is drawn with no pool in it and no shadow: ' + JSON.stringify(r.body));
        same(r.molting, 1, 'a molting follower paints no pool until it is out of the egg');
        const GAME = fs.readFileSync(path.join(ROOT, 'js/game.js'), 'utf8');
        ok(/_drawFloorTile\(ctx, px, py[^\n]*\n\s*drawFloorTileMarks\(obj, px, py, false\);/.test(GAME) && /function drawFloorTileMarks\(obj, px, py, threeD\) \{\n\s*if \(!threeD && typeof drawEvoGroundOnTile === "function"\) drawEvoGroundOnTile\(obj\.x, obj\.y, px, py\)/.test(GAME), 'the floor tile does not paint the pools in the 2D game, or paints them in the 3D view');   // (build 2026-11-16a: the floor's play marks are one function, drawFloorTileMarks, which the 3D view's floor uses too; 2026-12-23: the baked pool is 2D only, the 3D view makes its own ground contact)
        ok(GAME.indexOf('evoGroundBegin()') > 0 && GAME.indexOf('evoGroundBegin()') < GAME.indexOf('drawList.forEach(obj=>{'), 'the ground list is not built before the world is drawn');
    });
    check('IN THE 3D VIEW NO BAKED POOL IS PAINTED (the owner, 2026-12-23: the leakage on the ground "shouldn\'t be" in the 3D version, it is not part of the 3D model and the 3D makes its own ground elements; superseding 2026-11-23, when the pool was put under its body in the view): evoGroundBegin builds no list while the view shows, and the 2D pool still lies under its body (the owner, 2026-11-23: "some of the creatures that have effects on the ground, it\'s not positioned correctly. For instance, the frost maw and the rot shard"): the view stands a body half a tile down the screen from the 2D drawing\'s feet, and the pool goes with it (it stayed at the tile\'s top corner, half a tile behind); it is on its owner\'s own floor height; in a turned view it is the pool as that turn sees it; the tiles that paint a share are the ones near where it is drawn', () => {
        const r = run(`(function(){ followers.length = 0; actors = actors.filter(a => !a.isFollower);
            const fake = { complete: true, naturalWidth: 2304 }; EVOLUTIONS.rotshard._img = fake; EVOLUTIONS.rotshard._gimg = fake;
            canvas.width = 800; canvas.height = 600; player.visualX = 20; player.visualY = 2;
            spawnFollowerAtCrystal('toxic'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.role = 'sniper'; f.evolved = 'rotshard'; f._moltAt = -1e9; f.x = 20; f.y = 2; f.dirX = 1; f.dirY = 0;
            const rec = () => { const c = { at: [], globalAlpha: 1 }; for (const m of ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'clip']) c[m] = () => {}; c.drawImage = function () { const a = arguments; c.at.push(a.length > 5 ? [a[5], a[6], a[1], a[2]] : [a[1], a[2], 0, 0]); }; return c; };
            const on = (tx, ty) => { const g = rec(); drawEvoGroundOnTile(tx, ty, isoSX(tx, ty) + canvas.width / 2, isoSY(tx, ty) + canvas.height / 2, g); return g.at; };
            const showing = VIEW3D.showing, turn = VIEW_TURN, lift = facilityLiftRel, facing = _evoFacing, out = { tileH: TILE_H }; let seen = []; _evoFacing = function (u) { seen.push(u.dirX + ',' + u.dirY); return facing(u); }; VIEW3D.showing = false; evoGroundBegin();
            try {
                VIEW3D.showing = false; VIEW_TURN = 0; out.feet2d = view3dFeet(); out.flat = on(20, 2)[0]; out.flatFront = on(21, 3).length; out.flatBack = on(19, 1).length;
                VIEW3D.showing = true; evoGroundBegin(); out.list3d = _evoGround.length; _evoGround = [f]; out.feet3d = view3dFeet(); out.view = on(20, 2)[0]; out.viewFront = on(21, 3).length; out.viewBack = on(19, 1).length; out.viewFar = on(22, 4).length + on(17, -1).length;
                facilityLiftRel = () => 12; out.raised = on(20, 2)[0]; facilityLiftRel = lift;
                seen = []; on(20, 2); out.faced0 = seen.join(' ');                                                                              // (not turned: its facing as it is)
                VIEW_TURN = 1; out.want = viewTU(1, 0) + ',' + viewTV(1, 0); seen = []; out.turnedN = on(20, 2).length; out.faced1 = seen.join(' '); out.dirKept = [f.dirX, f.dirY];
            } finally { VIEW3D.showing = showing; VIEW_TURN = turn; facilityLiftRel = lift; _evoFacing = facing; }
            return out; })()`);
        same(r.list3d, 0, 'a ground pool is listed for painting while the 3D view shows'); same(r.feet2d, 0, 'the 2D game shifts nothing'); same(r.feet3d, r.tileH, 'the 3D view stands a body half a tile (TILE_H px) down');
        same(Math.round((r.view[1] - r.flat[1]) * 100) / 100, r.tileH, 'the pool is not half a tile down the screen with its body in the 3D view'); same(Math.round((r.view[0] - r.flat[0]) * 100) / 100, 0, 'it moved across');
        same(Math.round((r.raised[1] - r.view[1]) * 100) / 100, -12, 'the pool is not on its owner\'s floor height');
        same(r.flatFront + ',' + r.flatBack, '0,1', 'in the 2D game: the tile a tile and a half in front paints none, the one behind a share'); same(r.viewFront + ',' + r.viewBack, '1,1', 'in the 3D view the tile in front, now a tile off, does not paint its share'); same(r.viewFar, 0, 'tiles two off paint a share');
        same(r.faced0, '1,0', 'not turned, the pool\'s facing is not its owner\'s own'); same(r.want, '0,1', 'a quarter turn of its facing'); same(r.faced1, r.want, 'turned, the pool is not the one that turn sees (the facing its cell was chosen by)'); same(r.dirKept.join(), '1,0', 'the follower\'s own facing was changed'); same(r.turnedN, 1, 'turned, its own tile paints it');
    });
    check('THE ASK: a bundle of followers stands a little further apart (FOLLOWER_SEP), so every unit shows', () => {
        ok(run('FOLLOWER_SEP') >= 0.7 && run('FOLLOWER_SEP') <= 1.0, 'FOLLOWER_SEP = ' + run('FOLLOWER_SEP'));
        const GAME = fs.readFileSync(path.join(ROOT, 'js/game.js'), 'utf8');
        ok(/FOLLOWER SEPARATION[\s\S]{0,1800}_SEP2 = FOLLOWER_SEP \* FOLLOWER_SEP[\s\S]{0,900}FOLLOWER_SEP - _d/.test(GAME), 'the separation pass does not use it');
        ok(!/>= 0\.55\) break|0\.3025/.test(GAME), 'a hard-coded 0.55 is left in the separation pass');
    });
    check('it is drawn in place of the egg (and the egg is drawn until the sheet has loaded)', () => {
        const src = fs.readFileSync(path.join(ROOT, 'js/draw.js'), 'utf8');
        ok(/drawEvolvedFollower\(actor, px, py, drawCtx\)\) \{\}\s*(else if \(_figOpts === null[^\n]*\n\s*)?else if \(_figOpts\)/.test(src), 'the follower body does not hand an evolved one over');
        const r = run(`(function(){ spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1]; f.evolved = 'bloom'; f._moltAt = -1e9;
            const drew = drawEvolvedFollower(f, 300, 300, ctx); drawNPC(f, 300, 300, ctx); f._moltAt = frame - 60; drawNPC(f, 300, 300, ctx); return drew; })()`);
        same(r, false, 'drawn with no sheet loaded');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
