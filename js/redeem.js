// ─────────────────────────────────────────────────────────
//  CODE CARDS: a code typed on the Cards sheet gives a gift, as often as it is typed; and a NAME a unit can carry
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2026-11-12: "Go ahead and make a code card feature for my game."). Of the agent's questions: the code is REDEEMED (typed in), on the pack/card screen (the shop tab of the Cards sheet, js/cardsui.js).
// What a code gave: "a lvl 20 mantis clone that's integrated with the mutator clones" (of the three: "Tank"); the message "Emotional Support 💚", it joins the squad;
// "The code is "Kylie" or "frommatt" and the creatures name is emotional support, add a naming system".
// FIRST "Once per save" was chosen; then the owner took it back: "It shouldn't mention anything upon save, and it shouldn't be only once." A code can be typed as often as the player likes, nothing is kept of it, and
// nothing on the screen speaks of saving.
// THE CLONE IS GONE (the owner, 2026-12-11: "the whole clone system goes", the code card's gift clone with it; docs/HEXAGON-SWITCH-PLAN.md): "Kylie" and "frommatt" are still codes, and give
// "Nothing for now" (the owner, 2026-12-11); typed, they say so. (The level 10 mantis tank clone named Emotional Support is in git history.)
// THE NAME (the naming system): any unit may carry `nick`, a short name (unitSetNick: trimmed, 24 characters at most, no control characters); unitTypeLabel (js/levels.js) gives it everywhere a unit's name is
// shown instead of its kind. No screen lets a player rename a unit yet, and since the clone went no code names one. A follower's name is SAVED with it (js/facilitysave.js followerRecord: since
// 2026-12-11; till then only a clone's was) and comes back with it from a fall (js/game.js, the respawn queue).

// THE WATER EGG (the owner, 2026-11-29: the first water followers come from a code card that gives a water egg, its word "WATER": "Water is good"; 2026-11-30: "Next merge"; docs/WATER-LINE.md §13.6, stage 5).
// The egg is a follower made at the Crystal as any bred egg or starting follower is (js/helpers.js spawnFollowerAtCrystal: its role, stats and level as theirs, a WATER energy card in its slot, free), so it
// grows by the game's own rules: at EVOLVE_LEVEL with its water card it becomes the HYDRA STONE, TIDESTRIDER or DIVEPOD of its role (js/evolution.js evolutionFor). WATER stays `unfound` (js/config.js):
// no recruit, pack or creature is water; this code is the only way. WHO AND HOW OFTEN are open (docs/OPEN-QUESTIONS.md, the water line, 16): the agent's reading, PROVISIONAL, is the existing codes' rule:
// any class, every time it is typed (once a run has started), nothing kept of it.
const REDEEM_CODES = { kylie: "emotional_support", frommatt: "emotional_support", water: "water_egg" };   // (typed codes, lower case, to the gift each gives)
const REDEEM_GIFTS = {
    emotional_support: { none: true, why: "THIS CODE GIVES NOTHING FOR NOW" },   // (its clone went on 2026-12-11: what it gives instead is the owner's to say)
    water_egg: { egg: "water", say: "A WATER EGG JOINS YOUR SQUAD" },
};
const REDEEM_NAME_MAX = 24;
function redeemNorm(code) { return String(code == null ? "" : code).trim().toLowerCase(); }

// a unit's name: true if it was set (a string with something in it, cleaned); an empty or non-string name takes the name away
function unitSetNick(u, name) {
    if (!u || typeof u !== "object") return false;
    if (typeof name !== "string") { delete u.nick; return false; }
    const n = name.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, REDEEM_NAME_MAX).trim();
    if (!n) { delete u.nick; return false; }
    u.nick = n; return true;
}

// Try a typed code. { ok, say, why }: ok with `say` (what the player is told), or not with `why`
function redeemTry(code) {
    const id = REDEEM_CODES[redeemNorm(code)];
    if (!redeemNorm(code)) return { ok: false, why: "TYPE A CODE FIRST" };
    if (!id) return { ok: false, why: "THAT IS NOT A CODE" };
    const g = REDEEM_GIFTS[id];
    if (g.none) return { ok: false, why: g.why };
    if (typeof gameState === "undefined" || !gameState.running || typeof crystal === "undefined") return { ok: false, why: "START A RUN FIRST: THE GIFT COMES TO THE CRYSTAL" };
    if (g.egg) {   // an egg of an element: a new follower at the Crystal (above)
        const e = typeof spawnFollowerAtCrystal === "function" ? spawnFollowerAtCrystal(g.egg) : null;
        if (!e) return { ok: false, why: "THE GIFT COULD NOT BE MADE" };
        const def = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === g.egg) : null;
        if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2, text: g.say, color: def ? def.color : "#44dd55", life: 150, vy: -0.4, size: 15 });
        return { ok: true, say: g.say, unit: e };
    }
    return { ok: false, why: "THE GIFT COULD NOT BE MADE" };
}
