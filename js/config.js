// ============================================================
//  CONFIG  —  the constants and the shared state every file reads
// ============================================================
// The game is THE FACILITY (js/facilityplay.js boots it; docs/FACILITY.md, docs/TUTORIAL.md). What is here is what more than one file needs: the elements, the canvas, the tile size, the lists of
// everything alive, the Crystal, the player, the input and command state, the player's ultimate, the settings. A constant that one file alone uses lives in that file.

// The build this file belongs to — the same as window.__PAGE_BUILD and the
// ?v= on every script tag in game.html (the boot check compares them).
const BUILD_VERSION = "2027-01-02r";
// The address a picture is loaded from, by its .png path (build 2026-11-11c; tools/images.js): the one js/imgmap.js names (the picture's lossless WebP copy where that is smaller) with a
// fingerprint of the picture, so a new build does not make a player download every picture again; a picture the map does not have yet: its path and the build.
function imgSrc(p) { const m = typeof IMG_MAP !== "undefined" ? IMG_MAP[p] : undefined; return m || p + "?v=" + BUILD_VERSION; }

// ── GLOBAL ERROR DISPLAY ──────────────────────────────────
// Lives in game.html (_showError), before any file loads. This file used to
// replace it with its own handler, which stacked a new panel per error so the
// first — the cause — was always hidden under the last.

// ── ELEMENTS ─────────────────────────────────────────────
const ELEMENTS = [
    { id:"fire",     label:"FIRE",     color:"#ff3300" },
    { id:"electric", label:"ELECTRIC", color:"#ffee33" },
    { id:"ice",      label:"ICE",      color:"#99ddff" },
    { id:"flux",     label:"FLUX",     color:"#9933ff" },
    { id:"core",     label:"CORE",     color:"#00ccaa" },
    { id:"toxic",    label:"TOXIC",    color:"#66ff66" },
    // BLOOM, the seventh (docs/CONVERSION.md; build 2026-11-08i): life-giving, the toxin filtered out. Its id is "blossom" ("bloom" is the retired BUNKER BLOOM form's, js/evolution.js).
    // `converted`: it only ever comes from the purification module's conversion (js/conversion.js): never a recruit, an egg, a post or a creature (elementsFound, below).
    { id:"blossom",  label:"BLOOM",    color:"#ff7ab8", converted: true },
    // WATER, the eighth (docs/WATER-LINE.md; the owner, 2026-11-28/29: "Waterline is called water"; built in part, stage 1: its match-ups, js/elements.js, and its status SOAKED, js/combat.js).
    // `unfound`: no recruit, egg or creature is WATER (elementsFound, below), and its energy card is dealt by no pack and sold by no shop until SUDS, the Purification Chamber's robot, is
    // beaten (the owner, 2026-12-23: "add the water robot in the purification chamber area of the sewers and you can battle him and he'll give you a water energy card. And unlock the water
    // energy in the shop. And card packs"; js/circuit.js circuitWaterUnlock). `hadFound`, as GROUND's below: once a save has had WATER (that win, or a save that already owned water
    // energy, a water follower or a deck holding one: js/facilitysave.js, js/decks.js), its cards count as found in that save. Its colour is the agent's, PROVISIONAL.
    { id:"water",    label:"WATER",    color:"#2f8cff", unfound: true, hadFound: true },
    // GROUND, the ninth (docs/GROUND-LINE.md; the owner, 2026-12-11: "Start building"; stage 1: on the element chart since build 2026-11-17jn, js/elements.js; its status is the game's SLOWED).
    // `unfound`, as WATER: nothing makes it: no recruit, egg, creature or pack card is GROUND; its three forms (stage 2) are made only in the test chamber. Its colour, a dusty tan, is the agent's, PROVISIONAL.
    // Its cards since its stage 4 (docs/GROUND-LINE.md §5.8, 2026-12-12): a GROUND energy card can be held, decked and saved, as WATER's; none is dealt (a pack's pool is elementsFound) and its ward
    // is not dealt or sold (js/cards.js equipWardReady) while it is `unfound`. (`nocard`, which kept its cards out from stage 1 to stage 4, is gone from it: js/energy.js still reads the flag.)
    // FOUND BY PLAY since its stage 5 (docs/GROUND-LINE.md §5.9; the owner, 2026-12-13: "GROUND: beat its robot", "GROUND: yes, in packs"): `hadFound`: once a save has had a GROUND follower
    // (Brak's GROUND egg, js/circuit.js), its cards count as found in that save: packs and the card shop deal its energy card and its ward (elementCardsFound, below). Nothing else: no recruit or creature is GROUND.
    { id:"ground",   label:"GROUND",   color:"#b9925e", unfound: true, hadFound: true },
    // ROCK, the tenth (docs/ROCK-LINE.md §7; the owner, 2026-12-26: "Yes, put all three in the test chamber", "Just put all the cards in there, and all the creatures thusly"). On the element chart
    // since build 2026-11-17jn (js/elements.js). `unfound`, as WATER and GROUND: no recruit, egg, robot or pack is ROCK; its three forms and its cards are in the test chamber only until
    // a save has beaten GRAVEL, the ROCK Carrier in The Underground (js/circuit.js; the owner, 2026-12-26: "Create the rock type carrier in the underground he gives you rock and unlocks it for you"; "a ROCK
    // egg"): `hadFound`, exactly as GROUND's from Brak. It puts no status on (the owner: "ROCK does no status"). Its colour, the line's amber, is the agent's, PROVISIONAL.
    { id:"rock",     label:"ROCK",     color:"#e89a2c", unfound: true, hadFound: true },
    // METAL, the eleventh (docs/METAL-LINE.md §6; the owner, 2026-12-27: "METAL: build everything"). On the element chart since build 2026-11-17jn (js/elements.js). `unfound`, as ROCK: no recruit or pack is METAL
    // till a save has beaten SIR SALVAGE, its robot in The Underground (js/circuit.js; the owner, 2026-12-28: "METAL egg, first win"): `hadFound`, as ROCK's from GRAVEL. `cardsWait`: its TACTIC cards wait for that too
    // (the owner: "METAL cards: after you beat him"; js/decks.js tacticFound); GROUND's, ROCK's and WATER's were dealt from the start and still are. Its status is BLEEDING (js/combat.js). Its colour, a steel blue, is the agent's, PROVISIONAL.
    { id:"metal",    label:"METAL",    color:"#7d93b8", unfound: true, hadFound: true, cardsWait: true },
    // NO ELEMENT (docs/ENERGY-CARDS.md; build 2026-11-09s): an unevolved follower without an energy card in its slot (js/energy.js ENERGY_NONE). `none`: it is no element at all: never found, never dealt as a card,
    // never a creature's; its egg is the clear, unlit crystal (js/hdsprites.js); its hits are plain, ×1 against everything (js/damage.js); its name is its role alone (js/levels.js unitTypeLabel).
    // NEUTRAL since the owner's answers of 2026-12-07 (docs/INSTINCT-BATTLES.md §9.31: "Yes, and call them NEUTRAL"): its word is NEUTRAL, and it has an energy card of its own, NEUTRAL ENERGY
    // (js/energy.js energyCardOk), dealt as a card in the Instinct game; still never found and never a creature's. Its grey is NO ELEMENT's (the agent's, provisional).
    { id:"none",     label:"NEUTRAL", color:"#b4bcc8", none: true }
];
// the elements a follower or a creature can be found or made with (every one but BLOOM, WATER, GROUND, ROCK and NO ELEMENT): the pool of every random pick (js/helpers.js, js/npc.js, js/clone.js modulationPick)
function elementsFound() { return ELEMENTS.filter(e => !e.converted && !e.unfound && !e.none).map(e => e.id); }
// THE ELEMENTS A SAVE HAS HAD (GROUND's stage 5, docs/GROUND-LINE.md §5.9): an element given to the player by the game (Brak's GROUND egg: elementHadAdd), kept for good with the save
// (js/facilitysave.js `had`), cleared by a new game (js/facilityplay.js). Only the game's gift counts: a follower made GROUND by a GROUND card it holds does not
let elementsHad = new Set();
function elementHadAdd(id) { if (typeof id === "string" && ELEMENTS.some(e => e.id === id)) elementsHad.add(id); }
function elementHad(id) { return elementsHad.has(id); }
// an element still `unfound` whose cards are found in this save all the same (`hadFound` and had: GROUND once you have had GROUND)
function elementCardsFoundBy(e) { return !!e && !!e.unfound && !!e.hadFound && elementHad(e.id); }
// the elements whose cards packs and the card shop deal (js/energy.js energyPackPool): every element found, and an `unfound` one with `hadFound` once had
function elementCardsFound() { return ELEMENTS.filter(e => !e.converted && !e.none && (!e.unfound || elementCardsFoundBy(e))).map(e => e.id); }
// an element's word in a follower's name ("FIRE" of "FIRE BRAWLER"; BLOOM's id is "blossom"); NO ELEMENT's is none: such a follower is named by its role alone
function elementWord(id) { const e = ELEMENTS.find(x => x.id === id); return e ? (e.none ? "" : e.label) : String(id || "").toUpperCase(); }
// the elements to filter your followers by (the roster's ELEMENT drop-down): every element found, and BLOOM or NO ELEMENT once one of yours is
function elementsOwned() { return ELEMENTS.filter(e => (!e.converted && !e.unfound && !e.none) || (typeof followers !== "undefined" && followers.some(f => f && !f.dead && f.isFollower && f.element === e.id))).map(e => e.id); }
// Every element is online from the start (ASKED: "make the crystal have access to all the colors from the beginning"): a follower is made of any of the six
// (js/clone.js modulationPick), and a creature carries one too (the type chart runs on every fight: js/elements.js getElementMultiplier, js/helpers.js applyDamage).
let unlockedElements = new Set(elementsFound());
// Every creature killed this game (js/helpers.js counts it).
let lifetimeKills = 0;

// ── CANVAS / CTX ──────────────────────────────────────────
const canvas  = document.getElementById('cavernCanvas');
// THE GAME IS THE 3D VIEW WITH CARD BATTLES (the owner, 2026-11-23: "I'd like to make the cards and the 3D the actual game now"). Until then both sat behind switches (?engine=3d, the
// owner, 2026-11-16: "The real game in 3D", js/view3d.js, docs/VIEW-3D.md; ?cards with it, js/cardbattle.js, docs/CARD-BATTLES.md) and the plain address was the 2D game with its fights
// in real time. WHAT AN ADDRESS GETS is decided here, once (enginePlan), and the two read its answers (VIEW3D_ON; ENGINE_PLAN.cards):
//   - the plain address OVER THE WEB (https, as game.html's own send-on to play.html has "the web"): the 3D view and card battles. That is the game players get.
//   - ?engine=2d: the game as it was, drawn in 2D, its fights in real time. Over the web since 2026-12-12 it is sent to THE CAPSULE (below; capsule/README.md); off the web it is read here as before.
//   - ?engine=3d: the 3D view; its fights card battles only with ?cards (which also brings the test cards, js/cards.js) or ?battles=cards. What is spelled out is what you get, as before.
//   - ?battles=cards, ?battles=live: the fights, said outright. Card battles need the 3D view: with ?engine=2d there are none.
//   - the website's background (?attract) and anything OFF THE WEB (the tests, a file on disk, a local server) with no word in the address: 2D, as before. (?engine=3d&battles=cards is the
//     players' game there.)
// Without the 3D view nothing of it is loaded or run. Where the view fails (no WebGL), or in a room it has not built, the frame is the 2D game's and the fights are in real time (js/view3d.js).
function enginePlan(protocol, search) {
    const s = String(search || ""), eng = (/[?&]engine=(2d|3d)(?:&|$)/.exec(s) || [])[1] || null, bat = (/[?&]battles=(cards|live)(?:&|$)/.exec(s) || [])[1] || null;
    const plain = eng === null && protocol === "https:" && !/[?&]attract\b/.test(s);   // (no engine named, over the web, not the website's background: the game as players get it)
    const view3d = eng === "3d" || plain;
    // THE LOW CAMERA (the owner, 2026-11-23: "B", the low follow camera and the rolling-world curve; docs/VIEW-3D.md §8), with the 3D view only. THE GAME'S CAMERA since build 2026-11-17ea (the
    // owner, 2026-11-27: "I'm ready to make the low cam version of the game the full game"): the plain address over the web gets it, and ?cam=low names it anywhere; ?cam=iso is the camera as
    // it was (the game's own, from above), the way back.
    const cam = view3d && !/[?&]cam=iso(?:&|$)/.test(s) && (plain || /[?&]cam=low(?:&|$)/.test(s)) ? "low" : null;
    // INSTINCT (docs/INSTINCT-BATTLES.md §9; js/cardbattle.js CARD_BATTLE.instinct, .plan and .energy read it from here: the address is read in this one place). From build 2026-11-17fn to fs
    // ?instinct turned its steps on. THE GAME'S BATTLES since build 2026-11-17fu (the owner, 2026-12-04: "Instinct in main no switch"): the plain address over the web has them, ?instinct names
    // them anywhere (?engine=3d&battles=cards&instinct is the players' game off the web), and ?instinct=off is the card battles as they were, the way back.
    const instinct = !/[?&]instinct=off(?:&|$)/.test(s) && (plain || /[?&]instinct\b/.test(s));
    // THE HEXAGON GROUND FLOOR (docs/FACILITY.md, "The hexagon ground floor"; docs/HEXAGON-SWITCH-PLAN.md): EVERY ADDRESS GETS IT since the switch (the owner, 2026-12-11: "Yes, everything"; 2026-12-12:
    // "Switch now"): the players' 3D game, ?engine=2d, the plain address off the web and the website's background (?attract). ?hexfloor=off is the old ground floor: over the web since 2026-12-12
    // it is sent to THE CAPSULE (below); off the web it is still read here, for the tests that remain (the agent's, PROVISIONAL). js/facilitymap.js HEX_FLOOR_ON reads it from here. (?hexfloor, its builder's switch until then, still names it and changes nothing.)
    const hexfloor = !/[?&]hexfloor=off(?:&|$)/.test(s);
    // THE UNIFORM BATTLE SCREEN (docs/UI-STYLE.md; js/battleui.js uniformOn reads it from here). Behind ?uniform from build 2026-11-17vc of its branch to main's vy. THE GAME'S BATTLE SCREEN since
    // build 2026-11-17wc (the owner, 2026-12-26: "Make the new battle screen the default for everyone"): the plain address over the web has it, ?uniform names it anywhere
    // (?engine=3d&battles=cards&instinct&uniform is the players' game off the web), and ?uniform=off is the battle screen as it was, the way back. With the 3D view only (its glass look).
    const uniform = view3d && !/[?&]uniform=off(?:&|$)/.test(s) && (plain || /[?&]uniform(?:&|=|$)/.test(s));
    // THE CAPSULE (capsule/README.md; the owner, 2026-12-12: "Save the game as a capsule for now. We can't afford usage on its future development along side the circuit/underground story";
    // which: "Both", the 2D game and the old ground floor; how: "Separate copy"): OVER THE WEB, ?engine=2d and ?hexfloor=off are sent to the capsule, a frozen copy of build 2026-11-17ke
    // (capsule/play.html, the same words after it, so each means there what it meant). Off the web (the tests, a file on disk, a local server) and for the website's background (?attract)
    // they are read here as before: the 2D frame stays the 3D view's fallback and the tests' engine. (Which addresses go, and that ?attract stays, the agent's, PROVISIONAL.)
    const capsule = protocol === "https:" && !/[?&]attract\b/.test(s) && (eng === "2d" || !hexfloor);
    // THE TITLE SCREEN (js/title.js; docs/STARTUP.md; the owner, 2026-12-28: "you wanna have like a title screen that has that epic first remix song"): the plain address over the web opens on it,
    // ?title names it anywhere the 3D view is, ?title=off goes straight into the game. Not where the address names a place to work in (the test chamber, the catalog's stage, the arena and flux labs).
    const title = view3d && !/[?&]title=off(?:&|$)/.test(s) && (/[?&]title(?:&|=|$)/.test(s) || (plain && !/[?&](?:testchamber|showcase|fluxlab|arena|tutorial)\b/.test(s)));
    // THE PHONE LAYOUT (docs/PHONE.md, js/phone.js; the owner, 2027-01-02: "Start the phone layout"): only with ?phone for now, never the website's background. A real phone is still
    // told PLAY ON AN iPAD (game.html's head) until the owner opens it; the iPad's and the computer's layout are untouched without the word.
    const phone = !/[?&]attract\b/.test(s) && /[?&]phone(?:&|$)/.test(s);
    return { view3d, cards: view3d && (bat ? bat === "cards" : plain || /[?&]cards\b/.test(s)), plain, cam, instinct, hexfloor, capsule, uniform, title, phone };
}
const ENGINE_PLAN = enginePlan(typeof location !== "undefined" && location ? location.protocol : "", typeof location !== "undefined" && location ? location.search : "");
// THE GLASS LOOK (docs/UI-STYLE.md "The glass look"; the owner, 2026-12-20: "Clear glossy glass", "clear glass with coloured edges", the slant kept; "Yes! Looks great"): the panels, the
// squad shelf, the turn tag and band, the pins and the bars in clear glass. Its styles in game.html all sit under body:not(.noglass); its blur (the frosting behind a pane) under
// body:not(.noblur) too. It is the 3D game's (ENGINE_PLAN.view3d: the players' game, ?engine=3d): the 2D game, kept only as the 3D view's fallback and the tests' engine, keeps its look, and
// so do the website's background and the capsule. ?glass=off shows the look before it; ?glassblur=off keeps the glass and drops the blur (for an old iPad, if it is slow). The body's classes
// are set here, this file loading inside the body
const GLASS = { on: ENGINE_PLAN.view3d && !(typeof location !== "undefined" && /[?&]glass=off(&|$)/.test(location.search || "")), blur: !(typeof location !== "undefined" && /[?&]glassblur=off(&|$)/.test(location.search || "")) };
function glassOn() { return GLASS.on; }
if (typeof document !== "undefined" && document.body && document.body.classList) { document.body.classList.toggle("noglass", !GLASS.on); document.body.classList.toggle("noblur", !GLASS.blur); }
// A CARD BATTLE'S EDGES ON THE GRAPHICS CARD (?edge=gl; the agent's, provisional, for the owner to compare: docs/VIEW-3D.md §9, js/cardbattle.js cardBattleEdgeGL)
const EDGE_GL_ON = typeof location !== "undefined" && !!location && /[?&]edge=gl(&|$)/.test(location.search || "");
// the send-on to the capsule (beside this page: game.html and play.html sit at the site's top, capsule/ under it); js/init.js starts nothing while it goes (ENGINE_PLAN.capsule)
if (ENGINE_PLAN.capsule) try { location.replace(location.pathname.replace(/[^/]*$/, "") + "capsule/play.html" + location.search + location.hash); } catch (e) {}
// THE MODE BUTTON's choice (js/cardbattle.js cardBattleModeSet; the owner, 2026-11-23: "HUD button"), kept on this device: it wins over the plain address, not over one that names the fights (?battles=, ?cards)
try { if (ENGINE_PLAN.view3d && typeof location !== "undefined" && location && !/[?&](battles=|cards(?:&|$))/.test(location.search || "")) { const v = localStorage.getItem("conduit_fp_card_battles"); if (v === "on" || v === "off") ENGINE_PLAN.cards = v === "on"; } } catch (e) {}
const VIEW3D_ON = ENGINE_PLAN.view3d;
// Opaque: every frame paints the whole canvas, so the browser need not blend
// it with the page behind (a cheaper composite on every frame). (With the 3D view's switch on it is see-through: the 3D view's own canvas lies under this one and shows where a frame leaves it clear.)
let ctx       = canvas.getContext('2d', { alpha: VIEW3D_ON }) || canvas.getContext('2d');
const hpBar   = document.getElementById('hp');
const ultBar  = document.getElementById('ult');
const ultWrap = document.getElementById('ultWrap');
const ultLabel= document.getElementById('ultLabel');
const siphonBtn = document.getElementById('siphonBtn');
const shardUI = document.getElementById('shardCount');   // the NUMBER inside the shard gems (js/hudgems.js)

// Safe area inset at the bottom (for notch/home-bar devices)
let SAFE_BOTTOM = 0;
let resizeCount = 0;   // how many times the canvas has been sized (the PERFORMANCE readout shows it: a number that keeps climbing is a browser firing resize events)
let viewZoom = 1;      // 1 = normal; < 1 = zoomed out (the website's background pulls back: js/attract.js)
function resize() {
    // Use visualViewport dimensions when available (better mobile support)
    const vv = window.visualViewport;
    // The picture is drawn on a canvas of (screen / viewZoom) pixels and shown at screen size by the css, so a viewZoom below 1 ZOOMS OUT: more of
    // the world fits. toCanvas() in js/input.js already maps a touch back through that scale.
    // Assigning a canvas's width or height (even to the size it already has) clears it and throws away its backing store, which the browser then has to build again: so it is only done when the size really changed (a
    // browser that fires visualViewport 'resize' events while nothing has moved would otherwise rebuild the picture's memory over and over).
    const cw = Math.round((vv ? vv.width : window.innerWidth) / viewZoom), ch = Math.round((vv ? vv.height : window.innerHeight) / viewZoom);
    resizeCount++;
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    syncVisibleArea();
    // Detect bottom safe-area via a temporary DOM element
    try {
        const _tmp = document.createElement('div');
        _tmp.style.cssText = 'position:fixed;bottom:0;height:env(safe-area-inset-bottom,0px);width:1px;pointer-events:none;opacity:0';
        document.body.appendChild(_tmp);
        SAFE_BOTTOM = Math.max(0, parseInt(getComputedStyle(_tmp).height) || 0);
        document.body.removeChild(_tmp);
    } catch(e) { SAFE_BOTTOM = 0; }
}
window.addEventListener('resize', resize);
if (window.visualViewport) { window.visualViewport.addEventListener('resize', resize); window.visualViewport.addEventListener('scroll', () => syncVisibleArea()); }
resize();
// THE VISIBLE AREA. On an iPad (and any browser with its own bars) the layout viewport that position:fixed and 100dvh are measured against can be TALLER
// than what is actually on screen, so everything anchored to the bottom (the dock, the chips) landed below the screen edge
// ("it looks bad on my iPad"). The visual viewport is the truth: its size is published as --vvw / --vvh, and the gap between the layout viewport's bottom
// and the visible bottom as --vv-bottom, which every bottom-anchored control adds to its own offset (game.html).
function syncVisibleArea() {
    try {
        const vv = window.visualViewport, root = document.documentElement; if (!root || !root.style) return;
        const lh = root.clientHeight || window.innerHeight, vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight, top = vv ? vv.offsetTop : 0;
        root.style.setProperty("--vvw", Math.round(vw) + "px"); root.style.setProperty("--vvh", Math.round(vh) + "px");
        root.style.setProperty("--vv-bottom", Math.max(0, Math.round(lh - (top + vh))) + "px");
        // The canvas is shown at exactly the visible size (its pixel size follows viewZoom, below).
        canvas.style.width = Math.round(vw) + "px"; canvas.style.height = Math.round(vh) + "px";
    } catch (e) {}
}
// Safari (iPad especially) often reports the wrong size at load and corrects it a moment later WITHOUT a resize event (the player saw it fixed only after
// switching away and back). So the visible area is also re-measured on every event that can mean it changed, shortly after load, and from the frame
// loop (js/game.js render, every VISIBLE_AREA_POLL_FRAMES): the loop is the game's only clock, so there is no timer of its own.
const VISIBLE_AREA_POLL_FRAMES = 30;
let _vaKey = "";
function checkVisibleArea() {
    const vv = window.visualViewport, key = [window.innerWidth, window.innerHeight, vv ? Math.round(vv.width) : 0, vv ? Math.round(vv.height) : 0, vv ? Math.round(vv.offsetTop) : 0, document.documentElement ? document.documentElement.clientHeight : 0].join(",");
    if (key === _vaKey) return false;
    _vaKey = key; if (typeof _cachedRect !== "undefined") _cachedRect = null; resize(); return true;
}
["orientationchange", "pageshow", "focus"].forEach(ev => window.addEventListener(ev, () => { checkVisibleArea(); setTimeout(checkVisibleArea, 150); setTimeout(checkVisibleArea, 600); }));
document.addEventListener("visibilitychange", () => { if (!document.hidden) { checkVisibleArea(); setTimeout(checkVisibleArea, 150); setTimeout(checkVisibleArea, 600); } });
[50, 300, 800, 2000, 4000].forEach(ms => setTimeout(checkVisibleArea, ms));
function setViewZoom(z) { if (z === viewZoom) return; viewZoom = z; if (typeof _cachedRect !== 'undefined') _cachedRect = null; resize(); }

// ── THE PLAYER'S LOOK (js/draw.js, js/hdsprites.js) ──────
const cfg = {
    exhaustFrequency: 7,
    smokeColor: "rgba(160,160,160,0.4)",
    bobSpeed: 0.12,
    bobAmount: 5,
    tiltIntensity: 0.15,
    rotationSmoothing: 0.15
};

// ── CONSTANTS ─────────────────────────────────────────────
const TILE_W = 60, TILE_H = 30, RENDER_DIST = 22;
// THE VIEW'S QUARTER TURN (the 3D view's camera; the owner, 2026-11-17, of the demo: "I could rotate the camera and zoom in zoom out", and of how: "90° steps"; docs/VIEW-3D.md).
// VIEW_TURN 0 is the game's own angle; 1 to 3 a quarter turn each. It is only ever set while the 3D view shows (js/view3d.js): the 2D game is drawn for one angle. Everything laid out on the
// screen from the world goes through these, so it lines up with the turned 3D picture: a world offset (dx, dy) turned is (viewTU, viewTV), and the screen's x and y come from those as from (dx, dy).
let VIEW_TURN = 0;
function viewTU(dx, dy) { return VIEW_TURN === 0 ? dx : VIEW_TURN === 1 ? -dy : VIEW_TURN === 2 ? -dx : dy; }
function viewTV(dx, dy) { return VIEW_TURN === 0 ? dy : VIEW_TURN === 1 ? dx : VIEW_TURN === 2 ? -dy : -dx; }
// where (x, y) of the world is on the screen from the player, px: across (isoSX) and down (isoSY); add the screen's middle (and the rest of the game's own offsets) as before
// (THE LOW CAMERA, ?cam=low, js/view3d.js: while it is the frame's camera ISO_CAM answers instead, the point's floor where that camera draws it, so that with the game's own offsets added the
// 2D lands on the 3D picture. Without that switch ISO_CAM is null for good and these two are the 2:1 maths they always were)
let ISO_CAM = null;
function isoSX(x, y) { if (ISO_CAM !== null && ISO_CAM.on()) return ISO_CAM.sx(x, y); const dx = x - player.visualX, dy = y - player.visualY; return (viewTU(dx, dy) - viewTV(dx, dy)) * TILE_W; }
function isoSY(x, y) { if (ISO_CAM !== null && ISO_CAM.on()) return ISO_CAM.sy(x, y); const dx = x - player.visualX, dy = y - player.visualY; return (viewTU(dx, dy) + viewTV(dx, dy)) * TILE_H; }
// a way (vx, vy) of the world on the screen, px: across and down
function isoDX(vx, vy) { return (viewTU(vx, vy) - viewTV(vx, vy)) * TILE_W; }
function isoDY(vx, vy) { return (viewTU(vx, vy) + viewTV(vx, vy)) * TILE_H; }
// back: a screen offset from the player's point (a = across / TILE_W, b = down / TILE_H) as a world offset [dx, dy]
function isoBack(a, b) { const u = (b + a) / 2, v = (b - a) / 2; return VIEW_TURN === 0 ? [u, v] : VIEW_TURN === 1 ? [v, -u] : VIEW_TURN === 2 ? [-u, -v] : [-v, u]; }
// how far in front a world point is, for drawing in order (a bigger one draws later, in front): x + y at the game's own angle
function isoDepth(x, y) { return viewTU(x, y) + viewTV(x, y); }
// A role's name on screen. The ids ("brawler", "sniper", "camper") are what saves, tests and the code know them by;
// the ranged role is a MAGE to the player, and the post-holding role a TECHNICIAN.
const ROLE_LABELS = { sniper: "MAGE", camper: "TECHNICIAN" };
function roleLabel(role) { const k = String(role == null ? "" : role); return (ROLE_LABELS[k] || k).toUpperCase(); }
// How close two followers may stand before they push each other apart (tiles). It was 0.55; a bundle of evolved
// machines, wider than the eggs, hid each other at that, so they keep a little more room (see the separation pass in game.js).
const FOLLOWER_SEP = 0.75;
const LONG_HOLD_MS = 500;
const RADIAL_RADIUS = 60;
const FOLLOW_STOP  = 2.0;

// ── GAME STATE ────────────────────────────────────────────
// running: false once the Crystal has fallen (js/crystalpower.js showGameOver); NEW GAME reloads the page (js/facilitysave.js).
let gameState = { running: true };

// ── WORLD / ACTOR LISTS ───────────────────────────────────
let world      = [];
let worldTileMap = new Map(); // spatial hash: "x,y" → tile (O(1) lookup)
let actors     = [];
let followers  = [];
let followerByElement = {};
ELEMENTS.forEach(el => { followerByElement[el.id] = []; });

// ── HUD CHANGE-DETECTION CACHE (avoids DOM style writes every frame) ──────────
let _lastHpInt      = -1;    // last integer hp written to hpBar
let _lastUltInt     = -1;    // last integer ultimate written to ultBar
let _lastUltState   = '';    // last ready/surging class written
let _lastSiphonOn   = null;  // last siphon state written to siphonBtn
let _lastShardCount = -1;    // last shard count written to shardUI
let _lastPanelOpen  = false;  // a canvas panel (Clone Bay, Settings, the pack, the INFO panel) is up
let _lastZoneName   = null;  // the room name last written to the room tag (js/facilitynet.js)
let _zoneEl         = null;  // cached zoneInfo element (fetched once on first use)

// (THE ALARM, its state and the red triangle, went on 2026-12-11 with the turrets: the owner, "Remove the turrets and the alarms entirely".)

// ── THE EFFECTS PLAN ─────────────────────────────────────
// REPORTED: "the graphics and the atmospheric effects get way too crazy ...
// not just a giant mist everywhere." The plan, card by card, is the Conduit
// effects plan page; its rules: no fog (nothing tints the whole screen for
// longer than half a second), no blur, lines not discs, quiet when idle,
// capped (FX_MAX in elements.js), one voice (one centre banner at a time).
const FX_VIGNETTE     = 0.2;   // the eruption's red edges
const FX_CRATER_FRAMES = 300;  // the eruption's crater lasts 5 s
const FX_CRATER_ALPHA = 0.35;
// (The crystal's slow healing while no alarm is up, CRYSTAL_REGEN, 0.01 a frame, is now its IDLE REFILL: js/crystalpower.js CRYSTAL_POWER.refill, whole in five minutes, the owner's answer of 2026-11-01.)

let projectiles = [], fragments = [], smoke = [], shards = [];
let floatingTexts = [];   // { x, y, text, color, life, vy, size } (js/drops.js draws them)
let followerProjectiles = []; // ranged attacks from snipers/specials
let respawnQueue = [];
let frame = 0, shake = 0;
// Every new play begins with this many crystals. A creature you kill pays its worth on the spot (js/drops.js), and a recruit costs RECRUIT_COST (js/clone.js).
const STARTING_SHARDS = 100;
let shardCount = 0;   // (set by facilityResetState, and put back by the save)

// ── THE FOLLOWER'S BASE TYPE (its egg: what every follower is made from, js/helpers.js spawnFollowerAtCrystal) ──
const NPC_TYPES = { virus: { maxHealth: 10, moveSpeed: 0.025, color: "#888", power: 5 } };

// ── CRYSTAL ───────────────────────────────────────────────
let crystal = { x:0, y:2, health:300, maxHealth:300, radius:0.8 };

// ── PLAYER ────────────────────────────────────────────────
let player = {
    x:2, y:1, visualX:2, visualY:1, targetX:2, targetY:1,
    rotY: Math.PI * 0.75, baseRot: Math.PI * 0.75,
    angryTimer: 0, selectedElement: "fire",
    siphonHold: 0,
    attackCooldown: 0,   // frames until next player shot
    invuln: 0            // damage-immune frames after a knockdown — control is never locked
};

// Frames of damage immunity after being put back at the Crystal. There is no
// stun any more: the player keeps control the whole time. The window only
// exists so a creature parked by the Crystal cannot chain-kill on respawn.
const PLAYER_RESPAWN_GRACE = 90;

// ── THREE HITS ────────────────────────────────────────────
// REPORTED: "the main character can only get hit three times by an insect or
// a predator, then they get knocked back to the Crystal and it resets to three."
//
// The player's health is a count of hits, not hit points: any hit takes ONE,
// however hard it was, and the third puts you back at the Crystal with all
// three again. Nothing scales it. After a hit, PLAYER_HIT_GRACE frames in which
// nothing lands, so one swarm's volley is one hit, not all three at once.
const PLAYER_HITS      = 3;
const PLAYER_HIT_GRACE = 60;

// ── INPUT STATE (js/input.js) ─────────────────────────────
let isPressing    = false;
let pressX = 0, pressY = 0;
let pressStartTime = 0;
let longHoldFired = false;
let touchMoved    = false;
let pointerX = 0, pointerY = 0;
let dragDX = 0, dragDY = 0;

// ── ULTIMATE DOUBLE-TAP STATE ─────────────────────────────
let _ultimateLastTapActor = null;   // follower actor tapped last
let _ultimateLastTapTime  = 0;      // performance.now() of last tap

// ── PLAYER WEAPON (js/gunfire.js, js/weapons.js) ──────────
// Firing is gated behind an explicit attack mode (the dial at the top left, the long-press ring), and costs ammo.
let playerAttackMode = false;
let playerAmmo       = 0;
const PLAYER_AMMO_MAX   = 60;
const PLAYER_AMMO_START = 12;
// The smallest distance a follower divides by when it steers off a target. At
// exactly 0 a unit standing on its target produces NaN, which is permanent.
const NPC_MIN_DIST = 0.001;

let _ATKCHIP = { x: 0, y: 0, w: 0, h: 0 };   // the ammo icon by the dial (js/targeting.js), tap to disarm

// ── COMMAND / RADIAL STATE (js/commands.js, js/input.js, js/draw.js) ──
let commandMode = false;
let commandX = 0, commandY = 0;
// How far the ring was moved to keep it on screen (handleLongHold): it is drawn
// at commandX/Y, but a DRAG is still measured from where the finger went down.
let commandShiftX = 0, commandShiftY = 0;
let commandTarget = null;
let commandEnemyTarget = null;  // creature under a long press, if any
let commandFollowerTarget = null;  // own follower under a long press, if any
let commandTechTarget = null;  // rubble a fire technician can drill under a long press, if any (js/techabilities.js)
let selectedRadialAction = null;
let commandPendingTap    = false;  // true = menu open, waiting for button tap

// ── INFO PANEL (canvas-drawn, js/infodex.js) ──────────────
let infoPanelOpen   = false;
let infoPanelTarget = null;
let infoPanelPage   = null;   // null = the readout of what was pressed | 'codex' (the index)
let infoPanelSubject = null;  // what the press hit besides the tile: { follower, enemy }

// ── WHO THE ORDERS GO TO (js/mixtool.js, js/radialmenu.js, js/helpers.js getCommandPool) ──
let squadMode    = "selected"; // "all" | "selected" (the facility starts it on "all")
let selectedRole = null;       // "brawler"|"sniper"|"camper"|null  ("sniper" is shown to the player as MAGE and "camper" as TECHNICIAN: see roleLabel)
let crystalMenuOpen  = false;      // the battle tool is open (a phone; js/mixtool.js)
// THE BATTLE CONTROLS (js/mixtool.js): the enemy class your followers go for first (null = whoever is nearest), and how long a RETREAT keeps them out of the fight.
// BY A ROBOT'S FORM'S CLASS (the owner, 2026-12-11, of FOCUS: it picks "by role or class as robots' forms have them"): Brawler, Mage ("sniper") or Technician ("camper"), its form's
// (js/npc.js _focusClassOf). The creatures' classes (striker, tank, scout, boss) went with them on 2026-12-11.
let battleFocus = null;
const BATTLE_FOCUS_CLASSES = ["brawler", "sniper", "camper"];
const BATTLE_RETREAT_FRAMES = 360;   // six seconds
const BATTLE_FOCUS_REACH = 10;        // tiles: a focus target further than this is not chased
// AN ATTACK ORDER (the enemy card in the battle tool, js/mixtool.js): the picked units go for that ONE creature, whatever is nearer, until it is dead, this long has passed, it is further from you than the leash (you have moved on), or they are given another order.
const BATTLE_ATTACK_FRAMES = 1800;    // thirty seconds
const BATTLE_ATTACK_LEASH = 22;       // tiles from the player

// ── WHO CREATURES WILL BITE ───────────────────────────────
// REPORTED: "They should turn to hit you if you're super close, and they
// won't shoot at you. If you brush up against them or they walk up to you,
// they hit you — and you get knocked back a little after each hit."
//
// REPORTED later: "it feels like I'm invulnerable [...] they should feel more dangerous, make them target you if you are weak especially. They should target weak targets
// and the player has a health bar too. They should also target you if you attack them."
//
// You are a creature's PREY like your squad (COMBAT.prey, js/combat.js): one you hit or touch (within PLAYER_BITE_RANGE) turns on you, and one in a fight goes for the weakest
// near it, a weak player above all (your three hits are your health bar). It chases you and bites in the bite's two beats: it rears back (the telegraph, over you), then
// the bite is ONE of your three hits (the grace after it, PLAYER_HIT_GRACE, spaces them out), and you are pushed PLAYER_KNOCKBACK tiles away from it. Step out of its reach
// while it rears back and the bite misses (DODGED). Its shots and specials still pass you by. Burning ground (js/firebombs.js) still costs a hit.
const PLAYER_KNOCKBACK     = 0.7;   // tiles you are pushed per hit

// ── PLAYER ULTIMATE (js/helpers.js) ───────────────────────
// One bar, the character's own, filled by the siphon and spent on an ARMY SURGE:
// every unit you own healed, its WILL refilled, its own ultimate charged, and
// harder-hitting for the duration.
//
// This is NOT the same thing as a follower's Ultimate (js/elements.js FORM_ULTIMATES: an evolved form's own,
// since build 2026-11-09b), which charges by itself and fires on a double-tap. The surge charges all of them at once.
const PLAYER_ULT_MAX      = 100;
const ARMY_SURGE_FRAMES   = 600;   // ten seconds
const ARMY_SURGE_POWER    = 1.6;   // damage multiplier for the whole army
// The bar is SIPHONED from the squad, not earned from kills. Each follower
// sends a small wisp of static to the player every SIPHON_INTERVAL frames, and
// the charge is delivered when the wisp arrives — so the trickle you can see is
// the transfer itself rather than decoration over a counter.
//
// The rate therefore scales with how many followers you are fielding: ten of
// them fill the bar in about half a minute, three take a couple of minutes, and
// with none it does not fill at all.
// Only followers NEAR you are drawn from. 6 tiles: brawlers close to
// FOLLOW_STOP (2.0) and mages hold at 4.0, so both count with slack for
// combat drift, while a follower holding a room across the facility does not.
const SIPHON_RANGE     = 6;
const SIPHON_INTERVAL  = 120;      // frames between one follower's wisps
const SIPHON_TRAVEL    = 34;       // frames a wisp takes to reach the player
const SIPHON_PER_WISP  = 0.7;      // charge one arriving wisp carries
const SIPHON_COLOUR    = "#ffee33";// electric — it is static, not element magic
let playerUltimate = 0;            // 0 .. PLAYER_ULT_MAX
let armySurgeTimer = 0;            // frames of surge left
let siphonEnabled  = true;         // the player can switch the draw off
let siphonWisps    = [];           // { ax, ay, t, seed } in flight
let _siphonInRange = 0;            // units the siphon can reach, for the HUD

// ── SETTINGS PANEL (canvas-drawn, js/settings.js) ─────────
let settingsPanelOpen    = false;
// ── GRAPHICS & THE PERFORMANCE READOUT (Settings) ─────────
// REPORTED: "the game runs pretty slow still." LOW graphics leaves out what is
// only decoration — smoke and debris, siphon wisps, heal pluses — and nothing
// the player reads to play. The readout shows FPS and where each frame's time
// goes, measured on the device itself. Both are remembered, under the facility's own keys
// (the only keys the page writes: js/facilityplay.js _fpNoStorage; a slow device sets LOW by itself, js/propsprites.js).
let gfxLow = false, perfReadout = false;
try { gfxLow = localStorage.getItem("conduit_fp_gfx") === "low"; perfReadout = localStorage.getItem("conduit_fp_perf") === "1"; } catch (e) {}
function toggleGfxLow() { gfxLow = !gfxLow; try { localStorage.setItem("conduit_fp_gfx", gfxLow ? "low" : "high"); if (typeof _fp !== "undefined" && _fp) _fp.gfxSaved = gfxLow ? "low" : "high"; } catch (e) {}
    if (gfxLow) { smoke.length = 0; fragments.length = 0; } }
function togglePerfReadout() { perfReadout = !perfReadout; try { localStorage.setItem("conduit_fp_perf", perfReadout ? "1" : "0"); } catch (e) {} }
let settingsResetConfirm = false;   // true = showing "ARE YOU SURE?" step

// ── THE GAME INDEX (game.html #controlsMenu, the dock's ? button) ──
function toggleControlsMenu() {
    const m = document.getElementById("controlsMenu");
    if (!m) return;
    const isHidden = !m.style.display || m.style.display === "none";
    if (isHidden) {
        m.style.display = "flex";
        m.style.flexDirection = "column";
        m.classList.remove("minimized");
        const minBtn = document.getElementById("cm-minimize");
        if (minBtn) minBtn.textContent = "─";
    } else {
        m.style.display = "none";
    }
}
function minimizeControlsMenu() {
    const m = document.getElementById("controlsMenu");
    if (!m) return;
    const minBtn = document.getElementById("cm-minimize");
    if (m.classList.contains("minimized")) {
        m.classList.remove("minimized");
        m.style.top = "50%";
        m.style.bottom = "";
        m.style.transform = "translate(-50%, -50%)";
        if (minBtn) minBtn.textContent = "─";
    } else {
        m.classList.add("minimized");
        if (minBtn) minBtn.textContent = "▣";
    }
}
