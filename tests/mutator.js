// THE MUTATOR without its clone (docs/MUTATOR.md; its lash went in build 2026-11-17at, the owner, 2026-11-20: "Remove the lash too"; its clone on 2026-12-11, the owner: "Bugs and clones are gone in this
// new game", of the Mutator "Keep, no clone"; js/weapons.js, js/classes.js; js/mutator.js, its level and the fallen bodies, went on 2026-12-11 with the Specimens: tests/nobugs.js). The clone's checks (it fought as its species, cloning was the Mutator's, the one clone, the DNA costs and upgrades)
// went with it; tests/nobugs.js holds that it is gone and that the Mutator is still a class with its serum, laboratory and cards. What was asked of the clone, kept as history:
// ASKED (the brief, step 4): "Implement the Mutator's basic melee combat and single-clone lifecycle." "Mutator: melee-focused summoner [...] Fights alongside a single primary cloned creature." "The Mutator normally has
// only one active primary clone." "Clones should use the established designs and characteristics of their corresponding enemy species." "If the clone dies [...] a replacement must be created."
//   THE CLONE FIGHTS AS ITS SPECIES   its bite (its power, in the creature's two beats), its special, a striker's abdomen shot (it struck with a follower's plain 1.25 swing before)
//   CLONING IS THE MUTATOR'S          CLASS_RULES.clone: the class with the skill, one at a time; anyone else is told who can
//   THE ONE CLONE                     it follows, takes the squad's orders, and when it falls it does not come back: its body stays; a dismissed clone never comes back
//   NO LASH                           the Mutator has no weapon: a creature is locked, not struck; only the Gunslinger's machine gun, from the locker, fires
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
    run(`facilityBlackoutSet(false); gameState.running = true; _fp.items = _fp.items.filter(i => !(i.fp === 'prop' && i.kind === 'sentry'));   // (no sentries: the chamber's would shoot the creatures)
        // (the fights are staged in the lower half of the Crystal Chamber, five tiles from the Crystal: a creature beside the Crystal chews on it and pays no heed to what bites it, js/predator.js)
        globalThis.__home = () => { player.x = player.targetX = player.visualX = crystal.x - 2; player.y = player.targetY = player.visualY = crystal.y + 5; player.fpPath = null; player.attackCooldown = 0; health = PLAYER_HITS; player.invuln = 0; };
        // a hit is a DROP of more than a point (a creature loses nothing on its own: js/game.js)
        globalThis.__hits = (u, n, each) => { const at = []; let h = u.health; for (let i = 0; i < n; i++) { render(); if (h - u.health > 1) { at.push(i); if (each) each(i); } h = u.health; } return at; };
        globalThis.__clear = () => { actors = actors.filter(a => !(!!a && !!a.isRival)); for (const f of followers) { f.x = crystal.x - 30; f.y = crystal.y; f.stance = 'hold'; f.job = { type: 'move', target: { x: f.x, y: f.y } }; }
            respawnQueue.length = 0; floatingTexts.length = 0; followerProjectiles.length = 0; playerAttackMode = false; gunHold = null; playerLockTarget = null; __home(); };
        globalThis.__class = id => { invReset(); playerClassKey = null; classPerks = new Set(); weaponReset(); if (id) classSet(id); };
        globalThis.__creature = (sp, cl, lv, dx, dy, still) => { const p = __foe(player.x + (dx === undefined ? 3 : dx), player.y + (dy || 0), { level: lv || 3, exact: true }); p.provoked = true; if (still) p.update = () => {}; return p; };
        globalThis.__frames = n => { for (let i = 0; i < n; i++) render(); };`);

    group('NO LASH (build 2026-11-17at; the owner, 2026-11-20: "No melee unless it\'s the gunslinger", "Remove the lash too"): the Mutator has no weapon; only the Gambler\'s machine gun fires');
    check('choosing the Mutator puts no weapon in hand: none to arm, no ammunition pill, nothing to fire; the TENTACLE LASH is no weapon any more, for any class', () => {
        const r = J(`(function(){ __class('mutator'); const o = { w: playerWeapon, inHand: weaponInHand(), own: weaponOwn(), hud: weaponHud(), dry: weaponDry(), row: !!WEAPONS.lash, eq: weaponEquip('lash'), cls: CLASSES.mutator.weapon === undefined, cfg: typeof MUTATOR === 'undefined' || MUTATOR.lash === undefined };
            __class('gunslinger'); o.gs = [playerWeapon, weaponHas('lash')]; return o; })()`);
        same(r.w, null, 'in hand'); same(r.inHand, false, 'a weapon in hand'); same(r.own, null, 'a weapon of its own'); same(r.hud, null, 'the HUD'); same(r.dry, true, 'nothing to fire'); same(r.row, false, 'WEAPONS still has the lash');
        same(r.eq.why, 'NO SUCH WEAPON', 'equipping the lash'); same(r.cls, true, 'the class row still names a weapon'); same(r.cfg, true, 'MUTATOR.lash'); same(r.gs.join(), ',false', 'the Gambler');
    });
    check('a creature in what was the lash\'s reach is LOCKED but not struck: a click, the dial held for two seconds, deal nothing; one out of reach is not walked to', () => {
        const r = J(`(function(){ __clear(); __class('mutator'); const e = __creature('ant', 'scout', 4, 1.0, 0, true), far = __creature('ant', 'scout', 4, 5, 0, true); e.health = e.maxHealth = far.health = far.maxHealth = 1e6; const x0 = player.x, y0 = player.y;
            const o = { set: targetSet(e, true), locked: targetCurrent() === e, armed: playerAttackMode, shot: firePlayerShot(e), hold: targetFireHold() };
            playerLockTarget = far; gunHold = { x: 0, y: 0, pending: true, released: false, until: 0, button: true }; __frames(120); o.dealt = [1e6 - e.health, 1e6 - far.health]; o.moved = Math.hypot(player.x - x0, player.y - y0); o.held = gunHold; o.rounds = followerProjectiles.length; return o; })()`);
        same(r.set, true, 'the lock was refused'); same(r.locked, true, 'not locked'); same(r.armed, false, 'armed'); same(r.shot, false, 'a strike began'); same(r.hold, false, 'the dial\'s hold began');
        ok(r.dealt[0] < 1 && r.dealt[1] < 1, 'the creatures took ' + r.dealt); ok(r.moved < 0.01, 'the Mutator walked ' + r.moved); same(r.held, null, 'a hold kept going'); same(r.rounds, 0, 'rounds in the air');
    });
    check('ONLY THE GAMBLER SHOOTS, AND ONLY WITH THE LOCKER\'S MACHINE GUN: before the locker a Gambler fires nothing and cannot arm; with it a click fires a round as before', () => {
        const r = J(`(function(){ __clear(); __class('gunslinger'); const e = __creature('ant', 'scout', 4, 3, 0, true); const a0 = playerAmmo, p0 = followerProjectiles.length; setPlayerAttackMode(true, true);
            const o = { before: [playerWeapon, playerAttackMode, firePlayerShot(e), a0 - playerAmmo, followerProjectiles.length - p0] };
            classGrant('machinegun'); weaponEquip('machinegun'); setPlayerAttackMode(true, true); o.armed = playerAttackMode; const fired = firePlayerShot(e); o.after = [playerWeapon, fired, a0 - playerAmmo, followerProjectiles.length - p0, player.attackCooldown === weaponCooldown()]; setPlayerAttackMode(false, true); return o; })()`);
        same(r.before.join(), ',false,false,0,0', 'before the locker'); same(r.armed, true, 'with the gun it does not arm'); same(r.after.join(), 'machinegun,true,1,1,true', 'with the gun');
    });
    check('the Armory terminal lists the machine gun to the Gambler and to no class, and no weapon to the Technomancer or the Mutator', () => {
        const r = J(`(function(){ const o = {}; for (const id of [null, 'gunslinger', 'technomancer', 'mutator']) { __class(id); o[id || 'none'] = weaponRows().join(); } return o; })()`);
        same(r.none, 'machinegun', 'no class'); same(r.gunslinger, 'machinegun', 'the Gambler'); same(r.technomancer, '', 'the Technomancer'); same(r.mutator, '', 'the Mutator');
    });
    check('a Mutator\'s game saved with the lash, or with the service gun, in hand comes back with no weapon', () => {
        const r = J(`(function(){ __class('mutator'); weaponRestore({ w: 'lash', owned: {}, lv: { lash: 1 }, charge: 0, cw: 1 }); const lash = playerWeapon; weaponRestore({ w: 'service', owned: {}, lv: {}, charge: 0 }); return { lash, service: playerWeapon, inHand: weaponInHand() }; })()`);
        same(r.lash, null, 'saved with the lash'); same(r.service, null, 'saved with the service gun'); same(r.inHand, false, 'a weapon in hand');
    });
    check('nothing of the lash is left to draw or to turn the player; the dial draws for a Mutator with no badge', () => {
        const r = J(`(function(){ __clear(); __class('mutator'); const e = __creature('ant', 'scout', 4, 1.0, 0, true); let guns = 0; const keep = _tgGun; _tgGun = function () { guns++; return keep.apply(this, arguments); }; let err = null;
            try { targetSet(e, true); drawTargetUI(); __frames(3); } catch (x) { err = x.message; } finally { _tgGun = keep; }
            return { err, guns, gone: ['mutatorLash', 'mutatorLashing', 'mutatorLashGoal', 'lashReach', 'mutatorFacing', 'drawMutatorFx', 'mutatorTick', '_tgLash'].filter(n => eval('typeof ' + n) !== 'undefined').join(), cancel: typeof mutatorCancel }; })()`);
        same(r.err, null, 'the dial threw'); same(r.guns, 0, 'a gun badge'); same(r.gone, '', 'still in the code'); same(r.cancel, 'undefined', 'mutatorCancel (it called off a walk to a fallen body: gone with the Specimens, 2026-12-11)');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
