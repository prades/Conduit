// ─────────────────────────────────────────────────────────
//  THE INFO PANEL — an index of everything, with a description of each (layout style)
// ─────────────────────────────────────────────────────────
// REPORTED: "You can make the info tab work again with the new menu. Make it actual index of everything and give it like a description."
// The long-press ring's INFO opens this (js/commands.js openInfoPanel), on the readout of what was pressed; its INDEX button turns the pages. Three kinds of page, all drawn with the UI kit (js/uikit.js):
//   the READOUT   (infoPanelPage null)   what you pressed — a follower, a clone or a creature: its live numbers, then a button to read about its kind
//   the INDEX     (infoPanelPage 'codex') four tabs of everything in the facility game, one slab per entry
//   an ENTRY      ('e:<id>')              a description, then its numbers (read off the game's own constants, so it cannot drift)
// A page taller than the panel is split into pages (the middle button turns them): there is no scrolling to find.
// The press hands in what it hit: a follower or an enemy (infoPanelSubject). The old strip game's pages (pylons, power, nests, the work crew, the codex) went with it: there is nothing to build or power here
// but the relays, and they are an entry under RULES.

const INFO_CATS = [
    { id: "allies",   label: "ALLIES",   col: "#7dffb5", blurb: "Your squad of three, the rooms the rest hold, and the clones you grow from DNA." },
    { id: "foes",     label: "ENEMIES",  col: "#ff7766", blurb: "The arena's creatures, six kinds of them, and the alarm that sets them on you." },
    { id: "elements", label: "ELEMENTS", col: "#19e6c1", blurb: "Six elements in two triangles. Each one colours a follower and decides what its attacks do." },
    { id: "rules",    label: "RULES",    col: "#8fe3ff", blurb: "How the facility fits together: the Crystal, the relays, the target lock and your pack, what a kill pays." },
];

// What each element's follower attacks are called (the attacks themselves are js/elements.js; their names were only ever written down in the GAME INDEX, so they are written down here too). Since
// build 2026-11-09b an element's move is only an evolved Brawler's or Technician's everyday hit (before it evolves a follower makes a plain hit; a Mage shoots), and no element has an Ultimate: each
// evolved form has its own (the owner: "remove all data of elemental ultimate that aren't specific to a certain follower").
const _IP_ATTACKS = {
    fire:     { physical: "Ring of Fire",    special: "Fire Bombs",    proc: "burn" },
    electric: { physical: "Chain Lightning", special: "Static Field",  proc: "stun" },
    ice:      { physical: "Frost Lance",     special: "Ice Burst",     proc: "hard freeze" },
    flux:     { physical: "Volatility Aura", special: "Singularity",   proc: "disorient" },
    core:     { physical: "Shield Bash",     special: null,            proc: "knockback" },   // (Radiant Pulse and Shield Grant shielded the followers: gone with the followers' shield)
    toxic:    { physical: "Smoke Form",      special: "Toxic Cloud",   proc: "defense shred" },
    blossom:  { physical: null,              special: null,            proc: "mend" },   // BLOOM (build 2026-11-08i): every hit MENDS (js/elements.js elementMend); its evolved Brawler's and Technician's hit since build 2026-11-09b: 0.45 × ATTACK
};
const _ipElName = (id) => { const e = ELEMENTS.find(x => x.id === id); return e ? e.label.toUpperCase() : String(id || "?").toUpperCase(); };

// Every entry: { id, cat, name, col, sub (one line, shown on its slab), text: [paragraphs], rows: [[label, value, colour?]] }.
// A function, so the numbers are read from the constants when it is opened (files loaded after this one are not needed at load, and a constant that is not there has a plain stand-in).
function infoEntries() {
    const sec = f => +(f / 60).toFixed(f % 60 ? 1 : 0) + " s";
    const E = [];
    const add = (id, cat, name, col, sub, text, rows) => E.push({ id, cat, name, col, sub, text, rows: rows || [] });
    const party = typeof PARTY !== "undefined" ? PARTY : { max: 3 };
    const spawn = typeof FP_SPAWN !== "undefined" ? FP_SPAWN : { every: 1200, start: 4, cap: 7, levels: [2, 4], species: ["ant", "beetle", "spider", "scorpion", "mantis", "moth"], scrap: { chance: 0.75, life: 3600 } };
    const relays = typeof _fp !== "undefined" && _fp && _fp.F && _fp.F.relays ? _fp.F.relays.length : 6;
    const recruitCost = typeof RECRUIT_COST !== "undefined" ? RECRUIT_COST : 30;
    const evolveAt = typeof EVOLVE_LEVEL !== "undefined" ? EVOLVE_LEVEL : 10, evolveMult = typeof EVOLVE_MULT !== "undefined" ? EVOLVE_MULT : 1.25;
    const alarmFrames = typeof ALERT_DURATION !== "undefined" ? ALERT_DURATION : 600;
    const crystalHp = typeof crystal !== "undefined" && crystal && crystal.maxHealth ? crystal.maxHealth : 300;
    const target = typeof TARGET !== "undefined" ? TARGET : { range: 9 };
    const ammoMax = typeof PLAYER_AMMO_MAX !== "undefined" ? PLAYER_AMMO_MAX : 60, hits = typeof PLAYER_HITS !== "undefined" ? PLAYER_HITS : 3;

    // ── ALLIES ──
    add("squad", "allies", "YOUR SQUAD", "#7dffb5", "Three walk with you; the rest hold rooms",
        ["Up to " + party.max + " followers walk with you: the three small cards over the orders at the bottom left (on a phone, the bar over the dock). Each has an element, a role (BRAWLER closes in, MAGE fires from range, TECHNICIAN holds its ground), a personality, a level and a set of stats.",
         "The orders go to ALL of them, or to the one whose card you tapped. RUN, on a creature's card (RETREAT on a phone), breaks them off to fall back to you for six seconds. HOLD posts each one in the room it is in: it patrols that room and fights what comes into it, and does not follow you. COME calls the held ones back, as long as there is room in the squad.",
         "Long-press a follower on the floor, or tap its card, for its card: its numbers, INDEX (its attacks, move and stats) and DISMISS, which leaves it holding the room it is in. A follower that joins when the squad is full holds the room it was found in. Double-tap one to fire its ultimate once the bar under its health is full."],
        [["WITH YOU", party.max + " at once"], ["HOLD", "patrols its room until called"], ["COME", "back to the squad, if there is room"], ["RUN", "breaks off for 6 s"]]);
    add("recruit", "allies", "THE CRYSTAL'S RECRUITS", "#19e6c1", "A new follower for shards",
        ["The roster's + RECRUIT (open ROSTER: the long card at the bottom left) buys a follower at the Crystal for " + recruitCost + " ◆. What comes out is a draw: a BRAWLER, a MAGE or a TECHNICIAN, of one of the six elements, with a personality to match its type. You do not choose it, and cannot change it afterwards: you level it and evolve it.",
         "A follower that falls comes back at the Crystal after a while, as it was. The Crystal pays for it: 5% of its power, up to 10% for one with three energy cards. It waits there: come back to the Crystal Chamber and the ones from your squad rejoin it, and the rest hold the Crystal Chamber, which takes any number. Nothing calls it from afar."],
        [["PRICE", recruitCost + " ◆", UI_GOLD], ["TYPE", "brawler, mage or technician"], ["ELEMENT", "one of the six"]]);
    // (the entry on the eggs on their pads went with the posts: the owner, 2026-11-24, "Remove posts entirely")
    const sacrifice = typeof energySacrificeOn === "function" && energySacrificeOn();   // (EVOLVING BY SACRIFICE, INSTINCT's step 6: you evolve it, for a card; js/energy.js)
    add("evolution", "allies", "EVOLUTION", UI_GOLD, sacrifice ? "At level " + evolveAt + ", for an energy card you give up, a follower sheds its egg" : "At level " + evolveAt + ", with an energy card, a follower sheds its egg",
        [sacrifice ? "A follower at level " + evolveAt + " or above can be EVOLVED from the roster or its squad card: one energy card of the element you choose is given up for good from your stock, and it evolves into that element's form for its role: it molts, the egg cracks and the machine rises out of it. The element is its own for good. It keeps that form for good, through death and a reload, and its role is fixed from then on."
            : "A follower that reaches level " + evolveAt + " with an ENERGY CARD in its slot evolves on the spot into its element's form for its role: it molts, the egg cracks and the machine rises out of it. The card is used up, and the element is its own for good. It keeps that form for good, through death and a reload, and its role is fixed from then on.",
         "An evolved form fights with its NORMAL ATTACK until you choose one of its ALTERNATES, on the INDEX tab of its card, on its squad card or in the roster. A chosen alternate is then its only attack until you switch it back. A Mage or a Technician stands still to wind it up, fires, and winds up again once the effect has ended; a Brawler fires the moment an enemy is in reach, then cools down once the effect has ended, free to move. Its health, attack and special attack are multiplied too, and its form leans it toward attack or special attack."],
        [["AT", "level " + evolveAt, UI_GOLD], ["HEALTH & POWER", "×" + evolveMult], ["ATTACK", "normal, or a chosen alternate (locked on)"]]);
    // ENERGY CARDS (docs/ENERGY-CARDS.md; js/energy.js; the owner, 2026-11-09)
    if (typeof ENERGY !== "undefined" && typeof energySacrificeOn === "function" && energySacrificeOn()) add("energy", "allies", "ENERGY CARDS", UI_GOLD, "Your stock: the hand in a battle, and what a follower evolves for",   // EVOLVING BY SACRIFICE (INSTINCT's step 6, js/energy.js)
        ["Energy cards are your stock, counted by element; they belong to the run (NEW GAME clears them). In a battle they are drawn into your hand and attached to your followers, and an attack is paid in them (INSTINCT BATTLES). No follower holds them in a slot.",
         "An unevolved follower has no element and no colour. At level " + ENERGY.evolveLevel + " or above, EVOLVE it from the roster or its squad card: one energy card of the element you choose is given up for good from your stock, and it takes that element and its form for its class. Nothing evolves on its own, and an evolved follower's second attack, extra attack and Ultimate are open: in a battle they cost energy from your hand.",
         "Energy cards come in packs: " + (typeof EQUIP_PACK !== "undefined" ? EQUIP_PACK.energy : 4) + " in every pack, guaranteed, each of an element found. The roster's RECRUIT comes with none; a bred egg's card and the starting three's go to your stock."],
        [["SLOTS", "none: your stock", UI_GOLD], ["EVOLVES", "level " + ENERGY.evolveLevel + " or above, for a card you give up"], ["IN A BATTLE", "drawn into your hand, an attack's cost"]]);
    else if (typeof ENERGY !== "undefined") add("energy", "allies", "ENERGY CARDS", UI_GOLD, "A follower's element comes from a card",
        ["An unevolved follower has one ENERGY slot. With no energy card in it, it has no element: its egg's crystal is clear and its hits are plain. An energy card in it gives it that card's element; taken out, the card comes back to you.",
         "At level " + ENERGY.evolveLevel + ", with an energy card in its slot, it evolves into its element's form; the card is used up and the element is its own for good. An evolved follower has three ENERGY slots: " + ENERGY.altNeeds + " card unlocks its second attack, " + ENERGY.alt2Needs + " its extra attack if its form has one, " + ENERGY.ultNeeds + " its Ultimate: cards of any element count. Its cards of its OWN element set the elemental part of its hits: none " + Math.round(ENERGY.power[0] * 100) + "%, one " + Math.round(ENERGY.power[1] * 100) + "%, two " + Math.round(ENERGY.power[2] * 100) + "%, three " + Math.round(ENERGY.power[3] * 100) + "%. A card of another element opens attacks and adds no power.",
         "Energy cards come in Pack 1 and Series 2: " + (typeof EQUIP_PACK !== "undefined" ? EQUIP_PACK.energy : 2) + " in every pack, guaranteed, each of an element found (never BLOOM). They are counted, and they belong to the run (NEW GAME clears them). The roster's RECRUIT comes with none, and a bred egg with one of the element breeding picked; the purification module turns an egg's toxic one into BLOOM."],
        [["SLOTS", ENERGY.unevolvedSlots + " unevolved · " + ENERGY.evolvedSlots + " evolved", UI_GOLD], ["EVOLVES", "level " + ENERGY.evolveLevel + " with a card"], ["UNLOCKS", ENERGY.altNeeds + ": second attack · " + ENERGY.alt2Needs + ": extra attack · " + ENERGY.ultNeeds + ": Ultimate"]]);
    add("levels", "allies", "LEVELS & XP", "#9ca8ff", "Every unit levels the same way",
        ["Every unit has a level and a set of base stats; its real stats are the base scaled by its level (×1 at level " + (typeof LEVEL_START !== "undefined" ? LEVEL_START : 5) + ", ×2 at 20, ×4 at 50, ×" + (typeof levelFactor === "function" ? +levelFactor(typeof LEVEL_CAP !== "undefined" ? LEVEL_CAP : 100).toFixed(1) : 7.3) + " at " + (typeof LEVEL_CAP !== "undefined" ? LEVEL_CAP : 100) + "). The level and type show over the health bar, and the card's INDEX has the full sheet. A thin bar under a follower's health bar, in the world and on its cards, is how far it is through its level; its member card and its roster card say how far it is from evolving.",
         "XP comes from kills: the follower that lands the kill takes " + Math.round((typeof XP_KILLER_SHARE !== "undefined" ? XP_KILLER_SHARE : 0.6) * 100) + "% and the rest of its squad, wherever they stand, and any unit within " + (typeof XP_SHARE_RANGE !== "undefined" ? XP_SHARE_RANGE : 4) + " tiles share the rest. A kill by your own gun, or by a burn, goes to the squad and the units near it at half the worth. A follower that is not in the squad only gets XP from what it kills or fights beside. The XP for a level is its cube (level 10 is 1,000: a follower that starts at level " + (typeof LEVEL_START !== "undefined" ? LEVEL_START : 5) + " needs " + (typeof xpForLevel === "function" ? xpForLevel(evolveAt) - xpForLevel(typeof LEVEL_START !== "undefined" ? LEVEL_START : 5) : 875) + " more to evolve). A unit that dies keeps its level but loses part of its progress to the next."],
        [["CAP", "level " + (typeof LEVEL_CAP !== "undefined" ? LEVEL_CAP : 100)], ["ON A DEATH", "nothing lost (back at the Crystal)", "#9fe8c0"], ["EVOLVES", "at level " + evolveAt, UI_GOLD]]);
    add("bonds", "allies", "BONDS", typeof BOND_COLOUR !== "undefined" ? BOND_COLOUR : "#ff7ab8", "Two who fight side by side",
        ["Two followers who fight side by side for about " + sec(typeof BOND_TICK !== "undefined" && typeof BOND_POINTS !== "undefined" ? BOND_TICK * BOND_POINTS : 1200) + " bond, one partner each. A bonded pair can breed (in the roster); that, and the hearts, is all a bond does: it gives no bonus in a fight.",
         "When the two come within " + (typeof BOND_HEARTS !== "undefined" ? BOND_HEARTS.near : 1) + " tile of each other a few hearts float up over each, and not again until they have been apart. A bond lasts through a fall: the fallen one comes back still bonded."],
        [["BREEDING", "a bonded pair can breed", "#ff9ccc"], ["HEARTS", "within " + (typeof BOND_HEARTS !== "undefined" ? BOND_HEARTS.near : 1) + " tile, " + sec(typeof BOND_HEARTS !== "undefined" ? BOND_HEARTS.frames : 90)], ["ON A FALL", "still bonded", "#9fe8c0"]]);
    add("clones", "allies", "CLONES", "#19e6c1", "Grown in the Clone Bay from DNA",
        ["Clones are the MUTATOR's: open the CLONE BAY (in the Experiment Lab: its glass test chamber) and grow a creature's species as your ally, for shards and the DNA splices its kind drops when you kill it (" + (typeof cloneCap === "function" ? cloneCap() : MAX_CLONES) + " at a time). A clone is far tougher than a follower, fights as its species does (its bite in two beats, its special) and follows you under the squad's orders.",
         "The Mutator's clone does NOT come back by itself: when it falls its body stays where it fell, and a new one has to be grown. Keep it alive: pull it back (RETREAT, COME) when a fight turns.",
         "The clone prices by species and class are in the GAME INDEX (? GAME INDEX in SETTINGS, SQUAD tab)."],
        [["POWER", "×" + CLONE_POWER_MULT], ["HEALTH", "×" + CLONE_HEALTH_MULT], ["AT ONCE", typeof cloneCap === "function" ? cloneCap() : MAX_CLONES], ["WHO", typeof cloneWho === "function" && cloneWho() ? cloneWho() : "ANY CLASS"], ["COMES BACK", typeof cloneRule === "function" && cloneRule() && cloneRule().primary ? "NO: GROW A NEW ONE" : "after " + sec(CLONE_RESPAWN_FRAMES)]]);

    // ── ENEMIES ──
    const SP = (k) => SPECIES[k] && SPECIES[k].scout;
    add("species", "foes", "THE CREATURES", "#ff7766", "Seven kinds, in four classes",
        ["The facility's wild things come in seven kinds, each in a class of its own: a WORKER, a SCOUT, a STRIKER or a TANK, bigger and tougher down that list. Each has a level, and its stats scale with it the way your units' do.",
         "ANTS are the weakest and simply walk up and bite. BEETLES are armoured. SCORPIONS, SPIDERS, MANTISES and MOTHS from the striker class up also strike from range: a sting, a venom shot, a foreleg lunge, a cloud of wing-dust. ROLY-POLIES live in the electrical domain: Crushing and Slashing do nothing to their plates, and hurt, they curl up into a wheel.",
         "Tap one to lock on to it; tap the enemy card at the bottom of the screen (or long-press the creature and pick ATTACK) to send the squad at it."],
        Object.keys(SPECIES).filter(k => SP(k)).map(k => [typeof speciesLabel === "function" ? speciesLabel(k) : k.toUpperCase(), "scout " + SP(k).health + " HP · " + SP(k).power + " pwr", SPECIES[k].color]));
    add("arena", "foes", "THE ARENA", "#ff9a6a", "Where the creatures live",
        ["The arena is where the facility's creatures are. A few are there when the game opens, and every so often another comes out of the dark at a spot you cannot see, always the kind there are fewest of, so they are all different.",
         "They potter about the arena from spot to spot, never out of it, and hunt only when provoked or when an alarm is up. One that dies drops a case of scrap metal where it fell, which the Armory's terminal turns into ammunition."],
        [["AT THE START", spawn.start], ["ANOTHER", "every " + sec(spawn.every)], ["AT MOST", spawn.cap + " alive at once"], ["LEVELS", spawn.levels.join(" to ")], ["SCRAP", Math.round(spawn.scrap.chance * 100) + "% drop, lies " + sec(spawn.scrap.life)]]);
    add("alarm", "foes", "THE ALARM", UI_RED, "The triangle at the top right",
        ["An alarm is the state of a fight. While one is up the creatures it reached hunt instead of pottering about, and the red triangle shows beside the room tag. A PROXIMITY ALARM wakes the creatures near whatever raised it; a FACILITY BREACH wakes every creature there is.",
         "An alarm fades " + sec(alarmFrames) + " after the last thing that fed it, and a creature nobody is fighting goes back to its round."],
        [["LASTS", sec(alarmFrames) + " after the last trigger"], ["PROXIMITY", "creatures within 6 tiles"], ["BREACH", "every creature", UI_RED]]);

    // ── ELEMENTS ──
    const mult = (a, d) => typeof getElementMultiplier === "function" ? getElementMultiplier(a, d) : 1;
    const strong = typeof ELEMENT_STRONG_AGAINST !== "undefined" ? ELEMENT_STRONG_AGAINST : { fire: "flux", flux: "toxic", toxic: "fire", electric: "core", core: "ice", ice: "electric" };
    const weak = typeof ELEMENT_WEAK_TO !== "undefined" ? ELEMENT_WEAK_TO : { fire: "toxic", flux: "fire", toxic: "flux", electric: "ice", core: "electric", ice: "core" };
    add("wheel", "elements", "THE WHEEL", UI_GOLD, "Two triangles, on every hit",
        ["FIRE beats FLUX, FLUX beats TOXIC, TOXIC beats FIRE. ELECTRIC beats CORE, CORE beats ICE, ICE beats ELECTRIC. A hit of the element that beats its target's does ×" + mult("fire", "flux") + "; the one it is beaten by does ×" + mult("flux", "fire") + "; ice does " + (mult("ice", "core") === 0 ? "nothing" : "×" + mult("ice", "core")) + " to core." +
            " Outside the triangles, WATER beats FIRE and is beaten by ELECTRIC and BLOOM.",
         "It runs on every hit, your followers' and the creatures' alike, against anything that has an element. A follower's element comes from the energy card it holds (ENERGY CARDS); one with none has NO ELEMENT, and its hits are plain."],
        [["BEATS", "×" + mult("fire", "flux"), "#7fffb0"], ["BEATEN BY", "×" + mult("flux", "fire"), "#ff8a7a"], ["ICE ON CORE", mult("ice", "core") === 0 ? "no damage" : "×" + mult("ice", "core"), "#99ddff"]]);
    ELEMENTS.forEach(el => {
        if (el.none) return;   // (NO ELEMENT is no element: the ENERGY CARDS entry, below, says what it is)
        const a = _IP_ATTACKS[el.id] || {}, proc = typeof ELEMENT_PROC_CHANCE !== "undefined" ? ELEMENT_PROC_CHANCE[el.id] : undefined;
        const more = typeof ELEMENT_MATCHUPS_EXTRA !== "undefined" ? ELEMENT_MATCHUPS_EXTRA[el.id] : null;
        if (more) {   // WATER (docs/WATER-LINE.md, stage 1): outside the two triangles, with match-ups of its own (js/elements.js); its status SOAKED; nothing makes it yet
            const S = typeof SOAKED !== "undefined" ? SOAKED : { frames: 180, extra: 1.25, elements: ["electric", "toxic", "ice"], turnChance: 0.25 }, names = l => l.map(_ipElName).join(" and "), L = el.label.toUpperCase();
            add("el_" + el.id, "elements", L, el.color, "Beats " + names(more.beats).toLowerCase() + ", weak to " + names(more.beatenBy).toLowerCase(),
                ["A " + L + " follower stands outside the two triangles: it hits " + names(more.beats) + " for ×" + mult(el.id, more.beats[0]) + " and " + names(more.beatenBy) + " for ×" + mult(el.id, more.beatenBy[0]) +
                 "; " + names(more.beats) + " hits it for ×" + mult(more.beats[0], el.id) + ", and " + names(more.beatenBy) + " for ×" + mult(more.beatenBy[0], el.id) + ".",
                 "Its status is SOAKED: for " + sec(S.frames) + " the electric, toxic and ice parts of a hit on a soaked unit, and its poison, do ×" + S.extra + "; in a card battle it has a " + Math.round(S.turnChance * 100) + "% chance each turn to lose that turn.",
                 "No follower, egg, creature or energy card is " + L + " yet: its forms are not in the game."],
                [["BEATS", _ipElName(more.beats[0]), (ELEMENTS.find(x => x.id === more.beats[0]) || {}).color]].concat(more.beatenBy.map(w => ["WEAK TO", _ipElName(w), (ELEMENTS.find(x => x.id === w) || {}).color]))
                    .concat([["SOAKED", "electric · toxic · ice ×" + S.extra + " · " + Math.round(S.turnChance * 100) + "% lose a turn · " + sec(S.frames), el.color], ["FOUND", "not yet", UI_GOLD]]));
            return;
        }
        if (!strong[el.id]) {   // BLOOM (build 2026-11-08i; docs/CONVERSION.md): outside the two triangles, made only by conversion, its hits MEND
            const M = typeof ELEMENT_MEND !== "undefined" ? ELEMENT_MEND : { radius: 4, share: 0.02 };
            add("el_" + el.id, "elements", el.label.toUpperCase(), el.color, "Outside the triangles; its hits mend",
                ["A " + el.label.toUpperCase() + " follower stands outside the two triangles: it hits every element for ×" + mult(el.id, "fire") + ", and every element hits it for ×" + mult("fire", el.id) + ".",
                 "It is never found: no recruit, egg or creature is " + el.label.toUpperCase() + ". The purification module in the Sewers, once it has run, converts a toxic follower into one (its level, XP, bond and stats stay).",
                 "Its hits MEND: each heals the most hurt of your followers within " + M.radius + " tiles by " + Math.round(M.share * 100) + "% of its maximum health. Its evolved Brawler and Technician hit for " + (typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.blossom ? ELEMENT_ATTACKS.blossom.mult : 0.45) + " × their attack (SUNDEW's sting " + (typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.blossom ? ELEMENT_ATTACKS.blossom.sting : 0.63) + " ×; 1 WILL); before it evolves a follower makes a plain hit (a Mage shoots). Its Ultimates are its forms' own.",
                 (() => { const fs = typeof EVOLUTIONS !== "undefined" ? Object.values(EVOLUTIONS).filter(d => d.element === el.id && !d.legacy && !d.aside) : [];   // (its forms in the game: the THORNWHIP since build 2026-11-08j)
                   return fs.length ? "Its forms: " + fs.map(d => "a " + el.label.toUpperCase() + " " + roleLabel(d.role) + " evolves at level " + (typeof EVOLVE_LEVEL !== "undefined" ? EVOLVE_LEVEL : 10) + " into the " + d.name + (d.shot ? " (" + d.shot + (d.move ? "; " + d.move : "") + ")" : "")).join("; ") + ". The others are not in the game yet." : "Its forms are not in the game yet."; })()],
                [["AGAINST ALL", "×" + mult(el.id, "fire")], ["MEND", Math.round(M.share * 100) + "% · " + M.radius + " tiles", el.color], ["FOUND", "never: converted", UI_GOLD]]);
            return;
        }
        add("el_" + el.id, "elements", el.label.toUpperCase(), el.color, "Beats " + _ipElName(strong[el.id]).toLowerCase() + ", weak to " + _ipElName(weak[el.id]).toLowerCase(),
            ["A " + el.label.toUpperCase() + " follower hits " + _ipElName(strong[el.id]) + " for ×" + mult(el.id, strong[el.id]) + " and " + _ipElName(weak[el.id]) + " for ×" + mult(el.id, weak[el.id]) + (el.id === "ice" ? ", and does nothing to CORE" : "") + ".",
             "Its move, " + (a.physical || "—") + " (1 WILL), is the everyday hit of its evolved Brawlers and Technicians; before it evolves a follower makes a plain hit (a Mage shoots). No element has an ultimate: each evolved form has its own. Its hits can " + (a.proc || "proc") + " the target. (Elements have no special attack: a follower's attacks are its primary, an alternate, a card's special attack and its ultimate.)"],
            [["BEATS", _ipElName(strong[el.id]), ELEMENTS.find(x => x.id === strong[el.id]).color], ["WEAK TO", _ipElName(weak[el.id]), ELEMENTS.find(x => x.id === weak[el.id]).color],
             ["EVOLVED HIT", a.physical || "—"], ["PROC", (proc !== undefined ? Math.round(proc * 100) + "% " : "") + (a.proc || "")]]);
    });

    // ── RULES ──
    add("crystal", "rules", "THE CRYSTAL", "#2bff9b", "Home, and the end if it falls",
        ["The Crystal stands in the Crystal Chamber: it is where you start, where recruits come out and where a fallen follower or clone comes back. It mends slowly on its own.",
         "The creatures hunt it when an alarm is up. If it is destroyed the game is over: the card says so, with the shards you had, and NEW GAME starts the facility again (SETTINGS on the dock does the same)."],
        [["HEALTH", crystalHp + " HP", "#7dffb5"], ["LOST", "game over", UI_RED]]);
    add("relays", "rules", "THE BLACKOUT & THE JUNCTION", "#ffe733", "One repair powers the facility",
        ["The facility starts in a blackout: every room dark, your monitor lamp and the emergency lights the only light. Its power runs through " + relays + " relay nodes, small boxes on the walls, and every one is dead because the MAIN POWER JUNCTION in the server room is broken: its module is missing.",
         "A spare POWER MODULE sits on the catwalks over the arena, out of your reach. SIDE QUEST, waiting under the catwalks, can fly: talk to him and he brings it down. Install it at the junction (stay at it while it goes in) and every relay comes on at once: the rooms have power, their doors throw light, the sentries and the charging station work. The NETWORK panel at the top right counts the relays online and the rooms powered."],
        [["RELAY NODES", relays], ["THE REPAIR", "the junction, once"], ["THE MODULE", "the catwalks: Side Quest flies up"]]);
    add("gun", "rules", "THE LOCK & THE GUN", "#ffb070", "Everyone locks on; only the Gunslinger shoots",
        ["Near a creature you lock on by yourself: the nearest one within " + target.range + " tiles that you can see is locked, corners close on it, and a round DIAL with its picture appears: its health as a ring, its level and an INFO button. Tap another creature to lock that one instead. Your squad's ATTACK order goes by the lock.",
         "THE ONLY WEAPON IS THE GUNSLINGER'S MACHINE GUN, taken from the Armory's weapon locker once the tutorial is over and the class is chosen. With it in hand the dial is the trigger: CLICK it for a shot, HOLD it to keep firing; a tap on the locked creature is a shot too, and the ammunition chip stands the gun down. Rounds come from AMMO PACKS lying about the facility and from scrap at the Armory's terminal, where the gun is upgraded as well. No other class carries a weapon: its squad fights."],
        [["LOCKS", "within " + target.range + " tiles, in sight"], ["THE GUN", "the Gunslinger's machine gun"], ["THE GUN HOLDS", ammoMax + " rounds"], ["YOU", hits + " hits, then back to the Crystal", "#ff8a7a"]]);
    add("pack", "rules", "THE PACK & THE CLASSES", "#31e8ff", "Press I; a class after the tutorial",
        ["Press I (or PACK on the dock) for your pack: everything you carry, in tabs, with an INSPECT page and USE for each item. Supply cases glow in the dark; walk over one to take what is in it. Any class may carry another class's gear, but only the right class may use it.",
         "When the tutorial is finished you choose a class, and its cases arrive in the facility. Each class has a station in the rooms it works in, and earns a perk there."],
        (typeof CLASSES !== "undefined" && typeof CLASS_ORDER !== "undefined" ? CLASS_ORDER.map(k => [CLASSES[k].name, CLASSES[k].tagline, CLASSES[k].colour]) : []));
    add("kills", "rules", "WHAT A KILL PAYS", UI_GOLD, "Shards, DNA and scrap",
        ["A creature you kill pays its worth in shards on the spot (◆ n floats over it): the shards are what recruits and clones cost. It drops DNA splices of its kind and class for the Clone Bay, and in the arena a case of scrap metal where it fell. A nymph is worth nothing.",
         "Your followers and clones take the kill's XP too (the killer the most, the units near it the rest), which is how they level and evolve."],
        [["SHARDS", "its worth, on the spot", UI_GOLD], ["DNA", "a splice or more, by class", "#0f8"], ["SCRAP", "a case that lies " + sec(spawn.scrap.life)]]);
    add("surge", "rules", "YOUR ULTIMATE", UI_GOLD, "The bar under your health",
        ["The bar under your health is your own ultimate, and it is siphoned from the followers near you: anything within " + (typeof SIPHON_RANGE !== "undefined" ? SIPHON_RANGE : 6) + " tiles sends a wisp of static across every couple of seconds, so the more of them are with you the faster it fills. With none in reach it reads NO SQUAD IN RANGE. The ⌁ switch at its end turns the siphon off.",
         "Tap the bar when it is full for an ARMY SURGE: every follower and clone healed, its will refilled, its own ultimate charged, and more damage for a while."],
        [["SIPHON", "followers within " + (typeof SIPHON_RANGE !== "undefined" ? SIPHON_RANGE : 6) + " tiles"], ["SURGE", "×" + (typeof ARMY_SURGE_POWER !== "undefined" ? ARMY_SURGE_POWER : 1.6) + " damage for " + sec(typeof ARMY_SURGE_FRAMES !== "undefined" ? ARMY_SURGE_FRAMES : 600), UI_GOLD]]);

    return E;
}

function infoEntry(id) { return infoEntries().find(e => e.id === id) || null; }

// What a pressed thing is: the entry that describes its kind.
function infoEntryForSubject(sub) {
    sub = sub || {};
    if (sub.follower) return sub.follower.isClone ? "clones" : "squad";
    if (sub.enemy) return "species";
    return null;
}

// ─────────────────────────────────────────────────────────
//  PAGES → ITEMS
// ─────────────────────────────────────────────────────────
// An item is { k: 'head' | 'text' | 'pair' | 'nav' | 'gap' | 'line', ... }; its height is _IP_H[k].
const _IP_H = { head: 36, text: 21, pair: 26, nav: 56, gap: 12, line: 10 };
let _infoCat = "allies";
let _infoPageNo = 0;

function _ipWrapItems(text, chars, col) { return uiWrap(text, chars).map(l => ({ k: "text", t: l, c: col })); }

function _ipEntryItems(e, chars) {
    const out = [{ k: "head", t: e.name, c: e.col }, { k: "text", t: e.sub.toUpperCase(), c: "#7f93bd" }, { k: "gap" }];
    e.text.forEach(p => { _ipWrapItems(p, chars, "#c8d4f0").forEach(i => out.push(i)); out.push({ k: "gap" }); });
    if (e.rows.length) { out.push({ k: "line" }); e.rows.forEach(r => out.push({ k: "pair", a: r[0], b: String(r[1]), c: r[2] })); }
    return out;
}

function _ipIndexItems(chars) {
    const cat = INFO_CATS.find(c => c.id === _infoCat) || INFO_CATS[0];
    const out = _ipWrapItems(cat.blurb, chars, "#8aa0c8");
    out.push({ k: "gap" });
    infoEntries().filter(e => e.cat === cat.id).forEach(e => out.push({ k: "nav", t: e.name, sub: e.sub, c: e.col, page: "e:" + e.id }));
    return out;
}

// The readout of whatever was pressed: live numbers, then a way into its entry.
function _ipReadout(chars) {
    const S = infoPanelSubject || {}, tile = infoPanelTarget;
    const out = [], P = (a, b, c) => out.push({ k: "pair", a, b: String(b), c });
    let title = "NOTHING HERE", col = UI_TEAL;
    const f = S.follower || (!S.enemy && tile ? [...followers, ...actors.filter(a => a.isClone)].filter(a => !a.dead && Math.hypot(a.x - tile.x, a.y - tile.y) < 3)[0] : null);
    if (f) {
        const el = ELEMENTS.find(e => e.id === f.element);
        title = (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : (f.speciesName ? (typeof speciesLabel === "function" ? speciesLabel(f.speciesName) : String(f.speciesName || "").toUpperCase()) : "UNIT")); col = el ? el.color : UI_TEAL;
        const lv = f.level, xpNext = Number.isFinite(lv) && lv < LEVEL_CAP ? Math.max(0, Math.ceil(xpForLevel(lv + 1) - (f.xp || 0))) : 0;
        if (Number.isFinite(lv)) P("LEVEL", lv + (lv < LEVEL_CAP ? "  ·  " + xpNext + " XP TO NEXT" : "  ·  MAX"), UI_GOLD);
        { const xpp = typeof xpProgress === "function" ? xpProgress(f) : null; if (xpp && xpp.evo) P("EVOLVES", xpEvoText(xpp).replace(/^EVOLVES /, ""), "#9ca8ff"); else if (f.evolved) P("EVOLVED", "YES", "#9ca8ff"); }   // (js/levels.js xpProgress)
        P("ELEMENT", (el ? el.label : f.element || "?").toUpperCase(), col);
        P("PERSONALITY", (f.personality || "—").toUpperCase());
        if (f.post) P("HOLDS", (typeof partyRoomName === "function" ? partyRoomName(f.post) : String(f.post)).toUpperCase(), "#8fe3ff");
        P("HP", Math.ceil(f.health) + " / " + f.maxHealth, "#7dffb5");
        P("SPEED", ((f.moveSpeed || 0) * 1000).toFixed(1) + "‰");
        if (f.stats) { P("ATK / DEF", (f.stats.attack || 0).toFixed(0) + " / " + (f.stats.defense || 0).toFixed(0), "#ff8a7a"); P("SP.ATK / ACC", (f.stats.specialAttack || 0).toFixed(0) + " / " + (f.stats.accuracy || 0).toFixed(0), "#d8a0ff"); P("WILL", (f.stats.will || 0).toFixed(0)); }
        else P("ATK / DEF", (f.power || 0).toFixed(0) + " / " + (f.def || 0).toFixed(0), "#ff8a7a");
        out.push({ k: "line" });
        const ct = f.combatTrait && COMBAT_TRAITS[f.combatTrait] ? COMBAT_TRAITS[f.combatTrait].name : "—", nt = f.naturalTrait && NATURAL_TRAITS[f.naturalTrait] ? NATURAL_TRAITS[f.naturalTrait].name : "—", pk = f.perk && PERKS[f.perk] ? PERKS[f.perk].name : "—";
        P("COMBAT", ct, "#ff8a7a"); P("NATURAL", nt, "#9cff9c"); P("PERK", pk, "#9ca8ff");
    } else if (S.enemy && !S.enemy.dead) {
        const e = S.enemy, el = ELEMENTS.find(x => x.id === e.element);
        title = (typeof unitTypeLabel === "function" ? unitTypeLabel(e) : "ENEMY") || "ENEMY"; col = el ? el.color : UI_RED;
        if (Number.isFinite(e.level)) P("LEVEL", e.level, UI_GOLD);
        if (el) P("ELEMENT", el.label.toUpperCase(), el.color);
        P("HP", Math.ceil(e.health) + " / " + e.maxHealth, "#ff8a7a");
        P("POWER", (e.power || 0).toFixed(0));
        P("SPEED", ((e.moveSpeed || 0) * 1000).toFixed(1) + "‰");
    } else out.push({ k: "text", t: "Nothing you can read about is here. Long-press a follower, a clone or a creature, or open the INDEX.", c: "#8aa0c8" });
    const eid = infoEntryForSubject({ follower: f, enemy: S.enemy });
    out.push({ k: "gap" });
    if (eid) { const e = infoEntry(eid); if (e) out.push({ k: "nav", t: "ABOUT: " + e.name, sub: e.sub, c: e.col, page: "e:" + eid }); }
    const elId = f ? f.element : S.enemy ? S.enemy.element : null, el2 = elId && ELEMENTS.find(e => e.id === elId && !e.none);
    if (el2) out.push({ k: "nav", t: el2.label.toUpperCase(), sub: "WHAT IT BEATS, WHAT BEATS IT", c: el2.color, page: "e:el_" + elId });
    return { title, col, items: out };
}

// Which page we are on: { title, col, items, back (label|null), tabs (bool) }.
function _ipPage(chars) {
    const p = infoPanelPage;
    if (p === "codex") return { title: "INDEX", col: UI_TEAL, items: _ipIndexItems(chars), back: infoPanelTarget || infoPanelSubject ? "‹ BACK" : null, tabs: true };
    if (typeof p === "string" && p.slice(0, 2) === "e:") {
        const e = infoEntry(p.slice(2));
        if (e) return { title: INFO_CATS.find(c => c.id === e.cat).label, col: e.col, items: _ipEntryItems(e, chars), back: "‹ INDEX" };
    }
    const r = _ipReadout(chars);
    return { title: r.title, col: r.col, items: r.items, back: "INDEX ›" };
}

// ─────────────────────────────────────────────────────────
//  LAYOUT (shared by the drawing and the taps)
// ─────────────────────────────────────────────────────────
function _ipLayout() {
    const W = canvas.width, H = canvas.height;
    const pw = Math.min(W - 16, 520), px = Math.round((W - pw) / 2);
    const top = typeof uiTopSafe === "function" ? uiTopSafe() : 8, bottom = typeof uiBottomSafe === "function" ? uiBottomSafe() : H - 8;
    const ph = Math.max(280, Math.min(bottom - top, 680)), py = Math.max(4, Math.min(top, H - ph - 4));
    const gut = 26, ix = px + gut, iw = pw - gut * 2;
    const chars = Math.max(20, Math.floor(iw / 8.4));
    const pg = _ipPage(chars);
    const L = { px, py, pw, ph, ix, iw, chars, title: pg.title, col: pg.col, tabs: [], buttons: [], placed: [], page: 0, pages: 1 };
    let y0 = py + 60;
    if (pg.tabs) {
        // four tabs are a 2 × 2 grid (more would go three to a row)
        const cols = INFO_CATS.length <= 4 ? 2 : 3, rows = Math.ceil(INFO_CATS.length / cols), tw = Math.floor((iw - (cols - 1) * 6) / cols), th = 40;
        INFO_CATS.forEach((c, i) => L.tabs.push({ id: c.id, label: c.label, col: c.col, x: ix + (i % cols) * (tw + 6), y: y0 + Math.floor(i / cols) * (th + 6), w: tw, h: th, on: c.id === _infoCat }));
        y0 += rows * (th + 6) + 4;
    }
    const footY = py + ph - 62, y1 = footY - 8;
    // split the items into pages that fit
    const pages = [[]]; let used = 0;
    for (const it of pg.items) {
        const h = _IP_H[it.k];
        if (used + h > y1 - y0 && pages[pages.length - 1].length) { pages.push([]); used = 0; }
        pages[pages.length - 1].push(it); used += h;
    }
    L.pages = pages.length; L.page = Math.max(0, Math.min(_infoPageNo, pages.length - 1));
    let y = y0;
    for (const it of pages[L.page]) { L.placed.push({ it, y, h: _IP_H[it.k] }); y += _IP_H[it.k]; }
    // buttons
    const names = []; if (pg.back) names.push({ id: "back", label: pg.back, col: UI_TEAL }); if (L.pages > 1) names.push({ id: "page", label: (L.page + 1) + " / " + L.pages + "  ▼", col: UI_ICE }); names.push({ id: "close", label: "CLOSE", col: UI_RED });
    const bw = Math.floor((iw - (names.length - 1) * 8) / names.length);
    names.forEach((b, i) => { b.x = ix + i * (bw + 8); b.y = footY; b.w = bw; b.h = 46; L.buttons.push(b); });
    return L;
}

function _ipGo(page) {
    infoPanelPage = page; _infoPageNo = 0;
    if (typeof page === "string" && page.slice(0, 2) === "e:") { const e = infoEntry(page.slice(2)); if (e) _infoCat = e.cat; }
}

function drawInfoPanel() {
    if (!infoPanelOpen) return;
    const L = _ipLayout();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    uiBackdrop(0.55);
    uiPanel(L.px, L.py, L.pw, L.ph, L.col);
    uiTextFit(L.title, L.px + L.pw / 2, L.py + 32, 28, L.col, "center", L.pw - 70);
    ctx.fillStyle = L.col; ctx.globalAlpha = 0.35; ctx.fillRect(L.ix, L.py + 54, L.iw, 2); ctx.globalAlpha = 1;
    for (const t of L.tabs) uiButton(t, t.label, t.col, t.on, 15);
    for (const p of L.placed) {
        const it = p.it, cy = p.y + p.h / 2;
        if (it.k === "head") uiTextFit(it.t, L.ix, cy, 21, it.c || UI_TEAL, "left", L.iw);
        else if (it.k === "text") uiCaptionFit(it.t, L.ix, cy, it.c || "#c8d4f0", "left", 14, L.iw);
        else if (it.k === "pair") {
            uiCaption(it.a, L.ix, cy, "#7f93bd", "left", 13);
            uiCaptionFit(it.b, L.ix + L.iw, cy, it.c || "#fff", "right", 14, L.iw - it.a.length * 8 - 12);
        } else if (it.k === "nav") {
            const r = { x: L.ix, y: p.y + 3, w: L.iw, h: p.h - 6 };
            uiSlab(r.x, r.y, r.w, r.h, it.c || UI_TEAL, false, null, it.dim);
            uiTextFit(it.t, r.x + 18, r.y + r.h * 0.36, 19, "#fff", "left", r.w - 60);
            if (it.sub) uiCaptionFit(String(it.sub).toUpperCase(), r.x + 18, r.y + r.h * 0.74, "#8aa0c8", "left", 12, r.w - 60);
            uiText("›", r.x + r.w - 22, r.y + r.h / 2, 24, it.c || UI_TEAL, "center");
        } else if (it.k === "line") { ctx.fillStyle = "#2a3556"; ctx.fillRect(L.ix, cy, L.iw, 1); }
    }
    for (const b of L.buttons) uiButton(b, b.label, b.col, false, 17);
    ctx.restore();
}

function _handleInfoPanelTap(tx, ty) {
    if (!infoPanelOpen) return false;
    const L = _ipLayout();
    const inR = r => tx >= r.x && tx <= r.x + r.w && ty >= r.y && ty <= r.y + r.h;
    if (tx < L.px || tx > L.px + L.pw || ty < L.py || ty > L.py + L.ph) { closeInfoPanel(); return true; }
    for (const b of L.buttons) if (inR(b)) {
        if (b.id === "close") closeInfoPanel();
        else if (b.id === "page") _infoPageNo = (L.page + 1) % L.pages;
        else if (infoPanelPage === "codex") _ipGo(null);
        else if (!infoPanelPage) _ipGo("codex");
        else _ipGo("codex");
        return true;
    }
    for (const t of L.tabs) if (inR(t)) { _infoCat = t.id; _infoPageNo = 0; return true; }
    for (const p of L.placed) if (p.it.k === "nav" && inR({ x: L.ix, y: p.y, w: L.iw, h: p.h })) { _ipGo(p.it.page); return true; }
    return true;
}
