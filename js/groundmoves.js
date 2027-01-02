// THE GROUND LINE'S BIGGER MOVES (docs/GROUND-LINE.md §3.5 the owner's answers, §5.4 to §5.6 as built; stage 3 of five). The owner, 2026-12-11, the deep interviews ("Interview me"), and 2026-12-12,
// question boxes that named each creature. Stage 3 is built one creature at a time: DUSTJAW's (3a), ADOBE's (3b), DUST FEELER's (3c).
// BOTH KINDS OF FIGHT (the owner, 2026-12-12, asked whether card battles alone are right: "DUSTJAW: real-time fights too"): a GROUND form's second attack and its Ultimate work in a CARD BATTLE
// (cards, on hexes, counted in turns: the rules below "IN A CARD BATTLE") and in a FIGHT IN REAL TIME (the game as it was: its second attack a row of js/moves.js MOVES, chosen on its INFO as
// every form's; its Ultimate js/elements.js FORM_ULTIMATES, fired from its squad card; tiles and frames: "IN A FIGHT IN REAL TIME"). Its ABILITY is always on, everywhere, on either side.
//   DUSTJAW  (THE NEW ONE since 2026-12-29, docs/GROUND-LINE.md §3.1; until then a worm whose moves were FROM UNDER and ANCHORED: §5.4, history)
//            HOOD CHOMP  its everyday hit, Crushing (the owner: "DUSTJAW: hood chomp", "DUSTJAW: Crushing"; js/elements.js ELEMENT_ATTACKS.ground).
//            BULLDOZE    its second attack. The owner: "DUSTJAW: bulldoze": "hood down, he drives straight ahead and shoves whoever is in front of him back"; "DUSTJAW: 2 hexes"; one shoved into
//                        a wall or another creature: "DUSTJAW: extra damage". The first enemy on its row takes a second attack's share of its basic hit (60%: js/cardbattle.js CARD_SPREAD),
//                        DUSTJAW comes to a stop on the free hex before it, and it is pushed 2 hexes on along the row (js/cardbattle.js cardBattlePush); stopped short, it takes a CRASH (groundCrash).
//            DIGS IN     its ability. The owner: "DUSTJAW: digs in": "if he did not move this round, he takes less damage"; "DUSTJAW: 30% less" (groundDugMult, js/damage.js dmgApply). A round is a
//                        card battle's: in a fight in real time it does nothing. Moved is off the hex it began the round on, its own step or a shove (js/passives.js _psMoved).
//            SINKHOLE    its Ultimate, kept. The owner: "Sinkhole": "the ground caves in under a group of enemies; they are hurt, dragged into the hole and stuck there for a while"; "Where you aim
//                        it": "under an enemy you pick some way off and the hexes touching it"; "Attack but not move"; "One turn". The enemy picked and those on the 6 hexes touching its own
//                        are hurt and ROOTED through their next turn (the state of the Stonepetal's TAPROOT, js/techsecond.js: no MOVE, not pushed, it still attacks).
//                        THE HOLD IS CERTAIN (the owner, 2026-12-12: "DUSTJAW: holds every time", asked with the rule named: by the rule of 2026-12-06 an Ultimate's own effect lands 25% of the
//                        time, and this is an exception to it). ITS DAMAGE IS EARTHQUAKE (the owner, 2026-12-12: "DUSTJAW: Earthquake"; every other Ultimate's is Elemental).
//                        ITS LOOK (the owner, 2026-12-29: "DUSTJAW: just the pit"): the ground caves in and they sink into it; nothing else shows. (The worm's mouth and teeth under them are gone.)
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
//   DUST FEELER TUNNEL   its second attack, no damage. The owner: a tunnel between two spots, "Only your squad", then 2026-12-12 "DUST FEELER: from itself" (near end under it, far end where
//                        the card is dropped, up to 6 hexes: the 6 the agent's), "DUST FEELER: the whole move" (a trip is a follower's whole MOVE), "DUST FEELER: yes, under walls", "DUST FEELER:
//                        2 turns" (open). In a card battle the far end is a square of the follower's MOVE (groundTunnelReach, js/cardbattle.js _cbReachable/_cbWalkTick); in real time your
//                        followers near an end whose enemy is nearer the other go through by themselves (groundTunnelTick; the agent's reading).
//            BURIED      its ability. The owner: "attacks from far away hurt it less"; "DUST FEELER: ×0.7, not next": the whole hit ×0.7 from a striker not next to it (groundBuriedMult).
//            TUNNEL NETWORK its Ultimate. The owner: the whole squad comes up anywhere; "DUST FEELER: any hex, 3 turns": a MOVE can come up on any free hex, under walls too.
// THE NAMES ARE PLACE-HOLDERS: HOOD CHOMP, BULLDOZE, DIGS IN, SINKHOLE, BOULDER, BRICK ARMOUR, FORT, TUNNEL, BURIED and TUNNEL NETWORK are labels from the owner's words and the options ("Rooted" is a state's name already, so the
// ability has another). The owner names them.
// THE AGENT'S, PROVISIONAL (docs/GROUND-LINE.md §5.4; ADOBE's §5.5, DUST FEELER's §5.6):
//   - every number the owner did not give. BULLDOZE: its row's 3 hexes, its 2 energy and its recharge (2 turns), FROM UNDER's; its damage (60% of its basic hit) and its kind, Crushing; the CRASH, half
//     its basic hit, Crushing (as CRASHING WAVE's, js/cards.js), to the one shoved and not to what it hit. SINKHOLE's reach (6 hexes), its damage (×2 its power) and its 8 energy. In real time: the
//     row 3 tiles, the shove 2 tiles by the game's own knock, no CRASH; the hole the enemy picked and those within 1.2 tiles of it; ROOTED a turn's time, 2 s (it cannot walk, no push and no pull
//     moves it, and it still attacks);
//   - DUSTJAW CAN BE PUSHED AND PULLED NOW: that nothing moves it was ANCHORED's, and DIGS IN is in ANCHORED's place. Shoved, it is off its hex, so not dug in for the rest of the round;
//   - "dragged into the hole": the enemies on its 7 hexes are in it; nobody is moved further (its middle is the enemy picked, so no hex nearer it is free);
//   - an ally on the row does not stop it: it drives past to the last free hex before the enemy (none free: it shoves from where it stands).
//   ADOBE's (docs/GROUND-LINE.md §5.5): BOULDER's reach (7 hexes, the Mages' commonest), its ring's damage (60% of its basic hit, as a second attack's share), its 2 and FORT's 8 energy (the
//     Electro Skink's and the Rimestar's costs), the boulder ignoring shields and blocks; BRICK ARMOUR ×0.7 (the game's resistance) on top of its species row; FORT's 3 turns and 12 health a hex
//     (GLACIER WALL's), its line (across the room through the point halfway between the middle of your squad and the middle of the enemies, square to the line between them; a hex where a fighter
//     stands left open, and of five lines near the middle the one with fewest such hexes). In real time: the boulder lands 2 turns' time (4 s) after it is cast, on the spot the enemy stood; within
//     half a tile of it a body is defeated, enemies within 1.2 tiles take the ring's blow, and every body on the shadow, yours too, walks off it at its own pace if it can move (the agent's reading:
//     yours are not played by hand there); the fort's blocks half a tile round and 0.9 apart, up to 6 tiles each way, standing 3 turns' time (6 s), each with 12 health, an enemy pressed to one
//     striking it once a second for its power.
// THE LOOKS (the agent's, for the owner to see): the card's hexes lit as it is dragged; an effect each ('bulldoze', 'sinkhole', 'boulder', 'fortwall') drawn by view3d/attacks_ground.js in the
// 3D view and by js/elements.js in the 2D frame.
const GROUND_MOVES = {
    moves: { bulldoze: true, boulder: true, tunnel: true },   // the ground line's second attacks (their rows: js/moves.js MOVES): in a card battle each plays by this file's rules, not as a spread attack
    plow: { len: 3, push: 2, crash: 0.5 },           // BULLDOZE: its row's hexes (tiles in real time); the hexes it shoves (the owner's 2); the CRASH, a share of its basic hit
    digs: { dustjaw: 0.7 },                          // the forms that dig in (DIGS IN), and what a hit does to one that has not moved this round (the owner's "30% less")
    armour: { adobe: 1 },                            // the forms physical hits hurt less (BRICK ARMOUR)
    shotUnder: { adobe: 1 },                         // the forms whose everyday shot runs under walls and cover (GRAVEL)
    buried: { dustfeeler: 1 },                       // the forms a hit from afar hurts less (BURIED)
    buriedNear: { cb: 1.2, rt: 1.6 },                // BURIED: "next to it": in a card battle a striker on one of the 6 hexes round it (middles under 1.2 apart, the owner's "not next"); in real time within 1.6 tiles (the agent's)
    ult: { dustjaw: "sinkhole", adobe: "fort", dustfeeler: "network" },   // form: its Ultimate
    boulder: { reach: 7, r: 1, wait: 2, turns: 2, onto: 0.5, near: 1.2, flee: 0.85 },   // hexes (tiles in real time) to where it is aimed; the ring's hexes round where it lands; rounds till it lands in a card battle (it lands as the round `wait` after the one it was played in begins); real time: its wait in turns, the tiles from the mark a body is defeated in, the tiles the ring reaches, the tiles a body walks off it to
    fort: { turns: 3, hp: 12, at: [0.5, 0.4, 0.6, 0.3, 0.7], far: 12, step: 0.25, rt: { r: 0.5, gap: 0.9, len: 6, reach: 8, press: 0.55, bite: 60, body: 0.3 } },   // turns it stands; health a hex (a block in real time); where along the line between the sides its line may cross (halfway first); hexes it runs each way at most; the step its line is laid by; real time: a block's size and spacing, tiles each way, the tiles it looks for enemies in, how near an enemy strikes a block and how often (frames), a body's size
    tunnel: { reach: 6, turns: 2, rt: { reach: 6, near: 1, door: 1.5, gain: 2, rest: 1, far: 12 } },   // TUNNEL: hexes to its far end (the agent's 6, named in the owner's question); turns it stays open (the owner's "2 turns"); real time: tiles to the enemy its far end opens by, how near that enemy, how near an end a follower goes in, how much nearer its enemy the trip must bring it, turns before it travels again, tiles an enemy is looked for in
    net: { turns: 3, rt: { far: 12, beside: 1, back: 3, gap: 2 } },   // TUNNEL NETWORK: turns (the owner's "any hex, 3 turns"); real time: tiles an enemy is looked for in, where it comes up (a Brawler beside its enemy, the others 3 tiles off it), the tiles further than that before it travels
    sink: { reach: 6, r: 1, near: 1.2, mult: 2, turns: 1, dip: 22 },   // hexes (tiles in real time) to the enemy picked; the hexes round its own; in real time, the tiles round it; × its power; ROOTED's turns (the owner's: "One turn"); dip: how far a body it holds sinks in the 2D frame, px
    life: { plow: 34, sink: 70, drive: 8, close: 16, fall: 10, land: 46, fade: 24 },   // frames: the looks; DUSTJAW's drive (its body's motion in the 3D view); the pit closing; the boulder's fall, and its landing's look after it touches; a fort's fading
    col: { dirt: "#b9925e", dark: "#5c4733", dust: "#dcc8a6", tooth: "#efe6d2", brick: "#a39d94", shade: "#2b2119", hole: "#1e1611" },
    rnd: null,                                       // (a test's draw)
};
const _gm = { drops: [], forts: [], tunnels: [], net: null };   // a card battle's boulders still to land { by, x, y, key, ring, round, fx }; real time's forts { by, parts, cx, cy, nx, ny, until, fx }; a card battle's tunnels { by, a, b, ka, kb, left, fx } and its network { by, left, fx }
// BOULDER's ring blow in real time: a second attack's share of its shot, typed Earthquake (the owner's), read from its special attack as a Mage's shot is
const DMG_HIT_BOULDER = Object.freeze({ which: "alt", stat: "sp", type: "earthquake" });
// SINKHOLE's damage: an Ultimate's blow (`special`: no energy card scales it), typed Earthquake (the owner's), read from its attack as a physical blow is
const DMG_HIT_SINKHOLE = Object.freeze({ which: "special", stat: "atk", type: "earthquake" });
function groundMoveIs(id) { return !!id && GROUND_MOVES.moves[id] === true; }
function groundMoveReach(id) { return id === "bulldoze" ? GROUND_MOVES.plow.len : id === "boulder" ? GROUND_MOVES.boulder.reach : id === "tunnel" ? GROUND_MOVES.tunnel.reach : undefined; }
// DUST FEELER'S TUNNEL GOES UNDER WALLS (the owner, 2026-12-12: "DUST FEELER: yes, under walls"): its far end is aimed at a hex in reach whatever stands between (the room's walls and cover, a wall a
// card raises, MURK: js/cardbattle.js _cbHitsFrom)
function groundUnderAll(kind, id) { return kind === "move" && id === "tunnel"; }
// BOULDER'S OWN CLOCK in a card battle (THE AGENT'S READING, for the owner): it lands at the end of the next round (the owner's), so it never charges as a Mage's cards do (js/cardbattle.js
// _cbChargeTurns: a charge would land it a round or two later still); it recharges instead, as a Brawler's second attack does (_cbCools: RECHARGE 2 TURNS), so one boulder falls at a time
// DUST FEELER'S TUNNEL has the same clock (the owner, 2026-12-12, asked whether it should wait 2 turns by class as a Technician's second attack: "DUST FEELER: open at once"): dug as it
// is played, then RECHARGE 2 TURNS.
function groundOwnClock(id) { return id === "boulder" || id === "tunnel"; }
function groundClockTell(id) { return id === "boulder" ? { text: "LANDS AT THE END OF NEXT ROUND", ok: "later" } : id === "tunnel" ? { text: "OPENS NOW", ok: "now" } : null; }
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
// DIGS IN (DUSTJAW's ability; js/damage.js dmgApply): in a card battle, a hit on one that has not moved this round, either side's, does 30% less
function groundDigs(a) { return !!a && a.isFollower === true && !!GROUND_MOVES.digs[_gmForm(a)]; }
function groundDug(a) { return groundDigs(a) && !a.dead && typeof _cb !== "undefined" && _cb.phase === "on" && !!_cb.slots && _cb.slots.has(a) && typeof passivesNoMove === "function" && passivesNoMove(a); }
function groundDugMult(t) { return groundDug(t) ? GROUND_MOVES.digs[_gmForm(t)] : 1; }
function groundUltIs(f) { return !!(f && f.evolved && GROUND_MOVES.ult[f.evolved]); }
// NOTHING PUSHES OR PULLS IT NOW (js/combat.js applyKnockback and the knock's own step; js/helpers.js vortexPullImmune): held in a SINKHOLE in a fight in real time (ROOTED there:
// sinkholeFire's frame on it). In a card battle ROOTED is the battle's own state (js/techsecond.js) and its pushes are refused there.
function groundFixed(a) { return !!a && a._gmHeldUntil > _gmF(); }

function _gmFoe(a) { return typeof _cbRedNow === "function" && _cbRedNow() ? cardBattleStrikeOk(a) : typeof _cbFoeOk === "function" && _cbFoeOk(a) && _cb.foes.indexOf(a) >= 0; }   // (an enemy of the side acting: one of yours while a robot's form casts, R4)
function _gmWord(a, text, col) { if (a && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text, color: col, size: 13, life: 50, vy: -0.04 }); }
function _gmF() { return typeof frame !== "undefined" ? frame : 0; }
function _gmTurnsWord(n) { return n + (n === 1 ? " turn" : " turns"); }
function _gmTurnFrames(n) { return Math.round(n * (typeof CARD_BATTLE !== "undefined" ? CARD_BATTLE.turnSec : 2) * 60); }   // (a turn's time in real time: "2 seconds = 1 turn")
function _gmShare() { return typeof CARD_SPREAD !== "undefined" && CARD_SPREAD.share > 0 ? CARD_SPREAD.share : 0.6; }   // (a second attack's share of the basic hit: the owner's 60%)
function _gmBite() { return typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.ground ? ELEMENT_ATTACKS.ground.bite : 0.55; }   // (its bite, × its attack)
function _gmRootCol() { return typeof TECH_SECOND !== "undefined" ? TECH_SECOND.col.root : "#ff8fc8"; }
function _gmFx(e) { if (typeof elementEffects === "undefined") return null; e._gm = true; elementEffects.push(e); return e; }
// the pit: over (x, y); `sunk` the enemies in it (the look sinks them into it), `held` how many of them it still holds; `until` the frame it lets go in real time (0 in a card battle: while
// they are ROOTED). DUSTJAW stands where it is and slams its hood down (f._gmSlamAt: its body's motion in the 3D view).
function _gmPit(f, x, y, hexes, held, until) {
    const C = GROUND_MOVES; f._gmSlamAt = _gmF();
    return _gmFx({ type: "sinkhole", by: f, x, y, hexes, sunk: held, held: held.length, until, color: C.col.dark, radius: C.sink.r + 0.5, life: C.life.sink, maxLife: C.life.sink, element: "ground" });
}

// ── THE SHAPES (js/cardshapes.js cardShapeFor: a card's hexes as it is dragged; js/cardults.js for the Ultimate's) ──
// BULLDOZE: a row of 3 hexes from its own, along the way to the enemy its card is dropped on, cut at the first enemy on it (`front`: js/cardshapes.js), the one it hits and shoves
CARD_SHAPES.bulldoze = { kind: "line", len: () => GROUND_MOVES.plow.len, front: true, ground: true };
// SINKHOLE: the enemy picked, within its reach and in sight, and the hexes touching its own (the shape PINK THICKET's seed has)
CARD_ULTS.dustjaw = { kind: "seed", reach: () => GROUND_MOVES.sink.reach, r: () => GROUND_MOVES.sink.r, ground: true, ult: true };
// BOULDER: a hex within its reach and in sight, and the 6 round it (a blast's shape: dropped on a hex, or on an enemy for the hex it stands on)
CARD_SHAPES.boulder = { kind: "blast", r: () => GROUND_MOVES.boulder.r, ground: true };
// FORT: dropped anywhere (`self`: js/cardshapes.js cardShapeAim); its hexes are the game's to place (groundUltShape, through js/cardults.js cardUltShape)
CARD_ULTS.adobe = { kind: "fort", self: true, ground: true, ult: true };
if (typeof _CU_FACE_ICON !== "undefined") _CU_FACE_ICON.fort = "line";
// TUNNEL: its near end under DUST FEELER (the owner: "DUST FEELER: from itself"), its far end the hex the card is dropped on, within its reach, under walls too (groundMoveShape)
CARD_SHAPES.tunnel = { kind: "tunnel", aim: "tile", ground: true };
if (typeof _CS_FACE_ICON !== "undefined") _CS_FACE_ICON.tunnel = "line";
// TUNNEL NETWORK: dropped anywhere; it is the whole squad's (`self`)
CARD_ULTS.dustfeeler = { kind: "network", self: true, ground: true, ult: true };
if (typeof _CU_FACE_ICON !== "undefined") _CU_FACE_ICON.network = "all";
function groundMoveShape(def, S, C) {
    if (!def || def.kind !== "tunnel") return null;
    const T = C.T, A = C.A; if (!T) return C.bad("NO HEX");
    if (T[0] === A[0] && T[1] === A[1]) return C.bad("ITS OWN HEX");
    if (Math.hypot(T[0] - A[0], T[1] - A[1]) > C.V(GROUND_MOVES.tunnel.reach) + 0.05) return C.bad("OUT OF ITS REACH");
    if (!_csFloor(T[0], T[1])) return C.bad("NOT THE FLOOR");
    S.tile = T; S.hit = [[A[0], A[1]], [T[0], T[1]]]; S.mask = []; S.aim = [{ x: T[0], y: T[1], _csTile: true }]; S.maskSet = new Set(); return S;
}
function groundUltShape(def, S, C) {
    if (def && def.kind === "network") { S.hit = []; S.wall = null; S.mask = []; S.aim = []; S.maskSet = new Set(); return S; }   // (TUNNEL NETWORK: no hexes of its own)
    if (!def || def.kind !== "fort") return null;
    const hexes = _gmFortHexes(C.f); if (!hexes || !hexes.length) return C.bad("NO ROOM FOR ITS WALL");
    S.hit = hexes; S.wall = hexes; S.mask = []; S.aim = []; S.maskSet = new Set(); return S;
}
// WHERE THE FORT STANDS ("ADOBE: the game places it"): square to the line from the middle of your squad to the middle of the enemies, through the point halfway along it (both middles together:
// from ADOBE to its nearest enemy), across the room until the floor ends or a wall cuts it. A hex where someone stands is left open; of the five lines near the middle (GROUND_MOVES.fort.at),
// the first with no such hex, else the one with fewest. Null with no enemy, or nowhere to stand it.
function _gmFortHexes(f) {
    if (typeof _cb === "undefined" || !_cb.lay || !f) return null;
    const mine = (typeof cardBattleAllies === "function" ? cardBattleAllies() : typeof _cbSquad === "function" ? _cbSquad() : []).filter(g => g && !g.dead), foes = typeof cardBattleStrikeList === "function" ? cardBattleStrikeList() : _cb.foes.filter(_gmFoe); if (!foes.length) return null;   // (its side and the other: a robot's ADOBE's fort too, R4)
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
    if (id === "bulldoze") {
        const C = GROUND_MOVES, t = S.main; if (!t || !_gmFoe(t)) return false;
        const from = [f.x, f.y], q = _csSq(t), dx = q[0] - S.A[0], dy = q[1] - S.A[1], end = _gmPlowEnd(f, S, q);
        if (end) { f.x = end[0]; f.y = end[1]; f._fpPath = null; if (Number.isFinite(f.visualX)) { f.visualX = f.x; f.visualY = f.y; } _cb.slots.set(f, { x: end[0], y: end[1] }); }
        { const L = Math.hypot(dx, dy) || 1; f.dirX = dx / L; f.dirY = dy / L; }
        cardBattleSpreadBlow(t, f, f.element || "ground");   // (a second attack's share of its basic hit, Crushing: js/damage.js DMG_FORM.dustjaw.alt)
        if (!t.dead && t.health > 0 && cardBattlePush(t, dx, dy, C.plow.push)) { const Q = _cb.pushQ, w = Q && Q[Q.length - 1]; if (w && w.t === t) w.plow = f; }   // (stopped short: a CRASH, groundCrash)
        _gmPlowFx(f, from, S.hit.map(c => [c[0], c[1]]), [[t.x, t.y]]);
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
    if (id === "tunnel") return _gmTunnelDig(f, S);
    return false;
}

// where a BULLDOZE stops: the last free hex of its row before the enemy it hits (null: none, it does not leave its own)
function _gmPlowEnd(f, S, q) {
    const taken = new Set(); for (const [a, p] of _cb.slots) if (a && a !== f && !a.dead && !_cb.out.has(a)) taken.add(cardHexKey(p.x, p.y));
    if (typeof _tsTaken === "function") for (const k of _tsTaken(null)) taken.add(k);
    let end = null; for (const c of S.hit) { if (c[0] === q[0] && c[1] === q[1]) break; if (!taken.has(cardHexKey(c[0], c[1]))) end = c; }
    return end;
}
// its look: a churned track along its row, dust and stone thrown up where it hits; its body drives from where it stood (f._gmDrive: view3d/attacks_ground.js)
function _gmPlowFx(f, from, hexes, hits) {
    const C = GROUND_MOVES, f0 = _gmF(); f._gmDrive = { at: f0, from, to: [f.x, f.y] };
    return _gmFx({ type: "bulldoze", by: f, x: from[0], y: from[1], hexes, hits, color: C.col.dirt, radius: 0.5, life: C.life.plow, maxLife: C.life.plow, element: "ground" });
}
// A CRASH (js/cardbattle.js _cbPushes: a push of a BULLDOZE's stopped short by a wall or another creature; the owner: "extra damage"): GROUND_MOVES.plow.crash of its basic hit, Crushing, to the one shoved
function groundCrash(q) {
    const f = q && q.plow, t = q && q.t; if (!f || !t || t.dead || q.crash1) return;
    q.crash1 = true; const b = _cbBasicOf(f), T = _cb.turn; if (T && T.shape && T.shape.maskSet) T.shape.maskSet.add(t);
    _gmWord(t, "CRASH", GROUND_MOVES.col.dust); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(t) + " · CRASH", _cbSquad().indexOf(f) >= 0 ? "you" : "foe");
    applyDamage(t, b.amount * GROUND_MOVES.plow.crash, f, f.element || "ground", false, false, { which: "alt", stat: b.hit.stat, type: "crushing" });
    _gmFx({ type: "impact", x: t.x, y: t.y, color: GROUND_MOVES.col.dirt, radius: 0.8, life: 18 });
}

// ── IN A CARD BATTLE: THE BOULDER ON THE BATTLE'S CLOCK (js/cardshapes.js cardShapeStays: "you" as your round begins, "end" with the battle) ──
// "End of next round": played in round N, it lands as round N + GROUND_MOVES.boulder.wait begins, so through the rest of round N and the whole of the next its shadow is there to step off.
function groundTurn(at) {
    if (typeof _cb === "undefined") return;
    const fade = e => { if (e) e.life = Math.min(e.life, GROUND_MOVES.life.fade); };
    if (at === "end") { for (const D of _gm.drops) fade(D.fx); _gm.drops = []; for (const N of _gm.tunnels) fade(N.fx); _gm.tunnels = []; if (_gm.net) fade(_gm.net.fx); _gm.net = null; return; }
    if (at !== "you") return;
    // DUST FEELER's tunnels and its network count down as your round begins (as the Technicians' zones: js/techsecond.js techSecondTurn), so one dug in round N is open through round N + turns - 1
    for (const N of _gm.tunnels) if (--N.left <= 0) fade(N.fx);
    _gm.tunnels = _gm.tunnels.filter(N => N.left > 0);
    if (_gm.net && --_gm.net.left <= 0) { fade(_gm.net.fx); _gm.net = null; }
    if (!_gm.drops.length) return;
    const due = _gm.drops.filter(D => _cb.round >= D.round + GROUND_MOVES.boulder.wait); if (!due.length) return;
    _gm.drops = _gm.drops.filter(D => due.indexOf(D) < 0);
    for (const D of due) { if (typeof sideActOn === "function") sideActOn(D.by, _gmLand, D); else _gmLand(D); }   // (a robot's ADOBE's boulder: its ring hurts yours, R4)
}
// IT LANDS: whoever stands on its hex is defeated outright, an enemy (a boss too) or one of yours (ADOBE itself too); never the cube. Each enemy on the hexes round it takes a second attack's share
// of ADOBE's basic hit as Earthquake (js/damage.js DMG_FORM.adobe.alt), yours none.
function _gmLand(D) {
    const f = D.by, f0 = _gmF(), foes = typeof cardBattleStrikeList === "function" ? cardBattleStrikeList() : _cb.foes.filter(_gmFoe), on = a => { const s = _cbSq(a); return cardHexKey(s[0], s[1]); };
    const crushed = _cb.foes.filter(a => typeof _cbFoeOk === "function" && _cbFoeOk(a)).concat(typeof _cbSquad === "function" ? _cbSquad() : []).filter(a => on(a) === D.key), ring = new Set(D.ring.map(c => cardHexKey(c[0], c[1]))), hurt = [];
    for (const a of crushed) _gmCrush(a, f);
    for (const a of foes) if (!a.dead && ring.has(on(a))) { hurt.push(a); cardBattleSpreadBlow(a, f, "ground"); }
    if (typeof _cbLogAdd === "function") _cbLogAdd("BOULDER LANDS" + (crushed.length ? " · " + crushed.map(a => _cbLogName(a)).join(", ") + " DEFEATED" : ""), f && f.isRival ? "foe" : "you");
    if (typeof shake !== "undefined") shake = Math.max(shake, 6);
    if (D.fx) { D.fx.landed = f0; D.fx.life = D.fx.maxLife = GROUND_MOVES.life.fall + GROUND_MOVES.life.land; D.fx.crushed = crushed.length; D.fx.hits = hurt.map(a => [a.x, a.y]); }
}
// defeated outright, whatever its health (a boss too): no shield, block or cap stands in the way; never the cube, nor the catalog's dummy
function _gmCrush(a, by) {
    if (!a || a.dead || a.showcaseDummy || (typeof player !== "undefined" && a === player)) return false;
    if (a._cbPlot && typeof vaultPlotLeft === "function" && vaultPlotLeft(a)) { a.health = 1; return false; }   // (PLOT ARMOR: js/vaultcards.js)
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
    if (GROUND_MOVES.ult[f.evolved] === "network") return _gmNetFire(f);
    const C = GROUND_MOVES.sink, hit = S.mask.filter(_gmFoe); if (!hit.length) return false;
    f.ultimateCharge = 0;
    const amt = (f.power || 10) * C.mult, held = [];
    for (const a of hit) {
        if (typeof applyDamage === "function") applyDamage(a, amt, f, f.element || "ground", false, false, DMG_HIT_SINKHOLE);
        if (a.dead || !(a.health > 0)) continue;
        if (typeof techSecondRoot === "function" && techSecondRoot(a)) { held.push(a); _gmWord(a, "ROOTED", _gmRootCol()); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(a) + " · ROOTED", "you"); }   // (held every time: the owner's, no roll)
    }
    const q = S.main ? _csSq(S.main) : S.A;
    _gmPit(f, q[0], q[1], S.hit.map(c => [c[0], c[1]]), held, 0);
    if (typeof _ultSay === "function") _ultSay(f, "SINKHOLE", GROUND_MOVES.col.dust);
    return true;
}
// SINKHOLE ON YOUR SIDE (GROUND's stage 5, docs/GROUND-LINE.md §5.9: a Circuit robot's DUSTJAW, Brak's, js/circuitcards.js; the owner, 2026-12-13: "GROUND robot: quake", slow them all first, then
// sink them while they're bunched up). Its hole by the same rules as yours: one of your followers within GROUND_MOVES.sink.reach hexes of it, and every one of yours on the hexes touching that one's;
// each hurt as Earthquake and ROOTED a turn (every time). THE AGENT'S, PROVISIONAL: the hole picked is the one holding most of yours (a tie: more of them slowed, then less health between them), and
// only when it holds at least `min` of them (2), or all of yours where you have fewer.
function groundFoeSinkAim(f, min) {
    if (!f || typeof _cb === "undefined" || typeof _cbSquad !== "function" || typeof cardHexDisc !== "function") return null;
    const C = GROUND_MOVES.sink, A = _csSq(f), mine = _cbSquad().filter(g => g && !g.dead && g.health > 0 && g.isFollower); let best = null;
    for (const g of mine) {
        const c = _csSq(g); if (Math.hypot(c[0] - A[0], c[1] - A[1]) > C.reach + 0.05) continue;
        const hexes = cardHexDisc(c[0], c[1], C.r), keys = new Set(hexes.map(h => cardHexKey(h[0], h[1])));
        const hit = mine.filter(q => { const s = _csSq(q); return keys.has(cardHexKey(s[0], s[1])); }), slowed = hit.filter(q => q.slowed > 0).length, hp = hit.reduce((n, q) => n + q.health, 0);
        if (!best || hit.length > best.hit.length || (hit.length === best.hit.length && (slowed > best.slowed || (slowed === best.slowed && hp < best.hp)))) best = { at: c, hexes, hit, slowed, hp };
    }
    return best && best.hit.length >= Math.min(min || 2, mine.length) ? best : null;
}
function groundFoeSinkhole(f, min) {
    const B = groundFoeSinkAim(f, min); if (!B || typeof applyDamage !== "function") return false;
    const C = GROUND_MOVES.sink, amt = (f.power || 10) * C.mult, held = [];
    for (const g of B.hit) {
        applyDamage(g, amt, f, f.element || "ground", false, false, DMG_HIT_SINKHOLE);
        if (g.dead || !(g.health > 0)) continue;
        if (typeof techSecondRootMine === "function" && techSecondRootMine(g)) { held.push(g); _gmWord(g, "ROOTED", _gmRootCol()); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(g) + " · ROOTED", "foe"); }
    }
    _gmPit(f, B.at[0], B.at[1], B.hexes.map(c => [c[0], c[1]]), held, 0);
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
// BULLDOZE (js/moves.js MOVES.bulldoze; js/evolution.js altTick: a Brawler strikes the moment an enemy is in reach, then cools down). At the nearest enemy it can see within its row's
// length: it drives up to it, hits it for a second attack's share of its basic hit and knocks it GROUND_MOVES.plow.push tiles on. True when it went off.
function bulldozeRush(f) {
    if (!f || typeof _evoFoesSeen !== "function" || typeof applyDamage !== "function") return false;
    const P = GROUND_MOVES.plow, t = _evoNearest(f.x, f.y, _evoFoesSeen(f.x, f.y, P.len + 0.5)); if (!t) return false;
    const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, from = [f.x, f.y], go = Math.max(0, L - 0.9), track = [];
    for (let i = 1; i <= Math.max(1, Math.ceil(go)); i++) track.push([f.x + ux * Math.min(i, L), f.y + uy * Math.min(i, L)]);
    f.x += ux * go; f.y += uy * go; f._fpPath = null; if (Number.isFinite(f.visualX)) { f.visualX = f.x; f.visualY = f.y; }
    applyDamage(t, (f.stats && f.stats.attack > 0 ? f.stats.attack : 10) * _gmBite() * _gmShare(), f, "ground", false, false, DMG_HIT_ALT);
    if (!t.dead && t.health > 0 && typeof applyKnockback === "function") applyKnockback(t, { x: from[0], y: from[1] }, P.push * (typeof KNOCK_PER_TILE !== "undefined" ? KNOCK_PER_TILE : 0.28));
    f.dirX = ux; f.dirY = uy; f._sigAt = _gmF(); f._sigCd = moveWindupFrames("bulldoze"); f.state = "attack"; f.attackAnim = 0;
    _gmPlowFx(f, from, track, [[t.x, t.y]]);
    if (typeof _evoSay === "function") _evoSay(f, "BULLDOZE", GROUND_MOVES.col.dust);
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
// own `sunk`: view3d/attacks_ground.js).
function groundSinkTick(e) {
    const S = e && e.sunk; if (!S) return;
    const C = GROUND_MOVES.life, f0 = _gmF(), R = (e.radius || 1.5) + 0.3, k = groundSinkDepth(e); let n = 0, held = 0;
    for (let i = 0; i < S.length; i++) { const a = S[i]; if (!a || a.dead || !(a.health > 0)) continue;
        const h = e.until ? f0 < e.until : !!a._tsRoot, inside = Math.hypot(a.x - e.x, a.y - e.y) <= R;
        if (h) { held++; if (e.until) { a.slowFactor = 0; if (!(a.slowed >= e.until - f0)) a.slowed = e.until - f0; } } else if (!inside) continue;
        if (inside) { a._gmSunkAt = f0; a._gmSunk = k; }
        S[n++] = a; }
    S.length = n; e.held = held;
    if (held && e.life <= C.close) e.life = C.close + 1;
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

// ── DUST FEELER (docs/GROUND-LINE.md §3.5; the owner, 2026-12-11: a tunnel between two spots that your followers travel through, "Only your squad", "A few turns"; Buried, "attacks from far away
// hurt it less"; a tunnel network, "for a few turns the whole squad travels through its tunnels and comes up anywhere"; 2026-12-12: "DUST FEELER: from itself", "DUST FEELER: the whole move",
// "DUST FEELER: ×0.7, not next", "DUST FEELER: yes, under walls", "DUST FEELER: any hex, 3 turns", "DUST FEELER: 2 turns") ──
// IN A CARD BATTLE: TUNNEL dug (its card, js/cardshapes.js cardShapeFire). Its near end the hex DUST FEELER stands on as it goes off, its far end the hex its card was dropped on; open
// GROUND_MOVES.tunnel.turns turns (groundTurn). True when dug.
function _gmTunnelDig(f, S) {
    const T = S.tile, A = _cbSq(f); if (!T || !A) return false;
    const a = cardHex(A[0], A[1]), b = [T[0], T[1]], hold = typeof TS_FX !== "undefined" ? TS_FX.hold : 1e5;
    const N = { by: f, a, b, ka: cardHexKey(a[0], a[1]), kb: cardHexKey(b[0], b[1]), left: GROUND_MOVES.tunnel.turns, fx: null };
    N.fx = _gmFx({ type: "tunnel", by: f, x: a[0], y: a[1], a, b, cb: true, life: hold, maxLife: hold, element: "ground" });
    _gm.tunnels.push(N); _gmWord({ x: b[0], y: b[1] }, "TUNNEL", GROUND_MOVES.col.dust);
    if (typeof _cbLogAdd === "function") _cbLogAdd("TUNNEL · " + _gmTurnsWord(N.left), "you");
    return true;
}
// IN A CARD BATTLE: TUNNEL NETWORK (its card): GROUND_MOVES.net.turns turns. True when it went off (its meter spent).
function _gmNetFire(f) {
    const hold = typeof TS_FX !== "undefined" ? TS_FX.hold : 1e5; f.ultimateCharge = 0;
    if (_gm.net && _gm.net.fx) _gm.net.fx.life = Math.min(_gm.net.fx.life, GROUND_MOVES.life.fade);
    _gm.net = { by: f, left: GROUND_MOVES.net.turns, fx: _gmFx({ type: "tunnelnet", by: f, x: f.x, y: f.y, cb: true, life: hold, maxLife: hold, element: "ground" }) };
    if (typeof _cbLogAdd === "function") _cbLogAdd("TUNNEL NETWORK · " + _gmTurnsWord(GROUND_MOVES.net.turns), "you");
    if (typeof _ultSay === "function") _ultSay(f, "TUNNEL NETWORK", GROUND_MOVES.col.dust);
    return true;
}
// THE TRIPS IN A CARD BATTLE (js/cardbattle.js _cbReachable: the hexes a MOVE can end on). Only your squad's followers (the owner: "Only your squad"; not the cube, not the enemy's).
// A TRIP USES ITS WHOLE MOVE (the owner: "DUST FEELER: the whole move"): it comes up at the other end and stops there. It goes in at an end from the end's own hex or one touching it (THE AGENT'S
// READING: the near end is under DUST FEELER, which stands on it, so "DUST FEELER is the doorway", as the owner's option said), reached by its walk this turn or where it stands; it comes up on
// the other end if no one stands there. Either end goes to the other. THE NETWORK: every free hex of the room it cannot walk to is a trip (the owner: "any of your followers can spend its move
// to come up on any empty hex of the battle floor, near or far, under walls too"). A trip's last square is marked `tunnel`: the walk pops it there at once (_cbWalkTick: groundTunnelPop).
function groundTunnelMine(u) { return !!u && u.isFollower === true && u.team === "green" && !(typeof player !== "undefined" && u === player) && typeof _cbSquad === "function" && _cbSquad().indexOf(u) >= 0; }
function groundTunnelReach(u, R) {
    if ((!_gm.tunnels.length && !_gm.net) || !R || !groundTunnelMine(u)) return;
    const G = R.G, K = G.K, H = typeof cardHexRoom === "function" ? cardHexRoom() : null, room = H ? H.keys : null;
    const add = (c, from, by) => { const k = K(c[0], c[1]); if (R.steps.has(k) || G.taken.has(k) || (room && !room.has(k))) return; const cc = [c[0], c[1]]; cc.tunnel = true; cc.by = by; R.at.set(k, cc); R.steps.set(k, R.n); R.prev.set(k, from); R.order.push(k); R.ends.push(k); };
    const walked = R.order.slice();   // (what it can walk to, its own hex first, the fewest steps first)
    for (const N of _gm.tunnels) for (const [E, X] of [[N.a, N.b], [N.b, N.a]]) {
        const door = new Set([K(E[0], E[1])]); for (const c of cardHexNb(E[0], E[1])) door.add(K(c[0], c[1]));
        const from = walked.find(k => door.has(k)); if (from !== undefined) add(X, from, N.by);
    }
    if (_gm.net && H) for (const c of H.cells) add(c, G.k0, _gm.net.by);
}
// a trip's last square reached (js/cardbattle.js _cbWalkTick; `c.by` the DUST FEELER whose tunnel or network it is, the look's maker): dust where it went down and where it comes up
function groundTunnelPop(u, c, by, later) {
    if (!u || !c) return;
    const e = { type: "tunnelpop", by: by || c.by || u, who: u, x: c[0], y: c[1], fx0: u.x, fy0: u.y, color: GROUND_MOVES.col.dust, radius: 0.5, life: 26, maxLife: 26, element: "ground", _gm: true };
    if (later && typeof fxLater === "function") fxLater(e); else _gmFx(e);   // (later: made while the effects are being updated, real time's ticks: js/elements.js fxLater)
    _gmWord({ x: c[0], y: c[1] }, "UP", GROUND_MOVES.col.dust);
}
// BURIED (DUST FEELER's ability, everywhere, either side; the owner: "attacks from far away hurt it less"; "DUST FEELER: ×0.7, not next"): a hit on it from a striker that is not next to it
// ×DMG_RESIST (js/damage.js dmgApply), the whole hit. In a card battle "next to it" is one of the 6 hexes round it; in real time within GROUND_MOVES.buriedNear.rt tiles (the agent's).
function groundBuried(a) { return !!a && a.isFollower === true && !!GROUND_MOVES.buried[_gmForm(a)]; }
function groundBuriedMult(t, source) {
    if (!source || !groundBuried(t)) return 1;
    const s = typeof hitSource === "function" ? hitSource(source.by || source) : source; if (!s || s === t || !Number.isFinite(s.x) || !Number.isFinite(t.x)) return 1;
    const R = typeof DMG_RESIST !== "undefined" ? DMG_RESIST : 0.7, cb = typeof cardBattleActive === "function" && cardBattleActive() && typeof _cbSq === "function";
    if (cb) { const p = _cbSq(s), q = _cbSq(t); return Math.hypot(p[0] - q[0], p[1] - q[1]) >= GROUND_MOVES.buriedNear.cb ? R : 1; }
    return Math.hypot(s.x - t.x, s.y - t.y) > GROUND_MOVES.buriedNear.rt ? R : 1;
}
// IN A FIGHT IN REAL TIME: TUNNEL (js/moves.js MOVES.tunnel; a Technician's wind-up, then it goes off). Its near end where DUST FEELER is, its far end beside the nearest enemy within
// GROUND_MOVES.tunnel.rt.reach tiles (under walls too: no sight needed), on its side; open GROUND_MOVES.tunnel.turns turns' time. True when dug.
function tunnelDig(f) {
    if (!f || typeof _evoFoes !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    const C = GROUND_MOVES.tunnel, t = _evoNearest(f.x, f.y, _evoFoes(f.x, f.y, C.rt.reach)); if (!t) return false;
    const b = _gmBeside(t, f, C.rt.near); if (!b) return false;
    const f0 = _gmF(), until = f0 + _gmTurnFrames(C.turns), life = until - f0 + GROUND_MOVES.life.fade;
    _gmFx({ type: "tunnel", rt: true, by: f, x: f.x, y: f.y, a: [f.x, f.y], b, until, life, maxLife: life, element: "ground" });
    f._sigAt = f0; f._sigCd = moveWindupFrames("tunnel"); f.state = "attack"; f.attackAnim = 0;
    if (typeof _evoSay === "function") _evoSay(f, "TUNNEL", GROUND_MOVES.col.dust);
    return true;
}
// a spot `d` tiles from `t` toward `from` that a body can stand on (a little nearer or further if not); null if none
function _gmBeside(t, from, d) {
    const dx = from.x - t.x, dy = from.y - t.y, L = Math.hypot(dx, dy) || 1, ok = (x, y) => typeof facilityStandOk !== "function" || facilityStandOk(x, y);
    for (const k of [d, d + 0.5, d - 0.4, d + 1]) { if (!(k > 0.2)) continue; const x = t.x + dx / L * k, y = t.y + dy / L * k; if (ok(x, y)) return [x, y]; }
    return null;
}
// a follower comes up somewhere in real time: it is put there, its path dropped (as a card battle's walk puts it: js/cardbattle.js _cbWalkTick)
function _gmPutUp(g, x, y, by) { groundTunnelPop(g, [x, y], by, true); g.x = x; g.y = y; g._fpPath = null; if (Number.isFinite(g.visualX)) { g.visualX = x; g.visualY = y; } }
function _gmTripOk(g, f0, at) { return !!g && !g.dead && g.team === "green" && g.isFollower === true && !g.frozen && !(g.stunned > 0) && !(g.asleep > 0) && !(g._gmHeldUntil > f0) && f0 - (g[at] || -1e9) >= _gmTurnFrames(GROUND_MOVES.tunnel.rt.rest); }
// THE TUNNEL IN REAL TIME, each frame of a 'tunnel' (js/elements.js updateElementEffects): each of your followers (not DUST FEELER itself, which keeps its place) within
// GROUND_MOVES.tunnel.rt.door tiles of an end, whose nearest enemy is GROUND_MOVES.tunnel.rt.gain tiles or more nearer the other end than it, goes through and comes up there (its whole move:
// THE AGENT'S READING in real time, it travels again only a turn's time later). A card battle begun meanwhile: it closes.
function groundTunnelTick(e) {
    if (!e || !e.rt || e.goneAt !== undefined) return;
    const C = GROUND_MOVES.tunnel.rt, f0 = _gmF();
    if (f0 >= e.until || (typeof cardBattleActive === "function" && cardBattleActive())) { e.goneAt = f0; e.life = Math.min(e.life, GROUND_MOVES.life.fade); return; }
    for (const g of (typeof followers !== "undefined" ? followers : [])) {
        if (g === e.by || !_gmTripOk(g, f0, "_gmTripAt")) continue;
        const t = _evoNearest(g.x, g.y, _evoFoes(g.x, g.y, C.far)); if (!t) continue;
        for (const [P, Q] of [[e.a, e.b], [e.b, e.a]]) {
            if (Math.hypot(g.x - P[0], g.y - P[1]) > C.door) continue;
            if (Math.hypot(t.x - Q[0], t.y - Q[1]) + C.gain > Math.hypot(t.x - g.x, t.y - g.y)) continue;
            g._gmTripAt = f0; _gmPutUp(g, Q[0], Q[1], e.by); break;
        }
    }
}
// TUNNEL NETWORK in real time (js/elements.js FORM_ULTIMATES.dustfeeler: its squad card's ULTIMATE): GROUND_MOVES.net.turns turns' time in which each of your followers whose nearest enemy is
// further than where it would strike from comes up there, once a turn's time (THE AGENT'S READING of "comes up anywhere" where nothing is played by hand: a Brawler beside its enemy, the others
// GROUND_MOVES.net.rt.back tiles off it). None in reach: nothing, and its charge is kept. In a card battle it is the card's (groundUltFire).
function networkFire(f) {
    if (!f || !(f.ultimateCharge >= 100) || typeof _evoFoes !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    if (!_evoFoes(f.x, f.y, GROUND_MOVES.net.rt.far).length) return false;
    const f0 = _gmF(), until = f0 + _gmTurnFrames(GROUND_MOVES.net.turns), life = until - f0 + GROUND_MOVES.life.fade;
    f.ultimateCharge = 0;
    _gmFx({ type: "tunnelnet", rt: true, by: f, x: f.x, y: f.y, until, life, maxLife: life, element: "ground" });
    if (typeof _ultSay === "function") _ultSay(f, "TUNNEL NETWORK", GROUND_MOVES.col.dust);
    return true;
}
function groundNetTick(e) {
    if (!e || !e.rt || e.goneAt !== undefined) return;
    const C = GROUND_MOVES.net.rt, f0 = _gmF();
    if (f0 >= e.until || (typeof cardBattleActive === "function" && cardBattleActive())) { e.goneAt = f0; e.life = Math.min(e.life, GROUND_MOVES.life.fade); return; }
    for (const g of (typeof followers !== "undefined" ? followers : [])) {
        if (!_gmTripOk(g, f0, "_gmNetAt")) continue;
        const t = _evoNearest(g.x, g.y, _evoFoes(g.x, g.y, C.far)); if (!t) continue;
        const want = g.role === "brawler" ? C.beside : C.back; if (Math.hypot(t.x - g.x, t.y - g.y) <= want + C.gap) continue;
        const p = _gmBeside(t, g, want); if (!p) continue;
        g._gmNetAt = f0; _gmPutUp(g, p[0], p[1], e.by);
    }
}

// ── THE CARDS' WORDS (js/cardshapes.js CARD_SAYS, js/cardults.js CARD_ULT_SAYS, in the card face's markup: [[keyword]], {{number}}, <<when>>) ──
CARD_SAYS.bulldoze = () => _csN(Math.round(_gmShare() * 100) + "%") + " of its basic hit. " + _csKw("PUSH") + " " + _csN(GROUND_MOVES.plow.push + " hexes") + ". <<Stopped short:>> " + _csN("+" + Math.round(GROUND_MOVES.plow.crash * 100) + "%") + ".";
CARD_ULT_SAYS.dustjaw = () => "1 enemy in " + GROUND_MOVES.sink.reach + " hexes · Hits the enemy and those by it. " + _cuK("ROOTED") + " for " + _cuN(_gmTurnsWord(GROUND_MOVES.sink.turns)) + ": no MOVE.";
CARD_SAYS.boulder = () => "<<End of next round:>> anyone there is " + _csKw("DEFEATED") + ". Round it: " + _csN(Math.round(_gmShare() * 100) + "%") + " of its basic hit.";   // (three lines on the card's face, tests/cardface.js: that the ring hurts only enemies is on its INFO card)
CARD_ULT_SAYS.adobe = () => "Across the field · <<For " + _cuN(_gmTurnsWord(GROUND_MOVES.fort.turns)) + ":>> a wall, " + _cuN(GROUND_MOVES.fort.hp) + " health a hex. No one walks or attacks through it.";   // (short: the card's face has one line of 198 px for where it goes and three for what it does, tests/cardface.js; the pop-up's line 82 letters or fewer, js/cardults.js cardUltSays)

CARD_SAYS.tunnel = () => "<<For " + _csN(_gmTurnsWord(GROUND_MOVES.tunnel.turns)) + ":>> your squad can go through it. A trip is a whole MOVE.";
CARD_ULT_SAYS.dustfeeler = () => "Your whole squad · <<For " + _cuN(_gmTurnsWord(GROUND_MOVES.net.turns)) + ":>> a MOVE can come up on any empty hex, under walls too.";

// ── ITS INFO (js/unitinfo.js followerInfo): its second attack's rows (MOVE_INFO, as every move's), its ability, its Ultimate's numbers ──
// The rows: in a fight in real time, and what its card does in a card battle
function groundMoveRows(id) {
    if (id === "tunnel") {
        const N = GROUND_MOVES.tunnel, R = N.rt, sec = _gmTurnFrames(N.turns) / 60;
        return [["REACH", "from where it is to beside the nearest enemy within " + R.reach + " tiles, under walls too"], ["WIND-UP", (typeof _uiSec === "function" ? _uiSec(moveWindupFrames(id)) : "2.5 s")],
            ["OPEN", sec + " s; each of your followers within " + R.door + " tiles of an end, whose enemy is nearer the other end, goes through and comes up there (once a turn's time)"],
            ["IN A CARD BATTLE", "opens as it is played, from its own hex to a hex within " + N.reach + ", under walls too, open " + _gmTurnsWord(N.turns) + ": only your followers go through, in at an end or a hex touching it; a trip is a whole MOVE"],
            ["EFFECT", "It digs a tunnel between two spots. Only your squad travels through it"]];
    }
    if (id === "boulder") {
        const B = GROUND_MOVES.boulder, pc = Math.round(_gmShare() * 100), sec = _gmTurnFrames(B.turns) / 60;
        return [["REACH", "where the nearest enemy it can see within " + B.reach + " tiles stands"], ["WIND-UP", (typeof _uiSec === "function" ? _uiSec(moveWindupFrames(id)) : "2.5 s")],
            ["LANDS", sec + " s later: within " + B.onto + " tiles of its shadow, defeated outright, yours too (never your cube); every body on the shadow that can move walks off it"],
            ["DAMAGE", pc + "% of its shot to each enemy within " + B.near + " tiles of it, earthquake"],
            ["IN A CARD BATTLE", "a hex within " + B.reach + ": at the end of next round whoever is on it is defeated, yours too; each enemy on the " + (typeof _csSquares === "function" ? _csSquares(B.r, true) : 6) + " hexes round it " + pc + "% of its basic hit; an enemy on its shadow steps off it if it can"],
            ["EFFECT", "A boulder drops from the sky. Its shadow is there first, so a body that can move gets out from under it"]];
    }
    if (id !== "bulldoze") return [];
    const P = GROUND_MOVES.plow, pc = Math.round(_gmShare() * 100);
    return [["REACH", "the nearest enemy it can see within " + P.len + " tiles"], ["WIND-UP", (typeof _uiSec === "function" ? _uiSec(moveWindupFrames(id)) : "2.5 s")],
        ["DAMAGE", pc + "% of its hood chomp (" + (typeof _uiX === "function" ? _uiX(Math.round(_gmBite() * _gmShare() * 100) / 100) : "0.33×") + " its attack), crushing"],
        ["IN A CARD BATTLE", "the first enemy on a row of " + P.len + " hexes: " + pc + "% of its basic hit, and pushed " + P.push + " hexes. Stopped short by a wall or another creature, it takes " + Math.round(P.crash * 100) + "% of its basic hit more. It ends beside where that enemy stood"],
        ["EFFECT", "Hood down, it drives straight ahead and shoves whoever is in front of it back"]];
}
function groundAbilityInfo(a) {
    if (groundBuried(a)) return { h: "ABILITY · BURIED", note: "Always on: it never surfaces, so an attack from far away hurts it less.", rows: [["FROM FAR", "×" + (typeof DMG_RESIST !== "undefined" ? DMG_RESIST : 0.7) + " the whole hit from a striker not next to it (in a card battle: not on one of the 6 hexes round it; in real time: more than " + GROUND_MOVES.buriedNear.rt + " tiles off)"]] };
    if (groundArmoured(a)) return { h: "ABILITY · BRICK ARMOUR", note: "Always on: it is built of bricks, so a physical hit hurts it less.", rows: [["SLASHING, PIERCING, CRUSHING", "×" + (typeof DMG_RESIST !== "undefined" ? DMG_RESIST : 0.7) + " the physical part of the hit, on top of its species' own resistance"]] };
    if (!groundDigs(a)) return null;
    return { h: "ABILITY · DIGS IN", note: "In a card battle: a round it has not moved in, it is dug into the ground, and every hit on it does less. A step of its own or a shove takes it off its hex.", rows: [["NOT MOVED THIS ROUND", Math.round((1 - GROUND_MOVES.digs[_gmForm(a)]) * 100) + "% less damage from every hit"]] };
}
// SINKHOLE's numbers, added to its Ultimate's section
function groundUltRows(a) {
    if (!groundUltIs(a)) return null;
    const C = GROUND_MOVES.sink, cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : null;
    if (GROUND_MOVES.ult[a.evolved] === "network") {
        const N = GROUND_MOVES.net;
        return [["LASTS", _gmTurnsWord(N.turns) + " (" + (_gmTurnFrames(N.turns) / 60) + " s in real time)"],
            ["IN A CARD BATTLE", "each of your followers' MOVE can end on any empty hex of the battle floor, near or far, under walls too: the trip is its whole MOVE"],
            ["IN REAL TIME", "each of your followers comes up where it strikes from, once a turn's time: a Brawler beside its enemy, the others " + N.rt.back + " tiles off it"]].concat(cost !== null ? [["ENERGY", cost + " in a card battle"]] : []);
    }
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

// ─────────────────────────────────────────────────────────
//  DUST FEELER'S MAP ABILITY, "FEELS WHAT IS HIDDEN": BURIED SPOTS (docs/GROUND-LINE.md §3.5, §5.7; the owner, 2026-12-12, by question box, each naming DUST FEELER)
// ─────────────────────────────────────────────────────────
// "DUST FEELER: buried things" (only: not secret ways, not robots); "DUST FEELER: 6 hexes" (how far it feels: tiles out of a battle, the agent's number, approved); "DUST FEELER: feelers point" (its
// two feelers swing to point at it: its body turns to face the spot, its feelers being angled forward); NOTHING ELSE SHOWS IT (the owner, 2026-12-12, of the first build's glowing hex: "No, don't
// indicate any buried items", then "DUST FEELER: no glow, keep feelers": the glow is gone; the feelers are the only sign); "DUST FEELER: always on, free" (in your squad, out of a battle,
// nothing tapped or spent); "DUST FEELER: energy cards" (one or two, the agent's); "DUST FEELER digs it" (you tap the spot; DUST FEELER burrows over, digs, the find pops out);
// "DUST FEELER: a few, placed" (one in each area the owner picked: the Crystal Chamber, the Server Room, the Lounge along the Main Hallway, the Underground; the exact tiles the agent's, chosen
// as open floor near each area's middle, to show the owner); "DUST FEELER: once only" (a save keeps the ones dug: `caches`, js/facilitysave.js); "DUST FEELER: random element" (of the found
// elements whose energy cards can be held: js/energy.js energyElementOk; GROUND has none yet).
const GROUND_CACHES = {
    reach: 6,               // tiles DUST FEELER feels a buried spot from (the owner's "6 hexes")
    cards: [1, 2],          // energy cards in one, fewest and most (the agent's)
    tap: 1.0,               // tiles from a spot's middle a tap still finds it (the agent's)
    every: 10,              // frames between feels (the agent's: cheap)
    spots: [                // (the agent's tiles, provisional: open floor, nothing standing on it or touching it, nearest each area's middle)
        { id: "bur_crystal", room: "lab_hallway", area: "Crystal Chamber", at: [7, 14] },
        { id: "bur_server", room: "lab_hallway", area: "Server Room", at: [23, 19] },
        { id: "bur_lounge", room: "lab_hallway", area: "Main Hallway, by the Lounge", at: [24, 29] },
        { id: "bur_underground", room: "sd_sw_storage", area: "the Underground: Southwest Storage", at: [-232, 293] },
    ],
    rnd: null,              // (the tests' dice: a function giving [0, 1), else Math.random)
};
let _gmCaches = { dug: new Set(), felt: null };
function groundCachesReset() { _gmCaches = { dug: new Set(), felt: null }; }
function groundCachesSnapshot() { return Array.from(_gmCaches.dug); }
function groundCachesApply(a) { _gmCaches.dug = new Set((Array.isArray(a) ? a : []).filter(id => GROUND_CACHES.spots.some(s => s.id === id))); _gmCaches.felt = null; }   // (an id no spot has: dropped)
function groundCacheDug(id) { return _gmCaches.dug.has(id); }
// one of your squad's DUST FEELERs, standing, in the squad (js/party.js partyIsMember)
function _gmFeelers() { if (typeof followers === "undefined") return []; return followers.filter(f => f && !f.dead && f.isFollower !== false && f.team !== "red" && _gmForm(f) === "dustfeeler" && (typeof partyIsMember !== "function" || partyIsMember(f))); }
function _gmCacheOff() { return typeof facilityPlay === "undefined" || !facilityPlay || (typeof cardBattleActive === "function" && cardBattleActive()); }
// the spot a DUST FEELER feels now (the nearest not dug within reach of one), or null; that DUST FEELER turns to face it (no glow: the owner's)
function groundFeelTick() {
    const f0 = typeof frame !== "undefined" ? frame : 0; if (f0 % GROUND_CACHES.every) { _gmFace(_gmCaches.felt); return _gmCaches.felt; }
    let best = null, bd = Infinity, by = null;
    if (!_gmCacheOff()) for (const f of _gmFeelers()) for (const s of GROUND_CACHES.spots) { if (_gmCaches.dug.has(s.id)) continue; const d = Math.hypot(s.at[0] - f.x, s.at[1] - f.y); if (d <= GROUND_CACHES.reach && d < bd) { bd = d; best = s; by = f; } }
    _gmCaches.felt = best ? { spot: best, by } : null;
    if (best) {
        _gmFace(_gmCaches.felt);
    }
    return _gmCaches.felt;
}
// its feelers point: they lean forward, so it faces the spot while it stands (a step of its own turns it to its walk: js/npc.js; standing, it turns back to the spot)
function _gmFace(F) { const by = F && F.by; if (!by || by.dead) return; const dx = F.spot.at[0] - by.x, dy = F.spot.at[1] - by.y, L = Math.hypot(dx, dy);
    if (L > 0.3 && Math.abs(by.x - (by.lastX ?? by.x)) + Math.abs(by.y - (by.lastY ?? by.y)) < 0.002) { by.dirX = dx / L; by.dirY = dy / L; } }
// A TAP (js/input.js handleInput, the floor under the finger): on the spot its feelers point at, DUST FEELER burrows over and digs it up. Returns true when the tap was its.
function groundCacheTap(wx, wy) {
    const F = _gmCaches.felt; if (!F || _gmCacheOff()) return false;
    const s = F.spot, f = F.by; if (!f || f.dead || _gmCaches.dug.has(s.id) || Math.hypot(wx - s.at[0], wy - s.at[1]) > GROUND_CACHES.tap) return false;
    if (Math.hypot(s.at[0] - f.x, s.at[1] - f.y) > GROUND_CACHES.reach) return false;
    return groundCacheDig(s, f);
}
// DUST FEELER digs it: down where it stands, up beside the spot (a puff at each), and the energy cards pop out of the spot (the words over it); the spot is dug for good
function groundCacheDig(s, f) {
    const rnd = GROUND_CACHES.rnd || Math.random, pool = (typeof elementsFound === "function" ? elementsFound() : []).filter(el => typeof energyElementOk !== "function" || energyElementOk(el));
    if (!pool.length || typeof energyAdd !== "function") return false;
    const el = pool[Math.floor(rnd() * pool.length) % pool.length], [lo, hi] = GROUND_CACHES.cards, n = lo + Math.floor(rnd() * (hi - lo + 1)) % (hi - lo + 1);
    if (!energyAdd(el, n)) return false;
    const x0 = f.x, y0 = f.y, dx = x0 - s.at[0], dy = y0 - s.at[1], L = Math.hypot(dx, dy) || 1, bx = s.at[0] + dx / L * 0.8, by = s.at[1] + dy / L * 0.8;
    _gmFx({ type: "tunnelpop", by: f, who: f, x: x0, y: y0, color: GROUND_MOVES.col.dust, radius: 0.5, life: 26, maxLife: 26, element: "ground" });   // (down where it stood)
    f.x = bx; f.y = by; if ("visualX" in f) { f.visualX = bx; f.visualY = by; } f.dirX = -dx / L; f.dirY = -dy / L;
    _gmFx({ type: "tunnelpop", by: f, who: f, x: s.at[0], y: s.at[1], color: GROUND_MOVES.col.dust, radius: 0.5, life: 26, maxLife: 26, element: "ground" });   // (the spot broken open)
    _gmCaches.dug.add(s.id); _gmCaches.felt = null;
    const lab = typeof energyLabel === "function" ? energyLabel(el) : el, col = typeof energyColor === "function" ? energyColor(el) : GROUND_MOVES.col.dust;
    _gmWord({ x: s.at[0], y: s.at[1] }, "DUG UP: +" + n + " " + lab + " ENERGY", col); newCardWon(deckKeyEnergy(el), n, "DUG UP");   // (its screen: js/newcards.js)
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();   // (once only: kept at once)
    return true;
}
