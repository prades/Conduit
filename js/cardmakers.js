// ── THE CARD MAKERS (docs/CARD-MAKERS.md; the owner, 2026-12-25: "I want to make the cards look super cool now [...] a new design that looks futuristic, commercialized [...] I like the Borderlands
// idea where they have like different suppliers, different manufacturers", and of the draft of seven: "I say cook. Don't make the cards that were removed") ──
// Every deck card and every piece of gear in the game is a PRODUCT of one of rival companies. EACH WORKS IN TWO OR THREE ELEMENTS (`els`; the owner, 2026-12-28: "we need to hyper fix all the other companies to
// focus on 2 to 3 elements"; docs/CARD-REDESIGN.md §6.14), and a card with no element is made by who does what it does: GRUDGE HEAVY hits hard, motherwall guards, MOREWATT! powers up, KELVIN+CROSS aims, Honeybane poisons and
// heals, ELSEWHERE moves things, OFFBRAND cheats. The look changes no cost or number; a company's TRAIT (js/cardburn.js: OVERLOAD, WARRANTY, MULTIPACK, REFUND, REFILL, NEVER HERE, STAYS FRESH) goes with this list. The card face (js/cardface.js cardFaceHTML) asks cardMakerOf whose a card is
// and draws it here (cardMakerFaceHTML): the maker's own frame (a baked picture), its product (a 3D model of its own, baked), its name in the maker's letters, and under them the same words from the same
// model as before (the gem, the type, who, the target, the effect, the foot), each still its own element with the class name it had. A card with no maker (an attack card, an energy card, the 18 Player
// cards out of the game for now) keeps the face it had.
//   THE PICTURES  img/goods/frame-<maker>.webp and img/goods/<card id>.webp, baked by tools/goods.js from design/cards/makers/studio/; their addresses goodsSrc (js/imgmap.js IMG_GOODS)
//   THE STYLES    game.html's ".mk" rules; the letters fonts/makers/ ("MK ..."), cut down to what the cards write
//   A NEW CARD    goes in a maker's list below and gets its product in the studio (node tools/goods.js <id>); tests/cardmakers.js fails until it has both, and when a card that is gone still has one
// The companies' names, their lines and which company makes which card are the agent's, provisional (the owner approved the direction).
const CARD_MAKERS = {   // name: as it signs its cards; does: what its cards do; say: its line (on a card with room for it); size and room: its name's biggest letters and the width they have (px, of 225); ls: their spacing (em); light: dark words on a light panel; k: its own colour for a key word; W: its letters' widths (thousandths of their size, in CARD_MAKER_CHARS' order)
    grudge: { name: "GRUDGE HEAVY", does: "HITS HARD", els: "fire rock metal", say: "Built angry.", size: 23, room: 197, ls: 0, k: "#ff9a5c", col: "#ff4a12",
        deck: "breakthrough heavy_blow guard_break quick_step tag_team charge inferno_lash flashpoint feed_the_fire nothing_left_to_lose raw_power on_a_roll heavy_load dump_truck wrecking_ball landslide hair_trigger for_the_fallen shoulder_to_shoulder temper res_ember_forge battering_ram shrapnel rock_bottom hurl precision_cut blood_thinner full_throttle grudge_match double_shift",
        gear: "ember_plating furnace_heart cinderbrand impact_studs bedrock_matrix repulsor_pulse stinger_tendril seared_charge pressure_spur faultline_talon rupture_fang berserk shatter sapper glass_cannon",
        W: [260,363,300,540,379,660,402,614,610,654,628,662,576,676,662,687,670,568,680,616,576,660,716,330,425,683,541,885,716,698,645,698,674,612,581,690,663,996,678,633,618] },
    motherwall: { name: "motherwall", does: "GUARDS", els: "core metal rock", say: "Stay behind us.", size: 20.5, room: 180, ls: 0, k: "#ffc861", col: "#f4ead0",
        deck: "shield_wall perfect_block counter cover intercept brace pushback bastion elem_block hold_the_line blast_shield open_stance gabion hammered_in layered_steel res_assembly_line hand_me_down iron_supplement res_quarry rally heat_sink breaker_box",
        gear: "frost_lining permafrost_shell ward_fire ward_electric ward_ice ward_flux ward_core ward_toxic ward_blossom ward_water ward_ground ward_rock ward_metal chitin_scale barnacle_bracer tide_shell mantle_gel nacre_pearl gel_membrane amorphous_body riposte thorns braced bulwark frontliner last_stand spiked_plating shield_bash second_wind",
        W: [250,308,228,600,284,600,600,600,600,600,600,600,600,600,600,827,717,720,802,691,661,794,802,414,627,827,633,884,830,778,684,781,776,645,701,820,803,1040,795,780,686,567,632,526,650,530,424,578,679,356,369,734,365,964,671,602,666,648,535,477,463,678,627,989,602,619,514] },
    morewatt: { name: "MOREWATT!", does: "POWERS UP", els: "electric core ground", say: "You will never need this much.", size: 21, room: 194, ls: 0, k: "#5ff6ff", col: "#ff2fae",
        deck: "capacitor elem_surge double_time kindle attune static_field discharge live_feed chain_reaction amped refresh power_share overclock overdraft snooze_button brownout plasma_drive running_tab short_fuse field_rig pay_dirt gold_rush res_static_field res_crosscurrent res_open_circuit overcharge miswire quake nest_egg dirty_work ground_wire",
        gear: "charged_wiring arc_capacitor static_lock spare_parts_kit capacitor_bank field_multitool double_cell dynamo ley_line encore showstopper full_tank storm_heart voltage_field overclock_chip speed_trial",
        W: [200,309,294,572,490,917,588,835,881,924,884,856,777,876,856,943,894,943,893,867,860,919,918,661,884,916,804,1093,919,971,889,971,883,924,939,920,903,1096,880,943,865] },
    kelvin: { name: "KELVIN+CROSS", does: "AIMS", els: "ice fire electric", say: "One shot. Billed accordingly.", size: 17.5, room: 194, ls: 0.1, k: "#8fdcff", col: "#dfeaf2",
        deck: "mark focus finish pierce stalk shatter_tc cold_case cold_storage snowball flash_freeze long_winter deep_freeze dead_reckoning sightline honed_edge pace_trade ash_ledger heat_seeker firewall cauterize calibrate cryostasis double_tap",
        gear: "rime_snare pincer_clamp raw_shard focusing_prism gyro_stabilizer hunter_optics split_bolt flanker follow_up finisher level_sight patient_hunter reach chorus one_shot",
        W: [284,277,219,684,500,951,951,951,951,1000,951,951,969,951,969,1062,1031,1047,1078,875,844,1063,1066,281,837,984,812,1371,1133,1047,972,1047,1019,1046,936,1035,1000,1625,1062,1062,999] },
    honeybane: { name: "Honeybane", does: "POISONS AND HEALS", els: "toxic blossom water", say: "The cure is sold separately.", size: 23, room: 190, ls: -0.01, light: true, lower: true, k: "#3f8f0a", col: "#d98a0c",
        deck: "contagion seep fester linger expiration_date bad_batch virulence noxious_cloud mend cleanse restore bloom_burst wash_away handoff late_bloom second_spring perennial res_miasma res_greenhouse corrode heavy_petal stand_firm early_bloom breakwater high_dose reorder time_release",
        gear: "venom_gland corrosive_reservoir mireblight siphon_field sap_vein nectar_heart dewburst siphon_slime regrowth_sac nematocyst crystal_spike_trio attuned_core bedside_manner slow_release shared_remedy",
        W: [250,378,260,530,359,660,494,600,570,640,534,610,540,600,610,800,710,725,770,644,619,769,806,430,545,780,632,914,782,774,686,774,756,605,699,740,801,1120,808,749,626,580,638,528,638,533,412,640,628,326,335,648,364,892,628,567,638,638,495,452,369,629,570,827,585,601,486] },   // (its names in small letters after the first, as on a label: game.html .mk-honeybane .fc-name; so its small letters' widths follow)
    elsewhere: { name: "ELSEWHERE", does: "MOVES THINGS", els: "flux water ground", say: "You were never here.", size: 19, room: 188, ls: -0.05, light: true, k: "#6b2bff", col: "#7a3cff",
        deck: "swap smoke_step smoke_bomb void_pull phase_swap_tc lost_and_found deja_vu tremor_step splash undertow riptide tidal_surge spring_tide high_water catchwire res_riptide_current res_thin_air crushing_tide bait planted_feet upheaval cave_in res_loose_earth detour",
        gear: "flux_cell vortex_core current_rider crashing_wave servo_oil hit_and_run wraithfire long_stride sure_footing relay running_start hard_to_find return_receipt special_pickup bodyguard return_to_sender no_show",
        W: [376,375,221,675,540,907,480,806,794,814,815,855,720,854,855,914,930,908,987,861,796,982,1033,391,691,931,816,1243,1040,1033,904,1033,924,845,781,997,902,1312,881,871,837] },
    // NEWPEAK (the owner, 2026-12-28: "a company who kind of resembles Newport [...] but their logo is a pyramid that has like stripes [...] toxic, flux, and one other element that fits"; "I'm not making actual
    // cigarettes, but I like the new peak idea"; "New peak doesn't have any like crystals or any decorations. It's just a flat pyramid shape."): no product picture on any card of it (`flat`), its pyramid only. Its line,
    // what it does and ICE as the third element the agent's. Its trait STAYS FRESH, its PRECISION card PASS IT ON and four that poison your own follower (the owner, 2026-12-29: js/cardburn.js; docs/CARD-REDESIGN.md §6.15)
    newpeak: { name: "Newpeak", does: "SIDE EFFECTS", els: "toxic flux ice", flat: true, say: "Alive with side effects.", size: 23, room: 190, ls: -0.02, light: true, k: "#00795c", col: "#00795c",
        deck: "hazmat reap_the_rot blindside res_warp_field cold_pack permafrost res_frosted_ground backlash pass_it_on double_dose bitter_end head_rush cold_sweat",
        gear: "",
        W: [230,326,287,640,400,655,430,597,567,645,587,593,573,610,593,749,614,729,711,586,564,727,748,305,587,718,553,868,773,797,625,797,663,600,614,700,750,1008,739,686,624,546,605,550,604,566,415,614,580,290,311,586,270,891,578,583,610,605,417,491,425,578,590,883,592,622,464] },
    // GLYPH (the owner's own company and logo, 2026-12-28: "Here is the logo for glyph a design I made this should be special in some way"; "Two in one"): it makes no deck card and no gear, only energy cards of TWO elements, each paying as
    // either (js/energy.js GLYPH ENERGY). Its card is THE SPLIT GEM, an element in each half (cardGlyphHTML); its logo is its owner's drawing, traced: never alter it
    glyph: { name: "GLYPH", does: "TWO IN ONE", els: "", pair: true, say: "", size: 14, room: 120, ls: 0, k: "#ffffff", col: "#101012", deck: "", gear: "", W: [] },
    offbrand: { name: "OFFBRAND", does: "CHEATS", say: "No receipt. No refunds.", size: 24, room: 194, ls: 0, light: true, k: "#b30f0f", col: "#b30f0f",
        deck: "sure_thing all_nighter house_rules cash_out commercial_break skip_to_the_end plot_armor",
        gear: "gambler lucky_draw sleight stacked_deck prototype_x",
        W: [370,261,266,579,609,687,322,650,562,582,580,501,576,537,529,702,687,611,589,627,575,789,695,516,669,776,633,974,685,744,640,744,646,576,607,695,584,994,623,493,664] },
    // DOUBLE EIGHT (the owner, 2026-12-26, asked which company makes the starter cards: "Cheap brand, newer Chinese"; its name "DOUBLE EIGHT", chosen once the first pick, "LUCKY 88", was found
    // to be a slot machine game's title; a slot is called "Double 88", near it, found the same day and told to the owner; its look: "Loud bargain packaging", the draft approved, "Yes, this look";
    // its trait in the card redesign: "No trait for now"): THE STARTER PACK's maker (js/decks.js STARTER_PACK): its three cards, no gear. Its line and its "does" the agent's, with the name
    double8: { name: "DOUBLE EIGHT", does: "COSTS NOTHING", els: "fire electric ice flux core toxic blossom water ground rock metal none", say: "Buy two, lucky you.", size: 22, room: 192, ls: 0, light: true, k: "#c8101a", col: "#e3141c",
        deck: "jab hunker steady poke shove lucky_swing bulk_buy snack huddle spare_change rain_check",
        gear: "",
        W: [154,308,254,612,299,585,558,578,583,581,583,585,567,580,585,687,675,681,679,626,569,726,715,330,589,714,581,873,717,730,635,730,679,629,631,711,672,900,676,669,631] },
};
const CARD_MAKER_CHARS = " !'+-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const GLYPH_LOGO = "M170.2 8.9L160.3 194.7L138.6 198.0L29.8 187.4L38.8 3.5L68.0 2.2L149.0 2.0ZM138.2 194.7L154.3 192.0L157.8 112.6L164.3 16.6L164.0 12.8L147.9 7.3ZM126.9 25.7L53.7 25.9L53.7 27.2L60.7 27.4L58.1 77.2L73.6 77.9L76.9 27.4L82.0 27.2L79.8 78.3L122.2 79.4L124.7 27.0ZM116.9 170.1L118.9 121.7L119.1 119.0L120.7 118.6L50.8 115.7L50.8 117.7L57.2 118.1L54.8 166.4L66.3 167.5L69.4 166.8L71.4 118.8L74.7 118.6L77.8 119.0L75.1 167.3Z";   // GLYPH's logo, the owner's drawing traced point for point (design/cards/makers/energy/trace.py), 200 x 200: the slab, its edge, its two windows (each cut up by the drawing's own lines)
const CARD_MAKER_LOGO = {   // each maker's mark, 48 x 48, in a colour (c)
    grudge: c => '<path d="M14 2H34L46 14V34L34 46H14L2 34V14Z" fill="' + c + '"/><path d="M35 17H20L15 21V29L20 33H33V25H24" fill="none" stroke="#14161a" stroke-width="6.5"/>',
    motherwall: c => '<path fill-rule="evenodd" fill="' + c + '" d="M46.9 21.7L46.6 19.5L46 17.3L45.2 15.2L44.3 13.2L43.1 11.2L41.8 9.4L40.3 7.7L38.6 6.2L36.8 4.9L34.8 3.7L32.8 2.8L30.7 2L28.5 1.4L26.3 1.1L24 1L21.7 1.1L19.5 1.4L17.3 2L15.2 2.8L13.2 3.7L11.2 4.9L9.4 6.2L7.7 7.7L6.2 9.4L4.9 11.2L3.7 13.2L2.8 15.2L2 17.3L1.4 19.5L1.1 21.7L1 24L1.1 26.3L1.4 28.5L2 30.7L2.8 32.8L3.7 34.8L4.9 36.8L6.2 38.6L7.7 40.3L9.4 41.8L11.2 43.1L13.2 44.3L15.2 45.2L17.3 46L19.5 46.6L21.7 46.9L24 47L26.3 46.9L28.5 46.6L30.7 46L32.8 45.2L34.8 44.3L36.8 43.1L38.6 41.8L40.3 40.3L41.8 38.6L43.1 36.8L44.3 34.8L45.2 32.8L46 30.7L46.6 28.5L46.9 26.3L47 24ZM43.5 25.3L43.2 27.8L42.9 29.1L42.1 31.5L41.5 32.6L40.9 33.8L39.5 35.9L37.8 37.8L36.9 38.7L35.9 39.5L33.8 40.9L31.5 42.1L30.3 42.5L27.8 43.2L26.6 43.4L25.3 43.5L22.7 43.5L20.2 43.2L18.9 42.9L16.5 42.1L15.4 41.5L14.2 40.9L12.1 39.5L11.1 38.7L9.3 36.9L7.7 34.9L7.1 33.8L5.9 31.5L5.5 30.3L4.8 27.8L4.6 26.6L4.4 24L4.5 22.7L4.8 20.2L5.1 18.9L5.9 16.5L6.5 15.4L7.1 14.2L8.5 12.1L10.2 10.2L11.1 9.3L13.1 7.7L14.2 7.1L15.4 6.5L17.7 5.5L18.9 5.1L21.4 4.6L24 4.4L25.3 4.5L27.8 4.8L29.1 5.1L31.5 5.9L32.6 6.5L33.8 7.1L35.9 8.5L36.9 9.3L38.7 11.1L40.3 13.1L40.9 14.2L41.5 15.4L42.5 17.7L42.9 18.9L43.4 21.4L43.5 22.7ZM41.8 24L41.7 21.7L41.2 19.4L40.5 17.2L40 16.1L38.8 14.1L38.2 13.1L36.6 11.4L35.8 10.6L33.9 9.2L32.9 8.5L30.8 7.5L29.7 7.1L28.6 6.8L26.3 6.3L24 6.2L22.8 6.2L20.5 6.5L19.4 6.8L18.3 7.1L16.1 8L14.1 9.2L13.1 9.8L11.4 11.4L10.6 12.2L9.8 13.1L8.5 15.1L8 16.1L7.1 18.3L6.8 19.4L6.3 21.7L6.2 22.8L6.2 25.2L6.5 27.5L6.8 28.6L7.5 30.8L8 31.9L8.5 32.9L9.8 34.9L11.4 36.6L12.2 37.4L13.1 38.2L15.1 39.5L17.2 40.5L18.3 40.9L19.4 41.2L21.7 41.7L22.8 41.8L25.2 41.8L26.3 41.7L28.6 41.2L29.7 40.9L31.9 40L32.9 39.5L34.9 38.2L36.6 36.6L37.4 35.8L38.8 33.9L39.5 32.9L40.5 30.8L40.9 29.7L41.2 28.6L41.7 26.3ZM18.6 37.7L14.8 35.6L16.4 32.9L15.2 31.7L13.9 29.8L12.9 27.8L12.5 26.1L9.4 26.1L9.4 21.9L12.5 21.9L12.9 20.2L13.9 18.1L15.2 16.3L16.4 15.1L14.8 12.4L18.6 10.3L20.1 13L21.7 12.5L24 12.3L26.3 12.5L27.9 13L29.4 10.3L33.2 12.4L31.6 15.1L32.8 16.3L34.1 18.1L35.1 20.2L35.5 21.9L38.6 21.9L38.6 26.1L35.5 26.1L35.1 27.8L34.1 29.9L32.8 31.7L31.6 32.9L33.2 35.6L29.4 37.7L27.9 35L26.3 35.5L24 35.7L21.7 35.5L20.1 35ZM24 28.3L22.1 31.7L23 31.8L24 31.9L25 31.8L25.9 31.7ZM27.7 26.1L29.7 29.5L30.3 28.8L30.8 28L31.3 27L31.6 26.1ZM27.7 21.9L31.6 21.9L31.3 21L30.8 20.1L30.3 19.2L29.7 18.5ZM24 19.7L25.9 16.3L25 16.2L24 16.1L23 16.2L22.1 16.3ZM20.3 21.9L18.3 18.5L17.7 19.2L17.2 20L16.7 21L16.4 21.9ZM20.3 26.1L16.4 26.1L16.7 27L17.2 27.9L17.7 28.8L18.3 29.5ZM27.4 24L27.3 23.3L27.1 22.7L26.8 22.1L26.4 21.6L25.9 21.2L25.3 20.9L24.7 20.7L24 20.6L23.3 20.7L22.7 20.9L22.1 21.2L21.6 21.6L21.2 22.1L20.9 22.7L20.7 23.3L20.6 24L20.7 24.7L20.9 25.3L21.2 25.9L21.6 26.4L22.1 26.8L22.7 27.1L23.3 27.3L24 27.4L24.7 27.3L25.3 27.1L25.9 26.8L26.4 26.4L26.8 25.9L27.1 25.3L27.3 24.7Z"/>',   // (THE BLAST DOOR, the owner's pick of four, 2026-12-28: "A: the blast door"; a round door, its hand wheel)
    morewatt: c => '<path d="M28 1 L6 27 H19 L14 47 L42 18 H27 L33 1Z" fill="' + c + '"/><path d="M39 30V46M31 38H47" stroke="' + c + '" stroke-width="6"/>',
    kelvin: c => '<circle cx="24" cy="24" r="14" fill="none" stroke="' + c + '" stroke-width="2.8"/><path d="M24 1V18M24 30V47M1 24H18M30 24H47" stroke="' + c + '" stroke-width="2.8"/><circle cx="24" cy="24" r="3" fill="#ff4a4a"/>',
    honeybane: c => '<path d="M24 1L44 12.5V35.5L24 47L4 35.5V12.5Z" fill="none" stroke="' + c + '" stroke-width="3.5"/><path d="M24 10C30 19 34 23 34 28.5A10 10 0 0 1 14 28.5C14 23 18 19 24 10Z" fill="' + c + '"/><path d="M14 28.5A10 10 0 0 0 34 28.5Z" fill="#5fb80f"/>',
    elsewhere: c => '<path d="M2 5H32V22L2 25Z" fill="' + c + '"/><path d="M16 27L46 24V43H16Z" fill="' + c + '" opacity="0.62"/>',
    newpeak: c => [[0, 10], [12.4, 19.6], [22, 28.6], [31, 40]].map(([a, z]) => '<path d="M' + (24 - a * 0.56) + ' ' + (4 + a) + 'H' + (24 + a * 0.56) + 'L' + (24 + z * 0.56) + ' ' + (4 + z) + 'H' + (24 - z * 0.56) + 'Z" fill="' + c + '"/>').join(""),
    glyph: c => '<path transform="translate(-0.8 -0.1) scale(0.241)" fill-rule="evenodd" fill="' + c + '" d="' + GLYPH_LOGO + '"/>',   // (THE OWNER'S OWN LOGO, traced from their picture, design/cards/makers/energy/glyph-logo-owner.png)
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
//   ENERGY      its company's own picture of the element, and nothing else but its name (below)                                    WORN       a shop's tag: a punched hole, the product in a window, who wears it and how rare it is beside it
// Each has its frame in each maker's materials (img/goods/frame-<maker>-<layout>.webp, node tools/goods.js layouts); the places are game.html's .ly- rules. The words are the same words from the same model
const CARD_LAYOUT = { modify: "modify", twice: "twice", team: "team", direct: "direct", resonance: "resonance", attach: "energy", energy: "energy", worn: "worn" };
function cardLayoutOf(type) { return Object.prototype.hasOwnProperty.call(CARD_LAYOUT, type) ? CARD_LAYOUT[type] : ""; }
// WHAT IT DOES, BEHIND ITS WORDS (docs/CARD-MAKERS.md §4e; the owner, 2026-12-28, of the MODIFY cards: "I would like an impact-like design in the back of these if they're extra damage, if they reduce damage
// and apply status make a different design"; "If they supply energy design the bg that way"): a deck card's words lie on a drawing of what the card does, in its maker's colours:
//   "impact"  extra damage: the panel struck and cracked     "guard"  damage reduced: a shield     "energy"  it gives energy: crystals and sparks     a status it puts on: that status's own
//   ("burn", "poison", "slow", "shred", "bleed", "soak", "glitch", "blind"; "surge": whichever status is its own). A card that does none of these (it moves, heals, draws) has the plain ground
// Read from the card's own rule (js/decks.js, CARD_CHANCE), so a new card has its back without being listed. A card that does two of them shows the first of: energy, damage reduced, extra damage, a status;
// CARD_BACK_SAID: the few the rule cannot tell. The pictures: node tools/goods.js backs (every back a card uses, in its maker's frame and its type's layout)
const CARD_BACK_SAID = { guard_break: "impact", flashpoint: "burn", dirty_work: "energy", splash: "soak", linger: "poison", res_ember_forge: "impact", res_crosscurrent: "impact", res_quarry: "impact", res_thin_air: "impact", res_open_circuit: "energy", hammered_in: "guard", res_assembly_line: "guard", smoke_bomb: "blind", double_shift: "impact", double_tap: "impact", calibrate: "surge" };
const CARD_BACK_GIVES = ["load", "kindle", "conduit", "reap", "spare", "teamEnergy", "teamOverdraft", "openStance", "dig"], CARD_BACK_LESS = ["cover", "intercept", "wall", "firm", "teamShield", "teamSoft", "teamBlast"],
    CARD_BACK_MORE = ["expire", "full", "feed", "pyre", "chain", "discharge", "snow", "iced", "egg", "bulk", "gold", "haul", "luck", "tag", "lateBloom", "handoff", "catchwire", "focus", "roll", "quake", "cave", "slide", "tide", "sure", "stalk", "petal", "bitter", "ram", "teamFallen", "teamShoulder"];
function cardBackOf(id) {
    if (Object.prototype.hasOwnProperty.call(CARD_BACK_SAID, id)) return CARD_BACK_SAID[id];
    const d = typeof CARD_CHANCE !== "undefined" && Object.prototype.hasOwnProperty.call(CARD_CHANCE, id) ? CARD_CHANCE[id] : null, has = L => L.some(k => d[k]); if (!d) return "";
    if (has(CARD_BACK_GIVES) || (d.restore && !d.team)) return "energy";
    if (has(CARD_BACK_LESS) || (d.guard && !d.catchwire)) return "guard";
    if (d.mult > 1 || (has(CARD_BACK_MORE) && d.sure !== true)) return "impact";
    return d.status || (d.contagion || d.cloud || d.virulent ? "poison" : d.sure === true ? "surge" : "");
}
// IN THE COLOUR OF WHAT IT DOES (docs/CARD-MAKERS.md §4g; the owner, 2026-12-29: "Each of these company cards should be a different color for the different types of archetypes that it represents and [...] if it
// doesn't specifically represent one individually, make it split colors or make it the company color"; of the pictures, "Every company"): a deck card's frame and its small words wear its archetype's colour
// (js/cardbattle.js cardArchetypes; the same seven as its edge tab, INSTINCT_ARC.col), whoever made it: a card of two is cut in two; one of none, a piece of gear and an energy card keep their company's.
// [light, strong, deep, dark]: strong is a frame's own; light its words' on a dark panel, deep on a light one. THE SHADES THE AGENT'S, PROVISIONAL. Painted: design/cards/makers/studio/arcs.js, node tools/goods.js backs
const CARD_ARC_INK = { attack: ["#ff6a55", "#e6382a", "#a81c16", "#3a0c0a"], block: ["#6fd0ff", "#1b86dc", "#12579c", "#08213c"], move: ["#ffb070", "#ff7a12", "#a84400", "#3a1800"], harvest: ["#ffd84a", "#e59a00", "#8f5900", "#372200"],
    heal: ["#ff9bd4", "#e8479f", "#a3276d", "#3b0d28"], status: ["#c493ff", "#8443e6", "#5524a6", "#1e0e3c"], supply: ["#66ecdf", "#0ba3b4", "#07707e", "#042a30"] };
function cardMakerArcs(id) { return typeof id === "string" && typeof cardArchetypes === "function" ? cardArchetypes(id).filter(a => CARD_ARC_INK[a]) : []; }
function _cmArcVars(m, arcs) { const p = arcs.length ? CARD_ARC_INK[arcs[0]] : null, l = CARD_MAKERS[m].light; return p ? ";--t2:" + p[l ? 2 : 0] + ";--mk:" + p[l ? 1 : 0] + ";--ink:" + p[2] : ""; }   // (a card of two: its words in its first)
// the frame's name: its layout's, with what it does (NEWPEAK: never, its pyramid and nothing else) and its archetypes; where a picture is not made yet, the nearest there is
function _cmFrameName(m, type, back, arcs) { const ly = cardLayoutOf(type), x = (back ? "-" + back : "") + arcs.map(a => "-" + a).join(""); return "frame-" + m + (x ? "-" + (ly || type) + x : ly ? "-" + ly : ""); }
function cardMakerFrame(m, type, back, arcs) { const A = arcs || [], has = n => typeof IMG_GOODS !== "undefined" && IMG_GOODS[n]; for (const n of [_cmFrameName(m, type, back, A), _cmFrameName(m, type, "", A), _cmFrameName(m, type, back, [])]) if (has(n)) return n; return _cmFrameName(m, type, "", []); }
function cardMakerFrameWant(id, m, type) { return _cmFrameName(m, type, CARD_MAKERS[m].flat ? "" : cardBackOf(id), cardMakerArcs(id)); }   // (what its picture is called, made or not: node tools/goods.js backs, tests/cardmakers.js)
function cardMakerFrameOf(id, m, type) { return cardMakerFrame(m, type, CARD_MAKERS[m].flat ? "" : cardBackOf(id), cardMakerArcs(id)); }
// AN ENERGY CARD'S PICTURE (docs/CARD-MAKERS.md §4f; the owner, 2026-12-28: "I kind of just wanna make it to where each company makes their own energy symbol and card"; of flat drawings, "No, they need to have
// actual artwork"): every company has a picture of its own for each of its elements, rendered in 3D (design/cards/makers/energy/blender), printed with its frame, its strip and its little logo in the element's
// colour: img/goods/frame-<maker>-energy-<element>.webp (node tools/goods.js energy). DOUBLE EIGHT prints every element and NEUTRAL. The element's name on the strip is live, in these inks
const CARD_EL_INK = { fire: ["#ff5a26", "#e63a12"], electric: ["#ffe92e", "#d98e00"], ice: ["#8fdcff", "#2388d6"], flux: ["#b885ff", "#7b3ff2"], core: ["#2fe8c6", "#00957c"], toxic: ["#6bee55", "#2a961a"], blossom: ["#ff8cc4", "#e0428a"], water: ["#62acff", "#1f6fe0"], ground: ["#dfb077", "#8f602c"], rock: ["#f9b742", "#c06f08"], metal: ["#b9c8e2", "#5a719b"], none: ["#cfd6e0", "#6d7787"] };   // [on a dark strip and on the tab, on a light strip]
function cardMakerEls(m) { return CARD_MAKERS[m] && CARD_MAKERS[m].els ? CARD_MAKERS[m].els.split(" ") : []; }   // the elements a company works in: the energy its packs deal and the energy cards it prints
function cardElInk(el, light) { return (CARD_EL_INK[el] || CARD_EL_INK.none)[light ? 1 : 0]; }
function cardEnergyFrame(m, el) { const f = "frame-" + m + "-energy-" + String(el).replace("+", "-"); return typeof IMG_GOODS === "undefined" || IMG_GOODS[f] ? f : "frame-" + m + "-energy"; }
// GLYPH'S CARD: THE SPLIT GEM (the owner's pick, 2026-12-28, of three; until then the card was the logo, whole, its two windows lit: "I don't like how glyph is just the whole card is the logo"): one gem in two halves,
// an element in each, baked for each of the 55 pairs (design/cards/makers/energy/blender/s_split.py: a half at a time, their light added), a real
// photograph of ruins behind it (design/cards/makers/energy/ruins, their words the same day); the logo, never altered, in a hexagon on the line under the picture. Live on it: the tab and the two elements' names, one over the other. GLYPH_WORD: the company's name, in the logo's blocks
const GLYPH_WORD = "M0 0H10V4H4V10H6.4V8.4H5.4V6H10V14H0ZM12 0H16V10H22V14H12ZM24 0H27.6V5H30.4V0H34V8.500H31V14H27V8.500H24ZM36 0H46V9H40V14H36ZM40 3.400V5.700H42.400V3.400ZM48 0H52V5H54V0H58V14H54V9H52V14H48Z";
function cardGlyphHTML(els, name) {
    const c = els.map(e => cardElInk(e)), n = els.map(e => typeof energyLabel === "function" ? energyLabel(e) : String(e).toUpperCase());
    return '<div class="fc-card mk mk-glyph ly-energy no-cost" role="img" aria-label="' + _cfaceEsc(name || n.join(" OR ")) + '" style="--ec:' + c[0] + ";--e2:" + c[1] + '"><div class="fc-face" style="background-image:url(\'' + goodsSrc(cardEnergyFrame("glyph", els.join("+"))) + '\')"></div>'
        + '<div class="fc-band attach"><svg viewBox="0 0 16 16"><path d="M8 1V15L2 8Z" fill="' + c[0] + '" stroke="#0b0b0d"/><path d="M8 1V15L14 8Z" fill="' + c[1] + '" stroke="#0b0b0d"/></svg>ENERGY</div>'
        + '<div class="fc-name"><b style="color:' + c[0] + '">' + _cfaceEsc(n[0]) + '</b><i>+</i><b style="color:' + c[1] + '">' + _cfaceEsc(n[1]) + '</b></div><div class="fc-frame"></div></div>';
}
const CARD_LAYOUT_ROOM = { direct: 118 };   // (DIRECT's words' column: its name on two lines)
// a card's face as its maker prints it (js/cardface.js cardFaceHTML's model; p: the parts it made, the gem and the type as they were)
function cardMakerFaceHTML(o, m, p) {
    if (m === "glyph") return cardGlyphHTML(typeof energyParts === "function" && energyParts(o.el) || [o.el, o.el], o.name);
    const M = CARD_MAKERS[m], name = String(o.name || ""), plain = cardFacePlain(o.fx), foot = _cfFoot(o.footL), note = foot || o.footR, fz = CARD_MAKER_FX.find(r => plain.length <= r[0])[1];
    const ec = o.el ? _cfElCol(o.el) : null, badge = ec && !o.own ? _cfElIcon(o.el, ec, 15) : "";   // (its element under the gem, or under the type when it costs nothing; not beside the coin, which shows it)
    const arcs = cardMakerArcs(o.card);
    const both = (String(o.who || "") + String(o.target || "")).length + (o.role ? 3 : 0), long = both > 33 ? both > 40 && plain.length > 60 ? " long tight" : " long" : "",   // (who and at what on one line, smaller when they are long; on two when they do not fit, the words under them a little closer)
         shape = (CARD_FACE_SHAPES[o.shape] || CARD_FACE_SHAPES.one)("currentColor");
    const ly = cardLayoutOf(o.type), en = ly === "energy", src = goodsSrc(o.card);
    const pic = c => en || M.flat ? "" : '<img class="fc-prod' + (c ? " " + c : "") + '" alt="" draggable="false" loading="lazy" src="' + src + '">';   // (its product: twice on an ACT TWICE card, once a follower on a TEAM card)
    const who = '<div class="fc-who">' + (o.role ? '<svg class="fc-ri" viewBox="0 0 16 16"><polygon points="' + _CF_HEX + '" fill="' + (CARD_FACE_ROLE[o.role] || p.col) + '"/></svg>' : "") + _cfaceEsc(ly === "worn" ? String(o.who || "").replace(/^Worn by (.)/, (q, a) => a.toUpperCase()).replace(/ only$/, "").replace(/([A-Z]{2})s$/, "$1S") : o.who) + "</div>";
    return '<div class="fc-card mk mk-' + m + (M.light ? " mk-light" : "") + (ly ? " ly-" + ly : "") + (!M.flat && cardBackOf(o.card) ? " bk" : "") + (p.cost ? "" : " no-cost") + '" style="' + p.vars + (en ? ";--ec:" + cardElInk(o.el) : _cmArcVars(m, arcs)) + '"><div class="fc-face" style="background-image:url(\'' + goodsSrc(en ? cardEnergyFrame(m, o.el) : cardMakerFrameOf(o.card, m, o.type)) + '\')"></div>'
        + '<div class="fc-art">' + (ly === "twice" ? pic("b") : ly === "team" ? pic("b") + pic("c") : "") + pic("") + (ly === "twice" ? '<i class="fc-no a">1</i><i class="fc-no b">2</i>' : "") + "</div>"
        + (ly === "worn" ? '<div class="fc-spec"><small>WORN BY</small>' + who + (o.rarityName ? "<small>RARITY</small><span>" + _cfaceEsc(o.rarityName) + "</span>" : "") + p.rar + "</div>" : p.rar)
        + '<div class="fc-kind' + (badge ? " el" : "") + '"' + (badge ? ' style="border-color:' + ec + '"' : "") + ">" + badge + _cfaceEsc(o.kind) + "</div>" + p.band + p.cost
        + '<div class="fc-name" style="font-size:' + cardMakerNameSize(m, name, CARD_LAYOUT_ROOM[ly]) + "px" + (en ? ";color:" + cardElInk(o.el, M.light) : "") + '">' + _cfaceEsc(name) + "</div>"
        + '<div class="fc-low' + (/tight/.test(long) ? " tight" : "") + '">' + (ly === "worn" ? '<div class="fc-line">' : '<div class="fc-line' + long + '">' + who)
        + (o.target ? '<div class="fc-tgt">' + shape + _cfaceEsc(o.target) + "</div>" : "") + "</div>"
        + '<div class="fc-fx' + (o.target ? "" : " no-tgt") + '" style="font-size:' + fz + 'px">' + cardFaceFx(o.fx, c => _cmKey(M, c)) + "</div>"
        + '<div class="fc-foot"><span>' + foot + "</span><span>" + _cfFoot(o.footR) + "</span></div>"
        + (!note && ly !== "energy" && plain.length <= CARD_MAKER_SAY ? '<div class="fc-say">' + _cfaceEsc(M.say) + "</div>" : "") + "</div>"
        + '<div class="fc-mkn"><b>' + _cfaceEsc(M.name) + "</b>" + cardMakerLogo(m, M.flat && arcs.length ? CARD_ARC_INK[arcs[0]][2] : null) + '</div><div class="fc-frame"></div></div>';
}
// THE PICTURES BEFORE THEY ARE ASKED FOR: the frames, the letters and these cards' products fetched ahead, each once (a battle's deck as it begins, js/cardfan.js; the frames as the Cards sheet
// opens), so a dealt card is never a blank one
let _cmWarm = {};
function _cmFrameOf(id) { const m = cardMakerOf(id); return m ? cardMakerFrameOf(id, m, typeof tacticIs === "function" && tacticIs(id) ? tacticType(id) : "worn") : ""; }   // (a card's frame: its maker's, in its type's layout)
function cardMakersWarm(ids, frames) {   // (frames: only the frames these cards are printed in, not their products)
    if (typeof Image !== "function" || typeof document === "undefined") return 0; let n = 0;
    const get = k => { if (_cmWarm[k]) return; const im = new Image(); im.src = goodsSrc(k); _cmWarm[k] = /^frame-/.test(k) ? im : true; n++; };   // (the frames kept in hand: every card is drawn from them)
    for (const id of ids || []) if (cardMakerOf(id)) { get(_cmFrameOf(id)); if (!frames && !CARD_MAKERS[cardMakerOf(id)].flat) get(id); }
    if (typeof energyMakers !== "undefined") for (const el in energyMakers) for (const m in energyMakers[el]) if (energyMakerOk(m, el)) get(cardEnergyFrame(m, el));   // (the energy cards you hold, by who printed them)
    if (!_cmWarm.fonts && document.fonts && typeof document.fonts.load === "function") { _cmWarm.fonts = true; for (const f of ["MK Stencil", "MK Caprasimo", "MK Dela", "MK Michroma", "MK Bodoni", "MK Syncopate", "MK Figtree", "MK Marker", "MK Archivo"]) try { const r = document.fonts.load("16px '" + f + "'"); if (r && r.catch) r.catch(() => {}); } catch (e) { /* drawn in the fallback letters */ } }
    return n;
}
