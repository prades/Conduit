// THE ELECTRICAL DOMAIN DELETED, area and creatures (2026-12-11; the owner: "Delete the electricity domain"; asked how much: "Area and creatures"; docs/HEXAGON-SWITCH-PLAN.md step 1,
// docs/DOMAINS.md, docs/ELECTRIC-BREED.md). It was tests/elecdomain.js, tests/rolypoly.js and tests/larva.js; they are in git history.
//   THE MAP        no room, doorway, stairs, prop, light or relay of it on the old ground floor or the hexagon floor (with ?hexfloor); no place to hold; no door or hatch by the junction
//   THE CREATURES  no roly-poly or diving beetle larva: no species, clone price, damage row, spawn table or spawner, boss encounter, emblem, sheet or script; none in the catalog
//   OLD SAVES      a game saved standing in the domain loads on floor outside it; a roly-poly clone (live, waiting, the Mutator's) comes back a beetle clone of its class and level, its splices a
//                  beetle's; a follower holding the domain is with the squad again; the larva's encounter is let go; nothing throws, then or as the game runs
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
process.on('unhandledRejection', () => {});
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const ELEC = /^(elec_|portal_lobby_elec|portal_elec_lobby|lobby_elec_door|open_elec|conn_lobby_elec|conn_elec|r_elec)/;
function game(search, store) {
    const sb = makeBrowserSandbox({}); if (search) sb.location = Object.assign({}, sb.location, { search });
    if (store) for (const k of Object.keys(store)) sb.localStorage.setItem(k, store[k]);
    const context = vm.createContext(sb), errs = [];
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) { errs.push(rel + ': ' + e.message); } }
    const run = s => vm.runInContext(s, context);
    return { run, J: s => JSON.parse(run('JSON.stringify(' + s + ')')), errs };
}
// what is left of the domain in a built map: every list's ids and rooms
const LEFT = `(function(F, M){ const ids = [], re = ${ELEC.toString()};
    for (const k of ['rooms', 'portals', 'solids', 'decor', 'openings', 'connections', 'ramps', 'interiors', 'floors']) for (const x of (F[k] || M[k] || [])) { if (!x) continue;
        if ((x.id && re.test(x.id)) || (x.room && re.test(x.room)) || (Array.isArray(x.rooms) && x.rooms.some(r => re.test(r)))) ids.push(k + ':' + (x.id || x.room)); }
    for (const r of (M.relays || [])) for (const p of r.powers || []) if (re.test(p)) ids.push('relay:' + r.id + '>' + p);
    for (const p of (F.portals || [])) if (/ELECTRICAL/.test(p.label || '')) ids.push('portal:' + p.id);
    return ids; })`;

(async () => {
    group('THE MAP: nothing of the domain on either floor');
    const old = game('');
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    check('the old ground floor: no room, doorway, stairs, prop, light, decor or relay of it; the Server Room has no alcove; no place to hold called the Electrical Domain', () => {
        same(old.J(`${LEFT}(_fp.F, FACILITY_MAP).join()`), '', 'left in the map');
        same(old.J('PARTY_PLACES.map(p => p.id).filter(id => id === "electrical").length'), 0, 'its place to hold');
        ok(!/\[680, 202\], \[720, 202\]/.test(rd('js/facilitymap.js')), 'the Server Room\'s alcove (the door) is still in its outline');
        same(old.J('typeof FP_ROOM_TAG.elec_servers + typeof FP_ROOM_TAG.elec_circuitry'), 'undefinedundefined', 'its zone names');
    });
    const hex = game('?hexfloor');
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    check('the hexagon floor (?hexfloor): no stair door or hooded hatch by the junction, no connection to it, and nothing left out', () => {
        same(hex.J(`${LEFT}(facilityBuild({ snap: true }), FACILITY_MAP).join()`), '', 'left in the map');
        same(hex.J('HEX_FLOOR_MAP.props.filter(p => p.kind === "hexhatch").length + HEX_FLOOR_MAP.portals.filter(p => /elec/.test(p.id)).length + HEX_FLOOR_MAP.connections.filter(c => /elec/.test(c.id)).length'), 0, 'its door, hatch or connection');
        same(hex.J('JSON.stringify(FACILITY_MAP._hexCut || [])'), '[]', 'left out');
        ok(hex.J('!!facilityBuild({ snap: true }).stations.find(s => s.id === "st_junction")'), 'the junction is still there');
    });

    group('THE CREATURES: no roly-poly, no diving beetle larva');
    check('no species, clone price, damage row or bite, spawn table, race or spawner; no boss encounter; no emblem; no sheet in the atlas or the pictures; no script of theirs on the page', () => {
        const r = old.J(`({ sp: ['rolypoly', 'larva'].filter(s => SPECIES[s]).join(), clone: !!CLONE_COSTS.rolypoly, dmg: !!DMG_RACE.rolypoly || 'rolypoly' in DMG_RACE_BITE, tables: Object.keys(SPAWN_TABLES).filter(t => t === 'electrical' || SPAWN_TABLES[t].some(s => s.races.includes('rolypoly'))).join(),
            race: !!ENEMY_RACES.rolypoly, spawner: typeof FP_SPAWN_ELEC + typeof facilityElecTick, boss: Object.keys(BOSS_ENCOUNTERS).filter(k => k === 'circuitry' || BOSS_ENCOUNTERS[k].species === 'larva').join(),
            emblem: !!CARD_ART_EMBLEMS.rolypoly || CARD_ART_RACES.includes('rolypoly'), atlas: ['rolypoly', 'larva'].filter(k => PROP_ATLAS[k]).join(), pics: Object.keys(IMG_MAP || {}).filter(k => /props\\/(rolypoly|larva)\\./.test(k)).join(),
            fns: ['drawRolyPoly', 'rolyAfterHit', 'rolyTick', 'drawLarva', 'larvaCell'].filter(f => typeof globalThis[f] === 'function').join() })`);
        same(r.sp, '', 'species'); same(r.clone, false, 'clone price'); same(r.dmg, false, 'damage row'); same(r.tables, '', 'spawn tables'); same(r.race, false, 'race'); same(r.spawner, 'undefinedundefined', 'the domain\'s spawner');
        same(r.boss, '', 'the boss encounter'); same(r.emblem, false, 'the emblem'); same(r.atlas, '', 'the sheets in the atlas'); same(r.pics, '', 'the sheets in the pictures'); same(r.fns, '', 'their functions');
        const order = scriptOrder(); same(order.filter(f => /rolypoly|larva/.test(f)).join(), '', 'their scripts on the page');
        for (const f of ['js/rolypoly.js', 'js/larva.js', 'img/props/rolypoly.png', 'img/props/larva.png', 'design/props/models/rolypoly.js', 'design/props/models/larva.js']) ok(!fs.existsSync(path.join(ROOT, f)), f + ' is still there');
        ok(!/img\/props\/(rolypoly|larva)\./.test(rd('game.html')), 'game.html preloads their sheets');
    });
    check('none in the catalog (catalog.html) or the test chamber\'s species', () => {
        const html = rd('catalog.html'); ok(!/rolypoly|boss:circuitry|VOLTWYRM|ROLY-POLY|DIVING BEETLE LARVA/.test(html), 'in the catalog');
        same(old.J('testChamberSpecies().filter(s => s === "rolypoly" || s === "larva").length'), 0, 'in the test chamber');
    });

    group('OLD SAVES: a game saved in the domain, or holding a roly-poly, loads without an error');
    // a save made by the game itself, then written as an old one would be: standing in the Deep Server Room (its old place: 128 tiles east of the Server Room), a roly-poly tank clone,
    // one waiting to come back, the Mutator's own a roly-poly, the splices of one, a follower holding the domain, VOLTWYRM's encounter armed
    const base = game('');
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    base.run(`facilityBlackoutSet(false); _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false; playerClassKey = 'mutator'; _fp.saveReady = true;
        actors = actors.filter(a => !(a instanceof Predator) && !a.isClone); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; spawnFollowerAtCrystal('fire'); followers[0].post = 'electrical'; followers[0].stance = 'hold';`);
    const saved = base.J('facilitySaveCollect()');
    saved.at = [158, 21];
    saved.clones = [{ sp: 'rolypoly', cls: 'tank', level: 6, xp: 3 }, { sp: 'rolypoly', cls: 'scout', level: 4, xp: 0, wait: 600 }, { sp: 'larva', cls: 'boss', level: 12 }, { sp: 'ant', cls: 'scout', level: 3, xp: 0 }];
    saved.dna = Object.assign({}, saved.dna || {}, { rolypoly_tank: 3, beetle_tank: 1 });
    saved.classes = Object.assign({}, saved.classes || {}, { clone: { sp: 'rolypoly', cls: 'striker', level: 5 } });
    saved.bosses = Object.assign({}, saved.bosses || {}, { circuitry: { state: 'armed', outcome: null, started: 0, defeated: 0 } });
    ok((saved.followers || []).some(f => f.post === 'electrical'), 'the follower holding the domain is not in the save');
    const L = game('', { conduit_fp_save: JSON.stringify(saved) });
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    check('the game starts from it (the game applies it as it starts): no script throws, and the save is read', () => {
        same(L.errs.join(' | '), '', 'scripts that threw'); same(L.J('!!facilitySaveLoad()'), true, 'read');
    });
    check('the player stands on floor outside where the domain was; a follower that held it follows again', () => {
        const r = L.J(`(function(){ const rm = facilityRoomAt(player.x, player.y, _fp.F); return { applied: !!_fp.saveLast || followers.length > 0, stand: facilityStandOk(player.x, player.y), room: rm ? rm.id : null, far: player.x > 120, posts: followers.map(f => (f.post || '-') + ':' + f.stance).join() }; })()`);
        same(r.applied, true, 'applied when the game started'); same(r.stand, true, 'on floor'); ok(r.room && !ELEC.test(r.room), 'in the room ' + r.room); same(r.far, false, 'out where the domain was');
        same(r.posts, '-:follow', 'the follower that held the domain');
    });
    check('the roly-poly clones come back beetle clones of their class and level (the one waiting still waits), the larva\'s record is dropped, the ant is as it was; the splices are a beetle\'s; the Mutator\'s waiting clone a beetle; VOLTWYRM\'s encounter is let go', () => {
        const r = L.J(`({ live: actors.filter(a => a.isClone && !a.dead).map(a => a.speciesName + ':' + a.className + ':' + a.level).sort().join(), waiting: respawnQueue.filter(e => e.isClone).map(e => e.speciesName + ':' + e.className).join(),
            dna: JSON.stringify(getDNA()), waitClone: classWaitingClone ? classWaitingClone.sp + ':' + classWaitingClone.cls : null, bosses: Object.keys(_fp.bosses || {}).join() })`);
        same(r.live, 'ant:scout:3,beetle:tank:6', 'the live clones'); same(r.waiting, 'beetle:scout', 'the clone waiting to come back');
        ok(!/rolypoly/.test(r.dna) && /"beetle_tank":4/.test(r.dna), 'the splices: ' + r.dna); same(r.waitClone, 'beetle:striker', 'the Mutator\'s clone waiting'); ok(!/circuitry/.test(r.bosses), 'the larva\'s encounter: ' + r.bosses);
    });
    check('the game runs on from it with nothing thrown (a few seconds of play: spawns, the squad, the bosses)', () => {
        const r = L.J(`(function(){ let err = ''; try { facilityBlackoutSet(false); gameState.running = true; for (let i = 0; i < 240; i++) { frame++; facilitySpawnTick(); if (typeof bossTick === 'function') bossTick(); for (const a of actors.slice()) if (!a.dead) updateNPC(a); } } catch (e) { err = String(e && e.stack || e).slice(0, 300); } return err; })()`);
        same(r, '', 'thrown');
    });
    check('a save is read through the same mapping however deep its records are, and a broken one is left alone', () => {
        const r = L.J(`(function(){ const d = facilitySaveRetired({ v: 1, bodies: [{ sp: 'rolypoly', cls: 'tank' }, { sp: 'larva', cls: 'boss' }], capsules: [{ kind: 'clone', sp: 'rolypoly', cls: 'scout' }], dna: { rolypoly_scout: 2, larva_boss: 1 }, classes: { clone: { sp: 'larva' } } });
            return { bodies: d.bodies.map(b => b.sp).join(), caps: d.capsules.map(b => b.sp).join(), dna: JSON.stringify(d.dna), wait: d.classes.clone, junk: [facilitySaveRetired(null), facilitySaveRetired('x'), JSON.stringify(facilitySaveRetired({ dna: [1] }))].join() }; })()`);
        same(r.bodies, 'beetle', 'the bodies'); same(r.caps, 'beetle', 'the capsules'); same(r.dna, '{"beetle_scout":2}', 'the splices'); same(r.wait, null, 'a waiting clone of a species dropped'); same(r.junk, ',x,{"dna":[1]}', 'broken records');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
