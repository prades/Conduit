// ── DOUBLE EIGHT'S BUDGET CARDS (docs/CARD-MAKERS.md 2b; the owner, 2026-12-26: "Cheap brand, newer Chinese", "all the cards in it are kind of mid"; "Push, make more budget options", all eight of
// the agent's drafts) ── The cards themselves are js/cardbattle.js CARD_CHANCE's (`starter`: JAB, HUNKER, STEADY; `budget`: POKE, SHOVE, LUCKY SWING, BULK BUY, SNACK, HUDDLE, SPARE CHANGE,
// RAIN CHECK), each free for any class. Here: what the four that need rules of their own do, for either side (yours, a Circuit robot's: js/cardburn.js _cbHolderOf).
//   BULK BUY     +5% damage for each DOUBLE EIGHT card its side has played this battle (itself among them), up to +25%: counted as cards are played and taken back (js/cardburn.js cardRoundAdd, cardRoundBack)
//   LUCKY SWING  a coin flip as its attack is made, once an attack: +30% damage, or 10% less
//   HUDDLE       a TEAM card: until your next round the next hit on each follower does 25% less (js/helpers.js applyDamage)
function cardIsD8(id) { const d = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null; return !!d && (!!d.budget || !!d.starter); }   // one of DOUBLE EIGHT's (as js/cardmakers.js says too: a rule must not read a maker)
function cardD8Add(H, id, n) { if (H && H.tc && cardIsD8(id)) H.tc.d8 = Math.max(0, (H.tc.d8 | 0) + (n | 0)); }
function cardD8N(H) { return H && H.tc ? H.tc.d8 | 0 : 0; }   // how many of them a side has played this battle
function cardBulkMult(m, source) { return 1 + Math.min(m.bulkMax, m.bulk * cardD8N(_cbHolderOf(_cbFrom(source)))); }
function cardLuckMult(m, source) {
    const T = _cb.turn; if (!T || !source || (T.who === "you" && !_cb.playing)) return 1;   // (while you plan: no flip yet)
    if (!source._cbLuck || source._cbLuck.T !== T) {
        const win = _cbRnd() < 0.5, mine = _cbHolderOf(_cbFrom(source)) === _cb; source._cbLuck = { T, k: win ? m.luck[0] : m.luck[1] };
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: win ? "LUCKY!" : "UNLUCKY", color: win ? "#ffe11f" : "#b0b6c4", size: 14, life: 70, vy: -0.04 });
        _cbLogAdd(_cbLogName(source) + " \u00b7 LUCKY SWING \u00b7 " + (win ? "LUCKY: +" + Math.round((m.luck[0] - 1) * 100) + "% DAMAGE" : "UNLUCKY: " + Math.round((1 - m.luck[1]) * 100) + "% LESS"), mine ? "you" : "foe");
    }
    return source._cbLuck.k;
}
// SPARE CHANGE's energy (the card is its follower's whole turn, so its 1 NEUTRAL energy is for the next): it stays on the follower through the end of the next round, then lapses as any energy not of its
// element does (2026-12-27: until then it lapsed as the round it was played in ended, before it could pay for anything). Either side's: js/cardbattle.js _cbEnLapse, js/circuitcards.js circuitCardsRoundEnd
function cardSpareOn(f, n) { if (f && n > 0) f._cbSpare = { r: _cb.round, n: (f._cbSpare && f._cbSpare.r === _cb.round ? f._cbSpare.n : 0) + n }; }
function cardSpareSplit(f, L, stick) {   // the energy on f as its round ends: [what stays, what lapses]. stick (ENERGY ON A CREATURE, js/cardbattle.js, 2026-12-28): nothing lapses
    if (stick) return [L.slice(), []];   // (SPARE CHANGE's energy too: at its next turn's end it goes to the bank or is stuck, as any energy on a creature: the agent's reading of "all energy on a creature")
    if (typeof habitHolds === "function" && habitHolds(f)) return [L.slice(), []];   // (A MOLLUSK keeps every element: js/habits.js)
    let n = f._cbSpare && f._cbSpare.r === _cb.round ? f._cbSpare.n : 0; const keep = [], gone = []; for (const el of L) (energyIs(el, f.element) || (el === ENERGY_NONE && n-- > 0) ? keep : gone).push(el); return [keep, gone];
}
// HUDDLE on a blow (js/helpers.js applyDamage): a hit on one of yours that is huddled, from anything not of your side: what it is multiplied by; the huddle is spent
function cardBattleTeamSoft(target, source, amount) {
    if (!target || !(target._cbTeamSoft > 0) || !(amount > 0) || !source || source === target || (_cbMine(source) && !(_cb.rob && _cb.foes.indexOf(target) >= 0))) return 1;
    const k = target._cbTeamSoft; target._cbTeamSoft = 0; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "HUDDLE", color: CARD_BATTLE_TEAM.col, size: 13, life: 50, vy: -0.04 });
    _cbRefresh(); return k;
}
