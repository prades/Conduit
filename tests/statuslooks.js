// THE STATUS LOOKS AND THE COMBOS (docs/EFFECTS.md §3b; the owner, 2026-12-06: "should create different animations for the different status effects on the creatures to make combos more
// readable"; of the drafts, design/battle/status-looks-draft.html: "Looks on the body, Combo flash + word", the word "Names + multiplier", and "Followers too").
//   THE GAME'S SIDE (in the game's own scripts, no browser): which statuses a unit shows (js/combat.js statusLookMask); a combo's word and flash when a hit that gets a status's bonus lands,
//     with the bonus as the rules have it, and none when the hit is stopped, none twice in a flurry, none where the 3D view does not draw the room (the 2D game as it was)
//   THE 3D VIEW (a real browser): each status drawn on its body, a creature's and a follower's (view3d/statuses.js); its tint on that body alone (an ant's kind shares its materials), put
//     back when the status ends; a combo's flash
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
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
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser (software WebGL), as tests/view3ddry.js runs it; its result is a hidden block (run once more if it leaves none: a busy machine's clock)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sl-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + FOE + '</script><script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=60000', '--dump-dom', require('./domstub.js').testPage('file://' + file + '?' + query)], { encoding: 'utf8', timeout: 240000, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e && e.stdout) || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__sl"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; facilityBlackoutSet(false);
        globalThis.__clear = u => { for (const k of ['burning', 'poisoned', 'toxicWeakened', 'soaked', 'stunned', 'slowed', 'asleep', 'glitched', 'defenseShredded', 'blinded', 'bleeding', 'frozen', 'disoriented']) u[k] = 0; u.slowFactor = 1; u.poisonUntil = 0; return u; };
        globalThis.__ant = () => { const e = __foe(crystal.x, crystal.y, { exact: true }); e.x = 34; e.y = 50; e.moveSpeed = 0; e.health = e.maxHealth = 1e6; e.spawnProtection = 0; e.invulnerable = 0; e.shielded = false; return __clear(e); };
        globalThis.__src = () => { spawnFollowerAtCrystal('electric'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.x = 33; f.y = 50; return f; };
        globalThis.__words = id => floatingTexts.filter(t => t._combo === id).map(t => t.text + ' / ' + t.sub);
        globalThis.__reset = () => { floatingTexts.length = 0; statusComboFlashes.length = 0; };`);

    group('THE GAME\'S SIDE: WHICH STATUSES A UNIT SHOWS');
    check('a bit for each of the ten looks, in js/combat.js STATUS_LOOKS\'s order: BURNING, POISONED, SOAKED, STUNNED, SLOWED, ASLEEP, GLITCHED, SHREDDED, BLINDED, BLEEDING', () => {
        same(J('STATUS_LOOKS').join(), 'burning,poisoned,soaked,stunned,slowed,asleep,glitched,shredded,blinded,bleeding', 'the looks');
        const r = J(`(function(){ const a = __ant(), o = { none: statusLookMask(a) }, set = { burning: 'burning', poisoned: 'poisoned', weak: 'toxicWeakened', soaked: 'soaked', stunned: 'stunned', asleep: 'asleep', glitched: 'glitched', shredded: 'defenseShredded', blinded: 'blinded', bleeding: 'bleeding' };
            for (const k in set) { __clear(a); a[set[k]] = 30; o[k] = statusLookMask(a); }
            __clear(a); a.slowed = 30; a.slowFactor = 0.6; o.slowed = statusLookMask(a); a.slowFactor = 1; o.slowedNoSlow = statusLookMask(a);
            __clear(a); a.frozen = true; a.disoriented = 30; o.frozenDis = statusLookMask(a);
            __clear(a); a.burning = 30; a.soaked = 30; o.two = statusLookMask(a); a.dead = true; o.dead = statusLookMask(a); a.dead = false;
            __clear(player); player.poisonUntil = frame + 60; o.cube = statusLookMask(player); __clear(player); o.cubeOff = statusLookMask(player); o.nobody = statusLookMask(null); return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ none: 0, burning: 1, poisoned: 2, weak: 2, soaked: 4, stunned: 8, asleep: 32, glitched: 64, shredded: 128, blinded: 256, bleeding: 512, slowed: 16, slowedNoSlow: 0, frozenDis: 0, two: 5, dead: 0, cube: 2, cubeOff: 0, nobody: 0 }), 'the bits');
    });
    check('the 3D view reads it through its bridge (view3d/gamemap.js statusMask) and draws it on every body it draws, in a battle or out of one (view3d/gameview.js, after the faints)', () => {
        ok(/statusMask\(u\) \{ return typeof statusLookMask === "function" \? statusLookMask\(u\) : 0; \}/.test(rd('view3d/gamemap.js')), 'the bridge');
        const g = rd('view3d/gameview.js'), d = g.slice(g.indexOf('  function draw(floorMarks) {'));
        ok(/stats\.statuses = LOOKS\.step\(shown, looksMask, looksBody, f0, cam, GM\.comboFlashes\);/.test(d), 'not stepped over the bodies drawn');
        ok(d.indexOf('faintStep(f0);') < d.indexOf('LOOKS.step(') && d.indexOf('LOOKS.step(') < d.indexOf('if (noPic) {'), 'not after the faints and before a frame with no picture leaves');
        ok(!/battling\(\) \? GM\.statusMask|battling\(\)[^;]*LOOKS/.test(d), 'only in a battle'); ok(/function give\(b\) \{ LOOKS\.release\(b\);/.test(g), 'a body going back to the pool keeps its tint');
        ok(/'view3d\/statuses\.js', 'view3d\/fields\.js',[^\]]*'view3d\/gameview\.js'/.test(rd('tools/view3d.js')), 'not in the view\'s bundle');   // (the evolve room's file between the fields' and the view's since 2026-12-20)
    });

    group('THE GAME\'S SIDE: A COMBO LANDS');
    run('VIEW3D.showing = true;');
    check('CONDUCTS, CHILLS and SEEPS: an electric, ice or poison hit on a soaked creature says its name and SOAKED\'s bonus as the rule has it (×1.25), with which status met what; a flash on it', () => {
        const r = J(`(function(){ const o = {}; for (const [el, id] of [['electric', 'conducts'], ['ice', 'chills'], ['toxic', 'seeps']]) { __reset(); const a = __ant(), f = __src(); a.soaked = 300; const h = a.health;
            applyDamage(a, 10, f, el); o[id] = { words: __words(id), flash: statusComboFlashes.filter(q => q.u === a && q.id === id).length, hurt: h - a.health, extra: SOAKED.extra }; } return o; })()`);
        same(r.conducts.words.join(), 'CONDUCTS ×1.25 / SOAKED + ELECTRIC', 'CONDUCTS'); same(r.chills.words.join(), 'CHILLS ×1.25 / SOAKED + ICE', 'CHILLS'); same(r.seeps.words.join(), 'SEEPS ×1.25 / SOAKED + POISON', 'SEEPS');
        for (const k of ['conducts', 'chills', 'seeps']) { same(r[k].flash, 1, k + ': its flash'); ok(r[k].hurt > 0, k + ': the hit did not land'); }
        same(r.conducts.extra, 1.25, 'SOAKED\'s bonus (the word reads it from js/combat.js SOAKED.extra)');
    });
    check('a typed hit takes the same road (js/damage.js dmgApply): an electric follower\'s shot on the soaked CONDUCTS; a Crushing BASH on the burning SEARS (BURNING\'s physical part, ×1.25)', () => {
        const r = J(`(function(){ __reset(); const a = __ant(), f = __src(); a.soaked = 300; applyDamage(a, 10, f, 'electric', false, false, DMG_HIT_SHOT); const c = __words('conducts');
            __reset(); const b = __ant(); b.burning = 300; b.burnDamage = 0; applyDamage(b, 10, f, null, false, false, DMG_HIT_BASH); const s = __words('sears'); __reset(); const n = __ant(); applyDamage(n, 10, f, null, false, false, DMG_HIT_BASH); return { c, s, none: floatingTexts.filter(t => t._combo).length }; })()`);
        same(r.c.join(), 'CONDUCTS ×1.25 / SOAKED + ELECTRIC', 'the shot'); same(r.s.join(), 'SEARS ×1.25 / BURNING + A BLOW', 'the blow'); same(r.none, 0, 'a combo said on a creature with no status');
    });
    check('a hit that is stopped says nothing (an invulnerable creature, a fixed amount, a reflected hit); nor one with no bonus (a fire hit on the soaked); a flurry says it once in 20 frames', () => {
        const r = J(`(function(){ const o = {}; const f = __src();
            __reset(); let a = __ant(); a.soaked = 300; a.invulnerable = 60; applyDamage(a, 10, f, 'electric'); o.stopped = floatingTexts.filter(t => t._combo).length + statusComboFlashes.length; a.invulnerable = 0;
            applyDamage(a, 10, f, 'electric', false, true); o.fixed = floatingTexts.filter(t => t._combo).length; applyDamage(a, 10, f, 'electric', true); o.reflected = floatingTexts.filter(t => t._combo).length;
            applyDamage(a, 10, f, 'fire'); o.fire = floatingTexts.filter(t => t._combo).length;
            applyDamage(a, 10, f, 'electric'); applyDamage(a, 10, f, 'electric'); o.flurry = __words('conducts').length; frame += STATUS_COMBO.every; applyDamage(a, 10, f, 'electric'); o.later = __words('conducts').length;
            o.pend = a._comboPend || 0; return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ stopped: 0, fixed: 0, reflected: 0, fire: 0, flurry: 1, later: 2, pend: 0 }), 'what was said');
    });
    check('SHATTER, FESTER and CONTAGION: their own rules mark them (the tactic card on the slowed or stunned, js/cards.js; the chance card on a harmful status, js/helpers.js; the card that spreads the poison, js/cardbattle.js), with their numbers', () => {
        ok(/equipTactic\(source, "shatter"\)\) && \(target\.slowed > 0 \|\| target\.stunned > 0\)\) \{ m \+= t\.bonus; if \(typeof statusComboNote === "function"\) statusComboNote\(target, "shatter", t\.bonus\); \}/.test(rd('js/cards.js')), 'SHATTER');
        ok(/if \(_cm\.cond === "status" && _cm\.mult > 1 && typeof statusComboNote === "function"\) statusComboNote\(target, "festers", _cm\.mult\);/.test(rd('js/helpers.js')), 'FESTER');
        ok(/_cbTcStatus\(e, "poison", C\.turns\); n\+\+; if \(typeof statusComboSay === "function"\) statusComboSay\(e, "contagion"\);/.test(rd('js/cardbattle.js')), 'CONTAGION');
        const r = J(`(function(){ __reset(); const a = __ant(); a.slowed = 60; a.slowFactor = 0.6; statusComboNote(a, 'shatter', 0.4); statusComboLand(a); const b = __ant(); b.poisoned = 60; statusComboNote(b, 'festers', 1.5); statusComboLand(b); const c = __ant(); statusComboSay(c, 'contagion');
            return [__words('shatter'), __words('festers'), __words('contagion')].map(w => w.join()); })()`);
        same(r.join(' | '), 'SHATTER +40% / ON THE SLOWED OR STUNNED | FESTERS ×1.5 / A HIT ON A HARMFUL STATUS | CONTAGION / THE POISON SPREADS', 'their words');
        ok(J('CARD_CHANCE.fester.mult') === 1.5, 'FESTER\'s own number moved: its word reads it from the hit');
    });
    check('in a card battle\'s camera the word is large over its creature\'s bar, the second line under it (js/cardbattle.js cardBattleNumbers); its flash is over after STATUS_COMBO.flash frames', () => {
        ok(/by = base\[1\] - \(t\._combo \? 86 : 20\) \* k/.test(rd('js/cardbattle.js')) && /if \(t\.sub\) _cbText\(t\.sub,/.test(rd('js/cardbattle.js')), 'the big word and its second line');
        const r = J(`(function(){ __reset(); const a = __ant(); statusComboSay(a, 'seeps'); const n0 = statusComboNow().length; frame += STATUS_COMBO.flash + 1; const n1 = statusComboNow().length; const t = floatingTexts.find(x => x._combo === 'seeps'); return { n0, n1, big: !!t._cbBig, world: !!t.world, col: t.color }; })()`);
        same(JSON.stringify(r), JSON.stringify({ n0: 1, n1: 0, big: true, world: true, col: '#9cff3a' }), 'the flash and the word');
    });
    run('VIEW3D.showing = false;');
    check('where the 3D view does not draw the room (the 2D game, ?engine=2d), a combo says nothing: the rules and the 2D game as they were', () => {
        const r = J(`(function(){ __reset(); const a = __ant(), f = __src(); a.soaked = 300; const h = a.health; applyDamage(a, 10, f, 'electric'); return { said: floatingTexts.filter(t => t._combo).length, flash: statusComboFlashes.length, hurt: h - a.health > 0, pend: a._comboPend || 0 }; })()`);
        same(JSON.stringify(r), JSON.stringify({ said: 0, flash: 0, hurt: true, pend: 0 }), 'in 2D');
    });

    // ── THE 3D VIEW, in a real browser ──
    group('THE 3D VIEW (a real browser)');
    const R = realPage('engine=3d&battles=cards', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { state: VIEW3D.state, error: VIEW3D.error };
  try { facilityBlackoutSet(false); gameState.running = true; if (_fp.tut && _fp.tut.script) { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } if (typeof dialogueClear === 'function') dialogueClear();
    var V = VIEW3D.view, L = V.looks;
    actors = actors.filter(function (a) { return !(!!a && !!a.isRival) && !a.isClone && !a.isFollower; }); followers.length = 0; for (var k in followerByElement) followerByElement[k].length = 0; respawnQueue.length = 0;
    var cs = partyRoomCells(partyCrystalRoom()), c = cs[Math.floor(cs.length / 2)]; player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
    spawnFollowerAtCrystal('electric'); var f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.4; f.y = player.y + 0.4; partyTick();
    var ants = [[2.2, 0], [2.4, 1.2]].map(function (d) { var e = __foe(crystal.x, crystal.y, { exact: true }); var q = _fpNearestCellOpen(player.x + d[0], player.y + d[1]); e.x = q[0]; e.y = q[1]; e.moveSpeed = 0; e.baseMoveSpeed = 0; e.provoked = false; e.state = 'wander'; e.spawnProtection = 0; return e; });
    var A = ants[0], B = ants[1], hold = function () { f.x = player.x + 0.4; f.y = player.y + 0.4; };
    var step = function (n) { for (var i = 0; i < n; i++) { frame++; hold(); V.dry(i < n - 1); view3dDraw(); } V.dry(false); };
    var em = function (u) { var h = V.bodyOf(u), s = 0, mats = []; if (!h) return null; h.traverse(function (o) { if (!o.isMesh) return; [].concat(o.material).forEach(function (m) { if (m && m.emissive && mats.indexOf(m) < 0) { mats.push(m); s += m.emissive.r + m.emissive.g + m.emissive.b; } }); }); return { e: Math.round(s * 1000) / 1000, mats: mats }; };
    var clear = function (u) { ['burning', 'poisoned', 'toxicWeakened', 'soaked', 'stunned', 'slowed', 'asleep', 'glitched', 'defenseShredded', 'blinded', 'bleeding'].forEach(function (k) { u[k] = 0; }); u.slowFactor = 1; };
    step(4); out.bodies = [!!V.bodyOf(A), !!V.bodyOf(B), !!V.bodyOf(f)]; out.zero = { units: L.stats.units, tinted: L.stats.tinted, pools: JSON.stringify(L.pools()) };
    var a0 = em(A), b0 = em(B); out.shared0 = a0 && b0 ? a0.mats.some(function (m) { return b0.mats.indexOf(m) >= 0; }) : null;
    A.burning = 1e6; A.burnDamage = 0; f.soaked = 1e6; step(3);
    var a1 = em(A), b1 = em(B); out.on = { units: L.stats.units, tinted: L.stats.tinted, looks: JSON.parse(JSON.stringify(L.stats.looks)), pools: L.pools(), aUp: a1.e > a0.e, bSame: b1.e === b0.e, shared: a1.mats.some(function (m) { return b1.mats.indexOf(m) >= 0; }), size: L.stats.size, tintedA: L.tinted(A), statuses: V.stats.statuses };
    var each = {}; ['burning', 'poisoned', 'soaked', 'stunned', 'slowed', 'asleep', 'glitched', 'shredded', 'blinded', 'bleeding'].forEach(function (n) { clear(A); clear(f); ({ burning: function () { A.burning = 1e6; }, poisoned: function () { A.toxicWeakened = 1e6; }, soaked: function () { A.soaked = 1e6; }, stunned: function () { A.stunned = 1e6; }, slowed: function () { A.slowed = 1e6; A.slowFactor = 0.6; }, asleep: function () { A.asleep = 1e6; }, glitched: function () { A.glitched = 1e6; }, shredded: function () { A.defenseShredded = 1e6; }, blinded: function () { A.blinded = 1e6; }, bleeding: function () { A.bleeding = 1e6; } })[n](); step(2);
      var p = L.pools(), drawn = 0; for (var q in p) drawn += p[q]; each[n] = { looks: L.stats.looks[n], drawn: drawn }; });
    out.each = each;
    clear(A); clear(f); step(2); var a2 = em(A); out.off = { units: L.stats.units, tinted: L.stats.tinted, back: a2.e === a0.e, drawn: JSON.stringify(L.pools()) };
    A.soaked = 1e6; statusComboSay(A, 'conducts'); step(2); out.flash = { flashes: L.stats.flashes, ring: L.pools().ringN, box: L.pools().box, words: floatingTexts.filter(function (t) { return t._combo === 'conducts'; }).length };
    frame += 60; step(2); out.flashOver = L.stats.flashes; clear(A);
    A.burning = 1e6; step(2); A.dead = true; step(2); A.dead = false; clear(A); out.dead = { units: L.stats.units };
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__sl'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);
    if (!R) console.log('  (no browser here: the 3D view\'s checks are skipped)');
    else {
        check('the view is made, the page runs without an error, the two ants and the follower have bodies', () => {
            ok(!R.none, 'the page left no result'); ok(!R.threw, R.threw); same(R.state, 'ready', 'the 3D view (' + R.error + ')'); same((R.errs || []).length, 0, 'errors: ' + (R.errs || []).join(' | '));
            same(JSON.stringify(R.bodies), '[true,true,true]', 'the bodies');
        });
        check('with no status, nothing is drawn and no body is tinted (two ants of a kind shared their materials, view3d/core.js antKit, till the creatures went, 2026-12-11: the two enemies are robots\' forms now)', () => {
            same(JSON.stringify(R.zero), JSON.stringify({ units: 0, tinted: 0, pools: JSON.stringify(Object.fromEntries(Object.keys(JSON.parse(R.zero.pools)).map(k => [k, 0]))) }), 'with none');
        });
        check('a burning ant and a soaked follower: their looks drawn (flames, embers and the glow on the floor; drips and the puddle), both bodies tinted; the burning ant given materials of its own, so the ant beside it is not tinted', () => {
            const o = R.on; same(o.units, 2, 'the units with a look'); same(o.tinted, 2, 'the bodies tinted'); same(o.looks.burning, 1, 'BURNING'); same(o.looks.soaked, 1, 'SOAKED'); same(o.statuses, 2, 'the view\'s own count (stats.statuses)');
            ok(o.pools.flame > 0 && o.pools.ember > 0 && o.pools.puddle >= 2 && o.pools.drop > 0, 'the pieces: ' + JSON.stringify(o.pools));
            same(o.aUp, true, 'the burning ant not lit'); same(o.bSame, true, 'the ant beside it lit too'); same(o.shared, false, 'its materials still the kind\'s'); same(o.tintedA, false, 'L.tinted is of a body, not a unit (none here)');
            ok(Array.isArray(o.size) && o.size[0] > 0.1, 'the burning one\'s measures: ' + JSON.stringify(o.size));
        });
        check('each of the ten looks alone is drawn on its body (and something of it is in the picture)', () => {
            for (const n of ['burning', 'poisoned', 'soaked', 'stunned', 'slowed', 'asleep', 'glitched', 'shredded', 'blinded', 'bleeding']) { same(R.each[n].looks, 1, n); ok(R.each[n].drawn > 0, n + ': nothing drawn'); }
        });
        check('when the statuses end, nothing is drawn and the ant\'s own colours are back', () => {
            same(R.off.units, 0, 'units'); same(R.off.tinted, 0, 'tinted'); same(R.off.back, true, 'its colours'); ok(!/[1-9]/.test(R.off.drawn), 'pieces left: ' + R.off.drawn);
        });
        check('a combo\'s flash on its body (CONDUCTS: lightning and a ring on the floor), its word said; over after its frames; a creature that falls shows nothing', () => {
            same(R.flash.flashes, 1, 'the flash'); ok(R.flash.ring > 0 && R.flash.box > 0, 'the ring and the lightning: ' + JSON.stringify(R.flash)); same(R.flash.words, 1, 'its word'); same(R.flashOver, 0, 'still flashing'); same(R.dead.units, 0, 'a dead one\'s looks');
        });
    }
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passed');
    failLoudExit(failures);
})().catch(failLoudCatch);
