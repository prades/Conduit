// ─────────────────────────────────────────────────────────
//  COMBAT READABILITY (docs/COMBAT.md): the knobs, the hit's record, the bite's telegraph
// ─────────────────────────────────────────────────────────
// ASKED: "Combat must be more readable [...] Make it clear to the player which enemy is attacking, when an attack is about to land, when damage is dealt, how much damage was dealt, how much health remains,
// when a unit is defeated." The audit (docs/COMBAT.md §1) found no double hits and no bug: a bite landed every 45 frames with no warning, on every unit in reach, for up to 45% of a unit's health, so a
// squad melted in two seconds. These are the rules that make a fight legible; none of the numbers is final.
const COMBAT = {
    bite: { windup: 18, cooldown: 45, reach: 1.5, splash: false },   // a creature's bite REARS BACK for `windup` frames (the telegraph), lands on its target (or on everyone in reach with `splash`), then rests `cooldown`
    hitCap: 0.34,                                                    // the most of a follower's or clone's max health one hit may take (it was 0.45)
    numbers: { ally: true, heal: true },                             // damage numbers over your own units ("−n", red) and healing ("+n", green); an enemy's numbers were always there
    lagBar: 36,                                                      // a health bar keeps a pale segment of the health just lost, draining over this many frames
    defeatText: 0,                                                   // "DEFEATED" over a unit that falls, for this long (0: none). Taken out (the owner, 2026-11-11: "We're removing the defeated text"; build 2026-11-11g): it was 90
    // WHOM A CREATURE GOES FOR (js/predator.js predatorPickPrey; ASKED: "make them target you if you are weak especially. They should target weak targets and the player has a health bar too. They should also
    // target you if you attack them."). Every `every` frames a creature looks at your followers, your clones and YOU. It goes for (in sight, but the one that hit it is known through walls):
    //   - the one that hit it last (or touched it), from up to `revenge` tiles: it turns on whoever attacks it, the player too
    //   - in a fight (an alarm up, or provoked): anything within `close` tiles (in its way), and anything WEAK within `sense` tiles: down to `weakAt` of its health or less (the player: of its three hits)
    //   - calm (no alarm, not provoked): only what is down to `calmWeakAt` or less within `notice` tiles (the player: one hit left), or what hits or touches it
    // Of those it takes the best by its score: `near` (1 beside it, 0 at `sense` tiles) + `weak` × the share of its health lost (the PLAYER's share of its hits lost counts `weakPlayer` times: a weak player
    // is the first choice) + `attacker` if it hit it last + `keep` if it is after it already (it does not flit between two). With none of those it does what it did: the Crystal in a fight, its round when calm.
    // It CHASES what it picked (by the route round the walls) until it is in reach and bites it in the bite's two beats, or until it is more than `leash` tiles off (then it lets it go, and calms down if no alarm
    // is up).
    prey: { every: 12, close: 2.5, sense: 6, weakAt: 0.5, notice: 3, calmWeakAt: 0.34, revenge: 12, leash: 13, near: 1, weak: 1.2, weakPlayer: 2, attacker: 1, keep: 0.35 },
};
// A hit landed: remember the health it was taken from, so the bar can show the hit's size as a pale segment (applyDamage calls it with the health before the hit).
function noteHit(t, before) {
    if (!t || !(t.maxHealth > 0)) return;
    const f0 = typeof frame !== "undefined" ? frame : 0;
    if (t._lagHealth === undefined || f0 - (t._lagAt || -1e9) > COMBAT.lagBar) t._lagHealth = before;   // a new burst starts from the health it found; hits that follow close on each other share it
    t._lagAt = f0;
}
// The pale segment's upper edge, as a share of max health (0 when there is none). Pure: it changes nothing (a step with no picture must leave the game exactly as a drawn one would, tests/ghost.js).
function unitLagPct(a) {
    if (!a || a._lagHealth === undefined || !(a.maxHealth > 0)) return 0;
    const u = ((typeof frame !== "undefined" ? frame : 0) - (a._lagAt || 0)) / COMBAT.lagBar;
    if (u >= 1 || u < 0) return 0;
    const lag = a._lagHealth + (a.health - a._lagHealth) * u;
    return Math.max(0, Math.min(1, lag / a.maxHealth));
}
// Healing, in one place: the health goes up (never past the max) and a green "+n" says so over the unit. Returns what it gave.
function healUnit(t, amount, source) {
    if (!t || t.dead || !(amount > 0) || !(t.maxHealth > 0)) return 0;
    if (typeof cardBattleResHeal === "function") amount *= cardBattleResHeal(t);   // (RESONANCE, GREENHOUSE on the field: every heal in the battle +35%, either side's: js/cardbattle.js)
    const before = t.health; t.health = Math.min(t.maxHealth, t.health + amount); const got = t.health - before;
    if (got >= 0.5 && COMBAT.numbers.heal && typeof floatingTexts !== "undefined") { floatingTexts.push({ world: true, x: t.x, y: t.y, text: "+" + Math.round(got), color: "#7dff9a", size: 13, life: 40, vy: -0.035 }); if (typeof battleWordTag === "function") battleWordTag(floatingTexts[floatingTexts.length - 1], t); }   // (a follower's, in a fight, flies out of its card too: js/battleview.js)
    return got;
}
// THE TELEGRAPH, over the scene: every creature rearing back to bite wears a ring that closes as the bite comes, a chevron on it pointing at the unit it is biting, and the word BITE.
function drawBiteTelegraphs() {
    if (typeof ctx === "undefined" || typeof actors === "undefined" || typeof Predator === "undefined") return;
    const W = canvas.width / 2, H = canvas.height / 2;
    const scr = (x, y) => [isoSX(x, y) + W, isoSY(x, y) + H + TILE_H - (typeof facilityLiftRel === "function" ? facilityLiftRel(x, y) : 0)];
    let drew = false;
    for (const a of actors) {
        if (!a || a.dead || !(a.attackWindup > 0) || !(a instanceof Predator)) continue;
        if (!drew) { drew = true; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round"; }
        const k = Math.max(0, Math.min(1, 1 - a.attackWindup / COMBAT.bite.windup)), [sx, sy] = scr(a.x, a.y), y0 = sy - 146, col = a.team === "green" || a.isClone ? "#19e6c1" : "#ff4a3a";
        const t = a.biteTarget, tp = t && Number.isFinite(t.x) ? scr(t.x, t.y) : null, ang = tp ? Math.atan2(tp[1] - sy, tp[0] - sx) : Math.PI / 2, r = 13 + 9 * k;
        ctx.globalAlpha = 0.55 + 0.45 * k; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, y0, r, 0, Math.PI * 2); ctx.stroke();                                  // the ring, over its plate
        ctx.globalAlpha = 0.2 + 0.45 * k; ctx.beginPath(); ctx.arc(sx, y0, r * k, 0, Math.PI * 2); ctx.fill();  // filling as the bite comes
        const cx = sx + Math.cos(ang) * (r + 10), cy = y0 + Math.sin(ang) * (r + 10);                          // the chevron on the ring, toward the target
        ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9); ctx.lineTo(cx + Math.cos(ang + 2.4) * 8, cy + Math.sin(ang + 2.4) * 8); ctx.lineTo(cx + Math.cos(ang - 2.4) * 8, cy + Math.sin(ang - 2.4) * 8); ctx.closePath(); ctx.fill();
        if (typeof cachedText === "function") cachedText("BITE", "bold 10px monospace", col, sx, y0 - r - 6);
        if (tp && t !== crystal) {   // and over the unit it is biting: a mark that drops as the bite comes, so the one in danger is read at a glance
            const my = tp[1] - 150 + 16 * k; ctx.globalAlpha = 0.5 + 0.5 * k; ctx.beginPath(); ctx.moveTo(tp[0], my + 10); ctx.lineTo(tp[0] - 8, my - 4); ctx.lineTo(tp[0] + 8, my - 4); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 0.35 + 0.25 * k; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, y0 + r + 4); ctx.lineTo(tp[0], my + 14); ctx.stroke();   // a thread from the ring to the mark
        }
    }
    if (drew) ctx.restore();
}

// ─────────────────────────────────────────────────────────
//  STATUS EFFECT UPDATES (burn, freeze, slow, disorient etc)
// ─────────────────────────────────────────────────────────
const DOT_TICK = 20;   // frames between the damage ticks of a burn (three a second)
// The statuses the EQUIP CARDS set on a hit (js/cards.js equipOnHit), and the stuns of two signature moves (js/evolution.js). Each is REFRESHED when it is already on, never stacked: the longer time wins, the stronger number wins, so a fast
// hitter keeps one timer going. All run out by themselves in updateStatusEffects below. The burn is the game's own (burning / burnDamage, the tick below) and so is the weakness (toxicWeakened: the creature's bite power, js/predator.js bite);
// the stun and the glitch are new, the game having neither (its hitStun is set by every hit and read by nothing). Each returns true when it was not on before.
function applyBurn(t, perTick, frames) {   // `perTick`: the damage of one tick
    if (!t || t.dead || !(frames > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t)) return false;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    const fresh = !(t.burning > 0);
    t.burnDamage = fresh ? perTick : Math.max(t.burnDamage || 0, perTick);   // (one that had run out starts clean: its old tick is not carried over)
    t.burning = Math.max(t.burning || 0, frames);
    if (fresh && typeof instinctStatus === "function") instinctStatus(t, "burn");   // (INSTINCT: a harmful status on an enemy of a battle, js/cardbattle.js)
    return fresh;
}
// THE STATUS A PRIMARY ATTACK CARRIES (the owner, 2026-11-13: "the primary attacks should add stuff like stun, slow, poisoned, and blinded, and perhaps burning ... They're not exclusive to those types"; asked, "Mix across
// all elements"; approved the table, and "25% chance per hit"): a hit that is a follower's PRIMARY attack (its plain hit or a Mage's shot: hit.which "main", js/damage.js) adds its form's status with the chance
// PRIMARY_STATUS_CHANCE, each hit on its own roll. Stun and blind never take on a boss. The lengths and the burn's tick are the agent's, PROVISIONAL; a form can carry more than one later. Technicians have no
// primary attack and carry none. Blind is the game's (a lower chance of hitting, js/helpers.js BLIND_MISS); poison is the weakness (it bites for 60% for the time).
const PRIMARY_STATUS_CHANCE = 0.25;
// THE STATUS BUFFS (build 2026-11-14o; the owner, 2026-11-14, asked for ways to lift the forms under their band on balance.html, "make status the buff", and picked one for each): the HORNSHELL's shot GLITCHES
// (it slowed); SUNDEW's sting POISONS on EVERY hit (it slowed, a quarter of the time); the FROST MAW's bite slows HALF the time (a quarter). PRIMARY_STATUS_ODDS: a form's own chance, where it is not the usual one.
const PRIMARY_STATUS_ODDS = { sundew: 1, maw: 0.5 };
const PRIMARY_STATUS = { thunderhead: "stun", electroskink: "stun", staticorb: "stun", jellyram: "stun", maw: "slow", rimestar: "slow", hornshell: "glitch", sundew: "poison",
    seeper: "poison", rotshard: "poison", shrub: "poison", voidstar: "blind", mimic: "blind", embercowl: "burn", quillstone: "burn",
    hydrastone: "soak", tidestrider: "soak", divepod: "soak" };   // (THE WATER LINE, the owner, 2026-11-29: each one's everyday hit SOAKS; the Divepod, a Technician, carries one though Technicians had none)
const PRIMARY_STATUS_FX = { stun: { frames: 45, text: "STUN", col: "#ffee55" }, slow: { frames: 120, factor: 0.6, text: "SLOW", col: "#aeeaff" }, poison: { frames: 180, factor: 0.6, text: "POISON", col: "#8cff5a" },
    blind: { frames: 60, text: "BLIND", col: "#cfd8e3" }, glitch: { frames: 30, text: "GLITCH", col: "#fff27a" }, burn: { frames: 180, tick: 0.05, text: "BURN", col: "#ff8844" },
    soak: { frames: 180, text: "SOAKED", col: "#5fb4ff" } };   // (SOAKED, below: what it does is SOAKED's own; the three water forms carry it, docs/WATER-LINE.md stage 2)
// SOAKED (docs/WATER-LINE.md, docs/COMBAT.md §6). The owner, 2026-12-04: "Soaked is really just makes it to where you take extra damage from electric and poison and ice", "and a chance to lose an
// action point" (asked: 25%, "Each turn while soaked"). So, since build 2026-11-17fr, a soaked unit is NOT slowed (the owner's first word, 2026-11-29, "you're slowed and you take extra damage from
// electric attacks", is superseded): the ELECTRIC, TOXIC and ICE part of a hit on it does ×`extra` (js/damage.js dmgApply; a plain hit of one of them, all of it: js/helpers.js applyDamage; soakedMult),
// and a follower's poison ticks on it ×`extra` (statusTimersStep); and in a card battle, in each of its turns while soaked, it loses its turn `turnChance` of the time (an action point: a turn is one
// today; js/cardbattle.js _cbSoakLoses), either side. Refreshed, never stacked: the longer time wins. Its own timer, `soaked` frames (statusTimersStep, with what changes what is done to it).
// THE NUMBERS: the chance the owner's (25%); the rest the agent's, provisional: ×1.25 for all three (the electric extra it had), three seconds (the poison's and the burn's 180 frames).
const SOAKED = { frames: 180, extra: 1.25, elements: ["electric", "toxic", "ice"], turnChance: 0.25 };
function soakedMult(t, el) { return t && t.soaked > 0 && el && SOAKED.elements.indexOf(el) >= 0 ? SOAKED.extra : 1; }
function applySoak(t, frames) {
    if (!t || t.dead || !(frames > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t)) return false;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    const fresh = !(t.soaked > 0);
    t.soaked = Math.max(t.soaked || 0, frames);
    if (fresh && typeof instinctStatus === "function") instinctStatus(t, "soak");   // (INSTINCT)
    return fresh;
}
// BURNED, CHANGED (the owner, 2026-11-29: "let's make burned in effect where you take extra damage from physical attacks"; asked, "Keep both": the tick stays; "physical" is Slashing, Piercing and
// Crushing, not Earthquake): while a unit burns (`burning`, applyBurn), the physical part of a hit of one of `types` on it does ×`mult` (js/damage.js dmgApply). ×1.25 is THE AGENT'S, PROVISIONAL.
const BURN_PHYSICAL = { mult: 1.25, types: ["slashing", "piercing", "crushing"] };
// STATUS LOOKS (docs/EFFECTS.md §3b; the owner, 2026-12-06: "create different animations for the different status effects on the creatures to make combos more readable"; of the drafts,
// "Looks on the body" and "Followers too"): which of these a unit carries now, a bit each in this order, for the 3D view to draw on its body (view3d/statuses.js). A number, not a list: it
// is asked for every body every frame. POISONED is a follower's poison, the smoke bomb's and a card's weakness, and the cube's own; SLOWED only while it slows. FROZEN and DISORIENTED have
// no look (the agent's, provisional: no card battle puts them on). Reading only: nothing here changes a status.
const STATUS_LOOKS = ["burning", "poisoned", "soaked", "stunned", "slowed", "asleep", "glitched", "shredded", "blinded"];
function statusLookMask(u) {
    if (!u || u.dead) return 0;
    const f = typeof frame !== "undefined" ? frame : 0;
    return (u.burning > 0 ? 1 : 0) | (u.poisoned > 0 || u.toxicWeakened > 0 || u.poisonUntil > f ? 2 : 0) | (u.soaked > 0 ? 4 : 0) | (u.stunned > 0 ? 8 : 0)
        | (u.slowed > 0 && !(u.slowFactor >= 1) ? 16 : 0) | (u.asleep > 0 ? 32 : 0) | (u.glitched > 0 ? 64 : 0) | (u.defenseShredded > 0 ? 128 : 0) | (u.blinded > 0 ? 256 : 0);
}
// A COMBO LANDS (docs/EFFECTS.md §3b; the owner, 2026-12-06, of the drafts: "Combo flash + word", and its word "Names + multiplier"): when a hit gets a status's bonus, its target flashes and
// a word says which, with the bonus as the game has it. The bonuses are the rules as they are (nothing here changes one): SOAKED's electric, ice and poison part (CONDUCTS, CHILLS, SEEPS),
// BURNING's physical part (SEARS), the tactic card SHATTER on the slowed or stunned, the chance card FESTER on a harmful status, and CONTAGION spreading the poison. The rule's own place marks
// the hit (statusComboNote: js/damage.js, js/helpers.js, js/cards.js); js/helpers.js applyDamage says it landed once the damage is dealt (statusComboLand), so a hit that a block, a shield or
// a dodge stopped says nothing; CONTAGION says it when the card spreads it (js/cardbattle.js). Its word and its flash only where the 3D view draws the room (the looks are 3D: the 2D game is
// as it was, the agent's, provisional); the flash is the view's (view3d/statuses.js). One word a combo a target every 20 frames (a flurry says it once). The words' colours and the second
// line (which status met what) are the drafts'.
const STATUS_COMBOS = {
    conducts: { bit: 1, col: "#ffe733", sub: "SOAKED + ELECTRIC", word: () => "CONDUCTS ×" + SOAKED.extra },
    chills: { bit: 2, col: "#9fe8ff", sub: "SOAKED + ICE", word: () => "CHILLS ×" + SOAKED.extra },
    seeps: { bit: 4, col: "#9cff3a", sub: "SOAKED + POISON", word: () => "SEEPS ×" + SOAKED.extra },
    sears: { bit: 8, col: "#ff8a2a", sub: "BURNING + A BLOW", word: () => "SEARS ×" + BURN_PHYSICAL.mult },
    shatter: { bit: 16, col: "#9fe8ff", sub: "ON THE SLOWED OR STUNNED", word: v => "SHATTER +" + Math.round((v || 0) * 100) + "%" },
    festers: { bit: 32, col: "#ff6a5a", sub: "A HIT ON A HARMFUL STATUS", word: v => "FESTERS ×" + (v || 1) },
    contagion: { bit: 64, col: "#9cff3a", sub: "THE POISON SPREADS", word: () => "CONTAGION" } };
const STATUS_COMBO_SOAK = { electric: "conducts", ice: "chills", toxic: "seeps" };
const STATUS_COMBO = { every: 20, life: 80, size: 19, flash: 40 };   // (the agent's, provisional: frames between words, the word's life, its size, the flash's length)
const statusComboFlashes = [];   // (each combo's flash while it lasts, { u, id, col, at }: the 3D view draws it, view3d/statuses.js)
// a hit is getting a combo's bonus (v: its size, where the word gives it); said only if it lands
function statusComboNote(t, id, v) { const C = STATUS_COMBOS[id]; if (!t || !C) return; t._comboPend = (t._comboPend || 0) | C.bit; if (v !== undefined) (t._comboVal || (t._comboVal = {}))[id] = v; }
function statusComboShown() { return typeof VIEW3D !== "undefined" && !!VIEW3D && !!VIEW3D.showing; }
// the hit landed on t: its combos said
function statusComboLand(t, src) { const bits = t._comboPend || 0; t._comboPend = 0; if (!bits) return 0; let n = 0; for (const id in STATUS_COMBOS) if (bits & STATUS_COMBOS[id].bit) { statusComboSay(t, id, t._comboVal ? t._comboVal[id] : undefined); n++; } return n; }
function statusComboSay(t, id, v) {
    const C = STATUS_COMBOS[id], f = typeof frame !== "undefined" ? frame : 0; if (!t || !C) return false;
    const at = t._comboAt || (t._comboAt = {}); if (at[id] !== undefined && f - at[id] < STATUS_COMBO.every && f >= at[id]) return false; at[id] = f;
    for (let i = statusComboFlashes.length - 1; i >= 0; i--) if (f - statusComboFlashes[i].at > STATUS_COMBO.flash || statusComboFlashes[i].at > f) statusComboFlashes.splice(i, 1);
    if (!statusComboShown()) return false;
    statusComboFlashes.push({ u: t, id, col: C.col, at: f, len: STATUS_COMBO.flash }); if (statusComboFlashes.length > 24) statusComboFlashes.shift();
    if (typeof floatingTexts !== "undefined") { const rows = statusComboFlashes.filter(q => q.u === t && q.at === f).length - 1;
        floatingTexts.push({ world: true, x: t.x, y: t.y, text: C.word(v), sub: C.sub, color: C.col, size: STATUS_COMBO.size, life: STATUS_COMBO.life, vy: -0.03, _cbBig: true, _combo: id, _comboRow: rows }); }
    return true;
}
// the flashes now (the 3D view's, view3d/gamemap.js): the ones of the last STATUS_COMBO.flash frames
function statusComboNow() { const f = typeof frame !== "undefined" ? frame : 0; let i = 0; while (i < statusComboFlashes.length) { const q = statusComboFlashes[i]; if (f - q.at > STATUS_COMBO.flash || q.at > f || !q.u || q.u.dead) statusComboFlashes.splice(i, 1); else i++; } return statusComboFlashes; }
// its chance a hit: in a card battle the battles' own for every form (js/cardbattle.js CARD_BATTLE.chances.primary; the owner, 2026-12-06: "Primary 15%", "Same basic chance as all"); else the form's
// own (PRIMARY_STATUS_ODDS) or the usual. (battle: true, a card's words, js/cardshapes.js)
function primaryStatusOdds(f, battle) {
    const C = typeof CARD_BATTLE !== "undefined" ? CARD_BATTLE.chances : null; if (C && (battle || (typeof cardBattleActive === "function" && cardBattleActive()))) return C.primary;
    const id = typeof dmgFormId === "function" ? dmgFormId(f) : (f && f.evolved); return PRIMARY_STATUS_ODDS[id] !== undefined ? PRIMARY_STATUS_ODDS[id] : PRIMARY_STATUS_CHANCE;
}
function primaryStatusOf(f) { const id = typeof dmgFormId === "function" ? dmgFormId(f) : (f && f.evolved); return id ? (PRIMARY_STATUS[id] || null) : null; }
function primaryStatusOnHit(src, t, rnd) {   // called by applyDamage for a hit of `which` "main" from a follower of yours that landed (rnd: a draw, for tests); or of a robot's form on one of yours
    const rival = typeof isRivalFollower === "function" && isRivalFollower(src);   // (A ROBOT'S FORM, js/circuit.js: its status on one of yours, where the status's own function lets it take on a follower)
    if (!src || !src.isFollower || !(src.team === "green" || rival) || !t || t.dead || !(t.health > 0) || (rival ? t.team !== "green" : t.team === "green") || t.isClone) return null;
    const kind = primaryStatusOf(src); if (!kind) return null;
    { const odds = primaryStatusOdds(src) - (rival && typeof cubeFoeRollCut === "function" ? cubeFoeRollCut(src) : 0); if (((rnd || Math.random)()) >= odds) return null; }   // (HOUSE EDGE, the Gambler's option: a robot's form's roll less likely this round, js/cubeoptions.js)
    const fx = PRIMARY_STATUS_FX[kind], boss = !!(t.bossId || t.bossName || t.isBoss); let fresh = false;
    if (kind === "stun") { if (boss) return null; fresh = applyStun(t, fx.frames); }
    else if (kind === "blind") { if (boss) return null; fresh = !(t.blinded > 0); t.blinded = Math.max(t.blinded || 0, fx.frames); if (fresh && typeof instinctStatus === "function") instinctStatus(t, "blind"); }
    else if (kind === "slow") { fresh = !(t.slowed > 0); applySlow(t, fx.frames, fx.factor); }
    else if (kind === "poison") fresh = rival ? applyFollowerPoison(t, (src.power || 0) * FOLLOWER_POISON.perTick, FOLLOWER_POISON.frames) : applyWeaken(t, fx.frames, fx.factor);   // (on yours, a robot's form's poison is the followers' own, damage each turn: the owner, 2026-12-04, "Damage each turn"; a creature's is the weakness)
    else if (kind === "glitch") fresh = applyGlitch(t, fx.frames);
    else if (kind === "burn") fresh = applyBurn(t, (src.power || 10) * fx.tick, fx.frames);
    else if (kind === "soak") fresh = applySoak(t, fx.frames);
    if (fresh && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: fx.text, color: fx.col, life: 40, vy: -0.05, size: 10 });
    return kind;
}
// POISON ON A FOLLOWER (the owner, 2026-11-09: the three toxic ants of the purification's ambush, js/quests.js, "have poison effects": "Damage over time", on "Only followers"): a follower bitten by a creature that
// `poisonsFollowers` loses `perTick` health every DOT_TICK frames for FOLLOWER_POISON.frames (ticked with the burn, below). A new bite refreshes it, never stacks it: the longer time and the stronger tick win.
// The numbers are the agent's, provisional: three seconds, nine ticks of 0.06 × the biter's power (about half its power in all, on top of the bite).
const FOLLOWER_POISON = { frames: 180, perTick: 0.06, col: "#8cff5a" };
function applyFollowerPoison(t, perTick, frames) {
    if (!t || t.dead || !t.isFollower || t.team !== "green" || t.isClone || !(frames > 0) || !(perTick > 0)) return false;
    const fresh = !(t.poisoned > 0);
    t.poisonDamage = fresh ? perTick : Math.max(t.poisonDamage || 0, perTick);
    t.poisoned = Math.max(t.poisoned || 0, frames);
    return fresh;
}
// a hit from `src` has landed on `t` (its health was h0 before: js/predator.js bite, js/abilities.js _abHurt): a poisoner's poisons a follower it hurt
function poisonOnHit(src, t, h0) { if (src && src.poisonsFollowers && t && t.isFollower && !t.dead && (t.health || 0) < h0) applyFollowerPoison(t, (src.power || 0) * FOLLOWER_POISON.perTick, FOLLOWER_POISON.frames); }
// the mark over a poisoned follower (js/game.js, with the sleepers' z's): green bubbles rising over its head, on the left (the z's are on the right: js/potion.js), each ringed dark so it reads on a pale floor
function drawFollowerPoisonMarks() {
    if (typeof ctx === "undefined" || typeof canvas === "undefined" || !canvas || typeof player === "undefined" || typeof followers === "undefined") return;
    const f = typeof frame !== "undefined" ? frame : 0;
    ctx.fillStyle = FOLLOWER_POISON.col; ctx.strokeStyle = "rgba(10,30,8,0.85)"; ctx.lineWidth = 1.5;
    for (const a of followers) {
        if (!a || a.dead || !(a.poisoned > 0)) continue;
        const sx = isoSX(a.x, a.y) + canvas.width / 2, sy = isoSY(a.x, a.y) + canvas.height / 2 + TILE_H - (typeof facilityLiftRel === "function" ? facilityLiftRel(a.x, a.y) : 0);
        for (let i = 0; i < 3; i++) { const u = ((f * 0.015) + i / 3) % 1; ctx.globalAlpha = 0.9 * (1 - u * u); ctx.beginPath(); ctx.arc(sx - 14 - i * 7 + Math.sin((f + i * 20) * 0.1) * 2, sy - 100 - u * 30, 3.2 + i * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
}
// WEAKNESS (the toxic cards' poison: no damage, it only makes the creature weak): its bite lands for `factor` of its power (0.6: the smoke bomb's, js/elements.js) for `frames`. The stronger weakness it has is kept.
function applyWeaken(t, frames, factor) {
    if (!t || t.dead || t.isClone || t.team === "green" || !(frames > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t)) return false;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    const fresh = !(t.toxicWeakened > 0), f = factor > 0 && factor < 1 ? factor : 0.6;
    t.toxicWeakenFactor = fresh ? f : Math.min(t.toxicWeakenFactor || 1, f);
    t.toxicWeakened = Math.max(t.toxicWeakened || 0, frames);
    if (fresh && typeof instinctStatus === "function") instinctStatus(t, "poison");   // (INSTINCT)
    return fresh;
}
// STUN (the Frost Maw's and the Manta's moves): it cannot move, bite or use an ability until the timer is out (js/predator.js update), and a bite it was winding up is cut short, as the Technomancer's arc cuts one (js/technomancer.js).
// Creatures, and a follower of yours (the owner, 2026-12-04, of a robot's form's stun, docs/FACILITY-CIRCUIT.md R3: "you should lose a turn whenever you get stunned"): in a card battle it loses its next turn
// (js/cardbattle.js _cbWaitBeat); out of one a follower honours no stun, as before. Not a clone, not you.
function applyStun(t, frames) {
    if (!t || t.dead || t.isClone || (t.team === "green" && t.isFollower !== true) || (typeof player !== "undefined" && t === player) || !(frames > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t)) return false;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    const fresh = !(t.stunned > 0);
    t.stunned = Math.max(t.stunned || 0, frames);
    if (t.attackWindup > 0) { t.attackWindup = 0; t.biteTarget = null; t.attackAnim = 0; t.attackCooldown = Math.max(t.attackCooldown || 0, frames); }
    if (fresh && typeof instinctStatus === "function") instinctStatus(t, "stun");   // (INSTINCT)
    return fresh;
}
// GLITCH (the electric cards' Static Lock): every wind-up it tries fails (the rear-back before a bite, an ability's charge-up: js/predator.js _biteTick, js/abilities.js abilityTick) until the timer is out; it can still walk. Creatures only.
function applyGlitch(t, frames) {
    if (!t || t.dead || t.isClone || t.team === "green" || !(frames > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t)) return false;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    const fresh = !(t.glitched > 0);
    t.glitched = Math.max(t.glitched || 0, frames);
    if (t.attackWindup > 0) { t.attackWindup = 0; t.biteTarget = null; t.attackAnim = 0; }
    if (t.abilityPhase === "winding") { t.abilityPhase = "ready"; t.abilityTimer = 0; }
    if (fresh && typeof instinctStatus === "function") instinctStatus(t, "glitch");   // (INSTINCT)
    return fresh;
}
// SLEEP (the Sleeping Potion, js/potion.js; the archive, 2026-10-31: "puts a valid creature/boss to sleep and interrupts its current action", "cancels its pending attack damage"): for `frames` the unit does nothing. A creature
// is held as a stun holds it (js/predator.js update returns while `stunned` runs; `asleep` is the sleep's own timer, for the marks over it and for a follower, which honours no stun: js/npc.js updateRTSNPC returns while
// it runs). The attack it was in is cancelled and nothing of it lands later: a bite's wind-up, an ability winding up or under way (js/abilities.js), and a boss's wind-up and what it has in the air (js/bosses.js
// bossOnSleep, which also resets the Queen's projectile timers, as the archive asks). Damage does not wake it (the archive leaves resistance open; your followers must be able to hold a sleeping boss). Returns
// true when the unit sleeps (fresh or longer), false when nothing can put it to sleep.
function applySleep(t, frames) {
    if (!t || t.dead || t.untargetable || !(frames > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t)) return false;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    if (typeof player !== "undefined" && t === player) return false;   // (never you)
    t.asleep = Math.max(t.asleep || 0, frames);
    if (typeof Predator !== "undefined" && t instanceof Predator && t.team !== "green") t.stunned = Math.max(t.stunned || 0, frames);
    if (t.attackWindup > 0) { t.attackWindup = 0; t.biteTarget = null; t.attackAnim = 0; }
    t.attackCooldown = Math.max(t.attackCooldown || 0, frames);
    if (t.abilityPhase === "winding" || t.abilityPhase === "active") {
        if (t.abilityPhase === "active" && t.abilityDef && typeof _abEndActive === "function") { try { _abEndActive(t, t.abilityDef); } catch (e) { /* (an ability's end that needs the world: the sleep still holds) */ } }
        t.abilityPhase = "charging"; t.abilityCharge = 0; t.abilityTimer = 0; t.abilityHits = 0;
    }
    if (t.bossId && typeof bossOnSleep === "function") bossOnSleep(t);
    return true;
}
// POISON ON THE PLAYER (the archive, 2026-10-31: "Toxic Nymphs may poison the player, but the poison should wear off quickly (a couple of seconds or less)"; the Toxic Queen's brood, js/bosses.js, js/predator.js bite):
// the game's poison is a weakness (applyWeaken above, the toxic cards'), so yours is too: for PLAYER_POISON.frames your own hits land for (1 − cut) of their damage (js/helpers.js applyDamage, a hit whose source is you).
// Retreat a moment and it is gone. The player had no status at all; this is the first. PROVISIONAL numbers: the archive gives "a couple of seconds or less" and no strength.
const PLAYER_POISON = { frames: 120, cut: 0.4 };
function playerPoison(frames) {
    if (typeof player === "undefined" || !player) return false;
    const f = typeof frame !== "undefined" ? frame : 0, fresh = !(player.poisonUntil > f);
    player.poisonUntil = Math.max(player.poisonUntil || 0, f + (frames > 0 ? frames : PLAYER_POISON.frames));
    if (fresh && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2 + 2, y: canvas.height / 2 - 92, text: "POISONED · YOU HIT WEAKER FOR A MOMENT — BACK OFF", color: "#8cff5a", life: 90, vy: -0.05, size: 11 });
    return fresh;
}
function playerPoisoned() { return typeof player !== "undefined" && !!player && player.poisonUntil > (typeof frame !== "undefined" ? frame : 0); }
function playerPoisonLeft() { return playerPoisoned() ? player.poisonUntil - (typeof frame !== "undefined" ? frame : 0) : 0; }
// the POISONED pill beside the ammunition (js/targeting.js _tgAmmoIcon): the seconds left. x: its left edge, y: its middle
function drawPoisonChip(x, y, alpha) {
    if (!playerPoisoned() || typeof ctx === "undefined") return 0;
    const left = Math.ceil(playerPoisonLeft() / 60), txt = "POISONED " + left + " S", hh = 22, col = "#8cff5a", f = typeof frame !== "undefined" ? frame : 0;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = (alpha || 1) * (0.75 + 0.25 * Math.sin(f * 0.25)); ctx.font = typeof uiMono === "function" ? uiMono(13) : "bold 13px monospace";
    const w = 24 + ctx.measureText(txt).width;
    ctx.fillStyle = "rgba(10,24,8,0.7)"; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y - hh / 2, w, hh, 11); else ctx.rect(x, y - hh / 2, w, hh); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + 11, y - 7); ctx.lineTo(x + 16, y + 5); ctx.lineTo(x + 6, y + 5); ctx.closePath(); ctx.fill();   // a drop
    ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, x + 20, y + 1);
    ctx.restore();
    return w + 8;
}
// KNOCKBACK: a push away from `from`, as the Core bash's (a velocity that decays by itself, each frame, below; the facility's walls stop it). A second push replaces the first: it does not add to it.
function applyKnockback(t, from, push) {
    if (!t || t.dead || t.untargetable || !from || !(push > 0)) return false;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(t, true)) return false;   // (true: a push, which a spread Secondary keeps: js/cardbattle.js)   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    if (typeof cardBattlePush === "function" && cardBattlePush(t, t.x - from.x, t.y - from.y, push / (typeof KNOCK_PER_TILE !== "undefined" ? KNOCK_PER_TILE : 0.28))) return true;   // (a fighter of a card battle: moved on its squares, by the push's own tiles, js/cardbattle.js §2.63)
    const dx = t.x - from.x, dy = t.y - from.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    t.kbVX = (dx / d) * push; t.kbVY = (dy / d) * push; return true;
}

// ONE FRAME OF A UNIT'S TIMED STATUSES. `part`: "act" (what hampers its own turn: the burn's and the poison's ticks, stun, glitch, sleep, freeze, slow, disorient, weakness), "take" (what changes what is
// done to it: armour shred, smoke form, defence boost, invulnerable), or both. Every frame for everyone (updateStatusEffects), but for a card battle's fighters while its turns run: theirs count by the
// battle's turns instead (js/cardbattle.js cardBattleStatusHeld, _cbStatusTurn; docs/CARD-BATTLES.md §2.52).
function statusTimersStep(actor, part) {
    if (part !== "take") {
        // ── BURN ──
        if (actor.burning > 0) {
            actor.burning--;
            if (actor.burning % DOT_TICK === 0) {
                applyDamage(actor, actor.burnDamage || 0.5, null);
            }
        }
        // ── POISON (a follower's: applyFollowerPoison) ──
        if (actor.poisoned > 0) { actor.poisoned--; if (actor.poisoned % DOT_TICK === 0) applyDamage(actor, (actor.poisonDamage || 0.5) * (actor.soaked > 0 ? SOAKED.extra : 1), null); }   // (SOAKED: a poison tick on it ×SOAKED.extra)

        // ── STUN and GLITCH (js/predator.js reads them), and SLEEP (applySleep: a creature's runs with its stun; a follower's is its own): the timers run here ──
        if (actor.stunned > 0) actor.stunned--;
        if (actor.glitched > 0) actor.glitched--;
        if (actor.asleep > 0) actor.asleep--;

        // ── FREEZE (probabilistic defrost) ──
        if (actor.frozen) {
            actor.frozenEscapeChance = Math.min(0.95, (actor.frozenEscapeChance||0.01) + 0.003);
            if (Math.random() < actor.frozenEscapeChance) {
                actor.frozen = false;
                actor.frozenEscapeChance = 0;
            }
        }

        // ── SLOW ── (its speed is scaled each frame, below: tickSlowSpeed)
        if (actor.slowed > 0) actor.slowed--;

        // ── DISORIENT — scrambles movement direction ──
        if (actor.disoriented > 0) {
            actor.disoriented--;
            if (actor.disoriented % 15 === 0) {
                actor.disorientDX = (Math.random()-0.5) * 0.5;
                actor.disorientDY = (Math.random()-0.5) * 0.5;
            }
        }

        // ── TOXIC WEAKENED (smoke bomb power debuff) ──
        if (actor.toxicWeakened > 0) actor.toxicWeakened--;
        if (!(actor.toxicWeakened > 0) && actor.toxicWeakenFactor !== undefined) actor.toxicWeakenFactor = undefined;   // (a card's weakness has its own strength: gone with the time)
    }
    if (part !== "act") {
        // ── SOAKED (applySoak: what an electric, toxic or ice hit and a poison tick do to it) ──
        if (actor.soaked > 0) actor.soaked--;

        // ── DEFENSE SHRED ──
        if (actor.defenseShredded > 0) actor.defenseShredded--;

        // ── SMOKE FORM (toxic evasion) ──
        if (actor.smokeForm > 0) actor.smokeForm--;

        // ── DEFENSE BOOST (core) ──
        if (actor.defenseBoost > 0) actor.defenseBoost--;

        // ── INVULNERABLE (core special) ──
        if (actor.invulnerable > 0) actor.invulnerable--;
    }
}

function updateStatusEffects() {
    actors.forEach(actor => {
        if (actor.dead) return;

        // ── THE TIMED STATUSES (statusTimersStep): in real time, but a card battle's fighters' by its turns ──
        if (!(typeof cardBattleStatusHeld === "function" && cardBattleStatusHeld(actor))) statusTimersStep(actor);
        if ((actor.curled > 0 || actor.curlRest > 0) && typeof rolyTick === "function") rolyTick(actor);   // the roly-poly's CURL and the rest after it (js/rolypoly.js)

        // ── SLOW ──
        // tickSlowSpeed is what actually makes a slow slow anything: it scales
        // moveSpeed from a captured base. Before it existed, slowFactor was
        // written in eight places and read nowhere, so ice, webs and tar traps
        // set a number that no movement code ever looked at.
        tickSlowSpeed(actor);

        // ── SHIELD ──
        if (actor.shielded && actor.shieldAmount <= 0) actor.shielded = false;

        // ── KNOCKBACK VELOCITY — decays each frame, gives smooth animated push ──
        if (actor.kbVX || actor.kbVY) {
            const _kx = actor.x, _ky = actor.y;
            actor.x += actor.kbVX || 0;
            actor.y += actor.kbVY || 0;
            actor.kbVX = (actor.kbVX || 0) * 0.72;
            actor.kbVY = (actor.kbVY || 0) * 0.72;
            if (Math.abs(actor.kbVX) < 0.001) actor.kbVX = 0;
            if (Math.abs(actor.kbVY) < 0.001) actor.kbVY = 0;
            // A push goes as far as the facility's walls let it (facilityConstrain puts a unit back where it was when a wall is in the way).
            if (typeof facilityConstrain === "function") facilityConstrain(actor, _kx, _ky);
            if (typeof techShieldKeep === "function") techShieldKeep(actor, _kx, _ky);   // (nor through a Photonic Shield, an enemy: js/techabilities.js)
        }

        // ── PHYSICAL ATTACK VISUAL TIMERS (follower) ──
        if (actor.fireOrbitTimer  > 0) actor.fireOrbitTimer--;
        if (actor.sparkSurround   > 0) { actor.sparkSurround--; if (actor.sparkSurround <= 0) actor._electricChainTargets = null; }
        if (actor.icicleAttack)        { if (--actor.icicleAttack.timer <= 0) actor.icicleAttack = null; }
        if (actor.fluxAura        > 0) actor.fluxAura--;
        if (actor.corePulse       > 0) actor.corePulse--;

        // ── WILL REGEN ──
        if (typeof actor.currentWill === "number" && actor.stats) {
            if (actor.currentWill < actor.stats.will) {
                actor.currentWill = Math.min(
                    actor.stats.will,
                    actor.currentWill + WILL_REGEN_RATE
                );
            }
        }

        // ── RESONANCE REGEN ──
        if (typeof actor.currentResonance === "number" && actor.stats) {
            if (actor.currentResonance < 100) {
                actor.currentResonance = Math.min(100, actor.currentResonance + 0.05);
            }
        }
    });
}

// Status effect guards are merged into the main applyDamage below

// ─────────────────────────────────────────────────────────
//  FOLLOWER COMBAT DRIVER
//  Called from role movement blocks when in attack range
// ─────────────────────────────────────────────────────────
// The rest after an attack, in frames (the attack's own number, below). EQUIP CARDS (js/cards.js): attack speed x1.5 (+50%) is an attack every 1/1.5 as many frames, x2 (two such cards, +100%) every half. The attack's own frame counts with
// the rest (45 + 1 = 46 frames from one attack to the next), so 46 become 31 (a rest of 30) and, at +100%, 23 (a rest of 22). A follower with no such card rests as it always did.
function followerRest(actor, frames) {
    const k = (typeof equipMult === "function" ? equipMult(actor, "attackSpeed") : 1) * (actor && actor._voltUntil > (typeof frame !== "undefined" ? frame : 0) ? actor._voltAtk || 1 : 1);   // (in a VOLTAGE FIELD, a card attack: faster)
    return k > 0 && k !== 1 ? Math.max(1, Math.round((frames + 1) / k) - 1) : frames;
}
// BURROW STRIKE (the Thermite Burrower's everyday hit): it dives, travels under the floor to an enemy it can see in reach, and erupts beneath it. 2× its plain hit (the plain hit is a quarter of its ATK).
const BURROW_REACH = 4, BURROW_DIVE = 20, BURROW_SPEED = 0.12, BURROW_MULT = 2, BURROW_REST = 90, BURROW_MAX = 120, BURROW_TOUCH = 0.35;   // reach (the technicians'), the dive (frames), speed under the floor (tiles a frame), × its plain hit, the rest after, the longest it travels, how near is beneath
// BURROW STRIKE (the Thermite Burrower's everyday hit; the owner's brief, 2026-11-02, docs/FOLLOWER-COMBAT-REDESIGN.md §2.4): an underground ambush in place of the plain hit. With an enemy in
// reach that it can see, it DIVES (BURROW_DIVE frames), then TRAVELS UNDER THE FLOOR toward it, BURROW_SPEED tiles a frame, and ERUPTS BENEATH IT: the eruption is the hit, BURROW_MULT × its
// plain hit, through the damage system as its main attack. While under the floor it cannot be targeted or hurt (`untargetable`: js/predator.js, js/helpers.js) and a mound of glowing earth
// shows where it is (drawEvolvedFollower). It surfaces where it is if it loses its enemy, meets a wall, travels BURROW_MAX frames, or is told to RETREAT, called to a launcher or thrown. Only
// this form's hit changes: every other technician's plain hit (the Hover Shell's included) is the one it was. From js/npc.js (the technicians' branch); the steps from updateNPC. It lives here, beside the plain hit it stands in for: its rest after an eruption reads attack speed (followerRest) as the plain hit's does.
function _burrowerHit(f) { const d = f && f.evolved ? evolvedDef(f) : null; return !!(d && d.hit === "BURROW STRIKE"); }
// the technicians' branch asks this first (js/npc.js): true when the Burrower's turn is BURROW STRIKE's (it has set off, or it is resting after one); false for any other unit, or with no enemy it can see
function burrowStrikeTry(f, t) {
    if (!_burrowerHit(f) || !t || t.dead) return false;
    if (f._burrow) return true;
    if ((f.attackCooldown || 0) > 0) { f.attackCooldown--; return true; }   // (resting after an eruption: it holds where it surfaced)
    if (Math.hypot(t.x - f.x, t.y - f.y) > BURROW_REACH || (typeof facilitySeesFrom === "function" && !facilitySeesFrom(f.x, f.y, t.x, t.y))) return false;   // (not in reach, or a wall between: it walks as before. It burrows under a low object it sees over)
    const f0 = typeof frame !== "undefined" ? frame : 0;
    f._burrow = { t, phase: "dive", t0: f0, t1: 0 }; f.state = "attack";
    { const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy) || 1; f.dirX = dx / L; f.dirY = dy / L; }
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: f.x, y: f.y, radius: 0.8, color: "#ff8a3a", life: 20 });
    return true;
}
// a frame of BURROW STRIKE (js/npc.js updateNPC, before the unit's own moves): true while it is under way (nothing else moves it), false once it has surfaced
function burrowStep(f) {
    const B = f._burrow; if (!B) return false;
    const f0 = typeof frame !== "undefined" ? frame : 0;
    const surface = rest => { f._burrow = null; f.untargetable = false; f.attackCooldown = typeof followerRest === "function" ? followerRest(f, rest) : rest; if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: f.x, y: f.y, color: "#9a6a3a", radius: 0.5, life: 14 }); return false; };
    if (f.dead) { f._burrow = null; f.untargetable = false; return false; }
    if (f._flight || f._launchLoad || f.returningToCrystal || f.retreatUntil > f0) return surface(BURROW_REST);
    if (B.phase === "dive") { if (f0 - B.t0 >= BURROW_DIVE) { B.phase = "travel"; B.t1 = f0; f.untargetable = true; } return true; }
    const t = B.t;
    if (!t || t.dead || !isHostileTarget(t) || f0 - B.t1 > BURROW_MAX) return surface(Math.round(BURROW_REST / 2));   // (it lost its enemy: up where it is)
    const dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy) || 1e-6;
    if (d <= BURROW_TOUCH) {   // THE ERUPTION, beneath it
        const dmg = ((f.stats && f.stats.attack) || 5) * 0.25 * BURROW_MULT;
        applyElementalDamage(t, dmg, f, f.element || "fire", DMG_HIT_MAIN);   // (its main attack: the plain hit's kind, Piercing for the Burrower: js/damage.js DMG_FORM)
        if (f.perk && typeof PERKS !== "undefined") { const pk = PERKS[f.perk]; if (pk && pk.onDealDamage) pk.onDealDamage(f, dmg); }   // (as the plain hit it stands in for, followerAttack: a Siphon heals on it)
        if (f.currentResonance < 100) f.currentResonance = Math.min(100, f.currentResonance + 2);
        if (typeof elementEffects !== "undefined") { elementEffects.push({ type: "faultSpike", x: t.x, y: t.y, life: 26, maxLife: 26 }); elementEffects.push({ type: "impact", x: t.x, y: t.y, color: "#ff8a3a", radius: 0.9, life: 22 }); }
        if (typeof shake !== "undefined") shake = Math.max(shake || 0, 3);
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "BURROW STRIKE", color: "#ff9a4a", life: 45, vy: -0.06, size: 10 });
        f._sigAt = f0;
        return surface(BURROW_REST);
    }
    const step = Math.min(BURROW_SPEED, d), nx = f.x + dx / d * step, ny = f.y + dy / d * step;
    if (typeof facilityStandOk === "function" && !facilityStandOk(nx, ny)) return surface(Math.round(BURROW_REST / 2));   // (a wall under the floor too: up where it is)
    f.x = nx; f.y = ny; f.dirX = dx / d; f.dirY = dy / d;
    return true;
}
function followerAttack(actor, target) {
    if (!actor || !target || target.dead) return;
    if (typeof followerAltLocked === "function" && followerAltLocked(actor)) return;   // locked on its chosen alternate (js/moves.js): no everyday hit, no card attack, an attack order included
    if (typeof cardAttackHolds === "function" && cardAttackHolds(actor)) { cardAttackTry(actor, target); return; }   // (a card attack set, js/cards.js: it is the primary, and there is no everyday hit between its strikes)
    if (!actor.attackCooldown) actor.attackCooldown = 0;
    if (actor.attackCooldown > 0) { actor.attackCooldown--; return; }

    const element  = actor.element;
    // ITS ELEMENT'S MOVE is an EVOLVED follower's everyday hit; an unevolved one makes the plain hit until its new attacks are designed (build 2026-11-09b; the owner, 2026-11-09: "Unevolved only",
    // "Plain hit for now"; it keeps its element: "the unevolved followers will keep their element")
    const attacks  = element && actor.evolved ? ELEMENT_ATTACKS[element] : null;
    const role     = actor.role || "brawler";
    const hasWill  = actor.currentWill >= WILL_COST_PHYSICAL;

    // ── SNIPER recharge behavior ──
    if (role === "sniper" && !hasWill) {
        // Stop attacking, regen handled in updateStatusEffects
        return;
    }

    // Decide attack tier: its element's physical move when it has the WILL (an evolved follower: above), else the plain hit. NO ELEMENT SPECIAL any more (the owner, 2026-11-07: "I don't think
    // we're gonna have a special attack. It's going to be each [follower] has at max a primary attack and alternate attack and a card special attack and a ultimate
    // ability"): ELEMENT_ATTACKS[el].special is no longer fired by a follower (js/elements.js keeps the functions, unused).
    let attackTier = "normal";
    if (attacks && hasWill) attackTier = "physical";

    // Execute attack
    actor.state = "attack"; actor.attackAnim = 0;
    if (attackTier === "normal") {
        // Plain hit — no aura, no element
        const baseDmg = (actor.stats?.attack||5) * 0.25;
        applyElementalDamage(target, baseDmg, actor, actor.element||null, DMG_HIT_MAIN);   // (its main attack: js/damage.js)
        if (actor.perk) { const pk=PERKS[actor.perk]; if(pk&&pk.onDealDamage) pk.onDealDamage(actor,baseDmg); }
        actor.attackCooldown = followerRest(actor, 45);

    } else if (attackTier === "physical" && attacks.physical) {
        if (actor.evolved === "electroskink" && typeof skinkSwirlStrike === "function") skinkSwirlStrike(actor, target);   // (the Skink's hit is its swirl, one enemy: js/evolution.js; every other follower uses its element's move)
        else if (actor.evolved === "mimic" && typeof mimicShotStrike === "function") mimicShotStrike(actor, target);   // (the Rift Mimic's hit is its shard, shot at the enemy: js/evolution.js)
        else attacks.physical(actor, target);
        actor.currentWill = Math.max(0, actor.currentWill - WILL_COST_PHYSICAL);
        if (actor.perk) { const pk=PERKS[actor.perk]; if(pk&&pk.onDealDamage) pk.onDealDamage(actor, actor.stats?.attack||5); }
        actor.attackCooldown = followerRest(actor, 40);

    }
    if (actor.evolved === "sundew" && typeof sundewNectar === "function") sundewNectar(actor);   // SUNDEW's NECTAR STING fills its stockpile, a quarter a sting (js/evolution.js, build 2026-11-08n)

    // Resonance builds from damage output
    if (actor.currentResonance < 100) {
        actor.currentResonance = Math.min(100, actor.currentResonance + 2);
    }
}
