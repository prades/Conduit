// THE CUBE'S OPTIONS (build 2026-11-17gf; docs/INSTINCT-BATTLES.md §5d, §9.10; docs/DEALT-CARDS.md §6.4.65 to 68, §6.4.72; the owner, 2026-12-04: "each class is gonna have a few different
// options based on [...] instinct [...] the player gets to choose them [...] beforehand"; "It's like a little Quartet of cards that the player can open up if they click the robots head it
// basically takes the action of a playing a card for your turn"; "The player has a total of four options, but only the options that are available are selectable like some require high momentum
// to activate and each of them require energy, but the energy is the energy from the robot itself the three power levels"; "Six, pick four"; "Three for the battle"; "Any time, once a round";
// 2026-12-05: "let's build the next part of the player cards"). With the deck and the planned turn (the Instinct game):
//   THE FOUR     your class's six options, four of them brought (CUBE_LOADOUT; never chosen: the four of the lowest Instinct levels). They are the cube's own cards, in YOUR column of the pop-up
//                and at the fan's right end, in place of SHOOT, SMASH, the serum and the Conduit cards.
//   THE LEVEL    an option can be played once the squad's Instinct level has reached its own (0: from the first round).
//   THE POWER    three power points a battle, full at its start, never refilled in it; an option costs 1 or 2.
//   ONCE A ROUND one option a round, at any time in your round: the cube's one action (_cb.youActed), which SHUFFLE shares.
// The six of each class are the owner's choice; their Instinct levels, costs and every number are the agent's, kept for the first build (the owner: "Go with the draft"). THE AGENT'S READINGS,
// provisional: SHOOT's rounds land at once (no ammunition: the owner's "Power level only"; the gun's own damage with it in hand, the machine gun's first level's without); BACKUP takes back the
// tactic card played last; SALVAGE discards the hand's first tactic card, else its first energy card; UPLINK's one more card a round is a tactic card; SAMPLE draws tactic and energy cards in
// turn; BOUNTY's two cards are one of each; ADAPT keeps off every harmful status the follower has had since the battle began. NOT BUILT: the class screen where four are chosen (cubeLoadoutSet
// is its hook); what a worn Player card does to an option (§5e); the Challengers' own options (FACILITY-CIRCUIT.md §2.11); nothing hurting the cube outside a battle (DEALT-CARDS.md §6.4.68).
// The switch CARD_BATTLE.cubeOptions off, the cube's cards are as they were.
const CUBE_POWER = 3;
const CUBE_OPTIONS = {
    // GUNSLINGER
    shoot:         { cls: "gunslinger", name: "SHOOT", level: 0, cost: 1, aim: "foe", shots: [4, 5], dmg: 8, fx: "A burst of 4 or 5 rounds at one enemy." },
    quick_draw:    { cls: "gunslinger", name: "QUICK DRAW", level: 1, cost: 1, aim: "none", fx: "The next tactic card you play this round costs no energy." },
    covering_fire: { cls: "gunslinger", name: "COVERING FIRE", level: 1, cost: 1, aim: "ally", fx: "One of yours: its MOVE this round costs no action. It moves and still acts." },
    pin_down:      { cls: "gunslinger", name: "PIN DOWN", level: 2, cost: 1, aim: "foe", fx: "One enemy cannot block or move on its next turn." },
    bounty:        { cls: "gunslinger", name: "BOUNTY", level: 2, cost: 1, aim: "foe", draw: 2, fx: "Mark an enemy: when it is defeated, you draw 2 cards." },
    showdown:      { cls: "gunslinger", name: "SHOWDOWN", level: 4, cost: 2, aim: "none", fx: "Every Instinct tick earned this round counts double." },
    // TECHNOMANCER
    transfer:      { cls: "technomancer", name: "TRANSFER", level: 0, cost: 1, aim: "ally", pick: 2, fx: "One of yours, then another: the first's energy moves to the second." },
    backup:        { cls: "technomancer", name: "BACKUP", level: 1, cost: 1, aim: "none", fx: "The tactic card you played last comes back to your hand." },
    capacitor:     { cls: "technomancer", name: "CAPACITOR", level: 1, cost: 1, aim: "none", fx: "Energy on your followers does not lapse when this round ends." },
    salvage:       { cls: "technomancer", name: "SALVAGE", level: 1, cost: 1, aim: "ally", gain: 2, fx: "Discard a card from your hand: one of yours gains 2 energy of its own element." },
    grid_link:     { cls: "technomancer", name: "GRID LINK", level: 2, cost: 1, aim: "none", fx: "This round, energy on any of yours can pay for any of yours." },
    uplink:        { cls: "technomancer", name: "UPLINK", level: 3, cost: 2, aim: "none", fx: "For the rest of the battle you draw one more tactic card each round." },
    // MUTATOR
    sample:        { cls: "mutator", name: "SAMPLE", level: 0, cost: 1, aim: "none", most: 3, fx: "Draw a card for each harmful status on the enemies (3 at most)." },
    ground:        { cls: "mutator", name: "GROUND", level: 1, cost: 1, aim: "ally", fx: "One of yours: every harmful status on it is gone." },
    regrow:        { cls: "mutator", name: "REGROW", level: 1, cost: 1, aim: "ally", heal: 0.25, fx: "One of yours heals a quarter of its health." },
    adapt:         { cls: "mutator", name: "ADAPT", level: 1, cost: 1, aim: "ally", fx: "One of yours cannot be given any status it has already had this battle." },
    catalyst:      { cls: "mutator", name: "CATALYST", level: 2, cost: 1, aim: "none", turns: 1, fx: "Every harmful status on the enemies lasts one turn longer." },
    evolve:        { cls: "mutator", name: "EVOLVE", level: 4, cost: 2, aim: "none", fx: "One extra Instinct upgrade, Energy or Tactic, chosen after the enemies' turn." },
};
CARD_BATTLE.cubeOptions = true;
// THEIR SYMBOLS (the owner, 2026-12-05: "Symbols now, art later"; "A look of their own"): each borrows a symbol the game already has (js/cardicons.js, game-icons.net, CC BY 3.0: the credit is on the
// CARDS screen), the nearest in meaning, as "option:<id>", on a plate in the class's colour. The choice of symbols is the agent's; proper pictures are a later pass.
const CUBE_OPTION_ICON = { shoot: "incendiary_gunner", quick_draw: "redraw", covering_fire: "walk", pin_down: "hunter_optics", bounty: "rupture_fang", showdown: "showstopper",
    transfer: "charged_wiring", backup: "stacked_deck", capacitor: "capacitor_bank", salvage: "spare_parts_kit", grid_link: "prototype_x", uplink: "overclock_chip",
    sample: "ash_surgeon", ground: "static_lock", regrow: "regrowth_sac", adapt: "chitin_scale", catalyst: "mireblight", evolve: "attuned_core" };
if (typeof CARD_ICONS !== "undefined") for (const id in CUBE_OPTION_ICON) { const from = CUBE_OPTION_ICON[id]; if (CARD_ICONS[from]) { CARD_ICONS["option:" + id] = CARD_ICONS[from]; if (typeof CARD_ICON_SOURCE !== "undefined") CARD_ICON_SOURCE["option:" + id] = CARD_ICON_SOURCE[from]; } }
var CUBE_LOADOUT = {};   // class -> the option ids chosen (unset: the four of the lowest levels). A `var`: in the players' one script (dist/conduit.js) js/decks.js's deckReset runs at its load, before this line, and reaches cubeLoadoutReset, which must find a name it can read
const _CUBE_HARM = ["burning", "poisoned", "stunned", "glitched", "asleep", "slowed", "soaked", "toxicWeakened", "defenseShredded", "blinded", "disoriented"];
function cubeOptionIds(cls) { return Object.keys(CUBE_OPTIONS).filter(id => CUBE_OPTIONS[id].cls === cls); }
function cubeLoadout(cls) {   // the four brought: those chosen (four at most), the places left filled by the lowest levels of the rest
    const all = cubeOptionIds(cls), L = (CUBE_LOADOUT[cls] || []).filter((id, i, a) => all.indexOf(id) >= 0 && a.indexOf(id) === i).slice(0, 4);
    const rest = all.filter(id => L.indexOf(id) < 0).sort((a, b) => CUBE_OPTIONS[a].level - CUBE_OPTIONS[b].level || all.indexOf(a) - all.indexOf(b));
    return L.concat(rest).slice(0, Math.min(4, all.length));
}
function cubeLoadoutSet(cls, ids) { const all = cubeOptionIds(cls), ok = (ids || []).filter((id, i) => all.indexOf(id) >= 0 && ids.indexOf(id) === i); if (ok.length !== Math.min(4, all.length)) return false; CUBE_LOADOUT[cls] = ok.slice(); return true; }   // (exactly four of the class's own)
// THE CLASS SCREEN's taps (js/cardsui.js, the CARDS screen's tab named for your class; the owner, 2026-12-04: "On the class screen"; build 2026-11-17gk): an option brought is taken out; one not
// brought is put in while fewer than four are chosen. Only outside a battle. Fewer than four chosen: the places left are the lowest levels of the rest (cubeLoadout).
function cubeOptionChosen(cls) { const all = cubeOptionIds(cls); return (CUBE_LOADOUT[cls] || cubeLoadout(cls)).filter(id => all.indexOf(id) >= 0); }
function cubeOptionToggle(cls, id) {
    if (cubeOptionIds(cls).indexOf(id) < 0) return "NOT THIS CLASS'S"; if (typeof cardBattleActive === "function" && cardBattleActive()) return "NOT IN A BATTLE";
    const L = cubeOptionChosen(cls).slice(), i = L.indexOf(id);
    if (i >= 0) L.splice(i, 1); else { if (L.length >= 4) return "TAKE ONE OUT FIRST"; L.push(id); }
    CUBE_LOADOUT[cls] = L; return "";
}
function cubeLoadoutReset() { if (!CUBE_LOADOUT) return; for (const k in CUBE_LOADOUT) delete CUBE_LOADOUT[k]; }
function cubeLoadoutSave() { const o = {}; for (const k in CUBE_LOADOUT) o[k] = CUBE_LOADOUT[k].slice(); return o; }   // (saved with the run's decks: js/decks.js deckSaveCollect)
function cubeLoadoutApply(o) { cubeLoadoutReset(); if (!o || typeof o !== "object") return; for (const cls in o) { const all = cubeOptionIds(cls); if (!all.length || !Array.isArray(o[cls])) continue; CUBE_LOADOUT[cls] = o[cls].filter((id, i, a) => typeof id === "string" && all.indexOf(id) >= 0 && a.indexOf(id) === i).slice(0, 4); } }   // (anything odd in a record is read past)
function cubeOptionsInGame() { return CARD_BATTLE.cubeOptions === true && typeof decksInGame === "function" && decksInGame() && typeof playerClassKey !== "undefined" && !!playerClassKey && cubeOptionIds(playerClassKey).length > 0; }
function _cubeCls() { return typeof playerClassKey !== "undefined" && playerClassKey && typeof player !== "undefined" && player && !player.dead ? playerClassKey : null; }
function cubeOptionsOn() { return CARD_BATTLE.cubeOptions === true && typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && planOn() && !!_cubeCls() && cubeOptionIds(_cubeCls()).length > 0; }
function cubePower() { return _cb.cube ? _cb.cube.power : 0; }
function cubeOptionsBegin() { _cb.cube = { power: CUBE_POWER, pick: null, free: false, grid: false, noLapse: false, showdown: 0, had: new Map(), adapt: new Set(), bounty: new Set() }; }
function cubeIsOpen() { return !!(_cb.cube && _cb.cube.open); }
function cubeOpenSet(on) { if (_cb.cube) _cb.cube.open = !!on; }   // (the four shown in place of the hand: js/cardfan.js, YOU's plate tapped)
function cubeOptionsRound() { const Q = _cb.cube; if (!Q) return; Q.open = false; Q.pick = null; Q.free = false; Q.grid = false; Q.showdown = 0; for (const f of _cbSquad()) if (f) f._cbFreeMove = false; }
function cubeOptionsWords() { if (!cubeOptionsOn() || !_cb.cube) return ""; const n = cubePower(); return " · POWER " + "●".repeat(n) + "○".repeat(Math.max(0, CUBE_POWER - n)); }
function _cubeLevel() { return typeof instinctOn === "function" && instinctOn() && _cb.inst ? _cb.inst.level : 0; }
function _cubeWhy(id) {   // why an option cannot be played now, in words; "" when it can
    const O = CUBE_OPTIONS[id], Q = _cb.cube; if (!O || !Q) return "NOT YOURS";
    if (!_cb.turn || _cb.turn.who !== "you" || _cb.playing) return "NOT NOW";
    if (_cubeLevel() < O.level) return "AT INSTINCT " + O.level;
    if (_cb.youActed) return "THE CUBE HAS ACTED";
    if (Q.power < O.cost) return "NO POWER LEFT";
    return "";
}
function cubeOptionCards() {
    const cls = _cubeCls(), col = typeof classColour === "function" ? classColour(cls) : "#ffb347", Q = _cb.cube, out = [];
    for (const id of cubeLoadout(cls)) { const O = CUBE_OPTIONS[id], why = _cubeWhy(id), on = !!Q && !!Q.pick && Q.pick.id === id;
        out.push({ kind: "option", id, tag: (O.level ? "INSTINCT " + O.level : "FROM THE START") + " · POWER " + O.cost, name: O.name, fx: O.fx, ready: !why, why, st: on ? "PICK SECOND" : why ? why : "POWER " + O.cost, col, level: O.level, power: O.cost }); }
    return out;
}
function _cubeAlly(g) { return !!g && typeof player !== "undefined" && g !== player && _cbSquad().indexOf(g) >= 0 && !g.dead && g.health > 0; }
function _cubeNm(g) { return typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "IT"; }
function _cubeHarmOn(t) { let n = 0; for (const k of _CUBE_HARM) if (t[k] > 0) n++; if (t.frozen) n++; return n; }
function _cubeDraw(n) {   // n cards: a tactic card, an energy card, and so on in turn (a kind that has run out: the other)
    let got = 0; for (let i = 0; i < n; i++) { const tac = i % 2 === 0, t0 = _cb.tc.hand.length, e0 = _cb.en.hand.length; if (tac) _cbTcDraw(1); else _cbEnDraw(1); if (_cb.tc.hand.length === t0 && _cb.en.hand.length === e0) { if (tac) _cbEnDraw(1); else _cbTcDraw(1); } if (_cb.tc.hand.length > t0 || _cb.en.hand.length > e0) got++; }
    return got;
}
// what letting an option go here would do (js/cardbattle.js cardBattlePreview's words)
function cubeOptionTell(id, target) {
    const O = CUBE_OPTIONS[id]; if (!O || !cubeOptionsOn()) return null; const why = _cubeWhy(id); if (why) return { text: why, ok: "no" };
    if (O.aim === "foe") return target && _cb.foes.indexOf(target) >= 0 && _cbFoeOk(target) ? { text: O.name, ok: "now" } : null;
    if (O.aim === "ally") { if (!_cubeAlly(target)) return null; const P = _cb.cube.pick; if (O.pick === 2) return P && P.id === id ? (P.a === target ? { text: "PICK ANOTHER", ok: "no" } : { text: O.name + " · TO THIS ONE", ok: "now" }) : { text: O.name + " · THE FIRST", ok: "walk" }; return { text: O.name, ok: "now" }; }
    return { text: O.name, ok: "now" };
}
function cubeOptionPlay(id, target) {
    const O = CUBE_OPTIONS[id], Q = _cb.cube; if (!O || !Q || !cubeOptionsOn() || cubeLoadout(_cubeCls()).indexOf(id) < 0) return false;
    const say = w => { _cb.say = { text: "YOU · " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    const why = _cubeWhy(id); if (why) return why === "NOT NOW" ? false : say(O.name + " · " + why);
    const col = typeof classColour === "function" ? classColour(_cubeCls()) : "#ffe733", FX = typeof elementEffects !== "undefined" ? elementEffects : null, FT = typeof floatingTexts !== "undefined" ? floatingTexts : null;
    const word = (t, w) => { if (FT && t) FT.push({ world: true, x: t.x, y: t.y, text: w, color: col, size: 13, life: 50, vy: -0.04 }); }, ring = (t, r) => { if (FX && t) FX.push({ type: "ring", x: t.x, y: t.y, radius: r || 0.8, color: col, life: 30 }); };
    const live = _cb.foes.filter(_cbFoeOk), E = _cb.en, T = _cb.tc;
    let foe = null, a = null, b = null, what = O.name;
    if (O.aim === "foe") { foe = target && live.indexOf(target) >= 0 ? target : _cbNearest(player, live); if (!foe) return say("NO ENEMY"); }
    if (O.aim === "ally") {
        if (!_cubeAlly(target)) return say("DROP " + O.name + " ON ONE OF YOURS");
        if (O.pick === 2) { const P = Q.pick && Q.pick.id === id && _cubeAlly(Q.pick.a) ? Q.pick : null;
            if (!P) { if (id === "transfer" && !(E.on.get(target) || []).length) return say(_cubeNm(target) + " HAS NO ENERGY TO GIVE"); Q.pick = { id, a: target }; ring(target); return say(O.name + " · NOW THE SECOND"); }
            if (P.a === target) return say("PICK ANOTHER OF YOURS"); a = P.a; b = target; }
        else a = target;
    }
    // each option: false (with its words) when it would do nothing, so nothing is spent
    if (id === "shoot") {
        const n = O.shots[0] + Math.floor(_cbRnd() * (O.shots[1] - O.shots[0] + 1)), dmg = typeof weaponInHand === "function" && weaponInHand() && typeof weaponDamage === "function" ? weaponDamage() : O.dmg;
        const src = { x: player.x, y: player.y, team: "green", element: null, isPlayer: true };
        for (let i = 0; i < n && !foe.dead && foe.health > 0; i++) if (typeof applyDamage === "function") applyDamage(foe, dmg, src, null, false, false, typeof DMG_HIT_MAIN !== "undefined" ? DMG_HIT_MAIN : null);
        if (FX) FX.push({ type: "impact", x: foe.x, y: foe.y, color: col, radius: 0.8, life: 18 }); if (typeof shake !== "undefined") shake = Math.max(shake, 3); what = "SHOOT · " + n + " ROUNDS";
    } else if (id === "quick_draw") { Q.free = true; what = "QUICK DRAW · YOUR NEXT TACTIC CARD IS FREE";
    } else if (id === "covering_fire") { a._cbFreeMove = true; ring(a); word(a, "COVERED"); what = "COVERING FIRE · " + _cubeNm(a) + " MOVES FREE";
    } else if (id === "pin_down") { foe._cbPinned = true; ring(foe); word(foe, "PINNED");
    } else if (id === "bounty") { Q.bounty.add(foe); ring(foe); word(foe, "BOUNTY");
    } else if (id === "showdown") { Q.showdown = _cb.round; what = "SHOWDOWN · INSTINCT COUNTS DOUBLE THIS ROUND";
    } else if (id === "transfer") {
        const from = E.on.get(a) || []; if (!from.length) { Q.pick = null; return say(_cubeNm(a) + " HAS NO ENERGY TO GIVE"); }
        let to = E.on.get(b); if (!to) { to = []; E.on.set(b, to); } const n = from.length; for (const el of from) to.push(el); E.on.delete(a); ring(a, 0.6); ring(b, 1); word(b, "+" + n + " ENERGY"); what = "TRANSFER · " + n + " ENERGY TO " + _cubeNm(b);
    } else if (id === "backup") {
        let i = -1; for (let k = T.used.length - 1; k >= 0; k--) if (T.used[k] !== "shuffle") { i = k; break; } if (i < 0) return say("NO TACTIC CARD PLAYED YET");
        const back = T.used.splice(i, 1)[0]; T.hand.push(back); what = "BACKUP · " + (typeof tacticDef === "function" && tacticDef(back) ? tacticDef(back).name : String(back).toUpperCase()) + " IS BACK";
    } else if (id === "capacitor") { Q.noLapse = true; what = "CAPACITOR · NO ENERGY LAPSES THIS ROUND";
    } else if (id === "salvage") {
        if (!a.element) return say(_cubeNm(a) + " HAS NO ELEMENT");
        const ti = T.hand.findIndex(x => x !== "shuffle"); if (ti < 0 && !E.hand.length) return say("NO CARD IN YOUR HAND TO DISCARD");
        if (ti >= 0) T.used.push(T.hand.splice(ti, 1)[0]); else E.used.push(E.hand.shift());
        let on = E.on.get(a); if (!on) { on = []; E.on.set(a, on); } for (let i = 0; i < O.gain; i++) on.push(a.element); ring(a); word(a, "+" + O.gain + " ENERGY");
    } else if (id === "grid_link") { Q.grid = true; what = "GRID LINK · ENERGY IS SHARED THIS ROUND";
    } else if (id === "uplink") { T.draw++; what = "UPLINK · ONE MORE TACTIC CARD A ROUND";
    } else if (id === "sample") {
        let n = 0; for (const e of live) n += _cubeHarmOn(e); n = Math.min(O.most, n); if (!n) return say("NO STATUS ON THE ENEMIES"); what = "SAMPLE · " + _cubeDraw(n) + " DRAWN";
    } else if (id === "ground") {
        const L = _cbGroundList(a); if (!L.length) return say("NOTHING ON " + _cubeNm(a) + " TO GROUND");
        for (const k of L) a[k] = k === "frozen" ? false : 0; a.frozenEscapeChance = 0; a.toxicWeakenFactor = undefined; ring(a, 0.9); word(a, "GROUNDED");
    } else if (id === "regrow") {
        if (!(a.health < a.maxHealth)) return say(_cubeNm(a) + " IS NOT HURT"); if (typeof healUnit === "function") healUnit(a, a.maxHealth * O.heal, player); ring(a, 0.9);
    } else if (id === "adapt") { Q.adapt.add(a); ring(a, 0.9); word(a, "ADAPTED");
    } else if (id === "catalyst") {
        const N = _cbTurnFrames(O.turns); let n = 0; for (const e of live) for (const k of _CUBE_HARM) if (e[k] > 0) { e[k] += N; n++; } if (!n) return say("NO STATUS ON THE ENEMIES"); what = "CATALYST · " + n + (n === 1 ? " STATUS" : " STATUSES") + " A TURN LONGER";
    } else if (id === "evolve") {
        if (!(typeof instinctOn === "function" && instinctOn())) return say("NO INSTINCT HERE"); _cb.inst.pending++; what = "EVOLVE · ONE MORE UPGRADE AFTER THEIR TURN";
    } else return false;
    Q.pick = null; Q.power -= O.cost; _cb.youActed = true; Q.open = false;   // (played: the hand comes back)
    _cb.say = { text: "YOU · " + what, until: _cbF() + 120 }; ring(player, 0.6); _cbRefresh(); return true;
}
// each frame of a battle: BOUNTY's enemy defeated pays out; what each of yours has had is noted, and ADAPT keeps it off
function cubeOptionsTick() {
    const Q = _cb.cube; if (!Q || !cubeOptionsOn()) return;
    if (Q.bounty.size) for (const e of Array.from(Q.bounty)) if (e.dead || !(e.health > 0)) { Q.bounty.delete(e); const n = _cubeDraw(CUBE_OPTIONS.bounty.draw); _cb.say = { text: "YOU · BOUNTY · " + n + " DRAWN", until: _cbF() + 120 }; _cbRefresh(); }
    for (const f of _cbSquad()) { if (!f || f.dead) continue; let H = Q.had.get(f), ad = Q.adapt.has(f);
        for (const k of _CUBE_HARM) if (f[k] > 0) { if (ad && H && H.has(k)) f[k] = 0; else { if (!H) { H = new Set(); Q.had.set(f, H); } H.add(k); } }
        if (f.frozen) { if (ad && H && H.has("frozen")) f.frozen = false; else { if (!H) { H = new Set(); Q.had.set(f, H); } H.add("frozen"); } } }
}
// GRID LINK: energy borrowed onto `f` from the others of yours, up to `n` cards (another element's first: it lapses anyway); how many it holds then
function cubeGridBorrow(f, n) {
    const Q = _cb.cube, E = _cb.en; if (!Q || !Q.grid || !f) return 0; let a = E.on.get(f); if (!a) { a = []; E.on.set(f, a); }
    for (const g of _cbSquad()) { if (a.length >= n) break; if (!g || g === f || !_cbAlive(g)) continue; const o = E.on.get(g); if (!o) continue; o.sort((x, y) => (x === g.element) - (y === g.element)); while (o.length && a.length < n) a.push(o.shift()); if (!o.length) E.on.delete(g); }
    if (!a.length) E.on.delete(f); return a.length;
}
function cubeGridCount(f) { const Q = _cb.cube; if (!Q || !Q.grid) return -1; let n = 0; for (const g of _cbSquad()) if (g && _cbAlive(g)) n += (_cb.en.on.get(g) || []).length; return n; }
