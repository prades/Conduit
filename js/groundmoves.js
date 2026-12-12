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
//   ADOBE    GRAVEL      its everyday shot (built in stage 2, js/evolution.js gravelBurst). The owner, 2026-12-12, asked whether a wall or cover stops it: "ADOBE: it passes under them". In a card
//                        battle the room's walls and cover do not cut its line (groundShotUnder: js/cardbattle.js _cbHitsFrom); in real time a wall or cover does not stop the shot once fired
//                        (groundShotPasses: js/game.js). Walls a card raises (GLACIER WALL, its own FORT, REEF PILLAR) and MURK still stop it, and in real time it is aimed by sight as every shot.
//            BOULDER     its second attack. The owner: "A bolder drops from the sky and k/os anything within earthquake damage to tiles around it"; its hex: "Defeated outright", whatever its health,
//                        a boss too; "End of next round": its shadow is on the hex as it is played and it lands as the next round ends (in a card battle: as the round after next begins);
//                        "Yes, anything": one of yours on the hex is defeated too (never the cube); 2026-12-12: "ADOBE: enemies only" (the ring round it hurts only enemies, Earthquake) and
//                        "ADOBE: enemies step off if they can" (an enemy on its shadow walks off it in its turn, if it can move; js/cardbattle.js _cbNextFoe).
//            BRICK ARMOUR its ability. The owner: "Brick armour": physical hits (Slashing, Piercing, Crushing) hurt it less (js/damage.js dmgApply: groundArmourMult).
//            FORT        its Ultimate. The owner: "Builds a fort", "Across the field" (one long wall between your side and the enemy's), "Everything, both ways" (nobody walks through it and no attack
//                        passes it, from either side), "Whichever comes first" (it has health and can be knocked down, and it crumbles after a set number of turns); 2026-12-12: "ADOBE: the game
//                        places it" (halfway between your followers and the enemies). In a card battle it is a wall of the Technicians' kind (js/techsecond.js, GLACIER WALL's: none walks onto
//                        its hexes or is pushed there, no line crosses them, an enemy with no way strikes it); in real time a row of brick blocks (groundFortKeep, groundFortStops).
//                        THE CUBE (the owner, 2026-12-12: "Cubes should be out of the fight they should roll. Robots should be on the sidelines may be visible, but not interfere"): the boulder
//                        never hurts it and the fort does not hold it; that direction itself is docs/BATTLE-STAGE.md §5's, not built here.
// THE NAMES ARE PLACE-HOLDERS: FROM UNDER, ANCHORED, SINKHOLE, BOULDER, BRICK ARMOUR and FORT are labels from the owner's words and the options ("Rooted" is a state's name already, so the
// ability has another). The owner names them.
// THE AGENT'S, PROVISIONAL (docs/GROUND-LINE.md §5.4):
//   - every number the owner did not give. In a card battle: FROM UNDER's recharge (2 turns, from its 2.5 s) and its 2 energy; the slow's chance and length (the everyday hit's own in a battle:
//     15%, 1 turn); SINKHOLE's reach (6 hexes), its damage (×2 its power) and its 8 energy. In real time: the same counted in tiles and frames (a row 3 tiles long and a hex wide; the slow as its
//     everyday hit slows; the hole the enemy picked and those within 1.2 tiles of it; ROOTED a turn's time, 2 s: it cannot walk, no push and no pull moves it, and it still attacks);
//   - "dragged into the hole": the enemies on its 7 hexes are in it; nobody is moved further (its middle is the enemy picked, so no hex nearer it is free);
//   - ANCHORED: a step of its own is its own and still works (MOVE; a tactic card that steps its follower: HIT AND RUN, BREAKTHROUGH, STALK, SMOKE STEP); a swap of places (PHASE SWAP) is not a
//     push; a jelly shield's throw, a blow's knock, a vortex's pull do nothing to it;
//   - FROM UNDER's row is cut where a wall stands, and its card is dropped on an enemy on the row (the way it is aimed); DUSTJAW does not leave its hex. In real time it is aimed at the nearest
//     enemy it can see, and strikes those on the row that it can see.
//   ADOBE's (docs/GROUND-LINE.md §5.5): BOULDER's reach (7 hexes, the Mages' commonest), its ring's damage (60% of its basic hit, as a second attack's share), its 2 and FORT's 8 energy (the
//     Electro Skink's and the Rimestar's costs), the boulder ignoring shields and blocks; BRICK ARMOUR ×0.7 (the game's resistance) on top of its species row; FORT's 3 turns and 12 health a hex
//     (GLACIER WALL's), its line (across the room through the point halfway between the middle of your squad and the middle of the enemies, square to the line between them; a hex where a fighter
//     stands left open, and of five lines near the middle the one with fewest such hexes). In real time: the boulder lands 2 turns' time (4 s) after it is cast, on the spot the enemy stood; within
//     half a tile of it a body is defeated, enemies within 1.2 tiles take the ring's blow, and every body on the shadow, yours too, walks off it at its own pace if it can move (the agent's reading:
//     yours are not played by hand there); the fort's blocks half a tile round and 0.9 apart, up to 6 tiles each way, standing 3 turns' time (6 s), each with 12 health, an enemy pressed to one
//     striking it once a second for its power.
// THE LOOKS (the agent's, for the owner to see): the card's hexes lit as it is dragged; an effect each ('fromunder', 'sinkhole', 'boulder', 'fortwall') drawn by view3d/attacks_ground.js in the
// 3D view and by js/elements.js in the 2D frame.
const GROUND_MOVES = {
    moves: { from_under: true, boulder: true },      // the ground line's second attacks (their rows: js/moves.js MOVES): in a card battle each plays by this file's rules, not as a spread attack
    under: { len: 3, wide: 0.5, slow: 1 },           // FROM UNDER: its row's hexes (the owner's), tiles in real time; half the row's width in real time (a hex's); the slow's turns in a battle
    anchored: { dustjaw: 1 },                        // the forms nothing pushes or pulls
    armour: { adobe: 1 },                            // the forms physical hits hurt less (BRICK ARMOUR)
    shotUnder: { adobe: 1 },                         // the forms whose everyday shot runs under walls and cover (GRAVEL)
    ult: { dustjaw: "sinkhole", adobe: "fort" },     // form: its Ultimate
    boulder: { reach: 7, r: 1, wait: 2, turns: 2, onto: 0.5, near: 1.2, flee: 0.85 },   // hexes (tiles in real time) to where it is aimed; the ring's hexes round where it lands; rounds till it lands in a card battle (it lands as the round `wait` after the one it was played in begins); real time: its wait in turns, the tiles from the mark a body is defeated in, the tiles the ring reaches, the tiles a body walks off it to
    fort: { turns: 3, hp: 12, at: [0.5, 0.4, 0.6, 0.3, 0.7], far: 12, step: 0.25, rt: { r: 0.5, gap: 0.9, len: 6, reach: 8, press: 0.55, bite: 60, body: 0.3 } },   // turns it stands; health a hex (a block in real time); where along the line between the sides its line may cross (halfway first); hexes it runs each way at most; the step its line is laid by; real time: a block's size and spacing, tiles each way, the tiles it looks for enemies in, how near an enemy strikes a block and how often (frames), a body's size
    sink: { reach: 6, r: 1, near: 1.2, mult: 2, turns: 1, under: true, dip: 22 },   // hexes (tiles in real time) to the enemy picked; the hexes round its own; in real time, the tiles round it; × its power; ROOTED's turns (the owner's: "One turn"); under: in a card battle DUSTJAW stays under the ground while it holds them (the look); dip: how far a body it holds sinks in the 2D frame, px
    life: { under: 34, sink: 70, dive: 22, close: 16, fall: 10, land: 46, fade: 24 },   // frames: the looks; DUSTJAW's dive (its body's motion in the 3D view); the pit closing; the boulder's fall, and its landing's look after it touches; a fort's fading
    col: { dirt: "#b9925e", dark: "#5c4733", dust: "#dcc8a6", tooth: "#efe6d2", brick: "#a39d94", shade: "#2b2119" },
    rnd: null,                                       // (a test's draw for the slow)
};
const _gm = { drops: [], forts: [] };                // a card battle's boulders still to land { by, x, y, key, ring, round, fx }; real time's forts { by, parts, cx, cy, nx, ny, until, fx }
// BOULDER's ring blow in real time: a second attack's share of its shot, typed Earthquake (the owner's), read from its special attack as a Mage's shot is
const DMG_HIT_BOULDER = Object.freeze({ which: "alt", stat: "sp", type: "earthquake" });
// SINKHOLE's damage: an Ultimate's blow (`special`: no energy card scales it), typed Earthquake (the owner's), read from its attack as a physical blow is
const DMG_HIT_SINKHOLE = Object.freeze({ which: "special", stat: "atk", type: "earthquake" });
function groundMoveIs(id) { return !!id && GROUND_MOVES.moves[id] === true; }
function groundMoveReach(id) { return id === "from_under" ? GROUND_MOVES.under.len : id === "boulder" ? GROUND_MOVES.boulder.reach : undefined; }
// BOULDER'S OWN CLOCK in a card battle (THE AGENT'S READING, for the owner): it lands at the end of the next round (the owner's), so it never charges as a Mage's cards do (js/cardbattle.js
// _cbChargeTurns: a charge would land it a round or two later still); it recharges instead, as a Brawler's second attack does (_cbCools: RECHARGE 2 TURNS), so one boulder falls at a time
function groundOwnClock(id) { return id === "boulder"; }
function _gmForm(a) { return a && a.evolved ? (typeof dmgFormId === "function" ? dmgFormId(a) : a.evolved) : null; }
// BRICK ARMOUR (ADOBE's ability): a Slashing, Piercing or Crushing hit's physical part on it ×DMG_RESIST (js/damage.js dmgApply), on top of its species row (an Elemental resists Slashing and
// Piercing already, so those two land ×0.49 on it, Crushing ×0.7). Either side's ADOBE, everywhere.
const _GM_PHYS = { slashing: 1, piercing: 1, crushing: 1 };
function groundArmoured(a) { return !!a && a.isFollower === true && !!GROUND_MOVES.armour[_gmForm(a)]; }
function groundArmourMult(t, ptype) { return ptype && _GM_PHYS[ptype] && groundArmoured(t) ? (typeof DMG_RESIST !== "undefined" ? DMG_RESIST : 0.7) : 1; }
// GRAVEL UNDER WALLS AND COVER: ADOBE's everyday shot, in a card battle (js/cardbattle.js _cbHitsFrom: the room's sight test does not cut its line; a raised wall or murk still does) and the shot
// itself in flight (js/game.js: a wall or cover does not stop it; js/npc.js: in a card battle's turn it shoots at the enemy its card is on, seen or not)
function groundShotUnder(u, kind) { return (kind === "basic" || kind === "chance") && !!u && u.isFollower === true && !!GROUND_MOVES.shotUnder[_gmForm(u)]; }
function groundShotPasses(p) { return !!p && p.kind === "gravel" && groundShotUnder(p.source, "basic"); }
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
// BOULDER: a hex within its reach and in sight, and the 6 round it (a blast's shape: dropped on a hex, or on an enemy for the hex it stands on)
CARD_SHAPES.boulder = { kind: "blast", r: () => GROUND_MOVES.boulder.r, ground: true };
// FORT: dropped anywhere (`self`: js/cardshapes.js cardShapeAim); its hexes are the game's to place (groundUltShape, through js/cardults.js cardUltShape)
CARD_ULTS.adobe = { kind: "fort", self: true, ground: true, ult: true };
if (typeof _CU_FACE_ICON !== "undefined") _CU_FACE_ICON.fort = "line";
function groundUltShape(def, S, C) {
    if (!def || def.kind !== "fort") return null;
    const hexes = _gmFortHexes(C.f); if (!hexes || !hexes.length) return C.bad("NO ROOM FOR ITS WALL");
    S.hit = hexes; S.wall = hexes; S.mask = []; S.aim = []; S.maskSet = new Set(); return S;
}
// WHERE THE FORT STANDS ("ADOBE: the game places it"): square to the line from the middle of your squad to the middle of the enemies, through the point halfway along it (both middles together:
// from ADOBE to its nearest enemy), across the room until the floor ends or a wall cuts it. A hex where someone stands is left open; of the five lines near the middle (GROUND_MOVES.fort.at),
// the first with no such hex, else the one with fewest. Null with no enemy, or nowhere to stand it.
function _gmFortHexes(f) {
    if (typeof _cb === "undefined" || !_cb.lay || !f) return null;
    const mine = (typeof _cbSquad === "function" ? _cbSquad() : []).filter(g => g && !g.dead), foes = _cb.foes.filter(_gmFoe); if (!foes.length) return null;
    const mid = L => { let x = 0, y = 0; for (const a of L) { const s = _cbSq(a); x += s[0]; y += s[1]; } return [x / L.length, y / L.length]; };
    let M = mid(mine.length ? mine : [f]), E = mid(foes);
    if (Math.hypot(E[0] - M[0], E[1] - M[1]) < 0.75) { M = _cbSq(f); E = _cbSq(_csNearest(foes, M)); }
    const dx = E[0] - M[0], dy = E[1] - M[1], L = Math.hypot(dx, dy); if (!(L > 0.5)) return null;
    const C = GROUND_MOVES.fort, vx = -dy / L, vy = dx / L, taken = new Set([...(typeof _tsTaken === "function" ? _tsTaken(null) : []), ...(typeof _cuTaken === "function" ? _cuTaken(null) : [])]);
    let best = null;
    for (const t of C.at) {
        const cx = M[0] + dx * t, cy = M[1] + dy * t, c0 = cardHex(cx, cy); if (!_csFloor(c0[0], c0[1])) continue;
        const keys = new Set(), out = [];
        for (const sg of [1, -1]) for (let s = sg > 0 ? 0 : C.step; s <= C.far; s += C.step) {
            const x = cx + vx * s * sg, y = cy + vy * s * sg, h = cardHex(x, y), k = cardHexKey(h[0], h[1]);
            if (!_csFloor(h[0], h[1]) || !_csWalks(cx, cy, x, y)) break;
            if (!keys.has(k)) { keys.add(k); out.push(h); }
        }
        const open = out.filter(h => !taken.has(cardHexKey(h[0], h[1]))), gaps = out.length - open.length;
        if (open.length && (!best || gaps < best.gaps || (gaps === best.gaps && open.length > best.hexes.length))) best = { hexes: open, gaps };
        if (best && !best.gaps) break;
    }
    return best ? best.hexes : null;
}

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
    if (id === "boulder") {   // (its shadow on the hex now; it lands on the battle's clock: groundTurn)
        const T = S.tile; if (!T) return false;
        const k = cardHexKey(T[0], T[1]), ring = S.hit.filter(c => cardHexKey(c[0], c[1]) !== k).map(c => [c[0], c[1]]), hold = typeof TS_FX !== "undefined" ? TS_FX.hold : 1e5;
        const D = { by: f, x: T[0], y: T[1], key: k, ring, round: _cb.round, fx: null };
        D.fx = _gmFx({ type: "boulder", by: f, x: T[0], y: T[1], ring, cb: true, landed: undefined, color: GROUND_MOVES.col.shade, radius: GROUND_MOVES.boulder.r + 0.5, life: hold, maxLife: hold, element: "ground" });
        _gm.drops.push(D); _gmWord({ x: T[0], y: T[1] }, "BOULDER", GROUND_MOVES.col.dust);
        return true;
    }
    return false;
}

// ── IN A CARD BATTLE: THE BOULDER ON THE BATTLE'S CLOCK (js/cardshapes.js cardShapeStays: "you" as your round begins, "end" with the battle) ──
// "End of next round": played in round N, it lands as round N + GROUND_MOVES.boulder.wait begins, so through the rest of round N and the whole of the next its shadow is there to step off.
function groundTurn(at) {
    if (typeof _cb === "undefined" || !_gm.drops.length) return;
    if (at === "end") { for (const D of _gm.drops) if (D.fx) D.fx.life = Math.min(D.fx.life, GROUND_MOVES.life.fade); _gm.drops = []; return; }
    if (at !== "you") return;
    const due = _gm.drops.filter(D => _cb.round >= D.round + GROUND_MOVES.boulder.wait); if (!due.length) return;
    _gm.drops = _gm.drops.filter(D => due.indexOf(D) < 0);
    for (const D of due) _gmLand(D);
}
// IT LANDS: whoever stands on its hex is defeated outright, an enemy (a boss too) or one of yours (ADOBE itself too); never the cube. Each enemy on the hexes round it takes a second attack's share
// of ADOBE's basic hit as Earthquake (js/damage.js DMG_FORM.adobe.alt), yours none.
function _gmLand(D) {
    const f = D.by, f0 = _gmF(), foes = _cb.foes.filter(_gmFoe), on = a => { const s = _cbSq(a); return cardHexKey(s[0], s[1]); };
    const crushed = foes.concat(typeof _cbSquad === "function" ? _cbSquad() : []).filter(a => on(a) === D.key), ring = new Set(D.ring.map(c => cardHexKey(c[0], c[1]))), hurt = [];
    for (const a of crushed) _gmCrush(a, f);
    for (const a of foes) if (!a.dead && ring.has(on(a))) { hurt.push(a); cardBattleSpreadBlow(a, f, "ground"); }
    if (typeof _cbLogAdd === "function") _cbLogAdd("BOULDER LANDS" + (crushed.length ? " · " + crushed.map(a => _cbLogName(a)).join(", ") + " DEFEATED" : ""), "you");
    if (typeof shake !== "undefined") shake = Math.max(shake, 6);
    if (D.fx) { D.fx.landed = f0; D.fx.life = D.fx.maxLife = GROUND_MOVES.life.fall + GROUND_MOVES.life.land; D.fx.crushed = crushed.length; D.fx.hits = hurt.map(a => [a.x, a.y]); }
}
// defeated outright, whatever its health (a boss too): no shield, block or cap stands in the way; never the cube, nor the catalog's dummy
function _gmCrush(a, by) {
    if (!a || a.dead || a.showcaseDummy || (typeof player !== "undefined" && a === player)) return false;
    a.health = 0; a.dead = true; if (by) a.lastAttacker = typeof hitSource === "function" ? hitSource(by) : by;
    if (by && typeof cardBattleFelled === "function") cardBattleFelled(a, by);   // (ON A ROLL's knockout, as any blow's)
    const src = by && (typeof hitSource === "function" ? hitSource(by) : by);   // (and a knockout's Ultimate charge, as any blow's: js/helpers.js applyDamage; not for one of its own side)
    if (src && src.isFollower && src.team === "green" && a.team !== "green" && (typeof followerUltCharges !== "function" || followerUltCharges(src))) src.ultimateCharge = Math.min(100, (+src.ultimateCharge || 0) + 20);
    _gmWord(a, "CRUSHED", a.team === "green" ? "#19e6c1" : "#ff8a6a");
    return true;
}
// ENEMIES STEP OFF IF THEY CAN (the owner, 2026-12-12; js/cardbattle.js _cbNextFoe, _cbSpeedStart): the hexes under a shadow
function _gmShadowKeys() { const s = new Set(); for (const D of _gm.drops) s.add(D.key); return s; }
function groundShadowOn(a) { if (!_gm.drops.length || !a || typeof _cbSq !== "function") return false; const s = _cbSq(a), k = cardHexKey(s[0], s[1]); return _gm.drops.some(D => D.key === k); }
// on a shadow and able to walk this turn (not ROOTED, not held): it will walk off rather than block
function groundShadowFlees(a) { return groundShadowOn(a) && typeof _cbTiles === "function" && _cbTiles(a) > 0; }
// its walk off the shadow this turn: to a free hex it can reach that no shadow is on, the one it can strike its prey from first, else the nearest its prey, the fewest steps breaking a tie;
// null when it is on none or cannot walk (it stays, and is defeated if it is still there when the boulder lands)
function groundShadowStep(a, prey) {
    if (!groundShadowOn(a) || typeof _cbReachable !== "function") return null;
    const R = _cbReachable(a); if (!R) return null;
    const bad = _gmShadowKeys(), q = prey ? _cbSq(prey) : null; let best = null, bs = -Infinity;
    for (const k of R.ends) { if (bad.has(k)) continue; const c = R.at.get(k), can = prey && _cbHitsFrom(c[0], c[1], a, prey, "basic") ? 1 : 0, d = q ? Math.hypot(c[0] - q[0], c[1] - q[1]) : 0, s = can * 1e4 - d * 10 - R.steps.get(k);
        if (s > bs) { bs = s; best = k; } }
    return best ? _cbPathTo(R, best) : null;
}
// nor does an enemy walk onto one: a walk that would end on a shadow ends before it (null: no step left)
function groundShadowTrim(walk) {
    if (!walk || !_gm.drops.length) return walk;
    const bad = _gmShadowKeys(); let n = walk.length; while (n > 0 && bad.has(cardHexKey(walk[n - 1][0], walk[n - 1][1]))) n--;
    return n ? walk.slice(0, n) : null;
}

// ── IN A CARD BATTLE: the Ultimate played (js/cardults.js cardUltFire): SINKHOLE on its shape; true when it went off (its meter spent) ──
function groundUltFire(f, S) {
    if (!f || !S || !S.ok || typeof _cb === "undefined" || !(f.ultimateCharge >= 100) || !groundUltIs(f)) return false;
    if (GROUND_MOVES.ult[f.evolved] === "fort") return _gmFortFire(f, S);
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
// FORT in a card battle: a wall of the Technicians' kind on its hexes (js/techsecond.js, GLACIER WALL's: _cbGrid's taken hexes, techSecondBlocks, techSecondWallBite), in GROUND's colours, for
// GROUND_MOVES.fort.turns turns, each hex GROUND_MOVES.fort.hp health
function _gmFortFire(f, S) {
    const C = GROUND_MOVES.fort, hexes = (S.wall || S.hit || []).map(c => [c[0], c[1]]); if (!hexes.length || typeof _tsZone !== "function") return false;
    f.ultimateCharge = 0;
    const Z = _tsZone("wall", hexes, f, C.turns, { hp: new Map(hexes.map(c => [cardHexKey(c[0], c[1]), C.hp])), col: GROUND_MOVES.col.brick, fort: true });
    const m = hexes[Math.floor(hexes.length / 2)];
    if (typeof _tsFx === "function") _tsFx({ type: "fortwall", by: f, x: m[0], y: m[1], hexes: Z.hexes.slice(), keys: Z.hexes.map(c => cardHexKey(c[0], c[1])), hp0: C.hp, element: "ground" }, Z);
    if (typeof _cbLogAdd === "function") _cbLogAdd("FORT · " + hexes.length + " HEXES", "you");
    if (typeof _ultSay === "function") _ultSay(f, "FORT", GROUND_MOVES.col.dust);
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

// BOULDER (js/moves.js MOVES.boulder; js/evolution.js altTick: a Mage winds up, standing still, then the move). At the nearest enemy it can see within its reach: a shadow where that enemy
// stands, and GROUND_MOVES.boulder.turns turns' time later the boulder lands there (groundBoulderTick). True when it went off. In a card battle it is the card's (groundMoveFire).
function boulderDrop(f) {
    if (!f || typeof _evoFoesSeen !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    const C = GROUND_MOVES.boulder, t = _evoNearest(f.x, f.y, _evoFoesSeen(f.x, f.y, C.reach)); if (!t) return false;
    const f0 = _gmF(), wait = _gmTurnFrames(C.turns), L = GROUND_MOVES.life, life = wait + L.fall + L.land;
    _gmFx({ type: "boulder", by: f, x: t.x, y: t.y, rt: true, t0: f0, landAt: f0 + wait, landed: undefined, color: GROUND_MOVES.col.shade, radius: C.near + 0.3, life, maxLife: life, element: "ground" });
    { const dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy) || 1; f.dirX = dx / d; f.dirY = dy / d; }
    f._sigAt = f0; f._sigCd = moveWindupFrames("boulder"); f.state = "attack"; f.attackAnim = 0;
    if (typeof _evoSay === "function") _evoSay(f, "BOULDER", GROUND_MOVES.col.dust);
    return true;
}
// THE BOULDER IN REAL TIME, each frame of a 'boulder' (js/elements.js updateElementEffects): while its shadow waits, every body on it that can move walks off it at its own pace, yours too (a
// body held still, frozen, stunned, asleep or ROOTED, stays); then it lands: within GROUND_MOVES.boulder.onto tiles of the mark a body is defeated outright (yours too, never the cube), and each
// enemy it can see from there within GROUND_MOVES.boulder.near tiles takes a second attack's share of ADOBE's shot as Earthquake. A card battle begun meanwhile: it fades, landing on no one.
function groundBoulderTick(e) {
    if (!e || !e.rt || e.landed !== undefined) return;
    const C = GROUND_MOVES.boulder, f0 = _gmF();
    if (typeof cardBattleActive === "function" && cardBattleActive()) { e.landed = -1; e.life = Math.min(e.life, GROUND_MOVES.life.fade); return; }
    const bodies = (typeof followers !== "undefined" ? followers.filter(g => g && !g.dead && g.team === "green") : []).concat(_evoFoes(e.x, e.y, C.flee + 1));
    if (f0 < e.landAt) { for (const a of bodies) _gmStepOff(a, e, C.flee); return; }
    e.landed = f0; e.life = Math.min(e.life, GROUND_MOVES.life.fall + GROUND_MOVES.life.land);
    let n = 0; for (const a of bodies) if (Math.hypot(a.x - e.x, a.y - e.y) <= C.onto && _gmCrush(a, e.by)) n++;
    const by = e.by, amt = ((by && by.stats && by.stats.specialAttack > 0 ? by.stats.specialAttack : 10) * (typeof MAGE_SHOT_MULT !== "undefined" ? MAGE_SHOT_MULT : 0.5)) * _gmShare(), hits = [];
    if (typeof applyDamage === "function") for (const a of _evoFoesSeen(e.x, e.y, C.near)) if (!a.dead) { hits.push([a.x, a.y]); applyDamage(a, amt, by, "ground", false, false, DMG_HIT_BOULDER); }
    e.crushed = n; e.hits = hits;
    if (typeof shake !== "undefined") shake = Math.max(shake, 6);
}
// a body on the shadow walks off it: straight out from its middle (from the middle itself: away from ADOBE), at its own pace (slowed, the slow's share), onto floor it can stand on, turning up
// to 90° either way where a wall is; none held still
const _GM_TURNS = [0, 0.785, -0.785, 1.571, -1.571];
function _gmStepOff(a, e, R) {
    if (!a || a.dead || (typeof player !== "undefined" && a === player) || a.showcaseDummy) return;
    const dx = a.x - e.x, dy = a.y - e.y, d = Math.hypot(dx, dy); if (d >= R) return;
    if (a.frozen || a.stunned > 0 || a.asleep > 0 || a._gmHeldUntil > _gmF()) return;
    const sp = (a.moveSpeed || 0) * (a.slowed > 0 && a.slowFactor >= 0 && a.slowFactor < 1 ? a.slowFactor : 1); if (!(sp > 0)) return;
    let ux = dx, uy = dy; if (d <= 1e-4) { const b = e.by; ux = b ? e.x - b.x : 1; uy = b ? e.y - b.y : 0; } const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    for (const t of _GM_TURNS) { const c = Math.cos(t), s = Math.sin(t), nx = a.x + (ux * c - uy * s) * sp, ny = a.y + (ux * s + uy * c) * sp;
        if (typeof facilityStandOk === "function" && !facilityStandOk(nx, ny)) continue;
        a.x = nx; a.y = ny; return; }
}
// FORT (js/elements.js FORM_ULTIMATES.adobe: its squad card's ULTIMATE). With an enemy it can see within GROUND_MOVES.fort.rt.reach tiles: a row of brick blocks square to the line from the middle
// of your followers near it to the middle of those enemies, through the point halfway along it, out each way until a wall or the floor's edge; for GROUND_MOVES.fort.turns turns' time. No body
// crosses it (groundFortKeep) and no blow passes it, from either side (groundFortStops; a shot stops at it: groundFortShotStop); an enemy pressed to a block strikes it (groundFortTick). None in
// reach: nothing, and its charge is kept. In a card battle it is the card's (groundUltFire).
function fortFire(f) {
    if (!f || !(f.ultimateCharge >= 100) || typeof _evoFoesSeen !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    const C = GROUND_MOVES.fort.rt, foes = _evoFoesSeen(f.x, f.y, C.reach); if (!foes.length) return false;
    const mine = (typeof followers !== "undefined" ? followers : []).filter(g => g && !g.dead && g.team === "green" && Math.hypot(g.x - f.x, g.y - f.y) <= C.reach);
    const mid = L => [L.reduce((s, a) => s + a.x, 0) / L.length, L.reduce((s, a) => s + a.y, 0) / L.length];
    let M = mid(mine.length ? mine : [f]), E = mid(foes);
    if (Math.hypot(E[0] - M[0], E[1] - M[1]) < 0.75) { M = [f.x, f.y]; const t = _evoNearest(f.x, f.y, foes); E = [t.x, t.y]; }
    const dx = E[0] - M[0], dy = E[1] - M[1], L = Math.hypot(dx, dy); if (!(L > 0.3)) return false;
    const ok = (x, y) => typeof facilityStandOk !== "function" || facilityStandOk(x, y), sees = (x0, y0, x1, y1) => typeof facilityLosFrom !== "function" || facilityLosFrom(x0, y0, x1, y1);
    let cx = null, cy = null; for (const t of GROUND_MOVES.fort.at) { const x = M[0] + dx * t, y = M[1] + dy * t; if (ok(x, y)) { cx = x; cy = y; break; } } if (cx === null) return false;
    const vx = -dy / L, vy = dx / L, parts = [{ x: cx, y: cy, r: C.r, hp: GROUND_MOVES.fort.hp }];
    for (const sg of [1, -1]) for (let s = C.gap; s <= C.len + 1e-9; s += C.gap) { const x = cx + vx * s * sg, y = cy + vy * s * sg; if (!ok(x, y) || !sees(cx, cy, x, y)) break; parts.push({ x, y, r: C.r, hp: GROUND_MOVES.fort.hp }); }
    const f0 = _gmF(), until = f0 + _gmTurnFrames(GROUND_MOVES.fort.turns);
    f.ultimateCharge = 0; _gm.forts = _gm.forts.filter(O => O.until > f0);
    const O = { by: f, parts, cx, cy, nx: dx / L, ny: dy / L, until, fx: null };
    _gm.forts.push(O);
    O.fx = _gmFx({ type: "fortwall", rt: true, by: f, x: cx, y: cy, fort: O, parts, hp0: GROUND_MOVES.fort.hp, life: until - f0 + GROUND_MOVES.life.fade, maxLife: until - f0 + GROUND_MOVES.life.fade, element: "ground" });
    for (const a of (typeof followers !== "undefined" ? followers : []).concat(_evoFoes(cx, cy, C.len + 1))) {   // (one standing where a block rises is put out to its own side: yours to theirs, an enemy to its)
        if (!a || a.dead) continue; const sg = Math.sign((a.x - cx) * O.nx + (a.y - cy) * O.ny) || (a.team === "green" ? -1 : 1);
        groundFortKeep(a, a.x + O.nx * 0.01 * sg, a.y + O.ny * 0.01 * sg); }
    if (typeof _ultSay === "function") _ultSay(f, "FORT", GROUND_MOVES.col.dust);
    return true;
}
function _gmFortOn(O, f0) { return !!O && O.until > f0 && O.parts.some(c => c.hp > 0); }
// NO BODY CROSSES IT (js/techabilities.js techShieldKeep, where every body's step is held by a Photonic Shield and REEF's rock: a follower's, a robot form's, a knock's, a dash's): out of each block
// it pressed into, the way it came; never the cube
function groundFortKeep(a, px, py) {
    if (!_gm.forts.length || !a || (typeof player !== "undefined" && a === player)) return;
    const f0 = _gmF(), B = GROUND_MOVES.fort.rt.body;
    for (const O of _gm.forts) { if (!_gmFortOn(O, f0)) continue;
        for (const c of O.parts) { if (!(c.hp > 0)) continue;
            const need = c.r + B, dx = a.x - c.x, dy = a.y - c.y, d = Math.hypot(dx, dy); if (d >= need) continue;
            let ux, uy; if (d > 1e-6) { ux = dx / d; uy = dy / d; } else { const ex = px - c.x, ey = py - c.y, e = Math.hypot(ex, ey) || 1; ux = ex / e; uy = ey / e; }
            const side = (px - O.cx) * O.nx + (py - O.cy) * O.ny, now = ux * O.nx + uy * O.ny; if (side * now < 0) { ux -= 2 * now * O.nx; uy -= 2 * now * O.ny; }   // (pushed out on the side it came from)
            a.x = c.x + ux * need; a.y = c.y + uy * need;
            if (typeof facilityConstrain === "function") facilityConstrain(a, px, py);   // (and the walls still hold it)
        } }
}
// NO BLOW PASSES IT (js/helpers.js applyDamage): a blow whose striker and target stand on either side of a standing block, the line between them through it, does not land
function groundFortStops(target, source) {
    if (!_gm.forts.length || !target || !source || typeof _techSegCircle !== "function") return false;
    const s = typeof hitSource === "function" ? hitSource(source.by || source) : source; if (!s || s === target || !Number.isFinite(s.x) || !Number.isFinite(target.x)) return false;
    const f0 = _gmF();
    for (const O of _gm.forts) { if (!_gmFortOn(O, f0)) continue;
        const a = (s.x - O.cx) * O.nx + (s.y - O.cy) * O.ny, b = (target.x - O.cx) * O.nx + (target.y - O.cy) * O.ny; if (a * b > 0) continue;
        for (const c of O.parts) if (c.hp > 0 && _techSegCircle(s.x, s.y, target.x, target.y, c.x, c.y, c.r) !== null) return true; }
    return false;
}
// a shot's step from (x0, y0) to (x1, y1) that runs into a standing block stops where it meets it, whoever fired it (js/game.js, with the walls' and REEF's): { x, y } or null
function groundFortShotStop(x0, y0, x1, y1) {
    if (!_gm.forts.length || typeof _techSegCircle !== "function") return null;
    const f0 = _gmF(); let best = null, bt = Infinity;
    for (const O of _gm.forts) { if (!_gmFortOn(O, f0)) continue;
        for (const c of O.parts) { if (!(c.hp > 0)) continue; const t = _techSegCircle(x0, y0, x1, y1, c.x, c.y, c.r); if (t === null || t >= bt) continue; bt = t; best = { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, fort: O }; } }
    return best;
}
// THE FORT'S CLOCK IN REAL TIME, each frame of a 'fortwall' (js/elements.js updateElementEffects): an enemy pressed to a block strikes it once every GROUND_MOVES.fort.rt.bite frames for its power;
// a block at 0 is down; all down, or its time out, or a card battle begun, it is gone and its look fades
function groundFortTick(e) {
    const O = e && e.fort; if (!O) return;
    const C = GROUND_MOVES.fort.rt, f0 = _gmF();
    if (typeof cardBattleActive === "function" && cardBattleActive()) O.until = Math.min(O.until, f0);
    if (_gmFortOn(O, f0)) {
        for (const c of O.parts) { if (!(c.hp > 0)) continue;
            for (const a of _evoFoes(c.x, c.y, c.r + C.press)) { if (f0 - (a._gmFortHitAt || -1e9) < C.bite) continue; a._gmFortHitAt = f0; c.hp -= Math.max(1, a.power || 1); c.hitAt = f0; if (c.hp <= 0) { c.hp = 0; c.downAt = f0; } } }
        if (_gmFortOn(O, f0)) return;
        O.until = Math.min(O.until, f0);
    }
    const i = _gm.forts.indexOf(O); if (i >= 0) _gm.forts.splice(i, 1);
    if (!e.goneAt) { e.goneAt = f0; e.life = Math.min(e.life, GROUND_MOVES.life.fade); }
}

// ── THE CARDS' WORDS (js/cardshapes.js CARD_SAYS, js/cardults.js CARD_ULT_SAYS, in the card face's markup: [[keyword]], {{number}}, <<when>>) ──
CARD_SAYS.from_under = f => "<<Each enemy hit:>> " + _csN(Math.round(_gmShare() * 100) + "%") + " of its basic hit. " + _csN(Math.round(_gmSlowOdds(f) * 100) + "%") + " chance " + _csKw("SLOWED") + " " + _csN(_gmTurnsWord(GROUND_MOVES.under.slow)) + ".";
CARD_ULT_SAYS.dustjaw = () => "1 enemy in " + GROUND_MOVES.sink.reach + " hexes · It + the " + _csSquares(GROUND_MOVES.sink.r, true) + " round it hurt and " + _cuK("ROOTED") + " " + _cuN(_gmTurnsWord(GROUND_MOVES.sink.turns)) + ": no MOVE.";
CARD_SAYS.boulder = () => "<<End of next round:>> its hex " + _csKw("DEFEATED") + ", yours too. Round it: " + _csN(Math.round(_gmShare() * 100) + "%") + " of its basic hit.";   // (three lines on the card's face, tests/cardface.js: that the ring hurts only enemies is on its INFO card)
CARD_ULT_SAYS.adobe = () => "Across the field · A brick wall, " + _cuN(GROUND_MOVES.fort.hp) + " health a hex, " + _cuN(_gmTurnsWord(GROUND_MOVES.fort.turns)) + ". Nothing walks or attacks through it.";   // (short: the card's face has one line of 198 px for where it goes and three for what it does, tests/cardface.js; the pop-up's line 82 letters or fewer, js/cardults.js cardUltSays)

// ── ITS INFO (js/unitinfo.js followerInfo): its second attack's rows (MOVE_INFO, as every move's), its ability, its Ultimate's numbers ──
// FROM UNDER's rows: in a fight in real time, and what its card does in a card battle
function groundMoveRows(id) {
    if (id === "boulder") {
        const B = GROUND_MOVES.boulder, pc = Math.round(_gmShare() * 100), sec = _gmTurnFrames(B.turns) / 60;
        return [["REACH", "where the nearest enemy it can see within " + B.reach + " tiles stands"], ["WIND-UP", (typeof _uiSec === "function" ? _uiSec(moveWindupFrames(id)) : "2.5 s")],
            ["LANDS", sec + " s later: within " + B.onto + " tiles of its shadow, defeated outright, yours too (never your cube); every body on the shadow that can move walks off it"],
            ["DAMAGE", pc + "% of its shot to each enemy within " + B.near + " tiles of it, earthquake"],
            ["IN A CARD BATTLE", "a hex within " + B.reach + ": at the end of next round whoever is on it is defeated, yours too; each enemy on the " + (typeof _csSquares === "function" ? _csSquares(B.r, true) : 6) + " hexes round it " + pc + "% of its basic hit; an enemy on its shadow steps off it if it can"],
            ["EFFECT", "A boulder drops from the sky. Its shadow is there first, so a body that can move gets out from under it"]];
    }
    if (id !== "from_under") return [];
    const U = GROUND_MOVES.under, pc = Math.round(_gmShare() * 100), odds = typeof PRIMARY_STATUS_CHANCE !== "undefined" ? PRIMARY_STATUS_CHANCE : 0.25;
    return [["REACH", "a row of " + U.len + " tiles from it, toward the nearest enemy it can see"], ["WIND-UP", (typeof _uiSec === "function" ? _uiSec(moveWindupFrames(id)) : "2.5 s")],
        ["DAMAGE", pc + "% of its bite (" + (typeof _uiX === "function" ? _uiX(Math.round(_gmBite() * _gmShare() * 100) / 100) : "0.33×") + " its attack) to each enemy on the row, earthquake"],
        ["SLOWED", Math.round(odds * 100) + "% of the enemies it hits, as its bite slows"],
        ["IN A CARD BATTLE", "a row of " + U.len + " hexes, cut where a wall stands: " + pc + "% of its basic hit to each enemy on it, " + Math.round(_gmSlowOdds(null) * 100) + "% chance SLOWED " + _gmTurnsWord(U.slow)],
        ["EFFECT", "It dives and tunnels straight ahead: every enemy on the row is hit from underneath. Nobody is pushed or pulled, and it comes back up where it stood"]];
}
function groundAbilityInfo(a) {
    if (groundArmoured(a)) return { h: "ABILITY · BRICK ARMOUR", note: "Always on: it is built of bricks, so a physical hit hurts it less.", rows: [["SLASHING, PIERCING, CRUSHING", "×" + (typeof DMG_RESIST !== "undefined" ? DMG_RESIST : 0.7) + " the physical part of the hit, on top of its species' own resistance"]] };
    if (!groundAnchored(a)) return null;
    return { h: "ABILITY · ANCHORED", note: "Always on: it stands in the ground, so nothing can push or pull it. Its own steps are its own: MOVE, and a card that steps it, still work.", rows: [["PUSHES AND PULLS", "none moves it: a blow's knock, a throw, a vortex, a whirlpool"]] };
}
// SINKHOLE's numbers, added to its Ultimate's section
function groundUltRows(a) {
    if (!groundUltIs(a)) return null;
    const C = GROUND_MOVES.sink, cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : null;
    if (GROUND_MOVES.ult[a.evolved] === "fort") {
        const F = GROUND_MOVES.fort, R = F.rt;
        return [["WHERE", "the game places it: across the field, halfway between your side and the enemy's, out to the walls (in real time with an enemy it can see within " + R.reach + " tiles, up to " + R.len + " tiles each way)"],
            ["LASTS", _gmTurnsWord(F.turns) + " (" + (_gmTurnFrames(F.turns) / 60) + " s in real time), or until it is knocked down"],
            ["HEALTH", F.hp + " a hex (a block in real time); an enemy that cannot get round it strikes it"],
            ["EFFECT", "nobody walks through it and no attack passes it, from either side"]].concat(cost !== null ? [["ENERGY", cost + " in a card battle"]] : []);
    }
    return [["WHERE", "an enemy it can see within " + C.reach + " tiles (in a card battle: the enemy its card is dropped on, within " + C.reach + " hexes) and the " + (typeof _csSquares === "function" ? _csSquares(C.r, true) : 6) + " hexes touching its own"],
        ["DAMAGE", "×" + C.mult + " its power to each enemy on them, earthquake"],
        ["ROOTED", "each enemy hit, every time, through its next turn (" + (_gmTurnFrames(C.turns) / 60) + " s in real time): it cannot move and nothing pushes or pulls it, but it still attacks"]].concat(cost !== null ? [["ENERGY", cost + " in a card battle"]] : []);
}
