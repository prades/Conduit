// ─────────────────────────────────────────────────────────
//  THE TEST CHAMBER'S MODE (?testchamber): docs/TEST-CHAMBER.md
// ─────────────────────────────────────────────────────────
// The owner, 2026-11-23: "Can we create a test chamber where I can create any type of squad and create any type of enemy and level, and a room that has 3D and card battles, and maybe all
// sorts of energy cards unlocked".
// The room is map data (js/facilitymap.js TEST_CHAMBER_MAP), put in the map by js/facilitygrow.js only when the address carries ?testchamber. This file is the mode round it and its panel.
// Each piece elsewhere is a small hook guarded by testChamberOn(), beside the Flux test room's (js/fluxlab.js), whose pattern this follows:
//   NOTHING KEPT   no saved game is read or written, and nothing at all is written to storage (js/facilitysave.js facilitySaveLoad; js/facilityplay.js _fpNoStorage and _fp.saveReady): a
//                  player's own save is left exactly as it was. NEW GAME (the chip) starts the chamber again: the address keeps ?testchamber.
//   NO TUTORIAL    the power is on and the tutorial is over before it starts: no blackout, none of the Crystal's lines, no class picker, no cards screen.
//   THE START      the player in the chamber with a squad (at first a new game's kind of three, at the tutorial's follower level), every element's energy cards, every tactic card and every
//                  equip card in stock (the owner, 2026-12-26: "Just put all the cards in there"), no enemy.
//                  The rest of the facility is a new game's; a stairwell in the Crystal Chamber's floor and the chamber's doorway join the two.
//   3D, CARDS      what the address gets (js/config.js enginePlan): over the web the plain game is the 3D view with card battles, so ?testchamber alone is that; from a file on disk,
//                  ?testchamber&engine=3d&battles=cards. The 3D view builds the room (view3d/gamemap.js VIEW3D_ROOMS).
//   THE PANEL      TEST CHAMBER (a chip at the top of the screen) opens it: THE SQUAD (three places: an element, a role, evolved or not, a level, the energy cards in its slots), YOUR CLASS,
//                  ENEMIES (a robot's side: up to TEST_CHAMBER.foesMax places, each any follower form and a level, sent out by the Circuit robots' own form-maker, js/circuit.js circuitRival;
//                  and CLEAR), ENERGY CARDS (the stock filled again). (Its enemies were the creatures, a species, a class, an element, a level and how many, till they went on 2026-12-11; the owner, the
//                  same day: "The test chamber's enemy picker offers robots' creatures".)
// NOTHING HERE IS A RULE OF THE GAME, AND NO NUMBER IS NEW. A follower is made by the game's own maker (js/helpers.js spawnFollowerAtCrystal), levelled by its own levelling (js/levels.js),
// evolved into the form the game gives its element and role (js/evolution.js evolutionFor), its energy cards put in its slots as the game holds them (js/energy.js). What the chamber's own
// numbers are (its size, how many cards in stock, how many enemies at a press) is the agent's, for the owner to change (TEST_CHAMBER).

const TEST_CHAMBER = {
    flag: /[?&]testchamber\b/,
    room: "test_chamber",
    tag: "Test Chamber",               // the room's name on the room tag (js/facilitynet.js)
    look: "crystal_chamber",           // the room's style: the Crystal Chamber's (js/facilitystyleall.js FP_ROOM_STYLE)
    start: [8, 9],                     // the player's tile, from the room's top-left floor tile (js/facilitymap.js TEST_CHAMBER_MAP): the south half
    tactics: 3,                        // copies of every tactic card in your stock (as many as a starter deck holds of one; the agent's, provisional)
    stock: 9,                          // energy cards of every element in your stock (three followers of three slots)
    roles: ["brawler", "sniper", "camper"],
    // THE SQUAD ASKED FOR: three places, each { element (a real one, "none", or "" for nobody), role, evolved, level (null: the tutorial's follower level), cards (an evolved one's energy
    // cards of its own element in its slots, 0 to 3) }. At first a new game's kind of three. The panel changes it; nothing keeps it past the page.
    squad: [{ element: "electric", role: "brawler", evolved: false, level: null, cards: 3 }, { element: "core", role: "sniper", evolved: false, level: null, cards: 3 }, { element: "fire", role: "camper", evolved: false, level: null, cards: 3 }],
    // THE ENEMIES ASKED FOR (the owner, 2026-12-11: a robot's creatures, "any follower form and level"): up to foesMax places, each { form (an evolved form's id, "" for nobody), level (null: the tutorial's
    // follower level) }, sent out together as a robot sends its forms (three, as a Carrier's capsules: the agent's, provisional); they stand at `foes`, the north half, in sight and out of reach
    foesMax: 3, foes: [8, 3],
    enemies: [{ form: "quillstone", level: null }, { form: "", level: null }, { form: "", level: null }],
};

let _tcSearch = null, _tcFlag = false;
// the address is read once (a page's address does not change without a reload); testChamberRefresh reads it again (the tests change it). Never with the Flux test room: one test room at a time.
function testChamberRefresh() {
    const s = typeof window !== "undefined" && window.location ? window.location.search || "" : "";
    _tcSearch = s; _tcFlag = TEST_CHAMBER.flag.test(s) && !/[?&]fluxlab\b/.test(s); return _tcFlag;
}
function testChamberOn() { return _tcSearch === null ? testChamberRefresh() : _tcFlag; }

// the room's look and name, with the flag only (without it nothing of the facility's tables changes)
function testChamberLook() {
    if (!testChamberOn()) return false;
    if (typeof FP_STYLE_ROOMS !== "undefined") FP_STYLE_ROOMS.add(TEST_CHAMBER.room);
    if (typeof FP_ROOM_STYLE !== "undefined" && !FP_ROOM_STYLE[TEST_CHAMBER.room] && FP_ROOM_STYLE[TEST_CHAMBER.look]) FP_ROOM_STYLE[TEST_CHAMBER.room] = FP_ROOM_STYLE[TEST_CHAMBER.look];
    if (typeof FP_ROOM_TAG !== "undefined") FP_ROOM_TAG[TEST_CHAMBER.room] = TEST_CHAMBER.tag;
    return true;
}
try { testChamberLook(); } catch (e) {}

// a tile of the room, from its top-left floor tile (the room's first corner is its top-left: js/facilitymap.js TEST_CHAMBER_MAP)
function testChamberTile(F, p) {
    const R = F && F.byId && F.byId.get(TEST_CHAMBER.room); if (!R || !R.poly || !R.poly.length) return null;
    return [R.poly[0][0] + 0.5 + p[0], R.poly[0][1] + 0.5 + p[1]];
}
function _tcF() { return typeof _fp !== "undefined" && _fp && _fp.F ? _fp.F : null; }
function _tcElementOk(el) { return typeof energyElementOk === "function" ? energyElementOk(el) : typeof el === "string" && !!el && el !== "none"; }
// AN ELEMENT NOT FOUND YET (WATER: js/config.js `unfound`; docs/WATER-LINE.md stage 2): no player can have it, but the squad maker makes its forms here, so they can be seen and tried in a fight. Only
// EVOLVED (it has no egg yet), its energy slots filled with its own element's cards (js/energy.js energySlots lets a test chamber follower hold them; there are none in your stock).
// Only an element that has a form: one on the list with none yet (GROUND at its stage 1, docs/GROUND-LINE.md §5) is not offered.
function _tcUnfound(el) { return typeof ELEMENTS !== "undefined" && ELEMENTS.some(e => e.id === el && e.unfound && !e.none) && typeof EVOLUTIONS !== "undefined" && Object.keys(EVOLUTIONS).some(k => EVOLUTIONS[k].element === el && !EVOLUTIONS[k].legacy && !EVOLUTIONS[k].aside); }
function _tcSquadElementOk(el) { return _tcElementOk(el) || _tcUnfound(el); }
function _tcLevel(v, dflt) { const cap = typeof LEVEL_CAP !== "undefined" ? LEVEL_CAP : 100, n = Math.round(Number(v)); return Number.isFinite(n) && v !== null && v !== "" ? Math.max(1, Math.min(cap, n)) : dflt; }
// the level asked for when none is: the tutorial's follower level
function testChamberFollowerLevel() { return typeof TUT !== "undefined" && Number.isFinite(TUT.followerLevel) ? TUT.followerLevel : typeof LEVEL_START !== "undefined" ? LEVEL_START : 5; }
// the form the game gives an element and a role (js/evolution.js evolutionFor), or null
function testChamberForm(element, role) { return _tcSquadElementOk(element) && typeof evolutionFor === "function" ? evolutionFor({ isFollower: true, element, role }) : null; }

// ONE OF THE SQUAD, as asked, by the game's own maker, levelling, evolving and energy slots. Null for nobody (an empty place, or no maker).
function testChamberMember(spec, at) {
    if (!spec || spec.element === "" || spec.element === null || spec.element === undefined || typeof spawnFollowerAtCrystal !== "function") return null;
    const role = TEST_CHAMBER.roles.indexOf(spec.role) >= 0 ? spec.role : TEST_CHAMBER.roles[0], el = _tcSquadElementOk(spec.element) ? spec.element : null, unf = !!el && _tcUnfound(el);
    if (unf && !testChamberForm(el, role)) return null;   // (an element not found yet: only as one of its forms)
    const n = followers.length; spawnFollowerAtCrystal(el || (typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : "none"), role);
    const f = followers.length > n ? followers[followers.length - 1] : null; if (!f) return null;
    f.role = role; f.level = _tcLevel(spec.level, testChamberFollowerLevel()); if (typeof xpForLevel === "function") f.xp = xpForLevel(f.level);
    if (typeof energyStart === "function") energyStart(f, el);   // (unevolved: its one card, which is its element; none, and it has no element)
    if (unf) { f.element = el; f.testChamber = true; }   // (energyStart takes no card of an element not found yet: its element set here, its form below)
    const d = (spec.evolved || unf) && el ? testChamberForm(el, role) : null;
    if (d) {
        f.evolved = d.id; f._moltAt = -1e9; delete f._evoOnLevelUp;   // (out of the egg already: no molt to wait through)
        const k = Math.max(0, Math.min(typeof ENERGY !== "undefined" ? ENERGY.evolvedSlots : 3, Number.isFinite(spec.cards) ? Math.round(spec.cards) : 3));
        if (typeof energyEvolved === "function") { energyEvolved(f); f.energy = f.energy.map((x, i) => i < k ? el : null); }   // (its own element's cards in its first k slots: 1 its second attack, 2 its extra, 3 its Ultimate, js/energy.js)
    }
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(f, true); f.health = f.maxHealth;
    if (at) { f.x = at[0]; f.y = at[1]; } f.returningToCrystal = false; f._fpPath = null; f._fpGoalAt = null; f._fpStuck = 0;
    f._abMember = true; f._abReadyAt = 0;   // its chip ready at once: no squad-join wait in a test room (js/techabilities.js techAbilityTick)
    const S = typeof _fp !== "undefined" && _fp && _fp.tut ? _fp.tut.script : null; if (S && S.levelled && S.levelled.add) S.levelled.add(f);   // (the tutorial's director lifts no level here: js/tutorial.js tutLevelFollowers)
    f.testChamber = true; return f;
}
// the squad a game in the chamber starts with (js/facilityplay.js facilityPlayStart, in place of a new game's three): what was last asked for
function testChamberSquad() { const out = []; for (const spec of TEST_CHAMBER.squad.slice(0, typeof PARTY !== "undefined" ? PARTY.max : 3)) { const f = testChamberMember(spec, null); if (f) out.push(f); } return out; }
function _tcPlaceSquad(s) { let i = 0; for (const f of followers) { if (!f || !f.testChamber || f.dead) continue; f.x = f.targetX = s[0] - 1 + (i % 3); f.y = f.targetY = s[1] + 1 + Math.floor(i / 3); i++; } }

// the start (js/facilityplay.js facilityPlayStart, after the tutorial has begun): the tutorial over, the player and the squad in the room, every element's
// cards in stock. False when not in the mode.
function testChamberStart(F) {
    if (!testChamberOn() || typeof _fp === "undefined" || !_fp || !F || !F.byId || !F.byId.has(TEST_CHAMBER.room)) return false;
    if (typeof facilityBlackoutSet === "function") facilityBlackoutSet(false);
    const S = _fp.tut && _fp.tut.script;
    if (S && typeof TUT_STEPS !== "undefined") { S.step = TUT_STEPS.length; S.doneAt = Math.max(1, typeof frame !== "undefined" ? frame : 1); }   // (over before it starts: no lines, no class picker, js/tutorial.js)
    const s = testChamberTile(F, TEST_CHAMBER.start);
    player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null;
    _tcPlaceSquad(s);
    _fp.zoneRoom = TEST_CHAMBER.room;
    _fp.testChamber = {};
    testChamberEnergy(); testChamberCards();
    return true;
}

// EVERY ELEMENT'S ENERGY CARDS IN YOUR STOCK (TEST_CHAMBER.stock of each, filled back up to it): put in a follower's slots on the roster as any card is. The number of elements filled.
function testChamberEnergy() {
    if (!testChamberOn() || typeof energyAdd !== "function" || typeof ELEMENTS === "undefined") return 0;
    if (typeof deckEnsure === "function") { try { deckEnsure(); } catch (e) {} }   // (THE STARTER DECK, 2026-12-19: the chamber's game is given SPARK (RUSH till 2026-12-20) and its 6 FLUX energy first, js/decks.js, so the fill below still leaves TEST_CHAMBER.stock of each)
    let n = 0; for (const e of ELEMENTS) { if (!_tcElementOk(e.id)) continue; const short = TEST_CHAMBER.stock - energyCount(e.id); if (short > 0) energyAdd(e.id, short); n++; }
    if (typeof partyBarRender === "function") { try { partyBarRender(true); } catch (e) {} }
    return n;
}

// EVERY CARD IN THE GAME (the owner, 2026-12-26: "Just put all the cards in there"): TEST_CHAMBER.tactics copies of every tactic card (class, element, TEAM, RESONANCE and the banned ones too), and every
// equip card, the wards among them. For the visit alone: nothing here is written to storage (the page writes none in the chamber, js/facilityplay.js _fpNoStorage; js/cards.js equipWriteOwned refuses).
// { tactics: how many tactic cards, equips: how many equip cards }.
function testChamberCards() {
    if (!testChamberOn()) return { tactics: 0, equips: 0 }; let t = 0, e = 0;
    if (typeof tacticIds === "function" && typeof tacticAdd === "function") for (const id of tacticIds()) { const short = TEST_CHAMBER.tactics - tacticOwned(id); if (short > 0) tacticAdd(id, short); if (tacticOwned(id)) t++; }
    if (typeof equipCards === "function" && typeof equipOwnedSet === "function") for (const id of Object.keys(equipCards())) { equipOwnedSet().add(id); if (!equipUsable(id)) equipFound.push(id); e++; }   // (where a card has to be in the hand or found this run to be worn, js/cards.js equipUsable: found)
    return { tactics: t, equips: e };
}

// THE SQUAD REPLACED, in a chamber that is running: a battle under way is ended first, the followers there are taken out of the game (not felled: nothing falls, nothing waits at the Crystal),
// and the ones asked for are made beside you. `list`: up to three places (TEST_CHAMBER.squad's shape). The followers made.
function testChamberSquadSet(list) {
    if (!testChamberOn() || typeof followers === "undefined" || typeof actors === "undefined") return [];
    if (typeof cardBattleActive === "function" && cardBattleActive() && typeof cardBattleEnd === "function") { try { cardBattleEnd(); } catch (e) {} }
    if (typeof cardBattleReset === "function") { try { cardBattleReset(); } catch (e) {} }
    const max = typeof PARTY !== "undefined" ? PARTY.max : 3; TEST_CHAMBER.squad = (list || []).slice(0, max).map(s => ({ element: s && s.element !== undefined && s.element !== null ? s.element : "", role: s && s.role, evolved: !!(s && s.evolved), level: s ? s.level : null, cards: s && Number.isFinite(s.cards) ? s.cards : 3 }));
    const old = followers.filter(f => f && f.isFollower === true);
    for (let i = followers.length - 1; i >= 0; i--) if (old.indexOf(followers[i]) >= 0) followers.splice(i, 1);
    actors = actors.filter(a => old.indexOf(a) < 0);
    for (const a of actors) if (a && old.indexOf(a.currentTarget) >= 0) a.currentTarget = null;
    for (const f of old) { f.dead = true; f.health = 0; f.deathProcessed = true; }   // (whoever still holds one of them sees it gone)
    const out = testChamberSquad(); _tcPlaceSquad([player.x, player.y]);
    if (typeof rebuildFollowerTable === "function") { try { rebuildFollowerTable(); } catch (e) {} }
    if (typeof partyBarRender === "function") { try { partyBarRender(true); } catch (e) {} }
    return out;
}

// ── THE ENEMIES: A ROBOT'S FORMS (the owner, 2026-12-11) ──
// the forms the picker offers: every follower form the game has that the Circuit's form-maker makes (js/circuit.js circuitRival: not a legacy form, one with a class), by element then name
function testChamberForms() {
    if (typeof EVOLUTIONS === "undefined") return [];
    const order = typeof ELEMENTS !== "undefined" ? ELEMENTS.map(e => e.id) : [];
    return Object.values(EVOLUTIONS).filter(d => d && !d.legacy && d.role && d.element).sort((a, b) => (order.indexOf(a.element) - order.indexOf(b.element)) || String(a.name).localeCompare(String(b.name))).map(d => d.id);
}
// the chamber's enemies alive now
function testChamberEnemies() { return typeof actors === "undefined" ? [] : actors.filter(a => a && a.testChamberFoe && !a.dead); }
// free tiles of the room, nearest the enemies' spot first: on its floor, with nobody on them or beside them
function _tcSpots(F, n) {
    const at = testChamberTile(F, TEST_CHAMBER.foes), out = []; if (!at || typeof _fp === "undefined" || !_fp.cellsP || typeof facilityRoomAt !== "function") return out;
    const cells = []; for (const kv of _fp.cellsP) { const c = kv[1], r = facilityRoomAt(c[0], c[1], F); if (r && r.id === TEST_CHAMBER.room) cells.push(c); }
    cells.sort((p, q) => Math.hypot(p[0] - at[0], p[1] - at[1]) - Math.hypot(q[0] - at[0], q[1] - at[1]));
    const busy = [[player.x, player.y, 3]].concat(actors.filter(a => a && !a.dead && a !== player && Number.isFinite(a.x)).map(a => [a.x, a.y, 1.2]));
    for (const c of cells) { if (out.length >= n) break; if (busy.every(b => Math.hypot(b[0] - c[0], b[1] - c[1]) >= b[2])) { out.push(c); busy.push([c[0], c[1], 1.2]); } }
    return out;
}
// EVERY ENEMY OF THE CHAMBER GONE (a battle under way ended first): taken out, not felled, so nothing is paid. How many went.
function testChamberClear() {
    if (!testChamberOn() || typeof actors === "undefined") return 0;
    if (typeof cardBattleActive === "function" && cardBattleActive() && typeof cardBattleEnd === "function") { try { cardBattleEnd(); } catch (e) {} }
    const gone = testChamberEnemies(); for (const a of gone) { a.dead = true; a.deathProcessed = true; a._xpGiven = true; a.progressCounted = true; }
    actors = actors.filter(a => gone.indexOf(a) < 0);
    for (const a of actors) if (a && gone.indexOf(a.currentTarget) >= 0) a.currentTarget = null;
    return gone.length;
}
// THE ENEMIES SENT OUT, in place of the chamber's last ones: `list`, up to foesMax places ({ form, level }), each made by the Circuit's own form-maker (js/circuit.js circuitRival: a follower of
// the red side, of that form at that level, its energy cards of its element in its slots), facing you, standing until a battle. A form of an element no player has yet (WATER) gets its cards here, as
// the squad's does. The enemies made.
function testChamberEnemySet(list) {
    const F = _tcF(); if (!testChamberOn() || !F || typeof circuitRival !== "function") return [];
    testChamberClear();
    TEST_CHAMBER.enemies = (list || []).slice(0, TEST_CHAMBER.foesMax).map(e => ({ form: e && typeof e.form === "string" ? e.form : "", level: e ? e.level : null }));
    const forms = testChamberForms(), want = TEST_CHAMBER.enemies.filter(e => forms.indexOf(e.form) >= 0), spots = _tcSpots(F, want.length), out = [];
    want.forEach((e, i) => {
        const at = spots[i]; if (!at) return;
        const f = circuitRival(e.form, _tcLevel(e.level, testChamberFollowerLevel()), at); if (!f) return;
        if (_tcUnfound(f.element)) { f.testChamber = true; f.energy = (f.energy || [null, null, null]).map(() => f.element); }   // (an element not found yet: its own cards, js/energy.js _energyTestOwn)
        const dx = player.x - f.x, dy = player.y - f.y, L = Math.hypot(dx, dy) || 1; f.dirX = dx / L; f.dirY = dy / L;
        f.testChamberFoe = true; out.push(f);
    });
    return out;
}

// YOUR CLASS, by the game's own choosing (js/classes.js classSet): its kit comes with it as in the game. Its own gear that the game hands out elsewhere (the Gunslinger's gun from the
// Armory's locker, a Mutator's serum from the hood) is still fetched there: up the chamber's stairs.
// The Crystal's words for the class's stage are not said here (they are the tutorial's, about fetching that gear): marked said, as a loaded game's are (js/tutorial.js _tutSay).
function testChamberClass(id) {
    if (!testChamberOn() || typeof classSet !== "function" || typeof CLASSES === "undefined" || !CLASSES[id]) return false;
    const S = typeof _fp !== "undefined" && _fp && _fp.tut ? _fp.tut.script : null;
    if (S && S.said && typeof TUT_CLASS_STAGES !== "undefined") for (const st of TUT_CLASS_STAGES[id] || []) { S.said["cstep:" + id + ":" + st.id] = true; S.said["c:" + id + ":" + st.id] = true; }
    classSet(id); return playerClassKey === id;
}

// ── THE PANEL ──────────────────────────────────────────────
// Plain controls for a finger (the page's own selects open the iPad's own pickers). It asks the functions above for everything; it holds no state of the game's.
let _tcEls = null;
const _TC_CSS = "#testChamberChip{display:none;position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:45;font:italic 900 13px var(--neo-font,monospace);letter-spacing:.06em;color:#bff6ea;background:rgba(7,13,31,.9);border:2px solid #19e6c1;padding:8px 16px;cursor:pointer}" +
    "body.facility-play #testChamberChip{display:block}body.cb-on #testChamberChip,body.panel-open #testChamberChip{display:none}" +   // (not over a battle's own banner: js/cardbattle.js marks the page cb-on)
   
    "#testChamberPanel{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:90;width:min(760px,94vw);max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:14px 16px 16px;background:rgba(7,13,31,.96);border:2px solid #19e6c1;color:#e8f4ff;font:700 13px var(--neo-font,monospace);letter-spacing:.04em;text-transform:uppercase}" +
    "#testChamberPanel.open{display:block}#testChamberPanel h2{margin:0 0 4px;font:italic 900 20px var(--neo-font,monospace);color:#19e6c1}#testChamberPanel h3{margin:14px 0 6px;font:italic 900 14px var(--neo-font,monospace);color:#ffe733;border-top:1px solid rgba(25,230,193,.35);padding-top:10px}" +
    "#testChamberPanel p{margin:2px 0 6px;font-weight:500;font-size:11px;color:#9fb6c9;text-transform:none;letter-spacing:0}" +
    "#testChamberPanel .tc-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}#testChamberPanel .tc-n{width:18px;color:#19e6c1}" +
    "#testChamberPanel select,#testChamberPanel input[type=number],#testChamberPanel button{font:700 13px var(--neo-font,monospace);text-transform:uppercase;min-height:40px;box-sizing:border-box;color:#e8f4ff;background:#0f1b33;border:1px solid #3c5a7a;border-radius:0;padding:4px 8px}" +
    "#testChamberPanel input[type=number]{width:64px;text-align:center}#testChamberPanel button{cursor:pointer;min-width:40px}#testChamberPanel button.go{background:#0c3b34;border:2px solid #19e6c1;color:#bff6ea;padding:4px 14px}#testChamberPanel button.warn{border-color:#c8553d;color:#ffb3a0}#testChamberPanel button.on{background:#19e6c1;color:#06131f}" +
    "#testChamberPanel label{display:inline-flex;align-items:center;gap:4px;min-height:40px;margin-right:8px}#testChamberPanel .tc-l{margin-left:6px;color:#9fb6c9}#testChamberPanel input[type=checkbox]{width:22px;height:22px}#testChamberPanel .tc-form{color:#ffe733;min-width:150px}#testChamberPanel .tc-say{color:#9dffb6;min-height:16px;font-size:12px}" +
    "#testChamberPanel .tc-x{position:absolute;right:10px;top:8px}";
function _tcOpt(v, label, sel) { return '<option value="' + v + '"' + (sel ? " selected" : "") + ">" + label + "</option>"; }
function _tcElements() { return typeof ELEMENTS === "undefined" ? [] : ELEMENTS.filter(e => _tcElementOk(e.id)); }
function _tcSquadElements() { return typeof ELEMENTS === "undefined" ? [] : ELEMENTS.filter(e => _tcSquadElementOk(e.id)); }   // (the squad's list: with an element not found yet, marked)
function _tcRoleLabel(r) { return typeof roleLabel === "function" ? roleLabel(r) : String(r).toUpperCase(); }
function _tcSquadRow(i, s) {
    const lv = s.level === null || s.level === undefined ? testChamberFollowerLevel() : s.level;
    return '<div class="tc-row" data-squad="' + i + '"><span class="tc-n">' + (i + 1) + "</span>" +
        '<select data-k="element">' + _tcOpt("", "NOBODY", s.element === "") + _tcOpt("none", "NEUTRAL", s.element === "none") + _tcSquadElements().map(e => _tcOpt(e.id, (e.label || e.id) + (_tcUnfound(e.id) ? " (TEST ONLY, EVOLVED)" : ""), s.element === e.id)).join("") + "</select>" +
        '<select data-k="role">' + TEST_CHAMBER.roles.map(r => _tcOpt(r, _tcRoleLabel(r), s.role === r)).join("") + "</select>" +
        '<label><input type="checkbox" data-k="evolved"' + (s.evolved ? " checked" : "") + "> EVOLVED</label>" +
        '<span class="tc-l">LV</span><button data-step="-1">−</button><input type="number" data-k="level" min="1" max="' + (typeof LEVEL_CAP !== "undefined" ? LEVEL_CAP : 100) + '" value="' + lv + '"><button data-step="1">+</button>' +
        '<span class="tc-l">CARDS</span><select data-k="cards">' + [0, 1, 2, 3].map(n => _tcOpt(n, n, (Number.isFinite(s.cards) ? s.cards : 3) === n)).join("") + "</select>" +
        '<span class="tc-form"></span></div>';
}
function _tcFormLabel(id) { const d = typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[id] : null; if (!d) return String(id).toUpperCase(); const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === d.element) : null; return d.name + " · " + ((e && e.label) || String(d.element).toUpperCase()) + " " + _tcRoleLabel(d.role === "hybrid" ? "brawler" : d.role); }
function _tcEnemyRow(i, e) {
    const lv = e.level === null || e.level === undefined ? testChamberFollowerLevel() : e.level;
    return '<div class="tc-row" data-enemy="' + i + '"><span class="tc-n">' + (i + 1) + "</span>" +
        '<select data-k="form">' + _tcOpt("", "NOBODY", !e.form) + testChamberForms().map(id => _tcOpt(id, _tcFormLabel(id), e.form === id)).join("") + "</select>" +
        '<span class="tc-l">LV</span><button data-step="-1">−</button><input type="number" data-k="level" min="1" max="' + (typeof LEVEL_CAP !== "undefined" ? LEVEL_CAP : 100) + '" value="' + lv + '"><button data-step="1">+</button></div>';
}
function _tcHtml() {
    return '<button class="tc-x" data-act="close">CLOSE</button><h2>TEST CHAMBER</h2><p>Nothing here is saved, and your own saved game is not touched. NEW GAME starts the chamber again.</p>' +
        "<h3>THE SQUAD</h3><p>Up to three. An unevolved follower's element is its energy card; with one, it evolves by itself at level " + (typeof EVOLVE_LEVEL !== "undefined" ? EVOLVE_LEVEL : 8) + ". CARDS: an evolved follower's energy cards of its own element (1 its second attack, 2 its extra attack, 3 its Ultimate).</p>" +
        TEST_CHAMBER.squad.concat([{ element: "", role: "brawler", evolved: false, level: null, cards: 3 }, { element: "", role: "brawler", evolved: false, level: null, cards: 3 }, { element: "", role: "brawler", evolved: false, level: null, cards: 3 }]).slice(0, 3).map((s, i) => _tcSquadRow(i, s)).join("") +
        '<div class="tc-row"><button class="go" data-act="squad">MAKE THIS SQUAD</button><span class="tc-say" data-say="squad"></span></div>' +
        "<h3>YOUR CLASS</h3>" + '<div class="tc-row" data-classes>' + (typeof CLASSES !== "undefined" ? Object.keys(CLASSES).map(k => '<button data-class="' + k + '">' + (typeof className === "function" ? className(k) : k) + "</button>").join("") : "") + "</div>" +
        "<p>Its own gear is still fetched where the game hands it out (the Gambler's gun at the Armory's locker, a serum at the hood): up the chamber's stairs.</p>" +
        "<h3>ENEMIES</h3><p>A robot's side: up to " + TEST_CHAMBER.foesMax + " follower forms at the level you pick, sent out at the far end as a Circuit robot sends its own. They stand until you tap one, or its card, and the battle is with all of them.</p>" +
        TEST_CHAMBER.enemies.concat([{ form: "", level: null }, { form: "", level: null }, { form: "", level: null }]).slice(0, TEST_CHAMBER.foesMax).map((e, i) => _tcEnemyRow(i, e)).join("") +
        '<div class="tc-row"><button class="go" data-act="enemies">SEND THEM OUT</button><button class="warn" data-act="clear">CLEAR ENEMIES</button><span class="tc-say" data-say="enemies"></span></div>' +
        "<h3>CARDS</h3><p>Every card in the game is yours here: " + TEST_CHAMBER.stock + " energy cards of every element, " + TEST_CHAMBER.tactics + " of every tactic card and every equip card. Build a deck or equip them on the cards screen, as in the game.</p>" +
        '<div class="tc-row"><button class="go" data-act="energy">FILL THE STOCK AGAIN</button><span class="tc-say" data-say="energy"></span></div>';
}
function _tcRead(row) { const o = {}; row.querySelectorAll("[data-k]").forEach(el => { o[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value; }); return o; }
function _tcSay(k, text) { const el = _tcEls && _tcEls.panel.querySelector('[data-say="' + k + '"]'); if (el) el.textContent = text; }
// what the panel shows of what is asked: each place's form by name, an unevolved one's controls that mean nothing greyed, your class lit
function _tcSync() {
    if (!_tcEls) return; const P = _tcEls.panel;
    P.querySelectorAll("[data-squad]").forEach(row => {
        const s = _tcRead(row), unf = _tcUnfound(s.element), real = _tcElementOk(s.element) || unf, ev = row.querySelector('[data-k="evolved"]'), cards = row.querySelector('[data-k="cards"]');
        if (unf) { ev.checked = true; s.evolved = true; } const form = s.evolved && real ? testChamberForm(s.element, s.role) : null;
        ev.disabled = !real || unf; if (!real) ev.checked = false; cards.disabled = !(ev.checked && real);
        row.querySelector(".tc-form").textContent = s.element === "" ? "" : form ? form.name : real && s.evolved ? "NO FORM" : "UNEVOLVED";
    });
    P.querySelectorAll("[data-class]").forEach(b => b.classList.toggle("on", typeof playerClassKey !== "undefined" && b.dataset.class === playerClassKey));
}
function _tcClick(ev) {
    const t = ev.target && ev.target.closest ? ev.target.closest("button") : null; if (!t || !_tcEls) return; const P = _tcEls.panel;
    if (t.dataset.step) { const inp = t.parentNode.querySelector('[data-k="level"]'); inp.value = _tcLevel(Number(inp.value) + Number(t.dataset.step), 1); }
    else if (t.dataset.class) testChamberClass(t.dataset.class);
    else if (t.dataset.act === "close") return testChamberPanel(false);
    else if (t.dataset.act === "squad") { const list = []; P.querySelectorAll("[data-squad]").forEach(row => { const s = _tcRead(row); list.push({ element: s.element, role: s.role, evolved: !!s.evolved, level: _tcLevel(s.level, testChamberFollowerLevel()), cards: Number(s.cards) }); }); const made = testChamberSquadSet(list); _tcSay("squad", made.length + " MADE: " + made.map(f => (f.evolved && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[f.evolved] ? EVOLUTIONS[f.evolved].name : "UNEVOLVED") + " LV " + f.level).join(", ")); }
    else if (t.dataset.act === "enemies") { const list = []; P.querySelectorAll("[data-enemy]").forEach(row => { const e = _tcRead(row); list.push({ form: e.form, level: _tcLevel(e.level, testChamberFollowerLevel()) }); }); const made = testChamberEnemySet(list); _tcSay("enemies", made.length ? made.length + " SENT OUT: " + made.map(f => EVOLUTIONS[f.evolved].name + " " + f.level).join(", ") : "NOBODY SENT OUT"); }
    else if (t.dataset.act === "clear") _tcSay("enemies", testChamberClear() + " CLEARED");
    else if (t.dataset.act === "energy") { const n = testChamberEnergy(), c = testChamberCards(); _tcSay("energy", n + " ELEMENTS FILLED TO " + TEST_CHAMBER.stock + ", " + c.tactics + " TACTIC CARDS TO " + TEST_CHAMBER.tactics + ", " + c.equips + " EQUIP CARDS"); }
    _tcSync();
}
// the chip and the panel, made once, as this file loads (the page's body is there: the scripts are at its end); nothing without the flag
function testChamberChip() {
    if (!testChamberOn() || _tcEls || typeof document === "undefined" || !document.createElement || !document.body) return false;
    const st = document.createElement("style"); st.id = "testChamberStyle"; st.textContent = _TC_CSS; (document.head || document.body).appendChild(st);
    const chip = document.createElement("button"); chip.id = "testChamberChip"; chip.textContent = "TEST CHAMBER";
    const panel = document.createElement("div"); panel.id = "testChamberPanel";
    _tcEls = { chip, panel };
    chip.addEventListener("click", ev => { ev.stopPropagation(); testChamberPanel(!panel.classList.contains("open")); });
    panel.addEventListener("click", ev => { ev.stopPropagation(); _tcClick(ev); });
    panel.addEventListener("change", ev => { ev.stopPropagation(); _tcSync(); });
    for (const k of ["pointerdown", "pointerup", "pointermove", "touchstart", "touchend", "touchmove", "mousedown", "mouseup", "wheel", "keydown", "keyup"]) { panel.addEventListener(k, ev => ev.stopPropagation()); chip.addEventListener(k, ev => ev.stopPropagation()); }   // (a touch on the panel is not a tap on the floor under it)
    document.body.appendChild(chip); document.body.appendChild(panel);
    return true;
}
function testChamberPanel(open) {
    if (!_tcEls) return false; const P = _tcEls.panel;
    if (open) { P.innerHTML = _tcHtml(); P.classList.add("open"); _tcSync(); } else P.classList.remove("open");
    return P.classList.contains("open");
}
try { testChamberChip(); } catch (e) { /* no page (the test sandbox) */ }
