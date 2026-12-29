// ─────────────────────────────────────────────────────────
//  THE DAMAGE SYSTEM (docs/COMBAT.md §7; docs/NEXT-UPDATE.md, build A)
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2026-11-02): six damage types, each race and each follower subclass weak to some (×1.3) and resisting some (×0.7); and of the followers' attacks:
// "every single one of their attacks is half special and half physical ... and it's skewed depending on how it's laid out. And special attack is basically elemental damage."
//
// A HIT has two parts (dmgApply, called by applyDamage, js/helpers.js, for a hit that says what it is):
//   PHYSICAL   of the attack's type (slashing, piercing, projectile, crushing, earthquake)
//   ELEMENTAL  in the attacker's element
// How a hit splits:
//   a follower's   its number × (½ ATK + ½ SP.ATK); an attack typed Elemental ¼ and ¾, its physical quarter untyped. Each attack's number is retuned
//                  (dmgNorm) so its class's average damage stays where it was when the attack read one stat.
//   an enemy's     all physical; half and half if the enemy has an element
//   the player's and a turret's   all of its type (they have no SP.ATK); a weapon's element still sets the triangle on the whole hit, as before
// Then each part meets the target's row (dmgRow: a follower's subclass; the player, an egg, a turret none; the creatures' races went with them, 2026-12-11),
// and the elemental part the element triangle (the wheel of twelve, js/elements.js getElementMultiplier; docs/COMBAT.md §11). A word for each part that met
// a weakness or a resistance floats over the target (SLASHING WEAK!, FIRE RESIST).
//
// What a hit is, passed as applyDamage's 7th argument (the constants below, so no hit makes garbage):
//   a follower's attack   { which: "main" | "alt" | "special", stat: "atk" | "sp" }: the type comes from its form (DMG_FORM); `stat` is the stat its number reads
//   anyone else's         { type, element?, player? }
// A hit with none keeps the old rule: the triangle on the whole hit (a burn's tick, a pool's, a reflected hit, a card's echo, a set amount).

const DMG_TYPES = ["slashing", "piercing", "projectile", "crushing", "earthquake", "elemental"];
const DMG_LABEL = { slashing: "SLASHING", piercing: "PIERCING", projectile: "PROJECTILE", crushing: "CRUSHING", earthquake: "EARTHQUAKE", elemental: "ELEMENTAL" };
const DMG_SHORT = { slashing: "SLASH", piercing: "PIERCE", projectile: "SHOT", crushing: "CRUSH", earthquake: "QUAKE", elemental: "ELEM" };   // the enemy card's row (js/mixtool.js; the owner approved "Short words", 2026-11-06)
// ADVANTAGES COUNT FOR MORE, AND NOTHING DOES NOTHING (the owner, 2026-11-23: "if the player has an advantage it can go all the way up to 3 times that, but I don't like it how the player seemingly
// attacks creatures at the low level game and does no damage because of the resistances"; asked: advantages "Stack up to x3", resistances "Mild, never zero"). A weakness is ×1.75 (1.3 till build
// 2026-11-17dc), as an element's match-up is (js/elements.js); they multiply, and a hit is never more than DMG_ADV_CAP times what it would be with none. A resistance is ×0.7 as it was. What was
// IMMUNE (ice against core; the roly-poly to Crushing and Slashing till it was deleted, 2026-12-11) is a strong resistance, DMG_IMMUNE, and never nothing. 1.75 and 0.5 are the agent's, PROVISIONAL.
const DMG_WEAK = 1.75, DMG_RESIST = 0.7, DMG_IMMUNE = 0.5, DMG_ADV_CAP = 3;
const DMG_PHYSICAL_W = 0.5, DMG_ELEMENTAL_W = 0.75;   // the elemental share of a follower's attack: half and half; an Elemental attack a quarter and three quarters
const DMG_LEAN_STEP = 0.1;                           // a form's lean: each step moves 10% between ATK and SP.ATK (docs/COMBAT.md §7.7)

// What each follower subclass is weak to and resists (docs/COMBAT.md §7.8)
const DMG_SUBCLASS = {
    spinelegged: { weak: ["crushing", "earthquake"],  resist: ["slashing", "piercing"] },   // (the Crustacean's, renamed: build 2026-11-08h)
    mollusk:    { weak: ["slashing", "piercing"],     resist: ["crushing", "earthquake"] },
    elemental:  { weak: ["earthquake", "projectile"], resist: ["slashing", "piercing"] },   // (resisted Elemental till the wheel of twelve, 2026-12-07: the owner, "Fix Elemental", then "Slashing + piercing": the Mages hurt each other plainly)
    drone:      { weak: ["crushing", "elemental"],    resist: ["piercing", "projectile"] },
    jelly:      { weak: ["slashing", "elemental"],    resist: ["crushing", "projectile"] },
    golem:      { weak: ["crushing", "earthquake"],   resist: ["piercing", "projectile"] },   // "cracked by force" (the owner, 2026-12-25, of three the agent offered): force cracks stone, points bounce off (it had the Elementals' row, provisional, from 2026-12-24)
};
// Each form's attacks (docs/COMBAT.md §7.4): its main attack (the plain hit and its element's physical move, or a Mage's shot) and its alternate (its signature
// move or a technician's ability). An element special is Elemental for everyone.
// `extra` (build 2026-11-13v): the type of the form's EXTRA attack, its second move (js/evolution.js THE FOUR EXTRA ATTACKS: each hit says its own type; this is the record of it for the coverage
// grid, balance.html and tests/damage.js). dmgFormType does not read it.
const DMG_FORM = {
    quillstone: { main: "piercing",   alt: "projectile", extra: "slashing" },
    maw:        { main: "slashing",   alt: "piercing" },
    staticorb:  { main: "crushing",   alt: "piercing" },   // (alt Piercing since build 2026-11-13j: every element has Slashing, Piercing, Crushing and Elemental among its forms, the owner, 2026-11-13)
    electroskink: { main: "slashing", alt: "crushing" },   // (build 2026-11-08a; provisional: the owner has not given its attacks' types: slashing is what it hit with as an egg, BASH is Crushing)
    jellyram:   { main: "crushing",   alt: "crushing" },   // (main Slashing in build 2026-11-13j, back to Crushing, a ram, 2026-11-13k: the owner, "you can change Jelly Ram's main")
    seeper:     { main: "slashing",   alt: "earthquake", extra: "crushing" },   // (ERUPTION Crushing in build 2026-11-13j, back to Earthquake 2026-11-13k)
    mimic:      { main: "slashing",   alt: "earthquake", extra: "piercing" },
    thunderhead:{ main: "elemental",  alt: "elemental" },
    voidstar:   { main: "elemental",  alt: "elemental" },
    embercowl:  { main: "elemental",  alt: "elemental" },
    rimestar:   { main: "projectile", alt: "projectile" },
    hornshell:  { main: "projectile", alt: "elemental" },   // (alt Elemental since 2026-11-13j: the Core's Elemental; ECHO PULSE's own hit, DMG_HIT_ECHO, has been Elemental since 2026-11-09)
    rotshard:   { main: "projectile", alt: "elemental" },
    coralcrab:  { main: "crushing",   alt: "piercing" },    // (BLOOM's Technician, STONEPETAL, build 2026-11-08m: its head driving down, "crushing clause is fine"; its STAKE RING Piercing, build 2026-11-08n)
    sundew:     { main: "piercing",   alt: "elemental" },   // (SWEET SCENT: Elemental since 2026-11-13k, the owner; it poisons)    // (BLOOM's Brawler, build 2026-11-08k; its NECTAR STING Piercing since build 2026-11-08n, the owner: "The stem's blade stabs"; SWEET SCENT deals no damage)
    shrub:      { main: "elemental",  alt: "elemental", extra: "slashing" },   // (BLOOM's Mage, build 2026-11-08j: SEED SHOT and SEEDFALL, Elemental: the owner's pick, 2026-11-08)
    hammerslug: { main: "piercing",   alt: "crushing", extra: "slashing" },   // (main Piercing since 2026-11-13j: the Core's Piercing)
    gooproxy:   { main: "crushing",   alt: "crushing" },   // (main Piercing in build 2026-11-13j, back to Crushing, a goo slam, 2026-11-13k)
    thermite:   { main: "piercing",   alt: "crushing" },   // (BURROW STRIKE Piercing as before; alt Crushing: MAGMA VENT's burst since 2026-11-13k, the owner's THERMITE DRILL no longer hits enemies)
    blightspider:{ main: "piercing",  alt: "elemental" },
    hovershell: { main: "crushing",   alt: "earthquake" },
    igloo:      { main: "crushing",   alt: "elemental" },   // (main Crushing since 2026-11-13j: the Ice's Crushing)
    // THE WATER LINE (docs/WATER-LINE.md, stage 2; the owner, 2026-11-29): the Hydra Stone's WAVE SPLASH Crushing, the Tidestrider's WATER BOLT Projectile, the Divepod's WATER JET Crushing. Their
    // second attacks (stage 3): WHIRLPOOL Slashing, BOLT BARRAGE Elemental, PRESSURE JET Piercing: THE AGENT'S, PROVISIONAL, chosen so that water has the four types as every element has (the
    // owner, 2026-11-13: "each damage type, represented like piercing, slashing, crushing and magic or elemental"). Each hit says its own type (js/evolution.js DMG_HIT_WHIRL, _BARRAGE, _PJET).
    hydrastone: { main: "crushing",   alt: "slashing" },
    tidestrider:{ main: "projectile", alt: "elemental" },
    divepod:    { main: "crushing",   alt: "piercing" },
    // THE GROUND LINE (docs/GROUND-LINE.md §3.5, §5.2, stage 2; the owner, 2026-12-11): DUSTJAW's bite Piercing (its new hood chomp Crushing since 2026-12-29), ADOBE's gravel Elemental, DUST FEELER's rubble blast Projectile. No `alt`
    // yet (an alt reads as the main until stage 3 gives their second attacks: the owner's types for them are Earthquake for DUSTJAW's and round ADOBE's boulder). GROUND has no Slashing and
    // no Crushing attack: the owner's choice, an exception to "every element has the four" (docs/DECISION-LOG.md).
    dustjaw:    { main: "crushing", alt: "crushing" },   // (HOOD CHOMP, "DUSTJAW: Crushing": the owner, 2026-12-29; the worm's bite was Piercing. BULLDOZE, its second attack: Crushing, THE AGENT'S, PROVISIONAL; FROM UNDER's was Earthquake)
    adobe:      { main: "elemental", alt: "earthquake" },   // (BOULDER, its second attack: "earthquake damage to tiles around it", the owner, 2026-12-11; js/groundmoves.js)
    dustfeeler: { main: "projectile" },
    // THE ROCK LINE (docs/ROCK-LINE.md; the owner, 2026-12-26): GRINDSTONE's grinding chew Crushing, CAPSTONE's crystal beam Elemental, AMBERLASH's tongue whip Slashing. No `alt` until their second
    // attacks are built (an alt reads as the main).
    grindstone: { main: "crushing" },
    capstone:   { main: "elemental", alt: "crushing" },   // (RING OF STONES: stones, Crushing; THE AGENT'S, PROVISIONAL)
    amberlash:  { main: "slashing" },
    // THE METAL LINE (docs/METAL-LINE.md; the owner, 2026-12-27): DEADWEIGHT's chain whip Slashing, SILVERHOOD's knives and the ACCELERATOR BUG's prong jab Piercing. DEADWEIGHT's chain hook drags its
    // enemy onto its spikes: Piercing, THE AGENT'S, PROVISIONAL.
    deadweight:     { main: "slashing", alt: "piercing" },
    silverhood:     { main: "piercing" },
    acceleratorbug: { main: "piercing" },
};
// THE ULTIMATES' TYPES (the owner, 2026-12-20, of the evolve room: "Mention what type of damage the ultimate does"): the kinds of hit each form's Ultimate lands on enemies in a card battle,
// as its own code has it (each Ultimate passes its hit to applyDamage itself: js/elements.js, js/cardults.js, js/groundmoves.js; DMG_HIT_SPECIAL is Elemental); [] for one that does no damage
// (it swallows, shields, walls, soaks or tunnels). Read only by what shows it (js/evolveroom.js); tests/cardbattle.js plays every Ultimate and holds this to the kinds it actually lands. A status
// it leaves (BURNING's tick) is not the Ultimate's own hit.
const DMG_ULT = {
    quillstone: ["elemental"], embercowl: ["elemental"], thermite: ["crushing"], electroskink: ["elemental"], staticorb: ["crushing", "elemental"], thunderhead: ["elemental"],
    hovershell: ["slashing", "elemental"], maw: [], rimestar: ["elemental"], igloo: ["elemental"], hammerslug: ["elemental"], voidstar: ["crushing"], mimic: ["crushing"], jellyram: [],
    gooproxy: ["elemental"], hornshell: ["elemental"], seeper: ["elemental"], rotshard: ["elemental"], blightspider: ["elemental"], shrub: ["elemental"], sundew: ["elemental"], coralcrab: [],
    hydrastone: ["elemental"], tidestrider: [], divepod: [], dustjaw: ["earthquake"], adobe: [], dustfeeler: [],
    grindstone: ["crushing"], capstone: ["elemental"], amberlash: ["slashing"],
    deadweight: ["crushing"], silverhood: ["piercing"], acceleratorbug: [],   // (LAUNCHES THE TEAM: its friends' own hits, each of its own kind)
};
// a form's Ultimate's kinds of hit (a copy), or null for a form not in the table
function dmgUltTypes(id) { id = id && DMG_RETIRED[id] || id; return id && DMG_ULT[id] ? DMG_ULT[id].slice() : null; }
// THE FOUR TYPES PER ELEMENT (the owner, 2026-11-13: every element has Slashing, Piercing, Crushing and Elemental among its forms' attacks) has one exception, the owner's own (2026-12-11, asked with
// the exception named in the option: docs/GROUND-LINE.md §3.5): GROUND has no Slashing attack (it had no Crushing either till 2026-12-29, when DUSTJAW's bite, its only Piercing one, became a Crushing hood chomp: the owner's; so it has no Piercing now). No rule of the game reads this: the balance page's coverage grid (tools/balance.js)
// and tests/damage.js do, so a cell left empty on purpose is not listed as one waiting for an attack.
const DMG_NO_TYPE = { ground: ["slashing", "piercing"] };
// The ten retired forms copy the form that replaced each (docs/COMBAT.md §7.8): attack types, lean and row. PETAL BLAZE, BUNKER BLOOM's own move, is Elemental.
const DMG_RETIRED = { bloom: "quillstone", reaver: "thunderhead", serpent: "voidstar", warden: "jellyram", manta: "staticorb", prism: "staticorb", voltring: "staticorb", halo: "embercowl", caldera: "seeper", petal: "hornshell" };
const DMG_RETIRED_ALT = { bloom: "elemental" };
// An egg hits with its scythe legs; an egg Mage's shot is a shot.
const DMG_EGG = "slashing", DMG_EGG_SHOT = "projectile";

// The hits, made once (an attack passes one of these; nothing is allocated per hit)
const DMG_HIT_MAIN = Object.freeze({ which: "main", stat: "atk" });          // a follower's plain hit, its element's physical move, a job's attack
const DMG_HIT_SHOT = Object.freeze({ which: "main", stat: "sp" });           // a Mage's shot
const DMG_HIT_ALT = Object.freeze({ which: "alt", stat: "atk" });            // a signature move, a technician's ability (they read ATK)
const DMG_HIT_SPECIAL = Object.freeze({ which: "special", stat: "sp" });     // an element special, a fire eruption
const DMG_HIT_SPECIAL_ATK = Object.freeze({ which: "special", stat: "atk" });// the fire forms' FIRE BOMBS move (it reads ATK)
const DMG_HIT_LAUNCH = Object.freeze({ which: "alt", stat: "atk", type: "earthquake" });   // a follower thrown by the Kinetic Launcher, landing
const DMG_HIT_BASH = Object.freeze({ which: "alt", stat: "atk", type: "crushing" });      // BASH (js/evolution.js bash): Crushing, whatever the follower's form
const DMG_HIT_GUN = Object.freeze({ type: "projectile", player: true });     // the player's gun (the Gunslinger's machine gun), and the turrets
// (the Mutator's lash, Slashing, and the Technomancer's punch, Crushing, had their own kinds of hit here, DMG_HIT_LASH and DMG_HIT_PUNCH, until they went: build 2026-11-17at)
const DMG_HIT_SMASH = Object.freeze({ type: "crushing", player: true });   // the Gunslinger's SMASH, a close-up blow with its gun, a card of its turn in a card battle (js/cardbattle.js, docs/CARD-BATTLES.md §2.69; Crushing: the agent's reading of a smash)
const DMG_HIT_ARC = Object.freeze({ type: "elemental", element: "electric", player: true });   // the zap of ARC WARDEN, a Technomancer's Player card (js/technomancer.js _tcZap; the Technomancer's arc, until it went)
// the zap under another role's element (a Player card, js/playercards.js): the same hit in the role's element (rule 2: for the triangle), each made once
const _DMG_HIT_ARC_OF = {};
function dmgArcHit(el) { if (!el || el === "electric") return DMG_HIT_ARC; return _DMG_HIT_ARC_OF[el] || (_DMG_HIT_ARC_OF[el] = Object.freeze({ type: "elemental", element: el, player: true })); }

// ── LOOKUPS ───────────────────────────────────────────────
// The form that decides a follower's attacks, lean and row: its own, or the one that replaced a retired form; null for an egg
function dmgFormId(f) { const id = f && f.evolved; return id ? (DMG_RETIRED[id] || id) : null; }
// A follower's type for an attack: "main", "alt" or "special"
function dmgFormType(f, which) {
    if (which === "special") return "elemental";
    const id = dmgFormId(f);
    if (!id) return which === "main" && f && f.role === "sniper" ? DMG_EGG_SHOT : DMG_EGG;
    if (which === "alt" && f.evolved && DMG_RETIRED_ALT[f.evolved]) return DMG_RETIRED_ALT[f.evolved];
    const e = DMG_FORM[id]; return e ? (e[which] || e.main) : DMG_EGG;
}
// A follower's subclass (js/cards.js EQUIP_FORM_SUBCLASS, through its form or its replacement's)
function dmgSubclass(f) { const id = dmgFormId(f); return id && typeof EQUIP_FORM_SUBCLASS !== "undefined" ? (EQUIP_FORM_SUBCLASS[id] || null) : null; }
// The row a target is hit by: a follower's subclass; none for the player, an egg, a turret or the Crystal
function dmgRow(t) {
    if (!t || t.showcaseDummy) return null;   // (THE CATALOG'S DUMMY takes every type plainly: js/showcase.js)
    if (t.isFollower) { const s = dmgSubclass(t); return s ? DMG_SUBCLASS[s] || null : null; }
    return null;
}
function dmgRowMult(row, type) { return !row || !type ? 1 : row.immune && row.immune.indexOf(type) >= 0 ? DMG_IMMUNE : row.weak.indexOf(type) >= 0 ? DMG_WEAK : row.resist.indexOf(type) >= 0 ? DMG_RESIST : 1; }   // (an immune type: DMG_IMMUNE)
// HOW WELL A KIND OF HIT DOES ON ONE, BY THE WEAKNESSES ON ITS CARD (PICK THE ENEMY FIRST, js/cardfan.js; the owner, 2026-12-29): what dmgApply below makes of a follower's hit of `type` against `target`,
// over what it would do with no weakness or resistance: its species' row and the element chart alone (what the target's card shows as WEAK and RESISTS), no status, ward, armour or card of the moment.
// Nothing is changed or said. dmgMatch: 1 STRONG, -1 RESISTED, 0 neither, over an attack's kinds of hit ([]: no damage, 0); a share under DMG_MATCH_STEP is neither (the agent's, PROVISIONAL)
const DMG_MATCH_STEP = 0.03;
function dmgMatchMult(source, target, type, special) {
    if (!source || !target || !type) return 1; const elm = type === "elemental", w = elm ? DMG_ELEMENTAL_W : DMG_PHYSICAL_W, st = source.stats || {}, A = st.attack > 0 ? st.attack : 1, S = st.specialAttack > 0 ? st.specialAttack : 1;
    const phys = (1 - w) * A, elem = w * S * (!special && typeof energyPower === "function" ? energyPower(source) : 1), row = dmgRow(target), el = source.element && source.element !== "none" ? source.element : null;
    const pm = dmgRowMult(row, elm ? null : type), em = !el && source.element === "none" ? 1 : dmgRowMult(row, "elemental") * (el && target.element && typeof getElementMultiplier === "function" ? getElementMultiplier(el, target.elements || target.element) : 1);
    return phys + elem > 0 ? Math.min((phys * pm + elem * em) / (phys + elem), DMG_ADV_CAP) : 1;
}
function dmgMatch(source, target, types, special) {
    const L = (types || []).filter(Boolean); if (!L.length) return 0; let m = 0; for (const t of L) m += dmgMatchMult(source, target, t, special) / L.length;
    return m > 1 + DMG_MATCH_STEP ? 1 : m < 1 - DMG_MATCH_STEP ? -1 : 0;
}
// A form's lean (docs/COMBAT.md §7.7): Elemental species +1, spine-legged (the Crustacean's, renamed) and mollusk −1, a main attack typed Elemental +1 more; an egg none
function dmgLean(f) {
    const id = dmgFormId(f); if (!id) return 0;
    const s = typeof EQUIP_FORM_SUBCLASS !== "undefined" ? EQUIP_FORM_SUBCLASS[id] : null;
    let L = s === "elemental" || s === "golem" ? 1 : (s === "spinelegged" || s === "mollusk") ? -1 : 0;   // golem +1: the lean its forms had as elementals, kept (the owner, 2026-12-25: "GOLEM: +1 toward SP.ATK")
    if (DMG_FORM[id] && DMG_FORM[id].main === "elemental") L += 1;
    return L;
}
// The retune (docs/COMBAT.md §7.6, item 6): an attack that read one stat now reads a blend; this keeps its class's average damage where it was.
// The class's average ATK and SP.ATK come from its personalities (js/species.js); an evolved follower's SP.ATK was not raised by evolving before, so an
// attack that read SP.ATK is kept at that level for an evolved one too. The form's lean (§7.7) is in the blend as well, so a lean moves damage between
// the two parts without moving the form's average damage (§7.7: "the retune evens it out").
let _dmgMeans = null;
function _dmgClassMeans(role) {
    if (!_dmgMeans) {
        _dmgMeans = {};
        if (typeof FOLLOWER_TYPES !== "undefined" && typeof PERSONALITIES !== "undefined" && typeof BASE_STATS !== "undefined")
            for (const r in FOLLOWER_TYPES) {
                const ps = FOLLOWER_TYPES[r].personalities || []; let a = 0, s = 0;
                for (const p of ps) { a += BASE_STATS.attack * PERSONALITIES[p].attack; s += BASE_STATS.specialAttack * PERSONALITIES[p].specialAttack; }
                _dmgMeans[r] = ps.length ? { a: a / ps.length, s: s / ps.length } : { a: 10, s: 10 };
            }
    }
    return _dmgMeans[role] || _dmgMeans.brawler || { a: 10, s: 10 };
}
function dmgNorm(f, stat, w) {
    const role = f && (f.role === "sniper" || f.role === "camper") ? f.role : "brawler", m = _dmgClassMeans(role);
    const L = dmgLean(f) * DMG_LEAN_STEP;
    const blend = (1 - w) * m.a * (1 - L) + w * m.s * (1 + L);
    const was = stat === "sp" ? (f && f.evolved && typeof EVOLVE_MULT === "number" ? m.s / EVOLVE_MULT : m.s) : m.a;
    return blend > 0 ? was / blend : 1;
}

// ── A HIT ─────────────────────────────────────────────────
// The amount after its two parts meet the target (called by applyDamage before defense; a set amount and a reflected hit never come here).
// ELEMENTAL AND EARTHQUAKE ATTACKS CANNOT BE BLOCKED (the owner, 2026-12-11: "Every elemental attack", "Rule now"; docs/TECHNICIAN-SECONDARIES.md §3): the last hit's share that no block of a
// card battle touches (js/helpers.js applyDamage: BLOCK, the guard cards, a block's Instinct): the whole of an Elemental attack (a Mage's), the elemental part of a mixed one, the physical part of an
// Earthquake one. A hit of no element (an unevolved follower without an energy card) is plain and blockable. Both sides' blocks
const DMG_UNBLOCK = { on: true };
let dmgFreeShare = 0;
let dmgHush = false;   // (asked, not done: js/attackguess.js; no word said, nothing in the log)
let dmgBaseShare = 1;   // THE BONUS IN A HIT (docs/BATTLE-LOOK.md §2, 11): the last hit's share with no weakness, advantage or Opportunity in it (resistances kept); the battle view lands the rest second
function dmgApply(target, amount, source, element, hit) {
    let phys, elem, ptype, el, player = false, elType = false;
    if (source && source.isFollower && hit.which) {
        ptype = hit.type || dmgFormType(source, hit.which);
        const _cmw = source && (source._cbMod || source._cbModsOn) && typeof cardBattleMod === "function" ? cardBattleMod(source, target) : null, _cw = _cmw ? _cmw.w : undefined;   // (CARD TYPES: the MODIFY cards on the attack, js/cardbattle.js _cbModsMerge)   // (a chance card: HEAVY BLOW all physical, ELEMENTAL SURGE all elemental, js/cardbattle.js)
        const w = _cw !== undefined ? _cw : ptype === "elemental" ? DMG_ELEMENTAL_W : DMG_PHYSICAL_W;
        const st = source.stats || {}, A = st.attack > 0 ? st.attack : 1, S = st.specialAttack > 0 ? st.specialAttack : 1;
        const k = amount / (hit.stat === "sp" ? S : A) * dmgNorm(source, hit.stat, w);
        phys = k * (1 - w) * A; elem = k * w * S;
        if (hit.which !== "special" && typeof energyPower === "function") elem *= energyPower(source);
        if (typeof cardBattleEnergyBoost === "function") { const b = cardBattleEnergyBoost(source, hit); if (b !== 1) { phys *= b; elem *= b; } }   // ENERGY IN THE HAND (js/cardbattle.js, build 2026-11-17fs): each matching energy on it, +10% to its Secondary and, in its turn, its Ultimate   // ENERGY (js/energy.js, build 2026-11-13y): an evolved follower's cards of its own element scale the elemental part of its everyday hits and moves (not an Ultimate's or a special's)
        if (ptype === "elemental") { ptype = null; elType = true; }   // an Elemental attack's physical quarter has no type
        const _ce = _cw !== undefined && _cmw.elem ? _cmw.elem : null;   // (INFERNO LASH: all fire; UPHEAVAL: all ground; js/cardbattle.js _cbModsMerge: until 2026-12-27 read off the one-twist way alone, so a follower of another element hit with its own)
        el = _ce || element || source.element || null;
        if (el === "none") el = null;
    } else {
        ptype = hit.type || null; player = !!hit.player;
        el = hit.element || element || (source && source.element) || null;
        if (el === "none") el = null;   // NO ELEMENT (js/config.js; an unevolved follower without an energy card, docs/ENERGY-CARDS.md): its hit is plain, ×1 against everything
        let w = 0;
        if (ptype === "elemental") { w = 1; ptype = null; elType = true; }
        else if (el && !player) w = 0.5;           // an enemy with an element: half and half
        phys = amount * (1 - w); elem = amount * w;
    }
    const row = dmgRow(target);
    let pm = dmgRowMult(row, ptype);
    if (phys > 0 && typeof groundArmourMult === "function") pm *= groundArmourMult(target, ptype);   // BRICK ARMOUR (ADOBE's ability: js/groundmoves.js): a Slashing, Piercing or Crushing part ×DMG_RESIST more
    // a hit of NO ELEMENT: its elemental part meets nothing (no race's Elemental row, no triangle, no word): plain, ×1 against everything (docs/ENERGY-CARDS.md §11, the agent's reading)
    const bare = !el && !!source && source.element === "none";
    let em = 1, emBase = 1;   // (emBase: the same with no weakness or advantage in it, only what resists: dmgBaseShare)
    if (elem > 0 && !bare) { em = dmgRowMult(row, "elemental"); emBase = Math.min(em, 1); if (el && target.element && typeof getElementMultiplier === "function") { const g = getElementMultiplier(el, target.elements || target.element); em *= g; emBase *= Math.min(g, 1); } }
    // A WARD (js/cards.js EQUIP_WARDS, build 2026-11-17ju): a follower wearing the ward of the hit's element takes its element's part ×DMG_RESIST, on top of the wheel (the owner, 2026-12-11: "×0.7, stacks")
    if (elem > 0 && !bare && el && target.isFollower && typeof equipWardMult === "function") { const wm = equipWardMult(target, el); if (wm !== 1) { em *= wm; emBase *= wm; } }
    // a player's weapon with an element (the gun's round in the selected element, or a role's) still sets the triangle on the whole hit, as it did
    let whole = 1, opp = 1;   /* (opp: an Opportunity card's share, on top of the cap: the cap is on the advantages themselves) */
    if (player && phys > 0 && el && target.element && typeof getElementMultiplier === "function") whole = getElementMultiplier(el, target.elements || target.element);
    const wholeBase = Math.min(whole, 1);
    // OPPORTUNITY (a Brawler's cards, js/cards.js equipOpportunity; docs/UNIVERSAL-AND-PLAYER-CARDS.md): each weakness the hit exploits adds the card's share to the whole hit, the openings adding up (the owner, 2026-11-02).
    // The four: the target's race weak to the hit's physical type, weak to Elemental (both parts count), an element match-up (the triangle's ×1.3), a stunned or sleeping target (not a glitched one). On ice against core the
    // elemental part is nothing, and the bonus falls on the physical part that lands.
    if (source && source.isFollower && source.cards && typeof equipOpportunity === "function") {
        const op = equipOpportunity(source);
        if (op > 0) {
            let n = 0;
            if (phys > 0 && pm > 1) n++;
            if (elem > 0 && !bare && dmgRowMult(row, "elemental") > 1) n++;
            if (elem > 0 && el && target.element && typeof getElementMultiplier === "function" && getElementMultiplier(el, target.elements || target.element) > 1) n++;
            if (target.stunned > 0 || target.asleep > 0) n++;
            if (n) opp = 1 + op * n;
        }
    }
    _dmgWords(target, ptype, pm, elem > 0 ? el : null, em);
    // THE STATUSES ON WHAT A HIT DOES (js/combat.js; docs/COMBAT.md §6), after the words (a weakness's words, not a status's): BURNED, the physical part of a Slashing, Piercing or Crushing hit
    // ×BURN_PHYSICAL.mult; SOAKED, the electric, toxic or ice part ×SOAKED.extra (js/combat.js soakedMult; a player's weapon of one of them: the whole hit, as the triangle is). Inside the cap; a bonus to the battle view (dmgBaseShare).
    if (phys > 0 && target.burning > 0 && typeof BURN_PHYSICAL !== "undefined" && BURN_PHYSICAL.types.indexOf(ptype) >= 0) { pm *= BURN_PHYSICAL.mult; if (typeof statusComboNote === "function") statusComboNote(target, "sears"); }   // (A COMBO: said if the hit lands, js/combat.js)
    { const sk = typeof soakedMult === "function" ? soakedMult(target, el) : 1; if (sk !== 1) { if (elem > 0 && !bare) em *= sk; if (player && phys > 0) whole *= sk; if (((elem > 0 && !bare) || (player && phys > 0)) && typeof statusComboNote === "function") statusComboNote(target, STATUS_COMBO_SOAK[el]); } }
    const bur = typeof groundBuriedMult === "function" ? groundBuriedMult(target, source) : 1;   // BURIED (DUST FEELER's ability: js/groundmoves.js): the whole hit ×DMG_RESIST from a striker not next to it
    const dug = typeof groundDugMult === "function" ? groundDugMult(target) : 1;   // DIGS IN (DUSTJAW's ability: js/groundmoves.js): the whole hit, 30% less, on one that has not moved this round
    const total = Math.min((phys * pm + elem * em) * whole, (phys + elem) * DMG_ADV_CAP) * opp * bur * dug, base = (phys * Math.min(pm, 1) + elem * emBase) * wholeBase * bur * dug;
    dmgBaseShare = total > 1e-9 && base < total - 1e-9 ? Math.max(0, base / total) : 1;
    { const raw = phys * pm + elem * em, free = bare ? (ptype === "earthquake" ? phys * pm : 0) : elType ? raw : (ptype === "earthquake" ? phys * pm : 0) + elem * em;   // (THE BLOCK RULE: its share no block touches)
      dmgFreeShare = raw > 1e-9 ? Math.max(0, Math.min(1, free / raw)) : (elType && !bare ? 1 : 0); }
    return total;
}
// A word for each part that met a weakness or a resistance; one set a target every 12 frames, so a flurry does not stack them
function _dmgWords(t, ptype, pm, el, em) {
    if (dmgHush || typeof floatingTexts === "undefined" || (pm === 1 && (!el || em === 1))) return;
    const f = typeof frame !== "undefined" ? frame : 0;
    if (t._dmgWordAt !== undefined && f - t._dmgWordAt < 12 && f >= t._dmgWordAt) return;
    t._dmgWordAt = f;
    let n = 0;
    // BESIDE the creature, clear of its name plate (the owner, 2026-11-02): to its right at its body's height (dx, dy in pixels), each word starting a little past its side
    // (centred text: half its width, about 3.3 px a letter at 11 px, plus the gap), the physical part's word over the elemental part's; they drift up slowly (about 18 px
    // in their 40 frames), so they stay beside the body and never climb into the name plate
    const put = (text, good) => { floatingTexts.push({ world: true, x: t.x, y: t.y, dx: 28 + String(text).length * 3.3, dy: 10 + 13 * n, text, color: good ? "#ffcc00" : "#88aaff", size: 11, life: 40, vy: -0.015 }); if (typeof battleWordTag === "function") battleWordTag(floatingTexts[floatingTexts.length - 1], t); n++; };   // (over one of your followers, in a fight, it flies out of its card too: js/battleview.js)
    if (ptype && pm !== 1) put(DMG_LABEL[ptype] + (pm > 1 ? " WEAK!" : pm === 0 ? " IMMUNE" : " RESIST"), pm > 1);
    const elName = (typeof ELEMENTS !== "undefined" && el && (ELEMENTS.find(e => e.id === el) || {}).label) || el;   // (its element's name: BLOOM's id is "blossom", build 2026-11-08j)
    if (el && em !== 1) put(String(elName).toUpperCase() + (em > 1 ? " WEAK!" : em === 0 ? " IMMUNE" : " RESIST"), em > 1);
    if ((pm !== 1 || (el && em !== 1)) && typeof cardBattleLogMult === "function") cardBattleLogMult(t, { ptype: ptype && pm !== 1 ? DMG_LABEL[ptype] : null, pm, el: el && em !== 1 ? String(elName).toUpperCase() : null, em });   // (THE BATTLE LOG says it too: the owner, 2026-12-26, "doesn't it resist it? And I don't see anything about that")
}
