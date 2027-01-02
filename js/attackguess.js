// ── WHAT AN ATTACK WOULD TAKE OFF, ABOUT (the owner, 2026-12-29, asked how a tap on an enemy could be right for everyone; by question box: "Show it on their health": "The part of the enemy's health bar
// the attack would take off blinks. Easy to read with no math. It can't know about a face-down block card, so it's a best guess."; docs/INSTINCT-BATTLES.md, Pick the enemy first) ──
// While you plan your turn, each enemy's health bar (over it, and on its tile at the top right: js/battleui.js) blinks in the part your orders so far would take: each attack told on it, an attack on another
// whose shape catches it too, and the one being dragged onto it. It follows every MODIFY card put on an attack and every UNDO. An attack that only walks closer this round adds nothing.
//   HOW IT IS RECKONED: each attack's own strength (ATTACK_GUESS: read off the game's own code by measuring every attack, tests/attackguess.js holds it to that), its creature's stats as they are now, and then
//   the game's own rules for a hit, asked and not done: the kind of hit against the enemy's species and element (js/damage.js dmgApply), the MODIFY cards on it, energy, equip cards, die faces, what waits on
//   the creature, the enemy's defence, plates and shields that are in sight. NOTHING HERE CHANGES ANYTHING: it only asks.
//   WHAT IT CANNOT KNOW: a block card face down, an enemy that moves away first, a card of chance (its middle is taken), what one attack does to the next.
// The blink's look and pace are the agent's, PROVISIONAL.
const ATTACK_GUESS = {
    // a basic attack: this much of the creature's ATK (a Mage: MAGE_SHOT_MULT of its SP.ATK); one not here: the last one it struck, else the spread's own estimate (js/cardbattle.js cardBattleSpreadAmt)
    basic: { quillstone: 0.4, thermite: 0.5, dustfeeler: 0.45, maw: 0.6875, blightspider: 0.4, grindstone: 0.55, staticorb: 0.35, hovershell: 0.35, electroskink: 0.35, igloo: 0.55, amberlash: 0.45, jellyram: 0.45, coralcrab: 0.45,
        hydrastone: 0.55, deadweight: 0.55, seeper: 0.4, sundew: 0.63, mimic: 0.6, divepod: 0.45, acceleratorbug: 0.45, hammerslug: 0.45, dustjaw: 0.55, gooproxy: 0.6 },
    // a second attack: 60% of the basic (THE SECONDARY AS A SPREAD ATTACK), times each of these this round; not here: once. A help or a tool: none (BOULDER lands next round)
    second: { breathe_in: [1, 2 / 3], chain_hook: [1, 2 / 3], stone_ring: [1, 1], there_and_back: [7 / 12, 7 / 12], goo_roll: [5 / 6], thermal_vent: [5 / 6],
        murk: [], taproot: [], seedfall: [], tunnel: [], phase_field: [], ion_orb: [], glacier_wall: [], toxic_thread: [], fast_lane: [], boulder: [] },
    // an Ultimate: [times its strength (the creature's `power`), blows in its own turn, blows after it (no energy behind those), its kind of hit]. Not here: no damage of its own
    ult: { quillstone: [[1, 3, 0]], embercowl: [[0.3, 6, 0, "sp"]], thermite: [[0.5, 1, 0, "alt"]], rimestar: [[0.3, 4, 4]], grindstone: [[2, 1, 0, "crushing", "atk"]], staticorb: [[1, 1, 0, "crushing"], [1, 1, 0]], hornshell: [[0.8, 2, 0]],
        hovershell: [[0.75, 1, 0, "slashing"], [0.75, 1, 0]], capstone: [[2, 1, 0, "elemental"]], electroskink: [[0.4, 4, 4]], rotshard: [[0.5, 4, 4]], igloo: [[0.25, 4, 4]], amberlash: [[2, 1, 0, "slashing", "atk"]], hydrastone: [[2, 1, 0]],
        deadweight: [[2, 1, 0, "crushing", "atk"]], seeper: [[1.5, 1, 0]], sundew: [[0.5, 0, 2]], silverhood: [[1.2, 1, 0, "piercing"]], mimic: [[0.4, 4, 4, "crushing"]], shrub: [[0.3, 5, 4]], thunderhead: [[0.8, 4, 4]],
        hammerslug: [[2, 1, 0]], dustjaw: [[2, 1, 0, "earthquake", "atk"]], voidstar: [[0.3, 4, 4, "crushing"]] },
    blink: 900,   // ms, a whole blink
};
function _agBasic(f) {   // its basic attack's own strength and stat
    const st = f.stats || {}, k = f.evolved ? ATTACK_GUESS.basic[f.evolved] : 0; if (f.role === "sniper") return { raw: (st.specialAttack || 10) * (typeof MAGE_SHOT_MULT !== "undefined" ? MAGE_SHOT_MULT : 0.5), stat: "sp" };
    if (k) return { raw: (st.attack || 10) * k, stat: "atk" }; if (f._cbBasicRaw > 0) return { raw: f._cbBasicRaw, stat: (f._cbBasicHit && f._cbBasicHit.stat) || "atk" }; return { raw: (st.attack || 10) * (f.evolved ? 0.45 : 0.25), stat: "atk" };
}
// the blows an attack makes on one enemy: [{ raw, n, late (after its turn: no energy behind it), hit }]
function attackGuessBlows(f, kind, id) {
    if (!f) return []; const B = _agBasic(f); if (kind === "basic") return [{ raw: B.raw, n: 1, hit: { which: "main", stat: B.stat } }];
    if (kind === "move") { const s = typeof cardBattleSpreadAmt === "function" ? cardBattleSpreadAmt(f) : { amount: B.raw * 0.6, hit: { which: "alt", stat: B.stat } }; return (ATTACK_GUESS.second[id] || [1]).map(k => ({ raw: s.amount * k, n: 1, hit: s.hit })); }
    const out = []; if (kind === "ult") for (const [k, now, late, type, stat] of ATTACK_GUESS.ult[f.evolved] || []) { const alt = type === "alt", raw = (type === "sp" ? (f.stats && f.stats.specialAttack) || 10 : alt ? (f.stats && f.stats.attack) || 10 : f.power || 10) * k, hit = alt ? { which: "alt", stat: "atk" } : { which: "special", stat: stat || "sp", type: type === "sp" ? undefined : type };
        if (now) out.push({ raw, n: now, hit }); if (late) out.push({ raw, n: late, late: true, hit }); }
    return out;
}
// one blow's damage as things stand: js/helpers.js applyDamage's rules in its order, asked and not done
function _agBlow(f, foe, b, kind, mods, first) {
    let a = b.raw, fr = typeof frame !== "undefined" ? frame : 0; const ult = kind === "ult";
    if (f.damageMultiplier > 1) a *= f.damageMultiplier; if (foe._venomHits > 0 && fr < (foe._venomUntil || 0) && typeof VENOM_BONUS !== "undefined") a *= 1 + VENOM_BONUS;
    if (typeof passivesOutMult === "function") a *= passivesOutMult(f, b.hit); if (f.evolved === "silverhood" && typeof metalWoundMult === "function") a *= metalWoundMult(f, foe); if (f.evolved === "tidestrider" && foe.soaked > 0 && typeof RAIN_DANCER !== "undefined") a *= RAIN_DANCER.mult;
    if (f.cards && typeof equipMult === "function") a *= equipMult(f, "damage");
    const cm = typeof cardBattleMod === "function" && mods.length ? cardBattleMod(f, foe, b.hit) : null;
    a = dmgApply(foe, a, f, null, b.hit); if (ult && !b.late && b.hit.which !== "alt" && typeof cardBattleEnergyBoost === "function") a *= cardBattleEnergyBoost(f, { which: "alt" });   // (an Ultimate's energy counts in its own turn: asked as a second attack's)
    if (f.cards && typeof equipTacticOut === "function") a = equipTacticOut(f, foe, a, true); if (f._braced && first && typeof equipTactic === "function") { const t = equipTactic(f, "braced"); if (t) a *= 1 + t.bonus; }
    if (f._cbFocus > 1 && typeof cardBattleFocus === "function") a *= cardBattleFocus(f, foe); if (f._cbJabR > 0 && typeof cardBattleJab === "function") a *= cardBattleJab(f, foe);
    { const g = first && typeof cardBattleTagged === "function" ? cardBattleTagged(foe) : null; if (g && g.mine && !g.turn) a *= g.mult; } if (f._cbStalk && kind === "basic" && f._cbStalk.foe === foe && f._cbStalk.r >= _cb.round - 1) a *= f._cbStalk.bonus;
    if (typeof cardBattleResHit === "function") a *= cardBattleResHit(f, foe); if (typeof cubeAllIn === "function") a *= cubeAllIn(f, foe); if (kind === "basic" && f._cbAmp > 0 && typeof CARD_SET3 !== "undefined") a *= 1 + CARD_SET3.amp; if (f._cbRoll > 0 && f._cbRollN > 0) a *= 1 + f._cbRoll * f._cbRollN;
    if (typeof diceDamageMult === "function") a *= diceDamageMult(f, foe); if (cm && cm.mult > 0) a *= cm.mult; if (typeof comboMult === "function") a *= comboMult(f, foe, b.hit);
    if (typeof shellGuardCut === "function") a = shellGuardCut(foe, a); if (typeof diceLiveFaces === "function" && typeof diceKitCut === "function") for (const q of diceLiveFaces(foe)) { if (q.face === "newcourse" || q.face === "dentslide") continue; const c = diceKitCut(q, foe, f); if (c) a *= Math.max(0.3, c); }   // (those two faces count the attacks as they come: left out)
    if (typeof forgeMult === "function") a *= forgeMult(foe); if (foe.invulnerable > 0) return 0; if (foe.shielded && foe.shieldAmount > 0 && f.element !== "toxic") a = f.element === "electric" ? Math.max(0, a * 2 - foe.shieldAmount) : 0;
    if (foe.defenseShredded > 0) a *= 1 / (foe.defenseShredFactor || 0.5); if (typeof defenseMult === "function") a *= defenseMult(foe, f); if (typeof diceKitCap === "function") a = diceKitCap(foe, a); return a > 0 ? a : 0;
}
// an attack of `f` on `foe`, in health; `mods`: the MODIFY cards on it (CARD_CHANCE rows)
function attackGuess(f, kind, id, foe, mods, first) {
    if (!f || !foe || typeof dmgApply !== "function" || typeof _cb === "undefined" || _cb.phase !== "on") return 0; const L = mods || [], was = { on: f._cbModsOn, mod: f._cbMod, p: foe._comboPend, v: foe._comboVal, b: dmgBaseShare, fr: dmgFreeShare }; let sum = 0;
    const E = _cb.en && _cb.en.on, on = E ? E.get(f) : null, shed = !!on && on.length > 0 && typeof _hbIs === "function" && _hbIs(f, "spinelegged");   // (SHED, a SPINE-LEG's habit, js/habits.js: its attack drops one energy and hits harder: reckoned without that one, put back after)
    try { dmgHush = true; if (shed) { const a = on.slice(), i = a.findIndex(el => !energyIs(el, f.element)); a.splice(Math.max(0, i), 1); E.set(f, a); } f._cbModsOn = L.length ? L : null; f._cbMod = null; if (was.v) foe._comboVal = Object.assign({}, was.v); for (const b of attackGuessBlows(f, kind, id)) sum += b.n * _agBlow(f, foe, b, kind, L, first !== false); if (shed) sum *= HABIT.shed; } catch (e) { sum = 0; }
    finally { dmgHush = false; if (shed) E.set(f, on); f._cbModsOn = was.on; f._cbMod = was.mod; foe._comboPend = was.p; foe._comboVal = was.v; dmgBaseShare = was.b; dmgFreeShare = was.fr; }
    if (sum > 0 && typeof circuitTutorialFells === "function" && circuitTutorialFells(foe)) sum = Math.max(sum, foe.health || 0);   // (the finish of a lesson match: any blow that lands knocks it out)
    return sum;
}
// does this order reach `foe`: told on it and able to strike it from where it stands, or its shape catches it
function _agOn(o, foe) {
    if (o.target === foe) return o.inReach !== false; if (o.target && o.target.isHazardTarget) return false; if (o.inReach === false && !(o.target && o.target.tile)) return false; if (typeof cardShapeFor !== "function" || !_cb.lay) return false;
    { const d = typeof cardShapeDef === "function" ? cardShapeDef(o.f, o.kind, o.id) : null; if (d && d.kind === "decoy" && o.target && o.target.tile) { const q = _cbSq(foe); return Math.hypot(q[0] - o.target.x, q[1] - o.target.y) < 1.3; } }   // (ROTTEN DECOY: no shape of its own; it bites whoever stands by it)
    let S = null; try { S = cardShapeFor(o.f, o.kind, o.id, o.target || null); } catch (e) { S = null; } return !!S && S.mask.indexOf(foe) >= 0;
}
const _ag = { key: "", M: new Map(), at: -1, foe: null };
function _agAttack(k) { return k === "basic" || k === "move" || k === "ult"; }
function _agList() {   // your attacks as they stand: the orders, and the attack dragged now
    const L = (_cb.orders || []).filter(o => _agAttack(o.kind)).map(o => ({ f: o.f, kind: o.kind, id: o.id || null, target: o.target, inReach: o.inReach })); const D = typeof _cbDrag !== "undefined" ? _cbDrag : null;
    if (D && _agAttack(D.kind) && D.aim && D.aim !== true && D.tellP && D.tellP.ok === "now" && !L.some(o => o.f === D.f && o.kind === D.kind)) L.push({ f: D.f, kind: D.kind, id: D.id || null, target: D.aim, inReach: true }); return L;
}
function attackGuessAll() {   // enemy -> what your orders would take off it, in health; reckoned anew only when something of it changes
    if (typeof _tfPlanning !== "function" || !_tfPlanning() || typeof uniformOn !== "function" || !uniformOn()) { if (_ag.M.size) { _ag.M = new Map(); _ag.key = ""; } return _ag.M; }
    const fr = typeof _cbF === "function" ? _cbF() : 0; if (fr === _ag.at) return _ag.M; _ag.at = fr; const L = _agList(), foes = _cb.foes || [], num = t => t ? (foes.indexOf(t) >= 0 ? foes.indexOf(t) : t.tile ? t.x.toFixed(1) + "," + t.y.toFixed(1) : "?") : "-";
    const key = L.map(o => [o.f.id !== undefined ? o.f.id : (_cb.squad || []).indexOf(o.f), o.kind, o.id, num(o.target), o.inReach, (o.f._cbMods || []).map(m => m.on + (m.C && m.C.name)).join("+"), typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(o.f).join("") : "", o.f._cbFocus || 0, o.f._cbStalk ? 1 : 0].join(":")).join("|") + "#" + (L.length ? foes.map(a => [Math.round(a.health || 0), a.dead ? 1 : 0, a._cbTag ? 1 : 0, _cbSq(a).map(v => v.toFixed(1)).join(",")].join(":")).join("|") + "#" + _cb.round + "#" + ((_cb.tc && _cb.tc.used) || []).length + "/" + ((_cb.tc && _cb.tc.hand) || []).length : "");
    if (key === _ag.key && _ag.foe === foes[0]) return _ag.M; _ag.key = key; _ag.foe = foes[0];   /* (another battle whose first enemy reads the same: reckoned anew, on its own enemies) */
    const M = _ag.M = new Map(); if (!L.length) return M;
    for (const foe of foes) { if (!_cbFoeOk(foe)) continue; let s = 0, first = true; for (const o of L) if (_agOn(o, foe)) { s += attackGuess(o.f, o.kind, o.id, foe, (o.f._cbMods || []).filter(m => m.on === o.kind).map(m => m.C), first); first = false; } if (s > 0) M.set(foe, s); }
    return M;
}
function attackGuessOn(foe) { return attackGuessAll().get(foe) || 0; }
// how bright the blinking part is now, 0 to 1 (REDUCE MOTION: it stands still, half bright)
let _agStill = null;
function attackGuessBlink() { if (_agStill === null) _agStill = typeof matchMedia === "function" && !!(matchMedia("(prefers-reduced-motion: reduce)") || {}).matches; if (_agStill) return 0.6; const t = typeof performance !== "undefined" && performance.now ? performance.now() : 0; return 0.5 + 0.5 * Math.cos(t / ATTACK_GUESS.blink * Math.PI * 2); }
// ── BEFORE YOU PICK IT: THE DAMAGE ON THE CARD (the owner, 2027-01-02, of the play test's "I can't scheme without numbers": "Show damage numbers before I pick an attack"; docs/HOTFIX-SCHEDULE.md F20) ──
// Each of a follower's attack cards says about how much it would take off an enemy, by the same reckoning, with the MODIFY cards already on that attack and its energy as they are. An enemy picked first (js/cardfan.js
// targetFirstPick): of that enemy, KO when it would finish it. None picked: of those it reaches from where it stands (none in reach: of all of them); when they differ, from the least to the most. An attack of an area
// says it for one enemy. Nothing on a card that does no damage. `at`: the enemy, or null. { lo, hi, ko } or null. What it cannot know is above. The look, the places and the words the agent's, PROVISIONAL.
function attackGuessCard(f, kind, id, at) {
    if (!f || !_agAttack(kind) || typeof _tfPlanning !== "function" || !_tfPlanning() || typeof _tfTypes !== "function" || !_tfTypes(f, { kind, id }).length) return null;
    let L = at ? [at] : (_cb.foes || []).filter(_cbFoeOk); if (!at && L.length > 1) { const near = L.filter(a => { let P = null; try { P = cardBattlePreview(f, kind, id, a); } catch (e) { P = null; } return !!P && P.ok === "now"; }); if (near.length) L = near; }
    const mods = (f._cbMods || []).filter(m => m.on === kind).map(m => m.C); let lo = Infinity, hi = 0, ko = L.length === 1;
    for (const a of L) { const g = attackGuess(f, kind, id, a, mods, true); if (!(g > 0)) { ko = false; continue; } const n = attackGuessShown(a, g); lo = Math.min(lo, n); hi = Math.max(hi, n); if (g < (a.health || 0)) ko = false; }
    return hi > 0 ? { lo, hi, ko } : null;
}
// that much off this enemy as a whole number: as a hit's own number is (rounded), but never as much as the health it shows when it would live
function attackGuessShown(a, g) { const n = Math.max(1, Math.round(g)), h = typeof _cbHpShown === "function" ? _cbHpShown(a.health) : Math.ceil(a.health || 0); return g < (a.health || 0) && n >= h ? Math.max(1, h - 1) : n; }
function attackGuessBadge(f, c, at) {   // that, as a piece of the card's face; null: nothing to say
    if (typeof document === "undefined" || typeof uniformOn !== "function" || !uniformOn()) return null; const G = attackGuessCard(f, c.kind, c.kind === "basic" ? null : c.id || null, at || null); if (!G) return null;
    const e = document.createElement("i"), n = G.lo === G.hi ? String(G.hi) : G.lo + "\u2013" + G.hi; e.className = "cf-dmg" + (G.ko ? " ko" : ""); e.innerHTML = "<b" + (n.length > 3 ? ' class="l"' : "") + ">" + n + "</b><small>" + (G.ko ? "KNOCKOUT" : "DAMAGE") + "</small>"; e.setAttribute("role", "img"); e.setAttribute("aria-label", "About " + n.replace("\u2013", " to ") + " damage" + (G.ko ? ", a knockout" : "")); return e;
}
