// ─────────────────────────────────────────────────────────
//  HOLD-TO-INSPECT (the owner, 2026-12-24: "when I'm in a battle or outside of a battle too I see a creature and I hold down on it...
//  it shows me old menu. It says position and info. That stuff needs to be erased... when you long hold press on a creature in a
//  battle it shows an info box. And then when you take your finger off it it goes away. And it will show you all sorts of different
//  information about it. And what statuses it has, what its current role is, and how much energy is attached to it.")
// ─────────────────────────────────────────────────────────
// The old radial ring on a creature (ATTACK/STOW/INFO, ROSTER CARD/RE-ROLL) and on the ground (POSITION/INFO) is gone: js/input.js
// handleLongHold, js/draw.js drawRadialMenu, js/commands.js. Only rubble keeps its ring (THERMITE DRILL — not a creature).
// A hold on a creature, in a card battle (js/cardbattle.js cardBattlePressDown, allies and enemies) or out of one (js/input.js),
// shows this glass box while the finger stays down; release/cancel hides it. pointer-events:none, so nothing operates behind it
// and it steals no press. It refreshes while held, so HP/statuses/energy/dice stay live.
let _holdInfoEl = null, _holdInfoActor = null, _holdInfoTimer = null;
const HOLD_SPECIES = { spinelegged: "SPINE-LEGGED", mollusk: "MOLLUSK", elemental: "ELEMENTAL", drone: "DRONE", jelly: "JELLY", golem: "GOLEM" };
const HOLD_STATUSES = [["burning","BURNING"],["poisoned","POISONED"],["toxicWeakened","POISONED"],["stunned","STUNNED"],["asleep","ASLEEP"],
    ["slowed","SLOWED"],["soaked","SOAKED"],["glitched","GLITCHED"],["defenseShredded","SHREDDED"],["blinded","BLINDED"],["disoriented","DISORIENTED"]];
function holdInfoData(a) {
    if (!a) return null;
    const inBattle = typeof cardBattleActive === "function" && cardBattleActive();
    const name = (typeof unitTypeLabel === "function" && unitTypeLabel(a)) ||
        ((typeof elementWord === "function" ? elementWord(a.element) : String(a.element || "").toUpperCase()) + " " +
         (typeof roleLabel === "function" ? roleLabel(a.role || "brawler") : "")).trim() || "CREATURE";
    const speciesId = typeof equipSubclassOf === "function" ? equipSubclassOf(a) : null;
    const trait = typeof diceTraitOf === "function" ? diceTraitOf(a) : null;
    const statuses = [];
    for (const [k, w] of HOLD_STATUSES) if (a[k] > 0 && statuses.indexOf(w) < 0) statuses.push(w);
    if (a.frozen) statuses.push("FROZEN");
    if (a._cbBlock) statuses.push("BLOCKING");
    if (a._cbTeamShield) statuses.push("SHIELDED");
    const f = typeof frame !== "undefined" ? frame : 0;
    if (a._guardUntil > f) statuses.push("GUARDED");
    if (a._venomUntil > f) statuses.push("VENOM MARK");
    if (a.poisonUntil > f && statuses.indexOf("POISONED") < 0) statuses.push("POISONED");
    const energy = inBattle && typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(a) : [];
    const doing = typeof unitStatus === "function" && unitStatus(a) ? unitStatus(a).text
        : inBattle ? (a.team === "green" ? "IN THE BATTLE" : "ENEMY") : "";
    return {
        name: String(name).toUpperCase(),
        side: a.team === "green" ? "YOURS" : "ENEMY",
        species: speciesId ? (HOLD_SPECIES[speciesId] || speciesId.toUpperCase()) : "UNFORMED",
        element: (typeof elementWord === "function" ? elementWord(a.element) : String(a.element || "").toUpperCase()) || "NO ELEMENT",
        cls: typeof roleLabel === "function" ? roleLabel(a.role || "brawler") : String(a.role || "").toUpperCase(),
        behavior: trait && typeof DICE_TRAITS !== "undefined" && DICE_TRAITS[trait] ? DICE_TRAITS[trait].label : "",
        level: a.level || 1,
        hp: Math.max(0, Math.ceil(a.health || 0)), maxHp: Math.max(1, Math.ceil(a.maxHealth || 1)),
        doing, statuses,
        energy: energy.map(el => (typeof elementWord === "function" ? elementWord(el) : String(el).toUpperCase()) || String(el).toUpperCase()),
        dice: inBattle && typeof diceLiveLabel === "function" ? diceLiveLabel(a) : "",
        ticks: inBattle && typeof diceTicksOf === "function" ? diceTicksOf(a) : 0,
        inBattle,
    };
}
function _holdInfoRender() {
    if (!_holdInfoEl || !_holdInfoActor) return;
    const d = holdInfoData(_holdInfoActor); if (!d) return;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const row = (k, v) => '<div class="hi-row"><span>' + k + '</span><b>' + esc(v) + '</b></div>';
    _holdInfoEl.innerHTML =
        '<div class="hi-head"><div class="hi-name">' + esc(d.name) + '</div><div class="hi-side">' + esc(d.side) + ' · LV ' + d.level + '</div></div>' +
        '<div class="hi-tags">' + [d.species, d.element, d.cls, d.behavior].filter(Boolean).map(t => '<span class="hi-tag">' + esc(t) + '</span>').join("") + '</div>' +
        '<div class="hi-hp"><div class="hi-hpfill" style="width:' + Math.round(100 * d.hp / d.maxHp) + '%"></div><span>HP ' + d.hp + ' / ' + d.maxHp + '</span></div>' +
        (d.doing ? row("ROLE / DOING", d.cls + (d.doing ? " · " + d.doing : "")) : row("ROLE", d.cls)) +
        row("STATUSES", d.statuses.length ? d.statuses.join(" · ") : "NONE") +
        row("ENERGY ATTACHED", d.inBattle ? (d.energy.length ? d.energy.join(" + ") + " (" + d.energy.length + ")" : "NONE") : "— (OUT OF BATTLE)") +
        (d.inBattle ? row("DICE FACE", d.dice || "NOT ROLLED YET") + row("CREATURE INSTINCT", d.ticks + " TICK" + (d.ticks === 1 ? "" : "S")) : "") +
        '<div class="hi-foot">RELEASE TO CLOSE</div>';
}
function holdInfoShow(actor, clientX, clientY) {
    if (!actor || typeof document === "undefined" || !document.body) return false;
    holdInfoHide();
    _holdInfoActor = actor;
    _holdInfoEl = document.createElement("div");
    _holdInfoEl.id = "holdInfo";
    document.body.appendChild(_holdInfoEl);
    _holdInfoRender();
    // Beside the finger, on screen: right of the press, flipped left near the right edge, clamped top/bottom.
    const W = 300, vw = window.innerWidth || 1024, vh = window.innerHeight || 768;
    let x = (clientX || vw / 2) + 28; if (x + W > vw - 12) x = (clientX || vw / 2) - W - 28;
    x = Math.max(12, Math.min(vw - W - 12, x));
    const h = _holdInfoEl.offsetHeight || 300;
    let y = Math.max(12, Math.min(vh - h - 12, (clientY || vh / 2) - h / 2));
    _holdInfoEl.style.left = x + "px"; _holdInfoEl.style.top = y + "px";
    if (typeof setInterval === "function") _holdInfoTimer = setInterval(_holdInfoRender, 250);   // live while held
    return true;
}
function holdInfoHide() {
    if (_holdInfoTimer && typeof clearInterval === "function") clearInterval(_holdInfoTimer);
    _holdInfoTimer = null; _holdInfoActor = null;
    if (_holdInfoEl && _holdInfoEl.remove) _holdInfoEl.remove();
    _holdInfoEl = null;
}
function holdInfoActive() { return !!_holdInfoEl; }
// Safety net: any finger lifting anywhere closes it (the press handlers also hide it on their own release).
if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("pointerup", () => holdInfoHide(), true);
    window.addEventListener("pointercancel", () => holdInfoHide(), true);
}
