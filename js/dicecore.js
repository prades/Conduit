// ─────────────────────────────────────────────────────────
//  DICE CORE — a follower's species die, inspected and tuned in the roster
// ─────────────────────────────────────────────────────────
// THE OWNER, 2026-12-24: "can you make it within the roster in both instances the command and the bottom squad roster? And make it to where
// whenever you pull up that pop up there's a button where it says edit dice shape or inspect dice soul or whatever we called it. Dice core."
// Then: the panel should let you check out a 3D image/model of the die — rotatable/inspectable, icons on faces, not a flat list only.
// THE DESIGN (owner, 2026-12-24, docs/DICE-CORE.md): species-only unique dice (the dice core/soul), no species cards, class cards fine, cards
// stay the main system, one die per creature, EFFECT faces not numbers, roll every two turns, no reroll, basic energy normal, modify outside
// battle, upgrade in battle tied to creature Instinct, milestones from KOs + wins. OWNER 2026-12-24 (build it): the dice feature is
// viewable in battles and the roster — a small picture of the die beside the follower's icon, tap to inspect its mods. Battle slice
// below: scheduled roll end of round 2 then every two turns (wired in js/cardbattle.js), public faces, COIL class payoff / STEADY
// neutral, creature Instinct 3 ticks -> dice upgrade (player opens it from the roster plate and picks by hand — NO auto-select,
// owner 2026-12-24: "the behavior is just the type of dice that you get"), bonus rolls
// stack uncapped. Numbers provisional. Deferred: element feeding, tier-2 dice pack, energy overhaul (docs/DICE-CORE.md).
// The six family dice (docs/DICE-CORE.md): GOLEM d6 stone block (owner 2026-12-24: Igloo Skater, Adobe, Hydra Stone,
// Rotshard are the new golem species; golem takes the d6), spine-leg d8, elemental d8 (the +3 SURGE face lives there),
// mollusk d10 hard shell, jelly d10 soft gel, DRONE d12 gunmetal dodecahedron (expert 2026-12-24: d12 spent on drone,
// programmed redundancy, LOCK-ON signature). Form→family mapping below follows the REAL species table
// (js/cards.js EQUIP_FORM_SUBCLASS) — the earlier provisional body-plan family reading was wrong (corrected 2026-12-24);
// an unevolved follower shows
// an UNFORMED elemental die (its species is not chosen yet).
// SURVIVAL-FACE FORMULA (owner 2026-12-25, expert table): DIE = unique face + COIL (locked, normal strength — NO
// mini-ultimate, owner skipped it: no lucky-d12 PvP swing) + species core (die size-4) + behavior flex (exactly 2).
// Four universal categories everywhere — AGGRESSION / ESCAPE / MOVEMENT / BRACE — species flavor decides what each
// category does (mollusk MOVEMENT = SHED SHELL, elemental BRACE = CHARGE, golem ESCAPE = SETTLE). One editable
// table (DICE_SURVIVAL below) generates every layout; no per-creature hand-tuning. Numbers/tradeoffs provisional.
// OWNER 2026-12-24 (second pass): glass is a hard staple — no old flat look in this panel; nobody has a four-sided die.
// OWNER 2026-12-24 (third pass): "why can't you just use 3JS to make a solid freaking dice and don't make a freaking long skinny one
// either. Use real freaking dice." So the die is a real solid in the game's own Three.js (r128, fetched by js/view3d.js view3dThree, lazy-loaded
// only when the panel opens): a proper cube d6, regular octahedron d8s (spine-leg and elemental the SAME proportions — no stretched
// crystal, no caltrop spikes), and a pentagonal-trapezohedron d10, all chamfer-bevelled like manufactured dice, lit with shadows
// on a glass pedestal, species material + icon texture per face. Drag to rotate, slow idle spin. Icons only, never numerals.
const DICE_FACES = {
    // every die's
    double:  { label: "DOUBLE DAMAGE", note: "Its attack hits twice as hard. Both sides see it coming." },
    power:   { label: "POWER",         note: "Its attacks hit harder." },
    fumble:  { label: "FUMBLE",        note: "Reckless: hits at x0.75 and hurts itself (10% of its max HP, once a round, never below 1 HP). No attack, no recoil." },
    coil:    { label: "COIL \u00b7 CLASS PAYOFF", note: "No stall, no drawback: its class payoff for the round." },
    // THE SPECIES' OWN (docs/DICE-SPECIES-KITS.md, the owner's picks, 2026-12-25; what they do: js/dicekits.js)
    loosebrick:   { label: "LOOSE BRICK",    note: "It throws a piece of itself: 40% more damage, but it takes 25% more." },
    halfburied:   { label: "HALF BURIED",    note: "It sinks into the ground: 20% harder to hit, but it cannot move." },
    groundswell:  { label: "GROUND SWELL",   note: "Where its MOVE stops, every enemy beside it is pushed back 1 hex." },
    newcourse:    { label: "NEW COURSE",     note: "Each hit on it makes the next one 15% weaker, up to 45%." },
    standing:     { label: "STANDING ORDER", note: "Give it the same kind of order as last round, and no stun, slow or push can stop it." },
    carvedin:     { label: "CARVED IN",      note: "A RESONANCE card it plays costs 1 less." },
    bitestep:     { label: "BITE, STEP BACK", note: "After its attack lands, it steps 1 hex away, free." },
    kickleg:      { label: "KICKING LEG",    note: "The first hit on it does nothing, but it loses 8% of its health." },
    threeleg:     { label: "THREE-LEG RUN",  note: "It moves 1 hex farther and ignores slows; 2 farther under half health." },
    spinecage:    { label: "SPINE CAGE",     note: "An enemy beside it does 25% less to it and is pricked back. Hits from afar are full." },
    clawcarapace: { label: "CLAW AND CARAPACE", note: "After its basic attack, it also blocks for the rest of the round." },
    regrow:       { label: "GROWS IT BACK",  note: "It heals 10%." },
    jumpsgap:     { label: "JUMPS THE GAP",  note: "Its attack also hits one enemy beside the target for 30%, in its element." },
    thinsout:     { label: "THINS OUT",      note: "The first attack on it passes through; its own attack does 25% less." },
    landsahead:   { label: "LANDS AHEAD",    note: "Its MOVE is an arrival: past bodies, walls and floor traps." },
    banksfire:    { label: "BANKS THE FIRE", note: "1 energy of its element now, and 1 more at the round's end if nothing hit it. No protection." },
    visitor:      { label: "ANOTHER VISITOR", note: "Its attacks take the element of the last energy put on it." },
    calm:         { label: "CALM FIRST",     note: "If it does not move or attack this round, its Ultimate costs 2 less next round." },
    shutson:      { label: "SHUTS ON IT",    note: "The first enemy to hit it from beside is caught at once: it cannot move until the end of next round." },
    roomdeeper:   { label: "ONE ROOM DEEPER", note: "No single hit takes more than a fifth of its health; its own attacks do half." },
    draghouse:    { label: "DRAGS THE HOUSE", note: "A MOVE of 1 hex also blocks." },
    shutlid:      { label: "SHUT LID",       note: "If it does not attack, it takes 40% less and no bad status gets in." },
    roomfortwo:   { label: "ROOM FOR TWO",   note: "The most hurt ally beside it shelters inside: hits on that ally land on it, 40% weaker." },
    closedearly:  { label: "CLOSED EARLY",   note: "Block cards cost it nothing." },
    dentback:     { label: "DENT COMES BACK", note: "Its attack adds a quarter of the damage it took last round." },
    dentslide:    { label: "DENT AND SLIDE", note: "The first hit does 25% less and slides it 1 hex straight away." },
    pours:        { label: "POURS THROUGH",  note: "Its MOVE can go straight through others." },
    ripples:      { label: "RIPPLES ON",     note: "A third of every hit passes to whoever stands right behind it, friend or enemy." },
    ondisplay:    { label: "ON DISPLAY",     note: "Its attack counts as its own element or the last that hit it, whichever works better." },
    passeson:     { label: "PASSES IT ON",   note: "The next MODIFY card costs 1 less on it, and 1 less on one ally beside it." },
    onetrack:     { label: "ONE TRACK",      note: "30% harder on the same enemy it attacked last time." },
    altitude:     { label: "GAINS ALTITUDE", note: "Attacks from right beside it miss; only attacks from 2 or more hexes away can hit it." },
    docks:        { label: "DOCKS ON",       note: "Its MOVE can go to any free hex beside an ally within 5 hexes." },
    reroute:      { label: "REROUTES POWER", note: "Each energy on it cuts damage by 10%, up to 30%." },
    seenbefore:   { label: "SEEN IT BEFORE", note: "If the last enemy to hit it uses the same kind of attack on it again, that hit does half." },
    nothingwasted:{ label: "NOTHING WASTED", note: "If its attack misses or is blocked, the energy spent on it comes back." },
};
const DICE_FAMILIES = {
    golem:     { label: "GOLEM",     shape: "SOLID D6",   sides: 6,  look: "A solid stone block, chiselled seams. Lands with a thunk, barely rolls — built, heavy, simple.",
                 faces: [], signature: "standing", flaw: "No born ESCAPE or MOVEMENT. Slow, and it does what it was told." },
    mollusk:   { label: "MOLLUSK",   shape: "SOLID D10",  sides: 10, look: "A solid hard-shell d10, nacre spiral-inlaid. Same shape as the jelly's gel, told apart by shell and faces.",
                 faces: [], signature: "roomfortwo", flaw: "BRACE is half its born die, and its best faces ask it to hold back." },
    spineleg:  { label: "SPINE-LEG", shape: "SOLID D8",      sides: 8,  look: "A solid obsidian d8 with bone-tipped points. Fragile and dangerous in the hand.",
                 faces: [], signature: "clawcarapace", flaw: "No born BRACE. It gives up a part to keep the rest; caught, it is fragile." },
    elemental: { label: "ELEMENTAL", shape: "SOLID D8",      sides: 8,  look: "A solid d8 in its element's colour, glowing from inside. You can't pin weather.",
                 faces: [], signature: "visitor", flaw: "It never blocks: its BRACE only gathers energy." },
    jelly:     { label: "JELLY",     shape: "SOLID D10",      sides: 10, look: "A solid gel d10 with bubbles suspended inside. Squashes on landing, wobbles back to shape.",
                 faces: [], signature: "ondisplay", flaw: "It lets things happen to it first. Its low threat grows only as it is hit." },
    drone:     { label: "DRONE",     shape: "SOLID D12",     sides: 12, look: "A solid gunmetal dodecahedron, machined panels and a glowing lens. It does not spike; it executes its program.",
                 faces: [], signature: "seenbefore", flaw: "It follows a rule, and you know the rule: change target, change attack, come from afar." },
};
// form id → dice family, FROM THE REAL SPECIES TABLE (js/cards.js EQUIP_FORM_SUBCLASS; spinelegged → spineleg).
// Counts (31 forms incl. Static Orb aside): spine-legged 5, mollusk 6, elemental 5, drone 5, jelly 3, golem 7. (Manta Ray mollusk -> jelly, owner 2026-12-24; Quillstone spine-legged -> golem, owner 2026-12-25.)
// DRONE d12 (expert 2026-12-24): Static Orb, Rimestar, Divepod, Thermite Burrower, Goo Proxy (owner 2026-12-26).
// Legacy retired forms have no subclass; their mapping stays the old provisional body-plan reading.
const DICE_FORM_FAMILY = {
    igloo: "golem", adobe: "golem", hydrastone: "golem", rotshard: "golem", coralcrab: "golem", quillstone: "golem",   // GOLEM (owner 2026-12-24; Stonepetal moved spine-legged -> golem; Quillstone too, owner 2026-12-25: "quillstone should be a golem")
    sundew: "mollusk", voidstar: "mollusk", hornshell: "mollusk", dustjaw: "mollusk", hammerslug: "mollusk",
    grindstone: "elemental", capstone: "golem", amberlash: "mollusk",   // THE ROCK LINE (the owner, 2026-12-26; docs/ROCK-LINE.md)
    seeper: "spineleg", electroskink: "spineleg", dustfeeler: "spineleg", tidestrider: "spineleg", blightspider: "spineleg",
    maw: "elemental", embercowl: "elemental", thunderhead: "elemental", shrub: "elemental",
    mimic: "jelly", jellyram: "jelly", hovershell: "jelly",   // MANTA RAY mollusk -> jelly (owner 2026-12-24)
    staticorb: "drone", rimestar: "drone", divepod: "drone", thermite: "drone", gooproxy: "drone",   // GOO PROXY jelly -> drone (owner 2026-12-26)
    warden: "mollusk", petal: "mollusk", caldera: "jelly",   // legacy, provisional
    bloom: "elemental", reaver: "elemental", serpent: "elemental", manta: "elemental", halo: "elemental", prism: "elemental", voltring: "elemental",   // legacy, provisional
};
// ── BEHAVIOR TRAITS = THE TYPE OF DICE YOU GET (owner 2026-12-24: behavior styles are headline; "I don't think we need
// to have the auto select thing anymore. The behavior is just the type of dice that you get"). The four behaviors are the
// actual PLAY STYLES (js/commandcenter.js PLAY_STYLES): CAUTIOUS, BALANCED, RECKLESS, TANK. Each rewrites two faces of the
// species die via the SURVIVAL-FACE FORMULA below (owner 2026-12-25): TANK +2 BRACE (+energy on a BRACE roll),
// CAUTIOUS +2 ESCAPE (never DOUBLE), RECKLESS DOUBLE + ONE hurtful FUMBLE, BALANCED STEADY + species primary.
// Unique face + COIL locked at normal strength (NO mini-ultimate — owner skipped it); flaw bends,
// never breaks. There is NO auto-select anywhere: upgrades are picked by hand, the trait only decides the die.
const DICE_TRAITS = {
    tank:       { label: "TANK",       read: "stands and braces — +2 BRACE faces, and a BRACE roll gains energy", svg: '<path d="M12 3 L19 5.5 V11 C19 16 15.8 19.4 12 21 C8.2 19.4 5 16 5 11 V5.5 Z"/>' },
    cautious:   { label: "CAUTIOUS",   read: "isn't there — +2 ESCAPE faces, never DOUBLE DAMAGE", svg: '<path d="M2.5 12 C5.5 6.5 9 4.5 12 4.5 C15 4.5 18.5 6.5 21.5 12 C18.5 17.5 15 19.5 12 19.5 C9 19.5 5.5 17.5 2.5 12 Z"/><circle cx="12" cy="12" r="3.2"/>' },
    reckless:   { label: "RECKLESS",   read: "hits harder, one hurtful FUMBLE — x0.75 and it hurts itself", svg: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M13 4 L10.5 9 L14 12.5 L10 20"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/><circle cx="16.5" cy="16.5" r="1.1" fill="currentColor"/>' },
    balanced:   { label: "BALANCED",   read: "patient — its species' own quiet face, plus one more of its first colour", svg: '<path d="M3 15 H21"/><circle cx="12" cy="8" r="2.6"/><path d="M6 19.5 H18"/>' },
};
// ── THE SURVIVAL-FACE FORMULA (owner 2026-12-25) ──
// Edit THIS table to retune the game: core counts = born identity, flavor = what a category means for that species
// (arrays cycle when a category repeats), primary = BALANCED's duplicate. Behavior flex is standardized below.
const DICE_CATEGORIES = {
    aggression: { label: "AGGRESSION", color: "#ff5a4e", svg: '<path d="M5 19 L17 7 M13 5 H19 V11 M6 13 L11 18"/>' },
    escape:     { label: "ESCAPE",     color: "#37d5e8", svg: '<path d="M3 12 C7 6 17 6 21 12 C17 18 7 18 3 12 Z"/><circle cx="12" cy="12" r="3"/>' },
    movement:   { label: "MOVEMENT",   color: "#62e884", svg: '<path d="M4 6 L10 12 L4 18 M11 6 L17 12 L11 18"/>' },
    brace:      { label: "BRACE",      color: "#ffb84d", svg: '<path d="M12 3 L19 5.5 V11 C19 16 15.8 19.4 12 21 C8.2 19.4 5 16 5 11 V5.5 Z"/>' },
    core:       { label: "CORE",       color: "#ffd97a", svg: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>' },
};
const DICE_SURVIVAL = {
    golem:     { primary: "brace",      core: { aggression: 1, escape: 0, movement: 0, brace: 1 }, empty: "carvedin",
                 flavor: { aggression: ["loosebrick"], escape: ["halfburied"], movement: ["groundswell"], brace: ["newcourse"] } },
    spineleg:  { primary: "aggression", core: { aggression: 2, escape: 1, movement: 1, brace: 0 }, empty: "regrow",
                 flavor: { aggression: ["bitestep"], escape: ["kickleg"], movement: ["threeleg"], brace: ["spinecage"] } },
    elemental: { primary: "escape",     core: { aggression: 1, escape: 1, movement: 1, brace: 1 }, empty: "calm",
                 flavor: { aggression: ["jumpsgap"], escape: ["thinsout"], movement: ["landsahead"], brace: ["banksfire"] } },
    mollusk:   { primary: "brace",      core: { aggression: 1, escape: 1, movement: 1, brace: 3 }, empty: "closedearly",
                 flavor: { aggression: ["shutson"], escape: ["roomdeeper"], movement: ["draghouse"], brace: ["shutlid"] } },
    jelly:     { primary: "escape",     core: { aggression: 1, escape: 2, movement: 1, brace: 2 }, empty: "passeson",
                 flavor: { aggression: ["dentback"], escape: ["dentslide"], movement: ["pours"], brace: ["ripples"] } },
    drone:     { primary: "aggression", core: { aggression: 3, escape: 1, movement: 2, brace: 2 }, empty: "nothingwasted",
                 flavor: { aggression: ["onetrack"], escape: ["altitude"], movement: ["docks"], brace: ["reroute"] } },
};   // (empty: the face BALANCED carries in STEADY's place, the owner, 2026-12-25: "BALANCED only", "different for each")
function diceCategoryOf(face, famId) {
    if (face === "double" || face === "fumble") return "aggression";
    if (face === "coil") return "core";
    const S = DICE_SURVIVAL[famId];
    if (S) for (const cat of Object.keys(S.flavor)) if (S.flavor[cat].includes(face)) return cat;
    return "core";   // its empty face, and the species' unique face: just another face (owner 2026-12-25, no mini-ultimate)
}
function diceFaceColor(face, famId) { return DICE_CATEGORIES[diceCategoryOf(face, famId)].color; }
function _diceFlavorFace(famId, cat, occurrence) {
    const arr = DICE_SURVIVAL[famId].flavor[cat];
    return arr[occurrence % arr.length];
}
function diceFormulaFaces(famId, trait) {
    const S = DICE_SURVIVAL[famId], faces = [], seen = {};
    const addCat = cat => { const k = seen[cat] || 0; seen[cat] = k + 1; faces.push(_diceFlavorFace(famId, cat, k)); };
    for (const cat of ["aggression", "escape", "movement", "brace"]) for (let i = 0; i < S.core[cat]; i++) addCat(cat);
    if (trait === "tank") { addCat("brace"); addCat("brace"); }
    else if (trait === "cautious") { addCat("escape"); addCat("escape"); }
    else if (trait === "reckless") { faces.push("double", "fumble"); }
    else { faces.push(S.empty); addCat(S.primary); }   // BALANCED: its species' empty face (never the one an upgrade or an edit takes)
    faces.push("coil", DICE_FAMILIES[famId].signature);
    return faces;
}
const DICE_TRAIT_LAYOUTS = {};
for (const famId of Object.keys(DICE_SURVIVAL)) {
    DICE_TRAIT_LAYOUTS[famId] = {};
    for (const trait of ["tank", "cautious", "reckless", "balanced"]) DICE_TRAIT_LAYOUTS[famId][trait] = diceFormulaFaces(famId, trait);
    DICE_FAMILIES[famId].faces = DICE_TRAIT_LAYOUTS[famId].balanced.slice();
}
// which behavior a follower carries: its PLAY STYLE is the trait (owner correction 2026-12-24 — the four behaviors are the
// play styles CAUTIOUS / BALANCED / RECKLESS / TANK, js/commandcenter.js PLAY_STYLES ids defensive/balanced/aggressive/tank).
// An explicit diceTrait/behaviorTrait (tank/cautious/reckless/balanced) wins. No play style picked: BALANCED, as the roster
// and the battle take it (the owner, 2026-12-25: "BALANCED everywhere"; until then its personality gave it a die the roster
// did not name). A ROBOT's form has no play style for anyone to pick, so it is BALANCED (the owner, the same day: "Make
// robots BALANCED too"). Personality gives no die.
function diceTraitOf(u) {
    const t = u && (u.diceTrait || u.behaviorTrait);
    if (t && DICE_TRAITS[t]) return t;
    const ps = u && u.playStyle;
    if (ps === "defensive") return "cautious";   // roster label CAUTIOUS
    if (ps === "tank") return "tank";
    if (ps === "aggressive") return "reckless";   // roster label RECKLESS
    return "balanced";   // (picked, or none picked)
}
function diceBehaviourOf(u) { return diceTraitOf(u); }   // (old name, kept for callers/tests; the trait is the die type now)
// the die a follower carries: family shape/signature, the TRAIT layout's faces,
// its COIL count. Pure data — battle and panel read this.
// the form whose body plan picks the die: its evolved form; a robot egg's destined form (circuitEggOf, js/circuit.js —
// ignoring it made every robot egg an elemental d8, owner playtest 2026-12-24 "it's all d8s"); or, unevolved with an
// element already set, that element+role's current (non-legacy) form. No form at all = UNFORMED elemental d8.
function diceFormOf(a) {
    if (!a) return null;
    if (a.evolved && DICE_FORM_FAMILY[a.evolved]) return a.evolved;
    if (a.circuitEggOf && DICE_FORM_FAMILY[a.circuitEggOf]) return a.circuitEggOf;
    if (a.element && a.element !== "none" && a.role && typeof EVOLUTIONS !== "undefined") {
        for (const id of Object.keys(EVOLUTIONS)) { const d = EVOLUTIONS[id];
            if (d && !d.legacy && !d.aside && d.element === a.element && d.role === a.role && DICE_FORM_FAMILY[id]) return id; }
    }
    return null;
}
function diceCoreOf(a) {
    const form = diceFormOf(a);
    const famId = (form && DICE_FORM_FAMILY[form]) || "elemental";
    const fam = DICE_FAMILIES[famId], trait = diceTraitOf(a);
    const faces = DICE_TRAIT_LAYOUTS[famId][trait].slice();
    return { family: famId, fam, trait, faces, coils: faces.filter(f => f === "coil").length,
             unformed: !form, form };
}
// (THE TUNING SWAP, a face weighted twice from the panel, REMOVED 2026-12-25: the owner, "Remove it"; a follower's species and behaviour decide its die. An old save's swap is not read.)
// THE GLASS GEMS for the behaviours and the categories (js/icons.js; the owner, 2026-12-25: "Give me some juicier icons"): which icon, in which colour; the thin line drawings where there is none.
// The dice's own faces keep their engraved glyphs (the owner: "confirmed fine"). Which icon each has is the agent's, PROVISIONAL
const DICE_TRAIT_GEM = { tank: ["shield", "#7fb8ff"], cautious: ["eye", "#4dffc0"], reckless: ["burst", "#ff7a3d"], balanced: ["scales", "#ffd84a"] };
// its own die's picture in a button, in place of the ◆ (only in glass)
function diceIconInto(btn, a) {
    if (typeof glassOn !== "function" || !glassOn() || typeof document === "undefined") return; const c = document.createElement("canvas"); c.width = c.height = 96; c.className = "dc-btn-die";
    try { _diceIcon(c.getContext("2d"), a, DICE_FAMILIES[diceCoreOf(a).family].signature); } catch (e) { return; }
    btn.textContent = String(btn.textContent).replace(/^\u25c6\s*/, ""); btn.insertBefore(c, btn.firstChild);
}
// (the five kinds of face: animals from the cards' library since 2026-12-26, js/cardicons.js DICE_ICON_SOURCE; the owner, of the swords, wing, arrows, shield and hexagon before them: "I don't like any of those")
const DICE_CAT_GEM = { aggression: ["dice:aggression", "#ff5a4e"], escape: ["dice:escape", "#37d5e8"], movement: ["dice:movement", "#62e884"], brace: ["dice:brace", "#ffb84d"], core: ["dice:core", "#ffd97a"] };
function _diceGem(g, px) { return g && typeof glassOn === "function" && glassOn() && typeof iconSVG === "function" ? iconSVG(g[0], g[1], px) || symbolSVG(g[0], g[1], px) : ""; }
// the trait badge: glyph (+ word unless glyphOnly) in strong glass. Creature card (word, under the name), battle
// mini-roster (glyph bottom-left; the die stays bottom-right), inspect header. Enemy trait is public (pin, js/cardbattle.js).
function diceTraitBadge(a, cls, glyphOnly) {
    if (typeof document === "undefined" || !a) return null;
    const trait = diceTraitOf(a), T = DICE_TRAITS[trait];
    const b = document.createElement("span");
    b.className = "dice-trait trait-" + trait + (cls ? " " + cls : "");
    b.title = T.label + " — " + T.read;
    b.setAttribute("aria-label", b.title);
    b.innerHTML = (_diceGem(DICE_TRAIT_GEM[trait], 18) || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + T.svg + "</svg>") +
        (glyphOnly ? "" : "<b>" + T.label + "</b>");
    return b;
}

// ── THE SOLID DIE: real dice proportions (owner 2026-12-24, third pass) ──
// d6 = cube, d8 = regular octahedron (spine-leg AND elemental, identical proportions — no long skinny crystal),
// d10 = pentagonal trapezohedron (ten kite faces). Every die is roughly as tall as it is wide, like a manufactured die.
function _diceGeom(famId) {
    if (famId === "golem") {   // the stone block cube
        const v = [], h = 0.78;
        for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x * h, y * h, z * h]);
        return { v, f: [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]], bevel: 0.11 };
    }
    if (famId === "drone") {   // a true d12: pentagonal dodecahedron, chunky (expert 2026-12-24)
        const v = [[-0.62,-0.62,-0.62],[-0.62,-0.62,0.62],[-0.62,0.62,-0.62],[-0.62,0.62,0.62],[0.62,-0.62,-0.62],[0.62,-0.62,0.62],[0.62,0.62,-0.62],[0.62,0.62,0.62],[0,-1.0032,-0.3832],[0,-1.0032,0.3832],[0,1.0032,-0.3832],[0,1.0032,0.3832],[-0.3832,0,-1.0032],[-0.3832,0,1.0032],[0.3832,0,-1.0032],[0.3832,0,1.0032],[-1.0032,-0.3832,0],[-1.0032,0.3832,0],[1.0032,-0.3832,0],[1.0032,0.3832,0]];
        return { v, f: [[4,8,0,12,14],[1,9,5,15,13],[14,12,2,10,6],[13,15,7,11,3],[8,9,1,16,0],[2,17,3,11,10],[9,8,4,18,5],[7,19,6,10,11],[0,16,17,2,12],[16,1,13,3,17],[18,4,14,6,19],[5,18,19,7,15]], bevel: 0.1 };
    }
    if (famId === "jelly" || famId === "mollusk") {   // a true d10: jelly soft gel / mollusk hard shell, same shape: two apexes, two rings of five — squat and solid, NEVER a pyramid/d4
        const v = [[0, 1.04, 0], [0, -1.04, 0]];
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; v.push([Math.cos(a), 0.40, Math.sin(a)]); }
        for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 5 * Math.PI * 2; v.push([Math.cos(a), -0.40, Math.sin(a)]); }
        const f = [];
        for (let k = 0; k < 5; k++) f.push([0, 2 + k, 7 + k, 2 + (k + 1) % 5]);
        for (let k = 0; k < 5; k++) f.push([1, 7 + (k + 1) % 5, 2 + (k + 1) % 5, 7 + k]);
        return { v, f, bevel: 0.09 };
    }
    // spine-leg and elemental: the regular octahedron, one radius on every axis
    const r = 1.06;
    const v = [[0, r, 0], [0, -r, 0], [r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]];
    return { v, f: [[0,2,3],[0,3,4],[0,4,5],[0,5,2],[1,3,2],[1,4,3],[1,5,4],[1,2,5]], bevel: 0.12 };
}
const _DICE_TINT = { golem: [168, 152, 132], mollusk: [232, 220, 196], spineleg: [120, 130, 160], elemental: null, jelly: [140, 230, 220], drone: [150, 170, 196] };   // elemental: the follower's element colour
function _diceHexRgb(hex) { const n = parseInt(String(hex || "#8fe3ff").replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function _diceCss(rgb, a) { return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (a == null ? 1 : a) + ")"; }
function _diceShade(rgb, k) { return rgb.map(m => Math.max(0, Math.min(255, Math.round(m * k)))); }
function _diceMix(rgb, other, k) { return rgb.map((m, i) => Math.round(m + (other[i] - m) * k)); }
// a face's icon, drawn as line-work at (x, y) with radius r — icons only, never numerals
// the species' own faces borrow the drawn marks nearest in meaning (PROVISIONAL, no new art: the owner's to change)
const DICE_GLYPH_OF = { loosebrick: "flurry", halfburied: "settle", groundswell: "burst", newcourse: "stack", standing: "standing", carvedin: "carved", bitestep: "bite", kickleg: "autotomy", threeleg: "stride", spinecage: "cage", clawcarapace: "shell",
    regrow: "plus", jumpsgap: "overcharge", thinsout: "phase", landsahead: "land", banksfire: "charge", visitor: "visitor", calm: "wobble", shutson: "drawin", roomdeeper: "rooms", draghouse: "drag", shutlid: "block", roomfortwo: "two", closedearly: "settle",
    dentback: "absorb", dentslide: "slide", pours: "wobble", ripples: "ripples", ondisplay: "visitor", passeson: "pass", onetrack: "lockon", altitude: "up", docks: "dock", reroute: "overcharge", seenbefore: "eye", nothingwasted: "pass" };
function _diceGlyph(g, face, x, y, r, col) {
    face = DICE_GLYPH_OF[face] || face;
    g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = Math.max(1.4, r * 0.16); g.lineCap = "round"; g.lineJoin = "round";
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1 * r, y1 * r); g.lineTo(x2 * r, y2 * r); g.stroke(); };
    const circ = (cx, cy, cr, fill) => { g.beginPath(); g.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2); fill ? g.fill() : g.stroke(); };
    if (face === "block" || face === "shell") { g.beginPath(); g.moveTo(0, -0.85 * r); g.quadraticCurveTo(0.75 * r, -0.6 * r, 0.7 * r, 0.05 * r); g.quadraticCurveTo(0.65 * r, 0.65 * r, 0, 0.9 * r); g.quadraticCurveTo(-0.65 * r, 0.65 * r, -0.7 * r, 0.05 * r); g.quadraticCurveTo(-0.75 * r, -0.6 * r, 0, -0.85 * r); g.stroke(); if (face === "shell") { circ(0, 0.05, 0.34); circ(0, 0.05, 0.14); } }
    else if (face === "drawin") { circ(0, 0, 0.72); circ(0, 0, 0.42); circ(0, 0, 0.13, true); }
    else if (face === "steady") { line(-0.8, 0.15, 0.8, 0.15); circ(0, -0.35, 0.16, true); }
    else if (face === "double") { line(-0.55, 0.8, 0.05, -0.85); line(0.1, 0.8, 0.7, -0.85); }
    else if (face === "power") { line(-0.35, 0.85, 0.45, -0.85); }
    else if (face === "pierce") { line(-0.8, 0.8, 0.75, -0.75); line(0.25, -0.8, 0.8, -0.8); line(0.8, -0.8, 0.8, -0.25); circ(-0.15, 0.15, 0.42); }
    else if (face === "stride") { for (const o of [-0.45, 0.15]) { line(o - 0.3, -0.6, o + 0.25, 0); line(o + 0.25, 0, o - 0.3, 0.6); } }
    else if (face === "flurry") { for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) line(0, 0.75, Math.sin(a) * 1.05, 0.75 - Math.cos(a) * 1.5); }
    else if (face === "coil") { circ(0, 0.18, 0.62); circ(0, 0.18, 0.38); circ(0, 0.18, 0.15, true); line(0.35, -0.35, 0.72, -0.85); }   // COIL: wound rings, head up
    else if (face === "phase") { g.setLineDash([r * 0.22, r * 0.18]); circ(0, 0, 0.68); g.setLineDash([]); circ(0, 0, 0.2, true); }
    else if (face === "charge" || face === "surge") { const bolt = ox => { g.beginPath(); g.moveTo((ox + 0.18) * r, -0.85 * r); g.lineTo((ox - 0.28) * r, 0.12 * r); g.lineTo((ox + 0.02) * r, 0.12 * r); g.lineTo((ox - 0.18) * r, 0.85 * r); g.lineTo((ox + 0.3) * r, -0.1 * r); g.lineTo((ox) * r, -0.1 * r); g.closePath(); g.fill(); };
        if (face === "charge") bolt(0); else { bolt(-0.48); bolt(0); bolt(0.48); } }
    else if (face === "burst") { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; line(Math.cos(a) * 0.3, Math.sin(a) * 0.3, Math.cos(a) * 0.85, Math.sin(a) * 0.85); } circ(0, 0, 0.18, true); }
    else if (face === "absorb") { g.beginPath(); g.moveTo(0, -0.9 * r); g.quadraticCurveTo(0.72 * r, 0.05 * r, 0.55 * r, 0.45 * r); g.quadraticCurveTo(0.38 * r, 0.88 * r, 0, 0.88 * r); g.quadraticCurveTo(-0.38 * r, 0.88 * r, -0.55 * r, 0.45 * r); g.quadraticCurveTo(-0.72 * r, 0.05 * r, 0, -0.9 * r); g.stroke(); circ(0, 0.32, 0.16, true); }
    else if (face === "wobble") { g.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24, px = (-0.85 + t * 1.7) * r, py = Math.sin(t * Math.PI * 3) * 0.42 * r; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    else if (face === "sting") { g.beginPath(); g.arc(0, -0.1 * r, 0.68 * r, Math.PI, 0); g.stroke(); for (const o of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(o * r, -0.08 * r); g.quadraticCurveTo((o + 0.22) * r, 0.4 * r, o * r, 0.85 * r); g.stroke(); } }
    else if (face === "lockon") { circ(0, 0, 0.62); circ(0, 0, 0.3); circ(0, 0, 0.11, true); line(0, -0.9, 0, -0.5); line(0, 0.5, 0, 0.9); line(-0.9, 0, -0.5, 0); line(0.5, 0, 0.9, 0); }
    else if (face === "anchor") { circ(0, -0.62, 0.2); line(0, -0.42, 0, 0.72); line(-0.42, -0.18, 0.42, -0.18); g.beginPath(); g.arc(0, 0.18, 0.62, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); line(-0.62, 0.32, -0.82, 0.05); line(0.62, 0.32, 0.82, 0.05); }
    else if (face === "fumble") { line(-0.55, -0.7, 0.1, 0.1); line(0.1, 0.1, -0.25, 0.8); circ(0.45, 0.55, 0.18, true); }
    else if (face === "settle" || face === "retract" || face === "moltguard") { g.beginPath(); g.arc(0, 0.25 * r, 0.75 * r, Math.PI, 0); g.stroke(); line(-0.85, 0.55, 0.85, 0.55); }
    else if (face === "shift" || face === "shedshell" || face === "drift" || face === "driftfront") { for (const o of [-0.45, 0.15]) { line(o - 0.3, -0.6, o + 0.25, 0); line(o + 0.25, 0, o - 0.3, 0.6); } }
    else if (face === "autotomy" || face === "evade") { g.setLineDash([r * 0.22, r * 0.18]); circ(0, 0, 0.68); g.setLineDash([]); circ(0, 0, 0.2, true); }
    else if (face === "overcharge") { line(-0.2, -0.85, -0.45, 0.1); line(-0.45, 0.1, -0.05, 0.1); line(-0.05, 0.1, -0.3, 0.85); line(0.35, -0.85, 0.1, 0.1); line(0.1, 0.1, 0.5, 0.1); line(0.5, 0.1, 0.25, 0.85); }
    else if (face === "venombite" || face === "stinghit") { line(-0.35, 0.85, 0.45, -0.85); circ(0.45, 0.55, 0.16, true); }
    else if (face === "stack") { for (const q of [-0.55, 0, 0.55]) line(-0.7, q, 0.7, q); }
    else if (face === "standing") { line(-0.6, 0.8, 0.6, 0.8); line(0, 0.8, 0, -0.2); circ(0, -0.52, 0.3); }
    else if (face === "carved") { g.strokeRect(-0.62 * r, -0.8 * r, 1.24 * r, 1.6 * r); line(-0.3, -0.35, 0.3, -0.35); line(-0.3, 0.05, 0.3, 0.05); line(-0.3, 0.45, 0.1, 0.45); }
    else if (face === "bite") { line(-0.75, -0.6, -0.1, 0.05); line(-0.1, 0.05, -0.75, 0.7); line(0.2, 0.05, 0.85, 0.05); line(0.55, -0.25, 0.85, 0.05); line(0.55, 0.35, 0.85, 0.05); }
    else if (face === "cage") { circ(0, 0, 0.36); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; line(Math.cos(a) * 0.5, Math.sin(a) * 0.5, Math.cos(a) * 0.9, Math.sin(a) * 0.9); } }
    else if (face === "plus") { line(0, -0.7, 0, 0.7); line(-0.7, 0, 0.7, 0); }
    else if (face === "land") { g.setLineDash([r * 0.2, r * 0.16]); g.beginPath(); g.arc(0, 0.5 * r, 0.7 * r, Math.PI, 0); g.stroke(); g.setLineDash([]); circ(0.7, 0.55, 0.2, true); }
    else if (face === "visitor") { circ(0, 0, 0.72); circ(0.12, -0.08, 0.3, true); }
    else if (face === "rooms") { circ(0, 0, 0.78); circ(0.1, 0.08, 0.5); circ(0.18, 0.14, 0.22, true); }
    else if (face === "drag") { g.beginPath(); g.arc(0.2 * r, 0.1 * r, 0.5 * r, Math.PI, 0); g.stroke(); line(-0.3, 0.1, 0.7, 0.1); line(-0.9, 0.5, 0.7, 0.5); }
    else if (face === "two") { circ(-0.28, 0, 0.5); circ(0.38, 0.12, 0.28, true); }
    else if (face === "slide") { circ(-0.35, 0, 0.4); line(0.25, -0.3, 0.8, -0.3); line(0.25, 0, 0.9, 0); line(0.25, 0.3, 0.8, 0.3); }
    else if (face === "ripples") { for (const q of [0.3, 0.6, 0.9]) { g.beginPath(); g.arc(-0.5 * r, 0, q * 1.3 * r, -0.7, 0.7); g.stroke(); } }
    else if (face === "pass") { circ(-0.45, 0, 0.26, true); line(-0.1, 0, 0.8, 0); line(0.45, -0.35, 0.8, 0); line(0.45, 0.35, 0.8, 0); }
    else if (face === "up") { line(0, 0.8, 0, -0.75); line(-0.45, -0.3, 0, -0.75); line(0.45, -0.3, 0, -0.75); }
    else if (face === "dock") { circ(-0.35, 0, 0.36); circ(0.35, 0, 0.36); }
    else if (face === "eye") { g.beginPath(); g.moveTo(-0.85 * r, 0); g.quadraticCurveTo(0, -0.85 * r, 0.85 * r, 0); g.quadraticCurveTo(0, 0.85 * r, -0.85 * r, 0); g.stroke(); circ(0, 0, 0.24, true); }
    else circ(0, 0, 0.4);
    g.restore();
}
// one face's texture: species material, an engraved medallion ring, the effect icon. Painted once per face per panel.
function _diceFaceTexture(THREE, famId, face, tint, seed) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    const pal = famId === "drone" ? { hi: [118, 134, 156], mid: [62, 76, 96], lo: [26, 34, 48], glyph: "#eaf4ff", ring: "rgba(190,220,255,0.55)" }
        : famId === "golem" ? { hi: [196, 182, 160], mid: [150, 134, 112], lo: [96, 84, 68], glyph: "#2e261c", ring: "rgba(46,38,28,0.6)" }
        : famId === "mollusk" ? { hi: [250, 240, 216], mid: [232, 214, 178], lo: [188, 158, 116], glyph: "#5b4632", ring: "rgba(122,90,54,0.55)" }
        : famId === "spineleg" ? { hi: [62, 74, 104], mid: [30, 38, 58], lo: [10, 13, 24], glyph: "#ffffff", ring: "rgba(190,210,255,0.5)" }
        : famId === "jelly" ? { hi: [176, 248, 234], mid: [72, 205, 190], lo: [20, 130, 140], glyph: "#ffffff", ring: "rgba(255,255,255,0.55)" }
        : { hi: _diceMix(tint, [255, 255, 255], 0.22), mid: _diceShade(tint, 0.78), lo: _diceShade(tint, 0.38), glyph: (tint[0] * 0.3 + tint[1] * 0.59 + tint[2] * 0.11) > 165 ? "#14213d" : "#ffffff", ring: "rgba(20,33,61,0.4)" };
    const grad = g.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, _diceCss(pal.hi)); grad.addColorStop(0.5, _diceCss(pal.mid)); grad.addColorStop(1, _diceCss(pal.lo));
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    const rnd = k => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    if (famId === "drone") {   // machined gunmetal panels: seams, rivets, vents; LOCK-ON face a glowing lens
        g.strokeStyle = "rgba(8,12,20,0.65)"; g.lineWidth = 5; g.strokeRect(10, 10, 236, 236);
        g.lineWidth = 3; g.beginPath(); g.moveTo(10, 86); g.lineTo(246, 86); g.moveTo(170, 10); g.lineTo(170, 246); g.stroke();
        g.fillStyle = "rgba(220,238,255,0.75)";
        for (const [rx, ry] of [[24,24],[232,24],[24,232],[232,232],[182,24],[24,98]]) { g.beginPath(); g.arc(rx, ry, 4, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = "rgba(190,220,255,0.4)"; g.lineWidth = 4;
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(26, 200 + k * 14); g.lineTo(96, 200 + k * 14); g.stroke(); }
        if (face === "lockon") { const lens = g.createRadialGradient(128, 128, 4, 128, 128, 74);
            lens.addColorStop(0, "rgba(255,255,255,0.95)"); lens.addColorStop(0.35, "rgba(140,220,255,0.65)"); lens.addColorStop(1, "rgba(20,60,110,0.1)");
            g.fillStyle = lens; g.beginPath(); g.arc(128, 128, 74, 0, Math.PI * 2); g.fill(); }
    } else if (famId === "golem") {   // chiselled stone: seams, cracks, grit
        g.strokeStyle = "rgba(52,42,30,0.5)"; g.lineWidth = 4;
        g.strokeRect(14, 14, 228, 228);
        g.lineWidth = 2.5; g.beginPath();
        g.moveTo(20, 70); g.lineTo(80, 96); g.lineTo(118, 84); g.moveTo(236, 180); g.lineTo(178, 158); g.lineTo(150, 186);
        g.moveTo(60, 236); g.lineTo(88, 190); g.stroke();
        for (let k = 0; k < 130; k++) { g.fillStyle = "rgba(40,32,22," + (0.08 + rnd(k) * 0.2) + ")"; g.beginPath(); g.arc(rnd(k + 7) * 256, rnd(k + 31) * 256, 1 + rnd(k + 3) * 2.4, 0, Math.PI * 2); g.fill(); }
    } else if (famId === "mollusk") {   // nacre spiral inlay
        g.strokeStyle = "rgba(150,110,70,0.4)"; g.lineWidth = 3;
        for (const rr of [86, 66, 47]) { g.beginPath(); g.arc(128, 128, rr, 0.4, Math.PI * 1.8); g.stroke(); }
        g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 10;
        g.beginPath(); g.moveTo(-20, 70); g.quadraticCurveTo(128, 10, 276, 60); g.stroke();
    } else if (famId === "spineleg") {   // obsidian speckle + a bone-dust sheen
        for (let k = 0; k < 90; k++) { g.fillStyle = "rgba(200,218,255," + (0.05 + rnd(k) * 0.16) + ")"; g.beginPath(); g.arc(rnd(k + 40) * 256, rnd(k + 80) * 256, 1 + rnd(k + 9) * 2.2, 0, Math.PI * 2); g.fill(); }
    } else if (famId === "jelly") {   // bubbles in the gel
        for (let k = 0; k < 26; k++) { const bx = rnd(k) * 256, by = rnd(k + 30) * 256, br = 3 + rnd(k + 60) * 11;
            g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,0.16)"; g.fill();
            g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1.6; g.stroke();
            g.beginPath(); g.arc(bx - br * 0.35, by - br * 0.35, br * 0.26, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,0.8)"; g.fill(); }
    } else {   // elemental: lit from inside
        const core = g.createRadialGradient(128, 128, 6, 128, 128, 150);
        core.addColorStop(0, "rgba(255,255,255,0.75)"); core.addColorStop(0.4, _diceCss(tint, 0.35)); core.addColorStop(1, "rgba(0,0,0,0.18)");
        g.fillStyle = core; g.fillRect(0, 0, 256, 256);
    }
    // engraved medallion + icon (COIL gold, signature ringed brighter)
    g.beginPath(); g.arc(128, 128, 72, 0, Math.PI * 2); g.strokeStyle = pal.ring; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.arc(128, 128, 65, 0, Math.PI * 2); g.strokeStyle = "rgba(0,0,0,0.22)"; g.lineWidth = 3; g.stroke();
    _diceGlyph(g, face, 130, 132, 47, "rgba(0,0,0,0.45)");
    _diceGlyph(g, face, 128, 128, 47, face === "coil" ? "#ffd97a" : pal.glyph);
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
}
// chamfered solid geometry: each original face inset toward its centroid, bevel strips along every edge, a small
// polygon closing every vertex — the way a real die is cut. Material groups: one per face, last group is the bevel.
function _diceSolidGeometry(THREE, geo) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cenOf = pts => [0, 1, 2].map(m => pts.reduce((t, p) => t + p[m], 0) / pts.length);
    const inset = geo.f.map(face => {
        const pts = face.map(i => geo.v[i]), cen = cenOf(pts);
        return pts.map(p => p.map((m, k) => m + (cen[k] - m) * geo.bevel));
    });
    const pos = [], nor = [], uv = [], groups = [];
    const addPoly = (pts, mat, uvs) => {
        let order = pts.map((_, k) => k);
        const cen = cenOf(pts);
        let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
        if (dot(n, cen) < 0) { order = order.slice().reverse(); n = n.map(m => -m); }
        const start = pos.length / 3;
        for (let k = 1; k + 1 < pts.length; k++) for (const idx of [order[0], order[k], order[k + 1]]) {
            pos.push(pts[idx][0], pts[idx][1], pts[idx][2]);
            nor.push(n[0], n[1], n[2]);
            const t = uvs ? uvs[idx] : [0.5, 0.5]; uv.push(t[0], t[1]);
        }
        groups.push({ start, count: pos.length / 3 - start, mat });
    };
    geo.f.forEach((face, fi) => {
        const pts = inset[fi], cen = cenOf(pts);
        let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
        if (dot(n, cen) < 0) n = n.map(m => -m);
        const ref = Math.abs(n[1]) > 0.9 ? [0, 0, -1] : [0, 1, 0];
        const u = norm(cross(ref, n)), w = cross(n, u);
        const R = Math.max(...pts.map(p => Math.hypot(...sub(p, cen)))) || 1;
        const uvs = pts.map(p => { const d = sub(p, cen); return [0.5 + dot(d, u) / (2.15 * R), 0.5 + dot(d, w) / (2.15 * R)]; });
        addPoly(pts, fi, uvs);
    });
    const bevelMat = geo.f.length, edgeSeen = new Set();
    geo.f.forEach((face, fi) => face.forEach((vi, k) => {
        const vj = face[(k + 1) % face.length], key = Math.min(vi, vj) + "-" + Math.max(vi, vj);
        if (edgeSeen.has(key)) return; edgeSeen.add(key);
        let other = -1, oi = -1, oj = -1;
        geo.f.forEach((f2, fj) => { if (fj === fi) return; const a = f2.indexOf(vi), b = f2.indexOf(vj); if (a >= 0 && b >= 0) { other = fj; oi = a; oj = b; } });
        if (other < 0) return;
        addPoly([inset[fi][k], inset[fi][(k + 1) % face.length], inset[other][oj], inset[other][oi]], bevelMat, null);
    }));
    geo.v.forEach((vert, vi) => {
        const pts = [];
        geo.f.forEach((face, fi) => { const k = face.indexOf(vi); if (k >= 0) pts.push(inset[fi][k]); });
        if (pts.length < 3) return;
        const axis = norm(vert), ref = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
        const u = norm(cross(ref, axis)), w = cross(axis, u), cen = cenOf(pts);
        pts.sort((a, b) => Math.atan2(dot(sub(a, cen), w), dot(sub(a, cen), u)) - Math.atan2(dot(sub(b, cen), w), dot(sub(b, cen), u)));
        addPoly(pts, bevelMat, null);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    // merge consecutive groups of one material (bevel strips) into single draw groups
    const merged = [];
    for (const gr of groups) { const last = merged[merged.length - 1];
        if (last && last.mat === gr.mat && last.start + last.count === gr.start) last.count += gr.count; else merged.push({ ...gr }); }
    for (const gr of merged) g.addGroup(gr.start, gr.count, gr.mat);
    return g;
}
let _diceThreePromise = null;
function _diceLoadThree() {
    if (typeof window !== "undefined" && window.THREE) return Promise.resolve(window.THREE);
    if (!_diceThreePromise) _diceThreePromise = (typeof view3dThree === "function" ? view3dThree() : Promise.reject(new Error("no 3D loader")))   // (fetched only through js/view3d.js, once for the view and the die)
        .then(() => { if (!window.THREE) throw new Error("three.js did not arrive"); return window.THREE; }).catch(e => { _diceThreePromise = null; throw e; });
    return _diceThreePromise;
}
// A FOLLOWER'S DIE AS A SOLID (the panel's, below, and the thrown ones, js/diceroll.js): { die, geo, tint, d }. opt: track(x) (what is to be let go), aniso, lite
function _diceSolidBuild(THREE, a, opt) {
    const O = opt || {}, track = O.track || (x => x), d = diceCoreOf(a), geo = _diceGeom(d.family);
    const tint = _DICE_TINT[d.family] || _diceHexRgb(typeof _uiColour === "function" ? _uiColour(a && a.element) : "#8fe3ff");
    const matBase = d.family === "drone" ? { roughness: 0.34, metalness: 0.72, clearcoat: 0.7, clearcoatRoughness: 0.24 }
        : d.family === "golem" ? { roughness: 0.82, metalness: 0.02, clearcoat: 0.08, clearcoatRoughness: 0.6 }
        : d.family === "mollusk" ? { roughness: 0.3, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.28 }
        : d.family === "spineleg" ? { roughness: 0.24, metalness: 0.22, clearcoat: 1, clearcoatRoughness: 0.18 }
        : d.family === "jelly" ? { roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, transparent: true, opacity: 0.9 }
        : { roughness: 0.2, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.14, emissive: new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255), emissiveIntensity: 0.22 };
    const Mat = O.lite ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial, base = Object.assign({}, matBase); if (O.lite) { delete base.clearcoat; delete base.clearcoatRoughness; }   // (lite: the thrown dice, up to six at once on an old iPad)
    const drawn = {}, materials = d.faces.map((face, k) => {
        const key = O.lite ? face : k; if (drawn[key]) return drawn[key];   // (lite: one picture for all of its faces that are the same)
        const tex = track(_diceFaceTexture(THREE, d.family, face, tint, k + 1));
        tex.anisotropy = O.aniso || 1;
        return (drawn[key] = track(new Mat({ ...base, map: tex })));
    });
    const bevelCol = d.family === "drone" ? [44, 56, 74] : d.family === "golem" ? [110, 96, 78] : d.family === "mollusk" ? [214, 192, 154] : d.family === "spineleg" ? [64, 78, 110]
        : d.family === "jelly" ? [96, 214, 200] : _diceShade(tint, 0.62);
    materials.push(track(new Mat({ ...base, color: new THREE.Color(bevelCol[0] / 255, bevelCol[1] / 255, bevelCol[2] / 255) })));
    const die = new THREE.Group();
    const mesh = new THREE.Mesh(track(_diceSolidGeometry(THREE, geo)), materials);
    mesh.castShadow = true; mesh.receiveShadow = true;
    die.add(mesh);
    const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(mesh.geometry, 12)),
        track(new THREE.LineBasicMaterial({ color: d.family === "golem" ? 0x3a3024 : d.family === "mollusk" ? 0x8a6c44 : 0xffffff, transparent: true, opacity: d.family === "golem" || d.family === "mollusk" ? 0.45 : 0.34 })));
    die.add(edges);
    if (d.family === "spineleg") {   // bone caps on the six points — still a solid die, not a caltrop
        const capGeo = track(new THREE.SphereGeometry(0.062, 18, 14));
        const capMat = track(new THREE.MeshPhysicalMaterial({ color: 0xf3e7cf, roughness: 0.42, clearcoat: 0.5 }));
        for (const v of geo.v) { const cap = new THREE.Mesh(capGeo, capMat); cap.position.set(v[0] * 0.985, v[1] * 0.985, v[2] * 0.985); cap.castShadow = true; die.add(cap); }
    }
    if (d.family === "jelly") {   // bubbles suspended in the solid gel
        const bubGeo = track(new THREE.SphereGeometry(1, 14, 10));
        const bubMat = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.34, clearcoat: 1 }));
        for (let k = 0; k < 22; k++) { const seed = Math.sin(k * 127.1) * 43758.5453, fr = seed - Math.floor(seed);
            const th = fr * Math.PI * 2, ph = Math.acos(2 * ((k * 0.618) % 1) - 1), rad = 0.34 + (k % 5) * 0.11;
            const bub = new THREE.Mesh(bubGeo, bubMat);
            bub.scale.setScalar(0.035 + (k % 4) * 0.02);
            bub.position.set(Math.sin(ph) * Math.cos(th) * rad, Math.cos(ph) * rad * 0.9, Math.sin(ph) * Math.sin(th) * rad);
            die.add(bub); }
    }
    if (d.family === "elemental" && !O.lite) {   // its light comes from inside the solid
        const glow = new THREE.PointLight(new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255), 0.7, 5);
        die.add(glow);
    }
    return { die, geo, tint, d, materials };
}
// mount the solid die on the panel canvas: Three.js scene, glass pedestal, soft shadow, drag state shared with the panel.
function diceCoreMount(cv, a, state, root) {
    _diceLoadThree().then(THREE => {
        if (!state.alive) return;
        const d = diceCoreOf(a);
        const tint = _DICE_TINT[d.family] || _diceHexRgb(typeof _uiColour === "function" ? _uiColour(a && a.element) : "#8fe3ff");
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(440, 440, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 50);
        camera.position.set(0, 0.55, 4.95); camera.lookAt(0, -0.12, 0);
        scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a2338, 0.75));
        const key = new THREE.DirectionalLight(0xffffff, 1.25);
        key.position.set(-1.9, 4.6, 2.8); key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = key.shadow.camera.bottom = -2.4;
        key.shadow.camera.right = key.shadow.camera.top = 2.4;
        key.shadow.camera.near = 1; key.shadow.camera.far = 14; key.shadow.radius = 5; key.shadow.bias = -0.0004;
        scene.add(key);
        const rim = new THREE.PointLight(new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255), 0.85, 12);
        rim.position.set(2.8, 0.6, -2.4); scene.add(rim);
        const fill = new THREE.DirectionalLight(0xbcd4ff, 0.32); fill.position.set(3, -1.4, 2.6); scene.add(fill);
        const disposables = [];
        const track = x => { disposables.push(x); return x; };
        const die = _diceSolidBuild(THREE, a, { track, aniso: renderer.capabilities.getMaxAnisotropy() }).die;
        die.position.y = 0.04;
        scene.add(die);
        // glass pedestal + the shadow it catches
        const pedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(1.04, 1.16, 0.11, 64)),
            track(new THREE.MeshPhysicalMaterial({ color: 0x9fc4e8, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.2, clearcoat: 1 })));
        pedestal.position.y = -1.3; pedestal.receiveShadow = true; scene.add(pedestal);
        const ring = new THREE.Mesh(track(new THREE.TorusGeometry(1.06, 0.02, 12, 90)),
            track(new THREE.MeshBasicMaterial({ color: new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255), transparent: true, opacity: 0.85 })));
        ring.rotation.x = Math.PI / 2; ring.position.y = -1.24; scene.add(ring);
        const shadowPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(7, 7)), track(new THREE.ShadowMaterial({ opacity: 0.24 })));
        shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = -1.25; shadowPlane.receiveShadow = true; scene.add(shadowPlane);
        let wasConnected = false, disposed = false;
        const dispose = () => { if (disposed) return; disposed = true;
            for (const x of disposables) { try { x.dispose(); } catch (e) {} }
            try { renderer.dispose(); } catch (e) {} };
        state.dispose = dispose;
        const tick = () => {
            if (!state.alive || (wasConnected && !root.isConnected)) { dispose(); return; }
            if (root.isConnected) wasConnected = true;
            const t = performance.now();
            if (!state.drag) state.ry += 0.0075;
            die.rotation.set(state.rx, state.ry, 0);
            die.position.y = 0.04 + Math.sin(t / 900) * 0.04;
            if (d.family === "jelly") { const w = 1 + Math.sin(t / 430) * 0.018; die.scale.set(w, 2 - w, w); }
            ring.material.opacity = 0.68 + Math.sin(t / 760) * 0.2;
            renderer.render(scene, camera);
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }).catch(() => {
        try { const g = cv.getContext("2d"); g.clearRect(0, 0, 440, 440);
            g.fillStyle = "#dbe9ff"; g.font = "italic 800 20px sans-serif"; g.textAlign = "center";
            g.fillText("THE DIE COULD NOT LOAD", 220, 220); } catch (e) {}
    });
}

// COIL (owner 2026-12-24, corrected): NO stall/drawback, never called missing. Purely the class payoff for the round; STEADY is the neutral
// face, the first an upgrade replaces (the creature-Instinct tick it gave went with the ticks, 2026-12-25).
function _diceCoilNote(a) {
    const role = a && a.role;
    if (role === "sniper") return "Class payoff (Mage): +1 energy of its colour and elemental power up. No stall.";
    if (role === "camper") return "Class payoff (Technician): no recharge this round. No stall.";
    return "Class payoff (Brawler): its attacks hit harder. No stall.";
}
// the salvaged energy-card artwork, HIDDEN in the dice UI for now (owner 2026-12-24: doesn't like how the energy-card art
// was incorporated into the dice — "just hide it for now, I'll think of something later"). The dice themselves stay as-is;
// only the energy gem backdrop is hidden. Art files and this helper are preserved for a later reuse decision — flip
// DICE_ENERGY_ART_ON to bring the gem behind the die stage and dice chips back.
const DICE_ENERGY_ART_ON = false;
function diceEnergyArt(a) { const el = a && a.element && a.element !== "none" ? a.element : "none"; const p = "img/cards/energy_" + el + ".png"; return typeof imgSrc === "function" ? imgSrc(p) : p; }
// ── THE PANEL: inside the INFO pop-out (both rosters open that same pop-out: js/unitinfo.js) ──
function _dcEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function diceCorePanel(a, onBack) {
    const d = diceCoreOf(a);
    const root = _dcEl("div", "dc-panel");
    const head = _dcEl("div", "dc-head");
    const back = _dcEl("button", "dc-back", "◀ INFO"); back.addEventListener("click", () => { if (onBack) onBack(); });
    head.appendChild(back);
    const ht = _dcEl("div", "dc-ht");
    ht.appendChild(_dcEl("div", "dc-title", "DICE CORE"));
    ht.appendChild(_dcEl("div", "dc-sub", (d.unformed ? "UNFORMED · " : "") + DICE_TRAITS[d.trait].label + " · " + d.fam.label + " · " + d.fam.shape + " · " + d.fam.sides + " FACES"));
    head.appendChild(ht); root.appendChild(head);
    {   // BEHAVIOR SELECTOR AT THE TOP (owner 2026-12-25): changeable while inspecting OUTSIDE battle; locked in battle.
        const inBattle = typeof _diceB !== "undefined" && !!_diceB;
        const bar = _dcEl("div", "dc-behavior");
        bar.appendChild(_dcEl("span", "dc-behavior-h", inBattle ? "BEHAVIOR · LOCKED IN BATTLE" : "BEHAVIOR · CHANGE OUTSIDE BATTLE"));
        const opts = [["cautious", "defensive"], ["balanced", "balanced"], ["reckless", "aggressive"], ["tank", "tank"]];
        for (const [trait, style] of opts) {
            const b = _dcEl("button", "dc-behavior-btn" + (trait === d.trait ? " on" : ""), DICE_TRAITS[trait].label), bg = _diceGem(DICE_TRAIT_GEM[trait], 20); if (bg) b.insertAdjacentHTML("afterbegin", bg);
            b.disabled = inBattle; b.title = DICE_TRAITS[trait].read;
            b.addEventListener("click", () => {
                if (typeof _diceB !== "undefined" && _diceB) return;
                a.playStyle = style; delete a.diceTrait; delete a.behaviorTrait;
                if (typeof facilitySaveWrite === "function") { try { facilitySaveWrite(); } catch (e) {} }
                const fresh = diceCorePanel(a, onBack); if (root._dcStop) root._dcStop(); root.replaceWith(fresh);
            });
            bar.appendChild(b);
        }
        root.appendChild(bar);
    }
    const mid = _dcEl("div", "dc-mid");
    const stage = _dcEl("div", "dc-stage");
    if (DICE_ENERGY_ART_ON) { stage.style.backgroundImage = "url('" + diceEnergyArt(a) + "')"; stage.classList.add("dc-art"); }   // (energy gem backdrop hidden for now, owner 2026-12-24; strong-glass stage only)
    const cv = _dcEl("canvas", "dc-die"); cv.width = 440; cv.height = 440; cv.title = "Drag to rotate its die";
    stage.appendChild(cv);
    stage.appendChild(_dcEl("div", "dc-drag", "DRAG TO ROTATE"));
    stage.appendChild(_dcEl("div", "dc-look", d.fam.look));
    {   // every shape there is, side by side (owner 2026-12-24: "make sure that different dice shapes are possible...
        // we have the other dice options available"): golem d6, spine-leg d8, elemental d8, mollusk d10 shell, jelly d10 gel, drone d12 gunmetal.
        const strip = _dcEl("div", "dc-shapes");
        strip.appendChild(_dcEl("div", "dc-shapes-h", "THE SHAPES — BY SPECIES"));
        const row = _dcEl("div", "dc-shapes-row");
        for (const famId of ["golem", "spineleg", "elemental", "mollusk", "jelly", "drone"]) {
            const F = DICE_FAMILIES[famId], cell = _dcEl("div", "dc-shape" + (famId === d.family ? " on" : ""));
            const ic = _dcEl("canvas", "dc-shape-ic"); ic.width = 96; ic.height = 96;
            try { _diceIcon(ic.getContext("2d"), { evolved: Object.keys(DICE_FORM_FAMILY).find(k => DICE_FORM_FAMILY[k] === famId), element: a && a.element }, F.signature); } catch (e) {}
            cell.appendChild(ic);
            cell.appendChild(_dcEl("b", null, F.shape.replace("SOLID ", "")));
            cell.appendChild(_dcEl("span", null, F.label));
            row.appendChild(cell);
        }
        strip.appendChild(row);
        strip.appendChild(_dcEl("div", "dc-shapes-n", d.unformed ? "Unevolved: unformed for now — its die takes the shape of the species it evolves into." : "Its species picks its shape; behavior picks the faces."));
        stage.appendChild(strip);
    }
    mid.appendChild(stage);
    const side = _dcEl("div", "dc-side");
    { const tb = diceTraitBadge(a, "dc-trait"); if (tb) { const tr = _dcEl("div", "dc-traitrow"); tr.appendChild(tb);
        tr.appendChild(_dcEl("span", "dc-traitread", DICE_TRAITS[d.trait].read + ". The behavior is the type of die it gets.")); side.appendChild(tr); } }
    { const up = diceLevelHead(a); if (up) side.appendChild(up); }
    const counts = {}; for (const f of diceFacesOf(a)) counts[f] = (counts[f] || 0) + 1;   // grouped duplicates, never every face on its own (owner 2026-12-25)
    const list = _dcEl("div", "dc-faces");
    const catOrder = ["aggression", "escape", "movement", "brace", "core"];
    const grouped = Object.keys(counts).sort((x, y) => catOrder.indexOf(diceCategoryOf(x, d.family)) - catOrder.indexOf(diceCategoryOf(y, d.family)));
    for (const f of grouped) {
        const cat = diceCategoryOf(f, d.family), C = DICE_CATEGORIES[cat];
        const row = _dcEl("div", "dc-face cat-" + cat);
        row.style.setProperty("--cat", C.color);
        const catBox = _dcEl("div", "dc-cat");
        catBox.innerHTML = _diceGem(DICE_CAT_GEM[cat], 30) || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + C.svg + "</svg>";
        catBox.appendChild(_dcEl("b", null, C.label));
        row.appendChild(catBox);
        const ic = _dcEl("canvas", "dc-ic"); ic.width = 56; ic.height = 56;
        try { _diceGlyph(ic.getContext("2d"), f, 28, 28, 19, C.color); } catch (e) {}
        row.appendChild(ic);
        const tx = _dcEl("div", "dc-ftx");
        tx.appendChild(_dcEl("div", "dc-fl", DICE_FACES[f].label));
        tx.appendChild(_dcEl("div", "dc-fn", f === "coil" ? _diceCoilNote(a) : DICE_FACES[f].note));
        { const lv = diceLevelRow(a, f, () => { const fresh = diceCorePanel(a, onBack); if (root._dcStop) root._dcStop(); const y = side.scrollTop; root.replaceWith(fresh); const n = fresh.querySelector(".dc-side"); if (n) n.scrollTop = y; }); if (lv) tx.appendChild(lv); }   // (its level, and the next one bought: DICE LEVELS, below)
        row.appendChild(tx);
        if (counts[f] > 1) {   // little stacked tabs to the right: visibly 2 or 3 copies (owner 2026-12-25)
            const tabs = _dcEl("div", "dc-tabs"); tabs.title = counts[f] + " faces";
            for (let i = 0; i < counts[f]; i++) tabs.appendChild(_dcEl("i", null, i === counts[f] - 1 ? "×" + counts[f] : ""));
            row.appendChild(tabs);
        }
        list.appendChild(row);
    }
    side.appendChild(list);
    side.appendChild(_dcEl("div", "dc-flaw", "FLAW — " + d.fam.flaw + (d.coils ? "  COIL payoff faces: " + d.coils + " (class payoff, no stall)." : "  No COIL payoff face.")));
    side.appendChild(_dcEl("div", "dc-note", "No rolls in rounds 1 and 2. Round 3 and every second round: everyone rolls, before you plan. Followers that roll the same colour link and share their abilities. A face lasts until the die is rolled again. Numbers provisional."));
    mid.appendChild(side); root.appendChild(mid);
    // rotation: idle spin, drag to turn the solid die over in your hand (Three.js scene: diceCoreMount)
    const state = { rx: d.family === "jelly" ? -0.52 : -0.42, ry: 0.6, drag: null, alive: true, dispose: null };
    cv.addEventListener("pointerdown", e => { state.drag = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (err) {} });
    cv.addEventListener("pointermove", e => { if (!state.drag) return; state.ry += (e.clientX - state.drag[0]) * 0.012; state.rx += (e.clientY - state.drag[1]) * 0.012; state.rx = Math.max(-1.4, Math.min(1.4, state.rx)); state.drag = [e.clientX, e.clientY]; });
    const end = () => { state.drag = null; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    root._dcStop = () => { state.alive = false; if (state.dispose) state.dispose(); };
    diceCoreMount(cv, a, state, root);
    return root;
}

// ── THE BATTLE SLICE (owner 2026-12-24: "build the dice feature", viewable in battles and the roster) ──
// The rolls: none in rounds 1 and 2 (openRoll, below); round 3 and every second round after, everyone, in the open, before you plan; no reroll; a face lasts until the next roll. Matching colours
// link (THE COLOUR LINK, below). Shards make a face stronger, outside battle (DICE LEVELS, below). A face's energy goes onto the one that rolled it.
// Provisional (agent numbers, owner to tune): POWER x1.25, DOUBLE x2, FLURRY x1.5, BURST x1.25, COIL brawler x1.5 / mage +1 energy and x1.25 / technician clears recharge; incoming cuts BLOCK x0.7
// SHELL x0.6 ABSORB x0.65 WOBBLE x0.8 STING x0.75 DRAW-IN x0.85; PHASE eats the first targeted hit; PIERCE ignores block; STRIDE +1 tile a face.
const DICE_BATTLE = { firstRollRound: 3, every: 2,
    openRoll: false,   // ROUND 1's one roll a side, OFF for both sides (the owner, 2026-12-25: "the dice rolls have no effect if you're not near somebody [...] no dice rolls until [...] the beginning of the third turn"); it was theirs the same day ("maybe one roll on round one"). true: as it was
    mult: { power: 1.25, double: 2, fumble: 0.75 },   // (every die's; the species' own: js/dicekits.js DICE_KIT)
    coilMult: { brawler: 1.5, sniper: 1.25, camper: 1 } };
let _diceB = null;   // { round, map: Map(unit -> {faces:[{face,lv,until,bonus,link,linked}]}) }
let _diceHooks = {}; // set by js/cardbattle.js: { energy(unit,n), tech(unit), say(unit,face,bonus), link({cat, units}) }
function diceBattleHooks(h) { _diceHooks = h || {}; }
function diceBattleBegin(round) { _diceB = { round: round || 1, map: new Map() }; }
function diceBattleEnd() { _diceB = null; }
function diceBattleRound(round) { if (_diceB) _diceB.round = round; }
function diceStateOf(u) {
    if (!_diceB || !u) return null;
    let st = _diceB.map.get(u);
    if (!st) { st = { faces: [] }; _diceB.map.set(u, st); }
    return st;
}
// (THE BUILD, 2 energy in a battle to turn a face into a colour, REMOVED 2026-12-25: the owner, "I'm getting so confused with everything with it"; DICE LEVELS, below, in its place.)
const DICE_BUILDS = ["aggression", "escape", "movement", "brace"];   // (the four colours, in the order links are made)
function diceFacesOf(u) { return diceCoreOf(u).faces; }   // the faces it rolls
function diceLiveFaces(u) {
    const st = diceStateOf(u); if (!st) return [];
    const r = _diceB.round;
    st.faces = st.faces.filter(f => f.until >= r);
    return st.faces;
}
function diceFaceLive(u, face) { return diceLiveFaces(u).some(f => f.face === face); }
// one roll. bonus=true: a bonus face (a roll card: diceBonusRoll, no card uses it yet), stacking beside the scheduled one
function diceRoll(u, bonus, rng) {
    const st = diceStateOf(u); if (!st || !u || u.dead) return null;
    const faces = diceFacesOf(u);
    const face = faces[Math.floor((rng || Math.random)() * faces.length)], lv = diceLevelOf(u, face);
    if (!bonus) st.faces = [];   // (A ROLL LASTS UNTIL THE NEXT ONE, the owner, 2026-12-25: "whenever you roll the dice, the effect lasts for until you roll the dice again": all it showed, a link's and TEMPER's too, goes as it rolls)
    st.faces.push({ face, lv, until: Infinity, bonus: !!bonus });
    diceKitRolled(u, face, lv);   // (BANKS THE FIRE's energy, GROWS IT BACK: js/dicekits.js)
    if (face !== "banksfire" && diceTraitOf(u) === "tank" && diceCategoryOf(face, diceCoreOf(u).family) === "brace" && _diceHooks.energy) _diceHooks.energy(u, 1);   // TANK: a BRACE roll gains energy
    else if (face === "coil") {
        if (u.role === "sniper" && _diceHooks.energy) _diceHooks.energy(u, 1);
        if (u.role === "camper" && _diceHooks.tech) _diceHooks.tech(u);
    }
    if (_diceHooks.say) _diceHooks.say(u, face, !!bonus);
    return face;
}
function diceBonusRoll(u, rng) { return diceRoll(u, true, rng); }   // the roll-card path / debug hook: bonus faces stack
// scheduled rolls for a round beginning: round 3, 5, 7… (= end of round 2, 4, 6…). ROUND 1 WAS ONE ROLL A SIDE, off now (DICE_BATTLE.openRoll; the owner, 2026-12-25: "maybe one roll on round one. You get to choose which one you want
// to put it on"): js/cardbattle.js cardBattleOpenRoll, yours; _cbDiceRound, the enemy's
function diceScheduledRound(round) { return round >= DICE_BATTLE.firstRollRound && (round - DICE_BATTLE.firstRollRound) % DICE_BATTLE.every === 0; }
function diceRollAll(units, rng) { const out = []; for (const u of units || []) { const f = diceRoll(u, false, rng); if (f) out.push([u, f]); } return out; }
// THE COLOUR LINK (the owner, 2026-12-25: "color links are cool"): two or more of one side that roll the same colour on a scheduled roll share their abilities until the next roll. The rolls come before
// you plan, so a link is always seen before it is used. Rules (THE AGENT'S, PROVISIONAL, kept small so a link is never a jackpot):
//   WHAT LINKS     AGGRESSION, ESCAPE, MOVEMENT and BRACE; never a unique face, an empty one or COIL. A FUMBLE links with nobody and is never shared.
//   DIFFERENT FACES  each has the other's too. Their numbers do not multiply: the best one counts (diceDamageMult, diceIncomingCut). A price stays its own (LOOSE BRICK's harder hits, KICKING LEG's
//                  health, HALF BURIED's standing still: js/dicekits.js); DOUBLE DAMAGE is shared as POWER.
//   THE SAME FACE  each one's own is stronger, once however many match, by the rule TEMPER has (+0.25, or a cut 0.10 deeper); a MOVEMENT face one more hex; KICKING LEG and THINS OUT a second attack;
//                  BANKS THE FIRE one more energy; a face that has no number, as TEMPER does: a POWER face beside it.
function diceLinkAll(units) {   // one side's scheduled rolls just made: its links, [{ cat, units }]
    const by = {}, out = [];
    for (const u of units || []) { const own = u && !u.dead ? diceLiveFaces(u).find(f => !f.bonus && !f.link) : null; if (!own || own.face === "fumble") continue;
        const cat = diceCategoryOf(own.face, diceCoreOf(u).family); if (cat !== "core") (by[cat] = by[cat] || []).push({ u, own }); }
    for (const cat of DICE_BUILDS) {
        const G = by[cat]; if (!G || G.length < 2) continue;
        const faces = G.map(g => g.own.face);
        G.forEach((g, i) => {
            const st = diceStateOf(g.u); let same = false; const got = [];
            faces.forEach((f, k) => { if (k === i) return; if (f === g.own.face) { same = true; return; } const s = f === "double" ? "power" : f; if (s !== g.own.face && !got.some(x => x.s === s)) got.push({ s, lv: s === f ? G[k].own.lv || 0 : 0 }); });   /* (as strong as the one it comes from) */
            if (same) _diceLinkSame(g.u, g.own, st, cat);
            for (const q of got) { st.faces.push({ face: q.s, lv: q.lv, until: Infinity, bonus: true, link: cat }); diceKitRolled(g.u, q.s, q.lv); }
            g.own.linked = cat;
        });
        const L = { cat, units: G.map(g => g.u) }; out.push(L); if (_diceHooks.link) _diceHooks.link(L);
    }
    return out;
}
function _diceLinkSame(u, own, st, cat) {   // the same face matched: its own, once stronger
    const f = own.face;
    if (f === "banksfire") diceKitRolled(u, f, own.lv);
    else if (cat === "movement" || f === "kickleg" || f === "thinsout") st.faces.push({ face: f, lv: own.lv, until: Infinity, bonus: true, link: cat });
    else if (DICE_KIT_NUM.includes(f) || DICE_BATTLE.mult[f] > 1) own.temper = (own.temper || 0) + 1;
    else st.faces.push({ face: "power", until: Infinity, bonus: true, link: cat });
}
function diceLinkOf(u) { const f = diceLiveFaces(u).find(x => x.linked); return f ? f.linked : null; }
// TEMPER, THE CARD (owner 2026-12-24: "Temper was supposed to be a card" — not a dice upgrade): temporarily upgrade the
// showing face until its next roll; attack-increase effects work by a modifier amount and playing TEMPER always increases that
// modifier amount, never wasted (+0.25 a copy, provisional). A damage face's multiplier rises by the step (POWER x1.25 ->
// x1.5, FUMBLE x0.75 -> x1.0 -> x1.25; TEMPER never shrinks its recoil); STEADY becomes POWER; a guard face cuts 0.10 deeper
// (floor x0.30); any other face, or no live face at all, gains a POWER face beside it. Duplicates stack
// on the same face. Returns what it did, for the log; null outside a battle.
const DICE_TEMPER_STEP = 0.25;
function diceTemperApply(u) {
    const st = diceStateOf(u); if (!st || !u || u.dead) return null;
    const live = diceLiveFaces(u);
    const dmg = f => f.face === "coil" ? (DICE_BATTLE.coilMult[u.role] || DICE_BATTLE.coilMult.brawler) : DICE_BATTLE.mult[f.face] || 0;
    let f = live.filter(x => dmg(x) > 0).sort((a, b) => dmg(b) - dmg(a))[0]
        || live.find(x => DICE_KIT_NUM.includes(x.face)) || null;
    if (!f) { f = { face: "power", until: Infinity, bonus: true, temper: 0 }; st.faces.push(f);
        return { face: "power", gained: true, mult: DICE_BATTLE.mult.power }; }
    f.temper = (f.temper || 0) + 1;
    const out = { face: f.face, stacks: f.temper };
    if (dmg(f) > 0) out.mult = dmg(f) + DICE_TEMPER_STEP * f.temper;
    return out;
}
// effects, read by js/cardbattle.js / js/helpers.js
function diceDamageMult(u, target) {
    let k = 1, own = 1, shared = 1;
    for (const f of diceLiveFaces(u)) {
        const base = f.face === "coil" ? (DICE_BATTLE.coilMult[u.role] || DICE_BATTLE.coilMult.brawler) + (f.lv || 0) * (DICE_COIL_STEP[u.role] !== undefined ? DICE_COIL_STEP[u.role] : DICE_COIL_STEP.brawler) : f.face === "double" ? diceLevelNum("double", f.lv) : DICE_BATTLE.mult[f.face], kit = base ? null : diceKitMult(f, u, target);   // (the species' own faces: js/dicekits.js)
        if (!base && !kit) continue; const m = kit || base + DICE_TEMPER_STEP * (f.temper || 0);   // TEMPER card stacks raise the modifier amount
        if (f.link) { if (m > shared) shared = m; } else if (f.linked) own *= m; else k *= m;   // (THE COLOUR LINK: the best of its own and what is shared, never their product; a shared drawback is dropped)
    }
    return k * (shared > 1 && own >= 1 ? Math.max(own, shared) : own * shared);
}
// THE HURTFUL FUMBLE (owner 2026-12-24: one FUMBLE instead of two, "it hurts itself and still does damage";
// expert numbers provisional): attacking while FUMBLE is live costs 10% of max HP, true damage, floors at 1 HP
// (never a self-KO), once a round however many blows/bonus FUMBLEs, no attack = no recoil (move/BLOCK avoids it).
// TEMPER raises the multiplier, never shrinks the recoil. Called from js/helpers.js applyDamage before PHASE/block
// can dodge it; status ticks have no source, reflected/fixed blows never recoil. No tick either side.
function diceFumbleRecoil(u) {
    const st = diceStateOf(u); if (!st || !u || u.dead || !(u.health > 1)) return 0;
    if (st.fumbleRecoilRound === _diceB.round) return 0;
    const F = diceLiveFaces(u).find(f => f.face === "fumble"); if (!F) return 0;
    st.fumbleRecoilRound = _diceB.round;
    const amt = Math.min(u.health - 1, Math.max(1, Math.round((u.maxHealth || u.health) * diceLevelNum("fumble", F.lv))));
    u.health -= amt;
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: (u.y || 0) - 0.7, text: "FUMBLE -" + amt, color: "#ff7a52", size: 13, life: 70, vy: -0.04 });
    return amt;
}
function diceIncomingCut(u, source) {
    let k = 1, own = 1, shared = 1;
    for (const f of diceLiveFaces(u)) {
        const c0 = diceKitCut(f, u, source); if (!c0) continue; const c = Math.max(0.3, c0);   // (js/dicekits.js)
        if (f.link) { if (c < shared) shared = c; } else if (f.linked) own *= c; else k *= c;   // (THE COLOUR LINK: the deepest cut counts, never their product; a shared drawback is dropped)
    }
    return k * (own <= 1 ? Math.min(own, shared) : own * shared);
}
function diceFaceLabel(face) { return DICE_FACES[face] ? DICE_FACES[face].label : String(face || "").toUpperCase(); }   // ability only in battle (owner 2026-12-25)
function diceLiveLabel(u) { const f = diceLiveFaces(u); return f.length ? f.map(x => diceFaceLabel(x.face) + (x.temper ? " TEMPERED" + (x.temper > 1 ? " x" + x.temper : "") : "")).join(" + ") : ""; }
function diceLiveColor(u) { const f = diceLiveFaces(u)[0]; return f ? diceFaceColor(f.face, diceCoreOf(u).family) : "#ffd97a"; }
// THE DICE ICON (owner 2026-12-24: the old flat glyph alone was "not a very good dice icon"): a solid die drawn per family —
// golem isometric stone cube d6, spine-leg/elemental octahedron d8, mollusk shell / jelly gel trapezohedron d10 — shaded facets in the species
// material, glass sweep, engraved medallion with the face glyph. Same shapes/materials as the 3D die in the panel.
function _diceIcon(g, a, face) {
    const d = diceCoreOf(a), fam = d.family;
    const tint = _DICE_TINT[fam] || _diceHexRgb(typeof _uiColour === "function" ? _uiColour(a && a.element) : "#8fe3ff");
    const pal = fam === "drone" ? { hi: [126, 144, 168], mid: [66, 82, 104], lo: [30, 40, 56], glyph: "#eaf4ff", edge: "rgba(200,228,255,0.9)" }
        : fam === "golem" ? { hi: [198, 184, 162], mid: [150, 134, 112], lo: [98, 86, 70], glyph: "#2e261c", edge: "rgba(46,38,28,0.9)" }
        : fam === "mollusk" ? { hi: [250, 240, 216], mid: [232, 214, 178], lo: [188, 158, 116], glyph: "#5b4632", edge: "rgba(90,66,38,0.85)" }
        : fam === "spineleg" ? { hi: [108, 128, 178], mid: [52, 68, 112], lo: [22, 30, 56], glyph: "#ffffff", edge: "rgba(214,228,255,0.9)" }
        : fam === "jelly" ? { hi: [186, 250, 238], mid: [72, 205, 190], lo: [18, 124, 134], glyph: "#ffffff", edge: "rgba(255,255,255,0.85)" }
        : { hi: _diceMix(tint, [255, 255, 255], 0.38), mid: _diceShade(tint, 0.92), lo: _diceShade(tint, 0.45),
            glyph: (tint[0] * 0.3 + tint[1] * 0.59 + tint[2] * 0.11) > 165 ? "#14213d" : "#ffffff", edge: "rgba(255,255,255,0.85)" };
    const poly = (pts, fill) => { g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
        g.fillStyle = fill; g.fill(); g.strokeStyle = pal.edge; g.lineWidth = 2.4; g.lineJoin = "round"; g.stroke(); };
    const C = c => _diceCss(c);
    g.save();
    // its soft drop shadow: the solid's outline a little below it in four faint strokes, wide to narrow (no canvas blur: it is slow on an old iPad)
    const cast = pts => { g.save(); g.translate(0, 3); g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineJoin = "round"; g.strokeStyle = "rgba(0,0,0,0.13)"; for (const w of [10, 7.5, 5, 2.5]) { g.lineWidth = w; g.stroke(); } g.restore(); return pts; };
    // THE DIE'S OWN SHAPE (the owner, 2026-12-26: "that dice picture looks fucked up, and just redo the dice logos because they all look messed up. They need to represent the shape of dice that
    // they come from."): the true solid of its species' die (_diceSolid: a cube, an octahedron, a ten-sided trapezohedron, a dodecahedron), turned to show one face to the front, lit from the upper
    // left, a dark outline round it; its face's mark is cut into that front face, with no round badge over the solid. Its species still tells: bone tips on a SPINE-LEG's points, bubbles in a JELLY's.
    const S = _diceSolid(fam), silhouette = cast(S.hull), tone = t => C(t < 0.5 ? _diceMix(pal.lo, pal.mid, t * 2) : _diceMix(pal.mid, pal.hi, (t - 0.5) * 2));
    g.beginPath(); S.hull.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.lineJoin = "round"; g.strokeStyle = "rgba(8,14,30,0.92)"; g.lineWidth = 7; g.stroke();   // (its outline, under the faces: half of it shows)
    for (const f of S.faces) { g.beginPath(); f.pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = tone(f.t); g.fill(); g.strokeStyle = pal.edge; g.lineWidth = 2; g.lineJoin = "round"; g.stroke(); }
    if (fam === "spineleg") for (const [vx, vy] of S.hull) { g.beginPath(); g.arc(vx, vy, 3.6, 0, Math.PI * 2); g.fillStyle = "#f3e7cf"; g.fill(); g.strokeStyle = "rgba(60,46,26,0.9)"; g.lineWidth = 1.3; g.stroke(); }
    if (fam === "jelly") for (const [bx, by, br] of [[S.front.cx - S.front.r * 1.5, S.front.cy - S.front.r * 0.9, 3.2], [S.front.cx + S.front.r * 1.45, S.front.cy + S.front.r * 0.5, 2.6], [S.front.cx - S.front.r * 0.9, S.front.cy + S.front.r * 1.5, 2.2]]) {
        g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,0.38)"; g.fill(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.1; g.stroke(); }
    // a glass sweep across the solid
    g.beginPath(); silhouette.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.clip();
    const sweep = g.createLinearGradient(8, 0, 88, 96);
    sweep.addColorStop(0.18, "rgba(255,255,255,0)"); sweep.addColorStop(0.38, "rgba(255,255,255,0.3)");
    sweep.addColorStop(0.52, "rgba(255,255,255,0.06)"); sweep.addColorStop(0.7, "rgba(255,255,255,0)");
    g.fillStyle = sweep; g.fillRect(0, 0, 96, 96);
    g.restore();
    // its face's mark, cut into the front face
    g.save();
    { const gr = Math.max(9, Math.min(15, S.front.r * 0.78)), dark = (pal.mid[0] * 0.3 + pal.mid[1] * 0.59 + pal.mid[2] * 0.11) < 150;
      _diceGlyph(g, face, S.front.cx + 1.3, S.front.cy + 1.5, gr, dark ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.6)");
      _diceGlyph(g, face, S.front.cx, S.front.cy, gr, face === "coil" ? "#ffd97a" : pal.glyph); }
    g.restore();
}
// A DIE'S SOLID, as its picture draws it (cached by species): the real polyhedron, turned so that one face looks out of the picture and then a little aside so its depth is seen, its faces
// that look toward us projected flat into the picture's 96 by 96, each with how lit it is (0 to 1), the far ones first; its outline (the hull of those points); and the front face's middle and
// the radius of the circle that fits in it (where its mark is cut). GOLEM a cube (d6); SPINE-LEG and ELEMENTAL an octahedron (d8); JELLY and MOLLUSK a pentagonal trapezohedron (d10);
// DRONE a dodecahedron (d12): js/dicecore.js DICE_FAMILIES' shapes.
const _DICE_SOLID_CACHE = {};
function _diceSolid(fam) {
    const kind = fam === "golem" ? 6 : fam === "drone" ? 12 : fam === "jelly" || fam === "mollusk" ? 10 : 8; if (_DICE_SOLID_CACHE[kind]) return _DICE_SOLID_CACHE[kind];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    let V = [], F = [], N = null, look, tilt;   // V: its corners; F: its faces as lists of corners; look: the face normal turned to the front; tilt: [yaw, pitch] after it, degrees
    const PHI = (1 + Math.sqrt(5)) / 2;
    if (kind === 6) { for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]); N = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; look = [0, 0, 1]; tilt = [-27, 23]; }
    else if (kind === 8) { V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; N = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) N.push([x, y, z]); look = [1, 1, 1]; tilt = [-8, 3]; }
    else if (kind === 12) { for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]); for (const a of [-1, 1]) for (const b of [-1, 1]) { V.push([0, a / PHI, b * PHI]); V.push([a / PHI, b * PHI, 0]); V.push([a * PHI, 0, b / PHI]); }
        N = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { N.push([0, a * PHI, b]); N.push([a, 0, b * PHI]); N.push([a * PHI, b, 0]); } look = [1, 0, PHI]; tilt = [-15, 9]; }   /* (its twelve faces' ways: the corners of the twenty-sided solid that is its dual) */
    else { const c = 0.1056, ang = k => k * Math.PI / 5; V.push([0, 1, 0]); for (let i = 0; i < 5; i++) V.push([Math.cos(ang(2 * i)), c, Math.sin(ang(2 * i))]); for (let i = 0; i < 5; i++) V.push([Math.cos(ang(2 * i + 1)), -c, Math.sin(ang(2 * i + 1))]); V.push([0, -1, 0]);   // (0 its top; 1 to 5 the upper ring; 6 to 10 the lower, a tenth of a turn on; 11 its foot)
        for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; F.push([0, 1 + i, 6 + i, 1 + j]); F.push([11, 6 + i, 1 + j, 6 + j]); } look = null; tilt = [-6, -10]; }
    if (N) for (const n of N) { let m = -Infinity; for (const v of V) m = Math.max(m, dot(v, n)); const idx = V.map((v, i) => i).filter(i => dot(V[i], n) > m - 1e-6), nn = nrm(n), ce = idx.reduce((s, i) => [s[0] + V[i][0], s[1] + V[i][1], s[2] + V[i][2]], [0, 0, 0]).map(x => x / idx.length);
        const ux = nrm(sub(V[idx[0]], ce)), uy = cross(nn, ux); idx.sort((a, b) => Math.atan2(dot(sub(V[a], ce), uy), dot(sub(V[a], ce), ux)) - Math.atan2(dot(sub(V[b], ce), uy), dot(sub(V[b], ce), ux))); F.push(idx); }
    const fn = f => { const a = V[f[0]], b = V[f[1]], c2 = V[f[2]]; let n = nrm(cross(sub(b, a), sub(c2, a))); const ce = f.reduce((s, i) => [s[0] + V[i][0], s[1] + V[i][1], s[2] + V[i][2]], [0, 0, 0]); if (dot(n, ce) < 0) n = [-n[0], -n[1], -n[2]]; return n; };
    if (!look) look = fn(F[0]);   // (the ten-sided: one of its upper kites)
    // turned: the looked-at normal to the front (z), up kept up; then the tilt
    const z = nrm(look), up = Math.abs(z[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0], x = nrm(cross(up, z)), y = cross(z, x), ya = tilt[0] * Math.PI / 180, pa = tilt[1] * Math.PI / 180;
    const turn = v => { const a = [dot(v, x), dot(v, y), dot(v, z)], b = [a[0] * Math.cos(ya) + a[2] * Math.sin(ya), a[1], -a[0] * Math.sin(ya) + a[2] * Math.cos(ya)]; return [b[0], b[1] * Math.cos(pa) - b[2] * Math.sin(pa), b[1] * Math.sin(pa) + b[2] * Math.cos(pa)]; };
    const P = V.map(turn), LIGHT = nrm([-0.45, 0.62, 0.64]), vis = [];
    for (const f of F) { const n = turn(fn(f)); if (n[2] <= 0.03) continue; vis.push({ f, nz: n[2], t: Math.max(0, Math.min(1, 0.12 + 0.88 * Math.max(0, dot(n, LIGHT)))) }); }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const o of vis) for (const i of o.f) { x0 = Math.min(x0, P[i][0]); x1 = Math.max(x1, P[i][0]); y0 = Math.min(y0, P[i][1]); y1 = Math.max(y1, P[i][1]); }
    const sc = 80 / Math.max(x1 - x0, y1 - y0), to = i => [48 + (P[i][0] - (x0 + x1) / 2) * sc, 47 - (P[i][1] - (y0 + y1) / 2) * sc];
    const faces = vis.sort((a, b) => a.nz - b.nz).map(o => ({ pts: o.f.map(to), t: o.t, nz: o.nz })), fr = faces[faces.length - 1];
    const cx = fr.pts.reduce((s, q) => s + q[0], 0) / fr.pts.length, cy = fr.pts.reduce((s, q) => s + q[1], 0) / fr.pts.length; let r = Infinity;
    fr.pts.forEach((q, k) => { const w = fr.pts[(k + 1) % fr.pts.length], dx = w[0] - q[0], dy = w[1] - q[1]; r = Math.min(r, Math.abs(dy * (cx - q[0]) - dx * (cy - q[1])) / (Math.hypot(dx, dy) || 1)); });
    // its outline: the hull of the points seen
    const pts = [], seen = new Set(); for (const o of faces) for (const q of o.pts) { const k = Math.round(q[0] * 10) + "," + Math.round(q[1] * 10); if (!seen.has(k)) { seen.add(k); pts.push(q); } }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
    for (const q of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (let k = pts.length - 1; k >= 0; k--) { const q = pts[k]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    return (_DICE_SOLID_CACHE[kind] = { kind, faces, hull: lo.slice(0, -1).concat(hi.slice(0, -1)), front: { cx, cy, r } });
}
// a small picture of its die (tap to look at its mods whenever). PLACEMENT (owner 2026-12-24): inside the creature view
// on the creature card (js/unitinfo.js) and on the battle roster card / mini squad roster in battle (js/cardfan.js,
// bottom-right, live face) — NOT on command-center roster cards, not in the follower item slots. The salvaged energy
// gem behind the die is hidden for now (owner 2026-12-24); upgrade-ready glow in battle. Ticks NOT on die.
function diceChipButton(a, cls, onTap) {
    if (typeof document === "undefined" || !a) return null;
    const d = diceCoreOf(a), b = document.createElement("button");
    b.className = "dice-chip " + (cls || ""); b.type = "button"; b.setAttribute("data-family", d.family); b.setAttribute("data-shape", d.fam.shape);
    const live = diceLiveLabel(a), ready = cls === "cf-dice" && typeof cardBattleOpenRollReady === "function" && cardBattleOpenRollReady(a), link = live && diceLinkOf(a);   // (ready: ROUND 1's one roll, still to give)
    if (live) b.classList.add("live");
    if (ready) b.classList.add("ready");
    b.title = d.fam.label + " " + d.fam.shape + (live ? " · " + live : " · DICE CORE") + (ready ? " · TAP TO ROLL IT" : "");
    b.setAttribute("aria-label", b.title);
    if (DICE_ENERGY_ART_ON) { const img = document.createElement("img"); img.className = "dice-chip-art"; img.alt = ""; img.src = diceEnergyArt(a); b.appendChild(img); }   // (hidden for now)
    const cv = document.createElement("canvas"); cv.width = 96; cv.height = 96; cv.className = "dice-chip-die";
    try { _diceIcon(cv.getContext("2d"), a, diceLiveFaces(a)[0] ? diceLiveFaces(a)[0].face : d.fam.signature); } catch (e) {}
    b.appendChild(cv);
    if (live || ready) { const s = document.createElement("span"); s.className = "dice-chip-face" + (link ? " link" : ""); s.textContent = ready ? "ROLL" : link ? DICE_CATEGORIES[link].label + " LINK" : live;   /* (a link: its colour alone, its shared abilities in the die's panel and the log; the whole list hid the plate's energy) */ s.style.color = ready ? "#ffd97a" : diceLiveColor(a); b.appendChild(s); }
    b.addEventListener("click", ev => { ev.stopPropagation(); if (onTap) onTap(a); else if (ready && cardBattleOpenRoll(a)) return; else diceOpenPanel(a); });
    return b;
}
// open the inspect/mods panel standalone (roster dice picture, battle plate): strong glass over the live screen
function diceOpenPanel(a) {
    if (typeof document === "undefined" || !a) return null;
    diceClosePanel();
    const over = document.createElement("div"); over.id = "diceOver"; over.className = "dice-over";
    const card = document.createElement("div"); card.className = "dice-over-card";
    const p = diceCorePanel(a, () => diceClosePanel());
    card.appendChild(p); over.appendChild(card);
    over.addEventListener("click", ev => { if (ev.target === over) diceClosePanel(); });
    document.body.appendChild(over);
    return over;
}
function diceClosePanel() {
    if (typeof document === "undefined") return;
    const over = document.getElementById("diceOver");
    if (over) { const p = over.querySelector(".dc-panel"); if (p && p._dcStop) p._dcStop(); over.remove(); }
}
// THE BUILD, inside the panel (battle only): the four colours, 2 energy each, with the face that comes and the one that goes. Never a forced menu: the player opens it from the die on the roster plate
function diceLevelHead(a) {   // the panel's line over the faces: what it shows in a battle; outside one, what its die has taken and your shards
    const live = diceLiveLabel(a), link = diceLinkOf(a), box = _dcEl("div", "dc-up"), n = diceLevelCount(a);
    if (_diceB) { if (!live) return null; box.appendChild(_dcEl("div", "dc-en", "Showing: " + live + (link ? " (linked, " + DICE_CATEGORIES[link].label + ")" : "") + ", until its next roll.")); return box; }
    box.appendChild(_dcEl("div", "dc-eh", "UPGRADES " + n + " / " + DICE_LEVELS.most + " \u00b7 YOU HAVE \u25c6" + (typeof shardCount === "number" ? shardCount : 0)));
    box.appendChild(_dcEl("div", "dc-en", diceCoreOf(a).unformed ? "Evolve it first: its species decides its die." : "Shards make an effect stronger, for good: \u25c6" + DICE_LEVELS.price.join(", then \u25c6") + "."));
    return box;
}
function diceLevelRow(a, face, refresh) {   // a face's level under its words, and the button for the next (two taps, as the shop's)
    if (!DICE_LEVEL[face]) return null; const lv = diceLevelOf(a, face), top = DICE_LEVELS.price.length, box = _dcEl("div", "dc-lv"), now = lv ? diceLevelWords(a, face, lv) : "";
    if (lv) box.appendChild(_dcEl("div", "dc-lvn", "LEVEL " + lv + " \u00b7 " + now));
    if (_diceB || lv >= top || diceCoreOf(a).unformed) return lv ? box : null;
    const why = diceLevelWhyNot(a, face), words = "\u25c6" + DICE_LEVELS.price[lv] + " \u00b7 " + diceLevelWords(a, face, lv + 1), b = _dcEl("button", "dc-lvb", words); b.type = "button"; b.setAttribute("data-face", face);
    if (why) { b.disabled = true; b.title = why; b.textContent = words + (why.indexOf("NEEDS") === 0 ? "" : " \u00b7 " + why); }
    b.addEventListener("click", () => { if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "TAP AGAIN \u00b7 " + words; return; } if (diceLevelUp(a, face) && refresh) refresh(); });
    box.appendChild(b); return box;
}
