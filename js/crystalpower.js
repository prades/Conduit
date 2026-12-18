// ─────────────────────────────────────────────────────────
//  THE CRYSTAL'S POWER (the owner, 2026-11-01; docs/FACILITY.md "The Crystal's power")
// ─────────────────────────────────────────────────────────
// ASKED: "make it to where the crystal powers the turrets, and also powers the revival of you and the followers, and it's tied to the network meter at the top now. And crystal can be charged up 75% by a 50 shard
// cost, or it'll heal up over time if it's idle." The owner's answers, asked the same day: ONE POOL, its health ("Ant bites, turret shots and revivals all draw on the same charge; if it hits zero the Crystal falls and
// the game is over"); the network meter's big ring shows it; a tap on the meter charges it; idle, it refills whole in about FIVE MINUTES; the costs "Light"; a RESERVE of 10%; a follower whose revival can't be paid
// WAITS; your own revival that can't be paid is GAME OVER; the turrets run on the Crystal ALONE (the relays only light rooms, and the charging station).
//   THE CHARGE        crystal.health / crystal.maxHealth (js/facilityplay.js makes the Crystal; js/facilitysave.js keeps its health).
//   A DRAW            a follower's return from the respawn queue and yours from the third hit (js/game.js) each take CRYSTAL_POWER.cost[kind] of its full charge, while it is ABOVE the reserve; at or below
//                     it they are not paid: a follower waits at the Crystal, and your third hit ends the run. (A draw is allowed while above the reserve even when it ends under it.) (A turret's shot drew
//                     on it too, and an ant's bite took it lower, till the turrets and the creatures went, 2026-12-11.)
//   A FALLEN FOLLOWER (build 2026-11-12o; the owner, 2026-11-12: "I want to make the game have a little bit more risk ... The crystal loses 5 to 10 HP or percent HP, depending on how much energy the follower had",
//                     then "Keep the 10% floor"): its return costs CRYSTAL_POWER.fallen, 5% of the full charge with no energy card in its slots to 10% with three (crystalFallenCost). The agent's reading,
//                     provisional: percent (5 to 10 of its 300 would be less than the 3% it was) and the cards it held, in a straight line. A clone's return is still cost.follower.
//   IDLE REFILL       with nothing drawn for CRYSTAL_POWER.refill.idleAfter frames it refills whole in refill.fullFrames (it was CRYSTAL_REGEN, 0.01 a frame while no alarm was up; the alarms went
//                     on 2026-12-11, the owner: "Remove the turrets and the alarms entirely").
//   THE CHARGE AT ◆50 a tap on the network meter (js/facilitynet.js, js/input.js): CRYSTAL_POWER.charge.price shards for charge.amount of the full charge, up to the full.
//   THE TUTORIAL      while it runs (until _fp.tut.script.doneAt) nothing is paid from the Crystal: a knock-back there is never a loss.
// Every number is the owner's answer; the reserve and the idle wait are knobs.
const CRYSTAL_POWER = {
    reserve: 0.10,                                            // the owner: "Stop at 10%"
    cost: { follower: 0.03, player: 0.05 },                   // the owner: "Light": a follower's revival 3%, yours 5% (a turret's shot, 0.1%, went with the turrets, 2026-12-11)
    refill: { fullFrames: 18000, idleAfter: 180 },            // the owner: "Full in ~5 minutes" when idle; idle: nothing drawn for 3 s (PROVISIONAL)
    charge: { price: 50, amount: 0.75 },                      // the owner: "charged up 75% by a 50 shard cost"
    fallen: [0.05, 0.10],                                     // a fallen follower's return: no energy card, three (the owner, 2026-11-12: "5 to 10 ... depending on how much energy the follower had")
};
let _crystalDrawnAt = -1e9;   // the frame of the last draw (for the idle refill)
// NO GAME OVER IN THE NEW GAME (the owner, 2026-12-06: "The game pretty much has no room for you to die anymore, so I kind of want to keep it that way"; asked, "Remove game over too", and of the
// Crystal, "Can't be destroyed"; then, asked how much it keeps: "No, I don't" (creatures should not drain it) and "No raids, Crystal safe"; and of the cube: "The cube shouldn't be knocked down anymore.
// It's a safe environment", which it already was, js/helpers.js hurtPlayer, since 2026-12-04). In the new game (js/decks.js decksInGame) nothing takes anything from the Crystal (crystalSafe;
// the creatures' bites and the ant raids went with them on 2026-12-11), and should it ever stand at 0 it is put back to CRYSTAL_POWER.sliver (a safety net, js/game.js) and the game goes on. A knockdown of yours, which
// nothing in the new game can cause, would be free. The 2D game keeps its game over, as it was.
CRYSTAL_POWER.sliver = 0.01;
function crystalNoEnd() { return typeof decksInGame === "function" && decksInGame(); }
function crystalSafe() { return crystalNoEnd(); }
// THE FALLEN OUTSIDE A CARD BATTLE (the owner, 2026-12-06, of a follower knocked out in a real-time fight: "Like card battles"): in the new game a squad member that falls outside a card battle waits
// (js/game.js, the respawn queue's `rtHold`) while a card battle is on, then comes back free, at full health, beside you. (A fight near you held it too: an alarm up, or a creature after someone
// within 8 tiles; the creatures went on 2026-12-11, and the alarms with the turrets the same day.)
function crystalFloor() { return crystalNoEnd() && typeof crystal !== "undefined" && crystal && crystal.maxHealth ? crystal.maxHealth * CRYSTAL_POWER.sliver : 0; }

function _cpFrame() { return typeof frame !== "undefined" ? frame : 0; }
function _cpSay(text, col) { if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 90, text, color: col || "#9fe8ff", life: 150, vy: -0.25, size: 14 }); }
// is the Crystal's power in play? (not while the tutorial runs)
function crystalPowerOn() { const S = typeof _fp !== "undefined" && _fp && _fp.tut && _fp.tut.script; return !!(S && S.doneAt); }
// its charge, 0 to 1
function crystalCharge() { return typeof crystal !== "undefined" && crystal && crystal.maxHealth ? Math.max(0, Math.min(1, crystal.health / crystal.maxHealth)) : 0; }
// may it pay for something now? (above the reserve)
function crystalCanDraw() { return crystalCharge() > CRYSTAL_POWER.reserve + 1e-9; }
// pay for a use (kind: "shot", "follower", "player"; `amount`: a share of the full charge in its place, a fallen follower's): true when paid (or free: the tutorial), false when it is at or below the reserve
function crystalDraw(kind, amount) {
    if (!crystalPowerOn()) return true;
    if (!crystalCanDraw()) return false;
    const c = Number.isFinite(amount) ? amount : CRYSTAL_POWER.cost[kind] || 0;
    crystal.health = Math.max(0, crystal.health - c * crystal.maxHealth);
    _crystalDrawnAt = _cpFrame();
    return true;
}
// what a fallen follower's return costs, from its record (js/game.js: the respawn queue's entry): its energy cards (js/energy.js energyRecord), 0 to 3, from fallen[0] to fallen[1]
function crystalFallenCost(rec) {
    const n = rec && Array.isArray(rec.energy) ? rec.energy.filter(Boolean).length : 0, [lo, hi] = CRYSTAL_POWER.fallen;
    return lo + (hi - lo) * Math.min(1, n / 3);
}
// THE IDLE REFILL (js/game.js, each frame): nothing drawn for a while
function crystalRefillTick() {
    if (typeof crystal === "undefined" || !crystal || !crystal.maxHealth || crystal.health <= 0 || crystal.health >= crystal.maxHealth) return;
    const r = typeof cardBattleClock === "function" ? cardBattleClock() : 1;   // (in a card battle the clock runs at half, its wait and its refill: js/cardbattle.js)
    if (_cpFrame() - _crystalDrawnAt < CRYSTAL_POWER.refill.idleAfter) { if (r < 1) _crystalDrawnAt += 1 - r; return; }
    crystal.health = Math.min(crystal.maxHealth, crystal.health + crystal.maxHealth / CRYSTAL_POWER.refill.fullFrames * r);
}
// THE CHARGE AT ◆50 (a tap on the network meter): { ok, why }
function crystalChargeWhyNot() {
    if (typeof crystal === "undefined" || !crystal || !crystal.maxHealth) return "NO CRYSTAL";
    if (crystal.health >= crystal.maxHealth - 1e-6) return "THE CRYSTAL IS FULL";
    const have = typeof shardCount === "number" ? shardCount : 0;
    if (have < CRYSTAL_POWER.charge.price) return "NEED ◆" + (CRYSTAL_POWER.charge.price - have) + " MORE TO CHARGE THE CRYSTAL";
    return null;
}
function crystalBuyCharge() {
    const why = crystalChargeWhyNot(); if (why) { _cpSay(why, "#ff9a7a"); return { ok: false, why }; }
    shardCount -= CRYSTAL_POWER.charge.price;
    const before = crystal.health;
    crystal.health = Math.min(crystal.maxHealth, crystal.health + CRYSTAL_POWER.charge.amount * crystal.maxHealth);
    _cpSay("◈ THE CRYSTAL CHARGED +" + Math.round((crystal.health - before) / crystal.maxHealth * 100) + "% · ◆" + CRYSTAL_POWER.charge.price, "#9dffb6");
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: crystal.x, y: crystal.y, color: "#9fe8ff", radius: 2.2, life: 40 });
    return { ok: true };
}
// THE END (the 2D game's; the new game has none: crystalNoEnd): the Crystal destroyed, or it has no power left to bring you back, is the game over: the overlay says so, with the crystals you
// had, and NEW GAME begins the facility again (js/facilitysave.js facilityNewGame). (It was in js/alarm.js with the alarm, which went on 2026-12-11.)
function showGameOver(why) {
    gameState.running = false;
    if (typeof document === "undefined") return;
    const overlay = document.getElementById("overlay"); if (!overlay) return;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("ovr-title", why ? "THE CRYSTAL IS SPENT" : "CRYSTAL DESTROYED"); const t = document.getElementById("ovr-title"); if (t) t.style.color = "#f22";
    set("ovr-sub", why ? String(why).charAt(0) + String(why).slice(1).toLowerCase() + "." : "The facility has gone dark."); set("ovr-shards", String(shardCount)); set("ovr-btn", "NEW GAME");
    const b = document.getElementById("ovr-btn"); if (b) b.onclick = () => { if (typeof facilityNewGame === "function") facilityNewGame(); };
    overlay.classList.add("active");
}
