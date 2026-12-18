// THE CIRCUIT, stages R1 and R2 (js/circuit.js, view3d/robot.js; docs/FACILITY-CIRCUIT.md). ASKED (the owner, 2026-12-04): "kind of like Yu-Gi-Oh! Battle City, where inside the facility you can
// go and battle different things to power up and earn packs and powerful cards"; robots that stand alone and send out 1 to 3 creatures, follower forms, only the creatures fighting, nothing lost;
// "Start now, but inside the new hexagon tile map"; "All Carriers, each in its style's colour"; "I don't think the robots should have health"; "move the robot back behind the fire brawler".
// Checked: without ?hexfloor nothing of it is in the game; with it two Carriers on the floor, each in its style's colour, with no health; a robot's form is a follower of the red side, in none of
// your lists, an enemy to yours (and, while its side acts, yours its enemies); a challenge from too far is refused; without card battles its forms go back in, nothing lost. In a real browser (no
// Chromium: it says so and passes), with the 3D view and card battles: the challenge pops its forms out, a card battle with them, the robot behind them, a win pays a free pack once and the robot
// walks home; RUN sends the other's forms back in, nothing paid.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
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
    const context = vm.createContext(sb);
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;');
    return { run, J };
}
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser (software WebGL), as tests/testchamber.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ci"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

(async () => {
    const OFF = await boot('?hexfloor=off'), HEX = await boot('?hexfloor&tutorial=skip');   // (OFF: the old floor, the way back since the hexagon floor became every address's, 2026-12-12)
    // (Retired 2026-12-12: the old ground floor is the capsule's, frozen (capsule/README.md); its check that the Circuit is off there is gone with it. OFF stays for the battle rule checks below, whose set-ups were laid out on it.)

    group('WITH ?hexfloor: THE ROBOTS AND THEIR FORMS');
    check('two Carriers stand on the floor\'s walkable ground, each in its style\'s colour (fire orange, ice blue), its three capsules\' count its forms\', and no health (the owner: "they are just comrades")', () => {
        const r = HEX.J(`(function(){ circuitTick(); return circuitRobots().map(q => ({ id: q.id, col: q.col === circuitColour(q.def.style), style: q.def.style, full: q.full === circuitLineup(q).forms.length, walk: facilityWalkable(Math.round(q.x), Math.round(q.y), _fp.F), hp: 'health' in q || 'maxHealth' in q, unit: actors.indexOf(q) >= 0 })); })()`);
        same(r.map(q => q.id).join(), 'carrier_fire,carrier_ice,brak,carrier_core,carrier_toxic,carrier_electric,carrier_flux', 'the robots (Brak, GROUND\'s robot, since its stage 5; the arena\'s four since 2026-12-18: tests/arenabots.js)'); same(r.map(q => q.style).join(), 'fire,ice,ground,core,toxic,electric,flux', 'their styles');
        ok(r.every(q => q.col && q.full && q.walk), 'a colour, its capsules, its ground: ' + JSON.stringify(r)); ok(r.every(q => !q.hp && !q.unit), 'a robot has health or is a unit of the world');
    });
    check('STROLL AND PAUSE (the owner, 2026-12-06: "the carriers are movable. They move around and hang out around the server room and the experiment lab"; "Fire: Server Room"; "Stroll and pause"): the Fire Carrier in the Server Room and the Ice Carrier in the Experiment Lab, from the start; with you far away each walks to another spot in its own area and makes it its home; with you near it stops and faces you', () => {
        const r = HEX.J(`(function(){ circuitTick(); const o = {}; const R = circuitRobots().filter(q => !q.rim);   /* (the arena's four roam its rim their own way: tests/arenabots.js) */ o.zones = R.map(q => !!q.zone && _ciIn(q.zone, q.x, q.y)).join(); o.areas = R.map(q => q.def.area || q.def.room).join();
            const p0 = [player.x, player.y]; player.x = -999; player.y = -999; const s0 = R.map(q => [q.x, q.y]); for (const q of R) q.rest = 0;
            let moved = R.map(() => false), inside = true; for (let i = 0; i < 4000 && !(moved.every(Boolean) && !R.some(q => q.walk)); i++) { frame++; circuitTick(); R.forEach((q, k) => { if (Math.hypot(q.x - s0[k][0], q.y - s0[k][1]) > 1) moved[k] = true; if (!_ciIn(q.zone, q.x, q.y)) inside = false; }); }
            o.moved = moved.join(); o.inside = inside; o.home = R.map(q => !q.walk && Math.hypot(q.homeX - q.x, q.homeY - q.y) < 0.01).join();
            const F = R[0]; F.rest = 0; F.walk = null; frame++; circuitTick(); const w = !!F.walk; player.x = F.x + 2; player.y = F.y; const x0 = F.x, y0 = F.y; for (let i = 0; i < 60; i++) { frame++; circuitTick(); }
            o.stops = w + ':' + (Math.hypot(F.x - x0, F.y - y0) < 0.001) + ':' + (Math.abs(F.dir - Math.atan2(player.y - F.y, player.x - F.x)) < 0.01);
            player.x = p0[0]; player.y = p0[1]; return o; })()`);
        same(r.areas, 'front_lobby,hx_lab,sd_sw_storage', 'their areas (Brak: the Underground\'s Southwest Storage)'); same(r.zones, 'true,true,true', 'each starts in its own area');
        same(r.moved, 'true,true,true', 'with you away, each strolls'); same(r.inside, true, 'never out of its area'); same(r.home, 'true,true,true', 'each new spot its home');
        same(r.stops, 'true:true:true', 'you near: it stops and faces you');
        ok(HEX.J('circuitRobots().filter(q => !q.rim).every(q => _ciClear(q.homeX, q.homeY) && _ciOpen(q.homeX, q.homeY))'), 'every spot a Carrier settles on has room for a battle round it and no stairwell near');
    });
    check('BRAK, the GROUND robot (GROUND\'s stage 5; the owner, 2026-12-13: "GROUND: beat its robot", "Brak", "the Underground", "all three"): in the Underground\'s Southwest Storage near DUST FEELER\'s buried spot, never on it; DUSTJAW, ADOBE and DUST FEELER at level 7; its card says A GROUND EGG; its first defeat gives a GROUND egg beside you, once a save, and with it GROUND is found for packs and the shop and its ward RUBBLE GUARD comes too', () => {
        const r = HEX.J(`(function(){ circuitTick(); const o = {}; const q = circuitRobots().find(x => x.id === 'brak'); if (!q) return { none: true };
            const s = GROUND_CACHES.spots.find(x => x.id === 'bur_underground').at; o.room = partyRoomAt(Math.round(q.x), Math.round(q.y)) === 'sd_sw_storage' || partyRoomCells('sd_sw_storage').some(c => Math.hypot(c[0] - q.x, c[1] - q.y) < 0.8);
            o.near = Math.hypot(q.x - s[0], q.y - s[1]); o.forms = q.def.forms.join() + ':' + q.def.level; o.col = q.col; o.lines = ['hello', 'challenge', 'lose', 'win'].every(k => !!CIRCUIT.lines.brak[k]);
            circuitPrompt(q); o.card = _ci.el ? String(_ci.el.innerHTML) : ''; circuitPrompt(null);
            o.pool0 = energyPackPool().indexOf('ground') >= 0; o.ward0 = equipWardReady(equipCard('ward_ground'));
            const n0 = followers.length; equipOwnedSet().delete('ward_ground'); player.x = q.x + 2; player.y = q.y;
            const e = circuitEggPrize(q); o.egg = !!e && e.element + ':' + !e.evolved + ':' + (followers.length === n0 + 1) + ':' + (Math.hypot(e.x - player.x, e.y - player.y) < 3);
            o.again = circuitEggPrize(q); o.had = [...elementsHad].join(); o.pool1 = energyPackPool().indexOf('ground') >= 0; o.ward1 = equipWardReady(equipCard('ward_ground'));
            o.prize = circuitWardPrize(q); o.ownWard = equipOwns('ward_ground'); o.shop = shopSinglesKeys().some(k => /ground/.test(k));
            o.save = JSON.stringify(facilitySaveCollect ? facilitySaveCollect().had : null);
            circuitPrompt(q); o.card2 = _ci.el ? String(_ci.el.innerHTML) : ''; circuitPrompt(null);
            const i = followers.indexOf(e); if (i >= 0) { followers.splice(i, 1); e.dead = true; } elementsHad = new Set(); o.pool2 = energyPackPool().indexOf('ground') >= 0; return o; })()`);
        ok(!r.none, 'Brak is on the floor'); same(r.room, true, 'in the Southwest Storage'); ok(r.near >= 2.4 && r.near <= 9, 'by the buried spot, not on it: ' + r.near);
        same(r.forms, 'dustjaw,adobe,dustfeeler:7', 'all three, at 7'); same(r.col, '#d2a86e', 'its colour'); same(r.lines, true, 'its four lines');
        ok(/BRAK/.test(r.card) && /A GROUND EGG AND A BOOSTER PACK/.test(r.card), 'its card: ' + r.card);
        same(r.pool0 + ':' + r.ward0, 'false:false', 'before: no GROUND in packs, its ward not ready');
        same(r.egg, 'ground:true:true:true', 'a GROUND egg, a new follower beside you'); same(r.again, null, 'once a save'); same(r.had, 'ground', 'GROUND had');
        same(r.pool1 + ':' + r.ward1, 'true:true', 'after: GROUND in packs, its ward ready'); same(r.prize + ':' + r.ownWard, 'ward_ground:true', 'RUBBLE GUARD given'); same(r.shop, true, 'the shop sells GROUND');
        same(r.save, '["ground"]', 'kept with the save'); ok(!/GROUND EGG/.test(r.card2), 'its card after: no egg owed: ' + r.card2); same(r.pool2, false, 'a save without it: none');
    });
    check('THE CHALLENGE, TWO BARS (build 2026-11-17le; the owner, 2026-12-18: "more like Pokémon [...] two different bars [...] the pictures of [...] the challengers"): the robot\'s bar (its picture, element, name, what it sends out) and yours (the cube\'s picture, YOU, your squad), VS, CHALLENGE and NOT NOW; a robot\'s own challenge the same bars, CHALLENGES YOU!, no buttons; shut, nothing asked', () => {
        const r = HEX.J(`(function(){ const q = circuitRobots().find(x => x.id === 'carrier_fire'), o = {};
            circuitPrompt(q); const h = String(_ci.el.innerHTML); o.asked = _ci.prompt === q;
            o.bars = ['vs-bar them', 'vs-bar you', 'class="vs-vs"', 'class="vs-flash"'].map(k => h.indexOf(k) >= 0).join();
            o.pics = (h.match(/<canvas class="vs-pic"/g) || []).length; o.them = /FIRE \\u00b7 CHALLENGER<\\/i><h3>FIRE CARRIER/.test(h) && /SENDS OUT 1 FORM AT LEVEL \\d+: QUILLSTONE/.test(h);
            o.you = /<h3>YOU<\\/h3>/.test(h) && /YOUR SQUAD \\u00b7 3 FOLLOWERS/.test(h); o.btns = /data-act="go" data-id="carrier_fire">CHALLENGE</.test(h) + ':' + /data-act="no">NOT NOW</.test(h);
            circuitPrompt(q, 'auto'); const a = String(_ci.el.innerHTML); o.auto = /CHALLENGES YOU!/.test(a) + ':' + /<button/.test(a);
            _ciVsLeave(); o.leave = _ci.leaving + ':' + (_ci.prompt === null); _ciVsStop(); circuitPrompt(null); o.shut = _ci.prompt === null; return o; })()`);
        same(r.asked, true, 'asked'); same(r.bars, 'true,true,true,true', 'the robot\'s bar, yours, VS, the flash'); same(r.pics, 2, 'two pictures, the challengers\'');
        same(r.them, true, 'its bar: FIRE · CHALLENGER, its name, what it sends out'); same(r.you, true, 'yours: YOU, your squad of 3'); same(r.btns, 'true:true', 'CHALLENGE and NOT NOW');
        same(r.auto, 'true:false', 'its own challenge: CHALLENGES YOU!, no buttons'); same(r.leave, 'true:true', 'going: the bars sweep out, nothing asked'); same(r.shut, true, 'shut');
    });
    check('a robot\'s form is a real follower form on the red side: the form and level asked, in the world\'s units, never in your followers or your squad; an enemy to yours, and while its side acts your followers are its enemies, its own side not, you yourself never', () => {
        const r = HEX.J(`(function(){ const R = circuitRobots()[0], n0 = followers.length, f = circuitRival('quillstone', 4, [R.x + 1.5, R.y]); if (!f) return null;
            const mine = partyMembers()[0], out = { team: f.team, rival: f.isRival === true, isR: isRivalFollower(f), form: f.evolved, level: f.level, hp: f.health > 0 && f.health === f.maxHealth, inActors: actors.indexOf(f) >= 0, inFollowers: followers.indexOf(f) >= 0, inSquad: partyMembers().indexOf(f) >= 0, n: followers.length - n0,
                enemy: isEnemyUnit(f), hostile: isHostileTarget(f), redMine: sideAct('red', () => isHostileTarget(mine)), redOwn: sideAct('red', () => isHostileTarget(f)), redYou: sideAct('red', () => isHostileTarget(player)), after: sideActing() };
            f.dead = true; actors = actors.filter(a => a !== f); return out; })()`);
        ok(r, 'no form made'); same(JSON.stringify([r.team, r.rival, r.isR, r.form, r.level, r.hp]), '["red",true,true,"quillstone",4,true]', 'the form');
        same(JSON.stringify([r.inActors, r.inFollowers, r.inSquad, r.n]), '[true,false,false,0]', 'where it lives'); same(JSON.stringify([r.enemy, r.hostile, r.redMine, r.redOwn, r.redYou, r.after]), '[true,true,true,false,false,null]', 'whose enemy it is');
    });
    check('R3: a robot\'s form goes for your squad, never for you (no creature is left to, 2026-12-11); its everyday hit\'s status (the QUILLSTONE\'s burn) lands on your follower, never on its own side; your followers\' statuses on it as on any foe', () => {
        const r = HEX.J(`(function(){ const R = circuitRobots()[0], f = circuitRival('quillstone', 4, [R.x + 1.5, R.y]), g = circuitRival('quillstone', 4, [R.x + 2.5, R.y]), mine = partyMembers()[0];
            const out = { you: circuitFoePrey(f, player), yours: circuitFoePrey(f, mine), st: primaryStatusOnHit(f, mine, () => 0), burning: mine.burning > 0, own: primaryStatusOnHit(f, g, () => 0), ownBurn: !(g.burning > 0) };
            mine.burning = 0; for (const q of [f, g]) { q.dead = true; } actors = actors.filter(a => a !== f && a !== g); return out; })()`);
        same(JSON.stringify([r.you, r.yours]), '[false,true]', 'whom it may go for: you, your follower');
        same(JSON.stringify([r.st, r.burning, r.own, r.ownBurn]), '["burn",true,null,true]', 'its status on yours, on its own side');
    });
    check('R3, the owner\'s rules for a robot form\'s status on yours (2026-12-04): a stun holds it, a slow (and an ice hit\'s freeze, now a slow) slows it, a poison is damage each turn, a glitch does nothing yet; held, it loses its card (STUNNED; SLOWED only under the old rule, CARD_BATTLE.noPoints off: since A1 a slowed follower keeps its turn and moves fewer hexes, the owner 2026-12-06 "Moves fewer hexes"), not a Technician\'s floor that speeds it, not you', () => {
        const r = HEX.J(`(function(){ const R = circuitRobots()[0], at = [R.x + 1.5, R.y], mk = k => circuitRival(k, 4, at), mine = partyMembers()[0], made = [];
            const go = (k, fn) => { const f = mk(k); made.push(f); mine.stunned = 0; mine.slowed = 0; mine.slowFactor = 1; mine.poisoned = 0; mine.toxicWeakened = 0; mine.glitched = 0; mine.frozen = false; return fn(f); };
            const out = {};
            out.stun = go('thunderhead', f => [primaryStatusOnHit(f, mine, () => 0), mine.stunned > 0, _cbHeldWord(mine)].join());
            out.slow = go('maw', f => [primaryStatusOnHit(f, mine, () => 0), mine.slowed > 0 && mine.slowFactor < 1, _cbHeldWord(mine)].join());
            out.ice = go('maw', f => { const r0 = Math.random; Math.random = () => 0; try { ELEMENT_ATTACKS.ice.physical(f, mine); } finally { Math.random = r0; } return [!!mine.frozen, mine.slowed > 0 && mine.slowFactor < 1, _cbHeldWord(mine)].join(); });
            out.poison = go('sundew', f => [primaryStatusOnHit(f, mine, () => 0), mine.poisoned > 0, !(mine.toxicWeakened > 0), _cbHeldWord(mine)].join());
            out.glitch = go('hornshell', f => [primaryStatusOnHit(f, mine, () => 0), !(mine.glitched > 0), _cbHeldWord(mine)].join());
            const np = CARD_BATTLE.noPoints; CARD_BATTLE.noPoints = false;   /* (the old rule: a slow held it) */ mine.stunned = 0; mine.slowed = 3; mine.slowFactor = 1.5; out.floor = String(_cbHeldWord(mine)); mine.slowFactor = 0.6; out.spend = [_cbHeldSpend(mine), mine.slowed, _cbHeldWord(mine)].join(); CARD_BATTLE.noPoints = np;
            player.stunned = 5; out.you = String(_cbHeldWord(player)); player.stunned = 0;
            mine.slowed = 0; mine.slowFactor = 1; mine.poisoned = 0; mine.frozen = false; for (const q of made) if (q) q.dead = true; actors = actors.filter(a => made.indexOf(a) < 0); return out; })()`);
        same(r.stun, 'stun,true,STUNNED', 'a THUNDERHEAD\'s stun on yours'); same(r.slow, 'slow,true,', 'a FROST MAW\'s slow on yours: slowed, not held (no action points, A1)'); same(r.ice, 'false,true,', 'an ice hit\'s freeze on yours: the same');
        same(r.poison, 'poison,true,true,', 'a SUNDEW\'s poison on yours (damage each turn, not the weakness)'); same(r.glitch, 'glitch,true,', 'a HORNSHELL\'s glitch on yours'); same(r.floor, 'null', 'a floor that speeds it'); same(r.spend, 'SLOWED,0,', 'spent'); same(r.you, 'null', 'you');
    });
    check('a challenge from too far is refused; near, its forms pop out one by one in front of it, its capsules going dark; without card battles they go back in at once, nothing lost, nothing paid', () => {
        const r = HEX.J(`(function(){ const R = circuitRobots()[0]; player.x = R.x - 9; player.y = R.y; const far = circuitChallenge(R.id); player.x = R.x - 2.5; const near = circuitChallenge(R.id), shards = shardCount;
            let most = 0, dark = R.def.forms.length; for (let i = 0; i < 80 && circuitActive(); i++) { frame++; circuitTick(); most = Math.max(most, R.forms.length); dark = Math.min(dark, R.full); }
            return { far, near, most, dark, active: !!circuitActive(), left: actors.filter(a => a.isRival).length, full: R.full === R.def.forms.length, beaten: R.beaten, shards: shardCount === shards, battle: cardBattleActive() }; })()`);
        same(JSON.stringify([r.far, r.near]), '[false,true]', 'too far, then near'); same(JSON.stringify([r.most, r.dark]), '[1,0]', 'its forms out, its capsules dark');
        same(JSON.stringify([r.active, r.left, r.full, r.beaten, r.shards, r.battle]), '[false,0,true,false,true,false]', 'after: the challenge, forms left in the world, its capsules, beaten, the shards, a battle');
    });
    check('js/circuit.js keeps nothing in storage and rolls no dice of its own (what is saved, a win\'s egg waiting, goes through js/facilitysave.js)', () => {
        const src = rd('js/circuit.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
        ok(!/localStorage|sessionStorage|Math\.random/.test(src), 'js/circuit.js touches storage or rolls its own dice');
    });

    // A WIN'S EGG (the owner, 2026-12-13: "It looks good, the carriers need to reward followers"; asked: "Followers, under 3", "All Carriers", "Your squad's average"). Each case its own game, on the
    // hexagon floor past the tutorial (&tutorial=skip: three followers to start), the battle a real one in the sandbox (CARD_BATTLE.force3d), won by felling the robot's forms.
    group('A WIN\'S EGG: OUTSIDE THE TUTORIAL, A CARRIER BEATEN WHILE YOU HAVE FEWER THAN THREE FOLLOWERS GIVES ONE OF ITS EGGS');
    const SAVE = 'conduit_fp_save';
    const EGG = `globalThis.__tick = function (n, npc) { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); if (npc) actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); } };
        globalThis.__at = function (s) { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        globalThis.__keep = function (levels) { const mine = followers.filter(f => f && !f.dead); mine.forEach((f, i) => { if (i < levels.length) { f.level = levels[i]; if (typeof _applyFollowerLevel === 'function') _applyFollowerLevel(f, true); f.health = f.maxHealth; } else { f.dead = true; f.deathProcessed = true; } }); followers = followers.filter(f => !f.dead); actors = actors.filter(a => !(a.isFollower && a.dead)); respawnQueue.length = 0; };
        globalThis.__box = function () { return [_dlgCur].concat(_dlgQueue).find(l => l && /^circuit:egg/.test(l.key || '')) || null; };
        globalThis.__won = function (id) { CARD_BATTLE.force3d = true; dialogueClear(); const r = circuitRobots().find(q => q.id === id); __at(_ctStand(r.x + 1.5, r.y)); circuitChallenge(id); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1);
            const battle = cardBattleActive(); r.forms.forEach(f => { f.health = 0; f.dead = true; }); __tick(5); cardBattleEnd(); __tick(5); __at(_ctStand(r.x + 1.5, r.y)); __tick(3); return { battle, beaten: r.beaten, wins: r.wins }; };
        globalThis.__egg = function (id) { const r = circuitRobots().find(q => q.id === id), B = __box(); return { pending: circuitEggPending(), box: !!B, who: B && B.name, ch: B ? B.choices.map(c => c.label + '|' + c.sub).join() : null, hold: B ? !!B.hold : null, held: _ciHeld(r), obj: objectiveCurrent() ? objectiveCurrent().key : null, saved: facilitySaveCollect().cegg || null, stored: (JSON.parse(localStorage.getItem('${SAVE}') || '{}').cegg || null) }; };`;
    const E1 = await boot('?hexfloor&tutorial=skip&engine=3d&battles=cards&instinct'), E2 = await boot('?hexfloor&tutorial=skip&engine=3d&battles=cards&instinct'), E3 = await boot('?hexfloor&tutorial=skip&engine=3d&battles=cards&instinct'), EI = await boot('?hexfloor&tutorial=skip&engine=3d&battles=cards&instinct');
    for (const G of [E1, E2, E3, EI]) G.run(EGG);
    const w1 = E1.J(`(function(){ __keep([5]); const pr = (circuitPrompt(circuitRobots()[0]), _ci.el ? String(_ci.el.innerHTML || _ci.el.textContent || '') : ''); circuitPrompt(null); const w = __won('carrier_fire'); return Object.assign(w, __egg('carrier_fire'), { prompt: /ONE OF ITS EGGS/.test(pr), n: followers.length }); })()`);
    const w2 = E2.J(`(function(){ __keep([5, 8]); const w = __won('carrier_fire'); return Object.assign(w, __egg('carrier_fire'), { n: followers.length }); })()`);
    const w3 = E3.J(`(function(){ __keep([5, 8, 9]); const pr = (circuitPrompt(circuitRobots()[0]), _ci.el ? String(_ci.el.innerHTML || _ci.el.textContent || '') : ''); circuitPrompt(null); let paid = 0; const cr = circuitReward; circuitReward = function () { paid++; return cr.apply(this, arguments); }; const w = __won('carrier_fire'); circuitReward = cr; return Object.assign(w, __egg('carrier_fire'), { prompt: /ONE OF ITS EGGS/.test(pr), n: followers.length, paid }); })()`);
    check('a win with 1 follower gives the egg box: the Fire Carrier\'s line and BRAWLER, MAGE, TECHNICIAN, each a fire egg at your follower\'s level; it holds, the Carrier waits, the quest box says so, the save has it; its CHALLENGE? card said so first', () => {
        same(JSON.stringify([w1.battle, w1.beaten, w1.n]), '[true,true,1]', 'a real battle won, with one follower');
        same(JSON.stringify([w1.pending, w1.box, w1.hold, w1.held, w1.obj]), '["carrier_fire",true,true,true,"ci:egg:carrier_fire"]', 'the egg waiting, its box, held, the Carrier waiting, the quest box');
        same(w1.ch, 'BRAWLER|◆ FIRE EGG · LV 5,MAGE|◆ FIRE EGG · LV 5,TECHNICIAN|◆ FIRE EGG · LV 5', 'the choices'); same(w1.who, 'FIRE CARRIER', 'who speaks');
        same(JSON.stringify([w1.saved, w1.stored]), '[{"robot":"carrier_fire"},{"robot":"carrier_fire"}]', 'saved'); same(w1.prompt, true, 'the CHALLENGE? card names the egg');
    });
    check('a win with 2 followers gives the egg box too, at their average level rounded (5 and 8: 6.5, LV 7, the agent\'s rounding, provisional)', () => {
        same(JSON.stringify([w2.battle, w2.beaten, w2.n, w2.pending, w2.box]), '[true,true,2,"carrier_fire",true]', 'won with two: the egg waiting, its box');
        same(w2.ch, 'BRAWLER|◆ FIRE EGG · LV 7,MAGE|◆ FIRE EGG · LV 7,TECHNICIAN|◆ FIRE EGG · LV 7', 'the choices at the average');
    });
    check('a win with 3 followers gives no egg: no box, the Carrier not held, nothing saved; the win pays as before (its first win\'s pack and ward)', () => {
        same(JSON.stringify([w3.battle, w3.beaten, w3.n, w3.pending, w3.box, w3.held, w3.saved, w3.prompt]), '[true,true,3,null,false,false,null,false]', 'no egg'); same(w3.paid, 1, 'the first win\'s reward (the pack and the ward)');
    });
    check('the class chosen makes an egg of the Carrier\'s element (with EVOLVING BY SACRIFICE, as the tutorial\'s: its element\'s energy card comes with it into your stock), unevolved, at the squad\'s average level, hopping from the Carrier to you; one of yours (in the roster, saved); the box goes, the Carrier walks on; a second win gives none (three followers now)', () => {
        const r = E2.J(`(function(){ const R = circuitRobots()[0], B = __box(), n0 = followers.length, st = energyCount('fire'), a = B.choices[1].fn(), mid = { hop: !!a._ctHop, flight: !!a._flight, from: Math.hypot(a.x - R.x, a.y - R.y) < 0.01 }; __tick(60, true);
            return Object.assign(mid, { el: energySacrificeOn() ? (a.element === 'none' && energyCount('fire') - st === 1 ? 'fire' : 'card ' + (energyCount('fire') - st)) : a.element, role: a.role, lv: a.level, evolved: a.evolved || null, hopDone: !a._ctHop && !a._flight, near: Math.hypot(a.x - player.x, a.y - player.y) < 3, mine: followers.indexOf(a) >= 0, n: followers.length - n0,
                box: !!__box(), pending: circuitEggPending(), held: _ciHeld(R), saved: facilitySaveCollect().cegg || null, inSave: JSON.parse(localStorage.getItem('${SAVE}')).followers.length, again: circuitEggDue(R, null) }); })()`);
        same(JSON.stringify([r.hop, r.flight, r.from]), '[true,true,true]', 'it hops from the Carrier'); same(JSON.stringify([r.el, r.role, r.lv, r.evolved]), '["fire","sniper",7,null]', 'a fire Mage egg at LV 7, unevolved');
        same(JSON.stringify([r.hopDone, r.near, r.mine, r.n]), '[true,true,true,1]', 'landed by you, one of yours'); same(JSON.stringify([r.box, r.pending, r.held, r.saved, r.inSave, r.again]), '[false,null,false,null,3,false]', 'after: no box, nothing waiting, three saved, no more eggs');
    });
    check('the Ice Carrier gives an ice egg (every Carrier an egg of its own element: CIRCUIT.robots\' style)', () => {
        const r = EI.J(`(function(){ __keep([6]); const w = __won('carrier_ice'), e = __egg('carrier_ice'), B = __box(), st = energyCount('ice'), a = B ? B.choices[2].fn() : null; return Object.assign(w, e, { el: a && (energySacrificeOn() ? (a.element === 'none' && energyCount('ice') - st === 1 ? 'ice' : 'card ' + (energyCount('ice') - st)) : a.element), role: a && a.role, lv: a && a.level, evolved: a ? a.evolved || null : 'none' }); })()`);
        same(JSON.stringify([r.battle, r.beaten, r.pending, r.who]), '[true,true,"carrier_ice","ICE CARRIER"]', 'won, the egg waiting, who speaks');
        same(r.ch, 'BRAWLER|◆ ICE EGG · LV 6,MAGE|◆ ICE EGG · LV 6,TECHNICIAN|◆ ICE EGG · LV 6', 'its choices'); same(JSON.stringify([r.el, r.role, r.lv, r.evolved]), '["ice","camper",6,null]', 'an ice Technician egg');
    });
    check('walking away closes the box and coming back reopens it (the tutorial\'s distances); the Carrier waits where it is, never on the healing bay (put on it, it walks home)', () => {
        const r = E1.J(`(function(){ const R = circuitRobots()[0], x0 = R.x, y0 = R.y; __at([R.x + 30, R.y]); const far = facilityStandOk(player.x, player.y) ? 1 : 0; player.x = R.x + 30; player.y = R.y; __tick(2); const away = !!__box(), obj = objectiveCurrent().key; for (const q of R ? [R] : []) q.rest = 0; __tick(400);
            const stayed = Math.hypot(R.x - x0, R.y - y0) < 0.01; __at(_ctStand(R.x + 1.5, R.y)); __tick(2); const back = !!__box();
            const B = healBays()[0]; let bay = null; if (B) { R.x = B.x; R.y = B.y; __at([B.x + 30, B.y]); player.x = B.x + 30; __tick(200); bay = !circuitOnBay(R.x, R.y); R.x = x0; R.y = y0; }
            return { away, obj, stayed, back, bay }; })()`);
        same(JSON.stringify([r.away, r.obj, r.stayed, r.back]), '[false,"ci:egg:carrier_fire:talk",true,true]', 'away: closed, GO TALK TO it; it stayed; back: open'); ok(r.bay !== false, 'put on the healing bay it stayed there');
    });
    const STORE = E1.J(`(function(){ facilitySaveWrite(); return localStorage.getItem('${SAVE}'); })()`);
    const LD = await boot('?hexfloor&tutorial=skip&engine=3d&battles=cards&instinct', { [SAVE]: STORE }); LD.run(EGG);
    check('the egg box saves and loads: a game saved with the egg waiting has it waiting again, the Carrier held, its box when you come up to it', () => {
        const r = LD.J(`(function(){ __tick(1); const R = circuitRobots()[0]; __at(_ctStand(R.x + 1.5, R.y)); __tick(2); return Object.assign(__egg('carrier_fire'), { n: followers.length }); })()`);
        same(JSON.stringify([r.n, r.pending, r.box, r.held, r.saved]), '[1,"carrier_fire",true,true,{"robot":"carrier_fire"}]', 'loaded'); same(r.ch, 'BRAWLER|◆ FIRE EGG · LV 5,MAGE|◆ FIRE EGG · LV 5,TECHNICIAN|◆ FIRE EGG · LV 5', 'its choices');
        same(LD.J(`circuitEggApply({ robot: 'carrier_nobody' })`), false, 'a Carrier the game no longer has: nothing waits'); same(LD.J(`circuitEggApply('junk') || circuitEggPending()`), null, 'a malformed record');
    });
    check('inside the Circuit\'s tutorial none of these: its own eggs come after battles 1 and 2 (tests/circuittutorial.js), and while it runs a win gives no second (circuitEggDue)', () => {
        const r = E3.J(`(function(){ const o = circuitTutorialOn; circuitTutorialOn = () => true; __keep([5]); const due = circuitEggDue(circuitRobots()[0], null), tut = circuitEggDue(circuitRobots()[0], { tut: true }); circuitTutorialOn = o; return { due, tut, off: circuitEggDue(circuitRobots()[0], { tut: true }) }; })()`);
        same(JSON.stringify([r.due, r.tut, r.off]), '[false,false,false]', 'while it runs, and a lineup the tutorial asked for');
    });

    // THE REAL PAGE: the hexagon floor in the 3D view with card battles. The frames no check looks at are not drawn.
    const R = realPage('dev&hexfloor&tutorial=skip&engine=3d&battles=cards', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear();
    var V = VIEW3D.view, dry = function (k, until) { V.dry(true); for (var i = 0; i < k && !(until && until()); i++) render(); V.dry(false); render(); return i; };
    dry(3); var rs = circuitRobots(); out.robots = rs.map(function (q) { return q.id; }).join(); var R = rs[0], R2 = rs[1];
    var paid = []; var cr = circuitReward; circuitReward = function (q) { var x = cr(q); paid.push(q.id + ':' + x); if (typeof cardsRevealOpen === 'function' && cardsRevealOpen() && typeof cardsClose === 'function') cardsClose(); return x; };
    var hits = []; var ad = applyDamage; applyDamage = function (t, amt, src) { var h0 = t ? t.health : 0, r = ad.apply(this, arguments); if (src && src.isRival && t) hits.push([src.evolved, t.team, partyMembers().indexOf(t) >= 0, t === player, h0 - t.health > 0].join(':')); return r; };
    CARD_BATTLE.foeBlock.on = false;   // (ENEMIES BLOCK TOO is a roll: off while the turns are watched)
    var foesTurn = function (pre) { var seen = { acts: [], shot: false, lost: [] }; _cbFoesTurn(false); if (pre) pre(); dry(900, function () { var I = cardBattleTurnInfo(); if (I && I.who === 'foe' && I.actor && I.actor.isRival) { if (seen.acts.indexOf(I.actor.evolved) < 0) seen.acts.push(I.actor.evolved); if (_cb.turn.lost && seen.lost.indexOf(_cb.turn.lostWord) < 0) seen.lost.push(_cb.turn.lostWord); }
        if (followerProjectiles.some(function (p) { return p.source && p.source.isRival; })) seen.shot = true; return !!I && I.who === 'you' && seen.acts.length > 0; }); return seen; };
    var near = function (q) { var side = [[-2.5, 0], [2.5, 0], [0, 2.5], [0, -2.5], [-1.8, 1.8], [1.8, -1.8]].find(function (d) { return facilityStandOk(q.x + d[0], q.y + d[1]) && facilityStandOk(q.x + d[0] * 1.4, q.y + d[1] * 1.4) && _ciClear(q.x + d[0], q.y + d[1]); }) || [-2.5, 0];   /* (a side of it you can stand on: a Carrier strolls its area, the Experiment Lab's bay against a wall) */ player.x = player.targetX = player.visualX = q.x + side[0]; player.y = player.targetY = player.visualY = q.y + side[1]; player.fpPath = null; partyMembers().forEach(function (f, i) { f.x = player.x + side[0] * 0.4; f.y = player.y + side[1] * 0.4 + 0.6 * (i - 1); }); };
    near(R); dry(2); out.chose = circuitChallenge(R.id);
    out.led = !!R.lead; out.waited = dry(1500, function () { if (R.lead) near(R); /* (you follow it out, as a player does: NOT IN HERE) */ return cardBattleActive() && R.forms.length && document.body.classList.contains('cb-on') && !!R.goal && Math.hypot(R.x - R.goal.x, R.y - R.goal.y) < 0.01; });
    var L = _cb.lay, along = function (q) { return (q.x - L.mx) * L.ux + (q.y - L.my) * L.uy; }, f = R.forms[0], fs = _cb.slots.get(f) || f, ps = _cb.slots.get(player) || player;
    out.battle = [cardBattleActive(), cardBattleFoes().length, cardBattleFoes().indexOf(f) >= 0, f.team, f.isRival === true, f.evolved, followers.indexOf(f) < 0, R.full].join();
    out.behind = [along(R) > along(fs), along(fs) > along(ps), along(R) - along(fs) >= 1].join(); out.away = Math.hypot(R.x - R.homeX, R.y - R.homeY) > 0.5; out.drawn = V.has ? V.has(f) : null;
    out.hp = 'health' in R; var sq0 = partyMembers().reduce(function (n, q) { return n + q.health; }, 0);
    var T1 = foesTurn(), rounds = 1; while (!hits.length && rounds < 3) { var Tn = foesTurn(); rounds++; Tn.acts.forEach(function (x) { if (T1.acts.indexOf(x) < 0) T1.acts.push(x); }); T1.lost = T1.lost.concat(Tn.lost); }   // (MOVE NOW, ATTACK LATER: far off, its first turn is the walk up)
    out.rounds1 = rounds; out.t1 = T1.acts.join() + '|' + T1.lost.join(); out.hits1 = hits.slice(); out.hurt1 = partyMembers().reduce(function (n, q) { return n + q.health; }, 0) < sq0; out.you1 = cardBattleTurn(); hits.length = 0;
    R.forms.slice().forEach(function (q) { applyDamage(q, q.health + 100, null, null, false, true); }); out.won = dry(1500, function () { return !circuitActive() && Math.hypot(R.x - R.homeX, R.y - R.homeY) < 0.01; });
    out.after = [R.beaten, R.wins, Math.hypot(R.x - R.homeX, R.y - R.homeY) < 0.01, cardBattleActive()].join(); out.paid = paid.join();
    dry(30, function () { return !cardBattleActive(); }); var fast0 = CARD_BATTLE.speedFast; CARD_BATTLE.speedFast = 1e9;   // (SPEED, build 2026-11-17hd: one action point each here, as the older checks keep: a FAST follower's second point, its speed rolled at random, left the stunned one still up and the turns after it unseen)
    near(R2); dry(2); out.chose2 = circuitChallenge(R2.id); var shards = shardCount;
    out.led2 = !!R2.lead; out.waited2 = dry(1500, function () { if (R2.lead) near(R2); return cardBattleActive() && document.body.classList.contains('cb-on') && _cb.turn && _cb.turn.who === 'you'; });
    var sq = _cbSquad().slice(); out.sqN = sq.length;
    var reach0 = CARD_BATTLE.mageReach; CARD_BATTLE.mageReach = 99;   /* (whose turns these are, not how far: a Mage's basic reaches 3 tiles since 2026-12-11, tests/cardbattle.js) */
    out.n2 = R2.forms.length; var T2 = foesTurn(function () { sq[0].stunned = 45; sq[1].slowed = 120; sq[1].slowFactor = 0.6; });   // (in the enemies' turn, as a robot's stun and slow would leave them: the turns after it are watched)
    out.t2 = T2.acts.slice().sort().join() + '|' + T2.lost.join(); out.shot2 = T2.shot; CARD_BATTLE.mageReach = reach0; out.hits2 = hits.slice(); out.you2 = cardBattleTurn(); hits.length = 0;
    out.cube = _cbCurrent() === player; var held = []; dry(400, function () { var T = _cb.turn; if (T && T.who === 'act' && T.lost && T.kind === 'wait') { var k = sq.indexOf(T.f) + ':' + T.lostWord; if (held.indexOf(k) < 0) held.push(k); }
        return !!T && (T.who === 'foe' || (T.who === 'you' && _cbCurrent() !== sq[0] && _cbCurrent() !== sq[1])); }); out.held = held.join(); out.spent = [sq[0].stunned, sq[1].slowed].join(); out.you3 = cardBattleTurn();
    CARD_BATTLE.speedFast = fast0; out.ran = cardBattleRun(); out.back = dry(1500, function () { return !circuitActive() && !cardBattleActive() && Math.hypot(R2.x - R2.homeX, R2.y - R2.homeY) < 0.01; });
    out.left2 = actors.filter(function (a) { return a.isRival; }).map(function (a) { return [a.evolved, a.health, !!a.dead, a.circuitRobot].join(':'); }).join(' ');
    out.after2 = [R2.beaten, R2.full === R2.def.forms.length, actors.filter(function (a) { return a.isRival; }).length, shardCount === shards, paid.length].join();
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__ci'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);
    group('NO REAL-TIME HITS IN A CARD BATTLE (2026-12-11: checked for a real robot\'s form)');
    check('a robot\'s forms in a card battle strike yours only in their own turn: every form of the game (a third of them, two at a time, Brawlers, Mages and Technicians), the player\'s turn left idle, then rounds of basic hits and END TURN; no blow of theirs lands outside their turn', () => {
        const r = OFF.J(`(function(){ CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const bad = [], roles = new Set(); let hits = 0; const ad = applyDamage;
            applyDamage = function (t, amt, src) { if (src && src.isRival && t && t.team === 'green') { hits++; const T = cardBattleTurnInfo(); if (!T || T.who !== 'foe' || T.actor !== src) bad.push((src.evolved || src.role) + ' in ' + (T ? T.who : 'no turn') + ' (' + cardBattlePhase() + ')'); } return ad.apply(this, arguments); };
            try { const forms = Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy && EVOLUTIONS[k].role);
                for (let n = 0; n < forms.length; n += 3) { const id = forms[n], id2 = forms[(n + 7) % forms.length];
                    cardBattleReset(); actors = actors.filter(a => !a.isRival && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
                    const cs = partyRoomCells(partyCrystalRoom()), c = cs[Math.floor(cs.length / 2)]; player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
                    const mine = [['fire', 'brawler', 0.5], ['core', 'sniper', -0.5]].map(([el, ro, dx]) => { spawnFollowerAtCrystal(el, ro); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + dx; f.y = player.y + 0.5; f.health = f.maxHealth = 1e6; return f; }); partyTick();
                    const e = circuitRival(id, 10, [mine[0].x + 1, mine[0].y]), e2 = circuitRival(id2, 10, [mine[0].x + 1, mine[0].y + 1]); for (const q of [e, e2]) if (q) { q.health = q.maxHealth = 1e6; roles.add(EVOLUTIONS[q.evolved].role); }
                    cardBattleChoose(e); for (let i = 0; i < 300; i++) _simStep(false);
                    for (let k = 0; k < 4 && cardBattleActive(); k++) { for (const m of mine) { try { cardBattlePlay(m, 'basic', null, e); } catch (x) {} } try { cardBattleEndTurn(); } catch (x) {} for (let i = 0; i < 700; i++) _simStep(false); }
                    cardBattleEnd(); }
            } finally { applyDamage = ad; cardBattleReset(); actors = actors.filter(a => !a.isRival); }
            return { hits, bad: bad.slice(0, 8), roles: [...roles].sort().join() }; })()`);
        same(r.roles, 'brawler,camper,sniper', 'every class of form tried'); ok(r.hits > 0, 'none of their blows landed: nothing was checked'); same(r.bad.join(' | '), '', 'a blow outside its own turn');
    });
    check('ROTTEN DECOY draws a robot\'s form (an evolved one, the Frost Maw) in a card battle: within its draw the decoy is the one it goes for', () => {
        const r = OFF.J(`(function(){ CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; cardBattleReset(); actors = actors.filter(a => !a.isRival && !a.isFollower); followers.length = 0; rotDecoys.length = 0;
            const cs = partyRoomCells(partyCrystalRoom()), c = cs[Math.floor(cs.length / 2)]; player.x = player.targetX = c[0]; player.y = player.targetY = c[1]; spawnFollowerAtCrystal('fire', 'brawler'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.x = player.x + 0.5; f.y = player.y + 0.5; partyTick();
            const e = circuitRival('maw', 10, [f.x + 2, f.y]); cardBattleChoose(e); const d = { isDecoy: true, team: 'green', x: e.x - 1, y: e.y, health: 5, maxHealth: 5, by: f, until: frame + 1e5, dead: false, name: 'ROTTEN DECOY' }; rotDecoys.push(d);
            const o = { near: _cbLure(e, [f]) === d }; d.x = e.x + DECOY_DRAW + 3; o.far = _cbLure(e, [f]) === null; cardBattleEnd(); cardBattleReset(); rotDecoys.length = 0; actors = actors.filter(a => !a.isRival); return o; })()`);
        same(JSON.stringify(r), '{"near":true,"far":true}', 'drawn within its reach, not beyond it');
    });

    group('IN A REAL BROWSER: THE HEXAGON FLOOR IN THE 3D VIEW WITH CARD BATTLES');
    check('it starts with no error, the view ready, the two Carriers placed', () => {
        if (R === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!R.none, 'the page left no result'); same(R.threw || '', '', 'it threw'); same((R.errs || []).join(), '', 'page errors'); same(R.start + ',' + R.view, 'done,ready', 'the start and the view (' + R.error + ')');
        same(R.robots, 'carrier_fire,carrier_ice,brak,carrier_core,carrier_toxic,carrier_electric,carrier_flux', 'the robots');
    });
    check('the fire Carrier challenged: its QUILLSTONE pops out, a card battle with it (red, the robot\'s, in none of your lists, its capsules dark), the 3D view draws it; the robot steps back behind it, facing the fight (the owner: "move the robot back behind the fire brawler"), no health', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.chose, true, 'the challenge'); ok(R.waited < 1500, 'the battle and the robot\'s step back never came');
        same(R.battle, 'true,1,true,red,true,quillstone,true,0', 'the battle: on, its foes, the form in it, its side, the robot\'s, its form, not yours, the capsules');
        same(R.behind, 'true,true,true', 'along the fight\'s line: the robot past its form, its form past you, a hex or more behind'); same(R.away, true, 'the robot never left its spot'); same(R.drawn, true, 'the 3D view does not draw the form');
        same(R.hp, false, 'the robot has health');
    });
    check('R3: in the enemies\' turn the QUILLSTONE takes its turn (it does not wait) and strikes your squad with its own hit (walking up first if it is far: move now, attack later): every blow of it lands on one of your followers, never on you or its own side; then it is your turn again', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.t1, 'quillstone|', 'whose turn, and any turn lost'); ok(R.hits1.length > 0, 'it struck nothing in ' + R.rounds1 + ' turns');
        ok(R.hits1.every(h => /^quillstone:green:true:false:/.test(h)), 'a blow off your squad: ' + R.hits1.join(' ')); ok(R.hits1.some(h => /:true$/.test(h)) && R.hurt1, 'no blow hurt: ' + R.hits1.join(' ')); same(R.you1, 'you', 'the turn after');
    });
    check('a win (its forms down) ends the battle, marks it beaten, pays one free booster pack, and the robot walks home', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        ok(R.won < 1500, 'the win and the walk home never came'); same(R.after, 'true,1,true,false', 'beaten, wins, home, a battle still on'); same(R.paid, 'carrier_fire:true', 'the pack');
    });
    check('R3: the ice Carrier\'s two take their turns: the FROST MAW\'s bite and the RIMESTAR\'s shot (a Mage: its shot from its hex, a shot of the robots\' side) land on your followers only', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.t2, 'maw,rimestar|', 'whose turns, and any turn lost'); same(R.shot2, true, 'the RIMESTAR\'s shot was never seen');
        ok(R.hits2.length > 0 && R.hits2.every(h => /^(maw|rimestar):green:true:false:/.test(h)), 'a blow off your squad: ' + R.hits2.join(' ')); ok(R.hits2.some(h => /^rimestar:/.test(h)), 'the shot never landed: ' + R.hits2.join(' ')); ok(/^(you|act)$/.test(R.you2), 'the turn after (yours, or a turn of yours lost): ' + R.you2);
    });
    check('(SLOWED: since A1, CARD_BATTLE.noPoints, it keeps its turn and moves fewer hexes; the owner, 2026-12-06: "Moves fewer hexes") a follower of yours STUNNED or SLOWED when the enemies\' turn ends loses its next turn, a moment of STUNNED or SLOWED in its place (the owner, 2026-12-04: "you should lose a turn whenever you get stunned"; "freezing is now called slowed, and it makes you have one less action point for one turn"), and the status is spent on it', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        ok(R.sqN >= 3, 'a squad of three was wanted: ' + R.sqN); same(R.cube, false, 'the Cube first (its cards)'); same(R.held, '0:STUNNED', 'the turn lost, and its word: the stunned one only (the slowed one plays)'); same(R.spent, '0,120', 'the stun spent by the turn it lost; the slow not (no turn lost to it): it lasts its turns, slowing the walk'); same(R.you3, 'you', 'the next of yours plays');
    });
    check('the ice Carrier challenged sends out both its forms; RUN on your turn sends them back in: nothing lost, nothing paid, it is not beaten and walks home', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(JSON.stringify([R.chose2, R.n2, R.ran]), '[true,2,true]', 'the challenge, its forms, RUN'); same(R.led2, false, 'no walk-out: challenged in the Experiment Lab\'s bay, the battle goes straight to THE BATTLE STAGE (the owner, 2026-12-12, of the Ice Carrier leading you out first: "Drop it"; "Hangs out, fights outside" Superseded)'); ok(R.waited2 < 1500 && R.back < 1500, 'the battle or the way back never came');
        same(R.after2, 'false,true,0,true,1', 'beaten, its capsules lit again, its forms left in the world (' + R.left2 + '), the shards, the packs paid');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
