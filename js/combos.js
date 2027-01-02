// ── COMBOS AND JOBS: WAYS FOR A FOLLOWER TO EARN ENERGY (docs/INSTINCT-BATTLES.md §9.53; the owner, 2027-01-01, by question boxes: "Combos that pay energy") ──
// "later optimizations will emphasize combo play, fun ways to collect energy" (2026-12-29); "I don't think every single element should be aggressive"; "some that are like it's about putting cards in your enemies discard or
// your discard and then it's about attacking or it's about harvesting and then it's about attacking". Every element has one thing to do first, and doing it puts 1 ENERGY OF ITS OWN ELEMENT on it:
//   SET UP, THEN ATTACK            a COMBO: one follower puts the status on, a TEAMMATE of its finishes it. ELECTRIC on SOAKED (CONDUCTS), ICE on SOAKED (CHILLS), METAL on SLOWED (PINS). The hit does +25% too (the
//                                  first two had it: js/combat.js SOAKED; since 2027-01-01 CHILLS pays no energy, "Lose the energy only": ICE creatures FREEZE a card instead, js/freeze.js), once an attack however many enemies it catches, and the status is USED UP as the attack ends
//   WORK THE PILES, THEN ATTACK    TOXIC: a card into THEIR discard pile (2 until the owner's "Yeah", 2027-01-01: two in a round almost never happened). ROCK: 2 cards into ITS OWN side's. FIRE: a card of its own side burned. WATER: a card brought back from the pile
//   HARVEST, THEN ATTACK           BLOOM: heals a hurt teammate. GROUND: is hit, and ends the round on the hex it began on (the
//                                  hit added 2027-01-01, "Sure": standing still alone paid on 65% of its rounds). CORE: blocks a hit. FLUX: pushes, pulls or swaps any creature
// "1 energy and +25% damage" (a combo), "Only the energy" (a job), "1 per attack", "It's used up", "On the finisher", "Glow on both", "Each its own way" (once a round for each follower). The robots: "Yes, same rule".
// WHERE IT LANDS  on the follower that earned it, to be harvested by hand: so what is earned as a round plays out is left on it through your next planning, and only then goes to the bank or sticks (js/cardbattle.js
//                 _cbEnSettle, ENERGY ON A CREATURE). THE AGENT'S, PROVISIONAL: that; PINS's name; what counts as each job (a heal of `heal` of the other's health in the round; a card played on ROCK that goes to the
//                 pile counts, energy does not; FIRE's burned card may be the one played, one of the hand or one of the pile: no FIRE card burns out of the pile itself yet); not in the Circuit tutorial's taught battles.
// SEEPS (toxic on SOAKED) keeps its +25% and pays nothing. CARD_BATTLE.combo false: none of this, as before.
CARD_BATTLE.combo = "uniform";
const COMBO = { mult: 1.25, heal: 0.05, col: "#5ff6ff", pulse: 900 };   // (pulse: ms, the marks' beat)
const COMBO_PAIRS = { electric: ["soaked", "conducts"], ice: ["soaked", "chills"], metal: ["slowed", "pins"] };   // an element → the status it finishes, the combo's id (js/combat.js STATUS_COMBOS)
const COMBO_JOBS = {   // an element → what it must do, how many, how the card tells it, and the word as it is done
    toxic: { key: "dump", n: 1, name: "POISON THE WELL", rule: "Put <<a card>> into the enemy's discard pile.", foe: "Puts <<a card>> into your discard pile.", word: "A CARD DUMPED" },
    rock: { key: "pile", n: 2, name: "LOAD UP", rule: "Put <<2 cards>> into your own discard pile.", foe: "Puts <<2 cards>> into its own side's discard pile.", word: "2 CARDS PILED" },
    fire: { key: "burn", n: 1, name: "FUEL", rule: "<<Burn>> one of your own cards.", foe: "<<Burns>> one of its own side's cards.", word: "A CARD BURNED" },
    water: { key: "back", n: 1, name: "TIDE COMES IN", rule: "<<Recycle>> a card from your discard pile.", foe: "<<Recycles>> a card from its side's discard pile.", word: "A CARD BROUGHT BACK" },
    blossom: { key: "heal", n: 1, name: "TEND", rule: "<<Heal>> a hurt teammate.", foe: "<<Heals>> a hurt teammate.", word: "A TEAMMATE HEALED" },
    ground: { key: "stay", n: 1, name: "UNMOVED", rule: "Take a <<hit>> and still be on the <<same hex>> as the round ends.", foe: "Takes a <<hit>> and is still on the <<same hex>> as the round ends.", word: "HIT, AND STOOD ITS GROUND" },
    core: { key: "block", n: 1, name: "STONEWALL", rule: "<<Block>> a hit.", foe: "<<Blocks>> a hit.", word: "A HIT BLOCKED" },
    flux: { key: "move", n: 1, name: "REARRANGE", rule: "<<Push, pull or swap>> any creature.", foe: "<<Pushes, pulls or swaps>> any creature.", word: "A CREATURE MOVED" } };

function comboRule() { const v = CARD_BATTLE.combo; return v === true || (v === "uniform" && typeof uniformOn === "function" && uniformOn()); }
function comboOn() { return comboRule() && typeof _cb !== "undefined" && _cb.phase === "on" && !!_cb.en && !!_cb.en.on && cardBattleEnergyOn() && cardBattleDeckOn() && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }
function _coMine(u) { return !!u && u.isFollower !== false && !!_cb.squad && _cb.squad.indexOf(u) >= 0 && !(typeof player !== "undefined" && u === player); }
function _coFoe(u) { return !!u && !!_cb.rob && (_cb.foes || []).indexOf(u) >= 0; }
function _coIn(u) { return !!u && !u.dead && u.health > 0 && (_coMine(u) || _coFoe(u)); }   // (one of yours, or a robot's form: a creature with no deck or energy of its own has neither)
function _coKey() { return (_cb.fights || 0) * 1e4 + (_cb.round | 0); }
function _coRec(u) { const k = _coKey(); return u._cbJob && u._cbJob.k === k ? u._cbJob : (u._cbJob = { k, n: 0, paid: false }); }

// ── THE ENERGY: 1 of its own element, on it, left there till the next planning is over ──
function _coPay(u, name, why, late) {
    const el = u.element; if (!el || el === "none" || typeof energyCardOk !== "function" || !energyCardOk(el)) return false; const mine = _coMine(u), E = _cb.en;
    if (mine) { let a = E.on.get(u); if (!a) { a = []; E.on.set(u, a); } a.push(el); E.made[el] = (E.made[el] || 0) + 1; if (typeof diceKitEnergy === "function") diceKitEnergy(u, el); } else if (!circuitEnergyGive(u, el, 1)) return false;
    const F = u._cbEarned && u._cbEarned.k === _coKey() ? u._cbEarned : (u._cbEarned = { k: _coKey(), n: 0 }); if (_cb.playing || late) F.n++;   // (earned while you plan: it has this round like any other; `late`: as the round closes)
    const lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(); _cb.earnedN = (_cb.earnedN | 0) + 1;
    _cbLogAdd(_cbLogName(u) + " \u00b7 " + name + " \u00b7 " + (why ? why + " \u00b7 " : "") + "+1 " + lab + " ENERGY", mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y, text: "+1 " + lab + " ENERGY", color: typeof energyColor === "function" ? energyColor(el) : COMBO.col, size: 15, life: 80, vy: -0.03 });
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: u.x, y: u.y, radius: 0.9, color: typeof energyColor === "function" ? energyColor(el) : COMBO.col, life: 34 });
    if (mine && typeof resultsEarned === "function") resultsEarned(u, name);   // (counted for the page after the battle: js/results.js)
    if (typeof energyPaid === "function") energyPaid(u, el, 1);   // (seen coming in: the gem to its tile, js/energypay.js; a look only)
    return true;
}
function comboFreshAt(u, a) {   // (js/cardbattle.js _cbEnSettle) which of the energies on it, by index, were earned as this very round played out: they are left on it, neither banked nor stuck
    const F = u && u._cbEarned, out = []; if (!F || !(F.n > 0) || F.k !== _coKey() || !a) return out; let n = F.n; for (let i = a.length - 1; i >= 0 && n > 0; i--) if (a[i] === u.element) { out.push(i); n--; } return out;
}

// ── A COMBO ──
function _coHas(t, st) { return !!t && (st === "slowed" ? t.slowed > 0 && !(t.slowFactor >= 1) : t[st] > 0); }
function comboReady(u, t) {   // would a hit of u's on t be a combo? the pair, or null: t carries the status u's element finishes, and somebody else put it there
    const P = u && COMBO_PAIRS[u.element]; if (!P || !_coIn(u) || !t || t.dead || !(t.health > 0) || _coMine(u) === _coMine(t) || !_coHas(t, P[0])) return null; return t._cbSetBy && t._cbSetBy[P[0]] === u ? null : P;
}
function comboStatus(t, kind) {   // (js/cardbattle.js instinctStatus) a status was put on t afresh: by whom (an attack's or a turn's own, else whose card it is)
    const st = kind === "soak" ? "soaked" : kind === "slow" ? "slowed" : null; if (!st || !t || !comboRule() || _cb.phase !== "on") return; const T = _cb.turn;
    (t._cbSetBy = t._cbSetBy || {})[st] = (T && (T.who === "act" ? T.f : T.who === "foe" ? T.a : null)) || _cb.jobBy || null;
}
function comboMult(source, target, hit) {   // (js/helpers.js applyDamage, js/attackguess.js) METAL on SLOWED: the whole hit +25%. SOAKED's is the status's own (js/combat.js soakedMult)
    if (!hit || !source || source.element !== "metal" || !comboOn()) return 1; const u = typeof hitSource === "function" ? hitSource(source) : source; if (!comboReady(u, target)) return 1;
    if (typeof statusComboNote === "function") statusComboNote(target, "pins"); return COMBO.mult;
}
function comboLanded(t, id, src) {   // (js/combat.js statusComboLand) a combo's hit landed: in its maker's own turn, by a teammate of whoever set it up
    if (!src || !comboOn()) return false; const u = typeof hitSource === "function" ? hitSource(src) : src, T = _cb.turn, st = id === "conducts" || id === "chills" ? "soaked" : id === "pins" ? "slowed" : null;
    if (!st || !_coIn(u) || !T || (T.who === "act" ? T.f : T.who === "foe" ? T.a : null) !== u || _coMine(u) === _coMine(t) || (t._cbSetBy && t._cbSetBy[st] === u)) return false;
    const C = _cb.combo && _cb.combo.T === T ? _cb.combo : (comboSpend(), _cb.combo = { T, u, spent: new Map(), paid: false }); let S = C.spent.get(t); if (!S) C.spent.set(t, S = new Set()); S.add(st);
    if (!C.paid) { C.paid = true; if (!(id === "chills" && freezeOn())) _coPay(u, "COMBO", id === "pins" ? "PINS" : id === "chills" ? "CHILLS" : "CONDUCTS"); } return true;
}
function comboSpend() {   // the attack is over: what it finished is used up
    const C = _cb.combo; _cb.combo = null; if (!C) return; for (const [t, S] of C.spent) if (t && !t.dead) for (const st of S) { t[st] = 0; if (t._cbSetBy) t._cbSetBy[st] = null; }
}
function comboTick(T) { if (_cb.combo && _cb.combo.T !== T) comboSpend(); }   // (js/cardbattle.js _cbTurnTick)

// ── A JOB ──
function comboJob(u, key, n, late) {   // u did `n` of its element's job
    if (!(n > 0) || !u || !comboOn()) return false; const J = COMBO_JOBS[u.element]; if (!J || J.key !== key || !_coIn(u)) return false; const R = _coRec(u); if (R.paid) return false;
    R.n += n; if (R.n < J.n - 1e-6) return false; R.paid = true; return _coPay(u, J.name, J.word, late);
}
function comboJobBy(u, key, n) { return comboJob((typeof _cbFrom === "function" && _cbFrom(u)) || u, key, n); }
function comboHeal(t, got, source) { const u = source && source.isPlayer ? null : source; if (!(got > 0) || !u || u === t || typeof u !== "object" || u.element !== "blossom" || !(t.maxHealth > 0) || _cb.phase !== "on" || _coMine(u) !== _coMine(t)) return; comboJob(u, "heal", got / t.maxHealth / COMBO.heal); }   // (js/combat.js healUnit)
function comboPush(q) { const u = q && q.job; if (u && u !== q.t && q.k > 0) { if (typeof elSeenHole === "function") elSeenHole(u, q.x, q.y); comboJob(u, "move", 1); } }   // (js/cardbattle.js _cbPushes: one that really moved)
function comboWho() { const T = _cb.turn; return _cb.jobBy || (T ? (T.who === "act" ? T.f : T.who === "foe" ? T.a : null) : null) || null; }   // (whose doing a push is, as it is asked for)
function comboCard(f, fn) {   // a card played on f does its work (js/cardbattle.js _cbTcPlace; js/circuitcards.js circuitSetupPlay, _ccSlot0): whose it is, and who trades places by it
    const was = _cb.jobBy, at = f && f.element === "flux" && comboOn() && !_cb.asking ? new Map(_cb.slots) : null; _cb.jobBy = f || null; let out; try { out = fn(); } finally { _cb.jobBy = was; }
    if (at && _cb.phase === "on") for (const [u, q] of _cb.slots) { const p = at.get(u); if (p && u !== f && (Math.abs(p.x - q.x) > 1e-6 || Math.abs(p.y - q.y) > 1e-6)) { if (typeof elSeenHole === "function") elSeenHole(f, q.x, q.y); comboJob(f, "move", 1); break; } }   // (SWAP, PHASE SWAP: they stand elsewhere at once)
    return out;
}
function comboPlayed() {   // END TURN (js/cardbattle.js _cbSpeedStart): the cards placed and staying, yours and the robot's, before anybody acts: what ROCK put in the pile, what FIRE burned
    const P = _cb.coPicked || []; _cb.coPicked = null; if (!comboOn()) return; for (const f of P) comboJob(f, "back", 1);   // (a card it RECYCLED, picked by hand)
    for (const H of [_cb, _cb.rob]) if (H && H.tc) for (const c of cardRound(H).slice()) { const f = c.f; if (!f || !CARD_CHANCE[c.id] || (f.element !== "rock" && f.element !== "fire")) continue; comboJob(f, f.element === "rock" ? "pile" : "burn", comboCardN(f.element, c.id, c.way)); }
}
function comboCardN(el, id, way) {   // what one card played counts for, of ROCK's job or FIRE's: what it puts in the pile, what it burns (js/elementseen.js tells it beforehand)
    const C = CARD_CHANCE[id]; if (!C) return 0; const gone = cardPlayBurns(id, way), fed = C.feed || C.burnHand ? 1 : 0;
    return el === "rock" ? (gone || way === "refill" ? 0 : 1) + (fed && C.toPile ? 1 : 0) : el === "fire" ? (gone ? 1 : 0) + (fed && !C.toPile ? 1 : 0) + (C.wreck || C.pedal ? 1 : 0) : 0;
}
function comboRoundStart() { _cb.combo = null; _cb.stood = new Map(); _cb.stoodHit = new Set(); for (const u of _cbSquad().concat(_cb.foes || [])) { const s = u && u.element === "ground" ? _cb.slots.get(u) : null; if (s) _cb.stood.set(u, s.x + "," + s.y); } }   // (a round begins: where each GROUND one stands)
function comboHurt(t, src) { if (!_cb.stoodHit || !t || t.element !== "ground" || _cb.phase !== "on") return; const s = typeof hitSource === "function" ? hitSource(src) : src; if (s && s !== t && _coMine(t) !== (_coMine(s) || s === player)) _cb.stoodHit.add(t); }   // (js/helpers.js applyDamage: an enemy's hit that did damage)
function comboRoundEnd() { comboSpend(); if (!comboOn() || !_cb.stood) return; for (const [u, at] of _cb.stood) { const s = _cb.slots.get(u); if (s && s.x + "," + s.y === at && _cb.stoodHit && _cb.stoodHit.has(u)) comboJob(u, "stay", 1, true); } }   // (js/cardbattle.js _cbSpeedEnd, before the energy settles)

// ── A ROBOT PLANS FOR IT (the owner, 2027-01-01: "Make the robots plan around their combos"; docs/INSTINCT-BATTLES.md §9.53) ── until then a robot earned only by accident. Read by its planner (js/circuitcards.js),
// each robot still in its own style: this only leans a choice the style leaves open, and a robot knows no more than you could see. WHICH AND WHEN THE AGENT'S, PROVISIONAL:
//   A COMBO READY   a form of ELECTRIC, ICE or METAL goes for the one of yours already carrying its status, when it can strike that one now (each such one of yours by one form: the status is used up)
//   A COMBO SET UP  none ready: a form that acts for sure before a teammate that can finish puts the status on first (RIPTIDE or PIERCE on the one it hits, SPLASH on the one beside), and that teammate
//                   goes for it; a status that lasts two turns is put on for the next round when nobody can finish it in this one
//   A JOB           FIRE: its card OVERLOADED, or CHEAP, so it burns. TOXIC: a dumping card on its attack; BAD BATCH by its Technician. WATER: SPRING TIDE and WASH AWAY sooner, by its Technician.
//                   BLOOM: a teammate healed sooner. CORE: a form that can strike nobody blocks. GROUND: a form that could only walk, and that yours can come at, stands its ground, never two rounds running.
//                   FLUX: pulls and swaps sooner in SETUP, and SHOVES. ROCK: DUMP TRUCK with nobody to push; two cards on one form, neither burned
const COMBO_PLAN = { on: true, deck: 6, heal: 0.12, swap: 0.75, pull: 0.5, truck: 3 };   // (deck: cards left in its deck under which FIRE burns no more for the job's sake; heal: what a teammate lacks; swap: the health under which a form swaps out; pull: how good a pull must be, else 1; truck: times DUMP TRUCK's cards its deck must hold)
function comboPlanOn() { return COMBO_PLAN.on && !!_cb.rob && comboOn(); }
function comboOwed(a, el) { return comboPlanOn() && !!a && a.element === el && !!COMBO_JOBS[el] && _coFoe(a) && !_coRec(a).paid; }   // (its job, not done yet this round)
function comboSets(C) { return C && C.attack ? (C.status === "soak" || C.splash ? "soaked" : C.status === "slow" ? "slowed" : null) : null; }   // (the status a card on an attack leaves that a combo finishes)
function comboAim(R, N, forms, yours) {   // (js/circuitcards.js _ccRoundPlan, its preys chosen, before its blocks)
    N.finish = new Map(); N.combo = null; if (!comboPlanOn()) return;
    const can = (a, t) => _cbCanHit(a, t, "basic"), out = a => N.block.has(a) || N.retreat.has(a) || a.stunned > 0 || !!a.frozen || a.asleep > 0, ok = (a, t) => _ccOk(a, yours).indexOf(t) >= 0, own = a => a.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 0;   // (own: a Mage pays for its basic hit)
    const F = N.order.filter(a => COMBO_PAIRS[a.element] && !out(a)), taken = new Set();
    for (const a of F) { if (N.setter === a || !_ccCan(a, own(a), null)) continue; const L = yours.filter(t => !taken.has(t) && ok(a, t) && comboReady(a, t) && can(a, t)); if (!L.length) continue; const q = N.prey.get(a), t = L.indexOf(q) >= 0 ? q : _ccBest(a, L, forms, u => u.health); taken.add(t); N.finish.set(a, t); N.prey.set(a, t); if (N.hold.delete(a)) N.why.delete(a); }   // (CHANNELER's Mage, holding its saved energy: the hit it pays for pays it back)
    if (N.saving) return; const hand = R.tc.hand.filter((id, i, H) => comboSets(CARD_CHANCE[id]) && H.indexOf(id) === i); let best = null;
    for (const a of N.order) { if (out(a) || N.finish.has(a) || N.setter === a) continue;
        for (const id of hand) { const C = CARD_CHANCE[id], st = comboSets(C); if (!_ccCan(a, _ccCost(a, id), _ccOwn(id), own(a))) continue;
            for (const b of F) { if (b === a || COMBO_PAIRS[b.element][0] !== st) continue; const now = !N.finish.has(b) && N.setter !== b && N.before(a, b); if (!now && !(C.turns >= 2)) continue;   // (now: strictly faster, no setup counted on across a tie; else a status that lasts is there for the next round)
                for (const p of yours) { if (!ok(a, p) || !can(a, p)) continue; const hp = _ccHitP(a, p, forms); if (hp < CIRCUIT_PLAN.modP) continue;
                    for (const t of C.splash ? yours.filter(u => u !== p && _cbHexDist(u, p) <= 1) : [p]) { if (!ok(b, t) || comboReady(b, t)) continue; const fin = now && can(b, t) && _ccCan(a, _ccCost(a, id), _ccOwn(id), own(a) + own(b)) && !(C.push && _cbHexDist(b, t) + C.push > _cbReach(b, t, "basic") + 0.05); if (!fin && !(C.turns >= 2)) continue;   // (pushed, it must still be in the finisher's reach)
                        const s = (fin ? 0.5 : 0) + hp * _ccHitP(b, t, forms) - _ccCost(a, id) * 0.15 + (N.prey.get(a) === p ? 0.3 : 0) + (N.prey.get(b) === t ? 0.3 : 0) + 0.2 * (1 - t.health / t.maxHealth); if (!best || s > best.s) best = { s, by: a, id, st, hit: p, on: t, fin: b, now: fin }; } } } } }
    if (!best) return; N.combo = best; N.prey.set(best.by, best.hit); if (best.now) { N.finish.set(best.fin, best.on); N.prey.set(best.fin, best.on); }
}
function comboHolds(N, a) { const B = N && N.combo; return B && B.now && B.fin !== a && B.fin.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined" && _ccRob().plays && !_ccRob().plays.has(B.fin) ? MAGE_BASIC_COST : 0; }   // (energy kept for its finisher's hit, a Mage's, till that one plans)
function comboKeeps(N, a, id, hand) { const B = N && N.combo; return !!B && !B.done && B.id === id && B.by !== a && hand.filter(x => x === id).length < 2; }   // (its setter's card: no other form takes the only one)
function comboBurnWay(a, id, way, N, afford, play) {   // FIRE: the way that burns the card, once a round for each form that owes it; ROCK: not burned, when it goes beside another card on this form
    if (way === "over" && play && comboOwed(a, "rock") && (play.mods.some(m => !m.burnt) || _cb.rob.tc.hand.filter(x => x !== id && CARD_CHANCE[x] && CARD_CHANCE[x].attack && _ccCan(a, _ccCost(a, id) + _ccCost(a, x), _ccOwn(x))).length)) return "";
    const W = typeof cardWays === "function" ? cardWays(id) : null; if (!W || way === null || way === "here" || cardPlayBurns(id, way) || !comboOwed(a, "fire") || (N.fed && N.fed.has(a)) || _cbPileLeft(_cb.rob) < COMBO_PLAN.deck) return way;
    return W.over && afford(id) >= 0 ? "over" : W.cheap && afford(id, "cheap") >= 0 ? "cheap" : way;
}
function comboDumps(a, id, play, hand) {   // TOXIC: this dumping card, on an attack that has one already, or with a second in the hand, does the job
    const C = CARD_CHANCE[id]; if (!C || !(C.dump > 0) || !C.attack || !comboOwed(a, "toxic")) return false; const had = play.mods.reduce((n, m) => n + (m.C.dump | 0), 0); if (had >= COMBO_JOBS.toxic.n) return false; if (had + C.dump >= COMBO_JOBS.toxic.n) return true;
    const i = hand.indexOf(id), more = hand.filter((x, k) => k !== i && CARD_CHANCE[x] && CARD_CHANCE[x].attack && CARD_CHANCE[x].dump > 0); return more.length > 0 && _ccCan(a, _ccCost(a, id) + Math.min(...more.map(x => _ccCost(a, x))), _ccOwn(id));
}
function comboShoves(N, a, t) { return comboOwed(a, "flux") && !!N.order && N.order.every(b => b === a || N.prey.get(b) !== t || N.before(b, a)); }   // FLUX: a push costs its side nothing once everybody else who goes for that one has struck
function comboStands(a, yours) {   // GROUND: it could only walk this round, and one of yours can come at it: it stays where it is for the hit, never two rounds running
    if (!comboOwed(a, "ground") || a._coStood === _coKey() - 1 || a.health < a.maxHealth * CIRCUIT_PLAN.hurt || !yours.some(t => _cbCanHit(t, a, "basic"))) return false; a._coStood = _coKey(); return true;
}
function comboGuard(N, forms, yours) {   // CORE: with no block planned, a form that can strike nobody and that a blow a block can stop can reach
    if (N.block.size || forms.length < 2) return null; const at = a => yours.filter(t => _ccThreat(a, [t]) && !/^(elemental|earthquake)$/.test(dmgFormType(t, "main") || "")).length;
    return forms.filter(a => comboOwed(a, "core") && !cardBattleBlockTired(a) && _cbFoeBlockP(a) > 0 && !yours.some(t => _cbCanHit(a, t, "basic")) && at(a) > 0).sort((p, q) => at(q) - at(p))[0] || null;
}

// ── SEEN WHILE YOU PLAN ("Glow on both") ── the enemies that carry a status one of yours can finish, and who can
let _coHot = { at: -1, foes: new Map(), mine: new Set() };
function comboHot() {   // { foes: enemy → status, mine: yours that can finish one }: once a frame
    const at = typeof _cbF === "function" ? _cbF() : 0; if (_coHot.at === at) return _coHot; const H = _coHot = { at, foes: new Map(), mine: new Set() };
    if (!comboOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you") return H; const live = _cb.foes.filter(_cbFoeOk); if (!live.length) return H;
    for (const u of _cbSquad()) if (u && _cbAlive(u) && COMBO_PAIRS[u.element]) for (const t of live) { const P = comboReady(u, t); if (P) { H.foes.set(t, P[0]); H.mine.add(u); } } return H;
}
function comboBeat() { const t = typeof performance !== "undefined" && performance.now ? performance.now() : 0; return 0.5 + 0.5 * Math.sin(t / COMBO.pulse * Math.PI * 2); }
function comboTell(u) {   // its own card's tile: { name, who, rule, short, done } or null
    if (!comboOn() || !_coIn(u)) return null; const P = COMBO_PAIRS[u.element], J = COMBO_JOBS[u.element], mine = _coMine(u), lab = typeof energyLabel === "function" ? energyLabel(u.element) : String(u.element).toUpperCase();
    if (u.element === "ice" && freezeOn()) return { name: "FREEZE", who: "ICE'S ABILITY", rule: (mine ? "Once a turn, drag a card of your hand into the ice: it waits there and costs <<1 less>>. An <<ice energy>> in your bank holds it." : "Once a turn, freezes a card of its side's hand. An <<ice energy>> in its bank holds it.") + " Also +25% on a <<SOAKED>> enemy.".replace("enemy", mine ? "enemy" : "follower"), short: "FREEZE A CARD", done: freezeUsed(u) };   // (FREEZE, js/freeze.js: in place of CHILLS's energy)
    if (P) { const S = STATUS_COMBOS[P[1]], n = P[1].toUpperCase(); return S ? { name: n, who: lab + "'S COMBO", rule: "Hit " + (mine ? "an enemy" : "one of yours") + " a <<teammate>> made <<" + P[0].toUpperCase() + ">>: +25% damage and +1 " + lab.toLowerCase() + " energy. The status is used up.", short: P[0].toUpperCase() + " \u2192 +1 ENERGY", done: false } : null; }
    return J ? { name: J.name, who: lab + "'S JOB", rule: (mine ? J.rule : J.foe) + " +1 " + lab.toLowerCase() + " energy, once a round.", short: "+1 ENERGY", done: !!(u._cbJob && u._cbJob.k === _coKey() && u._cbJob.paid) } : null;
}
function comboSig(u) { const D = comboTell(u); return D ? D.name + (D.done ? 1 : 0) : ""; }
function comboRowHTML(u) {
    const D = comboTell(u); if (!D) return ""; const col = typeof energyColor === "function" ? energyColor(u.element) : COMBO.col, id = (typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[u.element]) || u.element;
    return '<div class="fx-r co-r' + (D.done ? " done" : "") + '" style="--c:' + col + '"><i class="fx-p">' + (typeof iconSVG === "function" ? iconSVG(id, col, 30) : "") + '</i><div class="fx-w"><b>' + D.name + "</b><small>" + D.who + (D.done ? " \u00b7 DONE THIS ROUND" : "") + "</small></div><p>" + D.rule.replace(/<</g, "<b>").replace(/>>/g, "</b>") + '</p><div class="fx-js"><span class="un-tok">' + D.short + "</span></div></div>";
}
