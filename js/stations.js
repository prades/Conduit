// ─────────────────────────────────────────────────────────
//  CLASS STATIONS — furniture the player can use (docs/TUTORIAL.md, phase 4)
// ─────────────────────────────────────────────────────────
// A station is a prop in the facility (F.stations in js/facilitymap.js names the prop) with a KIND, a row of STATION_KINDS below. The kind says who may use it, what it costs and what it does. Every class has one in the
// rooms it works in, and each one earns the class a PERK (CLASS_PERKS in js/classes.js) that the rest of the game reads through classStat():
//   the Armory's weapon locker       Gunslinger     the MACHINE GUN: the only weapon there is (js/weapons.js); until the locker a Gunslinger has none
//   the Security Room's console      Gunslinger     CCTV sweeps: every enemy in the facility is marked for a while (and again after a cooldown)
//   the console in Teleport Room 1   Technomancer   a tuned monitor lamp: it reaches further, and an overcharge lasts longer
//   a test chamber in the lab        Mutator        a sequenced sample: a mutagen sample raises a follower two levels, not one
//   the hallway's charging station   anyone         once its relay is online: refills a gun in hand (and gives a Technomancer a cell); with neither to give it refuses
//   the main power junction           anyone         the tutorial's one repair (the server room): the power module goes in, and every relay comes on (the electrical network, at the end of this file)
// A station can be used by walking up and pressing E, by tapping the plate that appears, or by tapping the station (the player walks to it first). Another class's station shows its ring dimmed and refuses, saying who it is for.
//   STATION_KINDS[kind] = { name, verb, classes, perk, once, cost, cooldown, use }

const STATION_KINDS = {
    weapon_locker: { name: "WEAPON LOCKER", verb: "TAKE THE MACHINE GUN", classes: ["gunslinger"], perk: "machinegun", once: true,
        use: () => { invAdd("ammo_pack", 4); return { ok: true, msg: "MACHINE GUN \u2014 IN YOUR TENTACLES", equip: "machinegun" }; } },
    // the armory terminal (js/weapons.js): scrap into ammunition, and the machine gun's upgrades. It needs the Armory's relay online.
    armory_terminal: { name: "ARMORY TERMINAL", verb: "OPEN THE WEAPON BENCH", classes: null, panel: true, needsRelay: "relay_armory" },
    cctv: { name: "SECURITY CONSOLE", verb: "RUN A CCTV SWEEP", classes: ["gunslinger"], perk: "cctv", cooldown: 3600,
        use: () => { _fp.cctvUntil = frame + 1500; return { ok: true, msg: "CCTV SWEEP — ENEMIES MARKED FOR 25 SECONDS" }; } },
    tune_bench: { name: "TUNING CONSOLE", verb: "TUNE YOUR MONITOR LAMP", classes: ["technomancer"], perk: "tuned", once: true,
        use: () => ({ ok: true, msg: "LAMP TUNED — 25% FURTHER, OVERCHARGES LAST 50% LONGER" }) },
    sequencer: { name: "SEQUENCER", verb: "SEQUENCE A MUTAGEN SAMPLE", classes: ["mutator"], perk: "sequenced", once: true, cost: [["mutagen_sample", 1]],
        use: () => ({ ok: true, msg: "SAMPLES SEQUENCED \u2014 A SAMPLE NOW RAISES A FOLLOWER ONE LEVEL MORE" }) },
    // the mech bay (the warehouse, the show room until build 2026-11-07qq): the Technomancer builds the spider mech here from four legs and a core. A BUILD takes seven seconds at the pad (a progress bar; walk away and it stops, nothing is spent), and the mech is theirs for good.
    mech_bay: { name: "MECH BAY", verb: "BUILD THE SPIDER MECH", classes: ["technomancer"], perk: "mech", once: true, cost: [["mech_leg", 4], ["mech_core", 1]], build: 420,
        use: () => ({ ok: true, msg: "THE SPIDER MECH IS BUILT" }) },
    // the Mutator's LABORATORY (the Experiment Lab's fume hood: js/serum.js): COLLECT the serum it has made, or with none waiting CRAFT one for DNA. Its words and whether it can are the serum's (verbFn, canFn).
    serum_hood: { name: "SERUM HOOD", verb: "COLLECT OR CRAFT SERUM", classes: ["mutator"],
        verbFn: () => typeof serumHoodVerb === "function" ? serumHoodVerb() : "SERUM", canFn: () => typeof serumHoodCan === "function" ? serumHoodCan() : { ok: false, why: "NO LAB" },
        use: () => typeof serumHoodUse === "function" ? serumHoodUse() : { ok: false, why: "NO LAB" } },
    // THE SEWER PURIFICATION QUEST (js/quests.js; docs/SEWER-QUEST.md), for any class: the ANALYSIS BENCH takes the four samples and then sells the module; the BOSS GATE's seal breaks for the module; the PURIFIER MOUNT
    // is a BUILD (the mech bay's kind: the progress bar, walk away and it stops, nothing spent) that takes the module when it is done, and its start wakes the boss (onStart)
    analysis_bench: { name: "ANALYSIS BENCH", classes: null, verbFn: () => typeof questBenchVerb === "function" ? questBenchVerb() : "ANALYSE", canFn: () => typeof questBenchCan === "function" ? questBenchCan() : { ok: false, why: "NO QUEST" },
        use: () => typeof questBenchUse === "function" ? questBenchUse() : { ok: false, why: "NO QUEST" } },
    // ONCE THE MODULE IS IN, the mount is the CONVERSION machine (js/conversion.js; the owner, 2026-11-08): no build, no cost; its use opens the conversion panel, with a toxic follower in the squad or holding the
    // Sewers (convertCan says what is missing). Before, the install as it was.
    purifier_mount: { classes: null, get name() { return _stConvert() ? "PURIFICATION MODULE" : "PURIFIER MOUNT"; }, get build() { return _stConvert() ? 0 : 600; }, get cost() { return _stConvert() ? [] : [["purification_module", 1]]; },
        buildMsg: "MOUNTING THE MODULE… STAY AT THE CONSOLE", verbFn: () => _stConvert() ? convertVerb() : typeof questMountVerb === "function" ? questMountVerb() : "INSTALL",   // (build: the archive's 10 s install)
        canFn: () => _stConvert() ? convertCan() : typeof questMountCan === "function" ? questMountCan() : { ok: false, why: "NO QUEST" }, onStart: () => { if (typeof questMountStart === "function") questMountStart(); },
        blockFn: () => typeof questMountBlocked === "function" ? questMountBlocked() : null,   // (the install's three, then the queen at the console: the build's progress holds, js/quests.js, js/bosses.js bossInstallBlocked)
        use: () => _stConvert() ? convertOpen() : typeof questMountUse === "function" ? questMountUse() : { ok: false, why: "NO QUEST" } },
    // SIDE QUEST, the void walker on the Sewers' maintenance platform, met first by the Crystal (js/sidequest.js): a talk, a choice, then his shop; a station made at runtime when he appears (sqPlace), not a prop of the map
    sidequest: { name: "SIDE QUEST", classes: null, verbFn: () => typeof sqVerb === "function" ? sqVerb() : "TALK", canFn: () => typeof sqCan === "function" ? sqCan() : { ok: false, why: "NOBODY HERE" },
        use: () => typeof sqUse === "function" ? sqUse() : { ok: false, why: "NOBODY HERE" } },
    // SIDE QUEST IN THE TUTORIAL (js/sidequest.js, build 2026-11-07qq): under the catwalks in the arena, a talk of two lines, and then he flies up for the power module; a station made at runtime, as his Sewers' one
    sidequest_tut: { name: "SIDE QUEST", classes: null, verbFn: () => typeof sqTutVerb === "function" ? sqTutVerb() : "TALK", canFn: () => typeof sqTutCan === "function" ? sqTutCan() : { ok: false, why: "NOBODY HERE" },
        use: () => typeof sqTutUse === "function" ? sqTutUse() : { ok: false, why: "NOBODY HERE" } },
    // THE MAIN POWER JUNCTION (the server room; build 2026-11-07qq, the owner: "there's no relay stations that need to be repaired. It's just one spot on the map that needs to be repaired, and you need to obtain a
    // module to repair it"): a BUILD (stand at it, the progress bar; walk away and it stops, nothing spent) that takes the POWER MODULE when it is done (Side Quest brings it down from the catwalks: js/sidequest.js);
    // then every relay in the facility comes on (facilityJunctionRepair). Anyone can, before any class.
    junction: { name: "MAIN POWER JUNCTION", classes: null, build: 600, cost: [["power_module", 1]], buildMsg: "INSTALLING THE POWER MODULE… STAY AT THE JUNCTION", verbFn: () => "INSTALL THE POWER MODULE",
        doneFn: () => junctionRepaired(), doneWhy: "POWER RESTORED", needWhy: "IT NEEDS A POWER MODULE: ONE IS UP ON THE CATWALKS OVER THE ARENA",
        use: () => facilityJunctionRepair() },
    // A BROKEN TURRET (js/antraids.js): a station made on it when a raid wrecks it; the repair is a BUILD (stand by it, the progress bar; walk away and it stops), FREE (the owner, 2026-11-01: "Free, takes time", ten seconds)
    sentry_repair: { name: "TURRET", classes: null, cost: [], buildMsg: "REPAIRING THE TURRET… STAY BY IT", get build() { return Math.round((typeof SENTRY !== "undefined" ? SENTRY.repair : 600) * (typeof playerRepairShare === "function" ? playerRepairShare() : 1)); },   // (FORGEMASTER halves it: js/playercards.js)
        verbFn: () => "REPAIR THE TURRET", canFn: s => typeof sentryRepairCan === "function" ? sentryRepairCan(s) : { ok: false, why: "NOTHING TO REPAIR" },
        use: s => typeof sentryRepairDone === "function" ? sentryRepairDone(s) : { ok: false, why: "NOTHING TO REPAIR" } },
    // THE CLONE BAY (build 2026-11-12i; the owner, 2026-11-12: "the clones, that's actually going to be found in the experiment lab. You have to go to the experiment lab to activate the clones and buy clones
    // and stuff. So that gets removed from the permanent HUD"): the Experiment Lab's second glass test chamber opens the Clone Bay (js/clone.js), which the dock's CLONES opened before. Who may grow a clone, and
    // its upgrades, are the bay's to say (cloneAllowed): anyone may open it.
    clone_bay: { name: "CLONE BAY", verb: "OPEN THE CLONE BAY", classes: null,
        use: () => { if (typeof crystalMenuOpen !== "undefined") crystalMenuOpen = false; if (typeof cloneMenuOpen !== "undefined") cloneMenuOpen = true; return { ok: true, msg: "", quiet: true }; } },
    // THE UNDERGROUND'S WATER CONTROLS (docs/SEWER-DUNGEON.md, "As built: The Underground"; js/facilityplay.js, THE TWO WATER LEVELS): a culvert's switch shuts its door (the water LOW, its bed
    // walked) or opens it (HIGH again), the pool room's drain lets the pool out; each change costs one of the Technomancer's spider mech's 3 charges a visit. Anyone may walk up: it says why not.
    water_control: { name: "WATER CONTROL", classes: null, verbFn: s => typeof undergroundControlVerb === "function" ? undergroundControlVerb(s) : "WATER CONTROL",
        canFn: s => typeof undergroundControlCan === "function" ? undergroundControlCan(s) : { ok: false, why: "NOTHING HERE" }, use: s => typeof undergroundControlUse === "function" ? undergroundControlUse(s) : { ok: false, why: "NOTHING HERE" } },
    // THE CARD SHOP'S COUNTER (docs/CARD-SHOP.md, stage 2; ?hexfloor only: the station is the hexagon floor's, js/facilitygrow.js hexFloorApply): the kiosk with the Stocker behind it; walk up and press E, or tap it, and
    // THE CARD SHOP's sheet opens (js/cardsui.js cardShopOpen: PACKS, SINGLES, SELL). Anyone, any time; nothing is spent at the counter itself.
    card_shop: { name: "THE CARD SHOP", verb: "SHOP AT THE COUNTER", classes: null,
        use: () => typeof cardShopOpen === "function" && cardShopOpen() ? { ok: true, msg: "", quiet: true } : { ok: false, why: "THE SHOP IS SHUT" } },
    charger: { name: "CHARGING STATION", classes: null, cooldown: 5400, powered: true,
        use: () => {   // (the rounds go into a gun in hand: with none, js/weapons.js, there is nothing to fill; a Technomancer still gets its cell)
            const gun = typeof weaponInHand !== "function" || weaponInHand(), was = playerAmmo; let cell = 0; if (playerClassKey === "technomancer") cell = invAdd("power_cell", 1);
            if (!gun && !cell) return { ok: false, why: "NOTHING OF YOURS TO CHARGE" };
            if (gun) playerAmmo = PLAYER_AMMO_MAX; _fp.chargerReady = frame + 5400;
            return { ok: true, msg: "CHARGED \u2014 " + [gun ? (PLAYER_AMMO_MAX - was) + " ROUNDS" : "", cell ? "+1 POWER CELL" : ""].filter(Boolean).join(", ") }; } },
};
const STATION_RANGE = 1.8;

function facilityStationsStart(F) {
    if (!_fp || !_fp.items) return;
    _fp.items = _fp.items.filter(i => i.fp !== "station"); _fp.stations = []; _fp.stationGoal = null; _fp.stationNear = null; _fp.cctvUntil = 0; _fp.cctvReadyAt = 0;
    for (const st of (F.stations || [])) {
        const pr = F.solids.find(p => p.id === st.prop), k = STATION_KINDS[st.kind]; if (!pr || !k) continue;
        const s = { id: st.id, kind: st.kind, room: st.room, prop: st.prop, bb: pr.bb.slice(), x: (pr.bb[0] + pr.bb[2]) / 2, y: (pr.bb[1] + pr.bb[3]) / 2 };
        _fp.stations.push(s);
        _fp.items.push({ type: "fp", fp: "station", id: st.id, kind: st.kind, room: st.room, bb: s.bb, x: s.x, y: s.y, depth: s.bb[2] + s.bb[3] - 0.45, base: facilityRoomHeight(st.room, F) * FP_ELEV_PX, seed: _fpHash(Math.round(s.x * 3), Math.round(s.y * 7)) });
    }
    facilityRelaysStart(F);
}
function stationDist(s) { const dx = Math.max(s.bb[0] - player.visualX, 0, player.visualX - s.bb[2]), dy = Math.max(s.bb[1] - player.visualY, 0, player.visualY - s.bb[3]); return Math.hypot(dx, dy); }
function stationNearest() { let best = null, bd = STATION_RANGE; for (const s of (_fp && _fp.stations) || []) { if (STATION_KINDS[s.kind].classes && !playerClassKey) continue; const d = stationDist(s); if (d < bd) { bd = d; best = s; } } return best; }

// can the player use it now? { ok, why }
function stationCan(s) {
    const k = STATION_KINDS[s.kind], now = typeof frame !== "undefined" ? frame : 0;
    if (k.classes && !playerClassKey) return { ok: false, why: "CLASSES COME AFTER THE TUTORIAL" };
    if (typeof k.doneFn === "function" && k.doneFn(s)) return { ok: false, why: k.doneWhy || "DONE", done: true };   // (the junction once repaired)
    if (k.needsRelay && !relayOnline(k.needsRelay)) return { ok: false, why: "NO POWER \u2014 REPAIR THE MAIN JUNCTION (THE SERVER ROOM)" };
    if (k.powered && !facilityFeedOn(s.prop)) return { ok: false, why: "NO POWER \u2014 REPAIR THE MAIN JUNCTION (THE SERVER ROOM)" };
    if (k.powered && _fp.chargerReady > now) return { ok: false, why: "CHARGING \u2014 " + Math.ceil((_fp.chargerReady - now) / 60) + " S" };
    if (!classAllows(k.classes)) return { ok: false, why: "ONLY A " + k.classes.map(className).join(" / ") + " CAN USE THIS" };
    if (k.once && classHas(k.perk)) return { ok: false, why: "ALREADY DONE", done: true };
    if (k.build && _fp.channel && _fp.channel.station === s.id) return { ok: false, why: "BUILDING \u2014 " + Math.min(99, Math.floor((frame - _fp.channel.t0) / _fp.channel.frames * 100)) + "%" };
    if (k.cooldown && _fp.cctvReadyAt > now && s.kind === "cctv") return { ok: false, why: "CAMERAS RESETTING — " + Math.ceil((_fp.cctvReadyAt - now) / 60) + " S" };
    for (const [id, n] of (k.cost || [])) if (!invHas(id, n)) return { ok: false, why: k.needWhy || "NEEDS " + n + " " + itemDef(id).name };
    if (typeof k.canFn === "function") { const r = k.canFn(s); if (!r || !r.ok) return r || { ok: false, why: "NOT NOW" }; }   // (a station whose readiness is its own: the serum hood)
    return { ok: true };
}
// the purifier mount is the conversion machine once the module is in (js/conversion.js)
function _stConvert() { return typeof convertReady === "function" && convertReady(); }
function stationUse(s) {
    s = s || stationNearest(); if (!s) return { ok: false, why: "NOTHING TO USE HERE" };
    const k = STATION_KINDS[s.kind], can = stationCan(s); if (!can.ok) { invSay(can.why, false); return can; }
    if (stationDist(s) > STATION_RANGE + 0.6) { invSay("TOO FAR AWAY", false); return { ok: false, why: "TOO FAR AWAY" }; }
    if (k.build) return buildStart(s);
    if (k.panel) { if (typeof armoryOpenNow === "function") armoryOpenNow(); return { ok: true, msg: "", panel: true }; }
    for (const [id, n] of (k.cost || [])) invRemove(id, n);
    const r = k.use(s), first = !classHas(k.perk), got = classGrant(k.perk);
    if (r && r.ok === false) { invSay(r.why, false); return r; }   // (a use that turned out not to work says why)
    if (k.cooldown) _fp.cctvReadyAt = frame + k.cooldown;
    if (r.equip && typeof weaponEquip === "function") weaponEquip(r.equip);   // (a weapon taken is a weapon in hand)
    if (!r.quiet) invSay(r.msg + (got ? "   ▲ RANK " + classRank() : ""), true);   // (quiet: a use that says its own piece, Side Quest's talk)
    return Object.assign({ perk: got ? k.perk : null, first }, r);
}

// each frame: who is in range, and a station we were walking to
function facilityStationTick() {
    if (!_fp || !_fp.stations) return;
    _fp.stationNear = stationNearest();
    const g = _fp.stationGoal && _fp.stations.find(s => s.id === _fp.stationGoal);
    if (g) { if (stationDist(g) <= STATION_RANGE) { _fp.stationGoal = null; stationUse(g); } else if (!player.fpPath || !player.fpPath.length) _fp.stationGoal = null; }
}
// a tap: on the plate, or on a station (use it if close, walk to it if not). Returns true when it was ours.
function facilityStationTap(ex, ey) {
    if (typeof bvUnzoom === "function") [ex, ey] = bvUnzoom(ex, ey);   // (the battle view's zoom: js/battleview.js)
    if (!_fp || !_fp.stations || !_fp.stations.length) return false;
    const r = _stPlate();
    if (_fp.stationNear && r && ex >= r.x && ex <= r.x + r.w && ey >= r.y && ey <= r.y + r.h) { stationUse(_fp.stationNear); return true; }
    for (const s of _fp.stations) {
        if (STATION_KINDS[s.kind].classes && !playerClassKey) continue;   // (a class's station is not there for you until you have a class)
        const p = _stScreen(s); if (Math.hypot(ex - p.x, ey - p.y) > 46) continue;
        if (stationDist(s) <= STATION_RANGE) stationUse(s);
        else { const g = _stApproach(s); if (g && typeof facilityWalkTo === "function") { facilityWalkTo(g[0], g[1]); _fp.stationGoal = s.id; } }
        return true;
    }
    return false;
}
function _stScreen(s) { return { x: isoSX(s.x, s.y) + canvas.width / 2, y: isoSY(s.x, s.y) + canvas.height / 2 - (typeof facilityLiftRel === "function" ? facilityLiftRel(s.x, s.y) : 0) - 18 }; }
// where to walk to use it: the walkable tile round the prop nearest the player (js/facilityplay.js knows the walls)
function _stApproach(s) { return typeof facilityApproachTile === "function" ? facilityApproachTile(s.bb, STATION_RANGE - 0.3) : null; }

// the ring on the floor round a station: its class's colour and pulsing for the class that can use it, a dim grey for everyone else
function _fpDrawStation(it) {
    if (STATION_KINDS[it.kind].classes && !playerClassKey) return;   // (no ring: the tutorial has no classes)
    const k = STATION_KINDS[it.kind], jx = typeof k.doneFn === "function" && k.doneFn(it), mine = playerClassKey && classAllows(k.classes), done = (k.once && (typeof classOwns === "function" ? classOwns(k.perk) : classHas(k.perk))) || jx, live = (mine || !k.classes) && !done, col = done ? (jx ? "#43e0a8" : "#5a6a8a") : !k.classes ? (it.kind === "junction" ? "#ffb347" : "#31e8ff") : mine ? classColour(k.classes[0]) : "#4a5675", f = _fpFrame(), pul = 0.6 + 0.4 * Math.sin(f * 0.07 + it.seed), b = it.bb, e = 0.12;
    const pts = [_fpP(b[0] - e, b[1] - e, 0), _fpP(b[2] + e, b[1] - e, 0), _fpP(b[2] + e, b[3] + e, 0), _fpP(b[0] - e, b[3] + e, 0)];
    ctx.save(); ctx.lineJoin = "round"; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.globalAlpha = (live ? 0.35 : 0.2) * (live ? pul : 1); ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = live ? 0.55 + 0.4 * pul : 0.5; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    if (live) { const c = _fpP(it.x, it.y, 74 + Math.sin(f * 0.08 + it.seed) * 3); ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = FP_PAL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c[0], c[1] + 8); ctx.lineTo(c[0] - 7, c[1] - 3); ctx.lineTo(c[0] + 7, c[1] - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); _fpGlow(c[0], c[1], 22, col, 0.3); }
}

// the plate that appears beside a station in range
function _stPlate() { const W = canvas.width, H = canvas.height; return { x: Math.round(W / 2 - 190), y: Math.round(H / 2 + 74), w: 380, h: 56 }; }
function facilityDrawStationPrompt() {
    const s = _fp && _fp.stationNear; if (!s || (typeof invPanelOpen !== "undefined" && invPanelOpen) || (typeof classPickerOpen !== "undefined" && classPickerOpen) || typeof uiButton !== "function") return;
    const k = STATION_KINDS[s.kind], can = stationCan(s), r = _stPlate(), mine = playerClassKey && classAllows(k.classes), col = !k.classes ? (s.kind === "junction" ? "#ffb347" : "#31e8ff") : mine ? classColour(k.classes[0]) : "#6d7fa6";
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const nm = k.name, verb = typeof k.verbFn === "function" ? k.verbFn(s) : k.verb;
    uiButton(r, can.ok ? verb : can.done ? nm + " \u2014 DONE" : nm, col, false, can.ok ? 16 : 15, can.ok ? nm + "   \u00b7   TAP OR PRESS E" : can.why, !can.ok);
    ctx.restore();
}
// CCTV: every hostile in the facility, marked while a sweep runs: a pulsing diamond on it, an arrow at the screen's edge when it is out of view
function facilityDrawCctv() {
    if (!_fp || !_fp.cctvUntil || _fp.cctvUntil < frame || typeof actors === "undefined") return;
    const W = canvas.width, H = canvas.height, f = frame, fade = Math.min(1, (_fp.cctvUntil - frame) / 90), pul = 0.6 + 0.4 * Math.sin(f * 0.2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const a of actors) {
        if (!a || a.dead || a.team !== "red") continue;
        if (typeof view3dHides === "function" && view3dHides(a.x, a.y, 0.6)) continue;   // (THE LOW CAMERA: not where a wall hides it, js/view3d.js)
        const p = _stScreen({ x: a.x, y: a.y }), inside = p.x > 14 && p.x < W - 14 && p.y > 14 && p.y < H - 14;
        ctx.globalAlpha = fade * (0.55 + 0.45 * pul); ctx.fillStyle = "#ff4a3a"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
        if (inside) { const y = p.y - 52; ctx.beginPath(); ctx.moveTo(p.x, y - 9); ctx.lineTo(p.x + 8, y); ctx.lineTo(p.x, y + 9); ctx.lineTo(p.x - 8, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        else { const cx = W / 2, cy = H / 2, ang = Math.atan2(p.y - cy, p.x - cx), r = Math.min(W, H) / 2 - 40, ax = cx + Math.cos(ang) * r * (W / H > 1 ? 1.4 : 1), ay = cy + Math.sin(ang) * r; const x = Math.max(24, Math.min(W - 24, ax)), y = Math.max(24, Math.min(H - 24, ay)); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-8, -8); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.rotate(-ang); ctx.translate(-x, -y); }
    }
    ctx.restore();
}
try { if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", e => { if (e && !e.repeat && (e.key === "e" || e.key === "E") && typeof facilityPlay !== "undefined" && facilityPlay && _fp && _fp.stationNear && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName || ""))) stationUse(_fp.stationNear); }); } catch (e) { /* no page (the test sandbox) */ }

// ─────────────────────────────────────────────────────────
//  THE ELECTRICAL NETWORK (docs/TUTORIAL.md, phase 5)
// ─────────────────────────────────────────────────────────
// F.relays (js/facilitymap.js) are the network's NODES, small boxes on the walls (decor of kind relay_node: js/facilitydecor.js draws them), every one dead at the start. Since build 2026-11-07qq (the owner: "there's
// no relay stations that need to be repaired. It's just one spot on the map that needs to be repaired"; "Make them smaller wall nodes") no relay is repaired: the MAIN POWER JUNCTION in the server room is (a station,
// STATION_KINDS.junction: the power module goes in), and when it is every relay comes on at once (facilityJunctionRepair). When a relay is online: the rooms it `powers` have power (the blackout lifts there: lights,
// door pools), what it `feeds` (a sentry, the charging station) works, its node's lamp shows green, and what waited for it (the server room's fuel cells) arrives. (Before, each relay was a box the player spliced
// with a relay kit and two power cells, or a Technomancer with one: the relay kit is gone.)
function _relayDef(id) { return _fp.F.relays.find(r => r.id === id) || null; }
function facilityRelaysStart(F) {
    _fp.relays = {}; _fp.channel = null; _fp.surge = null; _fp.chargerReady = 0;
    for (const r of (F.relays || [])) _fp.relays[r.id] = { id: r.id, online: false };
    for (const it of _fp.items) if (it.fp === "prop" && it.kind === "sentry") { it.cd = 0; it.aim = 0; }
    if (typeof sentriesStart === "function") sentriesStart();   // (every turret whole: js/antraids.js)
}
function relayOnline(id) { return !!(_fp && _fp.relays && _fp.relays[id] && _fp.relays[id].online); }
// where a relay's node is (tiles): its wall decor's middle, a little into its room (SMOG ENGINEER's and CRYO TECH's reach is measured from it: js/playercards.js)
function facilityRelayAt(id) {
    const d = _relayDef(id), n = d && (_fp.F.decor || []).find(x => x.id === d.node); if (!n || !n.a || !n.b) return null;
    const x = (n.a[0] + n.b[0]) / 2, y = (n.a[1] + n.b[1]) / 2, c = typeof _fpNearestCell === "function" ? _fpNearestCell(x, y) : null; return c ? { x: c[0], y: c[1] } : { x, y };
}
// is a prop that a relay feeds (a sentry, the charging station) working? it is when its relay is online, or once the blackout is over
function facilityFeedOn(propId) {
    if (typeof facilityBlackout === "function" && !facilityBlackout()) return true;
    for (const r of (_fp.F.relays || [])) if (r.feeds.includes(propId)) return relayOnline(r.id);
    return false;
}
// a relay comes on: its rooms have power and what waited for it arrives (quiet: a saved game putting things back, no light and no message)
function relaySetOnline(id, quiet) {
    const R = _fp.relays && _fp.relays[id], d = _relayDef(id); if (!R || !d || R.online) return false;
    R.online = true; for (const room of d.powers) facilityPower(room, true);
    if (typeof facilityNeedsEnter === "function") facilityNeedsEnter(id, quiet);   // (the server room's fuel cells)
    return true;
}
// THE MAIN POWER JUNCTION: is it repaired? (every relay online: the two are one fact, so a save's relays say it too)
function junctionRepaired() { const R = _fp && _fp.relays; if (!R) return false; const ids = Object.keys(R); return ids.length > 0 && ids.every(id => R[id].online); }
// it is repaired (the station's build is done, or an old save is brought up to date): every relay comes on, a ring of light spreads from it, and the screen says so
function facilityJunctionRepair(quiet) {
    let n = 0; for (const id of Object.keys(_fp.relays || {})) if (relaySetOnline(id, quiet)) n++;
    if (!quiet) {
        const st = (_fp.stations || []).find(s => s.kind === "junction"); if (st) _fp.surge = { x: st.x, y: st.y, t0: frame, rooms: [] };
        if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 140, text: "◈ POWER RESTORED — EVERY RELAY IS ONLINE", color: "#9dffb6", life: 260, vy: -0.05, size: 16 });
    }
    return { ok: true, msg: "THE JUNCTION IS REPAIRED — THE FACILITY HAS POWER", relays: n };
}
// each frame: a build runs (and stops if the player leaves), the sentries fire
function facilityRelayTick() {
    if (!_fp || !_fp.relays) return;
    const c = _fp.channel;
    if (c) {
        const near = Math.hypot(Math.max(c.bb[0] - player.visualX, 0, player.visualX - c.bb[2]), Math.max(c.bb[1] - player.visualY, 0, player.visualY - c.bb[3]));
        // A HIT DOES NOT CANCEL A BUILD (the archive, 2026-10-31: "A predator hitting the player does not automatically interrupt or cancel purifier installation"): a bite's step back is not taken while a channel runs (js/helpers.js
        // hurtPlayer), so only walking away ends one
        if (near > STATION_RANGE + 0.6) { _fp.channel = null; invSay("BUILD INTERRUPTED", false); }
        else {
            // a build a boss contests (the purifier mount: js/bosses.js bossInstallBlocked through the kind's blockFn) HOLDS while it is blocked: its start is pushed on a frame for every blocked frame, so the progress
            // made before stays and goes on when the block lifts; the plate says why every two seconds
            const k = c.kind ? STATION_KINDS[c.kind] : null, why = k && typeof k.blockFn === "function" ? k.blockFn() : null;
            if (why) { c.t0++; c.held = (c.held || 0) + 1; if (frame - (c.saidAt || -1e9) >= 120) { c.saidAt = frame; invSay(why, false); } }
            else if (frame - c.t0 >= c.frames) buildComplete(c);
        }
    }
    facilitySentryTick();
}
// a TURRET (an automatic sentry) runs on the CRYSTAL'S POWER alone (the owner, 2026-11-01: "Crystal only"; it ran off its relay): whole, and the Crystal above its reserve, it fires at the nearest enemy in
// range, each shot paid from the Crystal (js/crystalpower.js, js/antraids.js sentryOn); wrecked by a raid it does nothing until it is repaired.
// It aims only at what its shot can hit (js/helpers.js isHostileTarget, the shot's own test in js/game.js): never at a neutral recruit (as a RECRUIT WAITING AT ITS POST was, js/followerspots.js, until the posts were removed 2026-11-24), whom the shot passes through. (The
// hallway turret is 7 tiles from the Experiment Lab's post, through the wall: it fired at that recruit every 50 frames for as long as it waited, and since every shot is paid that drained the Crystal and kept
// its idle refill from ever starting; found measuring build 2026-11-01h.)
const SENTRY_RANGE = 9, SENTRY_CD = 50, SENTRY_DAMAGE = 8;
function facilitySentryTick() {
    for (const it of _fp.items) {
        if (it.fp !== "prop" || it.kind !== "sentry") continue;
        it.on = typeof sentryOn === "function" ? sentryOn(it) : facilityFeedOn(it.id); if (it.flash > 0) it.flash--; if (!it.on) continue;
        if (it.cd > 0) { it.cd -= typeof cardBattleClock === "function" ? cardBattleClock() : 1; continue; }   // (in a card battle the clock runs at half: js/cardbattle.js)
        let best = null, bd = SENTRY_RANGE; for (const a of actors) { if (!a || a.dead || a.team !== "red" || a.isRival || (typeof isHostileTarget === "function" && !isHostileTarget(a)) || (typeof cardBattleHolds === "function" && cardBattleHolds(a))) continue; /* (CARD BATTLES' turns: a creature in your battle is the battle's, not the sentry's: js/cardbattle.js) */ const d = Math.hypot(a.x - it.x, a.y - it.y); if (d < bd && (typeof facilityShotClear !== "function" || facilityShotClear(it.x, it.y, a.x, a.y))) { bd = d; best = a; } }   // (only with a clear shot: a wall or cover would stop it, and every shot is paid from the Crystal: Milestone Two)
        if (!best) continue;
        if (typeof crystalDraw === "function" && !crystalDraw("shot")) continue;   // (the shot is paid from the Crystal)
        it.aim = Math.atan2(best.y - it.y, best.x - it.x); it.cd = SENTRY_CD; it.flash = 6;
        if (typeof spawnFollowerProjectile === "function") { const src = { x: it.x, y: it.y, element: "electric" }; spawnFollowerProjectile(src, best, "#7ff2ff", SENTRY_DAMAGE, 5, typeof playerSentryHit === "function" ? playerSentryHit(src) : null, DMG_HIT_GUN); }   // (a turret's shot: Projectile, js/damage.js; FORGEMASTER's rounds burn: js/playercards.js)
    }
}
// over the scene: the progress bar of a build, the ring of light from the junction (or a station's build) just done
function facilityDrawRelays() {
    if (!_fp || !_fp.relays) return;
    const c = _fp.channel, W = canvas.width, H = canvas.height;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (c) { const p = _stScreen({ x: c.x, y: c.y }), k = Math.min(1, (frame - c.t0) / c.frames), w = 90, x = p.x - w / 2, y = p.y - 66; ctx.fillStyle = "rgba(5,7,15,0.85)"; ctx.fillRect(x - 3, y - 3, w + 6, 14); ctx.fillStyle = c.kind === "junction" ? "#ffb347" : "#ffe733"; ctx.fillRect(x, y, w * k, 8); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(x - 3, y - 3, w + 6, 14); }
    const g = _fp.surge;
    if (g) {
        const t = (frame - g.t0) / 90;
        if (t > 1) _fp.surge = null;
        else {
            const p = _stScreen({ x: g.x, y: g.y }), R = 40 + 520 * t, a = 1 - t;
            ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(p.x, p.y + 18); ctx.scale(1, TILE_H / TILE_W);
            ctx.strokeStyle = "rgba(157,255,182," + (0.55 * a).toFixed(3) + ")"; ctx.lineWidth = 10 * a + 2; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.stroke();
            ctx.strokeStyle = "rgba(49,232,255," + (0.35 * a).toFixed(3) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, 6.2832); ctx.stroke(); ctx.restore();
            ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(190,255,210," + (0.2 * a * a).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H);   // a flash of the lights coming on
        }
    }
    ctx.restore();
}

// THE BUILD (the mech bay; the purifier mount): the cost is checked when it starts and paid when it is done; a build with a `blockFn` holds while it says why (facilityRelayTick)
function buildStart(s) {
    const can = stationCan(s); if (!can.ok) { invSay(can.why, false); return can; }
    const k = STATION_KINDS[s.kind]; if (_fp.channel) return { ok: false, why: "BUSY" };
    _fp.channel = { station: s.id, kind: s.kind, t0: frame, frames: k.build, cost: k.cost, x: s.x, y: s.y, bb: s.bb };
    invSay(k.buildMsg || "BUILDING THE SPIDER MECH\u2026 STAY AT THE PAD", true);
    if (typeof k.onStart === "function") k.onStart(s);   // (the purifier mount: the install begins, and the boss is woken: js/quests.js)
    return { ok: true, msg: "BUILD STARTED", channel: true };
}
function buildComplete(c) {
    _fp.channel = null; const s = _fp.stations.find(q => q.id === c.station), k = STATION_KINDS[c.kind];
    for (const [id, n] of c.cost) if (!invHas(id, n)) { invSay("YOU NO LONGER HAVE THE PARTS", false); return false; }
    for (const [id, n] of c.cost) invRemove(id, n);
    const r = k.use(s), got = classGrant(k.perk); _fp.surge = { x: c.x, y: c.y, t0: frame, rooms: [] };
    invSay(r.msg + (got ? "   \u25b2 RANK " + classRank() : ""), true);
    return true;
}
