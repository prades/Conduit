// ── FORGE AND THE PLATES: METAL'S CARDS (docs/CARD-REDESIGN.md §6.11; the owner, 2026-12-28, interviewed over nine cards, then "METAL CARDS: build them now") ──
// FORGE is METAL's trick with the deck: a TACTIC card is hammered onto a creature as a PLATE. The owner's: tactic cards only; each PLATE 8% less damage taken, 5 at most (40%); they stay all battle; when the
// creature is knocked out they go to its side's discard pile; a BLOCK and the PLATES both count ("both count, then test it"). Both sides play them by the same rules (js/circuitcards.js).
//   HAMMERED IN     `forge`: that many tactic cards of the hand, picked (FORGE chips, as FEED THE FIRE's BURN), onto its follower
//   LAYERED STEEL   `layered`: on its block, each hit that a block can stop FORGES the next tactic card of its side's deck onto it, that many at most; the hand is not touched
//   BATTERING RAM   `ram` more for each PLATE on it, to `ramMax`; the PLATES are kept
//   SHRAPNEL        `shrap`: all its PLATES off; every enemy within that many hexes takes `shrapEach` of a basic hit a PLATE and BLEEDS; each one hit BURNS 1 card of its side's deck
//   PRECISION CUT   a plain MODIFY card with a status, BLEEDING
//   BLOOD THINNER   `thin`: every BLEEDING enemy bleeds that many turns longer
//   IRON SUPPLEMENT `swallow`: that many of its PLATES gone; it heals `iron` of its health
//   HAND-ME-DOWN    `teamPlates`: let go on one follower, then on another (as PACE TRADE): the first one's PLATES go to the second
//   ASSEMBLY LINE   RESONANCE, both sides: each PLATE `resPlate` instead of 8%
// THE AGENT'S, PROVISIONAL: a PLATE cuts every hit and every tick of a status alike; the hit that FORGES a PLATE is not yet softened by it; with 4 PLATES on it, or one other tactic card in the hand, HAMMERED IN takes
// one; the PLATES SHRAPNEL throws and the one IRON SUPPLEMENT swallows (the oldest) go to the discard pile; HAND-ME-DOWN moves what there is room for, the rest stays; HAMMERED IN is final, as every ACTION card
// that did its work as it was played; the words and the pictures.
const FORGE = { cut: 0.08, most: 5, col: "#9fb8e0" };
const CARD_HIT_SHRAP = Object.freeze({ type: "piercing", player: true });   // (SHRAPNEL's blow, made as LANDSLIDE's; Piercing the agent's)
// ── WHAT IS ON WHOM ── (kept with its side's cards, so gone with the battle)
function _fgMap(f) { const H = typeof _cbHolderOf === "function" ? _cbHolderOf(f) : null; return f && habitsOn(H) ? H.en.plates || (H.en.plates = new Map()) : null; }
function forgePlates(f) { const M = _fgMap(f), L = M ? M.get(f) : null; return L ? L.slice() : []; }   // (the tactic cards on it, the oldest first)
function forgeN(f) { const M = _fgMap(f), L = M ? M.get(f) : null; return L ? L.length : 0; }
function forgeRoom(f) { return _fgMap(f) ? Math.max(0, FORGE.most - forgeN(f)) : 0; }
function forgeEach() { return typeof _cbResKey === "function" && _cbResKey() === "assembly_line" && _cb.res.C.resPlate > 0 ? _cb.res.C.resPlate : FORGE.cut; }   // (what one PLATE takes off, now)
function forgeCut(f) { return Math.min(0.9, forgeN(f) * forgeEach()); }
function forgeMult(t) { return typeof _cb !== "undefined" && _cb.phase === "on" ? 1 - forgeCut(t) : 1; }   // (js/helpers.js applyDamage: what is left of a hit on it)
function _fgSay(f, w) { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: w, color: FORGE.col, size: 13, life: 60, vy: -0.04 }); }
function forgeSay(f) { const n = forgeN(f); return n + (n === 1 ? " PLATE" : " PLATES") + ", " + Math.round(forgeCut(f) * 100) + "% LESS DAMAGE"; }
function forgeAdd(f, id) { const M = _fgMap(f); if (!M || forgeRoom(f) < 1 || typeof tacticIs !== "function" || !tacticIs(id)) return false; const L = M.get(f) || []; L.push(id); M.set(f, L); return true; }   // (a tactic card, already out of where it was)
function forgeOff(f, n) {   // n of its PLATES, the oldest first (all of them, no n), to its side's discard pile; which
    const M = _fgMap(f), L = M ? M.get(f) || [] : [], out = L.splice(0, n === undefined ? L.length : n); if (M && !L.length) M.delete(f); for (const id of out) _cbHolderOf(f).tc.used.push(id); return out;
}
function _fgNames(L) { return L.map(id => _cbDullName("tactic", id)).join(", "); }
function forgeSweep() {   // whoever is down leaves its PLATES in its side's discard pile (js/cardbattle.js, each frame of a battle, with SOAK UP)
    for (const H of [_cb, _cb.rob]) { const M = H && H.en && H.en.plates; if (!M || !M.size) continue;
        for (const [f, L] of [...M]) { if (f && !f.dead && f.health > 0) continue; M.delete(f); for (const id of L) H.tc.used.push(id);
            if (f && L.length) _cbLogAdd(_cbLogName(f) + " \u00b7 ITS PLATES TO " + (H === _cb ? "YOUR" : "ITS SIDE'S") + " DISCARD PILE \u00b7 " + _fgNames(L), H === _cb ? "you" : "foe"); } }
}
// ── LAYERED STEEL ── (js/cardburn.js cardGuardStruck: an enemy's hit on its block that a block can stop)
function forgeNext(H) { if (!H || !H.tc || !H.en || H.en.gives) return null; const P = _cbPileSync(H), i = P.lastIndexOf("t"); if (i < 0) return null; P.splice(i, 1); return H.tc.pool.pop(); }   // (the next tactic card of a deck, out of it)
function forgeLayer(t) {
    if (!(t._cbLayered > 0) || forgeRoom(t) < 1) return false; const H = _cbHolderOf(t), id = forgeNext(H); if (!id) return false; forgeAdd(t, id); t._cbLayered--;
    _fgSay(t, "LAYERED STEEL"); _cbLogAdd(_cbLogName(t) + " \u00b7 LAYERED STEEL \u00b7 " + _fgNames([id]) + " FORGED OFF " + (H === _cb ? "YOUR" : "ITS") + " DECK \u00b7 " + forgeSay(t), H === _cb ? "you" : "foe"); _cbRefresh(); return true;
}
// ── BATTERING RAM ──
function forgeRamMult(C, source) { return C.ram > 0 ? 1 + Math.min(C.ramMax, C.ram * forgeN(_cbFrom(source))) : 1; }
// ── THE ACTION CARDS: why not now ("" when it can), and what each does; yours (js/cardbattle.js _cbTcSelf) and a robot's (js/circuitcards.js) ──
function forgeBleeders(L) { return L.filter(e => e && !e.dead && e.health > 0 && e.bleeding > 0); }
function forgeWhy(C, f, foes) {
    if (C.forge) return forgeRoom(f) < 1 ? FORGE.most + " PLATES IS THE MOST" : forgeHand("hammered_in").length ? "" : "NO OTHER TACTIC CARD TO FORGE";
    if (C.shrap) return !forgeN(f) ? "NO PLATES ON IT" : foes.some(e => _cbHexDist(f, e) <= C.shrap) ? "" : "NO ENEMY WITHIN " + C.shrap + " HEXES";
    if (C.thin) return forgeBleeders(foes).length ? "" : "NO ENEMY IS BLEEDING";
    if (C.swallow) return !forgeN(f) ? "NO PLATES ON IT" : f.health >= f.maxHealth ? "IT IS NOT HURT" : "";
    return "";
}
function forgeAct(C, f, foes) {   // what it did, in words; "" when it is none of these
    const n = (k, a, b) => k + " " + (k === 1 ? a : b);
    if (C.shrap) {
        const k = forgeOff(f).length, L = foes.filter(e => e && !e.dead && e.health > 0 && _cbHexDist(f, e) <= C.shrap);
        for (const e of L) { applyDamage(e, Math.max(1, (f.power || 1) * C.tide * C.shrapEach * k), f, null, false, false, CARD_HIT_SHRAP); _cbTcStatus(e, "bleed", C.turns, f); }
        const b = cardFoeBurn(f, C.shrapBurn * L.length, C.name); return n(k, "PLATE", "PLATES") + " THROWN \u00b7 " + n(L.length, "ENEMY", "ENEMIES") + " HIT" + (b ? " \u00b7 " + n(b, "CARD", "CARDS") + " BURNED" : "");
    }
    if (C.thin) { const L = forgeBleeders(foes); for (const e of L) e.bleeding += _cbTurnFrames(C.thin); if (L.length && typeof instinctResult === "function") instinctResult(_cbHolderOf(f), "status");   /* (ARCHETYPES: a status made longer is STATUS's) */ return n(L.length, "ENEMY BLEEDS", "ENEMIES BLEED") + " " + C.thin + " TURNS LONGER"; }
    if (C.swallow) { const L = forgeOff(f, C.swallow); healUnit(f, f.maxHealth * C.iron, f); return _fgNames(L) + " SWALLOWED \u00b7 HEALED " + Math.round(C.iron * 100) + "%"; }
    return "";
}
// ── HAMMERED IN: the cards to forge, picked ── (let go on its follower it waits, every other tactic card of the hand shows FORGE; a tap picks one, another tap puts it back; the last one plays the card.
// Its own chip, or letting it go there again, puts it away; so does END TURN: as FEED THE FIRE)
function forgeHand(id) { return cardFreeHand(_cb, id); }
function forgeArm(f, id, say) {
    const P = _cb.ashPick; if (P && P.id === id && P.f === f && P.round === _cb.round) { _cb.ashPick = null; return say(CARD_CHANCE[id].name + " PUT AWAY"); }
    const need = Math.min(CARD_CHANCE[id].forge, forgeRoom(f), forgeHand(id).length); _cb.ashPick = { f, round: _cb.round, id, foe: null, on: undefined, forge: need, got: [] };
    say("TAP FORGE ON " + (need === 1 ? "A TACTIC CARD" : need + " TACTIC CARDS")); return true;
}
function forgePicking() { const P = _cb.ashPick; return P && P.forge && P.round === _cb.round && _cwPlanning() ? P : null; }
function forgePick(kind, id, back) {   // a FORGE chip tapped (`back`: one already picked, put back)
    const P = forgePicking(); if (!P) { _cb.ashPick = null; return false; } const say = w => { _cb.say = { text: "HAMMERED IN \u00b7 " + w, until: _cbF() + 150 }; _cbRefresh(); };
    if (id === P.id) { _cb.ashPick = null; _cbRefresh(); return true; }
    if (kind === "energy") { say("TACTIC CARDS ONLY"); return false; }
    const G = P.got, has = forgeHand(P.id).filter(x => x === id).length, mine = G.filter(x => x === id).length; if (!has) return false;
    if (back || mine >= has) { const i = G.lastIndexOf(id); if (i >= 0) G.splice(i, 1); } else G.push(id);
    if (G.length < P.forge) { say("TAP FORGE ON " + (P.forge - G.length === 1 ? "1 MORE CARD" : P.forge - G.length + " CARDS")); return true; }
    const T = _cb.tc, was = T.hand.slice(); for (const x of G) T.hand.splice(T.hand.indexOf(x), 1);   // (out of the hand first, so nothing else counts them)
    _cb.ashPick = null; _cb.forging = G.slice(); let done = false; try { done = _cbTcPlace(P.f, P.id, null, P.on); } finally { _cb.forging = null; }
    if (!done) { T.hand = was; G.pop(); _cb.ashPick = P; _cbRefresh(); }
    return done;
}
function forgeIn(f, L) { const on = L.filter(id => forgeAdd(f, id)); _fgSay(f, "FORGED"); return forgeSay(f) + " \u00b7 " + _fgNames(on) + " HAMMERED ON"; }   // (the cards of a hand, already out of it, onto f; the words)
// ── HAND-ME-DOWN ── (the cube's, js/cardbattle.js cardBattleTeam)
function forgeGivers() { return _cbSquad().filter(g => g && _cbAlive(g) && forgeN(g) > 0); }
function forgeHandWhy() { const G = forgeGivers(); return !G.length ? "NO FOLLOWER HAS PLATES" : G.some(g => _cbSquad().some(u => u && u !== g && _cbAlive(u) && forgeRoom(u) > 0)) ? "" : "NO OTHER FOLLOWER HAS ROOM FOR THEM"; }
function forgeMove(a, b) { const M = _fgMap(a), L = M ? M.get(a) || [] : [], k = Math.min(L.length, forgeRoom(b)); for (const id of L.splice(0, k)) forgeAdd(b, id); if (M && !L.length) M.delete(a); if (k) { _fgSay(a, "PLATES OFF"); _fgSay(b, "PLATES ON"); } return k; }   // (how many went)
// ── ON THE SCREEN ── (js/effectmarks.js: a mark on its plate and label, a tile on its own card)
function forgeTell(f) { const n = forgeN(f); return n ? { name: n + (n === 1 ? " PLATE" : " PLATES"), mark: "less=" + Math.round(forgeCut(f) * 100) + "% LESS", words: "It takes " + Math.round(forgeCut(f) * 100) + "% less damage, all battle. Forged on it: " + _fgNames(forgePlates(f)) + "." } : null; }
