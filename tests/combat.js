// COMBAT READABILITY (docs/COMBAT.md; js/combat.js, js/predator.js, js/helpers.js applyDamage, js/drops.js, js/draw.js drawHealthBar, js/game.js).
// ASKED: "Combat must be more readable and understandable [...] Make it clear to the player which enemy is attacking, when an attack is about to land, when damage is dealt, how much damage was dealt, how much
// health remains, when a unit is defeated." The audit (docs/COMBAT.md §1) found no bug: a bite landed every 45 frames with no warning, on every unit in reach, for up to 45% of a unit's health. Now:
//   THE BITE HAS TWO BEATS   a creature in reach rears back for COMBAT.bite.windup frames (attackWindup, the telegraph drawn over it), then bites, then rests COMBAT.bite.cooldown. A target out of reach by then is missed.
//   ONE BITE, ONE UNIT       the bite lands on the unit it turned on (or the nearest in reach), not on everyone in reach (COMBAT.bite.splash is the old rule, off).
//   THE CAP                  no hit takes more than COMBAT.hitCap of one of your units' max health (followers; clones too till they went, 2026-12-11).
//   THE NUMBERS              a hit on one of yours floats a red "−n"; healing a green "+n" (healUnit); every such text is anchored to the unit in the world (js/drops.js floatingTextScreen).
//   THE BAR                  keeps a pale segment of the health just lost for COMBAT.lagBar frames (unitLagPct, pure); nothing is said over a unit that falls (DEFEATED taken out, build 2026-11-11g); the Crystal's ticker counts followers coming back too.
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

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; _fp.items = _fp.items.filter(i => !(i.fp === 'prop' && i.kind === 'sentry'));   // (no sentries: the chamber's would shoot the creature)
        player.x = player.targetX = player.visualX = crystal.x - 3; player.y = player.targetY = player.visualY = crystal.y - 3; player.fpPath = null;
        globalThis.__clear = () => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; respawnQueue.length = 0; floatingTexts.length = 0; };
        // a follower that holds still and does not fight back (so what is measured is the creature's bite)
        globalThis.__follower = (el, type, lv, dx, dy) => { spawnFollowerAtCrystal(el, type); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.level = lv || 5; _applyFollowerLevel(f, true); f.x = crystal.x + 2 + (dx || 0); f.y = crystal.y + 2 + (dy || 0); f.stance = 'hold'; f.job = { type: 'move', target: { x: f.x, y: f.y } }; f.attackCooldown = 1e6; f.currentWill = 0; f.update = () => {}; f.noEvolve = true; return f; };   // (noEvolve: it holds its card, and an egg that evolved mid-check would be healed whole: js/evolution.js evoCheck)
        globalThis.__creature = (sp, cl, lv, dx, dy) => { const p = __foe(crystal.x + 2 + (dx === undefined ? 1 : dx), crystal.y + 2 + (dy || 0), { level: lv || 3, exact: true }); p.provoked = true; p.health = p.maxHealth = 1e6; return p; };
        globalThis.__frames = n => { for (let i = 0; i < n; i++) render(); };`);

    group('THE BITE HAS TWO BEATS');
    // (a hit is a DROP in health: the tutorial's director lifts a follower's level, and so its health, on the first frame)

    group('ONE BITE, ONE UNIT');

    group('THE CAP, THE NUMBERS, THE BAR, THE DEFEAT');
    check('no hit takes more than COMBAT.hitCap of a follower\'s max health (a clone\'s too, till the clones went, 2026-12-11), so each survives at least three of anything', () => {
        const r = J(`(function(){ __clear(); const f = __follower('fire', 'brawler', 5); const c = __creature('moth', 'tank', 9, 1.0, 0); c.power = 5000;
            const hf = f.maxHealth; applyDamage(f, 99999, c); return { cap: COMBAT.hitCap, f: (hf - f.health) / hf }; })()`);
        ok(r.f <= r.cap + 1e-9 && r.f >= r.cap * 0.7, 'a follower lost ' + r.f.toFixed(3) + ' of its health (cap ' + r.cap + ': a perk or a bond may take it lower, never higher)'); ok(Math.ceil(1 / r.cap) >= 3, 'the cap allows a kill in under three hits');
    });
    check('a hit on one of yours floats a red "−n" anchored to the unit; a hit on a creature floats its number; healUnit floats a green "+n" and never heals past the max', () => {
        const r = J(`(function(){ __clear(); floatingTexts.length = 0; const f = __follower('fire', 'brawler', 5), c = __creature('ant', 'scout', 3); applyDamage(f, 6, c); const t1 = floatingTexts.find(t => t.world && /^\\u2212\\d+$/.test(t.text));
            applyDamage(c, 7, f); const t2 = floatingTexts.find(t => t.world && /^\\d+$/.test(t.text)); f.health = f.maxHealth - 3; const got = healUnit(f, 50, null); const t3 = floatingTexts.find(t => t.world && /^\\+\\d+$/.test(t.text));
            const scr = floatingTextScreen(t1), W = canvas.width / 2, H = canvas.height / 2, ex = (t1.x - player.visualX - (t1.y - player.visualY)) * TILE_W + W;
            return { t1: t1 ? [t1.text, t1.color] : null, t2: t2 ? t2.text : null, t3: t3 ? t3.text : null, got, full: f.health === f.maxHealth, nearX: Math.abs(scr[0] - ex) < 1, banner: isBanner(t1) }; })()`);
        ok(r.t1 && r.t1[1] === '#ff7a7a', 'the follower\'s number: ' + JSON.stringify(r.t1)); ok(r.t2, 'the creature\'s number'); same(r.t3, '+3', 'the heal'); same(r.got, 3, 'healed only to the max'); same(r.full, true, 'full'); same(r.nearX, true, 'anchored to the unit'); same(r.banner, false, 'a world text is not a banner');
    });
    check('a world text rises from its unit over its life (dy grows), where a screen text only moves its own y', () => {
        const r = J(`(function(){ floatingTexts.length = 0; floatingTexts.push({ world: true, x: 5, y: 5, text: 'A', color: '#fff', life: 30, vy: -0.05 }); floatingTexts.push({ x: 100, y: 100, text: 'B', color: '#fff', life: 30, vy: -1 }); for (let i = 0; i < 10; i++) updateFloatingTexts();
            const a = floatingTexts.find(t => t.text === 'A'), b = floatingTexts.find(t => t.text === 'B'); return { dy: a.dy, ax: a.x, ay: a.y, by: b.y }; })()`);
        ok(r.dy < -10, 'the world text rose ' + r.dy + ' px'); same(r.ax + ',' + r.ay, '5,5', 'its anchor stays'); same(r.by, 90, 'the screen text moved its y');
    });
    check('the bar keeps a pale segment of the health just lost (unitLagPct > the health share) that is gone COMBAT.lagBar frames later; reading it changes nothing', () => {
        const r = J(`(function(){ __clear(); const f = __follower('fire', 'brawler', 5), c = __creature('ant', 'scout', 3); c.update = () => {}; const h0 = f.health, top = h0 / f.maxHealth; applyDamage(f, 8, c);
            const l1 = unitLagPct(f), l1b = unitLagPct(f), pct = f.health / f.maxHealth; __frames(Math.ceil(COMBAT.lagBar / 2)); const l2 = unitLagPct(f); __frames(COMBAT.lagBar); const l3 = unitLagPct(f);
            return { l1, l1b, pct, top, l2, l3, kept: f._lagHealth === h0 }; })()`);
        ok(r.l1 > r.pct && Math.abs(r.l1 - r.top) < 0.02, 'right after the hit: ' + JSON.stringify(r)); same(r.l1, r.l1b, 'pure'); ok(r.l2 < r.l1 && r.l2 > r.pct, 'draining: ' + r.l2); same(r.l3, 0, 'gone'); same(r.kept, true, 'nothing was reset by reading');
        ok(/if \(lag > pct\)/.test(rd('js/draw.js')) && /unitLagPct\(actor\)/.test(rd('js/draw.js')), 'drawHealthBar paints the segment for the followers\' and the creatures\' bars');
    });
    check('no DEFEATED over a unit that falls (the owner took it out, 2026-11-11: COMBAT.defeatText 0); a fallen follower is on the Crystal\'s ticker with its element and role', () => {
        const r = J(`(function(){ __clear(); floatingTexts.length = 0; const f = __follower('fire', 'brawler', 5), c = __creature('ant', 'scout', 3); c.health = c.maxHealth = 10; applyDamage(c, 1e6, f); const tc = floatingTexts.find(t => t.text === 'DEFEATED');
            floatingTexts.length = 0; f.health = 1; applyDamage(f, 1e6, c); const tf = floatingTexts.find(t => t.text === 'DEFEATED'); render(); const q = respawnQueue[0];
            return { tc: tc && tc.color, tf: tf && tf.color, q: q ? [q.element, q.role, q.timer > 0] : null }; })()`);
        same(r.tc, undefined, 'DEFEATED over the creature'); same(r.tf, undefined, 'DEFEATED over the follower'); same(J('COMBAT.defeatText'), 0, 'COMBAT.defeatText'); ok(r.q && r.q[0] === 'fire' && r.q[1] === 'brawler' && r.q[2], 'the ticker\'s entry: ' + JSON.stringify(r.q));
        ok(/roleLabel\(e\.role/.test(rd('js/game.js')), 'the ticker lists followers');
    });
    check('a MAGE WINDS UP its everyday shot (the owner, 2026-11-07: "mages have to wind up their normal attack as well, but it\'s a really fast wind up and they can\'t move while they\'re doing it"): MAGE_SHOT_WINDUP frames rooted, then the shot at the enemy it picked; a retreat cancels it', () => {
        const r = J(`(function(){ __clear(); const f = __follower('fire', 'sniper', 5); f.stance = 'follow'; f.job = null; f.post = null; f.health = f.maxHealth = 1e9; f.x = crystal.x; f.y = crystal.y; f.attackCooldown = 0; f._shotWind = 0;
            const e = __foe(crystal.x + 3.2, crystal.y, { level: 3, exact: true }); e.provoked = true; e.health = e.maxHealth = 1e9; e.moveSpeed = e.baseMoveSpeed = 0;
            const shots = [], orig = spawnFollowerProjectile; spawnFollowerProjectile = (a, t) => { shots.push(frame); }; const o = { W: MAGE_SHOT_WINDUP };
            try {
                let start = -1; for (let i = 0; i < 60 && !shots.length; i++) { frame++; e.x = f.x + 3.2; e.y = f.y; e.hitStun = 1e9; const x0 = f.x, y0 = f.y; updateNPC(f);
                    if (start < 0 && f._shotWind > 0) { start = frame; e.x = f.x + 9; o.far = true; } else if (start >= 0 && !shots.length && (f.x !== x0 || f.y !== y0)) o.moved = true; }
                o.after = shots.length ? shots[0] - start : null; o.n = shots.length;
                f.attackCooldown = 0; f._shotWind = 0; shots.length = 0; for (let i = 0; i < 5 && !(f._shotWind > 0); i++) { frame++; e.x = f.x + 3.2; e.y = f.y; updateNPC(f); }
                o.wound = f._shotWind > 0; f.retreatUntil = frame + 100; f.attackOrder = null; f._nearestEnemy = null; frame++; updateNPC(f);   /* (as RETREAT sets it: js/mixtool.js) */ o.cancelled = !(f._shotWind > 0) && !f._shotTarget; f.retreatUntil = 0; o.shotOnRetreat = shots.length;
            } finally { spawnFollowerProjectile = orig; e.dead = true; const k = actors.indexOf(e); if (k >= 0) actors.splice(k, 1); } return o; })()`);
        same(r.W, 12, 'the wind-up (frames)'); same(r.n, 1, 'one shot'); same(r.after, r.W, 'the shot goes off when the wind-up ends'); ok(!r.moved, 'it moved while winding up (its target stepped away)');
        same(r.wound, true, 'a second wind-up'); same(r.cancelled, true, 'a retreat cancels the wind-up'); same(r.shotOnRetreat, 0, 'a shot on the retreat');
    });
    check('a follower WINDING UP its chosen alternate shows it by its class (the owner, 2026-11-07: "an aura for a mage and a rumble for a brawler", then for a technician "Circuit sparks works"): a Mage a faint glow of its element round it, a Brawler its body rumbling, a Technician circuit sparks of its element over its body; none of it when not winding up; no ring or name over it (builds 2026-11-07gg, hh)', () => {
        const r = J(`(function(){ __clear(); const log = [], el = ctx.ellipse, tr = ctx.translate, st = ctx.stroke, o = {};
            ctx.ellipse = function () { log.push('e:' + String(ctx.fillStyle).toLowerCase()); return el.apply(this, arguments); }; ctx.translate = function (x, y) { log.push('t'); return tr.apply(this, arguments); };
            ctx.stroke = function () { log.push('s:' + String(ctx.strokeStyle).toLowerCase()); return st.apply(this, arguments); };
            const n = (a, k) => a.filter(q => q === k).length;
            const probe = (element, role) => { const f = __follower(element, role, 5), c = ELEMENTS.find(e => e.id === element).color.toLowerCase(); f.role = role; f.alt = 'x'; f._altWindMax = 60;
                const base = [], mid = []; f._altWind = 0; for (let g = 0; g < 3; g++) { frame = 300 + g; log.length = 0; drawNPC(f, 400, 300); base.push(...log); }
                f._altWind = 30; for (let g = 0; g < 3; g++) { frame = 300 + g; log.length = 0; drawNPC(f, 400, 300); mid.push(...log); } f._altWind = 0; f.alt = null;
                return { aura: n(mid, 'e:' + c) - n(base, 'e:' + c), shake: n(mid, 't') - n(base, 't'), sparks: n(mid, 's:' + c) - n(base, 's:' + c) }; };
            try { o.mage = probe('fire', 'sniper'); o.brawler = probe('fire', 'brawler'); o.tech = probe('fire', 'camper'); }
            finally { ctx.ellipse = el; ctx.translate = tr; ctx.stroke = st; } return o; })()`);
        ok(r.mage.aura === 6 && r.mage.shake === 0 && r.mage.sparks <= 0, 'a Mage: the glow (two soft ellipses of its element a picture), no rumble, no sparks: ' + JSON.stringify(r.mage));
        ok(r.brawler.aura === 0 && r.brawler.shake >= 3 && r.brawler.sparks <= 0, 'a Brawler: the rumble, no glow, no sparks: ' + JSON.stringify(r.brawler));
        ok(r.tech.aura === 0 && r.tech.shake === 0 && r.tech.sparks >= 3, 'a Technician: circuit sparks of its element, no glow, no rumble: ' + JSON.stringify(r.tech));
        ok(!/MOVES\[f\.alt\]/.test(rd('js/combat.js')), 'the ring with the move\'s name is gone from the telegraphs');
    });

    group('THE WAY TO YOU (the floor under a creature\'s leap and slam went with them, 2026-12-11)');
    check('an egg waiting on its pad is not a goal a follower walks toward (the reroute skips neutral bystanders), so a follower passing one does not dither between it and you', () => {
        const r = J(`(function(){ __clear(); const f = __follower('fire', 'brawler', 5); f.job = null; f.stance = 'follow'; const egg = { x: f.x + 1, y: f.y + 1, team: 'red', isNeutralRecruit: true, dead: false, health: 5, maxHealth: 5 }; actors.push(egg); const gs = _fpGoals(f); return { hasEgg: gs.includes(egg), n: gs.length }; })()`);
        same(r.hasEgg, false, 'the egg is a goal'); ok(/isNeutralBystander\(o\)/.test(rd('js/facilityplay.js')), 'the rule in _fpGoals');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
