// THE EFFECT MARKS (docs/EFFECT-MARKS.md; the owner, 2026-12-26: "The symbol language of the upgrades from dice and cards in player cards and battle log", "I don't know the symbols", "Symbol + short
// words", "Both together", "No, just the effect", "Same symbols + result"; the drafts design/battle/effect-marks-draft*.jpg, "Yes, build it, and show the enemy's marks too"): in the glass look, what the dice
// and the cards do to a follower NOW, each thing one symbol and short words, the same everywhere: on its plate at the left (js/cardfan.js _cfPlate), on an enemy's label (js/cardbattle.js _cbPinGlass) and in
// the battle log (js/cardbattle.js _cbPeekDom, _cbLogDom). A tap on the marks says where each comes from: the die's or the card's own picture, its name and its words. It shows; it changes no rule.
// AN ENEMY'S FACE-DOWN CARDS ARE NEVER READ HERE: of the other side only what is already seen is told (its die, its block, a shield, a card as it strikes). Which symbol, word and colour a thing has
// are the agent's, from the draft, provisional.

// THE SIXTEEN: the word, the colour, `bad` (it is against the one that has it). Their shapes: js/cardicons.js "fx:"
const FX_MARKS = {
    hard:   { word: "HITS HARDER",   col: "#ff9a4a" }, soft:  { word: "HITS SOFTER",  col: "#ff6b7d", bad: true },
    less:   { word: "TAKES LESS",    col: "#5fb4ff" }, more:  { word: "TAKES MORE",   col: "#ff6b7d", bad: true },
    miss:   { word: "DODGES",        col: "#c9b8ff" }, sure:  { word: "CAN'T MISS",   col: "#ffd84a" },
    move:   { word: "MOVES",         col: "#6be08a" }, stuck: { word: "CAN'T MOVE",   col: "#ff6b7d", bad: true },
    push:   { word: "PUSHES",        col: "#6be08a" }, multi: { word: "HITS MORE",    col: "#ff9a4a" },
    back:   { word: "HITS BACK",     col: "#ff9a4a" }, firm:  { word: "STANDS FIRM",  col: "#5fb4ff" },
    energy: { word: "ENERGY",        col: "#ffe04a" }, again: { word: "EXTRA TURN",   col: "#ffd84a" },
    heal:   { word: "HEALS",         col: "#ff8fc8" }, hurt:  { word: "HURTS ITSELF", col: "#ff6b7d", bad: true },
};
// a status keeps the icon it has on the enemies' labels (js/cardbattle.js CB_PIN_COND): what putting it on is called
const FX_STATUS_DOES = { burning: "BURNS", bleeding: "MAKES IT BLEED", poisoned: "POISONS", soaked: "SOAKS", stunned: "STUNS", slowed: "SLOWS", asleep: "PUTS TO SLEEP", glitched: "GLITCHES", shredded: "SHREDS", blinded: "BLINDS" };
// WHAT EACH DIE FACE AND CARD SHOWS. A mark is its key; =WORD, its own word here; ? only sometimes (its words say when); ! against it. st_: a status's icon; el_: an element's (el_own: its own; el_last:
// the one it borrows). Several are split by |
const FX_FACE = {
    double: "hard", power: "hard", fumble: "soft|hurt", coil: { brawler: "hard", sniper: "hard|energy=+1 ENERGY", camper: "again=2ND READY" },
    loosebrick: "hard|more", halfburied: "miss|stuck", groundswell: "push", newcourse: "less", standing: "firm", carvedin: "energy=COSTS LESS",
    bitestep: "move", kickleg: "less=NEXT HIT DOES 0|hurt", threeleg: "move", spinecage: "less|back", clawcarapace: "less", regrow: "heal=HEALED",
    jumpsgap: "multi", thinsout: "miss=DODGES 1 HIT|soft", landsahead: "move", banksfire: "energy=+1 ENERGY", visitor: "el_last", calm: "energy=COSTS LESS",
    shutson: "back", roomdeeper: "less|soft", draghouse: "less", shutlid: "less|firm", roomfortwo: "less=GUARDS AN ALLY", closedearly: "energy=COSTS LESS",
    dentback: "hard", dentslide: "less|move", pours: "move", ripples: "less", ondisplay: "el_last", passeson: "energy=COSTS LESS",
    onetrack: "hard", altitude: "miss", docks: "move", reroute: "less", seenbefore: "less", nothingwasted: "energy=COMES BACK",
};
const FX_ONCE = { kickleg: 1, thinsout: 1, shutson: 1 };   // (spent by the first hit: only its price is left)
const FX_CARD = {
    block: "less",
    heavy_blow: "hard|push", guard_break: "sure=BREAKS A BLOCK", elem_surge: "sure=STATUS LANDS", perfect_block: "less=NEXT HIT DOES 0", counter: "less|back", quick_step: "again=2 ORDERS", focus: "hard|sure", rally: "heal",
    tag_team: "hard=TAGS ITS TARGET", overcharge: "hard|stuck=RESTS NEXT", cover: "less=GUARDS AN ALLY", crushing_tide: "multi|push?", spring_tide: "push=RECYCLES CARDS", high_water: "hard?",
    seep: "st_poisoned|push=DUMPS 1 CARD", fester: "hard?", linger: "st_poisoned=LASTS LONGER|push=DUMPS CARDS", expiration_date: "hard?", bad_batch: "push=DUMPS 3 CARDS", contagion: "st_poisoned", corrode: "st_shredded", virulence: "st_poisoned", noxious_cloud: "st_poisoned", splash: "st_soaked", undertow: "push=PULLS",
    wash_away: "heal=CLEARS STATUSES", riptide: "push|st_soaked", elem_block: "less=NEXT HIT DOES 0|back", tidal_surge: "push|st_soaked", double_time: "again=2 ORDERS", charge: "hard?", breakthrough: "push|move",
    inferno_lash: "st_burning|el_fire", flashpoint: "st_shredded?|st_burning?", feed_the_fire: "hard", nothing_left_to_lose: "hard?", kindle: "energy=+1 ENERGY|soft=LOSES HEALTH", attune: "el_own|again=DRAWS 1", static_field: "st_glitched|push=BURNS CARDS", capacitor: "again=DRAWS 3|energy=COSTS LESS", live_feed: "again=DRAWS CARDS", chain_reaction: "hard?", discharge: "hard", mark: "st_shredded",
    backlash: "hard?", finish: "hard?", pierce: "sure=THROUGH A BLOCK|st_slowed", stalk: "move|hard?", shatter_tc: "hard?|st_shredded?", cold_storage: "again=CARD ON ICE", permafrost: "less=FIRST HIT DOES 0", snowball: "hard=MORE PER FREEZE", flash_freeze: "again=CARD ON ICE", long_winter: "again=THAWS CHEAPER", cold_case: "again=CARD ON ICE", deep_freeze: "hard?", swap: "move=TRADES PLACES|again=TRADES A CARD", lost_and_found: "again=TRADES A CARD", deja_vu: "hard", smoke_step: "miss=HIDDEN|move", bait: "push=LURES IT", void_pull: "push=PULLS|st_blinded",
    phase_swap_tc: "push=SWAPS TWO|st_shredded", shield_wall: "less", intercept: "less=GUARDS AN ALLY", quake: "multi|push", pushback: "less|push", nest_egg: "hard?", brace: "less", jab: "again=2 ORDERS, HALF", hunker: "less=NEXT HIT -25%", steady: "sure=CANNOT MISS", poke: "hard=+10%", shove: "push|soft", lucky_swing: "hard?=COIN FLIP", bulk_buy: "hard=MORE PER CARD", snack: "heal", huddle: "less=NEXT HIT -25%", spare_change: "energy=+1 ENERGY", rain_check: "again=DRAWS 1", bastion: "less=2 HITS DO 0|st_shredded", mend: "heal", second_spring: "push=RECYCLES CARDS", perennial: "heal", cleanse: "heal=CLEARS STATUSES", restore: "heal|energy=+1 ENERGY",
    stand_firm: "firm=CAN'T FALL", bloom_burst: "heal", raw_power: "hard", temper: "hard=STRONGER DIE", honed_edge: "hard?", amped: "hard", handoff: "multi=ALLY HITS TOO|push?=BURNS 1 CARD", on_a_roll: "hard?", refresh: "again=2ND READY",
    hold_the_line: "less=NEXT HIT DOES 0", power_share: "energy=+1 ENERGY", overclock: "move=+1 HEX", blast_shield: "less=NO SPREAD HITS", for_the_fallen: "hard", snooze_button: "energy=+2 NEXT ROUND|stuck=WAITS", brownout: "energy=+2 ENERGY|soft=ATTACKS LESS", plasma_drive: "energy=+2 ENERGY|soft=LOSES HEALTH", running_tab: "energy=GAINS ENERGY|soft=LOSES HEALTH", overdraft: "energy=+1 ENERGY", pace_trade: "again=SWAPS THE ORDER", shoulder_to_shoulder: "hard?|more?",
    ground_wire: "less=ELEMENTAL HALF|energy?=+1 ENERGY", heat_sink: "less=ELEMENTAL HALF|energy?=GAINS ENERGY", detour: "less=ELEMENTAL HALF|energy?=ALLY GAINS ONE", breaker_box: "less=ELEMENTAL HIT 0|energy?=+2 ENERGY", full_throttle: "hard?", grudge_match: "hard|again?=CARDS COME BACK", double_shift: "hard=WORKS TWICE",
    calibrate: "sure=ACCURACY +10|energy?=COMES BACK", cryostasis: "again=CARD ON ICE", double_tap: "again?=2ND HIT, HALF", high_dose: "heal=HEALS DOUBLE", reorder: "again=COMES BACK", time_release: "st_poisoned",   // (js/companycards.js)
    smoke_bomb: "miss=ALL MISS MORE", dead_reckoning: "sure=ONLY 85% AT MOST", short_fuse: "energy=COSTS LESS", open_stance: "energy=GAINS ENERGY", planted_feet: "sure=+1 REACH|stuck", early_bloom: "energy=COSTS LESS|soft", pay_dirt: "energy=DIGS ENERGY", dirty_work: "energy?=DIGS ENERGY", gold_rush: "hard?", cave_in: "multi|push=BURNS CARDS", upheaval: "st_poisoned|el_ground", tremor_step: "st_slowed|move=+1 HEX", heavy_load: "hard?", dump_truck: "push|again=DUMPS ITS OWN 4", hurl: "hard", wrecking_ball: "hard", rock_bottom: "hard", landslide: "multi|push=BURNS CARDS", gabion: "less", firewall: "less=FIRST HIT DOES 0|st_burning", heat_seeker: "hard?|sure?=CANNOT MISS", cauterize: "heal", blindside: "hard?", hazmat: "less|st_poisoned", breakwater: "less|again=RECYCLES CARDS", cold_pack: "heal|again=CARD ON ICE", heavy_petal: "hard?", hammered_in: "less=PLATES ON", layered_steel: "less", battering_ram: "hard?", shrapnel: "multi|st_bleeding", precision_cut: "st_bleeding", blood_thinner: "st_bleeding=BLEEDS LONGER", iron_supplement: "heal", hand_me_down: "less=PLATES MOVE", miswire: "el_own", reap_the_rot: "energy=GAINS ENERGY", pass_it_on: "heal=CLEARS STATUSES|push=ONTO AN ENEMY", double_dose: "hard|hurt=POISONS ITSELF", bitter_end: "hard?", head_rush: "again=DRAWS 2|hurt=POISONS ITSELF", cold_sweat: "less=FIRST HIT DOES 0|hurt=POISONS ITSELF", ash_ledger: "again=DRAWS 2",
    field_rig: "energy=COSTS LESS", sightline: "sure=+1 REACH|stuck", catchwire: "back", late_bloom: "hard=HARDER, LAST", hair_trigger: "again=ACTS FIRST|soft", sure_thing: "hard", all_nighter: "again=2 ORDERS", house_rules: "less=HITS DO 0", cash_out: "energy=+3 ENERGY", commercial_break: "stuck=ENEMY SITS OUT", skip_to_the_end: "energy=FREE ULTIMATE", plot_armor: "firm=CAN'T FALL",   // (js/vaultcards.js)
    res_ember_forge: "hard?", res_static_field: "energy=COSTS LESS", res_frosted_ground: "energy=COSTS LESS", res_warp_field: "energy=COSTS LESS", res_miasma: "energy=COSTS LESS", res_greenhouse: "heal=HEALS MORE", res_riptide_current: "energy=COSTS LESS",
    res_crosscurrent: "hard?", res_thin_air: "hard", res_open_circuit: "energy=1 COMES BACK", res_loose_earth: "stuck=SHORTER MOVES", res_quarry: "hard?", res_assembly_line: "less=PLATES DO MORE",
};
const FX_ROW = { gem: 17, gap: 6, room: 226, char: 7.1, most: 8 };   // the row on a plate: a gem, between two marks, the room for them, a letter's width at 11.3 px, the most gems

// ── THE MARKS OF ONE FOLLOWER ──
const _fxSpecs = new Map();
function fxSpec(s) {   // "hard|less=NEXT HIT DOES 0" as [{ k, w, bad, cond }]
    if (!s) return []; let L = _fxSpecs.get(s); if (L) return L;
    L = String(s).split("|").map(p => { const m = /^(\w+)([?!]*)(?:=(.+))?$/.exec(p); if (!m) return null; const M = FX_MARKS[m[1]]; return { k: m[1], w: m[3] || "", bad: m[2].indexOf("!") >= 0 || !!(M && M.bad), cond: m[2].indexOf("?") >= 0 }; }).filter(Boolean);
    _fxSpecs.set(s, L); return L;
}
function _fxPin(st) { return typeof CB_PIN_COND !== "undefined" ? CB_PIN_COND.find(c => c[0] === st) || null : null; }
function _fxEl(k, u) {   // the element an el_ mark stands for
    const id = k.slice(3); if (id !== "own" && id !== "last") return id; const own = u && u.element && u.element !== "none" ? u.element : "none"; if (id === "own" || typeof _dkSt !== "function") return own;
    let s = null; try { s = _dkSt(u); } catch (e) { s = null; } const f = s && typeof _dkFace === "function" ? (_dkFace(u, "ondisplay") ? s.hitEl : s.lastEl) : null; return f && f !== "none" ? f : own;
}
function fxWord(m, u) {   // a mark's words
    if (m.w) return m.w; if (FX_MARKS[m.k]) return FX_MARKS[m.k].word; if (m.k.indexOf("st_") === 0) return FX_STATUS_DOES[m.k.slice(3)] || m.k.slice(3).toUpperCase();
    if (m.k.indexOf("el_") === 0) { const e = _fxEl(m.k, u); return e === "none" ? "ITS ELEMENT" : typeof energyLabel === "function" ? energyLabel(e) : e.toUpperCase(); } return "";
}
function fxColour(k, u) { if (FX_MARKS[k]) return FX_MARKS[k].col; if (k.indexOf("st_") === 0) { const c = _fxPin(k.slice(3)); return c ? c[1] : "#cfd8e3"; } return typeof energyColor === "function" ? energyColor(_fxEl(k, u)) : "#cfd8e3"; }
// a mark's picture, a glass gem (js/icons.js); a status with no icon of its own (ASLEEP, BLINDED) its letter on its colour, as on the labels. `alone`: with its paint in it, for the canvas
function _fxArt(k, u, px, alone) {
    const col = fxColour(k, u), st = k.indexOf("st_") === 0 ? _fxPin(k.slice(3)) : null, head = n => '<svg xmlns="http://www.w3.org/2000/svg" class="ix-icon ix-sym" data-c="' + col + '" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true">' + n + "</svg>";
    if (k.indexOf("el_") === 0) { const e = _fxEl(k, u), id = (typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[e]) || e; return alone ? (typeof iconPicture === "function" ? iconPicture(id, col, px) : "") : typeof iconSVG === "function" ? iconSVG(id, col, px) : ""; }
    if (st && !st[2]) return head('<path d="M6.4 2.6 H17.6 L23 12 L17.6 21.4 H6.4 L1 12 Z" fill="' + col + '" stroke="#070b18" stroke-width="1.4"/><text x="12" y="17" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="14" fill="#05070f">' + (st[3] || "?") + "</text>");
    const id = st ? st[2] : "fx:" + k; if (alone) return typeof symbolPicture === "function" ? symbolPicture(id, col, px) : ""; return typeof symbolSVG === "function" ? symbolSVG(id, col, px) : "";
}
function fxGem(k, u, px) { return _fxArt(k, u, px || FX_ROW.gem, false); }
function _fxMine(u) { return !!_cb.squad && _cb.squad.indexOf(u) >= 0; }
function _fxHtml(t) { return typeof _cbEsc === "function" ? _cbEsc(String(t)) : String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
// a card's words as they stand on its face ([[KEYWORD]], {{number}}, <<when:>>: js/cardface.js), the catch after "But:" apart: { t, but } in page markup
function _fxFaceWords(face, foot) {
    const L = String(face || "").split(/<<But:>>\s*/), h = s => _fxHtml(s).replace(/\[\[([^\]]+)\]\]/g, "<b>$1</b>").replace(/\{\{([^}]+)\}\}/g, "<b>$1</b>").replace(/&lt;&lt;(.+?)&gt;&gt;/g, "$1").trim();
    return { t: h(L[0]) + (foot ? " " + h(String(foot).replace(/<\/?b>/g, "")) + "." : ""), but: L[1] ? h(L[1]) : "" };
}
function _fxNums(s) { return _fxHtml(s).replace(/((?:[+\u2212×x]|\b)\d+(?:\.\d+)?%?)/g, "<b>$1</b>"); }
function _fxDieWords(u, f) {   // a die face's words, its level's number, its catch apart
    const D = typeof DICE_FACES !== "undefined" ? DICE_FACES[f.face] : null; let note = D ? D.note : "", but = "";
    if (f.face === "coil") { const B = DICE_BATTLE.coilMult, k = (B[u.role] || B.brawler) + (f.lv || 0) * (DICE_COIL_STEP[u.role] !== undefined ? DICE_COIL_STEP[u.role] : DICE_COIL_STEP.brawler), x = "\u00d7" + (Math.round(k * 100) / 100);
        note = u.role === "camper" ? "Its Secondary is ready again at once." : u.role === "sniper" ? "Its attacks hit " + x + ", and it gained 1 energy." : "Its attacks hit " + x + "."; if (u.role === "camper" && f.lv) note += " It healed " + Math.round(diceLevelNum("coil", f.lv) * 100) + "%."; }
    else if (f.face === "power") note = "Its attacks hit \u00d7" + DICE_BATTLE.mult.power + ".";
    else if (f.face === "double") note = "Its attack hits \u00d7" + (typeof diceLevelNum === "function" ? diceLevelNum("double", f.lv) : 2) + ". Both sides see it coming.";
    else if (f.face === "regrow") note = "It healed " + Math.round((typeof diceLevelNum === "function" ? diceLevelNum("regrow", f.lv) : 0.1) * 100) + "% as it was rolled.";
    else { const m = /^(.*?)(?:, but (it .*)|; (its own .*))$/.exec(note); if (m) { note = m[1] + "."; but = m[2] || m[3]; } else if (f.face === "fumble") { note = ""; but = "it hits at \u00d70.75 and hurts itself, once a round, when it attacks."; }
        if (f.lv > 0 && typeof diceLevelWords === "function") { const w = diceLevelWords(u, f.face, f.lv); if (w) note += (note ? " " : "") + "Level " + f.lv + ": " + w + "."; } }
    const once = FX_ONCE[f.face] && f.used; if (once) note = "Spent by the first hit.";
    if (f.temper > 0) note += " TEMPERED: stronger still.";
    return { t: _fxNums(note.trim()), but: _fxNums(but) };
}
// EVERYTHING ON IT NOW, each with where it comes from: [{ src: "dice" | "card" | "state", id, name, on, marks, t, but }]. Of an enemy, what is seen alone
function fxEntries(u) {
    const out = []; if (typeof _cb === "undefined" || !u || _cb.phase !== "on" || u.dead || !(u.health > 0) || (typeof player !== "undefined" && u === player)) return out;
    const R = _cb.round, mine = _fxMine(u), CC = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE : {};
    const card = (id, spec, words, on) => { const C = id === "block" ? (typeof TACTIC_BLOCK !== "undefined" ? TACTIC_BLOCK : null) : CC[id], W = words ? { t: _fxNums(words), but: "" } : C ? _fxFaceWords(C.face, "") : { t: "", but: "" };
        out.push({ src: "card", id, name: C ? C.name : String(id).toUpperCase(), on: on || "", marks: fxSpec(spec || FX_CARD[id]), t: W.t, but: W.but }); };
    const state = (name, spec, words) => out.push({ src: "state", id: "", name, on: "", marks: fxSpec(spec), t: _fxNums(words), but: "" });
    // its order first: what stops it
    const rb = u._cbRestBy || "overcharge"; if (u._cbRest > 0 && u._cbRest === R) card(rb, "stuck=NO ORDER", rb === "overcharge" ? "It hit twice as hard last round, so it gets no order this round." : rb === "snooze_button" ? "It sleeps this round: no order." : "It played this card in SETUP. That was its turn."); else if (u._cbRest === R + 1) card(rb, "stuck=RESTS NEXT", "It gets no order next round."); else if (u._cbSnooze === R) card("snooze_button", "energy=+" + CARD_CHANCE.snooze_button.load + " NEXT ROUND", "It waits this round and wakes with energy the next. The round after that it waits again.");
    if (u._cbDim && R <= u._cbDim.r) card("brownout", "soft=ATTACKS LESS", "Its attacks do " + Math.round(u._cbDim.k * 100) + "% less damage " + (R < u._cbDim.r ? "this round and next." : "this round."));
    if (typeof diceKitHeld === "function" && diceKitHeld(u)) state("CAUGHT", "stuck", "SHUTS ON IT caught it: it cannot move" + (_dkSt(u).held > R ? " until the end of next round." : " this round."));
    if (u._cbStride > 0) state("NEXT MOVE +1", "move=NEXT MOVE +1", "Its next MOVE goes " + u._cbStride + (u._cbStride === 1 ? " hex" : " hexes") + " farther.");   // (TREMOR STEP)
    if (u._cbRootedR === R) state("NO MOVE", "stuck", "Its MOVE is 0 hexes this round. It can still attack."); else if (u._cbRootedR === R + 1) state("NO MOVE NEXT ROUND", "stuck=NO MOVE NEXT", "Its MOVE is 0 hexes next round.");
    // its die (not before it is down: js/diceroll.js)
    if (typeof diceLiveFaces === "function" && !(typeof diceShowRolling === "function" && diceShowRolling())) for (const f of diceLiveFaces(u)) {
        const S = FX_FACE[f.face], spec = S && typeof S === "object" ? S[u.role] || S.brawler : S, spent = FX_ONCE[f.face] && f.used, W = _fxDieWords(u, f);
        const L = fxSpec(spec).filter(m => (!spent || (m.bad && f.face !== "kickleg"))); if (!L.length) continue;
        out.push({ src: "dice", id: f.face, name: typeof diceFaceLabel === "function" ? diceFaceLabel(f.face) : f.face.toUpperCase(), on: "", marks: L, t: W.t, but: W.but }); }
    // the cards on it. (_cbMods: placed and waiting, yours alone; _cbModsOn: on the attack it is making, seen)
    const idOf = C => typeof _cbChanceId === "function" ? _cbChanceId(C) : Object.keys(CC).find(k => CC[k] === C), ON = { basic: "ON ITS NEXT BASIC HIT", move: "ON ITS SECONDARY", ult: "ON ITS ULTIMATE" };
    if (mine) { for (const m of u._cbMods || []) { const id = m && m.C ? idOf(m.C) : null; if (id) card(id, null, null, ON[m.on] || ""); } if (u._cbModHold && u._cbMod) { const id = idOf(u._cbMod); if (id) card(id, null, null, ON.basic); } }
    for (const C of u._cbModsOn || []) { const id = C ? idOf(C) : null; if (id) card(id, null, null, "ON THIS ATTACK"); }
    if (u._cbTeamShield) card(u._cbTeamShield === "all" ? "house_rules" : "hold_the_line");
    if (typeof vaultPlotLeft === "function" && vaultPlotLeft(u)) card("plot_armor"); if (typeof vaultSkipOn === "function" && vaultSkipOn(u)) card("skip_to_the_end"); if (typeof vaultAdsOn === "function" && vaultAdsOn() && _cb.foes.indexOf(u) >= 0) card("commercial_break");   // (js/vaultcards.js)
    if (u._cbTeamSoft > 0) card("huddle");   // (HUDDLE, DOUBLE EIGHT's)
    if (u._cbBlock) { const L = [u._cbBastN > 0 && "bastion", u._cbPushback > 0 && "pushback", u._cbGabion && "gabion", u._cbFirewall > 0 && "firewall", u._cbHazmat > 0 && "hazmat", u._cbBreakwater > 0 && "breakwater", u._cbLayered > 0 && "layered_steel", u._cbPerfect && !(u._cbFirewall > 0) && (u._cbBrand ? "elem_block" : "perfect_block"), u._cbCounter && "counter", u._cbOpenStance && "open_stance", u._cbCatchwire && "catchwire", u._cbBraceUntil > 0 && u._cbBraceUntil >= R && "brace", u._cbSoften > 0 && u._cbSoften < 1 && "hunker"].filter(Boolean);   // (a robot's form too: its guard cards, seen as its block goes up)
        if (!L.length || !(u._cbOpenStance || u._cbCatchwire)) card("block"); for (const id of L) card(id, id === "counter" ? "back" : id === "elem_block" ? "less=NEXT HIT DOES 0" : id === "brace" ? "less" : null); }
    { const P = typeof forgeTell === "function" ? forgeTell(u) : null; if (P) state(P.name, P.mark, P.words); }   // (METAL's PLATES, either side's: js/forge.js)
    if (u._cbTag && typeof cardBattleTagged === "function" && cardBattleTagged(u)) card("tag_team", "more!=TAGGED \u00d7" + u._cbTag.mult, "Tagged: the next attack on it this round does \u00d7" + u._cbTag.mult + ".");
    if (u._cbVirulent > 0) card("virulence", null, "Each enemy it hits is POISONED. " + u._cbVirulent + (u._cbVirulent === 1 ? " turn left." : " turns left."));
    if (u._cbRoll > 0) { const n = u._cbRollN || 0; card("on_a_roll", n > 0 ? "hard" : null, n > 0 ? "Its attacks do +" + Math.round(u._cbRoll * n * 100) + "%, for " + n + (n === 1 ? " knockout." : " knockouts.") : null); }
    if (u._cbSteady) card("steady", null, "Its next attack cannot miss.");   // (STEADY and JAB, the starter pack's: on a robot's form too, once it has played them)
    if (u._cbJabR > 0 && u._cbJabR === R) card("jab", null, "Two orders this round; its attacks do half damage.");
    if (!mine) { if (u._cbIntercept > 0) card("intercept"); if (u._cbHalf > 0) card("shield_wall"); return out; }   // (a robot's INTERCEPT and SHIELD WALL, up before anyone acts)
    // what else a card of yours left on it (js/cardbattle.js cardBattleCharged and _cbStateWords)
    if (u._cbFocus > 1) card(u._cbFocus >= 3 ? "sure_thing" : "focus", null, "Its next attack does \u00d7" + u._cbFocus + ", and it cannot miss."); if (u._cbSureNext) card("sure_thing");
    if (typeof _cbStalkOn === "function" && _cbStalkOn(u)) card("stalk", "hard", "Its next basic hit on the one it stalks does +" + Math.round((u._cbStalk.bonus - 1) * 100) + "%.");
    if (u._cbAmp > 0) card("amped", "hard", "Its next " + (u._cbAmp === 1 ? "basic hit does" : u._cbAmp + " basic hits do") + " +25%.");
    if (u._cbCap > 0) card("capacitor", "energy=COSTS LESS", "Its next Secondary costs 1 energy less.");
    if (u._cbRigDiscR === R) card("field_rig", "energy=COSTS LESS", "Its next Secondary this round costs 1 energy less.");
    if (u._cbRigDebt > 0) card("field_rig", "energy!=COSTS MORE", "Its next Secondary costs 1 energy more."); if (u._cbFuseDebt > 0) card("short_fuse", "energy!=COSTS MORE", "Its next Secondary costs 1 energy more.");
    { const k = typeof cardBattleTank === "function" ? cardBattleTank(u) : 1; if (k > 1) state("FULL TANK", "more", "It is hurt " + Math.round((k - 1) * 100) + "% more, for the energy it holds."); }
    if (u._cbCover) card("cover"); if (u._cbIntercept > 0) card("intercept"); if (u._cbHalf > 0) card("shield_wall"); if (u._cbSmoke) card("smoke_step", "miss=HIDDEN", "Only enemies beside it can target it, until its next turn."); if (u._cbFirm) card("stand_firm");
    if (typeof cardBattleSpareOrder === "function" && cardBattleSpareOrder(u)) state("A SECOND ORDER", "again=+1 ORDER", "It can take 1 more order this round.");
    if (typeof gearMarks === "function") for (const [n, m, w] of gearMarks(u)) state(n, m, w);   // (RELAY, RUNNING START, HARD TO FIND: js/gearpieces.js)
    if (typeof _cbDmsArmed === "function" && _cbDmsArmed(u)) state("DEAD MAN'S SWITCH", "back", "The enemy that knocks it out falls too.");
    if (u._cbHairR === R) card("hair_trigger"); if (u._cbLateR === R) card("late_bloom"); if (u._cbSightR === R) card("sightline", "sure=+1 REACH");
    if (u._cbOverUntil >= R) card("overclock"); if (_cb.blast === R) card("blast_shield"); if (_cb.shoulder === R) card("shoulder_to_shoulder", null, _cb.shoulderK > 0.25 ? "Yours beside an ally do +" + Math.round(_cb.shoulderK * 100) + "% this round. But spread hits on yours do +25%." : null);
    if (_cb.fallen && _cb.fallen.r === R && _cb.fallen.k > 1) card("for_the_fallen", null, "Your attacks do +" + Math.round((_cb.fallen.k - 1) * 100) + "% this round.");
    return out;
}
// ITS MARKS, ONE OF EACH: the same effect from two things is one mark with a count ([{ k, w, bad, n }]); what is for it first, what is against it after, but an order lost before all
function fxMerge(L, u) {
    const by = new Map(); for (const e of L) for (const m of e.marks) { const key = m.k + (m.bad ? "!" : ""), w = fxWord(m, u), h = by.get(key); if (h) { h.n++; if (h.w !== w) h.w = fxWord({ k: m.k }, u); } else by.set(key, { k: m.k, w, bad: m.bad, n: 1 }); }
    const r = m => m.w === "NO ORDER" ? 0 : m.bad ? 2 : 1; return [...by.values()].sort((a, b) => r(a) - r(b));
}
let _fxKept = typeof WeakMap === "function" ? new WeakMap() : new Map();
function fxMarksOf(u) {   // (asked by the labels many times a frame: worked out again every 6 frames)
    const f = typeof _cbF === "function" ? _cbF() : 0, h = u ? _fxKept.get(u) : null; if (h && f >= h.at && f - h.at < 6 && h.r === _cb.round) return h.L;
    let L = []; try { L = fxMerge(fxEntries(u), u); } catch (e) { L = []; } if (u) _fxKept.set(u, { at: f, r: _cb.round, L }); return L;
}
function fxSig(u) { try { return fxMerge(fxEntries(u), u).map(m => m.k + m.w + m.n).join(","); } catch (e) { return ""; } }   // (the fan is made anew when it changes: js/cardfan.js cardFanSync)
function fxMay() { return typeof glassOn === "function" && glassOn(); }   // (the marks at all: the glass look's)
function fxOn() { return fxMay() && !(typeof uniformOn === "function" && uniformOn()); }   // (this file's own places for them, the plates' row, the labels' strip and the log's lines: THE UNIFORM BATTLE SCREEN, js/battleui.js, has its own blocks and its own log, and puts the same marks in them: fxUniDie, fxUniTab below)

// ── ON A PLATE: a row at its foot, always there so the plate keeps its height; as many words as there is room for, the rest their symbols alone ──
function _fxFit(L, room, gem, gap, char, count) {   // how many of L's words fit in `room` (all the gems first)
    let left = room - L.reduce((s, m) => s + gem + (m.n > 1 ? count : 0), 0) - gap * Math.max(0, L.length - 1); return L.map(m => { const w = m.w.length * char + 4; if (w > left) { left = -1; return false; } left -= w; return true; });
}
function fxRowHTML(u) {
    let L = []; try { L = fxMerge(fxEntries(u), u).slice(0, FX_ROW.most); } catch (e) { L = []; }   // (worked out anew, not the labels' kept one: the fan is made again only when fxSig changes)
    const R = FX_ROW, fit = _fxFit(L, R.room, R.gem, R.gap, R.char, 18);
    return '<i class="cf-fx' + (L.length ? " has" : "") + '"' + (L.length ? ' role="button" aria-label="' + _fxHtml("What is on it: " + L.map(m => m.w + (m.n > 1 ? " \u00d7" + m.n : "")).join(", ")).replace(/"/g, "&quot;") + '"' : "") + ">"
        + L.map((m, i) => '<span class="fx-m' + (m.bad ? " bad" : "") + '" data-fx="' + m.k + '">' + fxGem(m.k, u, R.gem) + (fit[i] ? _fxHtml(m.w) : "") + (m.n > 1 ? "<b>" + m.n + "</b>" : "") + "</span>").join("") + "</i>";
}

// ── ON AN ENEMY'S LABEL (the canvas): under the slab, from its pin out, before its conditions ──
const _fxPics = new Map(), _fxSeen = new Map();
function _fxPic(k, u) {   // a mark's gem as a picture for the canvas, or null until it is there
    const key = k.indexOf("el_") === 0 ? "el_" + _fxEl(k, u) : k; if (_fxPics.has(key)) return _fxPics.get(key); _fxPics.set(key, null);
    try { const s = _fxArt(key, u, 72, true); if (s && typeof Image !== "undefined") { const im = new Image(); im.onload = () => _fxPics.set(key, im); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); } } catch (e) { /* its word alone */ } return null;
}
function fxPinH(a, px, k) { return fxMarksOf(a).length ? Math.max(14 * k, px * 1.25) + 2 * k : 0; }   // the row's height, 0 with nothing on it
const _fxPinFs = (px, k) => Math.max(9.5 * k, px * 0.74);
function fxPinLen(a, len, most, px, k) {   // its label's length: as it was, or as much longer (to `most`) as the first mark's words need beside the other marks and its conditions
    if (!fxOn()) return len; const L = fxMarksOf(a).slice(0, 5); if (!L.length) return len; const gs = Math.max(14 * k, px * 1.25), n = Math.min(4, _fxConds(a).length);
    return Math.max(len, Math.min(most, L.length * gs + (L.length - 1) * 3 * k + L[0].w.length * _fxPinFs(px, k) * 0.64 + 3 * k + (n ? n * px * 0.96 + 3 * k : 0)));
}
function fxPinDraw(c, a, o) {   // o: { x, y, side, k, px, room, face }: from x towards `side`, its top at y
    const L = fxMarksOf(a).slice(0, 5), gs = Math.max(14 * o.k, o.px * 1.25), gap = 3 * o.k, fs = _fxPinFs(o.px, o.k); if (!L.length) return;
    c.save(); c.font = "700 " + fs.toFixed(1) + "px " + o.face; c.textBaseline = "middle"; c.textAlign = o.side > 0 ? "left" : "right"; c.lineJoin = "round"; const cy = o.y + gs / 2, wid = t => (c.measureText ? (c.measureText(t) || {}).width : 0) || t.length * fs * 0.6;
    const n = Math.max(1, Math.min(L.length, Math.floor((o.room + gap) / (gs + gap)))); let left = o.room - n * gs - (n - 1) * gap, x = o.x;   // (no counts here: a tap tells them)
    for (let i = 0; i < n; i++) { const m = L[i], im = _fxPic(m.k, a), t = m.w, w = wid(t) + 3 * o.k, say = w <= left; if (!say) left = -1; else left -= w;
        if (im) c.drawImage(im, o.side > 0 ? x : x - gs, cy - gs / 2, gs, gs); else { c.beginPath(); c.arc(x + o.side * gs / 2, cy, gs * 0.3, 0, 7); c.fillStyle = fxColour(m.k, a); c.fill(); }
        x += o.side * gs; if (say) { x += o.side * 1.5 * o.k; c.lineWidth = Math.max(2, 2.6 * o.k); c.strokeStyle = "rgba(4,9,22,0.92)"; c.strokeText(t, x, cy); c.fillStyle = m.bad ? "#ffb3bd" : "#ffffff"; c.fillText(t, x, cy); x += o.side * (w - 1.5 * o.k); } x += o.side * gap; }
    c.restore();
}
function fxPinSeen(a, r) { _fxSeen.set(a, { r, at: typeof _cbF === "function" ? _cbF() : 0 }); }   // (where its label was drawn, for a tap on it)
function fxPinAt(x, y, pad) {   // the enemy whose label is under a point of the canvas and has something to tell
    const f = typeof _cbF === "function" ? _cbF() : 0; for (const [a, s] of _fxSeen) { if (f - s.at > 30 || f < s.at || a.dead || (_cb.foes || []).indexOf(a) < 0) { _fxSeen.delete(a); continue; } const r = s.r; if (x >= r[0] - pad && x <= r[2] + pad && y >= r[1] - pad && y <= r[3] + pad && fxTells(a)) return a; } return null;
}
function _fxConds(u) {   // an enemy's conditions, as its label shows them: [[status, word]]
    const m = typeof statusLookMask === "function" ? statusLookMask(u) : 0, out = []; if (!m || typeof CB_PIN_COND === "undefined") return out; CB_PIN_COND.forEach((c, i) => { if (m & (1 << i)) out.push([c[0], c[0].toUpperCase()]); }); return out;
}
function fxTells(u) { return fxMarksOf(u).length > 0 || (!_fxMine(u) && _fxConds(u).length > 0); }

// ── ON THE UNIFORM BATTLE SCREEN (js/battleui.js; the owner, 2026-12-26: "Use the 16 symbols on the new battle screen too"): in the places its own shorthand had. Each mark a gem, its words where there
// is room; `room` in px, `gem` its size, `char` a letter's width, `count` a count's ──
function _fxTok(m, u, words, gem) { return '<span class="un-tok' + (m.bad ? " bad" : "") + '" data-fx="' + m.k + '" title="' + _fxHtml(m.w).replace(/"/g, "&quot;") + '">' + fxGem(m.k, u, gem) + (words ? _fxHtml(m.w) : "") + (m.n > 1 ? "<b>" + m.n + "</b>" : "") + "</span>"; }
function fxUniMarks(u, dice) { try { return fxMerge(fxEntries(u).filter(e => (e.src === "dice") === !!dice), u); } catch (e) { return []; } }   // (its die's, or what cards and the rest left on it)
function fxUniHTML(L, u, room, gem, char) { const fit = _fxFit(L, room, gem, 5, char, 9); return L.map((m, i) => _fxTok(m, u, fit[i], gem)).join(""); }
// the marks of a line of the log, for its entry there: [{ html, w }], w its words, "" when it is a symbol alone
function fxUniLog(e) { return (e && e.fxl || []).filter(p => p.m || p.s).map(p => ({ w: String((p.m ? p.w : p.t) || ""), bad: !!p.bad, html: p.m ? fxGem(p.m, (e.fxl[0] || {}).u, 15) : symbolSVG(p.s[0], p.s[1], 15) })); }

// ── THE POP-OUT: where each mark comes from: on the normal screen a pane beside what was tapped; on the uniform screen the creature's own card holds the tiles (js/battleui.js _uniUnitFill) ──
const FX_POP = { w: 262, gap: 14, edge: 10 };   // (its width; how far from what it stands beside; from the screen's edges)
let _fxPop = null;   // { u, el, sig, at }
function fxPopHide() { if (_fxPop) { const e = _fxPop.el; _fxPop = null; if (e && e.remove) e.remove(); } }
function fxPopUnit() { return _fxPop ? _fxPop.u : null; }
// A SMALL SISTER OF THE PLAYER CARD (the owner, 2026-12-26, of the upright grey box it was: "I don't like the aesthetic of this screen circled at the top"): it leans as the blocks do, a dark nameplate
// with its element's stripe and its picture breaking out of the top, then a fitted tile for each thing on it: its picture, its name with its symbols, and what it does in full. The short words are not said
// again beside the full ones (the owner, the same day, of the player card's: "redundant right next to the full text")
function _fxLast(t) { return t.replace(/ (\S{1,16})$/, "\u00a0$1"); }   // (a sentence's last short word never alone on a line)
// A TILE FOR EACH THING ON IT ("" when there is none): this pane's, and the creature card's on the uniform screen (js/battleui.js: "this little simplified effects tabs to be inside of this new player or
// creature roster card"); fxRowsDie draws the die faces' pictures in them once they are on the page
// Each tile has its SHORT FORM beside the full one, its symbols each with their short words (the owner, 2026-12-26: "whenever the amount of information on the card gets too long, you can simplify it.
// Each of those tabs can be simplified into their simplified jargon"): the card shows one or the other, never both. A status's own, from its words (js/cardinfo.js CARD_WORDS): a mark where one
// says it, else plain words; the choice is the agent's, PROVISIONAL
const FX_COND = { poisoned: "soft", soaked: "more", shredded: "more", burning: "=LOSES HEALTH", bleeding: "=LOSES HEALTH", slowed: "=MOVES LESS", stunned: "=LOSES ITS TURN", glitched: "=LOSES AN ATTACK", blinded: "=MISSES MORE" };
function fxRows(u, shorts) {   // (shorts: for the creature's card alone; the screen before it has no short form)
    const gems = L => L.map(m => '<i class="' + (m.bad ? "bad" : "") + '">' + fxGem(m.k, u, 17) + "</i>").join("");
    const brief = L => L.map(m => _fxTok(m, u, true, 14)).join(""), row = (pic, name, on, marks, t, but, c, short) => '<div class="fx-r" style="--c:' + c + '"><i class="fx-p"' + pic + '</i><div class="fx-w"><b>' + _fxHtml(name) + "</b>" + (marks ? '<span class="fx-ms">' + marks + "</span>" : "") + (on ? "<small>" + _fxHtml(on) + "</small>" : "") + "</div>" + (t || but ? "<p>" + _fxLast(t || "") + (but ? ' <span class="fx-but">But: ' + _fxLast(but) + "</span>" : "") + "</p>" : "") + (shorts && short ? '<div class="fx-js">' + short + "</div>" : "") + "</div>";
    let h = "";
    for (const e of fxEntries(u)) { const C = e.src === "card" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[e.id] : null, k0 = e.marks[0] ? e.marks[0].k : "less", col = C && C.el && typeof energyColor === "function" ? energyColor(C.el) : fxColour(k0, u), bad = e.marks.length > 0 && e.marks.every(m => m.bad);
        const pic = e.src === "dice" ? ' data-die="' + _fxHtml(e.id) + '">' : ">" + (e.src === "card" && typeof cardIconHas === "function" && cardIconHas(e.id) ? symbolSVG(e.id, col, 28) : fxGem(k0, u, 28));
        h += row(pic, e.name, e.on, gems(e.marks), e.t, e.but, bad ? "#ff7d6e" : fxColour(k0, u), brief(fxMerge([e], u))); }
    if (!_fxMine(u)) for (const [st, w] of _fxConds(u)) { const W = typeof CARD_WORDS !== "undefined" && CARD_WORDS[w] ? CARD_WORDS[w] : ""; h += row(">" + fxGem("st_" + st, u, 28), w, "", "", W ? _fxNums(W.charAt(0).toUpperCase() + W.slice(1)) : "", "", fxColour("st_" + st, u), !FX_COND[st] ? "" : FX_COND[st][0] === "=" ? '<span class="un-tok bad">' + FX_COND[st].slice(1) + "</span>" : brief(fxMerge([{ marks: fxSpec(FX_COND[st]) }], u))); }
    return h;
}
function fxRowsDie(el, u) { for (const p of el.querySelectorAll("[data-die]")) { const c = document.createElement("canvas"); c.width = c.height = 96; try { _diceIcon(c.getContext("2d"), u, p.getAttribute("data-die")); } catch (e) { /* its name alone */ } p.appendChild(c); } }
function fxPopHTML(u) { return '<div class="fx-in"><h5>' + _fxHtml(_cbLogName(u)) + '<small>ON IT NOW</small><span class="fx-port"></span></h5>' + fxRows(u) + "</div>"; }
function fxPopOpen(u, box) {   // box: () => [x0, y0, x1, y1] on the page, what it stands beside
    if (_fxPop && _fxPop.u === u) { fxPopHide(); return false; } fxPopHide(); if (!fxOn() || !u || !fxTells(u) || typeof document === "undefined") return false; const host = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.scr : null; if (!host) return false;
    const el = document.createElement("div"); el.id = "cbFx"; el.className = "fx-pop"; el.setAttribute("role", "note"); el.style.width = FX_POP.w + "px"; el.addEventListener("click", fxPopHide); host.appendChild(el); _fxPop = { u, el, sig: null, box }; fxPopSync(); return true;
}
function _fxPopSig(u) { return fxEntries(u).map(e => e.src + e.id + e.name + e.on + e.t + e.marks.map(m => m.k + m.w).join()).join("|") + "/" + (_fxMine(u) ? "" : _fxConds(u).map(c => c[0]).join()); }
function fxPopSync() {   // (each time the battle screen is brought up to date: its words kept true, its place kept; gone with what it told of)
    const P = _fxPop; if (!P) return; if (!fxOn() || _cb.phase !== "on" || P.u.dead || !(P.u.health > 0) || !P.el.isConnected || !fxTells(P.u)) return fxPopHide(); const sig = _fxPopSig(P.u) + innerWidth + "x" + innerHeight; if (sig === P.sig) return; P.sig = sig;
    P.el.innerHTML = fxPopHTML(P.u); if (P.el.style.setProperty) P.el.style.setProperty("--el", P.u.element && P.u.element !== "none" && typeof energyColor === "function" ? energyColor(P.u.element) : "#8fb4ff");
    { const at = P.el.querySelector(".fx-port"); if (at && typeof _drPicture === "function") { try { if (!P.pic) { P.pic = _drPicture(P.u); P.pic.className = ""; } at.appendChild(P.pic); } catch (e) { /* its name alone */ } } }
    fxRowsDie(P.el, P.u);
    const b = P.box && P.box(); if (!b) return;
    // beside what it stands by, its edges leaning as that screen's blocks do (--gl-sk)
    const W = innerWidth, H = innerHeight, F = FX_POP, h = P.el.offsetHeight || 0, over = h / 2 * Math.tan(9 * Math.PI / 180), right = b[2] + F.gap + over, y = Math.max(F.edge, Math.min(H - F.edge - h, (b[1] + b[3]) / 2 - h / 2)), x = right + F.w + over <= W - F.edge ? right : Math.max(F.edge + over, b[0] - (F.gap + F.w + over));
    P.el.style.left = Math.round(x) + "px"; P.el.style.top = Math.round(y) + "px";
}
// a tap on a plate's marks (js/cardfan.js _cfClick)
function fxPlateTap(t, ch, f) {
    if (!t || !ch || !f) return false; const r = ch.getBoundingClientRect(), sq = ch.closest ? ch.closest(".cf-squad") : null, s = sq ? sq.getBoundingClientRect() : r, b = [s.left, r.top, s.right, r.bottom]; fxPopOpen(f, () => b); return true;
}
// a tap on an enemy's label; and a press anywhere else puts the pop-out away (the press still does what it does there)
if (typeof window !== "undefined" && window.addEventListener) {
    let T = null;
    window.addEventListener("pointerdown", ev => { T = null; const t = ev.target; if (typeof _cb === "undefined" || _cb.phase !== "on" || !fxMay()) return;
        const on = typeof _cbOnMap === "function" && _cbOnMap(ev) && typeof toCanvas === "function" && !_cb.sel, p = on ? toCanvas(ev.clientX, ev.clientY) : null, r = p && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1, uni = typeof uniformOn === "function" && uniformOn(), a = !p ? null : uni ? uniFoeTap(ev) : fxPinAt(p[0], p[1], 5 * k);   // (on the uniform screen no labels stand over them: the creature itself, and its card, js/battleui.js)
       
        if (a) T = { a, uni, id: ev.pointerId, x: ev.clientX, y: ev.clientY, at: Date.now() }; if (_fxPop && !(a && a === _fxPop.u) && !(t && t.closest && t.closest("#cbFx, .cf-fx"))) fxPopHide(); }, { capture: true, passive: true });
    window.addEventListener("pointerup", ev => { const q = T; T = null; if (!q || q.id !== ev.pointerId || Math.hypot(ev.clientX - q.x, ev.clientY - q.y) > 12) return; const held = Date.now() - q.at;
        if (q.uni && typeof targetFirstMay === "function" && targetFirstMay()) { if (held <= TARGET_FIRST.long) targetFirstPick(q.a); else uniUnitPop(q.a, true); return; }   // (PICK THE ENEMY FIRST, js/cardfan.js: while you plan, a tap on an enemy shows your attacks on it; its own card is a long press)
        if (held > 600) return; if (q.uni) { uniUnitPop(q.a, true); return; } const s = _fxSeen.get(q.a); if (!s || !canvas.getBoundingClientRect) return;
        const r = canvas.getBoundingClientRect(), k = r.width ? r.width / canvas.width : 1, b = [r.left + s.r[0] * k, r.top + s.r[1] * k, r.left + s.r[2] * k, r.top + s.r[3] * k]; fxPopOpen(q.a, () => b); }, { capture: true, passive: true });
}

// ── THE LOG: who (its face), the same symbol, what happened. A line's words stay what they were (js/cardbattle.js _cbLogAdd; a reader has them); this is how the glass look draws them ──
// what a die's or a passive's line says happened, by the words it begins with, where that is not simply all its face shows: [who it is done to is named in it: "to"]
const FX_SAY = [[/^SPINE CAGE/, "back", "to"], [/^SHUTS ON IT/, "stuck=CAUGHT", "to"], [/^THINS OUT|^TOO HIGH/, "miss"], [/^KICKS OFF A LEG/, "less=TAKES NO DAMAGE"], [/^ROOM FOR TWO/, "less=TAKES THE HIT FOR", "to"], [/^JUMPS THE GAP/, "multi=HITS", "to"], [/^RIPPLES ON/, "less=PASSES SOME ON TO", "to"],
    [/^LANDS AHEAD/, "multi=HITS WHERE IT LANDS"], [/^GROUND SWELL/, "push"], [/^BITE, STEP BACK/, "move=STEPS BACK"], [/^CALM FIRST/, "energy=ULTIMATE COSTS LESS"], [/BLOCK(S|ING)$/, "less=BLOCKS"], [/^COVER/, "less=TAKES THE HIT FOR", "to"], [/^TAG TEAM/, "hard", "to"], [/^OVERCHARGED/, "stuck=NO ORDER"],
    [/^COLD SNAP|^BRAMBLE LINE/, "stuck=MOVES 1 LESS"], [/^RUNNING CURRENT/, "move=MOVES FARTHER"], [/^JELLY BODY/, "hard"], [/ATTACKS AGAIN/, "again=ATTACKS AGAIN"], [/NOT PUSHED|NOT MOVED/, "firm=NOT MOVED"], [/^BLOCKS/, "less=BLOCKS"], [/^MOVES$/, "move"], [/^STUNNED$/, "st_stunned=STUNNED"], [/ROOTED$/, "stuck=ROOTED"]];
function _fxUnit(name, foe) { const S = _cb.squad || [], F = _cb.foes || []; if (name === "YOU") return typeof player !== "undefined" ? player : null; for (const L of foe ? [F, S] : [S, F]) for (const u of L) if (u && _cbLogName(u) === name) return u; return null; }
let _fxNames = null; function _fxByName(n) { if (!_fxNames) { _fxNames = { c: {}, f: {} }; if (typeof CARD_CHANCE !== "undefined") for (const k in CARD_CHANCE) if (!(CARD_CHANCE[k].name in _fxNames.c)) _fxNames.c[CARD_CHANCE[k].name] = k; if (typeof DICE_FACES !== "undefined") for (const k in DICE_FACES) _fxNames.f[DICE_FACES[k].label] = k; } return _fxNames.c[n] ? { card: _fxNames.c[n] } : _fxNames.f[n] ? { face: _fxNames.f[n] } : null; }
function fxHitHow(s, t) {   // of a hit, as it lands: harder or softer by the die and the cards on the one that hits; the one hit takes less or more
    const o = { by: 1, to: 1 }, T = _cb.turn; try { if (s && typeof diceDamageMult === "function") o.by *= diceDamageMult(s, t); const M = s && s._cbModsOn; if (M && M.length) o.by *= _cbModsMerge(M, t, s).mult; if (T && (T.f === s || T.a === s) && T.focused > 1) o.by *= T.focused;
        if (typeof diceIncomingCut === "function") o.to *= diceIncomingCut(t, s); if (t._cbBlock || t._cbHalf > 0) o.to *= 0.5; } catch (e) { /* a plain hit */ } return o;
}
function _fxMk(spec, u) { return fxSpec(spec).filter(m => !m.cond).concat(fxSpec(spec).filter(m => m.cond)).map(m => ({ m: m.k, w: fxWord(m, u), bad: m.bad })); }
function fxLogNote(e) {   // read as it is added, while the ones it names stand: e.fxl, its pieces: { u } a face, { m, w } a mark, { to: 1 } the arrow, { n } damage, { t } words; e.fxs: where it came from
    if (!fxMay() || !e || e.kind === "hit") return; try { e.fxl = _fxRead(e); } catch (x) { e.fxl = null; }
}
function _fxRead(e) {
    const P = String(e.text).split(" \u00b7 "), foe = e.kind === "foe" || e.kind === "stfoe", rest = P.slice(1), a = rest[0] || "";
    if (e.kind === "round") return e.order ? [{ t: "ORDER" }].concat(e.order.map(u => ({ u }))) : [{ t: e.text, h: /^ROUND \d+$/.test(e.text) }];
    const mk = (who, spec, to, more) => { const M = _fxMk(spec, who); return [{ u: who }].concat(M).concat(to ? [{ u: to }] : []).concat(more || []); };
    const named = (s, not) => { let b = null; for (const u of (_cb.foes || []).concat(_cb.squad || [])) if (u && u !== not) { const n = _cbLogName(u), i = s.lastIndexOf(n); if (i >= 0 && (!b || n.length > b.n || (n.length === b.n && !_fxMine(u) !== !_fxMine(not) && !_fxMine(b.u) === !_fxMine(not)))) b = { u, n: n.length }; } return b ? b.u : null; };
    // a Circuit robot's: ROBOT · CARD · FORM · what
    const rob = _cb.rob && _cb.rob.name === P[0], lead = rob ? [{ t: P[0] }] : null;
    if (rob) { const C = _fxByName(a); if (C && C.card) { e.fxs = a; const f = rest[1] ? _fxUnit(rest[1], true) : null, M = _fxMk(FX_CARD[C.card], f); return (f ? [{ u: f }] : lead).concat(M); } const g = /\+(\d+) ENERGY/.exec(e.text); if (g) { e.fxs = a; return lead.concat([{ m: "energy", w: "+" + g[1] + " ENERGY" }]); } return [{ t: P[0] + " " + rest.join(" \u00b7 ") }]; }
    if (/ LINK$/.test(a)) { const L = P[0].split(" + ").map(n => _fxUnit(n, foe)), cat = Object.keys(DICE_CATEGORIES).find(k => DICE_CATEGORIES[k].label + " LINK" === a), G = cat && typeof DICE_CAT_GEM !== "undefined" ? DICE_CAT_GEM[cat] : null; if (L.every(Boolean)) return L.map(u => ({ u })).concat([{ s: G, t: a }]); }
    const AB = P[0].split(" \u2192 "), u = _fxUnit(AB[0], foe), to = AB[1] ? _fxUnit(AB[1], !foe) : null; if (!u) { const g = /\+(\d+) ENERGY/.exec(e.text); if (g) { e.fxs = P[0]; return [{ m: "energy", w: "+" + g[1] + " ENERGY" }, { t: P[0] }]; } return null; }
    if (to) { if (/^MISSES/.test(a)) { e.fxs = a.replace(/^MISSES \(?|\)$/g, "") + (rest[1] ? " " + rest.slice(1).join(" ").replace(/\)$/, "") : ""); return [{ u }, { to: 1 }, { u: to }, { m: "miss", w: "MISSES" }]; } return [{ u }, { to: 1 }, { u: to }, { t: a.replace(/ \(.*$/, "") }]; }
    { const m = /^BLOCKED BY (.+)$/.exec(a), t = m ? _fxUnit(m[1], !foe) : null; if (t) return [{ u }, { to: 1 }, { u: t }, { m: "less", w: "BLOCKS" }]; }
    { const m = /^DICE (?:BONUS )?(.+?)( \(\+1 energy\))?$/.exec(a), C = m ? _fxByName(m[1]) : null; if (C && C.face) { e.fxs = m[1]; const S = FX_FACE[C.face], M = _fxMk(typeof S === "object" ? S[u.role] || S.brawler : S, u); if (m[2] && !M.some(q => q.m === "energy")) M.push({ m: "energy", w: "+1 ENERGY" }); return [{ u }].concat(M); } }
    { const S = typeof CB_LOG_STATUS !== "undefined" ? CB_LOG_STATUS.find(s => s[1] === a) : null, st = S ? (S[0] === "toxicWeakened" ? "poisoned" : S[0] === "defenseShredded" ? "shredded" : S[0]) : null; if (S && !rest[1]) return _fxPin(st) ? [{ u }, { m: "st_" + st, w: a, bad: _fxMine(u) }] : [{ u }, { t: a }]; }
    { const m = /\+(\d+) (HEALTH|ENERGY(?: BACK)?)/.exec(e.text); if (m && !(_fxByName(a) || {}).card) { e.fxs = a; return [{ u }, m[2] === "HEALTH" ? { m: "heal", w: "+" + m[1] + " HEALTH" } : { m: "energy", w: "+" + m[1] + " " + m[2] }]; } }
    for (const [re, spec, w] of FX_SAY) if (re.test(a)) { const t = w === "to" ? named(rest.join(" "), u) : null; if (w === "to" && !t) continue; e.fxs = /^(BLOCKS|MOVES|STUNNED|ROOTED)$/.test(a) ? "" : a.replace(/ \u00d7.*$/, ""); return mk(u, spec, t); }
    { const C = _fxByName(a); if (C && C.card && e.kind !== "you") { e.fxs = a; return mk(u, FX_CARD[C.card], null); } }
    if (e.mods || /FOCUSED/.test(rest[1] || "")) { const M = []; for (const n of e.mods || []) { const C = _fxByName(n); if (C && C.card) for (const m of _fxMk(FX_CARD[C.card], u)) if (!M.some(q => q.m === m.m)) M.push(Object.assign(m, { w: "" })); } if (/FOCUSED/.test(rest[1] || "") && !M.some(q => q.m === "hard")) M.unshift({ m: "hard", w: "" }); e.fxs = (e.mods || []).join(" + "); return [{ u }, { t: a }].concat(M); }
    return [{ u }, { t: rest.join(" \u00b7 ") }];
}
function _fxHitParts(e) {
    const H = e.how || { by: 1, to: 1 }, P = [e.src ? { u: e.src } : { t: "BLAST" }]; if (e.src) P.push(H.by > 1.01 ? { m: "hard", w: "HITS HARDER", opt: 1 } : H.by < 0.99 ? { m: "soft", w: "HITS SOFTER", opt: 1, bad: _fxMine(e.src) } : { t: "HITS", opt: 1 });
    P.push({ to: 1 }, { u: e.tgt }); if (H.to < 0.99) P.push({ m: "less", w: "" }); else if (H.to > 1.01) P.push({ m: "more", w: "" }); P.push({ n: "\u2212" + Math.max(1, Math.round(e.dmg)) }); if (/ DOWN$/.test(e.text)) P.push({ t: "DOWN", down: 1 }); return P;
}
const _fxCuts = new WeakMap();   // (where the picture stands in its canvas: a low body fills its little window too)
function _fxCut(t, whole) {
    const h = whole && _fxCuts.get(t); if (h) return h; const s = t.width; let b = null;
    try { const N = 36, k = document.createElement("canvas"); k.width = k.height = N; const g = k.getContext("2d", { willReadFrequently: true }); g.drawImage(t, 0, 0, N, N); const D = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (D[(y * N + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 >= 0) { const w = Math.max((x1 - x0 + 1) * 1.04, (y1 - y0 + 1) * 1.04 * 60 / 52, N * 0.4), q = s / N; b = [((x0 + x1 + 1) / 2 - w / 2) * q, ((y0 + y1 + 1) / 2 - w * 26 / 60) * q, w * q]; } } catch (e) { b = null; }
    if (!b) return [s * 0.07, s * 0.06, s * 0.86]; if (whole) _fxCuts.set(t, b); return b;
}
// a face: the follower's picture small, ringed in its element's colour (a copy: the picture is one canvas, js/cardfan.js _cfThumb)
function _fxFace(u) {
    const i = document.createElement("i"), you = typeof player !== "undefined" && u === player, el = !you && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === u.element && !x.none) : null, col = you ? "#ffe45c" : el ? el.color : "#9fb4d8"; i.className = "fx-f" + (_fxMine(u) || you ? "" : " foe"); if (i.style && typeof i.style.setProperty === "function") i.style.setProperty("--k", col); i.title = _cbLogName(u);
    const c = document.createElement("canvas"); c.width = 60; c.height = 52; i.appendChild(c); let n = 0, whole = true;
    const put = () => { try { const t = _cfThumb(you ? {} : u, you, col, 0), g = c.getContext("2d"), B = _fxCut(t, !you && t._whole); whole = you || !!t._whole; g.clearRect(0, 0, 60, 52); g.drawImage(t, B[0], B[1], B[2], B[2] * 52 / 60, 0, 0, 60, 52); } catch (e) { /* its ring alone */ } };
    put(); const again = () => { if (!c.isConnected && n > 1) return; put(); if (!whole && ++n < 30) setTimeout(again, 350); }; if (!whole) { n = 1; setTimeout(again, 350); } return i;
}
function fxLogRow(e, whole) {   // a line of the log as its pieces; null: its words, as ever
    if (!fxOn() || typeof document === "undefined") return null; const P = e.kind === "hit" ? (e.tgt ? _fxHitParts(e) : null) : e.fxl; if (!P || !P.length) return null;
    const d = document.createElement("div"); d.className = "cb-ll fxl " + (e.kind === "hit" ? (e.bad ? "bad" : "hit") : e.kind); d.setAttribute("aria-label", e.text); const add = (tag, cls, h) => { const x = document.createElement(tag); x.className = cls; x.innerHTML = h; d.appendChild(x); return x; };
    for (const p of P) { if (p.u) d.appendChild(_fxFace(p.u)); else if (p.m) add("span", "fx-m" + (p.bad ? " bad" : "") + (p.opt ? " opt" : ""), fxGem(p.m, P[0].u, 19) + (p.w ? "<span>" + _fxHtml(p.w) + "</span>" : "")); else if (p.to) add("i", "fx-to", "\u2192"); else if (p.n) add("em", "fx-n", p.n);
        else if (p.s) add("span", "fx-m", symbolSVG(p.s[0], p.s[1], 19) + "<span>" + _fxHtml(p.t) + "</span>"); else add("span", "fx-t" + (p.h ? " head" : "") + (p.down ? " down" : "") + (p.opt ? " opt" : ""), _fxHtml(p.t)); }
    if (whole && e.kind === "hit" && typeof _ulMult === "function") { const W = [["el", e.el], ["phys", e.phys]].filter(q => q[1]).map(q => _ulMult(q[0], q[1])[1]); if (W.length) add("small", "fx-src", _fxHtml(W.join(", "))); }   // (a part that met a weakness or a resistance: js/battleui.js _ulMult's words)
    if (whole && (e.fxs || e.fx)) add("small", "fx-src", (e.fxs ? _fxHtml(e.fxs) : "") + (e.fx ? (e.fxs ? " \u2014 " : "") + _fxHtml(e.fx) : "")); return d;
}
