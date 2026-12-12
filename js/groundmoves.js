// THE GROUND LINE'S BIGGER MOVES (docs/GROUND-LINE.md §3.5 the owner's answers, §5.4 as built; stage 3 of five). The owner, 2026-12-11, the deep interviews ("Interview me"), and 2026-12-12,
// question boxes that named each creature. Stage 3 is built one creature at a time: DUSTJAW's here (3a); ADOBE's and DUST FEELER's follow.
// BOTH KINDS OF FIGHT (the owner, 2026-12-12, asked whether card battles alone are right: "DUSTJAW: real-time fights too"): a GROUND form's second attack and its Ultimate work in a CARD BATTLE
// (cards, on hexes, counted in turns: the rules below "IN A CARD BATTLE") and in a FIGHT IN REAL TIME (the game as it was: its second attack a row of js/moves.js MOVES, chosen on its INFO as
// every form's; its Ultimate js/elements.js FORM_ULTIMATES, fired from its squad card; tiles and frames: "IN A FIGHT IN REAL TIME"). Its ABILITY is always on, everywhere, on either side.
//   DUSTJAW  FROM UNDER  its second attack. The owner: "Damages enemies from under may slow that's it", Earthquake; then "DUSTJAW: a row of 3 hexes": "DUSTJAW dives and tunnels straight ahead
//                        the way you aim it. Every enemy standing on the 3 hexes in a row in front of DUSTJAW is hit from underneath." Each enemy on the row takes a second attack's share of
//                        its bite (60%: js/cardbattle.js CARD_SPREAD) as Earthquake, and may be SLOWED. Nobody is pushed or pulled; it comes back up where it stood.
//            ANCHORED    its ability. The owner: "Rooted": "it stands in the ground, so nothing can push or pull it." No push and no pull moves it, in a card battle or out of one.
//            SINKHOLE    its Ultimate. The owner: "Sinkhole": "the ground caves in under a group of enemies; they are hurt, dragged into the hole and stuck there for a while"; "Where you aim
//                        it": "under an enemy you pick some way off and the hexes touching it"; "Attack but not move"; "One turn". The enemy picked and those on the 6 hexes touching its own
//                        are hurt and ROOTED through their next turn (the state of the Stonepetal's TAPROOT, js/techsecond.js: no MOVE, not pushed, it still attacks).
//                        THE HOLD IS CERTAIN (the owner, 2026-12-12: "DUSTJAW: holds every time", asked with the rule named: by the rule of 2026-12-06 an Ultimate's own effect lands 25% of the
//                        time, and this is an exception to it). ITS DAMAGE IS EARTHQUAKE (the owner, 2026-12-12: "DUSTJAW: Earthquake"; every other Ultimate's is Elemental).
//                        ITS LOOK (the owner, 2026-12-12, of the first pictures: "Sink enemies dust jaw is the teeth under them"): the enemies it holds sink into the pit, and the pit is
//                        DUSTJAW's mouth under them: its gums inside the rim, its teeth up out of the rim round them, snapping shut. The agent's reading, for the owner to see in pictures:
//                        in a card battle DUSTJAW goes under the ground as the pit opens and stays under while it holds them (GROUND_MOVES.sink.under: a look, no rule: it is still on its
//                        hex, hit and played as ever, and shows for a bite of its own), coming back up when the pit lets go; in real time it dives and comes back up at once.
// THE NAMES ARE PLACE-HOLDERS: FROM UNDER, ANCHORED and SINKHOLE are labels from the owner's words and the options ("Rooted" is a state's name already, so the ability has another). The owner
// names them.
// THE AGENT'S, PROVISIONAL (docs/GROUND-LINE.md §5.4):
//   - every number the owner did not give. In a card battle: FROM UNDER's recharge (2 turns, from its 2.5 s) and its 2 energy; the slow's chance and length (the everyday hit's own in a battle:
//     15%, 1 turn); SINKHOLE's reach (6 hexes), its damage (×2 its power) and its 8 energy. In real time: the same counted in tiles and frames (a row 3 tiles long and a hex wide; the slow as its
//     everyday hit slows; the hole the enemy picked and those within 1.2 tiles of it; ROOTED a turn's time, 2 s: it cannot walk, no push and no pull moves it, and it still attacks);
//   - "dragged into the hole": the enemies on its 7 hexes are in it; nobody is moved further (its middle is the enemy picked, so no hex nearer it is free);
//   - ANCHORED: a step of its own is its own and still works (MOVE; a tactic card that steps its follower: HIT AND RUN, BREAKTHROUGH, STALK, SMOKE STEP); a swap of places (PHASE SWAP) is not a
//     push; a jelly shield's throw, a blow's knock, a vortex's pull do nothing to it;
//   - FROM UNDER's row is cut where a wall stands, and its card is dropped on an enemy on the row (the way it is aimed); DUSTJAW does not leave its hex. In real time it is aimed at the nearest
//     enemy it can see, and strikes those on the row that it can see.
// THE LOOKS (the agent's, for the owner to see): the card's hexes lit as it is dragged; an effect each ('fromunder', 'sinkhole') drawn by view3d/attacks_ground.js in the 3D view and by
// js/elements.js in the 2D frame.
const GROUND_MOVES = {
    moves: { from_under: true },                     // the ground line's second attacks (their rows: js/moves.js MOVES): in a card battle each plays by this file's rules, not as a spread attack
    under: { len: 3, wide: 0.5, slow: 1 },           // FROM UNDER: its row's hexes (the owner's), tiles in real time; half the row's width in real time (a hex's); the slow's turns in a battle
    anchored: { dustjaw: 1 },                        // the forms nothing pushes or pulls
    ult: { dustjaw: "sinkhole" },                    // form: its Ultimate
    sink: { reach: 6, r: 1, near: 1.2, mult: 2, turns: 1, under: true, dip: 22 },   // hexes (tiles in real time) to the enemy picked; the hexes round its own; in real time, the tiles round it; × its power; ROOTED's turns (the owner's: "One turn"); under: in a card battle DUSTJAW stays under the ground while it holds them (the look); dip: how far a body it holds sinks in the 2D frame, px
    life: { under: 34, sink: 70, dive: 22, close: 16 },   // frames: the looks; DUSTJAW's dive (its body's motion in the 3D view); the pit closing
    col: { dirt: "#b9925e", dark: "#5c4733", dust: "#dcc8a6", tooth: "#efe6d2" },
    rnd: null,                                       // (a test's draw for the slow)
};
// SINKHOLE's damage: an Ultimate's blow (`special`: no energy card scales it), typed Earthquake (the owner's), read from its attack as a physical blow is
const DMG_HIT_SINKHOLE = Object.freeze({ which: "special", stat: "atk", type: "earthquake" });
function groundMoveIs(id) { return !!id && GROUND_MOVES.moves[id] === true; }
function groundMoveReach(id) { return id === "from_under" ? GROUND_MOVES.under.len : undefined; }
// ANCHORED (DUSTJAW's ability): nothing pushes or pulls it (js/cardbattle.js cardBattlePush; js/combat.js applyKnockback and the knock's own step; js/helpers.js vortexPullImmune)
function groundAnchored(a) { if (!a || !a.evolved || a.isFollower !== true) return false; const id = typeof dmgFormId === "function" ? dmgFormId(a) : a.evolved; return !!GROUND_MOVES.anchored[id]; }
function groundUltIs(f) { return !!(f && f.evolved && GROUND_MOVES.ult[f.evolved]); }
// NOTHING PUSHES OR PULLS IT NOW (js/combat.js applyKnockback and the knock's own step; js/helpers.js vortexPullImmune): ANCHORED, or held in a SINKHOLE in a fight in real time (ROOTED there:
// sinkholeFire's frame on it). In a card battle ROOTED is the battle's own state (js/techsecond.js) and its pushes are refused there.
function groundFixed(a) { return !!a && (groundAnchored(a) || a._gmHeldUntil > _gmF()); }

function _gmFoe(a) { return typeof _cbFoeOk === "function" && _cbFoeOk(a) && _cb.foes.indexOf(a) >= 0; }
function _gmWord(a, text, col) { if (a && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text, color: col, size: 13, life: 50, vy: -0.04 }); }
function _gmF() { return typeof frame !== "undefined" ? frame : 0; }
function _gmSlowOdds(f) { return typeof primaryStatusOdds === "function" ? primaryStatusOdds(f, true) : 0.15; }   // (the everyday hit's chance in a battle, the same for every form)
function _gmTurnsWord(n) { return n + (n === 1 ? " turn" : " turns"); }
function _gmTurnFrames(n) { return Math.round(n * (typeof CARD_BATTLE !== "undefined" ? CARD_BATTLE.turnSec : 2) * 60); }   // (a turn's time in real time: "2 seconds = 1 turn")
function _gmShare() { return typeof CARD_SPREAD !== "undefined" && CARD_SPREAD.share > 0 ? CARD_SPREAD.share : 0.6; }   // (a second attack's share of the basic hit: the owner's 60%)
function _gmBite() { return typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.ground ? ELEMENT_ATTACKS.ground.bite : 0.55; }   // (its bite, × its attack)
function _gmRootCol() { return typeof TECH_SECOND !== "undefined" ? TECH_SECOND.col.root : "#ff8fc8"; }
function _gmFx(e) { if (typeof elementEffects === "undefined") return null; e._gm = true; elementEffects.push(e); return e; }
// the pit: over (x, y); `sunk` the enemies in it (the look sinks them into it), `held` how many of them it still holds; `until` the frame it lets go in real time (0 in a card battle: while
// they are ROOTED); `under`: DUSTJAW is under the ground while it holds them (a card battle's look), kept fresh by `tickAt`; `upAt` the frame it let go and DUSTJAW came back up.
// With no one to hold, or in real time, DUSTJAW dives and comes back up at once (f._gmDiveAt).
function _gmPit(f, x, y, hexes, held, until, under) {
    const C = GROUND_MOVES, f0 = _gmF(), stay = !!(under && held.length);
    if (!stay) f._gmDiveAt = f0;
    return _gmFx({ type: "sinkhole", by: f, x, y, hexes, sunk: held, held: held.length, until, under: stay, tickAt: f0, upAt: undefined, color: C.col.dark, radius: C.sink.r + 0.5, life: C.life.sink, maxLife: C.life.sink, element: "ground" });
}

// ── THE SHAPES (js/cardshapes.js cardShapeFor: a card's hexes as it is dragged; js/cardults.js for the Ultimate's) ──
// FROM UNDER: a row of 3 hexes from its own, along the way to the enemy its card is dropped on, cut where a wall stands (the line shape every dash has; `toWall`: its whole length, as FAULTLINE's)
CARD_SHAPES.from_under = { kind: "line", len: () => GROUND_MOVES.under.len, toWall: true, ground: true };
// SINKHOLE: the enemy picked, within its reach and in sight, and the hexes touching its own (the shape PINK THICKET's seed has)
CARD_ULTS.dustjaw = { kind: "seed", reach: () => GROUND_MOVES.sink.reach, r: () => GROUND_MOVES.sink.r, ground: true, ult: true };

// ── IN A CARD BATTLE: a second attack played (js/cardshapes.js cardShapeFire), at once on its shape; true when it went off ──
function groundMoveFire(f, id, S) {
    if (!f || !S || !S.ok || typeof _cb === "undefined") return false;
    if (id === "from_under") {
        const C = GROUND_MOVES, hit = S.mask.filter(_gmFoe); if (!hit.length) return false;
        const odds = _gmSlowOdds(f), rnd = C.rnd || Math.random, f0 = _gmF();
        for (const a of hit) {
            cardBattleSpreadBlow(a, f, f.element || "ground");   // (a second attack's share of its bite, as Earthquake: js/damage.js DMG_FORM.dustjaw.alt)
            if (a.dead || !(a.health > 0) || !(rnd() < odds)) continue;
            const was = a.slowed > 0; _cbTcStatus(a, "slow", C.under.slow, f); if (a.slowed > 0 && !was) _gmWord(a, "SLOWED", typeof PRIMARY_STATUS_FX !== "undefined" ? PRIMARY_STATUS_FX.slow.col : "#aeeaff");
        }
        f._gmDiveAt = f0;   // (its dive: its body's motion in the 3D view, view3d/attacks_ground.js)
        _gmFx({ type: "fromunder", by: f, x: f.x, y: f.y, hexes: S.hit.map(c => [c[0], c[1]]), hits: hit.map(a => [a.x, a.y]), color: C.col.dirt, radius: 0.5, life: C.life.under, maxLife: C.life.under, element: "ground" });
        return true;
    }
    return false;
}

// ── IN A CARD BATTLE: the Ultimate played (js/cardults.js cardUltFire): SINKHOLE on its shape; true when it went off (its meter spent) ──
function groundUltFire(f, S) {
    if (!f || !S || !S.ok || typeof _cb === "undefined" || !(f.ultimateCharge >= 100) || !groundUltIs(f)) return false;
    const C = GROUND_MOVES.sink, hit = S.mask.filter(_gmFoe); if (!hit.length) return false;
    f.ultimateCharge = 0;
    const amt = (f.power || 10) * C.mult, held = [];
    for (const a of hit) {
        if (typeof applyDamage === "function") applyDamage(a, amt, f, f.element || "ground", false, false, DMG_HIT_SINKHOLE);
        if (a.dead || !(a.health > 0)) continue;
        if (typeof techSecondRoot === "function" && techSecondRoot(a)) { held.push(a); _gmWord(a, "ROOTED", _gmRootCol()); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(a) + " · ROOTED", "you"); }   // (held every time: the owner's, no roll)
    }
    const q = S.main ? _csSq(S.main) : S.A;
    _gmPit(f, q[0], q[1], S.hit.map(c => [c[0], c[1]]), held, 0, C.under);
    if (typeof _ultSay === "function") _ultSay(f, "SINKHOLE", GROUND_MOVES.col.dust);
    return true;
}

// ── IN A FIGHT IN REAL TIME ──
// FROM UNDER (js/moves.js MOVES.from_under; js/evolution.js altTick: a Brawler strikes the moment an enemy is in reach, then cools down). At the nearest enemy it can see within its row's
// length: every enemy it can see on the row from it toward that one (GROUND_MOVES.under.len tiles long, a hex wide) takes a second attack's share of its bite as Earthquake, and may be SLOWED
// as its everyday hit slows (js/combat.js primaryStatusOnHit). Nobody is pushed or pulled; it dives and comes back up where it stood. True when it went off.
function fromUnder(f) {
    if (!f || typeof _evoFoesSeen !== "function" || typeof applyDamage !== "function") return false;
    const C = GROUND_MOVES, U = C.under, seen = _evoFoesSeen(f.x, f.y, U.len + U.wide), t = _evoNearest(f.x, f.y, seen); if (!t) return false;
    const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, f0 = _gmF(), hits = [], track = [];
    const amt = (f.stats && f.stats.attack > 0 ? f.stats.attack : 10) * _gmBite() * _gmShare();
    for (const a of seen) {
        const s = (a.x - f.x) * ux + (a.y - f.y) * uy, w = Math.abs((a.x - f.x) * uy - (a.y - f.y) * ux); if (s < 0 || s > U.len + U.wide || w > U.wide) continue;
        hits.push([a.x, a.y]); applyDamage(a, amt, f, "ground", false, false, DMG_HIT_ALT);
        if (!a.dead && a.health > 0 && typeof primaryStatusOnHit === "function") primaryStatusOnHit(f, a, C.rnd);
    }
    for (let i = 1; i <= U.len; i++) track.push([f.x + ux * i, f.y + uy * i]);
    f.dirX = ux; f.dirY = uy; f._gmDiveAt = f0; f._sigAt = f0; f._sigCd = moveWindupFrames("from_under"); f.state = "attack"; f.attackAnim = 0;
    _gmFx({ type: "fromunder", by: f, x: f.x, y: f.y, hexes: track, hits, color: C.col.dirt, radius: 0.5, life: C.life.under, maxLife: C.life.under, element: "ground" });
    if (typeof _evoSay === "function") _evoSay(f, "FROM UNDER", C.col.dust);
    return true;
}
// SINKHOLE (js/elements.js FORM_ULTIMATES.dustjaw: its squad card's ULTIMATE, or a double-tap on it). Under the nearest enemy it can see within its reach: that one and every enemy within
// GROUND_MOVES.sink.near tiles of it (the hex picked and the six touching it, in tiles) are hurt and ROOTED for a turn's time: each cannot walk (a slow to nothing, as PINK THICKET binds,
// kept on it by the pit: groundSinkTick), no push and no pull moves it (groundFixed), and it still attacks. None in reach: nothing, and its charge is kept. In a card battle it is the card's
// (groundUltFire), dropped on an enemy.
function sinkholeFire(f) {
    if (!f || !(f.ultimateCharge >= 100) || typeof _evoFoesSeen !== "function" || typeof applyDamage !== "function") return false;
    if (typeof cardBattleActive === "function" && cardBattleActive()) return false;
    const C = GROUND_MOVES.sink, t = _evoNearest(f.x, f.y, _evoFoesSeen(f.x, f.y, C.reach)); if (!t) return false;
    const hit = _evoFoes(t.x, t.y, C.near); if (hit.indexOf(t) < 0) hit.push(t);
    f.ultimateCharge = 0;
    const amt = (f.power || 10) * C.mult, frames = _gmTurnFrames(C.turns), f0 = _gmF(), held = [];
    for (const a of hit) {
        applyDamage(a, amt, f, "ground", false, false, DMG_HIT_SINKHOLE);
        if (a.dead || !(a.health > 0)) continue;
        if (typeof applySlow === "function") applySlow(a, frames, 0);
        a._gmHeldUntil = f0 + frames; a.kbVX = 0; a.kbVY = 0;
        held.push(a); _gmWord(a, "ROOTED", _gmRootCol());
    }
    { const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy) || 1; f.dirX = dx / L; f.dirY = dy / L; }
    _gmPit(f, t.x, t.y, null, held, f0 + frames, false);   // (in real time it fights on while they are held: it comes back up at once)
    if (typeof _ultSay === "function") _ultSay(f, "SINKHOLE", GROUND_MOVES.col.dust);
    return true;
}
// THE PIT WHILE IT HOLDS (js/elements.js updateElementEffects, each frame of a 'sinkhole'): it stays open while an enemy in it is still held (a card battle: ROOTED, js/techsecond.js; real
// time: until its frame, the slow that holds it kept on it meanwhile), then it closes over GROUND_MOVES.life.close frames. One that fell is out of it; one let go of stays in it, for the look,
// while it stands in it. THE LOOK'S MARKS, each frame: on a body in the pit, how deep it is sunk (the 2D frame reads them: js/evolution.js drawEvolvedFollower; the 3D view reads the pit's
// own `sunk`: view3d/attacks_ground.js); DUSTJAW under the ground while it holds one (`under`, `tickAt`; its 2D mark), and the frame it came back up (`upAt`).
function groundSinkTick(e) {
    const S = e && e.sunk; if (!S) return;
    const C = GROUND_MOVES.life, f0 = _gmF(), by = e.by, R = (e.radius || 1.5) + 0.3, k = groundSinkDepth(e); let n = 0, held = 0;
    for (let i = 0; i < S.length; i++) { const a = S[i]; if (!a || a.dead || !(a.health > 0)) continue;
        const h = e.until ? f0 < e.until : !!a._tsRoot, inside = Math.hypot(a.x - e.x, a.y - e.y) <= R;
        if (h) { held++; if (e.until) { a.slowFactor = 0; if (!(a.slowed >= e.until - f0)) a.slowed = e.until - f0; } } else if (!inside) continue;
        if (inside) { a._gmSunkAt = f0; a._gmSunk = k; }
        S[n++] = a; }
    S.length = n; e.held = held;
    if (held && e.life <= C.close) e.life = C.close + 1;
    if (e.under) { if (held && by && !by.dead && by.health > 0) { e.tickAt = f0; by._gmUnderAt = f0; } else { e.under = false; e.upAt = f0; } }
}
// how deep the bodies in a pit are sunk now, 0 to 1: down as it opens, back up as it closes (the 3D view has the same curve, eased)
function groundSinkDepth(e) { const C = GROUND_MOVES.life, age = (e.maxLife || C.sink) - e.life; return Math.max(0, Math.min(1, (age - 2) / 12)) * Math.max(0, Math.min(1, e.life / C.close)); }

// ── THE CARDS' WORDS (js/cardshapes.js CARD_SAYS, js/cardults.js CARD_ULT_SAYS, in the card face's markup: [[keyword]], {{number}}, <<when>>) ──
CARD_SAYS.from_under = f => "<<Each enemy hit:>> " + _csN(Math.round(_gmShare() * 100) + "%") + " of its basic hit. " + _csN(Math.round(_gmSlowOdds(f) * 100) + "%") + " chance " + _csKw("SLOWED") + " " + _csN(_gmTurnsWord(GROUND_MOVES.under.slow)) + ".";
CARD_ULT_SAYS.dustjaw = () => "1 enemy in " + GROUND_MOVES.sink.reach + " hexes · It + the " + _csSquares(GROUND_MOVES.sink.r, true) + " round it hurt and " + _cuK("ROOTED") + " " + _cuN(_gmTurnsWord(GROUND_MOVES.sink.turns)) + ": no MOVE.";   // (short twice over: the card's face has one line of 198 px for who it is dropped on, so the hole's hexes are in its effect (tests/cardface.js measures every attack card); and the pop-up's line keeps where it lands only in 82 letters or fewer, js/cardults.js cardUltSays. That it still attacks is on its INFO card)

// ── ITS INFO (js/unitinfo.js followerInfo): its second attack's rows (MOVE_INFO, as every move's), its ability, its Ultimate's numbers ──
// FROM UNDER's rows: in a fight in real time, and what its card does in a card battle
function groundMoveRows(id) {
    if (id !== "from_under") return [];
    const U = GROUND_MOVES.under, pc = Math.round(_gmShare() * 100), odds = typeof PRIMARY_STATUS_CHANCE !== "undefined" ? PRIMARY_STATUS_CHANCE : 0.25;
    return [["REACH", "a row of " + U.len + " tiles from it, toward the nearest enemy it can see"], ["WIND-UP", (typeof _uiSec === "function" ? _uiSec(moveWindupFrames(id)) : "2.5 s")],
        ["DAMAGE", pc + "% of its bite (" + (typeof _uiX === "function" ? _uiX(Math.round(_gmBite() * _gmShare() * 100) / 100) : "0.33×") + " its attack) to each enemy on the row, earthquake"],
        ["SLOWED", Math.round(odds * 100) + "% of the enemies it hits, as its bite slows"],
        ["IN A CARD BATTLE", "a row of " + U.len + " hexes, cut where a wall stands: " + pc + "% of its basic hit to each enemy on it, " + Math.round(_gmSlowOdds(null) * 100) + "% chance SLOWED " + _gmTurnsWord(U.slow)],
        ["EFFECT", "It dives and tunnels straight ahead: every enemy on the row is hit from underneath. Nobody is pushed or pulled, and it comes back up where it stood"]];
}
function groundAbilityInfo(a) {
    if (!groundAnchored(a)) return null;
    return { h: "ABILITY · ANCHORED", note: "Always on: it stands in the ground, so nothing can push or pull it. Its own steps are its own: MOVE, and a card that steps it, still work.", rows: [["PUSHES AND PULLS", "none moves it: a blow's knock, a throw, a vortex, a whirlpool"]] };
}
// SINKHOLE's numbers, added to its Ultimate's section
function groundUltRows(a) {
    if (!groundUltIs(a)) return null;
    const C = GROUND_MOVES.sink, cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : null;
    return [["WHERE", "an enemy it can see within " + C.reach + " tiles (in a card battle: the enemy its card is dropped on, within " + C.reach + " hexes) and the " + (typeof _csSquares === "function" ? _csSquares(C.r, true) : 6) + " hexes touching its own"],
        ["DAMAGE", "×" + C.mult + " its power to each enemy on them, earthquake"],
        ["ROOTED", "each enemy hit, every time, through its next turn (" + (_gmTurnFrames(C.turns) / 60) + " s in real time): it cannot move and nothing pushes or pulls it, but it still attacks"]].concat(cost !== null ? [["ENERGY", cost + " in a card battle"]] : []);
}
