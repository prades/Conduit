// ── THE CARD MAKERS (docs/CARD-MAKERS.md; the owner, 2026-12-25: "I want to make the cards look super cool now [...] a new design that looks futuristic, commercialized [...] I like the Borderlands
// idea where they have like different suppliers, different manufacturers", and of the draft of seven: "I say cook. Don't make the cards that were removed") ──
// Every deck card and every piece of gear in the game is a PRODUCT of one of seven rival companies, by what it does: GRUDGE HEAVY hits hard, motherwall guards, MOREWATT! powers up, KELVIN+CROSS aims,
// Honeybane poisons and heals, ELSEWHERE moves things, OFFBRAND cheats. A LOOK ONLY: a maker changes no rule, cost or number. The card face (js/cardface.js cardFaceHTML) asks cardMakerOf whose a card is
// and draws it here (cardMakerFaceHTML): the maker's own frame (a baked picture), its product (a 3D model of its own, baked), its name in the maker's letters, and under them the same words from the same
// model as before (the gem, the type, who, the target, the effect, the foot), each still its own element with the class name it had. A card with no maker (an attack card, an energy card, the 18 Player
// cards out of the game for now) keeps the face it had.
//   THE PICTURES  img/goods/frame-<maker>.webp and img/goods/<card id>.webp, baked by tools/goods.js from design/cards/makers/studio/; their addresses goodsSrc (js/imgmap.js IMG_GOODS)
//   THE STYLES    game.html's ".mk" rules; the letters fonts/makers/ ("MK ..."), cut down to what the cards write
//   A NEW CARD    goes in a maker's list below and gets its product in the studio (node tools/goods.js <id>); tests/cardmakers.js fails until it has both, and when a card that is gone still has one
// The companies' names, their lines and which company makes which card are the agent's, provisional (the owner approved the direction).
const CARD_MAKERS = {   // name: as it signs its cards; does: what its cards do; say: its line (on a card with room for it); size and room: its name's biggest letters and the width they have (px, of 225); ls: their spacing (em); light: dark words on a light panel; k: its own colour for a key word; W: its letters' widths (thousandths of their size, in CARD_MAKER_CHARS' order)
    grudge: { name: "GRUDGE HEAVY", does: "HITS HARD", say: "Built angry.", size: 23, room: 197, ls: 0, k: "#ff9a5c", col: "#ff4a12",
        deck: "breakthrough heavy_blow guard_break quick_step tag_team charge inferno_lash flashpoint feed_the_fire nothing_left_to_lose raw_power on_a_roll quake planted_feet upheaval cave_in dirty_work heavy_load dump_truck wrecking_ball landslide hair_trigger nest_egg for_the_fallen shoulder_to_shoulder backlash temper res_ember_forge overcharge corrode crushing_tide blindside heavy_petal battering_ram shrapnel",
        gear: "ember_plating furnace_heart cinderbrand impact_studs bedrock_matrix repulsor_pulse stinger_tendril seared_charge pressure_spur faultline_talon rupture_fang berserk shatter sapper glass_cannon",
        W: [260,363,300,540,379,660,402,614,610,654,628,662,576,676,662,687,670,568,680,616,576,660,716,330,425,683,541,885,716,698,645,698,674,612,581,690,663,996,678,633,618] },
    motherwall: { name: "motherwall", does: "GUARDS", say: "Stay behind us.", size: 16.5, room: 187, ls: -0.04, light: true, k: "#0a7f8a", col: "#12a5a8",
        deck: "shield_wall perfect_block counter cover intercept brace pushback bastion elem_block hold_the_line blast_shield open_stance stand_firm gabion res_frosted_ground res_loose_earth bait permafrost firewall hazmat breakwater hammered_in layered_steel",
        gear: "frost_lining permafrost_shell ward_fire ward_electric ward_ice ward_flux ward_core ward_toxic ward_blossom ward_water ward_ground ward_rock ward_metal chitin_scale barnacle_bracer tide_shell mantle_gel nacre_pearl gel_membrane amorphous_body riposte thorns braced bulwark frontliner last_stand spiked_plating shield_bash second_wind",
        W: [242,338,291,620,377,935,536,850,850,880,817,867,769,905,867,977,895,942,936,803,781,970,947,362,815,882,772,1255,983,970,825,971,863,857,829,884,951,1375,896,940,819] },
    morewatt: { name: "MOREWATT!", does: "POWERS UP", say: "You will never need this much.", size: 21, room: 194, ls: 0, k: "#5ff6ff", col: "#ff2fae",
        deck: "capacitor elem_surge double_time kindle attune static_field discharge live_feed chain_reaction amped refresh power_share overclock overdraft short_fuse field_rig pay_dirt gold_rush res_static_field res_crosscurrent res_open_circuit res_quarry res_warp_field reap_the_rot early_bloom res_assembly_line",
        gear: "charged_wiring arc_capacitor static_lock spare_parts_kit capacitor_bank field_multitool double_cell dynamo ley_line encore showstopper full_tank storm_heart voltage_field overclock_chip speed_trial",
        W: [200,309,294,572,490,917,588,835,881,924,884,856,777,876,856,943,894,943,893,867,860,919,918,661,884,916,804,1093,919,971,889,971,883,924,939,920,903,1096,880,943,865] },
    kelvin: { name: "KELVIN+CROSS", does: "AIMS", say: "One shot. Billed accordingly.", size: 17.5, room: 194, ls: 0.1, k: "#8fdcff", col: "#dfeaf2",
        deck: "mark focus finish pierce stalk shatter_tc cold_case cold_storage snowball flash_freeze long_winter deep_freeze dead_reckoning sightline honed_edge rock_bottom pace_trade ash_ledger heat_seeker precision_cut",
        gear: "rime_snare pincer_clamp raw_shard focusing_prism gyro_stabilizer hunter_optics split_bolt flanker follow_up finisher",
        W: [284,277,219,684,500,951,951,951,951,1000,951,951,969,951,969,1062,1031,1047,1078,875,844,1063,1066,281,837,984,812,1371,1133,1047,972,1047,1019,1046,936,1035,1000,1625,1062,1062,999] },
    honeybane: { name: "Honeybane", does: "POISONS AND HEALS", say: "The cure is sold separately.", size: 23, room: 190, ls: -0.01, light: true, lower: true, k: "#3f8f0a", col: "#d98a0c",
        deck: "contagion seep fester linger expiration_date bad_batch virulence noxious_cloud mend cleanse restore bloom_burst wash_away rally handoff late_bloom second_spring perennial res_miasma res_greenhouse cauterize cold_pack blood_thinner iron_supplement",
        gear: "venom_gland corrosive_reservoir mireblight siphon_field sap_vein nectar_heart dewburst siphon_slime regrowth_sac nematocyst crystal_spike_trio attuned_core",
        W: [250,378,260,530,359,660,494,600,570,640,534,610,540,600,610,800,710,725,770,644,619,769,806,430,545,780,632,914,782,774,686,774,756,605,699,740,801,1120,808,749,626,580,638,528,638,533,412,640,628,326,335,648,364,892,628,567,638,638,495,452,369,629,570,827,585,601,486] },   // (its names in small letters after the first, as on a label: game.html .mk-honeybane .fc-name; so its small letters' widths follow)
    elsewhere: { name: "ELSEWHERE", does: "MOVES THINGS", say: "You were never here.", size: 19, room: 188, ls: -0.05, light: true, k: "#6b2bff", col: "#7a3cff",
        deck: "swap smoke_step void_pull phase_swap_tc lost_and_found deja_vu tremor_step hurl splash undertow riptide tidal_surge spring_tide high_water catchwire res_riptide_current res_thin_air miswire hand_me_down",
        gear: "flux_cell vortex_core current_rider crashing_wave servo_oil hit_and_run wraithfire",
        W: [376,375,221,675,540,907,480,806,794,814,815,855,720,854,855,914,930,908,987,861,796,982,1033,391,691,931,816,1243,1040,1033,904,1033,924,845,781,997,902,1312,881,871,837] },
    offbrand: { name: "OFFBRAND", does: "CHEATS", say: "No receipt. No refunds.", size: 24, room: 194, ls: 0, light: true, k: "#b30f0f", col: "#b30f0f",
        deck: "sure_thing all_nighter house_rules cash_out",
        gear: "gambler lucky_draw sleight stacked_deck prototype_x",
        W: [370,261,266,579,609,687,322,650,562,582,580,501,576,537,529,702,687,611,589,627,575,789,695,516,669,776,633,974,685,744,640,744,646,576,607,695,584,994,623,493,664] },
    // DOUBLE EIGHT (the owner, 2026-12-26, asked which company makes the starter cards: "Cheap brand, newer Chinese"; its name "DOUBLE EIGHT", chosen once the first pick, "LUCKY 88", was found
    // to be a slot machine game's title; a slot is called "Double 88", near it, found the same day and told to the owner; its look: "Loud bargain packaging", the draft approved, "Yes, this look";
    // its trait in the card redesign: "No trait for now"): THE STARTER PACK's maker (js/decks.js STARTER_PACK): its three cards, no gear. Its line and its "does" the agent's, with the name
    double8: { name: "DOUBLE EIGHT", does: "COSTS NOTHING", say: "Buy two, lucky you.", size: 22, room: 192, ls: 0, light: true, k: "#c8101a", col: "#e3141c",
        deck: "jab hunker steady poke shove lucky_swing bulk_buy snack huddle spare_change rain_check",
        gear: "",
        W: [154,308,254,612,299,585,558,578,583,581,583,585,567,580,585,687,675,681,679,626,569,726,715,330,589,714,581,873,717,730,635,730,679,629,631,711,672,900,676,669,631] },
};
const CARD_MAKER_CHARS = " !'+-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const CARD_MAKER_LOGO = {   // each maker's mark, 48 x 48, in a colour (c)
    grudge: c => '<path d="M14 2H34L46 14V34L34 46H14L2 34V14Z" fill="' + c + '"/><path d="M35 17H20L15 21V29L20 33H33V25H24" fill="none" stroke="#14161a" stroke-width="6.5"/>',
    motherwall: c => '<g fill="none" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round"><path d="M4 42V24A20 20 0 0 1 44 24V42"/><path d="M14 42V25A10 10 0 0 1 34 25V42"/></g><circle cx="24" cy="38" r="4.5" fill="' + c + '"/>',
    morewatt: c => '<path d="M28 1 L6 27 H19 L14 47 L42 18 H27 L33 1Z" fill="' + c + '"/><path d="M39 30V46M31 38H47" stroke="' + c + '" stroke-width="6"/>',
    kelvin: c => '<circle cx="24" cy="24" r="14" fill="none" stroke="' + c + '" stroke-width="2.8"/><path d="M24 1V18M24 30V47M1 24H18M30 24H47" stroke="' + c + '" stroke-width="2.8"/><circle cx="24" cy="24" r="3" fill="#ff4a4a"/>',
    honeybane: c => '<path d="M24 1L44 12.5V35.5L24 47L4 35.5V12.5Z" fill="none" stroke="' + c + '" stroke-width="3.5"/><path d="M24 10C30 19 34 23 34 28.5A10 10 0 0 1 14 28.5C14 23 18 19 24 10Z" fill="' + c + '"/><path d="M14 28.5A10 10 0 0 0 34 28.5Z" fill="#5fb80f"/>',
    elsewhere: c => '<path d="M2 5H32V22L2 25Z" fill="' + c + '"/><path d="M16 27L46 24V43H16Z" fill="' + c + '" opacity="0.62"/>',
    offbrand: c => '<circle cx="24" cy="24" r="19" fill="none" stroke="' + c + '" stroke-width="4"/><path d="M18 35V14H26A6 6 0 0 1 26 26H18M25 26L31 35" fill="none" stroke="' + c + '" stroke-width="4"/><path d="M3 41L45 8" stroke="' + c + '" stroke-width="6"/>',
    double8: c => '<path d="M24 1L28.6 8.6L36.6 4.6L37.6 13.4L46.4 14.4L42.4 22.4L47 24L42.4 25.6L46.4 33.6L37.6 34.6L36.6 43.4L28.6 39.4L24 47L19.4 39.4L11.4 43.4L10.4 34.6L1.6 33.6L5.6 25.6L1 24L5.6 22.4L1.6 14.4L10.4 13.4L11.4 4.6L19.4 8.6Z" fill="' + c + '"/><g fill="none" stroke="#ffe11f" stroke-width="3"><circle cx="17.5" cy="19.5" r="4"/><circle cx="17.5" cy="29" r="5"/><circle cx="30.5" cy="19.5" r="4"/><circle cx="30.5" cy="29" r="5"/></g>',
};
let _cmOf = null;
// whose a card is: its maker's id by the card's (a deck card's or a piece of gear's), or null
function cardMakerOf(id) {
    if (!_cmOf) { _cmOf = {}; for (const m in CARD_MAKERS) (CARD_MAKERS[m].deck + " " + CARD_MAKERS[m].gear).split(" ").filter(Boolean).forEach(c => { _cmOf[c] = m; });   /* (DOUBLE EIGHT makes no gear: no card with no name) */ }
    return typeof id === "string" && Object.prototype.hasOwnProperty.call(_cmOf, id) ? _cmOf[id] : null;
}
function goodsSrc(n) { const v = typeof IMG_GOODS !== "undefined" ? IMG_GOODS[n] : null; return "img/goods/" + n + ".webp?v=" + (v || (typeof BUILD_VERSION !== "undefined" ? BUILD_VERSION : "")); }
function cardMakerLogo(m, col) { const f = CARD_MAKER_LOGO[m]; return f ? '<svg viewBox="0 0 48 48" aria-hidden="true">' + f(col || CARD_MAKERS[m].col) + "</svg>" : ""; }
// how big a name is written: its maker's size, or as big as fits its line (its letters' own widths, so a long name is never cut)
function cardMakerNameSize(m, name, room) {   // (room: the width it has, when it is not the maker's own; the name then broken by its words, its longest one fitting)
    const M = CARD_MAKERS[m], s = String(name || ""), t = M.lower ? s.charAt(0) + s.slice(1).toLowerCase() : s, wide = q => { let w = 0; for (const ch of q) { const i = CARD_MAKER_CHARS.indexOf(ch); w += (i >= 0 && M.W[i] || 900) / 1000 + M.ls; } return w; };
    const w = room ? Math.max(...t.split(" ").map(wide)) : wide(t);
    return Math.floor(Math.min(M.size, (room || M.room) / Math.max(0.5, w * 1.015)) * 10) / 10;
}
const CARD_MAKER_FX = [[13, 24], [18, 20], [30, 18], [42, 16.5], [62, 15.2], [999, 14.2]];   // the effect's letters (px of 225) by how long its words are: big where there is room (a piece of gear's "+5% ATTACK"), and the longest (80 letters) still in three lines
const CARD_MAKER_SAY = 40;   // a card whose words are this short, with no note under them, has room for its maker's line
// a key word's colour on this maker's panel: a status or an element keeps its own (darkened on a light panel, so it reads); PUSH, PULL, BLOCK are the maker's
function _cmKey(M, col) { return !col || col === "#fff" ? M.k : M.light ? _cfMix(col, "#101018", 0.5) : col; }
// EACH CARD TYPE ITS OWN LAYOUT (docs/CARD-MAKERS.md §4d; the owner, 2026-12-28: "Let's make each card type have its own layout"): the frame says who made a card, its layout what kind of card it is:
//   ACTION      the picture on top, the words under it: the layout every card had, no class of its own     MODIFY     the words first, on a tab that plugs down into the picture (it goes onto an attack)
//   ACT TWICE   the picture cut in two, 1 and 2, the thing twice                                        TEAM       three windows, one for each follower, the words in the middle
//   DIRECT      a column of picture down the side and an arrow into the words                           RESONANCE  the picture is the whole place, the words under its horizon
//   ENERGY      the crystal and nothing else, its element on a strip                                    WORN       a shop's tag: a punched hole, the product in a window, who wears it and how rare it is beside it
// Each has its frame in each maker's materials (img/goods/frame-<maker>-<layout>.webp, node tools/goods.js layouts); the places are game.html's .ly- rules. The words are the same words from the same model
const CARD_LAYOUT = { modify: "modify", twice: "twice", team: "team", direct: "direct", resonance: "resonance", attach: "energy", energy: "energy", worn: "worn" };
function cardLayoutOf(type) { return Object.prototype.hasOwnProperty.call(CARD_LAYOUT, type) ? CARD_LAYOUT[type] : ""; }
// WHAT IT DOES, BEHIND ITS WORDS (docs/CARD-MAKERS.md §4e; the owner, 2026-12-28, of the MODIFY cards: "I would like an impact-like design in the back of these if they're extra damage, if they reduce damage
// and apply status make a different design"; "If they supply energy design the bg that way"): a deck card's words lie on a drawing of what the card does, in its maker's colours:
//   "impact"  extra damage: the panel struck and cracked     "guard"  damage reduced: a shield     "energy"  it gives energy: crystals and sparks     a status it puts on: that status's own
//   ("burn", "poison", "slow", "shred", "bleed", "soak", "glitch", "blind"; "surge": whichever status is its own). A card that does none of these (it moves, heals, draws) has the plain ground
// Read from the card's own rule (js/decks.js, CARD_CHANCE), so a new card has its back without being listed. A card that does two of them shows the first of: energy, damage reduced, extra damage, a status;
// CARD_BACK_SAID: the few the rule cannot tell. The pictures: node tools/goods.js backs (every back a card uses, in its maker's frame and its type's layout)
const CARD_BACK_SAID = { guard_break: "impact", flashpoint: "burn", dirty_work: "energy", splash: "soak", linger: "poison", res_ember_forge: "impact", res_crosscurrent: "impact", res_quarry: "impact", res_thin_air: "impact", res_open_circuit: "energy", hammered_in: "guard", res_assembly_line: "guard" };
const CARD_BACK_GIVES = ["kindle", "conduit", "reap", "spare", "teamEnergy", "teamOverdraft", "openStance", "dig"], CARD_BACK_LESS = ["cover", "intercept", "wall", "firm", "teamShield", "teamSoft", "teamBlast"],
    CARD_BACK_MORE = ["expire", "full", "feed", "pyre", "chain", "discharge", "snow", "iced", "egg", "bulk", "gold", "haul", "luck", "tag", "lateBloom", "handoff", "catchwire", "focus", "roll", "quake", "cave", "slide", "tide", "sure", "stalk", "petal", "ram", "teamFallen", "teamShoulder"];
function cardBackOf(id) {
    if (Object.prototype.hasOwnProperty.call(CARD_BACK_SAID, id)) return CARD_BACK_SAID[id];
    const d = typeof CARD_CHANCE !== "undefined" && Object.prototype.hasOwnProperty.call(CARD_CHANCE, id) ? CARD_CHANCE[id] : null, has = L => L.some(k => d[k]); if (!d) return "";
    if (has(CARD_BACK_GIVES) || (d.restore && !d.team)) return "energy";
    if (has(CARD_BACK_LESS) || (d.guard && !d.catchwire)) return "guard";
    if (d.mult > 1 || (has(CARD_BACK_MORE) && d.sure !== true)) return "impact";
    return d.status || (d.contagion || d.cloud || d.virulent ? "poison" : d.sure === true ? "surge" : "");
}
function cardMakerFrame(m, type, back) { const ly = cardLayoutOf(type), f = "frame-" + m + (ly ? "-" + ly : ""), b = back ? "frame-" + m + "-" + (ly || type) + "-" + back : ""; return b && typeof IMG_GOODS !== "undefined" && IMG_GOODS[b] ? b : f; }   // (back: what it does, where its picture is made)
function cardMakerFrameOf(id, m, type) { return cardMakerFrame(m, type, cardBackOf(id)); }
const CARD_LAYOUT_ROOM = { direct: 118 };   // (DIRECT's words' column: its name on two lines)
// a card's face as its maker prints it (js/cardface.js cardFaceHTML's model; p: the parts it made, the gem and the type as they were)
function cardMakerFaceHTML(o, m, p) {
    const M = CARD_MAKERS[m], name = String(o.name || ""), plain = cardFacePlain(o.fx), foot = _cfFoot(o.footL), note = foot || o.footR, fz = CARD_MAKER_FX.find(r => plain.length <= r[0])[1];
    const ec = o.el ? _cfElCol(o.el) : null, badge = ec && !o.own ? _cfElIcon(o.el, ec, 15) : "";   // (its element under the gem, or under the type when it costs nothing; not beside the coin, which shows it)
    const both = (String(o.who || "") + String(o.target || "")).length + (o.role ? 3 : 0), long = both > 33 ? both > 40 && plain.length > 60 ? " long tight" : " long" : "",   // (who and at what on one line, smaller when they are long; on two when they do not fit, the words under them a little closer)
         shape = (CARD_FACE_SHAPES[o.shape] || CARD_FACE_SHAPES.one)("currentColor");
    const ly = cardLayoutOf(o.type), src = ly === "energy" ? (typeof imgSrc === "function" ? imgSrc("img/cards/energy_" + o.el + ".png") : "img/cards/energy_" + o.el + ".png") : goodsSrc(o.card);
    const pic = c => '<img class="fc-prod' + (c ? " " + c : "") + '" alt="" draggable="false" loading="lazy" src="' + src + '">';   // (its product: twice on an ACT TWICE card, once a follower on a TEAM card)
    const who = '<div class="fc-who">' + (o.role ? '<svg class="fc-ri" viewBox="0 0 16 16"><polygon points="' + _CF_HEX + '" fill="' + (CARD_FACE_ROLE[o.role] || p.col) + '"/></svg>' : "") + _cfaceEsc(ly === "worn" ? String(o.who || "").replace(/^Worn by (.)/, (q, a) => a.toUpperCase()).replace(/ only$/, "").replace(/([A-Z]{2})s$/, "$1S") : o.who) + "</div>";
    return '<div class="fc-card mk mk-' + m + (M.light ? " mk-light" : "") + (ly ? " ly-" + ly : "") + (cardBackOf(o.card) ? " bk" : "") + (p.cost ? "" : " no-cost") + '" style="' + p.vars + '"><div class="fc-face" style="background-image:url(\'' + goodsSrc(cardMakerFrameOf(o.card, m, o.type)) + '\')"></div>'
        + '<div class="fc-art">' + (ly === "twice" ? pic("b") : ly === "team" ? pic("b") + pic("c") : "") + pic("") + (ly === "twice" ? '<i class="fc-no a">1</i><i class="fc-no b">2</i>' : "") + "</div>"
        + (ly === "worn" ? '<div class="fc-spec"><small>WORN BY</small>' + who + (o.rarityName ? "<small>RARITY</small><span>" + _cfaceEsc(o.rarityName) + "</span>" : "") + p.rar + "</div>" : p.rar)
        + '<div class="fc-kind' + (badge ? " el" : "") + '"' + (badge ? ' style="border-color:' + ec + '"' : "") + ">" + badge + _cfaceEsc(o.kind) + "</div>" + p.band + p.cost
        + '<div class="fc-name" style="font-size:' + cardMakerNameSize(m, name, CARD_LAYOUT_ROOM[ly]) + 'px">' + _cfaceEsc(name) + "</div>"
        + '<div class="fc-low' + (/tight/.test(long) ? " tight" : "") + '">' + (ly === "worn" ? '<div class="fc-line">' : '<div class="fc-line' + long + '">' + who)
        + (o.target ? '<div class="fc-tgt">' + shape + _cfaceEsc(o.target) + "</div>" : "") + "</div>"
        + '<div class="fc-fx' + (o.target ? "" : " no-tgt") + '" style="font-size:' + fz + 'px">' + cardFaceFx(o.fx, c => _cmKey(M, c)) + "</div>"
        + '<div class="fc-foot"><span>' + foot + "</span><span>" + _cfFoot(o.footR) + "</span></div>"
        + (!note && ly !== "energy" && plain.length <= CARD_MAKER_SAY ? '<div class="fc-say">' + _cfaceEsc(M.say) + "</div>" : "") + "</div>"
        + '<div class="fc-mkn"><b>' + _cfaceEsc(M.name) + "</b>" + cardMakerLogo(m) + '</div><div class="fc-frame"></div></div>';
}
// THE PICTURES BEFORE THEY ARE ASKED FOR: the seven frames, the letters and these cards' products fetched ahead, each once (a battle's deck as it begins, js/cardfan.js; the frames as the Cards sheet
// opens), so a dealt card is never a blank one
let _cmWarm = {};
function _cmFrameOf(id) { const m = cardMakerOf(id); return m ? cardMakerFrameOf(id, m, typeof tacticIs === "function" && tacticIs(id) ? tacticType(id) : "worn") : ""; }   // (a card's frame: its maker's, in its type's layout)
function cardMakersWarm(ids, frames) {   // (frames: only the frames these cards are printed in, not their products)
    if (typeof Image !== "function" || typeof document === "undefined") return 0; let n = 0;
    const get = k => { if (_cmWarm[k]) return; const im = new Image(); im.src = goodsSrc(k); _cmWarm[k] = /^frame-/.test(k) ? im : true; n++; };   // (the frames kept in hand: every card is drawn from them)
    for (const m in CARD_MAKERS) get("frame-" + m);
    for (const id of ids || []) if (cardMakerOf(id)) { get(_cmFrameOf(id)); if (!frames) get(id); }
    if (typeof energyMakers !== "undefined") for (const el in energyMakers) for (const m in energyMakers[el]) get("frame-" + m + "-energy");   // (the energy cards you hold, by who printed them)
    if (!_cmWarm.fonts && document.fonts && typeof document.fonts.load === "function") { _cmWarm.fonts = true; for (const f of ["MK Stencil", "MK Unbounded", "MK Dela", "MK Michroma", "MK Bodoni", "MK Syncopate", "MK Marker", "MK Archivo"]) try { const r = document.fonts.load("16px '" + f + "'"); if (r && r.catch) r.catch(() => {}); } catch (e) { /* drawn in the fallback letters */ } }
    return n;
}
