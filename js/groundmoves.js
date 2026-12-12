// THE GROUND LINE'S BIGGER MOVES (docs/GROUND-LINE.md §3.5 the owner's answers, §5.4 as built; stage 3 of five). The owner, 2026-12-11, the deep interviews ("Interview me"), and 2026-12-12, two
// question boxes that named each creature. Stage 3 is built one creature at a time: DUSTJAW's here (3a); ADOBE's and DUST FEELER's follow.
// CARD BATTLES ONLY (the agent's reading, as the Technicians' new Secondaries are: js/techsecond.js): a GROUND form's second attack and its Ultimate are cards of the card battles, the game's
// fights wherever the 3D view draws the room. In a fight in real time (the 2D game as it was) a GROUND form has its everyday attack only: no second attack is listed for it there and its
// Ultimate's meter does not fill. Its ABILITY is always on, everywhere, on either side.
//   DUSTJAW  FROM UNDER  its second attack. The owner: "Damages enemies from under may slow that's it", Earthquake; then "DUSTJAW: a row of 3 hexes": "DUSTJAW dives and tunnels straight ahead
//                        the way you aim it. Every enemy standing on the 3 hexes in a row in front of DUSTJAW is hit from underneath." Each enemy on the row takes a second attack's share of
//                        its bite (60% of it as it last struck: js/cardbattle.js CARD_SPREAD) as Earthquake, and may be SLOWED. Nobody is pushed or pulled; it comes back up where it stood.
//            ANCHORED    its ability. The owner: "Rooted": "it stands in the ground, so nothing can push or pull it." No push and no pull moves it, in a card battle or out of one.
//            SINKHOLE    its Ultimate. The owner: "Sinkhole": "the ground caves in under a group of enemies; they are hurt, dragged into the hole and stuck there for a while"; "Where you aim
//                        it": "under an enemy you pick some way off and the hexes touching it"; "Attack but not move"; "One turn". The enemy picked and those on the 6 hexes touching its own
//                        are hurt and ROOTED through their next turn (the state of the Stonepetal's TAPROOT, js/techsecond.js: no MOVE, not pushed, it still attacks).
// THE NAMES ARE PLACE-HOLDERS: FROM UNDER, ANCHORED and SINKHOLE are labels from the owner's words and the options ("Rooted" is a state's name already, so the ability has another). The owner
// names them.
// THE AGENT'S, PROVISIONAL (docs/GROUND-LINE.md §5.4):
//   - every number the owner did not give: FROM UNDER's recharge (2 turns, from a 2.5 s wind-up as the other Brawlers') and its 2 energy; the slow's chance and length (the everyday hit's own in
//     a battle: 15%, 1 turn); SINKHOLE's reach (6 hexes), its damage (×2 its power) and its 8 energy;
//   - SINKHOLE's damage is every Ultimate's kind (Elemental, of its element): the owner has not picked its type (Earthquake is the other choice);
//   - SINKHOLE's hold is rolled as every Ultimate's own effect is (js/cardbattle.js CARD_BATTLE.chances.ult, one roll an enemy; the owner, 2026-12-06: "Primary 15%, Ultimate 25%", "Same basic
//     chance as all"). GROUND_MOVES.sink.sure is the switch for the owner's answer (true: every enemy in the hole is held);
//   - "dragged into the hole": the enemies on its 7 hexes are in it; nobody is moved further (its middle is the enemy picked, so no hex nearer it is free);
//   - ANCHORED: a step of its own is its own and still works (MOVE; a tactic card that steps its follower: HIT AND RUN, BREAKTHROUGH, STALK, SMOKE STEP); a swap of places (PHASE SWAP) is not a
//     push; a jelly shield's throw, a blow's knock, a vortex's pull do nothing to it;
//   - FROM UNDER's row is cut where a wall stands, and its card is dropped on an enemy on the row (the way it is aimed); DUSTJAW does not leave its hex.
// THE LOOKS (the agent's, for the owner to see): the card's hexes lit as it is dragged; an effect each ('fromunder', 'sinkhole') drawn by view3d/attacks_ground.js in the 3D view and by
// js/elements.js in the 2D frame.
const GROUND_MOVES = {
    on: true,
    of: { dustjaw: ["from_under"] },                 // form: its second attacks, a card battle's
    name: { from_under: "FROM UNDER" },
    windup: { from_under: 2.5 },                     // seconds: its RECHARGE in turns comes from it (js/cardbattle.js _cbTurns: 2 turns)
    under: { len: 3, slow: 1 },                      // the row's hexes (the owner's); the slow's turns
    anchored: { dustjaw: 1 },                        // the forms nothing pushes or pulls
    ult: { dustjaw: "sinkhole" },                    // form: its Ultimate, a card battle's
    sink: { reach: 6, r: 1, mult: 2, turns: 1, sure: false },   // hexes to the enemy picked; the hexes round its own; × its power; ROOTED's turns (the owner's: "One turn"); sure: no roll for the hold
    life: { under: 34, sink: 70, dive: 22 },         // frames: the looks; DUSTJAW's dive (its body's motion in the 3D view)
    col: { dirt: "#b9925e", dark: "#5c4733", dust: "#dcc8a6" },
    rnd: null,                                       // (a test's draw for the slow)
};
function groundMovesOn() { return !!GROUND_MOVES.on; }
function groundMoveIs(id) { return !!id && !!GROUND_MOVES.name[id]; }
// the second attacks `f`'s form plays in a card battle: none for another line's form; none while it is locked by its energy, as every form's second attack is (js/moves.js evoMoveAllowed)
function groundMoveIds(f) {
    const ids = GROUND_MOVES.on && f && f.evolved ? GROUND_MOVES.of[f.evolved] : null; if (!ids) return [];
    if (typeof energyAltOpen === "function" && !energyAltOpen(f)) return [];
    return ids.slice();
}
// a move as a card reads it (js/cardbattle.js _cbMv): its name; its wind-up, which a Brawler's RECHARGE comes from
function groundMove(id) { return groundMoveIs(id) ? { id, name: GROUND_MOVES.name[id], windup: GROUND_MOVES.windup[id] || 2, ground: true } : null; }
function groundMoveReach(id) { return id === "from_under" ? GROUND_MOVES.under.len : undefined; }
// ANCHORED (DUSTJAW's ability): nothing pushes or pulls it (js/cardbattle.js cardBattlePush; js/combat.js applyKnockback and the knock's own step; js/helpers.js vortexPullImmune)
function groundAnchored(a) { if (!a || !a.evolved || a.isFollower !== true) return false; const id = typeof dmgFormId === "function" ? dmgFormId(a) : a.evolved; return !!GROUND_MOVES.anchored[id]; }
// its Ultimate is a card of the card battles (js/elements.js followerUltimate: none outside one)
function groundUltIs(f) { return !!(f && f.evolved && GROUND_MOVES.ult[f.evolved]); }

function _gmFoe(a) { return typeof _cbFoeOk === "function" && _cbFoeOk(a) && _cb.foes.indexOf(a) >= 0; }
function _gmWord(a, text, col) { if (a && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text, color: col, size: 13, life: 50, vy: -0.04 }); }
function _gmF() { return typeof frame !== "undefined" ? frame : 0; }
function _gmSlowOdds(f) { return typeof primaryStatusOdds === "function" ? primaryStatusOdds(f, true) : 0.15; }   // (the everyday hit's chance in a battle, the same for every form)
function _gmTurnsWord(n) { return n + (n === 1 ? " turn" : " turns"); }
function _gmHoldOdds() { return GROUND_MOVES.sink.sure || typeof CARD_BATTLE === "undefined" || !CARD_BATTLE.chances || !(CARD_BATTLE.chances.ult < 1) ? 1 : CARD_BATTLE.chances.ult; }   // (SINKHOLE's hold: an Ultimate's own effect, rolled; 1 when it is sure)
function _gmFx(e) { if (typeof elementEffects === "undefined") return null; e._gm = true; elementEffects.push(e); return e; }

// ── THE SHAPES (js/cardshapes.js cardShapeFor: a card's hexes as it is dragged; js/cardults.js for the Ultimate's) ──
// FROM UNDER: a row of 3 hexes from its own, along the way to the enemy its card is dropped on, cut where a wall stands (the line shape every dash has; `toWall`: its whole length, as FAULTLINE's)
CARD_SHAPES.from_under = { kind: "line", len: () => GROUND_MOVES.under.len, toWall: true, ground: true };
// SINKHOLE: the enemy picked, within its reach and in sight, and the hexes touching its own (the shape PINK THICKET's seed has)
CARD_ULTS.dustjaw = { kind: "seed", reach: () => GROUND_MOVES.sink.reach, r: () => GROUND_MOVES.sink.r, ground: true, ult: true };

// ── PLAYED (js/cardshapes.js cardShapeFire): a second attack, at once on its shape; true when it went off ──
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

// ── THE ULTIMATE PLAYED (js/cardults.js cardUltFire): SINKHOLE on its shape; true when it went off (its meter spent) ──
function groundUltFire(f, S) {
    if (!f || !S || !S.ok || typeof _cb === "undefined" || !(f.ultimateCharge >= 100) || !groundUltIs(f)) return false;
    const C = GROUND_MOVES.sink, hit = S.mask.filter(_gmFoe); if (!hit.length) return false;
    f.ultimateCharge = 0;
    const amt = (f.power || 10) * C.mult, held = [];
    for (const a of hit) {
        if (typeof applyDamage === "function") applyDamage(a, amt, f, f.element || "ground", false, false, typeof DMG_HIT_SPECIAL !== "undefined" ? DMG_HIT_SPECIAL : undefined);
        if (a.dead || !(a.health > 0)) continue;
        if (!(C.sure || typeof cardBattleStatusOk !== "function" || cardBattleStatusOk(a))) continue;   // (an Ultimate's own effect: its chance, one roll an enemy for the cast)
        if (typeof techSecondRoot === "function" && techSecondRoot(a)) { held.push(a); _gmWord(a, "ROOTED", typeof TECH_SECOND !== "undefined" ? TECH_SECOND.col.root : "#ff8fc8"); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(a) + " · ROOTED", "you"); }
    }
    const q = S.main ? _csSq(S.main) : S.A;
    _gmFx({ type: "sinkhole", by: f, x: q[0], y: q[1], hexes: S.hit.map(c => [c[0], c[1]]), held: held.length, color: GROUND_MOVES.col.dark, radius: C.r + 0.5, life: GROUND_MOVES.life.sink, maxLife: GROUND_MOVES.life.sink, element: "ground" });
    if (typeof _ultSay === "function") _ultSay(f, "SINKHOLE", GROUND_MOVES.col.dust);
    return true;
}

// ── THE CARDS' WORDS (js/cardshapes.js CARD_SAYS, js/cardults.js CARD_ULT_SAYS, in the card face's markup: [[keyword]], {{number}}, <<when>>) ──
CARD_SAYS.from_under = f => "<<Each enemy hit:>> " + _csN(Math.round(CARD_SPREAD.share * 100) + "%") + " of its basic hit. " + _csN(Math.round(_gmSlowOdds(f) * 100) + "%") + " chance " + _csKw("SLOWED") + " " + _csN(_gmTurnsWord(GROUND_MOVES.under.slow)) + ".";
CARD_ULT_SAYS.dustjaw = () => { const p = _gmHoldOdds(); return "1 enemy in " + GROUND_MOVES.sink.reach + " hexes · It + the " + _csSquares(GROUND_MOVES.sink.r, true) + " round it hurt" + (p < 1 ? ". " + _cuN(Math.round(p * 100) + "%") + " chance " : " and ") + _cuK("ROOTED") + " " + _cuN(_gmTurnsWord(GROUND_MOVES.sink.turns)) + ": no MOVE."; };   // (short twice over: the card's face has one line of 198 px for who it is dropped on, so the hole's hexes are in its effect (tests/cardface.js measures every attack card); and the pop-up's line keeps where it lands only in 82 letters or fewer, js/cardults.js cardUltSays. That it still attacks is on its INFO card)

// ── ITS INFO (js/unitinfo.js followerInfo): a GROUND form's second attacks, its ability and its Ultimate as sections of its INFO card ──
function groundMoveInfo(a) {
    const ids = a && a.evolved && GROUND_MOVES.on ? GROUND_MOVES.of[a.evolved] : null; if (!ids) return null;
    const out = [], pc = Math.round((typeof CARD_SPREAD !== "undefined" ? CARD_SPREAD.share : 0.6) * 100), cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][0] : null;
    for (const id of ids) if (id === "from_under") out.push({ h: "SECOND ATTACK · " + GROUND_MOVES.name[id], note: "A card of the card battles: it dives and tunnels straight ahead the way you aim it, and every enemy on the row is hit from underneath. Nobody is pushed or pulled, and it comes back up where it stood.",
        rows: [["HEXES", "a row of " + GROUND_MOVES.under.len + " from its own, cut where a wall stands"], ["DAMAGE", pc + "% of its basic hit to each enemy on the row, earthquake"], ["SLOWED", Math.round(_gmSlowOdds(a) * 100) + "% chance on each enemy hit, " + _gmTurnsWord(GROUND_MOVES.under.slow)]].concat(cost !== null ? [["ENERGY", String(cost)]] : [], [["RECHARGE", _gmTurnsWord(Math.max(1, Math.ceil(GROUND_MOVES.windup[id] / (typeof CARD_BATTLE !== "undefined" ? CARD_BATTLE.turnSec : 2) - 1e-9)))]]) });
    return out.length ? out : null;
}
function groundAbilityInfo(a) {
    if (!groundAnchored(a)) return null;
    return { h: "ABILITY · ANCHORED", note: "Always on: it stands in the ground, so nothing can push or pull it. Its own steps are its own: MOVE, and a card that steps it, still work.", rows: [["PUSHES AND PULLS", "none moves it: a blow's knock, a throw, a vortex, a whirlpool"]] };
}
function groundUltInfo(a) {
    if (!groundUltIs(a) || typeof FORM_ULTIMATES === "undefined" || !FORM_ULTIMATES[a.evolved]) return null;
    const u = FORM_ULTIMATES[a.evolved], C = GROUND_MOVES.sink, cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : null, odds = _gmHoldOdds();
    return { h: "ULTIMATE · " + u.name.toUpperCase(), note: (u.desc || u.name) + ". A card of the card battles: drop it on an enemy.",
        rows: [["HEXES", "an enemy within " + C.reach + " hexes that it can see, and the " + (typeof _csSquares === "function" ? _csSquares(C.r, true) : 6) + " hexes touching its own"], ["DAMAGE", "×" + C.mult + " its power to each enemy on them, elemental"],
            ["ROOTED", (odds < 1 ? Math.round(odds * 100) + "% chance on each enemy hit" : "each enemy hit") + ", through its next turn: it cannot move, but it still attacks"]].concat(cost !== null ? [["ENERGY", String(cost)]] : []) };
}
