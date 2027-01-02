// ── THE BANNED CAVE'S THREE CARDS (docs/SECRET-ROOMS.md §4; the owner, 2027-01-02, by question box, of their drafts: "COMMERCIAL BREAK, SKIP TO THE END, PLOT ARMOR", "Just like that") ──
// What the crystal in the cave behind GRAFT's garden gives: one of the three, the other two gone for the save (js/bannedcave.js). TEAM cards (docs/TEAM-CARDS.md), paid by any energy in the hand, OFFBRAND's, BANNED as
// the Casino's four are (The Underground alone), and had nowhere else: never on ACE's shelf, in a pack or from a can (`vault`, tacticVault). Their rows are in js/cardbattle.js CARD_CHANCE; their rules are here:
//   teamAds   COMMERCIAL BREAK: this round every enemy's turn is nothing: no attack, no walk, no block, no card, and the shield a TEAM card of its put up is down. What it had planned is spent. What was on the field stays
//   teamSkip  SKIP TO THE END: this round one follower's Ultimate costs nothing, so it is ready
//   teamPlot  PLOT ARMOR: for so many rounds, this one the first, nothing takes one follower's last health: no blow, no status, no boulder, no DEAD MAN'S SWITCH
// Robots play no banned card (docs/FACILITY-CIRCUIT.md §4, stage RI). THE AGENT'S, PROVISIONAL: the readings above where the cards' words leave room; that SKIP TO THE END is refused on one whose Ultimate is ordered, or that loses its turn.
function tacticVault(id) { const d = typeof tacticDef === "function" ? tacticDef(id) : null; return !!d && !!d.vault; }
const _vcOn = () => typeof _cb !== "undefined" && _cb.phase === "on";
function vaultAdsOn() { return _vcOn() && _cb.ads > 0 && _cb.ads === _cb.round; }                                   // the enemy does nothing this round
function vaultSkipOn(f) { return _vcOn() && !!f && !!_cb.skipTo && _cb.skipTo.f === f && _cb.skipTo.r === _cb.round; }   // its Ultimate is free this round
function vaultPlotLeft(f) { return _vcOn() && !!f && f._cbPlotFight === (_cb.fights || 0) && f._cbPlot >= _cb.round ? f._cbPlot - _cb.round + 1 : 0; }   // rounds of it left, this one in them
// js/helpers.js applyDamage: the most a blow may take from it
function vaultPlotCap(t, dmg) { if (!(dmg > 0) || !vaultPlotLeft(t) || dmg < t.health) return dmg; if (typeof floatingTexts !== "undefined" && t._cbPlotSaid !== _cb.round) { t._cbPlotSaid = _cb.round; floatingTexts.push({ world: true, x: t.x, y: t.y, text: "PLOT ARMOR", color: "#ff6b7d", size: 14, life: 70, vy: -0.04 }); _cbLogAdd(_cbLogName(t) + " \u00b7 PLOT ARMOR \u00b7 1 HEALTH LEFT", "you"); } return Math.max(0, t.health - 1); }
function vaultBegin() { _cb.ads = 0; _cb.skipTo = null; }   // (a battle begins; PLOT ARMOR's is by battle: _cbPlotFight)
// js/cardbattle.js _cbTeamWhy: why it cannot be played (on that one), "" when it can
function vaultWhy(C, on) {
    if (C.teamAds) return vaultAdsOn() ? "IT IS ON ALREADY" : "";
    if (!C.teamOne || on === undefined) return ""; if (!on || _cbSquad().indexOf(on) < 0 || !_cbAlive(on)) return "LET IT GO ON ONE OF YOURS";
    if (C.teamPlot) return vaultPlotLeft(on) >= C.teamPlot ? "IT HAS IT ALREADY" : "";
    if (!on.evolved || typeof followerUltimate !== "function" || !followerUltimate(on)) return "IT HAS NO ULTIMATE"; if (vaultSkipOn(on)) return "IT IS READY ALREADY";
    if (_cb.orders.some(o => o.f === on && o.kind === "ult")) return "TAKE ITS ULTIMATE BACK FIRST"; return on.frozen || on.asleep > 0 || on.stunned > 0 ? "IT LOSES ITS TURN" : "";
}
// cardBattleTeam0: what it does, as it is played; the words for the log
function vaultPlay(C, on) {
    if (C.teamAds) { _cb.ads = _cb.round; for (const a of _cb.foes) if (a) { a._cbTeamShield = false; a._cbTeamSoft = 0; if (_cbFoeOk(a) && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: "AD BREAK", color: "#ffd21a", size: 13, life: 60, vy: -0.04 }); } return "THE ENEMY DOES NOTHING THIS ROUND"; }
    if (C.teamSkip) { _cb.skipTo = { f: on, r: _cb.round }; return _cbLogName(on) + "'S ULTIMATE IS READY AND FREE"; }
    on._cbPlot = _cb.round + C.teamPlot - 1; on._cbPlotFight = _cb.fights || 0; on._cbPlotSaid = 0; return _cbLogName(on) + " CAN'T BE KNOCKED OUT FOR " + C.teamPlot + " ROUNDS";
}
function vaultIs(C) { return !!C && !!(C.teamAds || C.teamSkip || C.teamPlot); }
// cardBattleTeamTell: what letting it go there would do
function vaultTell(C, on) { return C.teamAds ? "THE ENEMY DOES NOTHING THIS ROUND" : !on ? C.face : (typeof unitTypeLabel === "function" ? unitTypeLabel(on) : "IT") + (C.teamSkip ? ": ULTIMATE READY, FREE" : ": CAN'T BE KNOCKED OUT"); }
