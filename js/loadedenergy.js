// ── ENERGY AT A PRICE (docs/CARD-REDESIGN.md §6.17; the owner, 2026-12-29: "Make cards that provide energy but take your next turn, or cut your attack/hp stacker too"; of strong energy: "It's a good dynamic
// to be strong it's fun", "Harvesting energy is fun") ── Four QUICK cards of MOREWATT!'s, free to play, for any follower: it is LOADED with energy of its own element at once, and that energy is harvested into your
// bank for the others like any other on it (js/cardbattle.js cardBattleEnergyBank). What each takes for it, for either side. THE NAMES AND EVERY NUMBER ARE THE AGENT'S, PROVISIONAL (the cards' own rows, CARD_CHANCE):
//   load   how much energy      nap     it gets no order next round (OVERCHARGE's rest, js/cardbattle.js _cbResting, by its own name)
//   dim    its attacks do that much less, this round and the next      bleedHp   that share of its health, gone at once; never its last
//   tab    RUNNING TAB, a STACKER: +1 energy for each one its side has played this battle, up to tabMax; bleedHp is then for each energy
// The energy is given the moment the card is played, so, as with SPARE CHANGE, it is not taken back.
const LOADED_ENERGY = { col: "#5ff6ff" };
function cardTabN(H) { return H && H.tc ? H.tc.tabs | 0 : 0; }   // how many RUNNING TABs a side has played this battle
function cardLoadN(C, H) { return C.tab ? Math.min(C.tabMax, C.load + C.tab * cardTabN(H)) : C.load; }   // the energy it would give now
function cardLoadHp(C, H) { return (C.bleedHp || 0) * (C.tab ? cardLoadN(C, H) : 1); }   // the share of its health it would take now
function cardLoadWhy(C, f, H) { const k = cardLoadHp(C, H); return k > 0 && !(f.health - f.maxHealth * k >= 1) ? "NOT ENOUGH HEALTH: IT TAKES " + Math.round(k * 100) + "%" : ""; }
function cardLoadPlay(f, C) {   // played on f: what the banner says after the card's name
    const H = typeof _cbHolderOf === "function" ? _cbHolderOf(f) : _cb, mine = H === _cb, el = typeof energyCardOk === "function" && energyCardOk(f.element) ? f.element : ENERGY_NONE, n = cardLoadN(C, H), hp = cardLoadHp(C, H), out = []; let k = 0;
    if (mine) { for (let i = 0; i < n; i++) if (_cbEnMake(f, el)) k++; } else k = circuitEnergyGive(f, el, n);
    if (C.tab && H && H.tc) H.tc.tabs = cardTabN(H) + 1;
    const word = (t, c, dy) => { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: t, color: c, size: 13, life: 60, vy: -0.04 - (dy || 0) }); };
    out.push("+" + k + " " + (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY"); word("+" + k + " ENERGY", LOADED_ENERGY.col);
    if (hp > 0) { f.health = Math.max(1, f.health - f.maxHealth * hp); out.push("\u2212" + Math.round(hp * 100) + "% HEALTH"); word("\u2212" + Math.round(hp * 100) + "% HEALTH", "#ff5a6a", 0.03); }
    if (C.nap) { f._cbRest = _cb.round + C.nap; f._cbRestBy = "snooze_button"; out.push("NO ORDER NEXT ROUND"); }
    if (C.dim) { f._cbDim = { k: C.dim, r: _cb.round + 1 }; out.push("ITS ATTACKS \u2212" + Math.round(C.dim * 100) + "% TILL THE END OF NEXT ROUND"); }
    return out.join(" \u00b7 ");
}
function cardDimMult(s) { const d = s && s._cbDim; return d && _cb.phase === "on" && _cb.round <= d.r ? 1 - d.k : 1; }   // (BROWNOUT, js/cardbattle.js cardBattleSet3Mult)
function cardRestWord(f) { return f && f._cbRestBy === "snooze_button" ? "SNOOZING" : "OVERCHARGED"; }   // (whose rest it is: SNOOZE BUTTON's or OVERCHARGE's)
