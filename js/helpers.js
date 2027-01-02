const getTile = (gx, gy) => worldTileMap.get(`${gx},${gy}`);

// Every path that can hurt the player goes through here.
//
// The respawn grace used to be checked in exactly two places — predator melee
// and the ability-radius helper — so abdomen shots, vent blasts, acid pools
// and toxic zones all hit straight through it. One funnel means the window
// actually covers what it claims to.
// Returns whether the damage landed, for callers that want to skip their own
// screen shake or hit effect.
// WHOSE HIT IS THIS: the player's own shots carry a copy of it (isPlayer): the player, else the source itself. (It was js/predator.js predatorSource, which went with the creatures on 2026-12-11.)
function hitSource(src) { return src && src.isPlayer && typeof player !== "undefined" ? player : src; }

// An un-recruited recruit is a BYSTANDER. It is walking to the Crystal to join
// you and nothing on either side should shoot at it on the way.
//
// This mattered most on the green side, which is the surprising part: a recruit
// is on team "red" until it arrives, and your CLONES scan and strike team
// "red". So your own converted predators were cutting down the reinforcements
// as they came in — and since a clone looks exactly like a predator, it read as
// the enemy doing it. The player's own gesture commands could target them too.
// What a unit on YOUR side may attack.
//
// This expression was written out twenty times across the codebase — fourteen
// in js/elements.js alone, plus game.js and traps.js — in four slightly
// different forms:
//
//   a.team==="red" || (a instanceof Predator && a.team!=="green")
//   a.team==="red" || (a instanceof Predator)                    <- elements.js chain
//   a.team==="red" || (a instanceof Predator)      <- the traps
//
// Every one of them counted a NEUTRAL RECRUIT as hostile, because a recruit is
// on team "red" until it reaches the Crystal. That is what killed
// reinforcements on the way in: not the predators, but your own followers'
// element attacks sweeping the area around whatever they were aiming at.
//
// Unifying them also closes the second form, which counted a green CLONE of
// yours as a target — chain lightning could jump to your own clone.
// WHOSE SIDE is this on — nothing about whether it can be attacked. A corpse
// still belongs to the side it fought for, and the two places that COUNT kills
// are asking exactly that about something that is already dead.
//
// Splitting this out is not tidiness. Folding twenty-five hostility expressions
// into isHostileTarget swept up two that were not asking about targeting at
// all, and because that function begins `if (a.dead) return false`, the
// surviving conditions read `a.dead && isHostileTarget(a)` — which is
// `a.dead && !a.dead`, and never true: the kill counter became dead code while
// the drops still paid out, which is why it went unnoticed. (lifetimeKills is
// counted in the death sweep now, js/game.js, beside what the kill leaves.)
function isEnemyUnit(a) {
    if (!a) return false;
    if (isNeutralBystander(a)) return false;
    return a.team === "red";   // (a creature that was not on a team counted too, till the creatures went on 2026-12-11)
}

// MAY I SHOOT THIS — the question every weapon asks, which additionally
// requires the thing to be alive.
function isHostileTarget(a) {
    if (!a || a.dead) return false;
    if (a.untargetable) return false;   // underground (the Brood Tyrant's burrow)
    if (_sideActing === "red") return a.team === "green" && !(typeof player !== "undefined" && a === player);   // (THE SIDE THAT ACTS, below: for the robots' side the enemy is yours)
    return isEnemyUnit(a);
}
// THE CIRCUIT'S RIVAL FORMS (js/circuit.js; docs/FACILITY-CIRCUIT.md §4): a follower of the red side, sent out by a robot; never in `followers`, never yours.
function isRivalFollower(a) { return !!a && a.isFollower === true && a.team === "red"; }
// THE SIDE THAT ACTS: while a rival form's attack runs (sideAct("red", fn)), "may I shoot this" (isHostileTarget, and through it the attacks' own searches) answers for the robots' side: the player's
// units are its enemies. Null the rest of the time: the game as it was.
let _sideActing = null;
function sideAct(side, fn) { const was = _sideActing; _sideActing = side === "red" ? "red" : null; try { return fn(); } finally { _sideActing = was; } }
function sideActing() { return _sideActing; }
// fn(x) as the side of `u` (a robot's form, or what one left: a field, a decoy, a shot), else as it is; no closure, for the per-frame loops (js/elements.js each effect, js/npc.js each step: R4, 2026-12-20)
function sideActOn(u, fn, x) { if (!(u && u.isRival)) return fn(x); const was = _sideActing; _sideActing = "red"; try { return fn(x); } finally { _sideActing = was; } }

// ── UNITS BY COLUMN ───────────────────────────────────────
// REPORTED: "the game runs pretty slow still." Everything with a reach looped over
// every unit every frame. Units are bucketed by column (floor(x)) once per frame
// and a reach looks only at the columns it can touch.
//
// unitsNear(x, r) is a SUPERSET of the live units within r of x (one spare
// column either side covers anything that moved this frame), so every caller
// still does its own exact distance test. Rebuilt when the frame or the
// number of actors changes.
let _ucols = new Map(), _ucolsFrame = -1, _ucolsLen = -1;
function _unitColumns() {
    const f = typeof frame !== "undefined" ? frame : 0;
    if (_ucolsFrame === f && _ucolsLen === actors.length) return _ucols;
    _ucols = new Map(); _ucolsFrame = f; _ucolsLen = actors.length;
    for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (!a || a.dead) continue;
        const k = Math.floor(a.x);
        const l = _ucols.get(k);
        if (l) l.push(a); else _ucols.set(k, [a]);
    }
    return _ucols;
}
function unitsNear(x, r) {
    const cols = _unitColumns(), out = [];
    const c0 = Math.floor(x - r) - 1, c1 = Math.floor(x + r) + 1;
    for (let c = c0; c <= c1; c++) {
        const l = cols.get(c);
        if (l) for (let i = 0; i < l.length; i++) if (!l[i].dead) out.push(l[i]);
    }
    return out;
}

// TOO HEAVY TO DRAG. "The vortex's seem too strong … make beetles immune" —
// and "boss level predators" too. Nothing PULLS these (a flux follower's
// singularity). They still take the damage and the slow; they just cannot be
// dragged in and held.
function vortexPullImmune(a) {
    return !!a && (!!a.isBoss || (typeof groundFixed === "function" && groundFixed(a)) || (typeof diceKitStand === "function" && diceKitStand(a)));   // (one held in a SINKHOLE in real time; a golem's STANDING ORDER: no pull)
}

function isNeutralBystander(a) {
    return !!(a && a.isNeutralRecruit && a.team === "red");
}

// One hit, whatever its size: the player has PLAYER_HITS of them (js/config.js),
// and the knockdown in game.js puts them back at the Crystal when they run out.
// A hit from something (a predator's bite) knocks you a step away from it.
function hurtPlayer(amount, shakeAmt, source) {
    if (!(amount > 0)) return false;
    if (typeof cardBattleHit === "function" && typeof player !== "undefined" && cardBattleHit(player, source)) return false;   // CARD BATTLES: a creature's blow on you starts a battle and does not land (js/cardbattle.js §2.35)
    if (typeof hudSlim === "function" && hudSlim()) return false;   // NOTHING HURTS THE CUBE in the Instinct game (the owner, 2026-12-04, DEALT-CARDS.md §6.4.68; built with the slim HUD, js/corehud.js)
    if (player.invuln > 0) return false;
    health = Math.max(0, health - 1);
    player.invuln = PLAYER_HIT_GRACE; player.lastHitAt = typeof frame !== "undefined" ? frame : 0;   // (lastHitAt: a build or repair you are at is not cancelled by the step a hit knocks you: js/stations.js facilityRelayTick)
    // (no step back while you are at a build or a repair: js/stations.js facilityRelayTick cancels one you walk away from, and a bite must not walk you away from the purifier's console for you: the archive, 2026-10-31,
    // "a predator hitting the player does not automatically interrupt or cancel purifier installation")
    const braced = (typeof _fp !== "undefined" && _fp && !!_fp.channel) || !!player._flight;   // (nor in the air: a Kinetic Launcher carrying you is not knocked off its arc, js/techabilities.js)
    if (!braced && source && Number.isFinite(source.x) && Number.isFinite(source.y) && typeof PLAYER_KNOCKBACK !== "undefined") {
        let kx = player.x - source.x, ky = player.y - source.y;
        const kl = Math.hypot(kx, ky);
        if (kl < 1e-3) { kx = -1; ky = 0; } else { kx /= kl; ky /= kl; }
        // Both where you are and where you were walking: the camera slides you back (and the walls hold you: js/facilityplay.js).
        const _kx = player.x, _ky = player.y; player.x += kx * PLAYER_KNOCKBACK; player.y += ky * PLAYER_KNOCKBACK; facilityConstrain(player, _kx, _ky);
        if (typeof facilityPortalAt === "function" && facilityPortalAt(player.x, player.y) && !facilityPortalAt(_kx, _ky)) { player.x = _kx; player.y = _ky; }   // (a knock never carries you through a doorway: the Ant Nest's tunnel mouth is beside where THE ANT QUEEN fights, js/bosses.js)
        player.targetX = player.x; player.targetY = player.y; player.fpPath = null;
    }
    shake = Math.max(shake, shakeAmt || 4);
    if (health > 0 && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") {
        // Over your head (the camera keeps you at the centre; 2 px off it so it
        // is not queued as a centre-screen banner, js/drops.js isBanner).
        floatingTexts.push({ x: canvas.width / 2 + 2, y: canvas.height / 2 - 70, text: "HIT \u00b7 " + health + " LEFT", color: health > 1 ? "#ffcc33" : "#ff4455", life: 60, vy: -0.05, size: 11 });
    }
    return true;
}



// BLIND (the owner, 2026-11-13: "Blinded doesn't mean that they don't hit. It means that they have a lower chance of hitting"; asked, chosen: change blind everywhere, and 50%): a blinded creature still
// sees, chases and attacks, but each hit it deals MISSES with this chance (a bite, a shot, an ability's hit, each on its own roll; a reflected hit is not its own and cannot miss). A MISS floats over the target.
const BLIND_MISS = 0.5;
function applyDamage(target, amount, source=null, element=null, isReflected=false, fixed=false, hit=null) {
    if (typeof cardShapeSpared === "function" && cardShapeSpared(target, source)) return;   // CARD BATTLES: a card's blow on an enemy off its shape does not land (js/cardshapes.js §2.48)
    if (typeof cardBattleOutside === "function" && cardBattleOutside(target, source)) return;   // CARD BATTLES: nor one of yours on a creature outside the battle (js/cardbattle.js §2.52)
    if (typeof cardBattleHit === "function" && cardBattleHit(target, source)) return;   // CARD BATTLES: a creature hitting you or yours starts a battle where you stand, and that blow does not land (js/cardbattle.js §2.35)   // fixed: a set amount (a Kinetic Launcher's thrown follower, js/techabilities.js): no defense, bond or perk changes it; the cap still holds. hit: what the hit is (js/damage.js): its two parts meet the target's row and the element triangle
    if (!target || target.dead) return;
    if (typeof groundFortStops === "function" && groundFortStops(target, source)) return;   // ADOBE's FORT in real time: no blow passes it, from either side (js/groundmoves.js)
    if (typeof cardBattleSpread === "function") { const _sp = cardBattleSpread(target, amount, source, hit); if (_sp) { if (_sp.skip) return; amount = _sp.amount; hit = _sp.hit; } }   // CARD BATTLES: a Secondary hits each enemy in its shape once, for 60% of the basic hit (js/cardbattle.js THE SECONDARY AS A SPREAD ATTACK); a follower's basic hit is noted there
    const _raw = amount;   // (the blow as struck: DISCHARGE's half a basic hit, js/cardbattle.js cardBattleModHit)
    if (target._comboPend) target._comboPend = 0;   // (A COMBO: this hit's own, marked below where its bonus is; said once it lands, statusComboLand: js/combat.js)
    if (target.isHazardTarget) { if (typeof hazardTargetHit === "function") hazardTargetHit(target); return; }   // a flask locked as a target (js/hazards.js): whatever hits it sets it off
    // A recruit walking to the Crystal takes NOTHING, from anyone or anything.
    //
    // isHostileTarget above stops everything that deliberately picks a target,
    // and measuring the predator specials proved that holds: all seven
    // offensive abilities land in full on a follower standing beside a recruit
    // and do not scratch the recruit. What was left were the two paths that
    // never picked a target at all — the red health-decay pass (removed since),
    // which bled anything on team red, and the cocoon toxin, which named recruits
    // outright. A recruit could arrive dead without a single predator having
    // chosen to hurt it, which is what "attacked before they get an element"
    // actually was. Both are gated at their own site as well, so nothing
    // spends effects or floating text on a hit that lands nowhere; this is the
    // chokepoint that catches the path nobody has thought of yet.
    if (isNeutralBystander(target)) return;
    if (source && source.blinded > 0 && !isReflected && source !== target && !(source._cbFocus > 1 && typeof cardBattleFocus === "function" && cardBattleFocus(source, target) > 1) && !(typeof gearSure === "function" && gearSure(source)) && !(typeof teamworkSure === "function" && teamworkSure(source)) && Math.random() < BLIND_MISS) { if (typeof repMiss === "function") repMiss(source, target);   /* (FOCUS, 2026-12-19: its next attack cannot miss, a BLINDED one's either) */   // BLIND: this one misses
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "MISS", color: "#cfd8e3", life: 70, vy: -0.05, size: 11 });   /* (life 70: 40 till build 2026-11-17cx, gone before it was read) */
        return;
    }
    if (!isReflected && typeof cardBattleMissed === "function" && cardBattleMissed(target, source)) return;   // CARD BATTLES, BY SPEED: a blow at one that moved or passes by, missed on its attacker's INTELLIGENCE, lands nothing (js/cardbattle.js)
    // Ghostphage ghost — immune to hazards; instantly killed by any direct attack
    if (target.ghostphageLife) {
        if (source && source.team) { target.health=0; target.dead=true; }
        return; // hazard (null source) — immune
    }
    if (target.spawnProtection && target.spawnProtection > 0) return;
    // BERSERKER: the trait sets damageMultiplier (1.5 under 30% health). It used
    // to be read in one job branch only, so it did nothing in ordinary combat.
    if (source && source.team === "green" && source.damageMultiplier > 1) amount *= source.damageMultiplier;
    // BONDS (js/bonds.js): both sides of the hit count as being in combat, which is what builds one. (A bond changes no hit since build 2026-11-09b: it is for breeding: js/bonds.js.)
    if (typeof noteCombat === "function") { noteCombat(source); noteCombat(target); }
    // VENOM BITE's mark (js/evolution.js venomMark; build 2026-11-09c): a marked enemy takes more from your side's next few hits; a set amount is left as it is
    if (!fixed && target && target._venomHits > 0 && typeof venomMark === "function") amount = venomMark(target, source, amount);
    // RAIN DANCER (the Tidestrider's ability, js/evolution.js; docs/WATER-LINE.md stage 3): its hits on a soaked enemy land harder; a set amount is left as it is
    if (!fixed && !isReflected && source && typeof passivesOutMult === "function") amount *= passivesOutMult(source, hit);   // (JELLY BODY +25% for a round)
    if (!fixed && !isReflected && source && source.evolved === "silverhood" && typeof metalWoundMult === "function") amount *= metalWoundMult(source, target);   // (OPENS WOUNDS: js/metalmoves.js)
    if (!fixed && !isReflected && source && source.evolved === "tidestrider" && target && target.soaked > 0 && typeof rainDancerMult === "function") amount *= rainDancerMult(source, target);
    // EQUIP CARDS (js/cards.js): the share of every hit a follower deals that its cards add (the Core cards' DAMAGE DEALT); a set amount is left as it is
    if (!fixed && source && source.isFollower && source.team === "green" && source.cards && typeof equipMult === "function") amount *= equipMult(source, "damage");
    // ARMY SURGE. Applied here rather than at each attack because the twelve
    // damage expressions in js/elements.js all funnel through this one
    // function — patching them individually would have missed one.
    // Followers count; the player's own shots do not, because
    // this is what the player spends rather than something they gain.
    if (armySurgeTimer > 0 && source && source.team === "green" && source.isFollower) {
        amount *= ARMY_SURGE_POWER;
    }
    // THE DAMAGE SYSTEM (js/damage.js, docs/COMBAT.md §7): a hit that says what it is splits into a physical part (its type, against the target's row) and an
    // elemental part (against the row's Elemental and the element triangle). A hit that says nothing keeps THE ELEMENT WHEEL: the triangle on the whole hit
    // (a burn's or a pool's tick, a reflected hit, a card's echo).
    let _share = 1;   // (the hit's part with no bonus in it, js/damage.js dmgBaseShare: the battle view lands the rest second, js/battleview.js)
    let _free = 0;   // (THE BLOCK RULE, js/damage.js DMG_UNBLOCK: the share of this blow no block of a card battle touches; a blow with no hit of its own, by the element it is given)
    if (!fixed && !isReflected && source && typeof diceKitElement === "function") element = diceKitElement(source, element, target);   // (THE DICE, ANOTHER VISITOR and ON DISPLAY: the element its attack is of, js/dicekits.js)
    if (hit && !fixed && !isReflected && typeof dmgApply === "function") { amount = dmgApply(target, amount, source, element, hit); if (typeof dmgBaseShare === "number") _share = dmgBaseShare; if (typeof dmgFreeShare === "number") _free = dmgFreeShare; }
    else { const _el = element || (source && source.element); _free = element && element !== "none" ? 1 : 0; if (_el && target.element) amount *= getElementMultiplier(_el, target.elements || target.element); if (!fixed && !isReflected && typeof soakedMult === "function") { const _sk = soakedMult(target, _el); if (_sk !== 1) { amount *= _sk; if (typeof statusComboNote === "function") statusComboNote(target, STATUS_COMBO_SOAK[_el]); } } }   // (SOAKED: a plain electric, toxic or ice hit, all of it, js/combat.js)
    if (!target._cbBlock || isReflected || typeof DMG_UNBLOCK === "undefined" || !DMG_UNBLOCK.on) _free = 0;
    if (target.untargetable) return;   // underground: nothing reaches it
    if (target._consume && typeof consumeGuard === "function") amount = consumeGuard(target, amount);   // (SUNDEW holding a catch: 75% less, js/elements.js)
    if (!isReflected && !fixed && source && source !== target && amount > 0 && typeof diceFumbleRecoil === "function") diceFumbleRecoil(source);   // (DICE hurtful FUMBLE: recoil on attacking, before PHASE/block can dodge it; once a round, floors at 1 HP)
    if (!isReflected && !fixed && source && source !== target && typeof diceKitEvade === "function") {   // (THE DICE KITS, js/dicekits.js: whom it is on, GAINS ALTITUDE, KICKING LEG, THINS OUT; ROOM FOR TWO's shelter)
        diceKitStrike(source, target); if (diceKitEvade(source, target)) return; diceKitIn(target, hit);
        const _sh = diceKitShelter(target, source); if (_sh) return diceKitSheltered(_sh, target, _raw, source, element, hit); }
    if (!isReflected && source && target.isFollower === true && typeof cardBattleCover === "function") { const _cv = cardBattleCover(target, source); if (_cv) return applyDamage(_cv, amount, source, element, isReflected, fixed, hit); }   // (COVER, a chance card: the follower beside it takes this hit)
    let _cm = typeof cardBattleMod === "function" ? cardBattleMod(source, target, hit) : null;
    if (target._cbBlock && source && !isReflected && typeof teamworkSure === "function" && teamworkSure(_cbFrom(source))) _cm = Object.assign({}, _cm || { typed: true, attack: true, mult: 1, push: 0, names: [], list: [] }, { pierce: true });   // (KELVIN+CROSS's 2nd card, LOCKED ON: it cannot be blocked, as PIERCE: js/teamwork.js)
    // (a CHANCE CARD's twist on this blow: js/cardbattle.js CARD_CHANCE)
    if (!isReflected && source && target._cbBlock && _free < 1 && !(_cm && (_cm.pierce || _cm.breaks)) && typeof cardBattleBlockedAttack === "function") _cm = cardBattleBlockedAttack(source, target, _cm);   // (A BLOCKED ATTACK, 2026-12-20: a block that holds: its MODIFY cards do nothing on this blow, the attack's Instinct taken back: js/cardbattle.js)
    if (source && source.cards && !isReflected && typeof equipTacticOut === "function") amount = equipTacticOut(source, target, amount);   // (the TACTIC cards on a wearer's blow: FLANKER, FOLLOW-UP, SHATTER, BERSERK, GLASS CANNON, GAMBLER)
    if (source && source._braced && !isReflected && typeof equipTacticBraced === "function") amount *= equipTacticBraced(source, target);   // (BRACED: its next attack after a block)
    if (source && source._cbFocus > 1 && typeof cardBattleFocus === "function") amount *= cardBattleFocus(source, target);
    if (source && source._cbJabR > 0 && typeof cardBattleJab === "function") amount *= cardBattleJab(source, target);   // (JAB, the starter pack's: two orders that round, its attacks at half)   // (FOCUS: its next attack, twice)
    if (target._cbTag && source && !isReflected && typeof cardBattleTagMult === "function") amount *= cardBattleTagMult(source, target);   // (TAG TEAM, 2026-12-19: the next attack on a TAGGED one, half again)
    if (source && source._cbStalk && typeof cardBattleStalk === "function") amount *= cardBattleStalk(source, target);   // (STALK: its next basic hit on that enemy, a quarter more)
    if (source && !isReflected && !fixed && typeof cardBattleResHit === "function") amount *= cardBattleResHit(source, target);   // (RESONANCE, EMBER FORGE on the field: a fire creature's blows +35%, either side's, not a Brawler's: js/cardbattle.js)
    if (source && !isReflected && typeof cubeAllIn === "function") amount *= cubeAllIn(source, target);
    if (source && !isReflected && typeof cardBattleSet3Mult === "function") amount *= cardBattleSet3Mult(source, target);
    if (source && !isReflected && !fixed && typeof comboMult === "function") amount *= comboMult(source, target, hit);   // (PINS, METAL on a SLOWED one: js/combos.js)
    if (source && !isReflected && !fixed && typeof diceDamageMult === "function") amount = amount * diceDamageMult(source, target) * diceKitBonus(source, target) + diceKitAdd(source);
    if (source && !isReflected && !fixed && typeof habitDamageMult === "function") amount *= habitDamageMult(source);   // (SHED, a SPINE-LEG's habit: js/habits.js)
      // (DICE damage faces, both sides; DENT COMES BACK's share)   // (AMPED's next basic hits, ON A ROLL, FOR THE FALLEN: js/cardbattle.js)   // (ALL IN, the Gambler's option: this round every hit your squad lands, double: js/cubeoptions.js)
    if (_cm) { if (_cm.mult > 0) amount *= _cm.mult; if (_cm.cond === "status" && _cm.mult > 1 && typeof statusComboNote === "function") statusComboNote(target, "festers", _cm.mult); if (_cm.breaks && target._cbBlock) { target._cbBlock = false; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "GUARD BROKEN", color: "#ffb347", size: 13, life: 50, vy: -0.04 }); } }
    const _open = amount;   // (what this blow is before anything stops some of it: the page after a battle, js/results.js)
    if (target._cbTeamShield && !isReflected && typeof cardBattleTeamShield === "function" && cardBattleTeamShield(target, source, amount)) { if (source && typeof resultsBlow === "function") resultsBlow(target, source, 0, _open, fixed); if (source && typeof sfxStopped === "function") sfxStopped(); return; }
    if (target._cbTeamSoft > 0 && !isReflected && typeof cardBattleTeamSoft === "function") amount *= cardBattleTeamSoft(target, source, amount);   // (HUDDLE, DOUBLE EIGHT's: the next hit on it a quarter less)
    if (source && !isReflected && !fixed && typeof cardBattleShoulderIn === "function") amount *= cardBattleShoulderIn(target, source, hit);   // (SHOULDER TO SHOULDER, 2026-12-22: spread hits a quarter more on yours this round)
    if (!isReflected && source && typeof cardBattleBlastShield === "function" && cardBattleBlastShield(target, source, hit)) { if (typeof resultsBlow === "function") resultsBlow(target, source, 0, _open, fixed); if (typeof sfxStopped === "function") sfxStopped(); return; }   // (BLAST SHIELD, a TEAM card: this round an enemy's spread hit does nothing to yours)   // (HOLD THE LINE, a TEAM card: the next enemy hit on each of yours does nothing, js/cardbattle.js)
    if (!isReflected && source && typeof cardBattleStruck === "function") cardBattleStruck(target, source);   // (WAS HIT: BACKLASH's condition, js/cardbattle.js)
    const _sink = !!target._cbBlock && !!target._cbSink && target._cbSink.length > 0 && !isReflected && !fixed && !!source && amount > 0 && !(_cm && _cm.pierce) && typeof sinkHit === "function" ? sinkHit(target, source, element, hit, _free) : null;   // (GROUND WIRE, HEAT SINK, DETOUR, BREAKER BOX: a block that takes the charge, js/companycards.js)
    if (_sink) { amount *= _sink.cut; if (typeof sfxStopped === "function") sfxStopped(); if (!(amount > 0)) { if (typeof resultsBlow === "function") resultsBlow(target, source, 0, _open, fixed); return; } }
    if (target._cbBlock && !_sink && _free >= 1 && amount > 0 && typeof floatingTexts !== "undefined" && target._unblockAt !== (typeof frame !== "undefined" ? frame : 0)) { target._unblockAt = typeof frame !== "undefined" ? frame : 0; floatingTexts.push({ world: true, x: target.x, y: target.y, text: "UNBLOCKABLE", color: "#ffb347", size: 12, life: 45, vy: -0.04 }); }   // (THE BLOCK RULE: said where a block meets a blow it cannot touch)
    const _held = !!target._cbBlock && !isReflected && !!source && !(_cm && _cm.pierce) && _free < 1; if (_held && typeof sfxStopped === "function") sfxStopped();   // (the sound of a blow stopped: js/sfx.js)
    const _plate = !fixed && typeof forgeMult === "function" ? forgeMult(target) : 1;   // (PLATES, METAL's, on top of a block: as many as it wore when the hit came, before LAYERED STEEL forges one of it: js/forge.js)
    if (target._cbBlock && !isReflected && source && !(_cm && _cm.pierce) && _free < 1 && typeof diceKitWasted === "function") diceKitWasted(source);   // (NOTHING WASTED: a block held)
    if (target._cbBlock && !isReflected && source && amount > 0 && !(_cm && _cm.pierce) && _free < 1 && typeof instinctBlocked === "function") { instinctBlocked(target, source); if (typeof habitBlocked === "function") habitBlocked(target, source); }   // (REBUILD, a GOLEM's habit: js/habits.js) (A BLOCK THAT HOLDS: an enemy's blow on one of yours blocking earns Instinct, js/cardbattle.js; a GUARD BREAK has ended the block above)
    if (target._cbBlock && (target._cbPerfect || target._cbCounter || target._cbBast || target._cbPushback || target._cbGabion || target._cbHazmat || target._cbBreakwater || target._cbLayered || (target._cbSoften > 0 && target._cbSoften < 1)) && _free < 1 && typeof cardBattleGuard === "function")   /* (HUNKER too, 2026-12-26: its softened hit was never asked for here, so it did nothing in a real blow) */ { const _fr = amount * _free; amount = cardBattleGuard(target, source, amount - _fr) + _fr; if (!(amount > 0)) { if (!isReflected && source && typeof resultsBlow === "function") resultsBlow(target, source, 0, _open, fixed); return; } }   // (THE BLOCK RULE: a guard card acts on the part it can block, and waits through a blow it cannot)   // (PERFECT BLOCK: the blow does nothing; COUNTER: its striker is hit back; BASTION: two blows nothing, each striker SHREDDED)
    { const _a0 = amount;
      if (target._guardUntil > 0 && typeof shellGuardCut === "function") amount = shellGuardCut(target, amount);   // (the Hammer Slug's SHELL GUARD: less while it braces, js/evolution.js; build 2026-11-09c)
      if (amount === _a0 && typeof followerBlockCut === "function" && !(_cm && _cm.pierce) && !(source && source.evolved === "adobe" && hit && hit.which === "main" && typeof passivesNoMove === "function" && passivesNoMove(source))) amount = amount * _free + followerBlockCut(target, amount * (1 - _free));   // (HIGH GROUND: a still Adobe GRAVEL ignores BLOCK halving, physical part)   // (THE BLOCK RULE: half the part it can block)   // (PIERCE: its hit ignores a block, the block stays)
      if (amount === _a0 && target._cbHalf > 0 && typeof cardBattleWall === "function") amount *= cardBattleWall(target); else if (amount === _a0 && source && !isReflected && typeof teamworkCover === "function") amount *= teamworkCover(target);   // (SHIELD WALL: half, not on top of a block's half)
      if (!isReflected && source && typeof equipTacticBlocked === "function") {   // THE TACTIC CARDS (js/cards.js EQUIP_TACTICS): THORNS and BRACED on a blocked hit; BULWARK for the follower beside a blocker
          if (amount < _a0 && typeof followerBlocking === "function" && followerBlocking(target)) amount = equipTacticBlocked(target, source, _a0, amount);
          else if (amount === _a0 && target.isFollower === true) amount = equipTacticIn(target, source, amount); } }   // (BLOCK: half while it blocks, js/npc.js; not on top of SHELL GUARD's half)
    if (!isReflected && !fixed && typeof diceIncomingCut === "function") amount *= diceIncomingCut(target, source) * diceKitGuard(target) * (typeof cardBattleTank === "function" ? cardBattleTank(target) : 1);   // (DICE guard faces; FULL TANK's catch)
    amount *= _plate;
    if (target.frozen) return;
    if (target.invulnerable && target.invulnerable > 0) return;
    if (target.shielded && target.shieldAmount > 0) {
        if (element === 'toxic') {
            // toxic: bypasses shield, hits HP directly
        } else if (element === 'electric') {
            // electric: 2x shield damage, overflow bleeds to HP
            target.shieldAmount -= amount * 2;
            if (target.shieldAmount <= 0) {
                const overflow = Math.abs(target.shieldAmount);
                target.shielded = false; target.shieldAmount = 0; target._shieldMax = 0;
                amount = overflow;
            } else { if (target.hitFlash !== undefined) target.hitFlash = 6; return; }
        } else if (element === 'flux') {
            // flux: damage blocked, status effects applied by caller land anyway
            return;
        } else {
            target.shieldAmount -= amount;
            if (target.shieldAmount <= 0) { target.shielded = false; target.shieldAmount = 0; target._shieldMax = 0; }
            return;
        }
    }
    if (target.defenseShredded > 0 && !fixed) amount *= 1 / (target.defenseShredFactor||0.5);
    // DEFENSE, for every unit (js/levels.js defenseMult): its DEF against the
    // attacker's level. It was followers only, as 10 / (10 + DEF × 0.6) — the
    // same numbers at level 5.
    if (fixed) { /* a set amount: no defense */ }
    else if (typeof defenseMult === "function") amount *= defenseMult(target, source);
    else if (target.isFollower && target.stats && target.stats.defense) amount *= 10 / (10 + target.stats.defense * 0.6);
    // THE CAP (docs/COMBAT.md COMBAT.hitCap): no single hit takes more than this share of one of your units' max health, so every one of them survives at least three hits of anything.
    const _mine = target.team === "green" && target.isFollower;
    if (_mine && typeof COMBAT !== "undefined") amount = Math.min(amount, (target.maxHealth || 20) * COMBAT.hitCap);
    let dmg = !fixed && !isReflected && typeof diceKitCap === "function" ? diceKitCap(target, amount) : amount;   // (ONE ROOM DEEPER)
    if (target.perk && !fixed) {
        const pk = PERKS[target.perk];
        if (pk && pk.modifyIncomingDamage) dmg = pk.modifyIncomingDamage(target, dmg, source);
    }
    // EQUIP CARDS (js/cards.js, the Series 2 abilities): a follower of yours that an enemy hits may block it whole (SHELL BLOCK) or take less of it (ABSORB)
    if (!fixed && target.isFollower && target.team === "green" && target.cards && typeof equipOnHurt === "function") dmg = equipOnHurt(target, dmg, source);
    if (target.jellyShield && dmg > 0 && typeof jellyShieldTake === "function") dmg = jellyShieldTake(target, dmg, source);   // the Jelly Ram's shield takes it first (js/elements.js)
    if (target._cbFirm && typeof cardBattleFirm === "function") dmg = cardBattleFirm(target, dmg);   // (STAND FIRM: not below 1)
    if (target._cbPlot && typeof vaultPlotCap === "function") dmg = vaultPlotCap(target, dmg);   // (PLOT ARMOR: its last health never goes: js/vaultcards.js)
    if (target.isFollower === true && typeof cubeInsured === "function") dmg = cubeInsured(target, dmg);
    if (typeof circuitTutorialSpare === "function") dmg = circuitTutorialSpare(target, dmg);   // (THE CIRCUIT'S TUTORIAL: nobody of yours falls in a Carrier's lesson match, nor its last egg before the lesson is taught: js/circuittutorial.js)   // (INSURANCE, the Gambler's option: this round it is left at 1 health instead of falling: js/cubeoptions.js)
    if (source && !isReflected && !fixed && typeof gearGuard === "function") { const _g = gearGuard(target, source, dmg); if (_g) { gearGuarded(_g, () => applyDamage(_g, _raw, source, element, isReflected, fixed, hit)); return; } }   // (BODYGUARD, gear: the one beside it takes the hit that would knock it out, js/gearpieces.js)
    const _before = target.health;
    if (source && !isReflected && !_held && amount > 0 && typeof sfxHit === "function") { if (dmg > 0) sfxHit(source, element, hit); else sfxStopped(); }   // (AN ATTACK LANDS: its sound, js/sfx.js)
    target.health -= dmg;
    if (target._comboPend && dmg > 0 && typeof statusComboLand === "function") statusComboLand(target, source);   // (A COMBO landed: its word and its flash, js/combat.js)
    if (typeof noteHit === "function") noteHit(target, _before);   // the bar's pale segment shows the hit's size (js/combat.js)
    if (source && !isReflected && dmg > 0 && source.element === "blossom" && typeof elementMend === "function") elementMend(source);   // BLOOM's MEND: the most hurt of yours nearby is healed a little (js/elements.js)
    if (source) target.lastAttacker = hitSource(source);   // (the player's hit: the player itself)
    if (source && !isReflected && dmg > 0 && typeof comboHurt === "function") comboHurt(target, source);   // (GROUND's job, hit where it stands: js/combos.js)
    if (source && !isReflected && dmg > 0 && typeof cardHurt === "function") cardHurt(target);   // (WARRANTY: whoever a guard card guarded was hit, js/cardburn.js)
    if (source && !isReflected && dmg > 0 && typeof cardBattleOpenStance === "function") cardBattleOpenStance(target, source);   // (OPEN STANCE: each landed hit pays)
    if (source && !isReflected && typeof resultsBlow === "function") resultsBlow(target, source, dmg, _open, fixed);   // (THE PAGE AFTER A BATTLE counts it: js/results.js)
    if (source && !isReflected && dmg > 0 && typeof cardBattleHurt === "function") cardBattleHurt(target, source, dmg, element, hit);
    if (source && !isReflected && dmg > 0 && typeof cardBattleLogHit === "function") cardBattleLogHit(target, source, dmg);   // CARD BATTLES: THE BATTLE LOG (js/cardbattle.js)   // CARD BATTLES: each creature's tally of who has hurt it most (js/cardbattle.js §2.46)
    if (source && source.isFollower === true && !isReflected && dmg > 0 && source.team !== target.team && typeof equipTacticNote === "function") equipTacticNote(source, target);   // (who has hit it this round: FOLLOW-UP)
    if (source && !isReflected && !fixed && dmg > 0 && typeof diceKitHurt === "function") diceKitHurt(target, source, dmg, _raw, element, hit);   // (THE DICE KITS: what a blow that landed sets off, js/dicekits.js)
    if (_cm) cardBattleModHit(source, target, _cm, _raw);   // (HEAVY BLOW's push; the twist is spent)
    if (typeof teamworkHit === "function" && source && !isReflected) teamworkHit(source, target, amount);   // (GRUDGE HEAVY's 2nd card: thrown back: js/teamwork.js)
    if (_cm && _cm.tap > 0 && typeof coTapHit === "function") coTapHit(source, target, _cm, _raw, element, hit);   // (DOUBLE TAP: js/companycards.js)
    if (typeof target.hitFlash !== "undefined") target.hitFlash = 6;
    if (typeof target.hitStun  !== "undefined") target.hitStun  = 6;
    // ── DAMAGE TICKER ───────────────────────────────────────── an enemy's hit in its element's colour; one of yours, red with a minus (COMBAT.numbers.ally). Anchored to the unit (a world text, js/drops.js).
    const _foe = target.team === "red";
    if (source && !isReflected && dmg >= 1 && (_foe || (typeof COMBAT !== "undefined" && COMBAT.numbers.ally))) {
        const _dcol = !_foe ? "#ff7a7a"
                    : element === "fire"     ? "#ff8844"
                    : element === "electric" ? "#ffff55"
                    : element === "ice"      ? "#aaeeff"
                    : element === "flux"     ? "#dd88ff"
                    : element === "core"     ? "#44ffcc"
                    : element === "toxic"    ? "#88ff44"
                    : "#ffcc88";
        floatingTexts.push({ world: true, x: target.x + (Math.random() - 0.5) * 0.3, y: target.y + (Math.random() - 0.5) * 0.3, text: (_foe ? "" : "\u2212") + Math.round(dmg), color: _dcol, size: _foe ? 14 : 13, life: 36, vy: -0.03 - Math.random() * 0.012 });
        if (typeof battleNumberTag === "function") battleNumberTag(floatingTexts[floatingTexts.length - 1], target, source, hit, _share);
        if (typeof cardBattleNumberTag === "function") cardBattleNumberTag(floatingTexts[floatingTexts.length - 1], target, dmg);   // CARD BATTLES: its number pops, flies into its health bar and cuts it (js/cardbattle.js)   // the battle view: whom it hit, its face, the blow's way, the bonus in it (js/battleview.js)
    }
    if (typeof target.onHit    === "function")  target.onHit(source);
    if (dmg > 0 && target._rkHid && typeof rockOut === "function") rockOut(target);   // (JUST A ROCK: being hurt brings AMBERLASH out, js/rockmoves.js)
    if (source && !isReflected && !fixed && dmg > 0 && source.evolved === "grindstone" && typeof rockChewed === "function") rockChewed(source, hit);   // (CHEWS ITS ARMOR BACK)
    if (source && !isReflected && dmg > 0 && target.evolved === "hydrastone" && typeof soakAttackers === "function") soakAttackers(target, source);   // SOAKS ATTACKERS (the Hydra Stone's ability, js/evolution.js; docs/WATER-LINE.md stage 3): the enemy that hit it is SOAKED
    if (source && !isReflected && dmg > 0 && target.burning > 0 && source.evolved === "embercowl" && typeof passivesWildfire === "function") passivesWildfire(source, target);   // (WILDFIRE, EMBER HOOD's: a blow of its on one ALREADY BURNING, before this blow's own burn: js/passives.js)
    if (source && !isReflected && !fixed && dmg > 0 && hit && hit.which === "main" && source.isFollower && typeof primaryStatusOnHit === "function") primaryStatusOnHit(source, target);
    // ── BEETLE REFLECT — returns the same damage to attacker, no amplification ──
    if (target.reflectDamage && source && !source.dead && !isReflected) {
        applyDamage(source, dmg, target, null, true);
        floatingTexts.push({ world: true, x:target.x, y:target.y, text:"REFLECT", color:"#cc88ff", life:35, vy:-0.05 });
    }
    // EQUIP CARDS (js/cards.js): an effect on the hit, from a follower of yours that landed it, or the Mutator's clone in a Mage's aura (not a reflected hit, not a set amount: a burn's or a cloud's own tick has no attacker, so no card answers it)
    if (source && source.team === "green" && source.isFollower && (source.cards || source._aura) && !isReflected && !fixed && dmg > 0 && typeof equipOnHit === "function") equipOnHit(source, target, Math.min(dmg, _before));
    if (target.mudpup && !isReflected && !fixed && source && typeof mudpupHurt === "function") mudpupHurt(target, Math.max(0, _before - target.health), source);   // (HIT HARD, THE BIG MUD PUP BURPS: js/mudpup.js)
    if (target.showcaseDummy) { target._scHitAt = typeof frame !== "undefined" ? frame : 0; target._scHitFrom = source && Number.isFinite(source.x) ? [source.x, source.y] : null; if (target.health < target.maxHealth) target.health = target.maxHealth; }   // THE CATALOG'S DUMMY never falls; its wobble (js/showcase.js, view3d/gameview.js)
    if (source && !isReflected && dmg > 0 && target.isFollower === true && target.cards && typeof equipTacticSpiked === "function") equipTacticSpiked(target, source, dmg);   // (SPIKED PLATING: a close hit, a quarter of it back: js/cards.js)
    if (target.health <= 0) {
        target.health = 0; target.dead = true; if (typeof sfxKo === "function") sfxKo();
        if (source && typeof cardBattleFelled === "function") cardBattleFelled(target, source);   // (ON A ROLL's knockout, DEAD MAN'S SWITCH: js/cardbattle.js)
        // DEFEATED, over it (docs/COMBAT.md): in its side's colour
        if (typeof COMBAT !== "undefined" && COMBAT.defeatText > 0 && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "DEFEATED", color: target.team === "green" ? "#19e6c1" : "#ff8a6a", size: 11, life: COMBAT.defeatText, vy: -0.015 });
        // ── ULTIMATE KILL BONUS ───────────────────────────────
        if (source && source.isFollower && source.team === "green" && (typeof followerUltCharges !== "function" || followerUltCharges(source))) {   // (no Ultimate, no charge: build 2026-11-09b)
            if (typeof source.ultimateCharge !== "number") source.ultimateCharge = 0;
            const _killUltGain = 20;
            source.ultimateCharge = Math.min(100, source.ultimateCharge + _killUltGain);
        }
    }
    // ── ULTIMATE CHARGE GAIN ──────────────────────────────
    if (source && source.isFollower && source.team === "green" && !target.dead && (typeof followerUltCharges !== "function" || followerUltCharges(source))) {
        if (typeof source.ultimateCharge !== "number") source.ultimateCharge = 0;
        const _hitUltGain = 3;
        source.ultimateCharge = Math.min(100, source.ultimateCharge + _hitUltGain);
    }
}

function applyElementalDamage(target, amount, source, element, hit) {
    if (!target || target.dead) return;
    if (target.isHazardTarget) { if (typeof hazardTargetHit === "function") hazardTargetHit(target); return; }   // a flask locked as a target (js/hazards.js): whatever hits it sets it off
    // A hit that says what it is (js/damage.js) gets a word for each of its parts there; one that does not keeps the old WEAK! / RESIST for the element.
    if (!hit) {
        const mult = getElementMultiplier(element, target.elements || target.element);
        if (mult > 1) floatingTexts.push({world:true,x:target.x,y:target.y,text:'WEAK!',color:'#ffcc00',life:40,vy:-0.04});
        else if (mult < 1) floatingTexts.push({world:true,x:target.x,y:target.y,text:'RESIST',color:'#88aaff',life:40,vy:-0.04});
    }
    // The multiplier itself is applied inside applyDamage.
    applyDamage(target, amount, source, element, false, false, hit || null);
}

// ──────────────────────────────────────────────────────
//  THE PLAYER'S ULTIMATE — one bar, spent on the whole army
// ──────────────────────────────────────────────────────
function armySurgeActive() { return armySurgeTimer > 0; }
function playerUltimateReady() { return playerUltimate >= PLAYER_ULT_MAX; }

// Everything the army is made of: your followers. The player is
// not in actors[] and is deliberately not included — the surge is what the bar
// buys for the squad, not a personal buff.
function armyUnits() {
    return actors.filter(a => !a.dead && a.team === "green" && a.isFollower);
}

function chargePlayerUltimate(amount) {
    if (!(amount > 0)) return false;
    // No charging while it is running. Otherwise a surge that wins a fight
    // pays for the next one, and the bar never reads as a cost.
    if (armySurgeTimer > 0) return false;
    if (playerUltimate >= PLAYER_ULT_MAX) return false;
    const was = playerUltimate;
    playerUltimate = Math.min(PLAYER_ULT_MAX, playerUltimate + amount);
    if (was < PLAYER_ULT_MAX && playerUltimate >= PLAYER_ULT_MAX) {
        floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 110,
            text: "ULTIMATE READY \u2014 TAP THE BAR", color: "#ffdd44",
            life: 220, vy: -0.16, size: 15 });
    }
    return true;
}

// Spends the bar. Returns true only if it actually fired, so the caller can
// tell a real discharge from a tap on an unfilled bar.
function fireArmySurge() {
    if (armySurgeTimer > 0) {
        floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 90,
            text: "SURGE ALREADY RUNNING", color: "#ffdd44", life: 80, vy: -0.2, size: 12 });
        return false;
    }
    if (!playerUltimateReady()) {
        floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 90,
            text: "ULTIMATE " + Math.floor(playerUltimate) + "%", color: "#f88",
            life: 90, vy: -0.2, size: 12 });
        return false;
    }
    playerUltimate = 0;
    armySurgeTimer = ARMY_SURGE_FRAMES;

    const units = armyUnits();
    for (const a of units) {
        if (typeof healUnit === "function") healUnit(a, a.maxHealth - a.health); else a.health = a.maxHealth;
        // WILL is what gates a follower's real attacks — on empty they fall
        // back to a quarter-strength poke, so refilling it is most of the
        // "powered up".
        if (a.stats && typeof a.currentWill === "number") a.currentWill = a.stats.will;
        // And their own ultimates come online, which is the existing
        // double-tap system rather than a new one.
        if (typeof a.ultimateCharge === "number" && (typeof followerUltCharges !== "function" || followerUltCharges(a))) a.ultimateCharge = 100;
        if (typeof elementEffects !== "undefined") {
            elementEffects.push({ type: "impact", x: a.x, y: a.y,
                                  color: "#ffdd44", radius: 0.9, life: 26 });
        }
    }
    floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 100,
        text: "ARMY SURGE \u2014 " + units.length + (units.length === 1 ? " UNIT" : " UNITS"),
        color: "#ffdd44", life: 200, vy: -0.2, size: 17 });
    if (typeof shake !== "undefined") shake = Math.max(shake, 7);
    return true;
}

// ── The siphon ─────────────────────────────────────────
// One wisp per follower per SIPHON_INTERVAL, and the charge lands when the wisp
// does. Emission is staggered by a per-follower timer seeded at random, so a
// squad does not pulse in unison — ten followers firing on the same frame reads
// as a strobe rather than a trickle.
// Near enough to draw from. Squared, so there is no square root on a path that
// runs for every unit every frame. One predicate, used by both the tick and
// siphonableUnits(), so the rule cannot be stated twice and drift.
function inSiphonRange(a) {
    const dx = a.x - player.x, dy = a.y - player.y;
    return dx * dx + dy * dy <= SIPHON_RANGE * SIPHON_RANGE;
}

// The units the siphon can actually reach. Distinct from armyUnits(), which is
// the WHOLE army and is what a surge lifts — the surge is not range-gated.
function siphonableUnits() {
    return armyUnits().filter(inSiphonRange);
}

function siphonTick() {
    // Written as one pass with no intermediate arrays and no square root: it
    // runs for every unit on every frame.
    //
    // Nothing is drawn from the squad mid-surge — the bar is spent, and a surge
    // paying for the next one would stop the bar reading as a cost — nor once
    // the bar is full, nor with the switch off. But the in-range count is
    // tallied regardless, because the HUD needs it to explain a stalled bar.
    const canDraw = siphonEnabled && armySurgeTimer <= 0 && playerUltimate < PLAYER_ULT_MAX;
    let inRange = 0;
    for (const a of actors) {
        if (a.dead || a.team !== "green") continue;
        if (!a.isFollower) continue;
        if (!inSiphonRange(a)) continue;
        inRange++;
        if (!canDraw) continue;
        if (a._siphonTimer === undefined) {
            // Random phase, so the first wave of wisps is spread out too.
            a._siphonTimer = Math.floor(Math.random() * SIPHON_INTERVAL);
        }
        // Out-of-range units never reach here, so their timer does not tick
        // down while they are away: nothing accrues in absentia.
        if (--a._siphonTimer > 0) continue;
        a._siphonTimer = SIPHON_INTERVAL;
        siphonWisps.push({ ax: a.x, ay: a.y, t: 0, seed: (Math.random() * 1e6) | 0 });
    }
    _siphonInRange = inRange;
    // Wisps already in flight always land — they were paid for.
    _advanceSiphonWisps();
}

// Wisps travel toward wherever the player IS, not where they were when it left,
// so the trickle follows you rather than aiming at a stale point.
function _advanceSiphonWisps() {
    for (let i = siphonWisps.length - 1; i >= 0; i--) {
        const w = siphonWisps[i];
        w.t += 1 / SIPHON_TRAVEL;
        if (w.t < 1) continue;
        siphonWisps.splice(i, 1);
        chargePlayerUltimate(SIPHON_PER_WISP);
    }
}

// The switch. Wisps already in flight are left alone; they have been paid for
// and dropping them mid-air would look like a glitch.
function toggleSiphon() {
    siphonEnabled = !siphonEnabled;
    floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80,
        text: siphonEnabled ? "SIPHON ON" : "SIPHON OFF",
        color: siphonEnabled ? SIPHON_COLOUR : "#8899aa", life: 100, vy: -0.25, size: 12 });
    return siphonEnabled;
}

// A wisp is a few pixels of jagged static, drawn along the line from the
// follower it left to the player. Deliberately small: the brief was "not crazy,
// just a little wisp", and at roughly eight canvas operations each with about
// three in flight at a time it costs nothing measurable.
function drawSiphonWisps() {
    if (siphonWisps.length === 0) return;
    const cx = canvas.width / 2, cy = canvas.height / 2;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = SIPHON_COLOUR;
    ctx.lineWidth = 1;
    ctx.lineCap = "round";
    for (const w of siphonWisps) {
        // Ease toward the player so it accelerates in, like a discharge.
        const e = w.t * w.t;
        const wx = w.ax + (player.visualX - w.ax) * e;
        const wy = w.ay + (player.visualY - w.ay) * e;
        const dx = wx - player.visualX, dy = wy - player.visualY;
        const px = isoDX(dx, dy) + cx;
        const py = isoDY(dx, dy) + cy + TILE_H - 14 - 10 * (1 - w.t);
        // Brightest in the middle of the trip, so it does not pop in or out.
        ctx.globalAlpha = 0.30 + 0.45 * Math.sin(Math.PI * w.t);
        // Laid ALONG the direction of travel, with the jitter perpendicular to
        // it, so the wisp points where it is going. Drawn straight up it read as
        // a static fleck rather than something cycling in to the player.
        // The player is always at the centre of the screen, so that IS the target.
        const tx = cx, ty = cy + TILE_H - 14;
        let ux = tx - px, uy = ty - py;
        const ul = Math.hypot(ux, uy) || 1;
        ux /= ul; uy /= ul;
        const nx = -uy, ny = ux;             // perpendicular
        // Three short segments, jittered off the seed so no two look alike.
        let s = w.seed ^ ((frame * 2654435761) | 0);
        const rnd = () => { s = (s * 1103515245 + 12345) | 0; return ((s >>> 16) & 255) / 255 - 0.5; };
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let k = 1; k <= 3; k++) {
            const along = k * 4;
            const off   = rnd() * 6;
            ctx.lineTo(px + ux * along + nx * off, py + uy * along + ny * off);
        }
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function tickArmySurge() {
    if (armySurgeTimer <= 0) return;
    armySurgeTimer--;
    if (armySurgeTimer === 0) {
        floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 90,
            text: "SURGE SPENT", color: "#8899aa", life: 120, vy: -0.16, size: 12 });
    }
}



// `type`: the role it is made as (FOLLOWER_TYPES, js/species.js); none is a draw, as a follower found in the world is.
function spawnFollowerAtCrystal(element, type, rival) {   // (rival: a robot's form, js/circuit.js: made on the red side, in none of your lists, and returned)
    if (!element) { const pool = [...unlockedElements].filter(e => e !== "none" && !(ELEMENTS.find(x => x.id === e) || {}).unfound); element = pool[Math.floor(Math.random()*pool.length)] || "fire"; }   // (NO ELEMENT is asked for by name, never drawn; nor is WATER yet, `unfound`: js/config.js)
    const def         = NPC_TYPES["virus"];
    const personality = personalityForType(type);
    const stats       = applyPersonality(personality);
    const role        = assignRole(stats);
    const npc = {
        type:"virus", element, x:crystal.x, y:crystal.y,
        team:"green",
        health: stats.hp,
        maxHealth: stats.hp,
        moveSpeed: def.moveSpeed + (stats.speed - 10) * 0.001,
        power: stats.attack,
        stats, personality, role,
        currentResonance: 0,
        currentWill: stats.will,
        ultimateCharge: 0,
        walkCycle:0, moveCooldown:0,
        stance:"follow", isFollower:true, isHealing:false,
        hitFlash:0, dead:false,
        combatTrait:  null, naturalTrait: null,   // (the traits are gone: js/traits.js, build 2026-11-14f)
        perk:         null   // (the perks are gone: js/traits.js, build 2026-11-14e)
    };
    if (typeof followerUid === "function") followerUid(npc);
    // Its level: a recruit's (js/levels.js recruitLevel).
    if (typeof initFollowerLevel === "function") initFollowerLevel(npc, { level: recruitLevel() });
    actors.push(npc);
    if (rival) { npc.team = "red"; npc.isRival = true; if (typeof energyStart === "function") energyStart(npc, element); return npc; }   // (THE CIRCUIT: never yours, js/circuit.js)
    followers.push(npc);
    // ITS ENERGY SLOT (docs/ENERGY-CARDS.md; js/energy.js): made of an element, it comes with that element's energy card in its slot, free (not from your stock): a bred egg, the starting squad, a test squad;
    // made as "none" (a recruit: js/clone.js), its slot is empty and it has no element until you give it a card
    if (typeof energyStart === "function") energyStart(npc, element);
    followerByElement[npc.element] = followerByElement[npc.element]||[];
    followerByElement[npc.element].push(npc);
    if (typeof partyAdmit === "function") partyAdmit(npc);   // the facility: the squad takes it if it has room, else it is posted where it is (js/party.js)
    return npc;   // (the WATER code's egg is told it: js/redeem.js)
}

// RE-ROLL: send a follower back to the Crystal to be made again (the old phone roster's RE-ROLL, js/commandcenter.js; on an iPad or a computer nothing offers it since 2026-12-27: off the roster on 2026-12-12, off the long-press ring that day, the owner's both). It keeps what it IS, its type and its element ("they have their class already"); what is made
// again is its personality (within the type), its stats, its traits and its perk. A ghost-phage is summoned, not recruited, so it has nothing to re-roll.
function canRerollFollower(actor) {
    return !!actor && !actor.dead && actor.team === 'green' && actor.isFollower && !actor.ghostphageLife && !actor.returningToCrystal;
}
// The follower leaves every list and walks home as a fresh recruit: the arrival block in updateNPC (js/npc.js) rolls an identity for an actor with no personality, so clearing the identity fields is the whole re-roll.
function startFollowerReroll(actor, quiet) {
    if (!canRerollFollower(actor)) return false;
    if (typeof breakBond === "function") breakBond(actor);   // re-made: someone new, unbonded
    actor.job = null; actor.stance = 'follow'; actor.post = null; actor._patrol = null;   // (a room it held is let go)
    const fi = followers.indexOf(actor); if (fi >= 0) followers.splice(fi, 1);
    const list = followerByElement[actor.element]; if (list) { const li = list.indexOf(actor); if (li >= 0) list.splice(li, 1); }
    actor.isFollower = false; actor.returningToCrystal = true;
    actor.wantType = typeof FOLLOWER_TYPES !== "undefined" && FOLLOWER_TYPES[actor.role] ? actor.role : null;   // (the arrival block makes it that type, and keeps the element)
    actor.keepElement = actor.element;
    actor.personality = null; actor.combatTrait = null; actor.naturalTrait = null; actor.perk = null; actor.convertFlash = 20;
    delete actor.hp0; delete actor.bred;   // someone new: not the one that was bred (js/breeding.js)
    if (typeof equipClear === "function") equipClear(actor);   // someone new: its equip card slots are empty (js/cards.js)
    if (!quiet) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: 'RE-ROLLING AT THE CRYSTAL', color: '#0df', life: 100, vy: -0.25, size: 12 });
    return true;
}

// ─────────────────────────────────────────────────────────
//  SQUAD COMMAND POOL
// ─────────────────────────────────────────────────────────
// `withHeld`: the facility's COME (js/mixtool.js mixToolComePool), the way back from HOLD, reaches the followers holding rooms as well as the squad.
function getCommandPool(withHeld) {
    // CARDS SELECTED in the Command Center (js/commandcenter.js): the selection IS the command pool while any of it is alive.
    if (typeof selectedUnits !== "undefined" && selectedUnits.size) { const sel = [...selectedUnits].filter(a => a && !a.dead && a.team === "green"); if (sel.length) return sel; }
    // The facility (js/party.js): the orders reach the SQUAD, not the followers holding rooms (select those in the roster to order them); COME reaches them too.
    const live = typeof partyOn === "function" && partyOn() && !withHeld ? (a => !a.dead && !a.post) : (a => !a.dead);
    if (squadMode === "all" || (typeof hudCorners === "function" && hudCorners())) return followers.filter(live);   // (the corners layout has no element picker: the orders reach the whole squad, or the cards that are picked, above)
    if (selectedRole)        return followers.filter(a => live(a) && a.role === selectedRole);
    return (followerByElement[player.selectedElement] || []).filter(live);
}

function rebuildFollowerTable() {
    ELEMENTS.forEach(el => {
        if (!followerByElement[el.id]) followerByElement[el.id]=[];
        followerByElement[el.id].length=0;
    });
    followers.forEach(a => {
        if (!a.element) return;
        if (!followerByElement[a.element]) followerByElement[a.element]=[];
        followerByElement[a.element].push(a);
    });
}
