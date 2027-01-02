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
        const r = HEX.J(`(function(){ circuitTick(); return circuitRobots().map(q => ({ id: q.id, col: q.col === (q.def.col || circuitColour(q.def.style)), style: q.def.style, full: q.full === circuitLineup(q).forms.length, walk: !!q.in || facilityWalkable(Math.round(q.x), Math.round(q.y), _fp.F), hp: 'health' in q || 'maxHealth' in q, unit: actors.indexOf(q) >= 0 })); })()`);
        same(r.map(q => q.id).join(), 'carrier_fire,carrier_ice,brak,suds,gravel,salvage,snare,outofoffice,carrier_core,carrier_toxic,carrier_electric,carrier_flux,tourney_toasty,tourney_blaze,promo', 'the robots (Brak, GROUND\'s robot, since its stage 5; the other four Carriers since 2026-12-18, behind their door: tests/arenabots.js; the Beginner tournament\'s three since 2027-01-02, out of sight till their match: tests/tournament.js)'); same(r.map(q => q.style).join(), 'fire,ice,ground,water,rock,metal,metal,blossom,core,toxic,electric,flux,fire,fire,core', 'their styles (SNARE, 2027-01-01, a METAL one with a way of his own, by the league\'s ring)');
        ok(r.every(q => q.col && q.full && q.walk), 'a colour, its capsules, its ground: ' + JSON.stringify(r)); ok(r.every(q => !q.hp && !q.unit), 'a robot has health or is a unit of the world');
    });
    check('STROLL AND PAUSE (the owner, 2026-12-06: "the carriers are movable. They move around and hang out around the server room and the experiment lab"; "Stroll and pause"; 2026-12-29: "only in the main hallway"): Toasty and the Ice Carrier in the Main Hallway, from the start; with you far away each walks to another spot in its own area and makes it its home; with you near it stops and faces you', () => {
        const r = HEX.J(`(function(){ circuitTick(); const o = {}; const R = circuitRobots().filter(q => !q.in);   /* (the four behind their door: tests/arenabots.js) */ o.zones = R.map(q => !!q.zone && _ciIn(q.zone, q.x, q.y)).join(); o.areas = R.map(q => q.def.area || q.def.room).join();
            const p0 = [player.x, player.y]; player.x = -999; player.y = -999; const s0 = R.map(q => [q.x, q.y]); for (const q of R) q.rest = 0;
            let moved = R.map(() => false), inside = true; for (let i = 0; i < 4000 && !(moved.every(Boolean) && !R.some(q => q.walk)); i++) { frame++; circuitTick(); R.forEach((q, k) => { if (Math.hypot(q.x - s0[k][0], q.y - s0[k][1]) > 1) moved[k] = true; if (!_ciIn(q.zone, q.x, q.y)) inside = false; }); }
            o.moved = moved.join(); o.inside = inside; o.home = R.map(q => !q.walk && Math.hypot(q.homeX - q.x, q.homeY - q.y) < 0.01).join();
            const F = R[0]; F.rest = 0; F.walk = null; frame++; circuitTick(); const w = !!F.walk; player.x = F.x + 2; player.y = F.y; const x0 = F.x, y0 = F.y; for (let i = 0; i < 60; i++) { frame++; circuitTick(); }
            o.stops = w + ':' + (Math.hypot(F.x - x0, F.y - y0) < 0.001) + ':' + (Math.abs(F.dir - Math.atan2(player.y - F.y, player.x - F.x)) < 0.01);
            player.x = p0[0]; player.y = p0[1]; return o; })()`);
        same(r.areas, 'lab_hallway,lab_hallway,sd_sw_storage,sd_purification,sd_east_rubble,sd_sw_plaza,sd_nw_gallery', 'their areas (Brak: the Underground\'s Southwest Storage)'); same(r.zones, 'true,true,true,true,true,true,true', 'each starts in its own area');
        same(r.moved, 'true,true,true,true,true,true,true', 'with you away, each strolls'); same(r.inside, true, 'never out of its area'); same(r.home, 'true,true,true,true,true,true,true', 'each new spot its home');
        same(r.stops, 'true:true:true', 'you near: it stops and faces you');
        ok(HEX.J('circuitRobots().filter(q => !q.in).every(q => _ciClear(q.homeX, q.homeY) && _ciOpen(q.homeX, q.homeY))'), 'every spot a Carrier settles on has room for a battle round it and no stairwell near');
    });
    check('a robot standing in its place turns to you too, once you are close enough to be asked (it kept its back to you as it spoke, 2026-12-28); walk off and it stays as it is', () => {
        const r = HEX.J(`(function(){ const o = {}, q = circuitRobots().find(x => x.id === 'salvage'), p0 = [player.x, player.y], k = [q.x, q.y, q.homeX, q.homeY, q.dir, q.rest, q.hush]; q.x = q.homeX; q.y = q.homeY; q.walk = null; q.goal = null; q.rest = 1e9; q.hush = true; q.dir = -1.5; const face = () => { const t = Math.atan2(player.y - q.y, player.x - q.x) - q.dir; return Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < 0.05; };
            player.x = q.x + 40; player.y = q.y; for (let i = 0; i < 40; i++) _ciGlide(q); o.far = q.dir; player.x = q.x + 0.4; player.y = q.y + 2.2; _ciGlide(q); o.first = face(); for (let i = 0; i < 60; i++) _ciGlide(q); o.near = face(); o.at = q.x === q.homeX && q.y === q.homeY; [q.x, q.y, q.homeX, q.homeY, q.dir, q.rest, q.hush] = k; player.x = p0[0]; player.y = p0[1]; return o; })()`);
        same(r.far, -1.5, 'you far: as it was'); same(r.first, false, 'it turns, not snaps'); same(r.near, true, 'faces you'); same(r.at, true, 'in its place');
    });
    check('BRAK, the GROUND robot (GROUND\'s stage 5; the owner, 2026-12-13: "GROUND: beat its robot", "Brak", "the Underground", "all three"): in the Underground\'s Southwest Storage near DUST FEELER\'s buried spot, never on it; DUSTJAW, ADOBE and DUST FEELER at level 7; its challenge names it, nothing more (no line under it since 2026-12-18, the owner: "don\'t need all that extra jazz"); its first defeat gives a GROUND egg beside you, once a save, and with it GROUND is found for packs and the shop and its ward RUBBLE GUARD comes too', () => {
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
            const i = followers.indexOf(e); if (i >= 0) { followers.splice(i, 1); e.dead = true; } elementsHad = new Set(); o.pool2 = energyPackPool().indexOf('ground') >= 0; return o; })()`);
        ok(!r.none, 'Brak is on the floor'); same(r.room, true, 'in the Southwest Storage'); ok(r.near >= 2.4 && r.near <= 9, 'by the buried spot, not on it: ' + r.near);
        same(r.forms, 'dustjaw,adobe,dustfeeler:7', 'all three, at 7'); same(r.col, '#d2a86e', 'its colour'); same(r.lines, true, 'its four lines');
        ok(/<h3>BRAK<\/h3>/.test(r.card) && !/SENDS OUT|A WIN/.test(r.card), 'its challenge: its name, no line under it: ' + r.card);
        same(r.pool0 + ':' + r.ward0, 'false:false', 'before: no GROUND in packs, its ward not ready');
        same(r.egg, 'ground:true:true:true', 'a GROUND egg, a new follower beside you'); same(r.again, null, 'once a save'); same(r.had, 'ground', 'GROUND had');
        same(r.pool1 + ':' + r.ward1, 'true:true', 'after: GROUND in packs, its ward ready'); same(r.prize + ':' + r.ownWard, 'ward_ground:true', 'RUBBLE GUARD given'); same(r.shop, true, 'the shop sells GROUND');
        same(r.save, '["ground"]', 'kept with the save'); same(r.pool2, false, 'a save without it: none');
    });

    check('SUDS, the WATER robot (the owner, 2026-12-23: in the Purification Chamber, purifying the water so the wildlife survives; beat him for a water energy card and water energy in the shop and packs; equipment cards out of the packs): his three water forms at 7, no water energy dealt or sold before, the unlock and card on a win and again on a rematch, his mission the big MUD PUP (js/mudpup.js; the insects went 2026-12-29)', () => {
        const r = HEX.J(`(function(){ circuitTick(); const o = {}; const q = circuitRobots().find(x => x.id === 'suds'); if (!q) return { none: true };
            o.room = partyRoomAt(Math.round(q.x), Math.round(q.y)) === 'sd_purification' || partyRoomCells('sd_purification').some(c => Math.hypot(c[0] - q.x, c[1] - q.y) < 0.8);
            o.forms = q.def.forms.join() + ':' + q.def.level; o.lines = ['hello', 'challenge', 'lose', 'win', 'energy', 'unlock', 'helloAgain'].every(k => !!CIRCUIT.lines.suds[k]);
            elementsHad = new Set(); o.pool0 = energyPackPool().indexOf('water') >= 0; o.shop0 = shopSinglesKeys().indexOf('energy:water') >= 0; o.ward0 = equipWardReady(equipCard('ward_water'));
            o.unlock = circuitWaterUnlock(q); o.again = circuitWaterUnlock(q); o.had = [...elementsHad].join();
            o.pool1 = energyPackPool().indexOf('water') >= 0; o.shop1 = shopSinglesKeys().indexOf('energy:water') >= 0; o.ward1 = equipWardReady(equipCard('ward_water'));
            const e0 = energyCount('water'); q.wins = 1; const w1 = circuitWon(q, null); o.win1 = w1.energy + ':' + (energyCount('water') - e0);
            q.wins = 2; const w2 = circuitWon(q, null); o.win2 = w2.energy + ':' + (energyCount('water') - e0);
            o.save = JSON.stringify(facilitySaveCollect().had);
            o.packEquip = EQUIP_PACKS.map(P => equipPackPool(P).length + '/' + equipPackDeals(P).filter(c => !equipPackIsTactic(c.id)).length).join();
            o.packRoll = EQUIP_PACKS.map(P => { let bad = 0; for (let seed = 1; seed <= 300; seed++) for (const id of equipPackRoll(seed, P) || []) if (!equipPackIsTactic(id)) bad++; return bad; }).join();
            o.shopEquip = shopSinglesKeys().some(k => shopKind(k) === 'equip');
            const Q = mudpupState(); Q.startedAt = 0; Q.rewardAt = 0; Q.pupTook = 0; Q.pupAt = 0; Q.pupGot = '';
            o.rest0 = mudpupResting() === null; q.beaten = false; o.early = circuitSudsTalk(q); q.beaten = true; o.offer = circuitSudsTalk(q); o.offerChoices = (dialogueLines().find(l => l.key === 'suds:quest:offer') || {}).choices;
            o.start = mudpupStart(q); o.startAgain = mudpupStart(q); const s = mudpupSpot(); o.spot = [].concat(partyRoomCells('sd_junction_ring_e'), partyRoomCells('sd_junction_ring_w')).some(c => Math.hypot(c[0] - s[0], c[1] - s[1]) < 0.9) && !!mudpupResting(); o.objective = (mudpupObjective() || {}).title;
            Q.pupTook = 0; Q.startedAt = 5; o.old = mudpupOn(); Q.rewardAt = 9; o.oldDone = mudpupOn(); Q.startedAt = 0; Q.rewardAt = 0; Q.pupTook = 1; o.questSave = JSON.stringify(facilitySaveCollect().quests.suds);
            o.insects = _fp.items.filter(i => i.fp === 'insect').length + typeof CIRCUIT_INSECTS;
            elementsHad = new Set(); o.pool2 = energyPackPool().indexOf('water') >= 0;
            return o; })()`);
        ok(!r.none, 'Suds is on the floor'); same(r.room, true, 'in the Purification Chamber'); same(r.forms, 'hydrastone,tidestrider,divepod:7', 'his three water forms at 7'); same(r.lines, true, 'his lines, rematch and unlock among them');
        same(r.pool0 + ':' + r.shop0 + ':' + r.ward0, 'false:false:false', 'before: no water energy in packs or the shop, its ward not ready');
        same(r.unlock + ':' + r.again + ':' + r.had, 'true:false:water', 'the unlock, once, kept in the save record');
        same(r.pool1 + ':' + r.shop1 + ':' + r.ward1, 'true:true:true', 'after: water energy in packs and the shop, SEALANT COAT ready');
        same(r.win1, 'water:1', 'a win gives a water energy card'); same(r.win2, 'water:2', 'a rematch win gives another, no duplicate-unlock breakage');
        ok(/water/.test(r.save), 'the save keeps WATER had: ' + r.save); same(r.pool2, false, 'a save without it: none dealt');
        same(r.packEquip, '0/0,0/0,0/0', 'no equipment cards in any pack pool (DOUBLE EIGHT\'s pack the third, 2026-12-26)'); same(r.packRoll, '0,0,0', '300 rolls of each pack deal none'); same(r.shopEquip, true, 'the shop singles still sell equipment cards');
        same(r.early, false, 'not before you have beaten him: his hello, and a battle'); same(r.offer + ':' + r.rest0, 'true:true', 'he offers the mission in talk, nothing lying there before'); same((r.offerChoices || []).join(), 'HELP SUDS,NOT NOW', 'the offer choices'); same(r.start + ':' + r.startAgain, 'true:false', 'taken, once');
        same(r.spot, true, 'the big MUD PUP comes out on Round Junction\'s walkway'); ok(/BIG MUD PUP/.test(r.objective), 'the quest box: ' + r.objective);
        same(r.old + ':' + r.oldDone, 'true:false', 'a save in the middle of the insects is on the new mission; one that had finished them is offered it'); ok(/pupTook/.test(r.questSave), 'saved: ' + r.questSave); same(r.insects, '0undefined', 'no insects');
    });
    check('THE CHALLENGE, TWO BARS (build 2026-11-17lg; the owner, 2026-12-18: "more like Pokémon [...] two different bars [...] the pictures of [...] the challengers"): the robot\'s bar (its picture, element and name; no line-up, prize or rating, the owner, 2026-12-18) and yours (the cube\'s picture, YOU, your squad), VS, nothing to press on them (the yes was given to its words: THE ROBOTS TALK FIRST, the owner, 2026-12-26: "already lock you into a fight"); a robot that led you out, CHALLENGES YOU!; shut, nothing up', () => {
        const r = HEX.J(`(function(){ const q = circuitRobots().find(x => x.id === 'carrier_fire'), o = {};
            circuitPrompt(q); const h = String(_ci.el.innerHTML); o.asked = _ci.prompt === q;
            o.bars = ['vs-bar them', 'vs-bar you', 'class="vs-vs"', 'class="vs-flash"'].map(k => h.indexOf(k) >= 0).join();
            o.pics = (h.match(/<canvas class="vs-pic"/g) || []).length; o.them = /FIRE \\u00b7 CHALLENGER \\u00b7 STAGE 1 OF 4<\\/i><h3>TOASTY<\\/h3>/.test(h) && !/SENDS OUT|A WIN|RATED/.test(h);
            o.you = /<h3>YOU<\\/h3>/.test(h) && /YOUR SQUAD \\u00b7 3 FOLLOWERS/.test(h); o.btns = /<button/.test(h);
            circuitPrompt(q, 'led'); const a = String(_ci.el.innerHTML); o.auto = /CHALLENGES YOU!/.test(a) + ':' + /<button/.test(a);
            _ciVsLeave(); o.leave = _ci.leaving + ':' + (_ci.prompt === null); _ciVsStop(); circuitPrompt(null); o.shut = _ci.prompt === null; return o; })()`);
        same(r.asked, true, 'asked'); same(r.bars, 'true,true,true,true', 'the robot\'s bar, yours, VS, the flash'); same(r.pics, 2, 'two pictures, the challengers\'');
        same(r.them, true, 'its bar: FIRE · CHALLENGER · STAGE 1 OF 4 over its name (every robot has four stages since 2026-12-18), nothing more (the owner, 2026-12-18: "don\'t need all that extra jazz")'); same(r.you, true, 'yours: YOU, your squad of 3'); same(r.btns, false, 'no buttons');
        same(r.auto, 'true:false', 'its own challenge: CHALLENGES YOU!, no buttons'); same(r.leave, 'true:true', 'going: the bars sweep out, nothing asked'); same(r.shut, true, 'shut');
    });
    check('THE ROBOTS TALK FIRST (the owner, 2026-12-26: "not directly challenge you but talk to you when you\'re near and ask if you click the dialogue box or click the robot the vs page will go off and already lock you into a fight, you can wal away from him before this and the dialogue will go away"): far, nothing; near, its question in the box with what a tap does at its foot; it stays to be read, then goes by itself after a few seconds and is not asked again while you stay (the owner, 2026-12-29: "the text box goes away after a few seconds": OUT OF OFFICE\'s was over the poker game), a tap on the robot still the fight; away and back, it asks again; every robot has one (but SNARE: SIDE QUEST asks for him, js/snare.js), and another once you have fought; somebody else\'s line goes first, then it asks again; past the reach its words go; a tap on them ends the typing, the next is the fight', () => {
        const r = HEX.J(`(function(){ const o = {}, q = circuitRobots().find(x => x.id === 'carrier_ice'), at = d => { player.x = player.targetX = q.x + d; player.y = player.targetY = q.y; }, tick = n => { for (let i = 0; i < n; i++) { frame++; circuitTick(); dialogueTick(); } }, asks = () => (circuitAsking() || {}).id + ':' + dialogueLines().map(l => l.key).join();
            o.all = CIRCUIT.robots.filter(R => !R.league).filter(R => { const L = CIRCUIT.lines[R.id]; return !(L && [L.hello, L.helloAgain].every(t => t && /\\?$/.test(t) && !/tap/i.test(t))); }).map(R => R.id).join();
            dialogueClear(); at(-20); tick(5); at(-5); tick(5); o.far = asks(); at(-3); tick(3); o.near = asks(); o.foot = dialogueCurrent().foot; o.hold = dialogueCurrent().hold; tick(150); o.stays = asks(); tick(CIRCUIT.ask.life + 200); o.timed = asks() + q.hush; tick(600); o.quiet = asks(); { const p = _ciScreen(q, 40); o.tapStill = circuitTap(p[0], p[1]) && circuitActive(); tick(200); } at(-20); tick(3); dialogueClear(); at(-3); tick(3); o.asksAgain = asks();
            at(-5.5); tick(5); o.edge = asks(); at(-7); tick(2); o.gone = asks(); at(-3); tick(2); o.back = asks();
            dialogueSay('crystal', 'HELLO', { key: 'x' }); tick(3); o.other = dialogueLines().map(l => l.key).join(); tick(400); o.after = asks();
            dialogueClear(); tick(2); if (!dialogueCurrent()) throw new Error('nothing asked: ' + JSON.stringify([o.far, o.near, o.stays, o.timed, o.quiet, o.tapStill, o.asksAgain, o.edge, o.gone, o.back, o.other, o.after, q.hush, q.greeted, !!_ci.active])); o.typing = dialogueCurrent().shown < 20; dialogueAdvance(); o.first = circuitActive() + ':' + asks(); for (let i = 0; i < 4 && !circuitActive(); i++) dialogueAdvance(); o.yes = circuitActive() + ':' + (_ci.prompt === q) + ':' + (_ci.active && _ci.active.r === q) + ':' + !!circuitAsking();
            tick(200); o.hush = !!circuitAsking() + ':' + circuitActive(); at(-8); tick(3); q.wins = 1; at(-3); tick(3); o.again = dialogueCurrent() && dialogueCurrent().pages.join(' '); q.wins = 0; o.want = CIRCUIT.lines.carrier_ice.helloAgain;
            at(-20); tick(3); _ciVsStop(); circuitPrompt(null); dialogueClear(); return o; })()`), A = 'carrier_ice:circuit:ask:carrier_ice', N = 'undefined:';
        same(r.all, '', 'robots without a question for a first and a later meeting'); same(r.far, N, 'not near'); same(r.near, A, 'near'); same(r.foot + ':' + r.hold, 'TAP TO FIGHT \u00b7 OR WALK AWAY:true', 'its foot'); same(r.stays, A, 'it stays to be read'); same(r.timed, N + 'true', 'a few seconds on: gone, and hushed'); same(r.quiet, N, 'not asked again while you stay'); same(r.tapStill, true, 'a tap on the robot is still the fight'); same(r.asksAgain, A, 'away and back: it asks again');
        same(r.edge, A, 'a step back, still in reach'); same(r.gone, N, 'walked away'); same(r.back, A, 'back'); same(r.other, 'x', 'another speaks'); same(r.after, A, 'then it asks again'); same(r.typing, true, 'typed out'); same(r.first, 'false:' + A, 'the first tap ends the typing');
        same(r.yes, 'true:true:true:false', 'the next: the fight, its bars up, nothing asked'); same(r.hush, 'false:false', 'over, with you still there: it asks no more'); same(r.again, r.want, 'the next visit: its other question');
    });
    check('SUDS\'s body, the submarine (view3d/robot.js view3dSuds; the owner, 2026-12-26: "like a cool submarine", "Like the first direction"): made with three.js itself; it stands on the floor, his lamps and windows go dark as his followers pop out, his propeller turns, the parts that move are named for the view to keep apart; his picture is his own; his words carry no code', () => {
        const c = vm.createContext({ console, Math, Float32Array, Uint16Array, Uint32Array }); c.window = c.self = c.globalThis = c; vm.runInContext(rd('vendor/three.min.js'), c); vm.runInContext('var T = THREE, PI = Math.PI;', c);
        vm.runInContext('function cbox(w, h, d, b, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }', c); vm.runInContext(rd('view3d/robot.js'), c);
        const r = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const S = view3dSuds(T, '#2f8cff'), o = {}, B = new T.Box3().setFromObject(S.holder); S.setFull(3); const a = S.cores[0].material; S.setFull(0); o.dark = S.cores.every(c => c.material !== a); S.setFull(1); o.lit = S.cores.every(c => c.material === a);
            S.tick(0); const z = S.moving.map(m => m.rotation.z + m.rotation.y + m.position.y); S.tick(40); o.moved = S.moving.filter((m, i) => Math.abs(m.rotation.z + m.rotation.y + m.position.y - z[i]) > 1e-4).length; o.n = S.moving.length; o.low = +B.min.y.toFixed(2); o.high = B.max.y; o.long = B.max.z - B.min.z; return o; })())`, c));
        ok(r.dark && r.lit, 'his lamps and windows go dark with none left and are lit again'); same(r.moved, r.n, 'every part named moves'); ok(r.low >= -0.01 && r.low < 0.05, 'he stands on the floor: ' + r.low); ok(r.high < 1.2 && r.long < 1.4, 'his size: ' + r.high + ' x ' + r.long);
        ok(/id === "suds"\) return _dlgSudsPic/.test(rd('js/dialogue.js')) && fs.existsSync(path.join(ROOT, 'img/hud/robot-suds.png')), 'his picture'); ok(!/\\\\u20/.test(rd('js/circuit.js')), 'no code in the robots\' words');
    });
    check('GRAVEL\'s body (view3d/robot.js view3dGravel; the owner, 2026-12-26: "a body of his own", "B, the Rock Cage"): made with three.js itself; it stands on the floor, its three lights go dark as his followers pop out, his legs step only while he walks, the groups that move are named for the view to keep apart; his picture is his own', () => {
        const c = vm.createContext({ console, Math, Float32Array, Uint16Array, Uint32Array }); c.window = c.self = c.globalThis = c; vm.runInContext(rd('vendor/three.min.js'), c); vm.runInContext('var T = THREE, PI = Math.PI;', c);
        vm.runInContext('function cbox(w, h, d, b, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }', c); vm.runInContext(rd('view3d/robot.js'), c);
        const r = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const G = view3dGravel(T, '#e89a2c'), o = {}, B = new T.Box3().setFromObject(G.holder), legs = G.moving.slice(1, 3), sw = () => legs.map(l => Math.abs(l.rotation.x) > 0.05).join(), dark = () => G.cores.map(c => c.material.isMeshBasicMaterial ? 1 : 0).join('');
            o.y = [B.min.y > -0.03 && B.min.y < 0.03, B.max.y > 0.8 && B.max.y < 1.4].join(); G.setFull(3); o.three = dark(); G.setFull(1); o.one = dark(); G.setFull(0); o.none = dark(); for (let i = 0; i < 60; i++) G.tick(i, 0); o.still = sw(); for (let i = 0; i < 60; i++) G.tick(60 + i, i * 0.05); o.walks = sw(); for (let i = 0; i < 90; i++) G.tick(120 + i, 2.95); o.stops = sw(); o.moving = G.moving.length; return o; })())`, c));
        same(r.y, 'true,true', 'on the floor, as tall as the others'); same([r.three, r.one, r.none].join(), '111,100,000', 'its lights'); same([r.still, r.walks, r.stops].join(' | '), 'false,false | true,true | false,false', 'stands, walks, stands'); same(r.moving, 7, 'a body, two legs, two arms, two grinders');
        ok(/gravel \? view3dGravel/.test(rd('view3d/gameview.js')), 'the view makes it for him'); ok(/id === "gravel"\) return _dlgGravelPic/.test(rd('js/dialogue.js')) && fs.existsSync(path.join(ROOT, 'img/hud/robot-gravel.png')), 'his picture');
    });
    check('GRAVEL, the ROCK robot (the owner, 2026-12-26: "Create the rock type carrier in the underground he gives you rock and unlocks it for you"; "Gravel", "a ROCK egg"): in the East Rubble; GRINDSTONE, CAPSTONE and AMBERLASH at 7; before him no ROCK in packs or the shop and its ward not ready; his first defeat an egg, once a save, with its ROCK card, and ROCK found from then on, kept in the save', () => {
        const r = HEX.J(`(function(){ const o = {}, q = circuitRobots().find(x => x.id === 'gravel'); if (!q) return { none: true }; o.room = partyRoomCells('sd_east_rubble').some(c => Math.hypot(c[0] - q.x, c[1] - q.y) < 0.8); o.forms = q.def.forms.join() + ':' + q.def.level; o.col = q.col;
            const found = () => [energyPackPool().indexOf('rock') >= 0, shopSinglesKeys().indexOf('energy:rock') >= 0, equipWardReady(equipCard('ward_rock'))].join(); elementsHad = new Set(); o.f0 = found(); const n0 = followers.length, e0 = energyCount('rock');
            const e = circuitEggPrize(q); o.egg = [!!e && !e.evolved, followers.length - n0, energyCount('rock') - e0 + (e && e.element === 'rock' ? 1 : 0)].join(); o.again = circuitEggPrize(q); o.f1 = found(); o.had = [...elementsHad].join(); o.save = facilitySaveCollect().had.join(); o.ward = circuitWardPrize(q);
            q.wins = 1; const w = circuitWon(q, null); o.win = w.energy; _ci.rec.stages.gravel = 1; q.wins = 0; followers = followers.filter(f => f !== e); actors = actors.filter(f => f !== e); elementsHad = new Set(); dialogueClear(); return o; })()`);
        ok(!r.none, 'Gravel is on the floor'); same(r.room, true, 'in the East Rubble'); same(r.forms, 'grindstone,capstone,amberlash:7', 'his three'); same(r.f0, 'false,false,false', 'before him'); same(r.egg, 'true,1,1', 'an egg, one, with its ROCK card (yours, or in its slot under the older rule)'); same(r.again, null, 'once a save');
        same(r.f1, 'true,true,true', 'after him: packs, the shop, ROCKFALL NET'); same(r.had + ':' + r.save, 'rock:rock', 'kept'); same(r.ward, 'ward_rock', 'its ward'); same(r.win, 'rock', 'a win\'s ROCK energy card');
    });
    check('SIR SALVAGE\'s body (view3d/salvagebot.js view3dSalvage; the owner, 2026-12-28: draft C, THE WANDERING COLLECTOR): made with three.js itself; it stands on the floor a head taller than the others, his three lights go dark as his followers pop out, his legs step only while he walks, his lantern swings, the groups that move are named for the view to keep apart; his picture is his own', () => {
        const c = vm.createContext({ console, Math, Float32Array, Uint16Array, Uint32Array }); c.window = c.self = c.globalThis = c; vm.runInContext(rd('vendor/three.min.js'), c); vm.runInContext('var T = THREE, PI = Math.PI;', c);
        vm.runInContext('function cbox(w, h, d, b, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }', c); vm.runInContext(rd('view3d/robot.js'), c); vm.runInContext(rd('view3d/clinicbots.js'), c); vm.runInContext(rd('view3d/salvagebot.js'), c);
        const r = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const G = view3dSalvage(T, '#9fc4ff'), o = {}, B = new T.Box3().setFromObject(G.holder), legs = G.moving.slice(4), sw = () => legs.map(l => Math.abs(l.rotation.x) > 0.05).join(), dark = () => G.cores.map(c => c.material.isMeshBasicMaterial ? 1 : 0).join('');
            o.y = [B.min.y > -0.03 && B.min.y < 0.03, B.max.y > 1 && B.max.y < 1.9].join() + ' ' + B.max.y.toFixed(2); G.setFull(3); o.three = dark(); G.setFull(1); o.one = dark(); G.setFull(0); o.none = dark(); for (let i = 0; i < 60; i++) G.tick(i, 0); o.still = sw(); const ln = G.moving[2], a0 = [ln.rotation.x, ln.rotation.z].join(); for (let i = 0; i < 60; i++) G.tick(60 + i, i * 0.05); o.walks = legs.some(l => Math.abs(l.rotation.x) > 0.05); o.swing = [ln.rotation.x, ln.rotation.z].join() !== a0; for (let i = 0; i < 90; i++) G.tick(120 + i, 2.95); o.stops = sw(); o.moving = G.moving.length; let t = 0; G.holder.traverse(m => { if (m.isMesh) t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); o.tris = t; return o; })())`, c));
        ok(/^true,true /.test(r.y), 'on the floor, and his height: ' + r.y); same([r.three, r.one, r.none].join(), '111,100,000', 'its lights'); same([r.still, r.walks, r.stops].join(' | '), 'false,false | true | false,false', 'stands, walks, stands'); same(r.swing, true, 'his lantern swings'); same(r.moving, 6, 'a body, a head, a lantern, an arm, two legs'); ok(r.tris < 45000, 'his triangles, no more than SUDS\'s: ' + r.tris);
        ok(/salvage \? view3dSalvage/.test(rd('view3d/gameview.js')), 'the view makes it for him'); ok(/id === "salvage"\) return _dlgBodyPic\("img\/hud\/robot-salvage\.png"\)/.test(rd('js/dialogue.js')) && fs.existsSync(path.join(ROOT, 'img/hud/robot-salvage.png')), 'his picture');
    });
    check('SIR SALVAGE, the METAL robot (the owner, 2026-12-28: "SIR SALVAGE: METAL egg, first win", "METAL cards: after you beat him"): on the west side of The Underground\'s square, the room next to Brak\'s; DEADWEIGHT, SILVERHOOD and ACCELERATOR BUG at 7; before him no METAL in packs or the shop, no METAL tactic card, its ward not ready; his first defeat an egg, once a save, with its METAL card, and METAL found from then on, kept in the save; the other elements\' tactic cards as they were', () => {
        const r = HEX.J(`(function(){ const o = {}, q = circuitRobots().find(x => x.id === 'salvage'), b = circuitRobots().find(x => x.id === 'brak'); if (!q) return { none: true }; o.room = partyRoomCells('sd_sw_plaza').some(c => Math.hypot(c[0] - q.x, c[1] - q.y) < 0.8); o.near = Math.hypot(q.x - b.x, q.y - b.y); o.forms = q.def.forms.join() + ':' + q.def.level; o.col = q.col;
            const T = Object.keys(CARD_CHANCE).filter(id => tacticElement(id) === 'metal'), found = () => [energyPackPool().indexOf('metal') >= 0, shopSinglesKeys().indexOf('energy:metal') >= 0, equipWardReady(equipCard('ward_metal')), T.length + ' ' + T.filter(tacticFound).length + ' ' + T.filter(id => shopSinglesKeys().indexOf(deckKeyTactic(id)) >= 0).length + ' ' + T.filter(id => equipPackTactics().some(k => JSON.stringify(k).indexOf('"' + id + '"') >= 0 || JSON.stringify(k).indexOf(id) >= 0)).length].join(); elementsHad = new Set(); o.f0 = found(); o.others = ['cave_in', 'landslide', 'splash'].every(tacticFound); const n0 = followers.length, e0 = energyCount('metal');
            const e = circuitEggPrize(q); o.egg = [!!e && !e.evolved, followers.length - n0, energyCount('metal') - e0 + (e && e.element === 'metal' ? 1 : 0)].join(); o.again = circuitEggPrize(q); o.f1 = found(); o.had = [...elementsHad].join(); o.save = facilitySaveCollect().had.join(); o.ward = circuitWardPrize(q);
            q.wins = 1; const w = circuitWon(q, null); o.win = w.energy; _ci.rec.stages.salvage = 1; q.wins = 0; followers = followers.filter(f => f !== e); actors = actors.filter(f => f !== e); elementsHad = new Set(); dialogueClear(); return o; })()`);
        ok(!r.none, 'Sir Salvage is on the floor'); same(r.room, true, 'in the square'); ok(r.near < 16 && r.near >= 2, 'near Brak, clear of him (they stroll, each in its own room: 6 tiles apart at the start, their spots 3 apart or more, less a hexagon\'s rounding): ' + r.near); same(r.forms, 'deadweight,silverhood,acceleratorbug:7', 'his three'); same(r.f0, 'false,false,false,11 0 0 0', 'before him'); same(r.others, true, 'the others\' cards'); same(r.egg, 'true,1,1', 'an egg, one, with its METAL card'); same(r.again, null, 'once a save');
        same(r.f1, 'true,true,true,11 11 11 11', 'after him: packs, the shop, CHAINMAIL LINER, his nine cards'); same(r.had + ':' + r.save, 'metal:metal', 'kept'); same(r.ward, 'ward_metal', 'its ward'); same(r.win, 'metal', 'a win\'s METAL energy card');
    });
    check('OUT OF OFFICE\'s body (view3d/hulabot.js view3dHula; the owner, 2026-12-28: a hologram of a hula dancer on a floating disc with a lei round it; draft C, made of petals): made with three.js itself; the disc hangs over the floor; her lights go dark as her followers pop out; she dances (her hands change, her hips sway), glides with her arms low while she drifts, and beaten she breaks up, is gone, comes back and bows; light enough for an iPad; her picture is her own', () => {
        const c = vm.createContext({ console, Math, Float32Array, Uint16Array, Uint32Array, Int16Array, Uint8Array, atob }); c.window = c.self = c.globalThis = c; vm.runInContext(rd('vendor/three.min.js'), c); vm.runInContext('var T = THREE;', c); vm.runInContext(rd('view3d/hulamesh.js') + '\n' + rd('view3d/hulabot.js') + '\nthis.view3dHula = view3dHula;', c);
        const r = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const G = view3dHula(T), o = {}, B = new T.Box3().setFromObject(G.holder), L = G.light, M = L.uB.value, dark = () => G.cores.map(c => c.material.opacity > 0.5 ? 1 : 0).join(''), hand = () => new T.Vector3(-0.38, 0.72, 0.05).applyMatrix4(M[5]).toArray(), hip = () => M[0].elements[12];
            o.low = G.moving[0].position.y; o.top = B.max.y; G.setFull(3); o.three = dark(); G.setFull(1); o.one = dark(); G.setFull(0); o.none = dark(); let f = 0; const hs = [], ps = []; for (; f < 700; f++) { G.tick(f, 0, {}); hs.push(hand()); ps.push(hip()); }
            const span = i => Math.max(...hs.map(h => h[i])) - Math.min(...hs.map(h => h[i])); o.hands = span(1) > 0.2; o.hips = Math.max(...ps) > 0.01 && Math.min(...ps) < -0.01; let w = 0; for (let i = 0; i < 90; i++) G.tick(f++, w += 0.022, {}); o.glide = hand()[1]; const head = () => new T.Vector3(0, 0.95, 0).applyMatrix4(M[2]); for (let i = 0; i < 200; i++) G.tick(f++, w, {}); const z0 = head().z;
            const q = { bowAt: f }, at = {}; for (let t = 0; t < 420; t++) { G.tick(f++, w, q); if (t === 30) at.broken = L.uG.value > 0.3; if (t === 70) at.gone = L.uA.value === 0; if (t === 190) { at.back = L.uA.value === 1; at.bow = head().z - z0; } if (t === 400) at.up = Math.abs(head().z - z0); } o.at = at; const lay = G.holder; let t = 0, n = 0, ink = 0; lay.traverse(m => { if (m.isMesh) { n++; t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; } }); o.tris = t; o.fin = M.every(m => m.elements.every(Number.isFinite)); return o; })())`, c));
        ok(r.low > 0.1 && r.low < 0.25, 'her disc over the floor: ' + r.low); ok(r.top > 1 && r.top < 1.8, 'her height: ' + r.top); same([r.three, r.one, r.none].join(), '111,100,000', 'her lights'); same([r.hands, r.hips].join(), 'true,true', 'she dances'); ok(r.glide < 0.68, 'her arms low as she drifts: ' + r.glide);
        same([r.at.broken, r.at.gone, r.at.back].join(), 'true,true,true', 'the picture breaks up, is gone, comes back'); ok(r.at.bow > 0.1 && r.at.up < 0.03, 'she bows and stands: ' + r.at.bow + ' ' + r.at.up); same(r.fin, true, 'every number a number'); ok(r.tris < 75000, 'her triangles, the lei and petals with her: ' + r.tris);
        ok(/hula \? view3dHula/.test(rd('view3d/gameview.js')), 'the view makes it for her'); ok(/id === "outofoffice"\) return _dlgBodyPic\("img\/hud\/robot-outofoffice\.png"\)/.test(rd('js/dialogue.js')) && fs.existsSync(path.join(ROOT, 'img/hud/robot-outofoffice.png')), 'her picture');
    });
    check('OUT OF OFFICE, the BLOOM robot (the owner, 2026-12-28 and 29: "Just hanging out" in the Casino; "OUT OF OFFICE: level 7"; "OUT OF OFFICE: shards instead"): SUNDEW, THORNWHIP and STONEPETAL; her first defeat a BLOOM egg, once; where you have BLOOM already, shards in its place, once, and she says so; a win a BLOOM energy card; she dances in one spot, then drifts to another in the room; every line hers', () => {
        const r = HEX.J(`(function(){ const o = {}, q = circuitRobots().find(x => x.id === 'outofoffice'); if (!q) return { none: true }; const cells = partyRoomCells('sd_nw_gallery'), inRoom = () => cells.some(c => Math.hypot(c[0] - q.x, c[1] - q.y) < 0.8); o.room = inRoom(); o.forms = q.def.forms.join() + ':' + q.def.level; o.colour = q.col; const F0 = followers.slice(), A0 = actors.slice(), h0 = elementsHad, b0 = _ci.rec.beaten, s0 = shardCount;
            elementsHad = new Set(); _ci.rec.beaten = {}; o.mine = circuitRoster().some(a => a.element === 'blossom'); q.wins = 1; const say = () => { dialogueClear(); _ciTalk(q, 'lose'); return dialogueLines().map(l => l.text).join('|'); }; o.said = say(); const e = circuitEggPrize(q); o.egg = [!!e && e.element, followers.length - F0.length, shardCount - s0].join(); _ci.rec.beaten.outofoffice = 1; o.again = [circuitEggPrize(q), shardCount - s0].join();
            _ci.rec.beaten = {}; elementsHad = new Set(); o.said2 = say(); const e2 = circuitEggPrize(q); o.paid = [e2, shardCount - s0].join(); _ci.rec.beaten.outofoffice = 1; o.paid2 = [circuitEggPrize(q), shardCount - s0].join();   /* (the egg just given is a follower of BLOOM's) */
            const w = circuitWon(q, null); o.win = w.energy; _ci.rec.stages.outofoffice = 1; followers = F0; actors = A0; elementsHad = h0; _ci.rec.beaten = b0; shardCount = s0; q.wins = 0; dialogueClear();
            const p0 = [player.x, player.y], x0 = q.x, y0 = q.y; player.x = q.x + 30; o.wait = q.def.wait.join(); const f0 = frame; q.rest = frame; let moved = 0, stay = 0, out = 0; for (let i = 0; i < 1500; i++) { frame++; const x = q.x, y = q.y; _ciStroll(q); _ciGlide(q); if (Math.hypot(q.x - x, q.y - y) > 1e-6) moved++; else stay++; if (!inRoom()) out++; } o.drift = [moved > 60, stay > 600, out].join(); frame = f0; player.x = p0[0]; player.y = p0[1]; q.walk = null; q.x = q.homeX = x0; q.y = q.homeY = y0;
            const L = CIRCUIT.lines.outofoffice; o.lines = ['hello', 'helloAgain', 'challenge', 'lose', 'loseShards', 'loseAgain', 'win', 'energy'].filter(k => !L[k]).join(); return o; })()`);
        ok(!r.none, 'she is on the floor'); same(r.room, true, 'in the Casino'); same(r.forms, 'sundew,shrub,coralcrab:7', 'her three'); same(r.mine, false, 'no BLOOM yet'); ok(/Take this egg/.test(r.said), r.said); same(r.egg, 'blossom,1,0', 'an egg, no shards'); same(r.again, ',0', 'once');
        ok(/shards instead/.test(r.said2), r.said2); same(r.paid, ',60', 'shards, no egg'); same(r.paid2, ',60', 'once'); same(r.win, 'blossom', 'her energy card'); same(r.drift, 'true,true,0', 'she drifts, then dances, never out of the room'); same(r.lines, '', 'no line missing');
    });
    check('SIR SALVAGE\'s words: a knight\'s, hello, a challenge and a gracious loss; once you have beaten him twice (his stage 3) he says his guard is up; every other robot\'s words the same at every stage', () => {
        const r = HEX.J(`(function(){ const o = {}, q = circuitRobots().find(x => x.id === 'salvage'), b = circuitRobots().find(x => x.id === 'brak'), at = s => { _ci.rec.stages.salvage = s; return circuitPlayLate(q); }; o.late = [1, 2, 3, 4].map(at).join(); _ci.rec.stages.brak = 4; o.brak = circuitPlayLate(b); _ci.rec.stages.brak = 1;
            const L = CIRCUIT.lines.salvage; o.all = ['hello', 'helloAgain', 'challenge', 'lose', 'loseAgain', 'win', 'energy'].every(k => !!L[k]); const said = s => { at(s); q.losses = 0; q.wins = 0; dialogueClear(); _ciTalk(q, 'challenge'); const t = (dialogueLines().slice(-1)[0] || {}).text; dialogueClear(); return t; }; o.c1 = said(1); o.c3 = said(3); at(1); return o; })()`);
        same(r.late, 'false,false,true,true', 'his play changes after two wins'); same(r.brak, false, 'Brak\'s never'); same(r.all, true, 'every line'); ok(/loose bits/.test(r.c1), r.c1); ok(/break upon my armour/.test(r.c3), r.c3);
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
            let most = 0, dark = circuitLineup(R).forms.length; for (let i = 0; i < 80 && circuitActive(); i++) { frame++; circuitTick(); most = Math.max(most, R.forms.length); dark = Math.min(dark, R.full); }
            return { far, near, most, dark, active: !!circuitActive(), left: actors.filter(a => a.isRival).length, full: R.full === circuitLineup(R).forms.length, beaten: R.beaten, shards: shardCount === shards, battle: cardBattleActive() }; })()`);
        same(JSON.stringify([r.far, r.near]), '[false,true]', 'too far, then near'); same(JSON.stringify([r.most, r.dark]), '[2,0]', 'its forms out (two, the owner, 2027-01-02), its capsules dark');
        same(JSON.stringify([r.active, r.left, r.full, r.beaten, r.shards, r.battle]), '[false,0,true,false,true,false]', 'after: the challenge, forms left in the world, its capsules, beaten, the shards, a battle');
    });
    check('js/circuit.js keeps nothing in storage and rolls no dice of its own (what is saved, a win\'s egg waiting, goes through js/facilitysave.js)', () => {
        const src = rd('js/circuit.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
        ok(!/localStorage|sessionStorage|Math\.random/.test(src), 'js/circuit.js touches storage or rolls its own dice');
    });

    // A WIN'S EGG (the owner, 2026-12-13: "It looks good, the carriers need to reward followers"; asked: "Followers, under 3", "All Carriers", "Your squad's average"). Each case its own game, on the
    // hexagon floor past the tutorial (&tutorial=skip: three followers to start), the battle a real one in the sandbox (CARD_BATTLE.force3d), won by felling the robot's forms.
    // SUPERSEDED 2026-12-18 (the owner: "So, no, I don't think the carriers should give followers or eggs."; "No Carrier, tutorial kept"): no Carrier gives an egg after the tutorial. The checks of the
    // egg box (one follower, two, the class chosen, the Ice Carrier's, walking away, its save) went with it; the tutorial's own two eggs are tests/circuittutorial.js's, Brak's GROUND egg tests/groundmoves.js's.
    group('NO CARRIER GIVES AN EGG AFTER THE TUTORIAL (the owner, 2026-12-18; the rule of 2026-12-13, "Followers, under 3", superseded)');
    const SAVE = 'conduit_fp_save';
    const EGG = `globalThis.__tick = function (n, npc) { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); if (npc) actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); } };
        globalThis.__at = function (s) { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        globalThis.__keep = function (levels) { const mine = followers.filter(f => f && !f.dead); mine.forEach((f, i) => { if (i < levels.length) { f.level = levels[i]; if (typeof _applyFollowerLevel === 'function') _applyFollowerLevel(f, true); f.health = f.maxHealth; } else { f.dead = true; f.deathProcessed = true; } }); followers = followers.filter(f => !f.dead); actors = actors.filter(a => !(a.isFollower && a.dead)); respawnQueue.length = 0; };
        globalThis.__box = function () { return [_dlgCur].concat(_dlgQueue).find(l => l && /^circuit:egg/.test(l.key || '')) || null; };
        globalThis.__won = function (id) { CARD_BATTLE.force3d = true; dialogueClear(); const r = circuitRobots().find(q => q.id === id); __at(_ctStand(r.x + 1.5, r.y)); circuitChallenge(id); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) __tick(1);
            const battle = cardBattleActive(); r.forms.forEach(f => { f.health = 0; f.dead = true; }); __tick(5); cardBattleEnd(); __tick(5); __at(_ctStand(r.x + 1.5, r.y)); __tick(3); return { battle, beaten: r.beaten, wins: r.wins }; };
        globalThis.__egg = function (id) { const r = circuitRobots().find(q => q.id === id), B = __box(); return { pending: circuitEggPending(), box: !!B, who: B && B.name, ch: B ? B.choices.map(c => c.label + '|' + c.sub).join() : null, hold: B ? !!B.hold : null, held: _ciHeld(r), obj: objectiveCurrent() ? objectiveCurrent().key : null, saved: facilitySaveCollect().cegg || null, stored: (JSON.parse(localStorage.getItem('${SAVE}') || '{}').cegg || null) }; };`;
    const E1 = await boot('?hexfloor&tutorial=skip&engine=3d&battles=cards&instinct'); E1.run(EGG);
    const w1 = E1.J(`(function(){ __keep([5]); const pr = (circuitPrompt(circuitRobots()[0]), _ci.el ? String(_ci.el.innerHTML || _ci.el.textContent || '') : ''); circuitPrompt(null); const n0 = followers.length, w = __won('carrier_fire'), e1 = __egg('carrier_fire'), w2 = __won('carrier_ice'), e2 = __egg('carrier_ice');
        return { fire: [w.battle, w.beaten, e1.pending, e1.box, e1.held, e1.saved], ice: [w2.battle, w2.beaten, e2.pending, e2.box, e2.held, e2.saved], prompt: /EGG/.test(pr), n: [n0, followers.length], due: circuitEggDue(circuitRobots()[0], null), key: 'cegg' in facilitySaveCollect(),
            old: [circuitEggApply({ robot: 'carrier_fire' }), circuitEggPending(), circuitEggApply('junk'), circuitEggObjective()] }; })()`);
    check('with one follower, Toasty beaten and then the Ice Carrier: no egg waits, no box, neither is held, nothing of it in the save, the CHALLENGE? card names no egg, and you still have one follower', () => {
        same(JSON.stringify(w1.fire), '[true,true,null,false,false,null]', 'Toasty'); same(JSON.stringify(w1.ice), '[true,true,null,false,false,null]', 'the Ice Carrier');
        same(JSON.stringify([w1.prompt, w1.n, w1.due]), '[false,[1,1],false]', 'its card, your followers, the rule');
    });
    check('a game saved before, with a Carrier\'s egg waiting (cegg): it waits no more, no quest box; the save keeps the field, empty', () => {
        same(JSON.stringify(w1.old), '[false,null,false,null]', 'the old save\'s egg'); same(w1.key, true, 'the field');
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
    check('THE ATTACK POSE IS NOT HELD (the owner, 2026-12-28; js/cardbattle.js cardBattleRest): your follower and a robot\'s, once each has hit, are at rest again some 28 frames later (the attack and its easing back), their turns over, and stay so till they act again', () => {
        const r = OFF.J(`(function(){ CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const o = {}; const rnd = Math.random; let s0 = 7; Math.random = () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296; };
            try { cardBattleReset(); actors = actors.filter(a => !a.isRival && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
                const cs = partyRoomCells(partyCrystalRoom()), c = cs[Math.floor(cs.length / 2)]; player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
                spawnFollowerAtCrystal('core', 'brawler'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.5; f.y = player.y + 0.5; f.health = f.maxHealth = 1e6; partyTick();
                const e = circuitRival('maw', 10, [f.x + 1, f.y]); e.health = e.maxHealth = 1e6; cardBattleChoose(e); for (let i = 0; i < 300; i++) _simStep(false);
                const W = [[f, 'yours'], [e, 'robot']].map(([a, k]) => ({ a, k, hits: 0, stuck: 0, cur: 0, last: null, run: 0, long: 0 }));
                for (let k = 0; k < 3 && cardBattleActive(); k++) { try { cardBattlePlay(f, 'basic', null, e); } catch (x) {} try { cardBattleEndTurn(); } catch (x) {}
                    for (let i = 0; i < 700; i++) { _simStep(false); for (const w of W) { const on = w.a.state === 'attack', q = on ? w.a.attackAnim : null; if (on && w.last === null) { w.hits++; w.run = 0; } if (on) { w.run++; w.long = Math.max(w.long, w.run); } w.cur = on && q === w.last ? w.cur + 1 : 0; w.stuck = Math.max(w.stuck, w.cur); w.last = q; } } }
                for (const w of W) o[w.k] = { hits: w.hits, stuck: w.stuck, long: w.long, end: w.a.state };
            } finally { Math.random = rnd; cardBattleReset(); actors = actors.filter(a => !a.isRival); }
            return o; })()`);
        for (const k of ['yours', 'robot']) { ok(r[k].hits > 0, k + ' never hit: nothing was checked'); ok(r[k].stuck <= 1 && r[k].long <= 32, k + ' held in its attack: ' + JSON.stringify(r[k])); same(r[k].end, 'idle', k + ' at the end'); }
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
        same(R.robots, 'carrier_fire,carrier_ice,brak,suds,gravel,salvage,snare,outofoffice,carrier_core,carrier_toxic,carrier_electric,carrier_flux,tourney_toasty,tourney_blaze,promo', 'the robots');
    });
    check('the fire Carrier challenged: its QUILLSTONE pops out, a card battle with it (red, the robot\'s, in none of your lists, its capsules dark), the 3D view draws it; the robot steps back behind it, facing the fight (the owner: "move the robot back behind the fire brawler"), no health', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.chose, true, 'the challenge'); ok(R.waited < 1500, 'the battle and the robot\'s step back never came');
        same(R.battle, 'true,2,true,red,true,quillstone,true,0', 'the battle: on, its foes, the form in it, its side, the robot\'s, its form, not yours, the capsules');
        same(R.behind, 'true,true,true', 'along the fight\'s line: the robot past its form, its form past you, a hex or more behind'); same(R.away, true, 'the robot never left its spot'); same(R.drawn, true, 'the 3D view does not draw the form');
        same(R.hp, false, 'the robot has health');
    });
    check('R3: in the enemies\' turn the QUILLSTONE takes its turn (it does not wait) and strikes your squad with its own hit (walking up first if it is far: move now, attack later): every blow of it lands on one of your followers, never on you or its own side; then it is your turn again', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        ok(/^(embercowl,)?quillstone(,embercowl)?\|$/.test(R.t1), R.t1 + ': whose turn, and any turn lost'); ok(R.hits1.length > 0, 'it struck nothing in ' + R.rounds1 + ' turns');
        ok(R.hits1.every(h => /^(quillstone|embercowl):green:true:false:/.test(h)), 'a blow off your squad: ' + R.hits1.join(' ')); ok(R.hits1.some(h => /:true$/.test(h)) && R.hurt1, 'no blow hurt: ' + R.hits1.join(' ')); same(R.you1, 'you', 'the turn after');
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
