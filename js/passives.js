// FOLLOWER PASSIVES (the owner, 2026-12-23: the vetted package, "update the evolution room to display current
// abilities"; docs/PASSIVES.md). Always-on form abilities in card battles, both sides (a robot's forms too).
// No information passives. FORM_PASSIVES is the one registry the evolution room, INFO and the battle plate
// read; a form with no entry has none and is shown as PASSIVE · NONE. The hooks live in js/cardbattle.js,
// js/techsecond.js, js/helpers.js, js/npc.js and js/circuitcards.js and call in here.
// Numbers the owner left open, chosen here and stated in docs/PASSIVES.md: Jelly Ram +25% for a round;
// Rotshard bomb 2x a basic hit (Ultimate-level), enemies only, radius 2, at the end of the 3rd round after
// it is set; Blight thread 2 turns, crossing it POISONED 1 turn + SLOWED 1 turn; Dust Feeler TREMOR SENSE:
// enemies ending a MOVE within 2 hexes are SLOWED 1 turn (once each a round); WILDFIRE, EMBER HOOD's (its blow on a
// BURNING enemy spreads the burn to the enemies beside it: below; EMBER PICKUP, its fire-energy pickup on the floor, Removed 2026-12-27).
const FORM_PASSIVES = {
    quillstone: [{ name: "HOT TEMPER", rule: "The less health it has left, the harder it hits: up to 50% harder when it is nearly down." }],
    maw: [{ name: "COLD SNAP", rule: "Enemies next to it when the round begins MOVE 1 hex fewer that round (never under 1). With SLOWED, only the worse of the two counts." }],
    rimestar: [{ name: "PERMAFROST AIM", rule: "Its attacks on a SLOWED enemy skip the INTELLIGENCE roll: moving does not dodge it." }],
    igloo: [{ name: "SPARE BRICKS", rule: "It patches itself with bricks from its own GLACIER WALL: if it is next to the wall when a round begins, it heals 8% of its health." }],
    mimic: [{ name: "ECHO STEP", rule: "MOVE 3 hexes. If its MOVE ends next to an enemy, it swaps order slots with that enemy once a round: it moves before that enemy acts." }],
    voidstar: [{ name: "EVENT SHADOW", rule: "An enemy that attacked it last round and missed, or was blocked, is GLITCHED this round." }],
    gooproxy: [{ name: "SPLIT ATTENTION", rule: "The first attack each round on an ally next to it rolls INTELLIGENCE, even if that ally did not move." }],
    embercowl: [{ name: "WILDFIRE", rule: "Every attack of its that lands on an enemy that is already BURNING spreads the fire: every enemy standing beside that one is BURNING too." }],   // (WILDFIRE, the owner, 2026-12-27, in place of EMBER PICKUP: below)
    thermite: [{ name: "DEEP BURROW", rule: "Next to its own THERMAL VENT it counts as BLOCKING for free. Its BLOCK stops 65% of blockable damage instead of half." }],
    electroskink: [{ name: "RUNNING CURRENT", rule: "The more energy it has, the faster it is: each energy on it, up to 3, lets its MOVE go 1 hex farther and has it act earlier." }],
    thunderhead: [{ name: "GROUNDING ROD", rule: "The first electric energy that would lapse on any ally each round moves to it instead (once a round)." }],
    hovershell: [{ name: "CONDUCTIVE SKIN", rule: "Allies next to it treat electric energy as matching for the +10% Secondary/Ultimate bonus, whatever their element (total bonus still capped at +30%)." }],
    jellyram: [{ name: "JELLY BODY", rule: "Knockback and pushes do not move it. A push that tries makes its attacks 25% stronger for one round." }],
    hornshell: [{ name: "ECHO PULSE RECHARGE", rule: "ECHO PULSE recharges 1 round after it is cast (it used to be ready every round)." }],
    hammerslug: [{ name: "GOO ECONOMY", rule: "Its shield goo lasts 1 extra turn if an ally is next to the goo at the round's end (once per goo)." }],
    seeper: [{ name: "PRESSURE VALVE", rule: "A second stack of a status it already has vents instead: enemies next to it gain that status for 1 turn, and it gains nothing." }],
    rotshard: [{ name: "DECOY BOMB", rule: "Its ROTTEN DECOY explodes at the end of the 3rd round after it is set: Ultimate-level damage (2x a basic hit) to enemies within 2 hexes. Destroying the decoy first stops the blast. The timer and blast ring show on the floor." }],
    blightspider: [{ name: "THREAD TRIP", rule: "It lays a poison thread on every hex it moves through (2 turns). An enemy crossing the thread is POISONED and SLOWED for 1 turn. Its TOXIC THREAD trail works the same way." }],
    dustjaw: [{ name: "ANCHORED AMBUSH", rule: "Nothing can push or pull it. If it did not move this round, its BITE also applies SLOWED for 1 turn." }],
    adobe: [{ name: "BRICK ARMOUR · HIGH GROUND", rule: "Physical hits hurt it less. If it did not move this round, its GRAVEL ignores BLOCK's halving (the physical part)." }],
    dustfeeler: [{ name: "BURIED · TREMOR SENSE", rule: "Attacks from far away hurt it less. Enemies ending a MOVE within 2 hexes of it are SLOWED for 1 turn (once each a round)." }],
    hydrastone: [{ name: "SOAKS ATTACKERS · UNDERCURRENT", rule: "An enemy whose hit lands on it is SOAKED. Enemies it pushes move 1 extra hex if the landing hex is free." }],
    tidestrider: [{ name: "RAIN DANCER", rule: "Its hits on a soaked enemy land harder." }],
    divepod: [{ name: "SONAR PING · PRESSURE SEAL", rule: "Now and then it marks the nearest enemy so your side hits it harder. Its MURK also blocks enemy tactic-card targeting lines through it." }],
    sundew: [{ name: "NECTAR DRIP", rule: "An ally ending a MOVE next to it heals 1 (once per ally a round)." }],
    shrub: [{ name: "BRAMBLE LINE", rule: "An enemy crossing a hex next to it during a MOVE loses 1 hex of that move (once per enemy)." }],
    coralcrab: [{ name: "ROOTED GROUND", rule: "Allies next to it cannot be pushed." }],
    // THE METAL LINE (js/metalmoves.js; docs/METAL-LINE.md §6): the names place-holders from the owner's words
    deadweight: [{ name: "BUILDS UP SPEED", rule: "Each hex it rolls itself makes its next attack 10% stronger, 50% at most. Counted fresh each turn it rolls; an attack uses it up." }],
    silverhood: [{ name: "OPENS WOUNDS", rule: "Every hit of its own does 30% more damage to an enemy that is BLEEDING." }],
    acceleratorbug: [{ name: "FRIENDS NEARBY ARE FAST", rule: "A friend that starts the round next to it moves 1 hex farther that round." }],
    // THE ROCK LINE (js/rockmoves.js; docs/ROCK-LINE.md §8): the names place-holders from the owner's words
    grindstone: [{ name: "CHEWS ITS ARMOR BACK", rule: "Each time it chews an enemy (its Basic, its teeth in BREATHE IN, its Ultimate) it heals 6% of its health." }],
    capstone: [{ name: "CRYSTAL CHARGES", rule: "A round without attacking stores a charge, 2 at most. Its next beam (Basic or Ultimate) is 50% stronger for each and uses them all." }],
    amberlash: [{ name: "JUST A ROCK", rule: "After a round without moving or attacking, enemies take it for a rock and cannot pick it as a target. Attacks that cover an area or a line still hit it. It comes out when it is hurt, moves or attacks. The last one of its side cannot hide." }],
};
function passiveOf(u) { const id = typeof u === "string" ? u : u && u.evolved; return (id && FORM_PASSIVES[id]) || null; }
function passiveText(u) { const P = passiveOf(u); return P ? P.map(p => p.name + ": " + p.rule).join(" ") : "PASSIVE · NONE"; }

const PASSIVES = { jellyMult: 1.25, bombMult: 2, bombRounds: 3, bombR: 2, threadTurns: 2, wildTurns: 2, emberCol: "#ff7a2a", threadCol: "#8dff4a", bombCol: "#ff4a1c", currentMax: 3, currentPace: 0.1, temper: 0.5, bricks: 0.08, bricksCol: "#39b6ff" };   // (current: RUNNING CURRENT, the energies that count and what each adds to its pace in the order; provisional)
const _ps = { cold: new Set(), shadow: [], splitUsed: new Set(), nectar: new Set(), tremor: new Set(), bramble: new Set(), wild: new Set(), venting: false };   /* (wild: the enemies WILDFIRE has been said for this round) */
function _psOn() { return typeof _cb !== "undefined" && _cb.phase === "on"; }
function _psSquad() { return typeof _cbSquad === "function" ? _cbSquad().filter(a => a && !a.dead && a.health > 0) : []; }
function _psFoes() { return (_cb.foes || []).filter(a => a && !a.dead && a.health > 0 && !_cb.out.has(a)); }
function _psAllies(u) { return _psSquad().indexOf(u) >= 0 ? _psSquad() : _psFoes().indexOf(u) >= 0 ? _psFoes() : []; }
function _psEnemies(u) { return _psSquad().indexOf(u) >= 0 ? _psFoes() : _psFoes().indexOf(u) >= 0 ? _psSquad() : []; }
function _psAdj(a, b) { return !!a && !!b && a !== b && typeof _cbHexDist === "function" && _cbHexDist(a, b) <= 1; }
function _psLog(u, words) { if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(u) + " · " + words, _psSquad().indexOf(u) >= 0 ? "you" : "foe"); }
function _psWord(u, text, col) { if (u && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y, text, color: col || "#ffe733", size: 12, life: 55, vy: -0.04 }); }
function _psMoved(u) { const s0 = _cb.sq0 && _cb.sq0.get(u); if (!s0) return false; const q = _cbSq(u); return cardHexKey(q[0], q[1]) !== s0; }

// round start (js/cardbattle.js _cbYourTurn, after the round count rises): COLD SNAP's snapshot, EVENT
// SHADOW lands, per-round marks clear, DEEP BURROW re-read
function passivesRoundStart() {
    if (!_psOn()) return;
    _ps.cold = new Set(); _ps.splitUsed.clear(); _ps.nectar.clear(); _ps.tremor.clear(); _ps.bramble.clear(); _ps.wild = new Set();
    for (const side of [_psSquad(), _psFoes()]) for (const u of side) if (u.evolved === "maw") for (const e of _psEnemies(u)) if (_psAdj(u, e)) { _ps.cold.add(e); _psLog(e, "COLD SNAP · MOVE −1"); }
    const due = _ps.shadow.filter(r => r.round === _cb.round - 1); _ps.shadow = _ps.shadow.filter(r => r.round >= _cb.round);
    for (const r of due) if (r.u && !r.u.dead && r.u.health > 0 && typeof _cbTcStatus === "function") { _cbTcStatus(r.u, "glitch", 1, r.by); _psLog(r.u, "EVENT SHADOW · GLITCHED"); _psWord(r.u, "GLITCHED", "#bb66ff"); }
    for (const side of [_psSquad(), _psFoes()]) for (const u of side) if (u.evolved === "quillstone") { const p = Math.round(passivesTemper(u) * 100); if (p > (_cb.round > 1 && u._psTemperSaid || 0)) { _psLog(u, "HOT TEMPER · +" + p + "% ATTACK"); _psWord(u, "HOT TEMPER +" + p + "%", PASSIVES.emberCol); } u._psTemperSaid = p; }   // (said as it grows, once a round)
    for (const side of [_psSquad(), _psFoes()]) for (const u of side) if (u.evolved === "igloo") passivesBricks(u);
    if (typeof metalRoundStart === "function") metalRoundStart();   // (FRIENDS NEARBY ARE FAST: js/metalmoves.js)
    passivesBurrowSync();
}
// RUNNING CURRENT (the owner, 2026-12-27: "There should be a creature that gets faster the more energy it has. You should figure out which one that is, and that should be its new passive"; the ELECTRO SKINK, in
// STATIC WAKE's place; docs/PASSIVES.md §1a): the energies on it now, of any element, at most currentMax; yours and a robot's form alike. Read live: energy spent or gone, it is slower again
function passivesCurrent(u) {
    if (!u || u.evolved !== "electroskink" || !_psOn()) return 0;
    const E = _cb.en && _cb.en.on ? _cb.en.on.get(u) : null, L = E && E.length ? E : typeof circuitEnergyOf === "function" ? circuitEnergyOf(u) : [];
    return Math.min(PASSIVES.currentMax, L.length);
}
function passivesPace(u) { return 1 + PASSIVES.currentPace * passivesCurrent(u); }   // (its place in the round's order: js/cardbattle.js cardBattleSpeedOf)
// MOVE hexes (js/cardbattle.js _cbTiles): Rift Mimic 3, RUNNING CURRENT +1 an energy, COLD SNAP −1 (worse-of with SLOWED)
function passivesTiles(u, n) {
    if (!_psOn() || !u || !(n > 0)) return n;
    if (u.evolved === "mimic") n = Math.max(n, 3);
    n += passivesCurrent(u);
    if (_ps.cold.has(u) && !(u.slowed > 0)) n = Math.max(1, n - 1);
    if (typeof metalTiles === "function") n = metalTiles(u, n);   // (FRIENDS NEARBY ARE FAST, FAST LANE: js/metalmoves.js)
    return n;
}
// BRAMBLE LINE: entering a hex next to an enemy Thornwhip costs an extra hex of the move, once per enemy
function passivesStepCost(u, x, y, used) {
    if (!_psOn() || !u || used) return 1;
    for (const e of _psEnemies(u)) if (e.evolved === "shrub") { const q = _cbSq(e); if (Math.hypot(q[0] - x, q[1] - y) < 1.2) return 2; }
    return 1;
}
// a hex entered on a walk (js/cardbattle.js _cbWalkTick): RUNNING CURRENT said, THREAD TRIP laying + crossing,
// BRAMBLE LINE said once
function passivesStep(u, c) {
    if (!_psOn() || !u || !c) return;
    if (typeof rockStep === "function") rockStep(u, c);   // (RING OF STONES: js/rockmoves.js)
    { const v = passivesCurrent(u); if (v && u._psCurR !== _cb.round) { u._psCurR = _cb.round; _psLog(u, "RUNNING CURRENT · +" + v + (v === 1 ? " HEX" : " HEXES")); _psWord(u, "RUNNING CURRENT", "#ffe733"); } }
    if (u.evolved === "blightspider" && typeof _tsZone === "function") { const k = cardHexKey(c[0], c[1]); const has = _ts.zones.some(Z => Z.k === "webthread" && Z.by === u && Z.left > 0 && Z.keys.has(k)); if (!has) _tsZone("webthread", [[c[0], c[1]]], u, PASSIVES.threadTurns); }
    if (typeof _ts !== "undefined") { const k = cardHexKey(c[0], c[1]);
        for (const Z of _ts.zones) { if (!(Z.left > 0) || !Z.keys.has(k)) continue;
            if ((Z.k === "webthread" || Z.k === "trail") && _psEnemies(Z.by).indexOf(u) >= 0 && u._psTripR !== _cb.round) { u._psTripR = _cb.round; if (typeof _cbTcStatus === "function") { _cbTcStatus(u, "poison", 1, Z.by); _cbTcStatus(u, "slow", 1, Z.by); } _psLog(u, "THREAD TRIP · POISONED · SLOWED"); _psWord(u, "THREAD TRIP", PASSIVES.threadCol); }
        } }
    if (!_ps.bramble.has(u)) for (const e of _psEnemies(u)) if (e.evolved === "shrub") { const q = _cbSq(e); if (Math.hypot(q[0] - c[0], q[1] - c[1]) < 1.2) { _ps.bramble.add(u); _psLog(u, "BRAMBLE LINE · −1 HEX"); break; } }
}
// a MOVE ended (walk arrival): NECTAR DRIP, TREMOR SENSE
function passivesMoveEnd(u) {
    if (!_psOn() || !u || u.dead) return;
    for (const a of _psAllies(u)) if (a !== u && a.evolved === "sundew" && _psAdj(a, u) && !_ps.nectar.has(u)) { _ps.nectar.add(u); if (u.health < u.maxHealth) { u.health = Math.min(u.maxHealth, u.health + 1); _psLog(u, "NECTAR DRIP · +1"); _psWord(u, "+1", "#7dff9a"); } }
    for (const e of _psEnemies(u)) if (e.evolved === "dustfeeler" && _cbHexDist(e, u) <= 2 && !_ps.tremor.has(u)) { _ps.tremor.add(u); if (typeof _cbTcStatus === "function") _cbTcStatus(u, "slow", 1, e); _psLog(u, "TREMOR SENSE · SLOWED"); _psWord(u, "SLOWED", "#ffcf73"); }
    passivesBurrowSync();
}
// DEEP BURROW: a Thermite next to its own vent counts as BLOCKING (free); leaving the vent ends only the
// burrow's block, never a BLOCK it ordered
function passivesBurrowSync() {
    if (!_psOn() || typeof _ts === "undefined") return;
    for (const u of _psSquad().concat(_psFoes())) { if (u.evolved !== "thermite") continue;
        const near = _ts.zones.some(Z => Z.k === "vent" && Z.by === u && Z.left > 0 && Z.hexes.some(h => Math.hypot(h[0] - _cbSq(u)[0], h[1] - _cbSq(u)[1]) < 1.2));
        if (near && !u._cbBlock) { u._cbBlock = true; u._psBurrow = true; _psLog(u, "DEEP BURROW · BLOCKING"); }
        else if (!near && u._psBurrow) { u._cbBlock = false; u._psBurrow = false; } }
}
// the rolls (js/cardbattle.js _cbRolls): PERMAFROST AIM skips INTELLIGENCE vs SLOWED; SPLIT ATTENTION
// forces it on the first attack on an ally next to a Goo Proxy; EVENT SHADOW records a miss on a Voidstar
function passivesRolls(u, t, moved) {
    let force = false, skip = false;
    if (u && u.evolved === "rimestar" && t && t.slowed > 0) skip = true;
    if (t && !moved) for (const a of _psAllies(t)) if (a !== t && a.evolved === "gooproxy" && _psAdj(a, t) && !_ps.splitUsed.has(a)) { _ps.splitUsed.add(a); force = true; _psLog(t, "SPLIT ATTENTION · INTELLIGENCE ROLLS"); break; }
    return { force, skip };
}
function passivesMissed(u, t) { if (t && t.evolved === "voidstar" && u && _psEnemies(t).indexOf(u) >= 0) _ps.shadow.push({ u, by: t, round: _cb.round }); }
function passivesBlocked(u, t) { passivesMissed(u, t); }   // EVENT SHADOW: blocked counts as missed (js/cardbattle.js cardBattleBlockedAttack)
// WILDFIRE, EMBER HOOD's ability (the owner, 2026-12-27; in place of EMBER PICKUP, whose fire-energy pickup lay where its target stood for one more round: "it doesn't make sense though, because
// you can't plan it and it only lasts one's turn", "Now we just need to rework it I think"; by question box: "Stronger burning"; "No ball"; "Every attack that lands"; "It spreads"; its name,
// "WILDFIRE"; docs/CARD-BATTLES.md, the forms' abilities). Every attack of EMBER HOOD's that lands on an enemy ALREADY BURNING (before that blow's own burn) sets every enemy standing beside that
// one BURNING too: FIREBALL, HEXFIRE, each rock of METEOR RAIN; yours and a robot's alike. Said in the log once a round for each enemy it spreads from. THE AGENT'S, PROVISIONAL: the burn it
// spreads lasts `wildTurns` (2, as a card's burn); it does not jump on from those it reaches in the same blow.
function passivesWildfire(src, t) {
    if (!_psOn() || !src || src.dead || src.evolved !== "embercowl" || !t || !(t.burning > 0) || typeof _cbTcStatus !== "function") return 0;
    const foes = _psEnemies(src); if (foes.indexOf(t) < 0) return 0; let n = 0;
    for (const e of foes) { if (e === t || !_psAdj(t, e) || e.burning > 0) continue; if (_cbTcStatus(e, "burn", PASSIVES.wildTurns, src)) { n++; _psWord(e, "WILDFIRE", PASSIVES.emberCol); } }
    if (n && !(_ps.wild && _ps.wild.has(t))) { (_ps.wild = _ps.wild || new Set()).add(t); _psLog(src, "WILDFIRE \u00b7 THE FIRE SPREADS FROM " + _cbLogName(t) + " \u00b7 " + n + " MORE BURNING"); }
    return n;
}
function passivesAttackNote(u, target) { }   // (EMBER PICKUP's note, Removed 2026-12-27 with it: kept, empty, for its three callers in js/cardbattle.js)
function passivesSlotEnd(u) {
    if (typeof metalSlotEnd === "function") metalSlotEnd(u);   // (the hook's spikes, the knives' way back, the speed used up: js/metalmoves.js)
    if (typeof rockSlotEnd === "function") rockSlotEnd(u);   // (the teeth of BREATHE IN, the charges a beam used: js/rockmoves.js)
}
// PRESSURE VALVE (js/cardbattle.js _cbTcStatus, js/status.js primaryStatusOnHit): true when the status vented
const _PS_STATUS = { poison: t => t.poisoned > 0 || t.toxicWeakened > 0, slow: t => t.slowed > 0, glitch: t => t.glitched > 0, blind: t => t.blinded > 0, burn: t => t.burning > 0, bleed: t => t.bleeding > 0, soak: t => t.soaked > 0, stun: t => t.stunned > 0, shred: t => t.defenseShredded > 0 };
function passivesValve(t, kind, src) {
    if (!_psOn() || _ps.venting || !t || t.evolved !== "seeper" || !_PS_STATUS[kind] || !_PS_STATUS[kind](t)) return false;
    _ps.venting = true;
    try { for (const e of _psEnemies(t)) if (_psAdj(t, e) && typeof _cbTcStatus === "function") _cbTcStatus(e, kind, 1, t); } finally { _ps.venting = false; }
    _psLog(t, "PRESSURE VALVE · " + kind.toUpperCase() + " VENTED"); _psWord(t, "PRESSURE VALVE", "#8dff4a");
    return true;
}
// pushes (js/cardbattle.js cardBattlePush): JELLY BODY and ROOTED GROUND refuse, UNDERCURRENT adds a hex
function passivesPushRefuse(t, own) {
    if (!_psOn() || !t || own) return false;
    if (t.evolved === "jellyram") { t._psJellyUntil = _cb.round + 1; _psLog(t, "JELLY BODY · +25% ATTACK"); _psWord(t, "JELLY BODY", "#33e6c4"); return true; }
    for (const a of _psAllies(t)) if (a !== t && a.evolved === "coralcrab" && _psAdj(a, t)) { _psLog(t, "ROOTED GROUND · NOT PUSHED"); return true; }
    return false;
}
function passivesPushTiles(src, tiles, to) { return src && src.evolved === "hydrastone" && !to ? tiles + 1 : tiles; }   // UNDERCURRENT (pushes only, not pulls)
// SPARE BRICKS, the IGLOO SKATER's (the owner, 2026-12-28, of three offered and none: "Spare bricks"): a round beginning with it beside a hex of a GLACIER WALL of its own that still stands (js/techsecond.js; the walls are
// read before they count the round, so a wall left whole gives it three times) it heals `bricks` of its most, once however many walls it is beside. GREENHOUSE counts on it as on every heal. Either side's
function passivesBricks(u) {
    if (!u || u.evolved !== "igloo" || !_psOn() || typeof _ts === "undefined" || typeof healUnit !== "function" || !(u.health < u.maxHealth)) return 0;
    if (!_ts.zones.some(Z => Z.k === "wall" && Z.by === u && Z.left > 0 && Z.hexes.some(c => _psAdj(u, { x: c[0], y: c[1] })))) return 0;
    const got = healUnit(u, Math.max(1, Math.round(u.maxHealth * PASSIVES.bricks)), u); if (!(got > 0)) return 0;
    _psLog(u, "SPARE BRICKS · +" + Math.max(1, Math.round(got))); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y - 0.5, text: "SPARE BRICKS", color: PASSIVES.bricksCol, size: 12, life: 55, vy: -0.035 });   // (over the +N healUnit shows)
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: u.x, y: u.y, color: PASSIVES.bricksCol, radius: 0.7, life: 16 });
    return got;
}
// HOT TEMPER, the QUILLSTONE's (the owner, 2026-12-28, of an ability for it: "I told you it was too powerful and we should cut it attack and [...] make it to where it hits harder the less HP it has"): every hit of its own is
// stronger by the share of its health that is gone, up to `temper` with none left: the BERSERK card's own way (js/cards.js), on top of which that card still counts. Its cut is on its stats (js/levels.js). Either side's.
function passivesTemper(u) { return u && u.evolved === "quillstone" && u.maxHealth > 0 && _psOn() ? PASSIVES.temper * Math.max(0, Math.min(1, 1 - u.health / u.maxHealth)) : 0; }
// outgoing damage (js/helpers.js applyDamage): JELLY BODY's round of +25%
function passivesOutMult(src, hit) { if (src && src.evolved === "quillstone") return 1 + passivesTemper(src); if (src && src.evolved === "deadweight" && typeof metalOutMult === "function") return metalOutMult(src, hit); if (src && src.evolved === "capstone" && typeof rockOutMult === "function") return rockOutMult(src, hit); return src && src.evolved === "jellyram" && src._psJellyUntil >= _cb.round && _psOn() ? PASSIVES.jellyMult : 1; }
// ADOBE HIGH GROUND / DUSTJAW AMBUSH read the round's movement
function passivesNoMove(u) { return !!u && !_psMoved(u); }
// CONDUCTIVE SKIN (js/cardbattle.js cardBattleEnergyBoost): electric counts as matching next to a Manta Ray
function passivesConductive(f) { if (!f || f.element === "electric") return false; return _psAllies(f).some(a => a !== f && a.evolved === "hovershell" && _psAdj(a, f)); }
// GROUNDING ROD, player side (js/cardbattle.js _cbEnLapse): first lapsing electric on an ally goes to the
// Thunderhead instead; returns the holder or null. Robot side mirrors in js/circuitcards.js.
function passivesGroundingRodPlayer(E) {
    const th = _psSquad().find(a => a.evolved === "thunderhead"); if (!th || !E) return null;
    for (const [f, a] of E.on) { if (f === th || !_cbAlive(f) || (typeof habitHolds === "function" && habitHolds(f))) continue; const i = a.findIndex(el => energyIs(el, "electric") && !energyIs(el, f.element));   /* (nothing lapses off a MOLLUSK) */ if (i >= 0) { const el = a.splice(i, 1)[0]; let on = E.on.get(th); if (!on) { on = []; E.on.set(th, on); } on.push(el); _psLog(th, "GROUNDING ROD · +1 ELECTRIC"); return th; } }
    return null;
}
// round end (js/cardbattle.js _cbSpeedEnd): GOO ECONOMY, DECOY BOMB timers
function passivesRoundEnd() {
    if (!_psOn()) return;
    if (typeof rockRoundEnd === "function") rockRoundEnd();   // (CRYSTAL CHARGES, JUST A ROCK: js/rockmoves.js)
    if (typeof _ts !== "undefined") for (const Z of _ts.zones) { if (Z.k !== "goo" || !(Z.left > 0) || Z._psGooExt) continue;
        const near = _psAllies(Z.by).some(g => g !== Z.by && Z.hexes.some(h => Math.hypot(h[0] - _cbSq(g)[0], h[1] - _cbSq(g)[1]) < 1.2));
        if (near) { Z.left++; Z._psGooExt = true; _psLog(Z.by, "GOO ECONOMY · GOO LASTS A TURN MORE"); } }
    if (typeof rotDecoys !== "undefined") for (const d of rotDecoys.slice()) { if (!d || d.dead || !d._psBomb) continue;
        d._psBomb.left--;
        if (d._psBomb.left > 0) { _psLog(d.by, "DECOY BOMB · " + d._psBomb.left + (d._psBomb.left === 1 ? " ROUND" : " ROUNDS")); _psWord(d, "BOMB " + d._psBomb.left, PASSIVES.bombCol); continue; }
        passivesBombBlast(d); }
}
function passivesBombBlast(d) {
    const by = d.by; d.dead = true; d._psBomb = null;
    _psLog(by, "DECOY BOMB · IT BLOWS"); _psWord(d, "BOOM", PASSIVES.bombCol);
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: d.x, y: d.y, radius: 2, color: PASSIVES.bombCol, life: 40 });
    const s = typeof cardBattleSpreadAmt === "function" ? cardBattleSpreadAmt(by) : { amount: 10, hit: null };
    const amt = s.amount / (typeof CARD_SPREAD !== "undefined" && CARD_SPREAD.share > 0 ? CARD_SPREAD.share : 1) * PASSIVES.bombMult;
    for (const e of _psEnemies(by)) { const q = _cbSq(e); if (Math.hypot(q[0] - d.x, q[1] - d.y) <= PASSIVES.bombR + 0.05 && typeof applyDamage === "function") applyDamage(e, amt, by, "toxic", false, false, s.hit); }
}
// DECOY BOMB set (js/cardshapes.js cardShapeFire): timer + blast ring are drawn by passivesDraw
function passivesDecoySet(f, d) { if (f && f.evolved === "rotshard" && d) { d._psBomb = { left: PASSIVES.bombRounds }; _psLog(f, "DECOY BOMB · 3 ROUNDS"); _psWord(d, "BOMB 3", PASSIVES.bombCol); } }
// the floor marks the zones do not draw: web thread, the bomb's blast ring + timer
function passivesDraw(V) {
    if (!V || typeof ctx === "undefined" || !_psOn()) return;
    const hex = (x, y, k) => { const L = typeof cardBattleLift === "function" ? cardBattleLift(x, y) : 0, P = cardHexCorners(x, y, k); ctx.beginPath(); for (let i = 0; i < P.length; i++) { const q = V.screenNow(P[i][0], P[i][1], L); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.closePath(); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineWidth = 2;
    if (typeof _ts !== "undefined") for (const Z of _ts.zones) { if (!(Z.left > 0) || Z.k !== "webthread") continue;
        ctx.fillStyle = ctx.strokeStyle = PASSIVES.threadCol;
        for (const c of Z.hexes) { hex(c[0], c[1], 0.06); ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 0.95; ctx.stroke(); } }
    if (typeof rotDecoys !== "undefined") for (const d of rotDecoys) { if (!d || d.dead || !d._psBomb) continue;
        ctx.strokeStyle = PASSIVES.bombCol; ctx.globalAlpha = 0.8; ctx.setLineDash([6, 5]);
        for (const c of cardHexDisc(d.x, d.y, PASSIVES.bombR, false)) { hex(c[0], c[1], 0.06); ctx.stroke(); }
        ctx.setLineDash([]);
        const L = typeof cardBattleLift === "function" ? cardBattleLift(d.x, d.y) : 0, P = V.screenNow(d.x, d.y, L);
        ctx.globalAlpha = 1; ctx.fillStyle = PASSIVES.bombCol; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("BOMB " + d._psBomb.left, P[0], P[1] - 34); }
    ctx.restore();
}
// PRESSURE SEAL: an enemy Divepod MURK cuts a tactic-card targeting line through it
function passivesMurkBlocks(f, e) {
    if (!_psOn() || typeof _ts === "undefined" || !f || !e) return false;
    const a = _cbSq(f), b = _cbSq(e), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!(L > 1.05)) return false;
    const k0 = cardHexKey(a[0], a[1]), k1 = cardHexKey(b[0], b[1]);
    for (const Z of _ts.zones) { if (Z.k !== "murk" || !(Z.left > 0) || !Z.by || Z.by.evolved !== "divepod" || _psEnemies(f).indexOf(Z.by) < 0) continue;
        for (let s = 0.25; s < L; s += 0.25) { const k = cardHexKey(a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L); if (k !== k0 && k !== k1 && Z.keys.has(k)) return true; } }
    return false;
}
function passivesClear() { _ps.cold.clear(); _ps.shadow = []; _ps.splitUsed.clear(); _ps.nectar.clear(); _ps.tremor.clear(); _ps.bramble.clear(); _ps.wild = new Set(); }
