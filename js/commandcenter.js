// ─────────────────────────────────────────────────────────
//  THE COMMAND CENTER — the tablet and desktop menu (docs/UI-STYLE.md)
// ─────────────────────────────────────────────────────────
// REPORTED: "make the iPad and browser version have a menu at the bottom that has all the different menus and rosters and all that. It can take
// up the screen when accessing the roster and command center. I want the player to be able to select their creatures by clicking their card and
// changing their attack and play style. This replaces the current index."
//
// The bottom dock (game.html #topToggles) has ONE button, ROSTER, that opens this full-screen overlay (the old COMMAND page is merged into its right-hand
// panel: "the command center and roster are really the same thing"). One page, and one window over it:
//
//   ROSTER   every follower as a CARD. On a phone, clicking a card selects it (click again to let it go); the right-hand panel then changes the
//            whole selection at once: ADD TO / REMOVE FROM / SWAP into THE SQUAD (js/party.js), ATTACK STYLE (brawler / mage / technician), PLAY STYLE
//            (cautious / balanced / reckless / tank) and RE-ROLL. A tablet or a desktop shows it as THE CAROUSEL (below).
//   SQUADS   the button at the top opens YOUR SQUAD: the squad's three cards (REMOVE on each), DISBAND SQUAD, and the squad's orders (who the world
//            commands go to, SWITCH ROLES).
//
// The selection is REAL: while any selected unit is alive, getCommandPool() (js/helpers.js) is the selection, so a long-press move or attack order
// in the world goes to exactly those units. A teal ring marks them on the ground. The old canvas index (ELEM / UNITS / CLONES) is gone with ui.js:
// game.js and input.js still ask indexReplaced() before drawing or tapping it.
// (The ZONES page, the roster squads A / B / C, the DUTY setting and the build order picker were the strip game's: gone with it. Nobody works.)
//
// PLAY STYLE is an engagement reach (PLAY_STYLES): a CAUTIOUS unit (DEFENSIVE until 2026-11-17) only takes on enemies close to it, a RECKLESS one (AGGRESSIVE) goes after enemies much
// further out (npc.js multiplies its role's reach by playReach()). A TANK has the usual reach; no play style changes damage (in a card battle each creature goes for whoever has hurt it
// most: js/cardbattle.js, docs/CARD-BATTLES.md §2.46). It is saved with the follower.
//
// THE CAROUSEL (the facility on a tablet or a desktop: hudCorners(), js/party.js; ASKED: the "Roster 5 · CAROUSEL" layout, "but no recruit button at the top"). The roster is ONE creature at a time: the squad's three slots across the top (a tap
// looks at that member, ✕ REMOVE takes it out, DISBAND the lot), the creature in view big in the middle with ◂ ▸ to walk the roster and its settings beside it (PLAY STYLE, its card slots, EXILE; since 2026-12-12 no attack to pick and no RE-ROLL, every stat on the card in the middle, its INFO a tap on its name), the filters and a strip
// of everyone under that (the squad first, a RECRUIT tile at its end), and one bar at the foot: ADD TO SQUAD, SWAP IN FOR one of the three, or REMOVE. What is in view is the roster's own FOCUS (_ccFocus): looking at a creature does not change
// who the orders in the world go to (that is the squad bar's pick: js/squadfly.js), and the settings and the squad buttons are for the one in view. A phone keeps the grid of cards and the side panel below.
// THE ROSTER GRID (the owner, 2026-12-23: followers "in the middle screen at first. when no follower is selected and they're all going to be divided by their class and you can
// actually change the way they're filtered by the ways that I had before. and you can have them by element, you can have them by species. and when you click one it pulls up a
// larger menu picture index of that follower and from here you can grab any of these different creatures from the grid and move them into your team. At the top"): in the glass
// roster the middle is the grouped grid (GROUP BY CLASS by default, ELEMENT or SPECIES; the CLASS/ELEMENT/SPECIES/STATS filters as before), nobody in view at first, the team
// across the top as before. A tap on a follower pulls up the big picture card and its settings as a pop-out (its name, or INDEX, opens the INFO index); ALL FOLLOWERS puts it
// away. Grabbing: drag a card up into a team slot (a mouse at once; a finger presses and holds a beat first, so a swipe still scrolls the grid), or tap a slot then a follower.
// The grid FITS its window (the owner, 2026-12-23, of the class grid: "make sure that that grid is fitted within the little window there and get rid of the scroll bar and
// it will make it slicker in some way that keeps that diagonal design"): _ccGridFit lays the groups out in columns and scales the tiles so every group is inside the
// slanted pane at once, no scrollbar ever shown; a roster too big even at the smallest tile scrolls invisibly (a swipe/wheel, no bar). ?glass=off keeps the carousel as it was.
// YOU (build 2026-11-01l; the owner: "I want a new player icon and player card in the roster that the player can equip their cards to their own player"): the strip's FIRST tile is the player (its own picture, gold), always
// there whatever the filters; a tap puts the PLAYER'S CARD in view (CC_YOU: its picture, its class, its health and its two cards, each a mini card that opens its slot's list), with YOUR SLOT 1 and YOUR SLOT 2 beside it
// (Player cards only: js/cardsui.js equipPlayerRosterDraw). ◂ ▸ walk the creatures: from the player they go to the first or the last of the strip.

const PLAY_STYLES = [
    // (the owner, 2026-11-17, naming them for the card battles: "CAUTIOUS / RECKLESS" in place of DEFENSIVE / AGGRESSIVE; the ids are kept, so a save keeps its follower's choice. In a battle:
    // CAUTIOUS walks to the farthest square it can hit from, RECKLESS to the one next to the most enemies, js/cardbattle.js §2.45; out of one, each its reach as before)
    { id: "defensive",  label: "CAUTIOUS",   reach: 0.6, blurb: "PREFERS TO KEEP ITS DISTANCE" },
    { id: "balanced",   label: "BALANCED",   reach: 1.0, blurb: "THE USUAL REACH" },
    { id: "aggressive", label: "RECKLESS",   reach: 1.7, blurb: "MAXIMUM OUTPUT, WHATEVER TOUCHES IT" },
    { id: "tank",       label: "TANK",       reach: 1.0, blurb: "DAMAGE ABSORPTION" },   // (the owner, 2026-11-17: a play style for "damage absorption / taunting"; then "I don't think the tank role should have automatic taunting", and "Don't change the damage numbers on any of the roles": in a card battle each creature goes for whoever has hurt it most, js/cardbattle.js §2.46; out of one, the usual reach)
];
const ATTACK_STYLES = [
    { id: "brawler", label: "BRAWLER",    col: "#ff4a1c", blurb: "CLOSES IN AND FIGHTS" },
    { id: "sniper",  label: "MAGE",       col: "#a64dff", blurb: "FIRES FROM A DISTANCE" },
    { id: "camper",  label: "TECHNICIAN", col: "#8fe3ff", blurb: "HOLDS A POST" },
];
const CC_REFRESH_MS = 400;
// A NAME ON THE CAROUSEL'S STRIP is always whole (the owner, 2026-11-06: "Smaller type"): its type shrinks only as far as its card needs. When a name is set, its width in 10 px type is
// measured once (--nw); game.html sizes the type to min(10 px, the card's width x 9.8 / --nw), so a name that fits stays at 10 px, and a long one (ELECTRIC TECHNICIAN) shrinks as the strip fills
// and its cards narrow (to about 7.2 px at a card's narrowest, 118 px). Measured on a canvas: no layout is read.
let _ccMeasure = null;
function _ccNameSet(el, name) {
    if (el.textContent === name && el.style.getPropertyValue("--nw")) return;
    el.textContent = name;
    if (!el.isConnected) return;   // (not on the page yet: its type is unknown; measured on the next refresh)
    try {
        const cs = getComputedStyle(el);
        _ccMeasure = _ccMeasure || document.createElement("canvas").getContext("2d");
        _ccMeasure.font = cs.fontStyle + " " + cs.fontWeight + " 10px " + cs.fontFamily;
        el.style.setProperty("--nw", Math.ceil(_ccMeasure.measureText(name).width));
    } catch (e) { /* nothing to measure with (a test's stub page): the name keeps its 10 px type */ }
}

// The reach multiplier of a unit's play style (1 when it has none). npc.js asks.
function playReach(actor) {
    const s = actor && actor.playStyle, p = s && PLAY_STYLES.find(x => x.id === s);
    return p ? p.reach : 1;
}

// ── THE SELECTION ──
let selectedUnits = new Set();
function ccSelectionList() { return [...selectedUnits].filter(a => a && !a.dead && a.team === "green"); }
function ccPrune() {
    for (const a of [...selectedUnits]) if (!a || a.dead || a.team !== "green" || (a.isFollower === false)) selectedUnits.delete(a);
}
function ccToggle(a) { if (!a) return false; if (selectedUnits.has(a)) { selectedUnits.delete(a); return false; } selectedUnits.add(a); return true; }
function ccSetSelection(list) { selectedUnits = new Set((list || []).filter(Boolean)); }
function ccClearSelection() { selectedUnits.clear(); }

// Everyone on your side, as the roster shows them. `filter` narrows: { element, role, kind, squad } (squad: "in" or "out" of the squad of three, js/party.js).
function ccUnits(filter) {
    const f = filter || {};
    const fol = (typeof followers !== "undefined" ? followers : []).filter(a => a && !a.dead && a.team === "green");
    let list = fol;
    if (f.element) list = list.filter(a => a.element === f.element);
    if (f.role) list = list.filter(a => a.role === f.role);
    if (f.squad) list = list.filter(a => (f.squad === "in") === (typeof partyIsMember === "function" && partyIsMember(a)));
    if (f.species) list = list.filter(a => typeof equipSubclassOf === "function" && equipSubclassOf(a) === f.species);   // (a species: the evolved form's subclass, js/cards.js; an egg has none)
    return list;
}
function ccRow(a) {
    const hp = Math.max(0, Math.min(1, (a.health || 0) / (a.maxHealth || 1)));
    const ps = PLAY_STYLES.find(p => p.id === a.playStyle) || PLAY_STYLES[1];
    return {
        unit: a, element: a.element, hp, level: a.level || 1, evolved: !!a.evolved,
        name: typeof unitTypeLabel === "function" ? unitTypeLabel(a) : (String(a.element || "UNIT").toUpperCase()),
        role: a.role, holding: !!(a.job && a.job.type === "move") || a.stance === "hold",
        playStyle: ps.id, selected: selectedUnits.has(a), status: typeof unitStatus === "function" ? unitStatus(a) : null,
    };
}

// how the units picked fight on a second attack (build 2026-11-10a, js/moves.js altCools): a Brawler strikes, then cools down; a Mage or a Technician winds up first, standing still
function _ccMoveTiming(sel) {
    const n = (sel || []).filter(u => typeof altCools === "function" && altCools(u)).length;
    return !n ? "IT WINDS UP STANDING STILL" : n === sel.length ? "IT STRIKES, THEN COOLS DOWN" : "BRAWLERS COOL DOWN AFTER, THE REST WIND UP";
}
// ── THE ORDERS (each is the existing game action) ──
// Attack style: a follower's role. An evolved form keeps its role (js/evolution.js), a clone has none. Returns how many changed.
function ccApplyRole(units, role) {
    if (!ATTACK_STYLES.some(s => s.id === role)) return 0;
    let n = 0;
    for (const a of units) { if (!a || a.dead || a.evolved || a.role === role) continue; a.role = role; n++; }
    return n;
}
function ccApplyPlayStyle(units, id) {
    if (!PLAY_STYLES.some(p => p.id === id)) return 0;
    let n = 0;
    for (const a of units) { if (!a || a.dead) continue; a.playStyle = id; n++; }
    return n;
}
// SIGNATURE MOVE for a group (the following update's Part 4; docs/PLAYER-CLASSES.md §5: "Move choice is per follower, plus a squad setter"). Each picked follower whose
// form can use move `id` takes it (as its INFO choice does, js/unitinfo.js); one that cannot keeps its own, and ccMoveNote says why. A follower not evolved has BASH (js/moves.js followerMoveDef, build 2026-11-07ss).
let _ccMoveNote = null;   // { units, text }: shown under the setter while the same followers are picked
// `id`: "normal", a move's id, or "both:" + a move's id (BOTH: its normal attack and that move, switching on their own, js/moves.js).
function ccApplyMove(units, choice) {
    const both = typeof choice === "string" && choice.indexOf("both:") === 0, id = both ? choice.slice(5) : choice;
    const out = { set: 0, kept: [] }, normal = id === "normal";
    if (!normal && (typeof MOVES === "undefined" || !MOVES[id])) return out;
    for (const a of units) {
        const d = typeof followerMoveDef === "function" ? followerMoveDef(a) : null;
        if (!a || a.dead || !d) continue;
        if (!normal && !evoMoveAllowed(a, d, id)) { out.kept.push(a); continue; }
        followerAltSet(a, normal ? null : id, both); out.set++;
    }
    const why = a => { const d = followerMoveDef(a), cur = evoMoveOf(a, d); return ((d && d.name) || "IT") + " KEEPS " + (cur ? (a.altBoth ? "BOTH \u00b7 " : "") + cur.name : "ITS NORMAL ATTACK") + (evoMoveIds(d).indexOf(id) >= 0 ? " (NOT FOR YOUR CLASS)" : " (" + MOVES[id].name + " IS NOT ONE OF ITS MOVES)"); };
    _ccMoveNote = out.kept.length ? { units: units.slice(), text: out.kept.map(why).join(" \u00b7 ") } : null;
    return out;
}
// The attacks open to the picked: NORMAL ATTACK, then every alternate any of them can use, each with how many can, then BOTH with each ("both:" + its id). null when none of them has an alternate.
function ccMoveChoices(units) {
    const evo = units.filter(a => a && !a.dead && typeof followerMoveDef === "function" && followerMoveDef(a)), ids = [];   // (every follower has its moves now: BASH before it evolves)
    for (const a of evo) { const d = followerMoveDef(a); for (const id of evoMoveIds(d).filter(id => evoMoveAllowed(a, d, id))) if (ids.indexOf(id) < 0) ids.push(id); }
    if (!ids.length) return null;
    const can = id => evo.filter(a => evoMoveAllowed(a, followerMoveDef(a), id)).length;
    return { evo, cur: ccCommon(evo, a => followerAltChoice(a) || "normal"), list: [{ id: "normal", can: evo.length }].concat(ids.map(id => ({ id, can: can(id) })), ids.map(id => ({ id: "both:" + id, move: id, can: can(id) }))) };
}
// Stance (the battle tool's HOLD and COME, js/mixtool.js): HOLD posts each follower in the room it is in, COME calls it back to the squad (js/party.js partyApplyStance, which
// hands the clones to _ccApplyStanceUnits: a clone has no post, it holds where it stands).
function ccApplyStance(units, stance) { return partyApplyStance(units, stance); }
// HOLD stands each unit where it is (a standing post, like the move order); FOLLOW lets it go back to following you.
function _ccApplyStanceUnits(units, stance) {
    let n = 0;
    for (const a of units) {
        if (!a || a.dead) continue;
        if (stance === "hold") { a.attackOrder = null; a.job = { type: "move", target: { x: a.x, y: a.y }, hex: true }; a.stance = "hold"; n++; }   // (hex: in the 3D game, the nearest hex's middle, js/npc.js, §2.85 of docs/CARD-BATTLES.md)
        else if (stance === "follow") { a.attackOrder = null; if (a.job && a.job.type === "move") a.job = null; a.stance = "follow"; a._pocketHold = null; n++; }   // (either one ends an ATTACK order from the enemy card, js/mixtool.js; COME also lets go of a wait on a launcher's landing, js/techabilities.js _techPocketTick: it comes down the broken edge)
    }
    return n;
}
function ccApplyReroll(units) {
    let n = 0;
    for (const a of units) if (typeof startFollowerReroll === "function" && startFollowerReroll(a, true)) { selectedUnits.delete(a); n++; }
    if (n && typeof floatingTexts !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: n + " RE-ROLLING AT THE CRYSTAL", color: "#0df", life: 100, vy: -0.25, size: 12 });
    return n;
}
// What the whole selection has in common: the value when all agree, "mixed" when they do not, null with nobody.
function ccCommon(units, get) {
    const vals = units.map(get); if (!vals.length) return null;
    return vals.every(v => v === vals[0]) ? vals[0] : "mixed";
}
function ccSelectionSummary(list) {   // (of the units picked, or of `list`: the carousel's settings are for the creature in view, js/commandcenter.js ccCarousel)
    const sel = list || ccSelectionList(), fol = sel;
    return {
        count: sel.length, followers: fol.length,
        role: ccCommon(fol.filter(a => !a.evolved), a => a.role), lockedRole: fol.filter(a => a.evolved).length,
        playStyle: ccCommon(fol, a => a.playStyle || "balanced"),
        stance: ccCommon(sel, a => (a.job && a.job.type === "move") || a.stance === "hold" ? "hold" : "follow"),
    };
}

// The old canvas index (ELEM / UNITS / CLONES) is gone with ui.js; game.js and input.js still ask this before drawing or tapping it, and skip it while this is true.
function indexReplaced() { return true; }

// ── a ring on the ground under each selected unit ──
// Where a unit's feet are, below the point the game draws it at (px, py): an evolved form stands ON that point (its sprite's anchor and its shadow), an
// egg's legs end about 18px below it, a clone's body sits a little below. The ring is centred there, not on the tile's middle (TILE_H lower).
function ccGroundOffset(a) { return a && a.evolved ? 2 : 0; }
function drawSelectedUnitRings() {
    if (!selectedUnits.size || typeof ctx === "undefined" || typeof player === "undefined") return;
    const W = canvas.width / 2, H = canvas.height / 2, t = (typeof frame !== "undefined" ? frame : 0) * 0.08;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const a of selectedUnits) {
        if (!a || a.dead) continue;
        if (typeof view3dHides === "function" && view3dHides(a.x, a.y, 0.05)) continue;   // (THE LOW CAMERA: not where a wall hides it, js/view3d.js)
        const px = isoSX(a.x, a.y) + W, py = isoSY(a.x, a.y) + H + ccGroundOffset(a), rx = a.evolved ? 34 : 26, ry = a.evolved ? 15 : 12;
        if (px < -60 || px > canvas.width + 60 || py < -60 || py > canvas.height + 60) continue;
        // (no shadowBlur: the game keeps it off the canvas for speed. A wider, fainter ring under the sharp one gives the glow.)
        ctx.lineWidth = 7; ctx.strokeStyle = "rgba(25,230,193,0.22)"; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(25,230,193," + (0.7 + 0.25 * Math.sin(t + a.x)) + ")"; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
}

// ═════════ THE OVERLAY (DOM) ═════════
let _ccSideSig = "";   // the side panel is redrawn only when what it shows changes: a redraw every tick lost taps and sent the panel back to its top
let ccSquadsOpen = false, _ccDD = null, _ccSqWinSig = "";   // the SQUADS window (YOUR SQUAD), redrawn the same way; the one settings drop-down that is open in the side panel
let ccOpenTab = null, ccFilter = { element: null, role: null, kind: null, squad: null, species: null, stat: null }, ccRerollArmed = false, _ccTimer = 0;   // ccOpenTab: "roster" while the overlay is open (its one page), null when it is shut
const _ccCards = new Map();   // unit → its card element (updated in place, so a click is never lost to a redraw)

function _ccEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function _ccClick(el, fn) { el.addEventListener("click", ev => { ev.stopPropagation(); if (typeof sfxTap === "function") sfxTap(); fn(ev); }); }
function _ccColour(id) { const e = (typeof ELEMENTS !== "undefined" ? ELEMENTS : []).find(x => x.id === id); return e ? e.color : "#8aa0c8"; }
function _ccElLabel(id) { const e = (typeof ELEMENTS !== "undefined" ? ELEMENTS : []).find(x => x.id === id); return e ? e.label : String(id || "").toUpperCase(); }

// ── THE CAROUSEL: which creature is in view, and the order the strip and the arrows walk ──
function ccCarousel() { return typeof hudCorners === "function" && hudCorners(); }
let _ccFocus = null, _ccPop = false, _ccGroup = "class";   // the creature in view; _ccPop: its big card is pulled up over the roster grid; _ccGroup: the grid's division (class/element/species)
// the creature in view (the roster's own pick: not the selection the orders in the world follow), or CC_YOU: the player's card
const CC_YOU = { ccYou: true };   // (the player's place in the carousel: not a unit, never in ccUnits)
function ccFocusIsYou() { return _ccFocus === CC_YOU; }
let _ccSwapSig = "", _ccFiltSig = "", _ccUidN = 0;
function _ccUid(u) { return u._ccUid || (u._ccUid = ++_ccUidN); }
// the strip's order: the squad in its slots, then the rest (the most evolved, then the highest level, first)
function _ccStripSort(a, b) {
    const ma = partyIsMember(a), mb = partyIsMember(b);
    if (ma !== mb) return ma ? -1 : 1;
    if (ma) return (a.partySlot || 0) - (b.partySlot || 0);
    return (!!b.evolved - !!a.evolved) || ((b.level || 1) - (a.level || 1));
}
function _ccStripUnits() { const s = ccSortStat(), list = ccUnits(ccFilter); return s ? list.sort((a, b) => (_ccStatNum(s, b) - _ccStatNum(s, a)) || _ccStripSort(a, b)) : list.sort(_ccStripSort); }
// THE STATS SORT (the owner, 2026-12-20: "There should be another filter option there in the middle row. It should be stats, and it has a drop down, and you can choose a stat and then filter by that stat,
// and it'll be highest to lowest of that certain stat."): STATS in the filter row, a drop-down of the stats the card in view shows (by the same numbers; HEALTH its most, SPEED its pace under its tier; STRENGTH
// for POWER and ATTACK, and no WILL or AIM, since the owner's of the same day); one picked puts the strip in its order, highest first (the squad no longer first; its slot numbers still on its cards), and each strip card says its number in place of
// its state. ALL, or STATS · ALL, puts the strip back in its own order. (The carousel only: the old grid sorts as it did.)
let _ccSortList = null;
function ccSortStats() {
    if (_ccSortList) return _ccSortList;
    const st = k => a => a.stats ? Math.round(a.stats[k] || 0) : 0;
    const L = [{ id: "health", label: "HEALTH", get: a => Math.round(a.maxHealth || 0) }, { id: "strength", label: "STRENGTH", get: ccStrength },
        { id: "speed", label: "SPEED", get: a => Math.round((a.moveSpeed || 0) * 1000), show: a => typeof cardBattleSpeedTier === "function" ? cardBattleSpeedTier(a) : null },
        { id: "defense", label: "DEFENSE", get: st("defense") }].concat(CC_MORE_STATS.map(([k, label]) => ({ id: k, label, get: st(k) })));
    if (typeof accuracyOf === "function") L.push({ id: "hit", label: "ACCURACY", get: a => accuracyOf(a), show: a => typeof accuracyPct === "function" && accuracyPct(a) !== null ? accuracyPct(a) + "%" : null });
    if (typeof intelligenceOf === "function") L.push({ id: "intel", label: "INTELLIGENCE", get: a => intelligenceOf(a), show: a => typeof intelligencePct === "function" && intelligencePct(a) !== null ? intelligencePct(a) + "%" : null });
    return (_ccSortList = L);
}
function ccSortStat() { return ccFilter && ccFilter.stat && ccCarousel() ? ccSortStats().find(x => x.id === ccFilter.stat) || null : null; }
function _ccStatNum(s, a) { const v = s.get(a); return Number.isFinite(v) ? v : -Infinity; }
function _ccStatText(s, a) { const v = s.show ? s.show(a) : null; return s.label + " " + (v !== null && v !== undefined ? v : Number.isFinite(s.get(a)) ? s.get(a) : "\u2014"); }
// the creature in view stays the same one until it is gone (dead, made again): then the one that is picked on its own (the ring's ROSTER CARD), else the first the strip lists (a squad member first), else anyone
function _ccFocusEnsure() {
    if (_ccFocus === CC_YOU) return _ccFocus;   // (the player's card stays in view until something else is picked)
    const all = ccUnits({});
    if (_ccFocus && all.indexOf(_ccFocus) >= 0) return _ccFocus;
    if (ccGlass()) { _ccFocus = null; _ccPop = false; return null; }   // (THE ROSTER GRID: nobody is picked for you; the grid is the first screen)
    const sel = ccSelectionList().filter(a => all.indexOf(a) >= 0);
    _ccFocus = (sel.length === 1 ? sel[0] : null) || _ccStripUnits()[0] || all.sort(_ccStripSort)[0] || null;
    return _ccFocus;
}
// the next one in the strip's order to the creature in view (`dir` 1), or the one before it (-1), going round; null when it is the only one
function _ccNeighbour(u, dir) {
    const list = _ccStripUnits(), n = list.length, i = list.indexOf(u); if (n < 2) return null;
    return list[i < 0 ? (dir > 0 ? 0 : n - 1) : (i + dir + n) % n];
}
// the strip scrolls only far enough to show the card in view (never the page)
function _ccScrollToFocus() {
    const grid = document.getElementById("ccGrid"), card = !grid ? null : _ccFocus === CC_YOU ? grid.querySelector(".cc-ytile") : _ccFocus && _ccCards.get(_ccFocus); if (!grid || !card || typeof grid.getBoundingClientRect !== "function" || typeof card.getBoundingClientRect !== "function") return;
    const g = grid.getBoundingClientRect(), c = card.getBoundingClientRect();
    if (c.left < g.left + 8) grid.scrollLeft += c.left - g.left - 8; else if (c.right > g.right - 8) grid.scrollLeft += c.right - g.right + 8;
}
function ccFocusSet(u, pop) {
    if (!u || (u !== CC_YOU && u.dead)) return false;
    _ccFocus = u; _ccPop = ccGlass() ? !!pop : false; _ccDD = null; ccRerollArmed = false; if (ccOpenTab) ccRender(); _ccScrollToFocus(); return true;
}
function ccFocusStep(dir) { const nb = _ccNeighbour(_ccFocus, dir); return nb ? ccFocusSet(nb, _ccPop) : false; }
function ccFocusYou() { return ccFocusSet(CC_YOU, true); }
// THE ROSTER GRID's division, and putting the big card away (nobody selected, the grid again)
function ccGroupBy(g) { if (["class", "element", "species"].indexOf(g) < 0) return _ccGroup; _ccGroup = g; if (ccOpenTab) ccRender(); return _ccGroup; }
function ccPopClose() { _ccFocus = null; _ccPop = false; _ccDD = null; if (ccOpenTab) ccRender(); }   // (the strip's first tile: the player's card in view)

// ── THE GLASS ROSTER (the glass look, js/config.js glassOn; the owner, 2026-12-20, "Yes! Looks great", of design/ui-glass/roster-glass.jpg, roster-tap.jpg and roster-drag.jpg; then, of the column and the cards: "This column
// needs better alignment also let's have the equip cards as full tab/cards above the follower picture", and asked where, "They should be over the picture and they should be small or rectangle") ──
// The carousel in clear glass (game.html "THE GLASS ROSTER"). A follower goes into a squad slot by a drag up from the strip onto the slot, or by a tap on the slot (it waits: PICK A FOLLOWER) and then on the follower
// (js/party.js partyPutInSlot: an open slot takes it, a member in the slot swaps out and holds a room, a member moves and the two trade places). A follower's two equip cards are two small tabs over the foot of its
// picture (_ccEqTabs), its column the rest of its settings. Only in the carousel with the glass look: elsewhere the roster is as it was.
function ccGlass() { return ccCarousel() && typeof glassOn === "function" && glassOn(); }
let _ccArm = -1;   // the squad slot waiting for a follower (a tap on it), -1 when none
let _ccDrag = null, _ccDragEnd = 0;   // the card held ({ u, card, x0, y0, id, on, ghost, slot }), and when the last drag ended (the click that follows it is no tap)
const CC_DRAG = { start: 10, ratio: 1.2, cancel: 14, settle: 350, hold: 220 };   // (hold: ms a finger rests on a grid card before it lifts, so a swipe scrolls)   // (px up before a drag starts, and how much more up than across; px across that leave it to the strip's scroll; ms after a drop when a click is not a tap: the agent's, provisional)
function ccArmed() { return _ccArm; }
// a tap on squad slot `i`: it waits for a follower, or (tapped again) stops waiting. Returns the slot waiting, -1 for none.
function ccArm(i) { _ccArm = Number.isInteger(i) && i >= 0 && i < PARTY.max && _ccArm !== i ? i : -1; if (ccOpenTab) ccRender(); return _ccArm; }
// a follower into slot `i` (the one waiting, or the one it was dropped on); the one put in comes into view
function ccPutInSlot(u, i) {
    if (!u || u === CC_YOU || typeof partyPutInSlot !== "function") return false;
    const ok = partyPutInSlot(u, i); _ccArm = -1;
    if (ok) ccFocusSet(u); else if (ccOpenTab) ccRender();
    return ok;
}
function ccDragJustEnded() { return Date.now() - _ccDragEnd < CC_DRAG.settle; }
// the slots' marks: the one waiting (PICK A FOLLOWER), the one a card is held over (DROP · ITS MEMBER OUT); the strip's squad members dimmed while a slot waits
function _ccGlassMarks(root) {
    const g = ccGlass(); if (!g) _ccArm = -1; else if (_ccArm >= PARTY.max) _ccArm = -1;
    if (root && root.classList) root.classList.toggle("gl-arm", _ccArm >= 0);
    const box = document.getElementById("ccSquadBox"); if (!box || !box.children) return;
    const nm = u => typeof unitTypeLabel === "function" ? unitTypeLabel(u) : "FOLLOWER", D = _ccDrag && _ccDrag.on ? _ccDrag : null;
    for (const el of box.children) {
        if (!el.classList || !el.classList.contains("sb-slot")) continue;
        const i = +el.getAttribute("data-slot"), armed = g && i === _ccArm, over = g && !!D && D.slot === i;
        const t = over ? (el._unit === D.u ? "" : el._unit ? (partyIsMember(D.u) ? "DROP · TRADE PLACES" : "DROP · " + nm(el._unit) + " OUT") : "DROP HERE") : armed ? "PICK A FOLLOWER" : "";
        el.classList.toggle("gl-armed", armed); el.classList.toggle("gl-over", over && !!t);
        if (el.getAttribute("data-gl") !== (t || null)) { if (t) el.setAttribute("data-gl", t); else el.removeAttribute("data-gl"); }
    }
    const hint = document.getElementById("ccSquadHint"); if (hint) { const h = !g ? "SELECT A FOLLOWER BELOW TO ADD, REMOVE OR SWAP IT" : _ccArm >= 0 ? "SLOT " + (_ccArm + 1) + ": TAP A FOLLOWER BELOW · TAP THE SLOT AGAIN TO STOP" : "GRAB A FOLLOWER FROM THE GRID INTO A SLOT \u00b7 TAP ONE FOR ITS BIG CARD"; if (hint.textContent !== h) hint.textContent = h; }
}
// A DRAG UP FROM THE STRIP: a press on a follower's card that goes up (more up than across) lifts it; across, the strip scrolls as ever (game.html: touch-action pan-x on the glass strip's cards)
function _ccDragDown(ev) {
    if (!ccGlass() || _ccDrag || (ev.button !== undefined && ev.button > 0)) return;
    const card = ev.target && ev.target.closest ? ev.target.closest("#ccGrid .cc-card") : null; if (!card || !card._unit || card.classList.contains("cc-rtile")) return;
    _ccDrag = { u: card._unit, card, x0: ev.clientX, y0: ev.clientY, id: ev.pointerId, on: false, ghost: null, slot: -1, hold: ev.pointerType && ev.pointerType !== "mouse" ? setTimeout(() => { if (_ccDrag && !_ccDrag.on) { _ccDrag.held = true; _ccDragMove({ clientX: _ccDrag.x0, clientY: _ccDrag.y0 - CC_DRAG.start - 1, pointerId: _ccDrag.id, cancelable: false }); } }, CC_DRAG.hold) : null };
    window.addEventListener("pointermove", _ccDragMove); window.addEventListener("pointerup", _ccDragUp); window.addEventListener("pointercancel", _ccDragCancel);
}
function _ccDragMove(ev) {
    const D = _ccDrag; if (!D || (D.id !== undefined && ev.pointerId !== D.id)) return;
    const dx = ev.clientX - D.x0, dy = ev.clientY - D.y0;
    if (!D.on) {
        if (D.hold && !D.held) { if (Math.hypot(dx, dy) <= CC_DRAG.cancel) return; if (_ccGridScrolls()) { _ccDragStop(); return; } D.held = true; }   // (a finger that moves at once is scrolling the grid; with every card in sight there is nothing to scroll, so it lifts the card)
        if (Math.abs(dx) > CC_DRAG.cancel && Math.abs(dx) >= Math.abs(dy) && !D.held) { _ccDragStop(); return; }   // (across: the strip's scroll)
        if (!D.held && !(dy < -CC_DRAG.start && Math.abs(dy) > Math.abs(dx) * CC_DRAG.ratio)) return;
        D.on = true; if (typeof sfx === "function") sfx("lift");
        const r = D.card.getBoundingClientRect(), g = D.card.cloneNode(true); g.classList.add("gl-ghost"); g.classList.remove("sel"); g._unit = null; D.card.classList.add("gl-src");   // (the copy first: the card itself dims)
        g.style.width = r.width + "px"; g.style.height = r.height + "px"; D.ox = D.x0 - r.left; D.oy = D.y0 - r.top;
        const src = D.card.querySelector("canvas"), dst = g.querySelector("canvas"); if (src && dst) { try { dst.getContext("2d").drawImage(src, 0, 0); } catch (e) { /* its picture comes back with the next redraw */ } }
        D.tag = _ccEl("span", "gl-tag"); g.appendChild(D.tag);   // (what a drop here does, on the card under the finger: the slot's own label is under it)
        D.ghost = g; (D.card.parentNode || document.body).appendChild(g);   // (in the strip, for its look: fixed, so the strip's scroll does not clip it)
    }
    if (ev.cancelable) ev.preventDefault();
    D.ghost.style.left = (ev.clientX - D.ox) + "px"; D.ghost.style.top = (ev.clientY - D.oy - 14) + "px";
    const at = document.elementFromPoint ? document.elementFromPoint(ev.clientX, ev.clientY) : null, slot = at && at.closest ? at.closest("#ccSquadBox .sb-slot") : null, i = slot ? +slot.getAttribute("data-slot") : -1;
    if (i !== D.slot) { D.slot = i; _ccGlassMarks(document.getElementById("ccRoot")); if (D.tag) D.tag.textContent = slot ? slot.getAttribute("data-gl") || "" : ""; }
}
function _ccGridScrolls() { const g = document.getElementById("ccGrid"); return !!g && g.scrollHeight > g.clientHeight + 2; }
// A FINGER'S DRAG NEVER SCROLLS (as the deck's sheet, js/cardsui.js _cdGdDown): once a card is up, or with nothing to scroll, the browser is kept from taking the finger for a scroll, which would cancel the drag
function _ccDragBlock(ev) { if (_ccDrag && (_ccDrag.on || !_ccGridScrolls()) && ev.cancelable) ev.preventDefault(); }
function _ccDragUp(ev) {
    const D = _ccDrag; if (!D || (D.id !== undefined && ev.pointerId !== D.id)) return;
    const on = D.on, u = D.u, i = D.slot; _ccDragStop();
    if (on) { _ccDragEnd = Date.now(); if (typeof sfx === "function") sfx(i >= 0 ? "modify" : "back"); if (i >= 0) ccPutInSlot(u, i); else if (ccOpenTab) ccRender(); }
}
function _ccDragCancel(ev) { const D = _ccDrag; if (!D || (D.id !== undefined && ev.pointerId !== D.id)) return; const on = D.on; _ccDragStop(); if (on && ccOpenTab) ccRender(); }
function _ccDragStop() {
    const D = _ccDrag; _ccDrag = null; if (D && D.hold) clearTimeout(D.hold);
    window.removeEventListener("pointermove", _ccDragMove); window.removeEventListener("pointerup", _ccDragUp); window.removeEventListener("pointercancel", _ccDragCancel);
    if (!D) return;
    if (D.ghost && D.ghost.parentNode) D.ghost.parentNode.removeChild(D.ghost);
    if (D.card && D.card.classList) D.card.classList.remove("gl-src");
    _ccGlassMarks(document.getElementById("ccRoot"));
}
// ITS TWO EQUIP CARDS, over the foot of its picture: a small tab each, the card's picture (its symbol on its texture), its name and what it does; an open slot a blank tab of the same size. A tap opens the card picker
// for that slot (js/cardsui.js equipFollowerPick), as CARD 1 and CARD 2 in the column did. Made again only when what it shows changes.
function _ccEqTabs(E, f) {
    const show = ccGlass() && !!f && f !== CC_YOU && f.isFollower === true && typeof equipSlots === "function" && typeof equipCard === "function";
    if (E.eq.parentNode && E.eq.parentNode.classList) E.eq.parentNode.classList.toggle("gl-eq", show);   // (its picture made smaller above them: game.html)
    if (!show) { if (E.eqSig !== "") { E.eq.textContent = ""; E.eqSig = ""; } E.eq.style.display = "none"; return; }
    E.eq.style.display = "";
    const hand = typeof equipUsableCards === "function" ? equipUsableCards().filter(c => !c.attack) : [], forGood = typeof equipAllForGood === "function" && equipAllForGood(), worn = equipSlots(f);
    const n = typeof EQUIP !== "undefined" ? EQUIP.followerSlots : 2;
    const sig = _ccUid(f) + "|" + worn.join() + "|" + hand.map(c => c.id).join() + "|" + forGood; if (E.eqSig === sig) return; E.eqSig = sig; E.eq.textContent = "";
    for (let slot = 0; slot < n; slot++) {
        const c = equipCard(worn[slot]), fits = hand.some(h => typeof equipWhyNot !== "function" || !equipWhyNot(f, h.id, slot));
        const off = typeof _cpOff === "function" ? _cpOff(c, fits, hand.length, forGood ? "NO CARDS YET" : "NO CARDS IN YOUR HAND") : null;
        const t = _ccEl("button", "cf-eqtab" + (c ? "" : " empty") + (off ? " off" : "")); t.type = "button"; t.setAttribute("data-slot", String(slot));
        const pic = _ccEl("span", "cf-eqpic"), tx = _ccEl("span", "cf-eqtx");
        tx.appendChild(_ccEl("i", "cf-eqk", "CARD " + (slot + 1) + (c && typeof equipKindLabel === "function" ? " \u00b7 " + equipKindLabel(c) : "")));
        if (c) {
            const col = typeof _cdKindCol === "function" ? _cdKindCol(c) : "#8fe3ff"; t.style.setProperty("--c", col);
            if (typeof cardArtFaceClass === "function" && typeof cardArtMark === "function") cardArtMark(pic, cardArtFaceClass(c));   // (its texture, as on its face: js/cardart.js)
            if (typeof cardIconHas === "function" && cardIconHas(c.id)) pic.innerHTML = cardIconSvg(c.id);
            tx.appendChild(_ccEl("b", "cf-eqn", c.name)); tx.appendChild(_ccEl("span", "cf-eqd", typeof equipShortText === "function" ? equipShortText(c) : c.text || ""));
            t.setAttribute("aria-label", "CARD " + (slot + 1) + " · " + c.name + " · TAP TO CHANGE IT");
        } else {
            pic.textContent = "+"; tx.appendChild(_ccEl("b", "cf-eqn", "EMPTY")); tx.appendChild(_ccEl("span", "cf-eqd", off || "TAP TO PUT A CARD ON"));
            t.setAttribute("aria-label", "CARD " + (slot + 1) + " · EMPTY" + (off ? " · " + off : ""));
        }
        t.appendChild(pic); t.appendChild(tx);
        if (off) t.disabled = true; else _ccClick(t, () => { _ccDD = "card" + slot; if (typeof equipFollowerPick === "function") equipFollowerPick(f, slot); ccRender(); });
        E.eq.appendChild(t);
    }
}

function ccOpen() {
    // The overlay has one page, the ROSTER (the creature cards and the command panel); the callers still say ccOpen("roster"). "command" was a tab of its own (it is the
    // roster's right-hand panel now); "squad" was the old analytics tab, then the ZONES page, which went with the zones.
    if (!ccOpenTab) { _ccFocus = null; _ccPop = false; _ccGroup = "class"; }   // (THE ROSTER GRID opens on nobody, divided by class)
    ccOpenTab = "roster"; ccRerollArmed = false;
    const root = document.getElementById("ccRoot"); if (!root) return;
    root.classList.add("open"); document.body.classList.add("ccOpen");
    clearInterval(_ccTimer); _ccTimer = setInterval(ccRender, CC_REFRESH_MS);
    ccBuildFrame(); ccRender();
}
function ccClose() {
    ccFilter.squad = null;   // (the list of who could fill an open slot is put away with the roster: the next ROSTER shows everyone)
    ccOpenTab = null; ccRerollArmed = false; ccSquadsOpen = false; _ccDD = null; clearInterval(_ccTimer); _ccTimer = 0; _ccArm = -1; if (_ccDrag) _ccDragStop();
    _ccFocus = null; _ccPop = false; _ccSwapSig = ""; _ccFiltSig = ""; _ccGridSig = "";
    const root = document.getElementById("ccRoot"); if (root) root.classList.remove("open");
    if (document.body) document.body.classList.remove("ccOpen");
    _ccCards.clear();
    const grid = document.getElementById("ccGrid"); if (grid) grid.textContent = "";
}
// The roster with this unit picked and its card in view (the long-press ring's ROSTER CARD): the carousel shows it in the middle, the grid scrolls to its card.
function ccShowUnit(u) {
    if (!u || u.dead) return false;
    ccSetSelection([u]); ccOpen();
    if (ccCarousel()) { ccFocusSet(u, true); return true; }
    const card = _ccCards.get(u); if (card && card.scrollIntoView) card.scrollIntoView({ block: "center" });
    return true;
}
function ccToggleOpen() { if (ccOpenTab) ccClose(); else ccOpen(); }   // (the dock's ROSTER button)
// A NEW FOLLOWER (a recruit, an offspring: js/recruit.js recruitDo, js/breeding.js breedStart) comes up in the roster that is open (the owner, 2026-11-09: "whenever I recruit or breed a follower, it should pop up
// in the command window or the roster window rather than having to exit"): the carousel brings its card into view, with its squad buttons under it; the grid and the phone's roster scroll to it. It opens
// nothing: with no roster open, nothing changes. (The SQUAD FULL question that comes first shows over the roster: game.html #partyPick.)
function ccShowNew(f) {
    if (!f || f.dead) return false;
    let shown = false;
    if (ccOpenTab) {
        if (ccCarousel()) shown = ccFocusSet(f, true);
        else { ccRender(); const card = _ccCards.get(f); if (card && card.scrollIntoView) card.scrollIntoView({ block: "center" }); shown = !!card; }
    }
    if (typeof radialShowNew === "function" && radialShowNew(f)) shown = true;
    return shown;
}

function ccBuildFrame() {
    const root = document.getElementById("ccRoot"); if (!root || root.getAttribute("data-built")) return;
    root.setAttribute("data-built", "1");
    const head = _ccEl("div", "cc-head"); const tb = _ccEl("div", "cc-titlebox"); const ttl = _ccEl("div", "cc-title", "COMMAND CENTER"); ttl.id = "ccTitle"; tb.appendChild(ttl);
    const sum = _ccEl("div", "cc-summary"); sum.id = "ccSummary"; tb.appendChild(sum); head.appendChild(tb);   // the squad at a glance, under the title, on the roster
    // RECRUIT: a follower at the Crystal for RECRUIT_COST shards (js/recruit.js recruitFollower). It dims when the shards are short. (A phone's: the carousel's RECRUIT is the strip's last tile.)
    const rec = _ccEl("button", "cc-recruit"); rec.id = "ccRecruit"; rec.appendChild(_ccEl("span", "cc-rl", "+ RECRUIT")); rec.appendChild(_ccEl("span", "cc-rs", ""));
    _ccClick(rec, () => { recruitDo(); });   // a follower at the Crystal: its type and its element are whatever it turns out to be (js/recruit.js)
    // THE SHARD TOTAL, so a recruit is never a shot in the dark: what you have, what a recruit costs, how many you can afford (red when you cannot afford one)
    const sh = _ccEl("div", "cc-shards"); sh.id = "ccShards"; sh.appendChild(_ccEl("div", "cc-sh-n")); sh.appendChild(_ccEl("div", "cc-sh-c")); head.appendChild(sh);
    head.appendChild(rec);
    const sqb = _ccEl("button", "cc-close cc-sqbtn", "SQUADS"); sqb.id = "ccSquadsBtn"; _ccClick(sqb, () => { ccSquadsOpen = !ccSquadsOpen; ccRender(); }); head.appendChild(sqb);   // (opens YOUR SQUAD, the window below)
    const x = _ccEl("button", "cc-close", "✕ CLOSE"); x.id = "ccClose"; _ccClick(x, ccClose); head.appendChild(x); root.appendChild(head);
    const body = _ccEl("div", "cc-body"); body.id = "ccBody";
    const main = _ccEl("div", "cc-main"); main.id = "ccMain";
    // THE SQUAD BOX (the facility; js/party.js partyBoxRender): the squad's three cards at the top of the roster, so the whole squad is in view without opening SQUADS
    const sqx = _ccEl("div", "cc-sqbox"); sqx.id = "ccSquadBoxWrap"; const sqh = _ccEl("div", "cc-sqbox-h"); const sqc = _ccEl("span", null, "YOUR SQUAD"); sqc.id = "ccSquadCount"; sqh.appendChild(sqc); sqh.appendChild(_ccEl("i", null, "SELECT A FOLLOWER BELOW TO ADD, REMOVE OR SWAP IT")); sqh.lastChild.id = "ccSquadHint"; sqx.appendChild(sqh);
    const sqr = _ccEl("div", "cc-sqbox-row"), sqb2 = _ccEl("div"); sqb2.id = "ccSquadBox"; sqr.appendChild(sqb2);
    const dis = _ccEl("button", "cc-disband", "DISBAND"); dis.id = "ccDisband"; _ccClick(dis, () => { if (typeof partyDisband === "function") partyDisband(); ccRender(); }); sqr.appendChild(dis);   // (the carousel's: every member holds the room it is in; the squad's slots are empty)
    sqx.appendChild(sqr); main.appendChild(sqx);
    const foc = _ccEl("div", "cc-focus"); foc.id = "ccFocus"; main.appendChild(foc);   // THE CAROUSEL: the creature in view, big (js/commandcenter.js ccCarousel)
    main.appendChild(_ccEl("div", "cc-filters")); main.lastChild.id = "ccFilters";
    const grid = _ccEl("div", "cc-grid"); grid.id = "ccGrid"; main.appendChild(grid);
    grid.addEventListener("touchmove", _ccDragBlock, { passive: false });   // (on from the start: Safari heeds only a listener there when the touch began)
    grid.addEventListener("pointerdown", _ccDragDown);   // (THE GLASS ROSTER: a card dragged up into a squad slot)
    grid.addEventListener("scroll", _ccStripEdges, { passive: true });   // (THE GLASS ROSTER: the strip's ends fade where more cards are hidden)
    for (const id of ["ccSidePane", "ccStripPane"]) { const p = _ccEl("div", "cc-glpane"); p.id = id; main.insertBefore(p, main.firstChild); }   // (the glass panes behind the column and the strip, which scroll: game.html "THE GLASS ROSTER")
    const swp = _ccEl("div", "cc-swap"); swp.id = "ccSwap"; main.appendChild(swp);
    const popb = _ccEl("div", "cc-popback"); popb.id = "ccPopBack"; _ccClick(popb, () => ccPopClose()); root.appendChild(popb);   // (THE ROSTER GRID: tap outside the big card to put it away)   // THE CAROUSEL: add it to the squad, swap it in for one of the three, or take it out
    body.appendChild(main);
    const side = _ccEl("div", "cc-side"); side.id = "ccSide"; body.appendChild(side);
    root.appendChild(body);
    // THE SQUADS WINDOW: YOUR SQUAD (js/party.js; drawn by _ccDrawYourSquad), over the roster, so the squad's cards and its orders are not crammed into the card area
    const win = _ccEl("div", "cc-sqwin"); win.id = "ccSquadWin"; const card = _ccEl("div", "cc-sqcard yours"); const hd = _ccEl("div", "cc-sqhead"); const sqt = _ccEl("div", "cc-sel-title", "YOUR SQUAD"); sqt.id = "ccSquadTitle"; hd.appendChild(sqt);
    const xs = _ccEl("button", "cc-close", "✕ BACK TO ROSTER"); _ccClick(xs, () => { ccSquadsOpen = false; ccRender(); }); hd.appendChild(xs); card.appendChild(hd);
    const sb = _ccEl("div", "cc-sqbody"); sb.id = "ccSquadBody"; card.appendChild(sb); win.appendChild(card); root.appendChild(win);
    window.addEventListener("keydown", e => {
        if (!e || !ccOpenTab) return;
        if (e.key === "Escape") { if (typeof cardPickIsOpen === "function" && cardPickIsOpen()) cardPickClose(); else if (_ccArm >= 0) ccArm(-1); else if (_ccPop) ccPopClose(); else if (ccSquadsOpen) { ccSquadsOpen = false; ccRender(); } else ccClose(); }   // (the card picker first)
        else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !ccSquadsOpen && ccCarousel() && !document.getElementById("unitInfo")) ccFocusStep(e.key === "ArrowRight" ? 1 : -1);   // (the arrows walk the roster)
    });
}

// An OPEN SLOT (in the roster's squad box, or on the bar over the dock) lists the followers that could fill it: the roster, filtered to NOT IN SQUAD, with nothing selected, so that the next tap picks exactly one.
function ccShowCandidates() {
    const car = ccCarousel();
    if (!car) ccClearSelection();   // (a phone: nothing selected, so the next tap picks exactly one)
    ccFilter = { element: null, role: null, kind: null, squad: "out", species: null };   // (the squad filter has no button since build 2026-11-07gg: only an OPEN SLOT sets it, ALL clears it)
    if (!ccOpenTab) ccOpen();
    if (car) { const first = ccUnits({ squad: "out" }).sort(_ccStripSort)[0]; if (first) _ccFocus = first; }   // (the carousel puts the first of them in view, ADD TO SQUAD is for it; looking does not change the pick the orders follow)
    ccRender();
}

// A chip / button factory for the panels.
function _ccBtn(label, col, on, fn, cls, sub) {
    const b = _ccEl("button", "cc-btn" + (on === true ? " on" : on === "mixed" ? " mix" : "") + (cls ? " " + cls : ""));
    b.style.setProperty("--c", col || "#19e6c1"); b.appendChild(_ccEl("span", "cc-bl", label)); if (sub) b.appendChild(_ccEl("span", "cc-bs", sub));
    _ccClick(b, () => { fn(); ccRender(); }); return b;
}

function ccRender() {
    const root = document.getElementById("ccRoot"); if (!root || !ccOpenTab) return;
    ccPrune();
    const car = ccCarousel();   // the carousel: the header's slab buttons and the one-creature layout (a phone keeps the grid of cards and the side panel)
    if (root.classList) { root.classList.toggle("slabs", car); root.classList.toggle("carousel", car); }
    if (car) _ccFocusEnsure();
    const gl = car && ccGlass();   // (THE ROSTER GRID in glass; ?glass=off keeps the carousel)
    const rec = document.getElementById("ccRecruit");
    const shp = document.getElementById("ccShards"); if (shp) ccShardsUpdate(shp, car);
    if (rec) { rec.style.display = ccOpenTab === "roster" && (!car || gl) ? "" : "none"; const cost = typeof recruitPrice === "function" ? recruitPrice() : typeof RECRUIT_COST !== "undefined" ? RECRUIT_COST : 30, can = shardCount >= cost; rec.classList.toggle("dim", !can); const rs = rec.querySelector(".cc-rs"); const rt = cost ? "\u25c6" + cost : "FREE"; if (rs && rs.textContent !== rt) { rs.textContent = rt; if (gl && typeof shardMarks === "function") shardMarks(rs); }
        const rl = rec.querySelector(".cc-rl"); if (rl && gl && !rl._gem && typeof iconSVG === "function") { rl._gem = true; rl.innerHTML = iconSVG("recruit", "#4dffa6", 22) + "RECRUIT"; } }   // (FREE: the tutorial's first recruit, js/clone.js recruitFreeNow)   // (the roster grid's RECRUIT is this header button, beside the shards, the owner 2026-12-23: not isolated on the little bar with the player icon, which is gone from the grid; the ?glass=off carousel keeps its strip tile)
    const sum = document.getElementById("ccSummary");
    if (sum) sum.textContent = "SQUAD " + partyMembers().length + "/" + PARTY.max + " \u00b7 " + partyPosted().length + " POSTED \u00b7 " + radialSquadStats().total + " UNITS";   // (how full the squad is, who holds rooms, how many followers there are)
    // THE GLASS ROSTER has no SQUADS button and no bar at the foot (the owner, 2026-12-20, of both: "Remove these, no purpose"): the squad's slots on top show the squad, take a follower by a drag or a
    // tap, and its ✕ takes one out, which is all the SQUADS window (YOUR SQUAD) and the bar (ADD, SWAP ... IN FOR, REMOVE FROM SQUAD) did. The look before it keeps both (?glass=off).
    if (gl) ccSquadsOpen = false;
    if (root.classList) { root.classList.toggle("rostergrid", gl); root.classList.toggle("cc-pop", gl && _ccPop && !!_ccFocus); }
    const sqBtn = document.getElementById("ccSquadsBtn"); if (sqBtn) { sqBtn.classList.toggle("on", ccSquadsOpen); sqBtn.style.display = gl ? "none" : ""; }
    partyBoxRender(); _ccGlassMarks(root); { const c = document.getElementById("ccSquadCount"); if (c) c.textContent = "YOUR SQUAD \u00b7 " + partyMembers().length + " / " + PARTY.max; const dis = document.getElementById("ccDisband"); if (dis) dis.disabled = !partyMembers().length; }   // (the squad box: the squad at a glance, js/party.js)
    const sqWin = document.getElementById("ccSquadWin"); if (sqWin) {
        sqWin.style.display = ccSquadsOpen ? "flex" : "none";
        const body = document.getElementById("ccSquadBody");
        if (ccSquadsOpen && body) { const sg = _ccSqSig() + "|" + squadMode + "|" + (typeof player !== "undefined" ? player.selectedElement : ""); if (sg !== _ccSqWinSig || !body.firstChild) { _ccSqWinSig = sg; const keep = body.scrollTop; body.textContent = ""; try { _ccDrawYourSquad(body); } catch (e) { /* never take the game down */ } body.scrollTop = keep; } }
        else _ccSqWinSig = "";
    }
    const filters = document.getElementById("ccFilters"), grid = document.getElementById("ccGrid"), side = document.getElementById("ccSide"), foc = document.getElementById("ccFocus"), swp = document.getElementById("ccSwap");
    if (!filters || !grid || !side) return;
    grid.style.display = car && !gl ? "flex" : gl ? "grid" : "block"; filters.style.display = "flex"; side.style.display = gl && !_ccPop ? "none" : "flex";
    if (foc) foc.style.display = car && (!gl || _ccPop) ? "flex" : "none"; if (swp) swp.style.display = car && !gl ? "flex" : "none";
    _ccDrawFilters(filters); _ccDrawGrid(grid); _ccStripEdges(); if (car && (!gl || _ccPop)) { try { _ccFocusDraw(foc); if (!gl) _ccSwapDraw(swp); } catch (e) { /* never take the game down */ } }
    { const sg = _ccSideSigNow(); if (sg !== _ccSideSig || !side.firstChild) { _ccSideSig = sg; const keep = side.scrollTop; try { if (car) _ccDrawSettings(side); else _ccDrawSide(side); if (gl && typeof shardMarks === "function") shardMarks(side); } catch (e) {} side.scrollTop = keep; } }
}
function ccFocusUnit() { return _ccFocus; }   // (the squad box lights the slot of the creature in view: js/party.js)

let _ccFiltDD = null;   // the filter drop-down that is open (CLASS, ELEMENT or SPECIES), null when none
function _ccDrawFilters(box) {
    // redrawn only when the filters change (a redraw under a finger loses the tap)
    // The owner, 2026-11-07: "Drop-down menu for the different classes elements species no need for squad filter. Clones is OK. If is the current class grade out if otherwise":
    // ALL, then CLASS, ELEMENT and SPECIES as drop-downs (each with ALL at its head). (CLONES went with the clones on 2026-12-11.)
    // IN SQUAD and NOT IN SQUAD are gone; an OPEN SLOT still lists who is not in the squad, and ALL clears that.
    const unlocked = typeof unlockedElements !== "undefined" ? unlockedElements : new Set(), car = ccCarousel();
    const owned = typeof elementsOwned === "function" ? elementsOwned() : [...unlocked];   // (BLOOM once one of yours is: js/config.js)
    const sg = JSON.stringify(ccFilter) + "|" + unlocked.size + "|" + owned.join() + "|" + car + "|" + _ccFiltDD + "|" + _ccGroup + "|" + ccGlass(); if (sg === _ccFiltSig && box.firstChild) return; _ccFiltSig = sg;
    box.textContent = "";
    const add = (label, col, on, fn) => box.appendChild(_ccBtn(label, col, on, fn, "small"));
    const gap = () => { if (car && box.lastChild && box.lastChild.classList) box.lastChild.classList.add("sep"); };   // (the carousel sets the groups apart)
    add("ALL", "#19e6c1", !ccFilter.element && !ccFilter.role && !ccFilter.kind && !ccFilter.squad && !ccFilter.species && !ccFilter.stat, () => { ccFilter = { element: null, role: null, kind: null, squad: null, species: null, stat: null }; _ccFiltDD = null; }); gap();
    const dd = (key, title, list, cur, set) => {
        const pick = list.find(o => o.id === cur), open = _ccFiltDD === key, w = _ccEl("span", "cc-fdd" + (open ? " open" : ""));
        const b = _ccBtn(title + " \u00b7 " + (pick ? pick.label : "ALL"), pick ? pick.col : "#8aa0c8", !!pick, () => { _ccFiltDD = open ? null : key; }, "small");
        b.setAttribute("data-dd", key); b.appendChild(_ccEl("span", "cc-fa", open ? "\u25b4" : "\u25be")); w.appendChild(b);
        if (open) { const L = _ccEl("div", "cc-fdd-list"); [{ id: null, label: "ALL", col: "#19e6c1" }].concat(list).forEach(o => L.appendChild(_ccBtn(o.label, o.col, cur === o.id, () => { set(o.id); _ccFiltDD = null; }, "small"))); w.appendChild(L); }
        box.appendChild(w);
    };
    dd("class", "CLASS", ATTACK_STYLES.map(x => ({ id: x.id, label: x.label, col: x.col })), ccFilter.role, v => { ccFilter.role = v; });
    dd("element", "ELEMENT", (typeof ELEMENTS !== "undefined" ? ELEMENTS : []).filter(el => owned.indexOf(el.id) >= 0).map(el => ({ id: el.id, label: el.label, col: el.color })), ccFilter.element, v => { ccFilter.element = v; });
    const spCol = typeof CARD_ART !== "undefined" && CARD_ART.species ? CARD_ART.species : {};
    dd("species", "SPECIES", (typeof EQUIP_SUBCLASSES !== "undefined" ? EQUIP_SUBCLASSES : []).map(s => ({ id: s.id, label: s.label, col: spCol[s.id] || "#cfd6dd" })), ccFilter.species, v => { ccFilter.species = v; });
    if (car && ccGlass()) {   // (THE ROSTER GRID: how the middle is divided; the filters above still narrow it)
        const lab = _ccEl("span", "cc-grouplab", "GROUP BY"); box.appendChild(lab);
        [["class", "CLASS", "#ff8a5c"], ["element", "ELEMENT", "#19e6c1"], ["species", "SPECIES", "#c79bff"]].forEach(([g, t, c]) => { const b = _ccBtn(t, c, _ccGroup === g, () => ccGroupBy(g), "small cc-groupbtn"); b.setAttribute("data-group", g); box.appendChild(b); });
    }
    if (car) dd("stat", "STATS", ccSortStats().map(x => ({ id: x.id, label: x.label, col: "#ffd23f" })), ccFilter.stat || null, v => { ccFilter.stat = v; });   // (THE STATS SORT: highest first)
    gap();
    gap();
    if (car) return;   // (the carousel picks one creature at a time: no SELECT SHOWN, no CLEAR)
    const sp = _ccEl("span", "cc-spacer"); box.appendChild(sp);
    box.appendChild(_ccBtn("SELECT SHOWN", "#ffe733", false, () => ccSetSelection(ccUnits(ccFilter)), "small"));
    box.appendChild(_ccBtn("CLEAR", "#ff4a1c", false, () => ccClearSelection(), "small"));
}

let _ccGridSig = "";
// THE ROSTER GRID's divisions: the followers shown, split and ordered. Class (Brawler/Mage/Technician), element, or species (an unevolved follower has none yet).
function ccGroups(rows) {
    const by = (defs, keyOf) => defs.map(d => ({ ...d, rows: rows.filter(r => keyOf(r.unit) === d.id) })).filter(g => g.rows.length);
    if (_ccGroup === "element") return by((typeof ELEMENTS !== "undefined" ? ELEMENTS : []).map(e => ({ id: e.id, label: e.label, col: e.color })), u => u.element);
    if (_ccGroup === "species") {
        const spCol = typeof CARD_ART !== "undefined" && CARD_ART.species ? CARD_ART.species : {};
        const defs = (typeof EQUIP_SUBCLASSES !== "undefined" ? EQUIP_SUBCLASSES : []).map(x => ({ id: x.id, label: x.label, col: spCol[x.id] || "#cfd6dd" }));
        defs.push({ id: null, label: "NOT EVOLVED YET", col: "#8aa0c8" });
        return by(defs, u => typeof equipSubclassOf === "function" ? equipSubclassOf(u) : null);
    }
    return by(ATTACK_STYLES.map(x => ({ id: x.id, label: x.label + "S", col: x.col })), u => ATTACK_STYLES.some(x => x.id === u.role) ? u.role : "brawler");
}
// THE GRID FITS THE TOP ELEMENTS (owner 2026-12-24, of sv: "make it fit the top elements so the menu doesn't appear smaller than them"):
// the pane is ALWAYS the full command-center width (header/squad/filter row width), never a smaller box under them. Cards stretch
// proportionately to fill that width exactly (1fr columns), height adjusts to the room, content scales with the card (cqh in CSS),
// little white space, no empty interior. Too-big roster: smallest tiles, invisible scroll.
let _ccFitSig = "";
function _ccGridFit(grid, groups) {
    const body = document.getElementById("ccBody"), sq = document.getElementById("ccSquadBoxWrap"), fl = document.getElementById("ccFilters");
    const W = body && body.clientWidth ? body.clientWidth - 20 : grid.clientWidth || 0;
    const H = body && body.clientHeight && sq && fl ? body.clientHeight - sq.offsetHeight - fl.offsetHeight - 32 : grid.clientHeight || 0;
    if (!W || !H) return;
    const padX = 16, padY = 28, innerW = W - padX * 2, innerH = H - padY;
    let best = null;
    if (groups.length) for (let gcols = 1; gcols <= 4 && gcols <= groups.length; gcols++) for (let cols = 1; cols <= 7; cols++) {
        const gap = 10, ggap = 14, head = 30, rowGap = 12;
        const tileW = (innerW - (gcols - 1) * ggap - gcols * (cols - 1) * gap) / (gcols * cols);   // exact fill of the full width
        if (tileW < 218 || tileW > 460) continue;
        // rows per stacked chunk of sections; height that fits the room
        let chunks = [];
        for (let i = 0; i < groups.length; i += gcols) {
            let rows = 0; for (let j = i; j < Math.min(i + gcols, groups.length); j++) rows = Math.max(rows, Math.ceil(groups[j].rows.length / cols));
            chunks.push(rows);
        }
        const rowTotal = chunks.reduce((a, b) => a + b, 0), fixed = chunks.length * head + (chunks.length - 1) * rowGap + chunks.reduce((a, r) => a + (r - 1) * gap, 0);
        const maxH = (innerH - fixed) / rowTotal;
        if (maxH < 104) continue;
        const tileH = Math.round(Math.min(tileW / 2.35, maxH, 176));
        if (tileH < 104) continue;
        const total = fixed + rowTotal * tileH;
        let empty = 0; for (const g of groups) empty += Math.ceil(g.rows.length / cols) * cols - g.rows.length;
        const aspect = tileW / tileH;
        // proportionate cards first (aspect ~2.35), few empty slots, height well used but pane may end above the room's foot
        const score = -Math.abs(aspect - 2.35) * 150 - empty * 95 - Math.max(0, innerH - total) * 0.22 - Math.abs(tileW - 330) * 0.18;
        if (!best || score > best.score) best = { score, gcols, cols, tileW: Math.round(tileW), tileH, s: tileH / 124, winW: W, winH: total + padY, scroll: false };
    }
    if (!best) {
        let cols = 7; while (cols > 1 && (innerW - (cols - 1) * 10) / cols < 218) cols--;
        const tileW = Math.floor((innerW - (cols - 1) * 10) / cols);
        best = { gcols: 1, cols, tileW, tileH: 112, s: 112 / 124, winW: W, winH: H, scroll: !!groups.length };
    }
    const s = best.s, vars = {
        "--rg-gcols": best.gcols, "--rg-cols": best.cols, "--rg-w": best.tileW + "px", "--rg-h": best.tileH + "px", "--rg-s": s.toFixed(3),
        "--rg-gap": "10px", "--rg-ggap": "14px",
        "--rg-head": "18px", "--rg-thumb": Math.round(best.tileH) + "px",
        "--rg-name": "19px", "--rg-eqh": "26px",
        "--rg-cls": Math.round(24 * Math.max(0.85, Math.min(1.3, s))) + "px",
    };
    const sig = W + "x" + H + "|" + groups.map(g => g.rows.length).join(",") + "|" + JSON.stringify(vars) + "|" + best.winW + "x" + best.winH;
    if (sig === _ccFitSig) return; _ccFitSig = sig;
    for (const k in vars) grid.style.setProperty(k, String(vars[k]));
    grid.style.width = best.winW + "px"; grid.style.height = best.winH + "px";
    grid.classList.toggle("rg-scroll", best.scroll);
    grid.querySelectorAll(".cc-group-cards").forEach(cards => { for (let i = 0; i < cards.children.length; i++) cards.children[i].style.gridColumn = ""; });
    const pane = document.getElementById("ccStripPane"); if (pane) { pane.style.width = best.winW + "px"; pane.style.height = best.winH + "px"; }
    grid.setAttribute("data-fit", best.gcols + "x" + best.cols + "@" + best.tileW + "x" + best.tileH);
}
function _ccDrawGrid(grid) {
    const car = ccCarousel(), gl = car && ccGlass(), rows = car ? _ccStripUnits().map(ccRow) : ccUnits(ccFilter).map(ccRow).sort((a, b) => (b.evolved - a.evolved) || (b.level - a.level));
    if (car) for (const r of rows) r.selected = r.unit === _ccFocus && (!gl || _ccPop);   // (the card lit is the one pulled up; at first, none)
    const keep = new Set(rows.map(r => r.unit));
    for (const [u, el] of _ccCards) if (!keep.has(u)) { el.remove(); _ccCards.delete(u); }
    const tile = car && !gl ? _ccRecruitTile(grid) : null; if (!car || gl) { const t = grid.querySelector(".cc-rtile"); if (t) t.remove(); }   // (the grid's RECRUIT is the header button)
    const you = car && !gl ? _ccYouTile(grid) : null; if (!car || gl) { const t = grid.querySelector(".cc-ytile"); if (t) t.remove(); }   // (no player icon in the grid, the owner 2026-12-23; the carousel keeps YOU)
    if (gl) {   // THE ROSTER GRID: sections in the middle, each a header and its cards, nothing else
        const groups = ccGroups(rows);
        const sig = _ccGroup + "|" + groups.map(g => g.label + ":" + g.rows.map(r => _ccUid(r.unit)).join(",")).join("|");
        if (sig !== _ccGridSig) {
            _ccGridSig = sig; grid.textContent = "";
            if (!groups.length) grid.appendChild(_ccEl("div", "cc-empty", "NOBODY HERE: TAP + RECRUIT ABOVE TO CALL A FOLLOWER"));
            groups.forEach(g => {
                const sec = _ccEl("div", "cc-group"); sec.style.setProperty("--c", g.col);
                const h = _ccEl("div", "cc-group-h"); h.title = g.label + " · " + g.rows.length + (g.rows.length === 1 ? " FOLLOWER" : " FOLLOWERS"); { const u0 = g.rows[0] && g.rows[0].unit, gi = !u0 ? "" : _ccGroup === "class" ? _ccClassGem(u0.role, 24) : _ccGroup === "element" ? _ccElGem(u0.element, 24) : ""; if (gi) { const ig = _ccEl("i", "ccg-h"); ig.innerHTML = gi; h.appendChild(ig); } }
                h.appendChild(_ccEl("b", null, g.label)); h.appendChild(_ccEl("span", null, String(g.rows.length))); sec.appendChild(h);   // the count alone: "TECHNICIANS 1 FOLLOWER" is wider than a tile and pushed past the pane's edge
                const cards = _ccEl("div", "cc-group-cards");
                g.rows.forEach(r => { let card = _ccCards.get(r.unit); if (!card) { card = _ccMakeCard(r); _ccCards.set(r.unit, card); } cards.appendChild(card); });
                sec.appendChild(cards); grid.appendChild(sec);
            });
            grid.scrollTop = 0;
        }
        _ccGridFit(grid, groups);
        rows.forEach(r => { const card = _ccCards.get(r.unit); if (card) _ccUpdateCard(card, r); });
        return;
    }
    _ccGridSig = "";
    if (you && grid.firstChild !== you && typeof grid.insertBefore === "function") grid.insertBefore(you, grid.firstChild);   // (YOU is the strip's first tile: the creatures follow it)
    let prev = you;
    rows.forEach(r => {
        let card = _ccCards.get(r.unit);
        if (!card) { card = _ccMakeCard(r); _ccCards.set(r.unit, card); }
        const want = prev ? prev.nextSibling : grid.firstChild;
        if (card !== want) grid.insertBefore(card, want);
        _ccUpdateCard(card, r);
        prev = card;
    });
    if (tile && grid.lastChild !== tile) grid.appendChild(tile);   // (RECRUIT is the strip's last tile)
    if (!rows.length && !car) { if (!grid.querySelector(".cc-empty")) grid.appendChild(_ccEl("div", "cc-empty", "NOBODY HERE: TAP + RECRUIT ABOVE TO CALL A FOLLOWER")); }
    else { const e = grid.querySelector(".cc-empty"); if (e) e.remove(); }
}
// THE CAROUSEL'S RECRUIT: the strip's last tile (the carousel has no recruit button at the top). A follower at the Crystal for RECRUIT_COST shards, as the + RECRUIT button's: its type and element are whatever it turns out to be (js/recruit.js). The new one is put in view.
function _ccRecruitTile(grid) {
    let t = grid.querySelector(".cc-rtile");
    if (!t) {
        t = _ccEl("div", "cc-card cc-rtile"); t.appendChild(_ccEl("div", "cc-rt-p", "+")); t.appendChild(_ccEl("div", "cc-rt-t")); t.appendChild(_ccEl("div", "cc-rt-s"));
        _ccClick(t, () => { const had = new Set(ccUnits({})); if (typeof recruitDo === "function") recruitDo(); _ccArm = -1; const fresh = ccUnits({}).filter(u => !had.has(u)); if (fresh.length === 1) ccFocusSet(fresh[0], true); });
    }
    const cost = typeof recruitPrice === "function" ? recruitPrice() : typeof RECRUIT_COST !== "undefined" ? RECRUIT_COST : 30, have = typeof shardCount !== "undefined" ? shardCount : 0, can = have >= cost;
    t.classList.toggle("dim", !can);
    const a = t.querySelector(".cc-rt-t"), b = t.querySelector(".cc-rt-s"), ta = cost ? "RECRUIT ◆" + cost : "RECRUIT FREE", tb = !cost ? "YOUR FIRST IS FREE" : can ? Math.floor(have / cost) + " AFFORDABLE" : "NEED " + (cost - have) + " MORE";   // (the tutorial's first recruit: js/clone.js recruitFreeNow)
    if (a.textContent !== ta) a.textContent = ta; if (b.textContent !== tb) b.textContent = tb;
    return t;
}
// THE CAROUSEL'S YOU (build 2026-11-01l): the strip's first tile, the player's icon (its own picture, YOU, its two cards as two small plates: gold with a card in it, dashed without; its class in its tooltip). A tap puts the
// player's card in view. It is not a .cc-card: the strip's creature cards are counted and walked without it. It is narrow, so the creatures' cards keep the room for their names.
function _ccYouTile(grid) {
    let t = grid.querySelector(".cc-ytile");
    if (!t) {
        t = _ccEl("button", "cc-ytile"); t.type = "button"; t.setAttribute("aria-label", "YOU · YOUR CARD AND YOUR TWO CARD SLOTS");
        const cv = _ccEl("canvas", "cc-ythumb"); cv.width = cv.height = 72; t.appendChild(cv);
        t.appendChild(_ccEl("span", "cc-yname", "YOU")); t.appendChild(_ccEl("span", "cc-ysub")); t.appendChild(_ccEl("span", "cc-ypips"));
        _ccClick(t, () => { _ccArm = -1; ccFocusYou(); });
    }
    const on = _ccFocus === CC_YOU, cls = typeof playerClass === "function" ? playerClass() : null, sub = cls ? cls.name : "THE PLAYER";
    t.classList.toggle("sel", on); t.setAttribute("aria-pressed", on ? "true" : "false");
    const s = t.querySelector(".cc-ysub"); if (s && s.textContent !== sub) s.textContent = sub;
    const worn = typeof equipPlayer !== "undefined" ? equipPlayer.slice(0, typeof EQUIP !== "undefined" ? EQUIP.playerSlots : 2) : [], sig = worn.join(","), pips = t.querySelector(".cc-ypips"), nameOf = id => { const c = id && typeof equipCard === "function" ? equipCard(id) : null; return c ? c.name : ""; };
    if (pips && pips._sig !== sig) { pips._sig = sig; pips.textContent = ""; worn.forEach(id => { const n = nameOf(id), p = _ccEl("i", n ? "on" : ""); if (n) p.title = n; pips.appendChild(p); }); t._worn = worn.map(id => nameOf(id) || "EMPTY").join(" · "); }
    { const tt = "YOU · " + sub + " · " + (t._worn || ""); if (t.title !== tt) t.title = tt; }   // (the tooltip: the class, and the two cards worn)
    if (!t._done) { const cv = t.querySelector(".cc-ythumb"); t._done = cv ? _ccYouThumb(cv) : false; }   // (the player's sheet may still be arriving: drawn again until it has)
    return t;
}
// the player's picture (the 3D cube facing you, js/hdsprites.js), drawn on a canvas; false while its sheet has not arrived (a gold disc stands in, and it is drawn again on the next redraw)
function _ccYouThumb(cv) {
    const g = cv && cv.getContext && cv.getContext("2d"); if (!g) return false; g.clearRect(0, 0, cv.width, cv.height);
    const img = typeof _hdImg === "function" ? _hdImg("player") : null;
    if (img && typeof _hdBlit === "function" && typeof HD_BOX !== "undefined") {   // (its cell, HD_BOX.player in js/hdsprites.js, scaled to 86% of the canvas, its top 5% down)
        try { const W = cv.width, H = cv.height, B = HD_BOX.player, s = H * 0.86 / B.ch, ay = H * 0.05 + (B.ay - B.oy) * s; g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(W / 2, ay - 12 * s, W * 0.24, H * 0.06, 0, 0, Math.PI * 2); g.fill(); _hdBlit(g, img, HD_BOX.player, 0, typeof hdRow === "function" ? hdRow(1, 1) : 1, W / 2, ay, s); return true; } catch (e) { /* the disc below */ }
    }
    const k = cv.width / 72, gr = typeof g.createRadialGradient === "function" ? g.createRadialGradient(30 * k, 30 * k, 1, 36 * k, 38 * k, 26 * k) : null;
    if (gr) { gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.4, "#ffe733"); gr.addColorStop(1, "rgba(0,0,0,0.55)"); g.fillStyle = gr; } else g.fillStyle = "#ffe733";
    g.beginPath(); g.arc(36 * k, 38 * k, 22 * k, 0, Math.PI * 2); g.fill(); return false;
}
function _ccMakeCard(r) {
    const card = _ccEl("div", "cc-card"); card._unit = r.unit;
    const cv = _ccEl("canvas", "cc-thumb"); cv.width = 160; cv.height = 160; card.appendChild(cv); card._cv = cv;
    const mid = _ccEl("div", "cc-mid");
    mid.appendChild(_ccEl("div", "cc-name")); mid.appendChild(_ccEl("div", "cc-sub")); mid.appendChild(_ccEl("div", "cc-status"));
    const bar = _ccEl("div", "cc-bar"); bar.appendChild(_ccEl("i")); bar.appendChild(_ccEl("em", "cc-hpn")); mid.appendChild(bar);   // its health: a mini bar with the numbers in it (12/20), yellow under half, red under a quarter (the owner, 2026-11-01)
    const xp = _ccEl("div", "cc-xp"); xp.appendChild(_ccEl("i")); mid.appendChild(xp);   // and, thin under it, its XP through its level (a clone has none)
    mid.appendChild(_ccEl("div", "cc-tags")); mid.appendChild(_ccEl("div", "cc-eq")); card.appendChild(mid);   // (cc-eq: its equip cards, THE GLASS ROSTER's strip)
    card.appendChild(_ccEl("span", "cc-cls"));   // (its class's icon, top right: THE GLASS ROSTER's strip)
    card.appendChild(_ccEl("div", "cc-tick", "✓")); card.appendChild(_ccEl("div", "cc-no"));   // (cc-no: the slot number of a squad member, in the carousel's strip)
    // INFO on the card: the glass pop-out with its index (js/unitinfo.js; the owner, 2026-12-23: the index "needs to be found also in the
    // roster in the command center roster"). The INFO button, and a tap on the follower's picture, open it; neither selects the card.
    // NO dice icon on command-center roster cards (owner 2026-12-24: "I do not want the dice icon there") — the die lives
    // inside the creature view (INFO pop-out, js/unitinfo.js) and on the battle roster / mini squad roster (js/cardfan.js).
    const inf = _ccEl("button", "cc-info", "INFO"); inf.setAttribute("aria-label", "Info"); _ccClick(inf, () => { if (typeof unitInfoOpen === "function") unitInfoOpen(r.unit); }); card.appendChild(inf);
    // DICE › (the owner, 2026-12-24 evening: "each of those little grid lines needs to have a way to inspect the dice"): a subtle TEXT button on each
    // grid cell opening that follower's dice-core inspect. Deliberately not a dice icon/badge on the card — earlier the same day he said "I do not want
    // the dice icon there" (above); the die picture itself stays inside the creature view / inspect panel it opens.
    const db = _ccEl("button", "cc-dicebtn", "DICE \u203a"); db.setAttribute("aria-label", "Inspect dice"); _ccClick(db, () => { if (typeof unitInfoOpenDice === "function") unitInfoOpenDice(r.unit); else if (typeof unitInfoOpen === "function") unitInfoOpen(r.unit); }); card.appendChild(db);
    cv.title = "INFO"; _ccClick(cv, () => { if (typeof unitInfoOpen === "function") unitInfoOpen(r.unit); });
    _ccClick(card, () => {
        if (ccDragJustEnded()) return;   // (the click after a drop is not a tap)
        if (ccCarousel() && card.closest && card.closest("#ccGrid")) { if (_ccArm >= 0 && ccGlass()) { if (partyIsMember(r.unit)) { _ccArm = -1; ccFocusSet(r.unit, true); } else ccPutInSlot(r.unit, _ccArm); return; } ccFocusSet(r.unit, true); }   // (THE GLASS ROSTER: a slot waiting takes the follower tapped; a squad member, dimmed, stops the wait)
        else { ccToggle(r.unit); ccRender(); }
    });   // (the carousel's strip puts the creature in view; a card in the SQUADS window, and the grid on a phone, pick it)
    return card;
}
function _ccUpdateCard(card, r) {
    card.style.setProperty("--c", _ccColour(r.element)); card.classList.toggle("sel", r.selected); card.classList.toggle("in-sq", typeof partyIsMember === "function" && partyIsMember(r.unit));
    if (typeof cardArtUnitClass === "function") cardArtMark(card, cardArtUnitClass(r.unit));   // its backdrop: its element's texture under its class's (js/cardart.js)
    const no = card.querySelector(".cc-no"); if (no) { const n = typeof partyIsMember === "function" && partyIsMember(r.unit) && r.unit.partySlot !== undefined ? String(r.unit.partySlot + 1) : ""; if (no.textContent !== n) no.textContent = n; }
    _ccNameSet(card.querySelector(".cc-name"), r.name);
    { const s = card.querySelector(".cc-sub"), hp = Math.max(0, Math.round(r.unit.health || 0)) + "/" + Math.max(1, Math.round(r.unit.maxHealth || 1)), t = _ccElLabel(r.element) + " · LV " + r.level + " · HP " + hp, eg = ccCarousel() ? _ccElGem(r.element, 17) : "";
      if (!eg) { s._sig = null; s.textContent = t; }
      else if (s._sig !== t) { s._sig = t; s.innerHTML = '<span class="ccg-el">' + eg + "<b></b></span><span>LV " + r.level + '</span><span class="ccg-hp">' + _ccGem("heart", "#ff4d6d", 14) + "<b>" + hp + "</b></span>"; s.querySelector("b").textContent = _ccElLabel(r.element); s.setAttribute("aria-label", t); } }   // (in glass its element's gem and a heart, the numbers in white: a colour's name in that colour on dark was hard to read)
    { const bar = card.querySelector(".cc-bar"), u = r.unit, hpN = Math.max(0, Math.round(u.health || 0)), mxN = Math.max(1, Math.round(u.maxHealth || 1)), cls = "cc-bar" + (r.hp > 0.5 ? "" : r.hp > 0.25 ? " mid" : " low");
      bar.querySelector("i").style.width = Math.round(r.hp * 100) + "%"; if (bar.className !== cls) bar.className = cls; const n = bar.querySelector(".cc-hpn"); if (n && n.textContent !== hpN + "/" + mxN) n.textContent = hpN + "/" + mxN;
      const xb = card.querySelector(".cc-xp"), p = xb && typeof xpProgress === "function" ? xpProgress(u) : null;
      if (xb) { xb.style.display = p ? "" : "none"; if (p) { const xw = Math.round(p.frac * 100) + "%", xi = xb.querySelector("i"); if (xi.style.width !== xw) xi.style.width = xw; const tt = "XP " + xpText(p) + (p.evo ? " · " + xpEvoText(p) : ""); if (xb.title !== tt) xb.title = tt; } } }
    const st = card.querySelector(".cc-status"), so = ccSortStat();
    if (st && so) { const t0 = _ccStatText(so, r.unit), t = ccGlass() ? t0.slice(so.label.length + 1) : t0; if (st.textContent !== t) st.textContent = t; st.setAttribute("style", "--c:#ffd23f;"); st.title = t0; }   // (THE STATS SORT: its number, in place of its state; THE GLASS ROSTER's the number alone, by the picture: STATS names the stat)
    else if (st && ccGlass()) { st.textContent = ""; st.setAttribute("style", "display:none;"); }   // (THE GLASS ROSTER leaves out what it is doing, the owner: "remove holding information")
    else if (st) { st.textContent = r.status ? r.status.text + (r.status.room ? " \u00b7 " + r.status.room : "") : ""; st.setAttribute("style", r.status ? "--c:" + r.status.col + ";" : "display:none;"); }   // (a follower holding a room says which)
    _ccStripGlass(card, r);
    const tags = card.querySelector(".cc-tags"), want = [];
    want.push(({ brawler: "BRAWL", sniper: "MAGE", camper: "TECH" })[r.role] || "BRAWL");
    want.push(r.playStyle === "defensive" ? "CAUT" : r.playStyle === "aggressive" ? "RECK" : r.playStyle === "tank" ? "TANK" : "BAL");
    if (typeof partyIsMember === "function" && partyIsMember(r.unit)) want.push("SQUAD");   // (the squad's own tag, js/party.js)
    if (r.unit.post) want.push("POST"); else if (r.holding) want.push("HOLD"); if (r.evolved) want.push("EVOLVED");
    const sig = want.join("|"); if (tags._sig !== sig) { tags._sig = sig; tags.textContent = ""; want.forEach(w => { const G = ccCarousel() && ccGlass() ? CC_STYLE_GEM[w] : null; if (!G) { if (ccCarousel() && ccGlass() && /^(BRAWL|MAGE|TECH)$/.test(w)) return; tags.appendChild(_ccEl("span", "cc-tag " + w.toLowerCase(), w)); return; }
            const e = _ccEl("span", "cc-tag " + w.toLowerCase() + (G[0] ? "" : " bare")); e.innerHTML = _ccGem(G[1], G[2], 14); if (G[0]) e.appendChild(_ccEl("b", null, G[0])); e.title = G[3] || G[0]; e.setAttribute("aria-label", e.title); tags.appendChild(e); }); }   // (in glass a whole word with its icon, not BAL and RECK; no class: its emblem at the top right says it)
    const key = r.unit.evolved + "|" + r.unit.element; if (card._thumbKey !== key) { card._thumbKey = key; _ccThumb(card._cv, r.unit); }
    if (!card._thumbDone) { const d = r.unit.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[r.unit.evolved] : null; if (d && d._img && d._img.complete) { card._thumbDone = true; _ccThumb(card._cv, r.unit); } }
}
// THE GLASS ROSTER's strip card (2026-12-20; the owner, of a strip card, a fist drawn at its top right and three boxes under its health bar: "Make a brawler or follower class icon in the top right remove holding
// information and add equipped cards at the bottom"; then "the new icons for the follower classes does not need to have the color of the element, and these followers don't need to have health bars either"): its class's
// icon at the top right, in white (a Brawler the fist of the basic attack's card, a Mage the rune stone of the Mages' class cards, a Technician the gears of
// theirs: js/cardicons.js), and a small tab for each of its equip card slots under its name (no health bar: game.html) (the card's symbol on its texture, its name in its tooltip: the card is too narrow for the name; an open slot
// dashed, with a +). A tap on the card puts it in view, where its cards' own tabs show the names and change them (_ccEqTabs). Only in glass: the look before it keeps neither. Made again only when what it shows changes.
// THE GLASS GEMS on the roster (js/icons.js; the owner, 2026-12-25: "Give me some juicier icons"), only in glass: a class's emblem in its class's own colour (never the element's: the owner, 2026-12-20), a
// play style's, a stat's; which icon each has is the agent's, PROVISIONAL
const CC_STAT_GEM = { HEALTH: ["heart", "#ff4d6d"], STRENGTH: ["fist", "#ff7a3d"], SPEED: ["wing", "#4dffa6"], DEFENSE: ["shield", "#8fb4ff"], "SP. ATTACK": ["burst", "#ffb03a"], ACCURACY: ["aim", "#5ff0ff"], INTELLIGENCE: ["brain", "#c58bff"], XP: ["up", "#9ca8ff"], EVOLVES: ["star", "#ffd84a"] };
const CC_STYLE_GEM = { TANK: ["TANK", "shield", "#7fb8ff"], CAUT: ["CAUTIOUS", "eye", "#4dffc0"], RECK: ["RECKLESS", "burst", "#ff7a3d"], BAL: ["BALANCED", "scales", "#ffd84a"], SQUAD: ["SQUAD", "squad", "#19e6c1"], POST: ["POSTED", "map", "#8fe3ff"], HOLD: ["HOLDING", "map", "#8fe3ff"], EVOLVED: ["", "star", "#ffd84a", "EVOLVED"] };
function _ccGem(id, col, px) { return ccGlass() && typeof iconSVG === "function" ? iconSVG(id, col, px) : ""; }
function _ccClassGem(role, px) { return typeof CLASS_ICON !== "undefined" ? _ccGem(CLASS_ICON[role] || CLASS_ICON.brawler, typeof CARD_FACE_ROLE !== "undefined" ? CARD_FACE_ROLE[role] || CARD_FACE_ROLE.brawler : "#ff7a4a", px) : ""; }
function _ccElGem(el, px) { return typeof ELEMENT_ICON !== "undefined" ? _ccGem(ELEMENT_ICON[el || "none"] || ELEMENT_ICON.none, el && el !== "none" ? _ccColour(el) : "#b9c8e8", px) : ""; }
const CC_CLASS_ICON = { brawler: ["basic", "BRAWLER"], sniper: ["hearth_sigil", "MAGE"], camper: ["forgemaster", "TECHNICIAN"] };
function _ccStripGlass(card, r) {
    const cls = card.querySelector && card.querySelector(".cc-cls"), eq = card.querySelector && card.querySelector(".cc-eq"); if (!cls || !eq) return;
    const on = ccGlass() && ccCarousel(), f = r.unit;
    if (!on) { if (cls._sig !== "") { cls._sig = ""; cls.innerHTML = ""; } if (eq._sig !== "") { eq._sig = ""; eq.textContent = ""; } return; }
    const ic = CC_CLASS_ICON[f.role] || CC_CLASS_ICON.brawler, csig = ic[0];
    if (cls._sig !== csig) { cls._sig = csig; cls.innerHTML = _ccClassGem(f.role, 34) || (typeof cardIconSvg === "function" ? cardIconSvg(ic[0]) : ""); cls.title = ic[1]; cls.setAttribute("aria-label", ic[1]); }
    const n = typeof EQUIP !== "undefined" ? EQUIP.followerSlots : 2, worn = typeof equipSlots === "function" ? equipSlots(f) : [], sig = worn.slice(0, n).join(",") + "|" + n;
    if (eq._sig === sig) return; eq._sig = sig; eq.textContent = "";
    for (let slot = 0; slot < n; slot++) {
        const c = typeof equipCard === "function" ? equipCard(worn[slot]) : null, t = _ccEl("span", "cc-eqm" + (c ? "" : " empty")), pic = _ccEl("i", "cc-eqi");
        if (c) {
            t.style.setProperty("--c", typeof _cdKindCol === "function" ? _cdKindCol(c) : "#8fe3ff");
            if (typeof cardArtFaceClass === "function" && typeof cardArtMark === "function") cardArtMark(pic, cardArtFaceClass(c));
            if (typeof cardIconHas === "function" && cardIconHas(c.id)) pic.innerHTML = cardIconSvg(c.id);
            t.appendChild(pic); t.title = "CARD " + (slot + 1) + " \u00b7 " + c.name;
        } else { pic.textContent = "+"; t.appendChild(pic); t.title = "CARD " + (slot + 1) + " \u00b7 EMPTY"; }
        t.setAttribute("aria-label", t.title);
        eq.appendChild(t);
    }
}
// AN UNEVOLVED FOLLOWER'S PICTURE (the owner, 2026-12-21: "The icon for unevolved followers is inaccurate. It's a big blurry blob when it should be a nice, cool, mechanical little creature
// that I designed"): its egg, the clear glass egg on its dark metal legs with its element's crystal inside, one still frame facing the camera: its portrait (img/hd/eggpic_<element>.png,
// the same model as its sheet baked at three times the pixels: design/evolutions/eggpics.js); while the portrait loads, the frame of its sheet the game draws it from (js/hdsprites.js).
// NO ELEMENT and an element with no egg of its own the grey crystal, WATER's tinted as the game tints it (HD_EGG_TINT). Every small picture of a follower is drawn here (the roster's
// plates, the squad bar, the member card, the INFO card, the talking box...). Till then a glossy orb in the element's colour, kept now only while neither has loaded (drawn again when one
// comes, unless the canvas has been given another follower meanwhile). As the game draws it on the floor (js/hdsprites.js drawHdEgg): a soft shadow at its feet, and its crystal's glow in its
// element's colour (none with NO ELEMENT, unlit). The facing, the fit, the shadow's and the glow's sizes the agent's, provisional
const CC_EGG_PIC = { row: 1, col: 0, fit: 0.8, wait: 300, tries: 40, ground: [90, 206], core: [90, 86], shadow: [56, 17, 0.5], glow: [34, 0.55] };   // (ground, core: where the feet and the crystal are in a portrait, px; shadow: half its width and height, its darkness; glow: its radius, its strength)
function _ccEggPic(cv, f) {
    if (typeof _hdImg !== "function") return 0;
    const el = f.element, own = typeof HD_ELEMENTS !== "undefined" && HD_ELEMENTS.indexOf(el) >= 0, tint = !own && typeof HD_EGG_TINT !== "undefined" ? HD_EGG_TINT[el] : null, key = own ? el : "neutral";
    const pic = _hdImg("eggpic_" + key), sheet = pic || typeof HD_BOX === "undefined" || !HD_BOX.egg ? null : _hdImg("egg_" + key); if (!pic && !sheet) return 0;
    const g = cv.getContext && cv.getContext("2d"); if (!g) return 0; const B = pic ? { x: 0, y: 0, w: pic.naturalWidth || pic.width, h: pic.naturalHeight || pic.height } : { x: CC_EGG_PIC.col * HD_BOX.egg.cw, y: CC_EGG_PIC.row * HD_BOX.egg.ch, w: HD_BOX.egg.cw, h: HD_BOX.egg.ch };
    const W = cv.width, H = cv.height, k = Math.min(W / B.w, H / B.h) * CC_EGG_PIC.fit;
    g.clearRect(0, 0, W, H); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    const x0 = (W - B.w * k) / 2, y0 = (H - B.h * k) / 2, P = CC_EGG_PIC, rg = typeof g.createRadialGradient === "function";
    if (pic && rg) { const S = P.shadow, gx = x0 + P.ground[0] * k, gy = y0 + P.ground[1] * k, gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, "rgba(0,0,0," + S[2] + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.save(); g.translate(gx, gy); g.scale(S[0] * k, S[1] * k); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore(); }   // (the shadow at its feet, under it)
    g.drawImage(pic || sheet, B.x, B.y, B.w, B.h, x0, y0, B.w * k, B.h * k);
    const def = pic && rg && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === el) : null, gc = def ? (def.none ? null : def.color) : pic && rg && el !== "none" ? "#b4bcc8" : null;
    if (gc) { const R = P.glow[0] * k, cx = x0 + P.core[0] * k, cy = y0 + P.core[1] * k, gr = g.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, gc); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.save(); g.globalAlpha = P.glow[1]; g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.restore(); }   // (its crystal's glow, as on the floor; js/hdsprites.js: 0.4 to 0.55 there, breathing)
    if (tint) { g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.45; g.fillStyle = tint; g.fillRect(0, 0, W, H); }   // (as js/hdsprites.js _hdTinted washes the sheet)
    g.restore(); return pic ? 2 : 1;   // (2 the portrait; 1 the sheet's frame only, the portrait tried again; 0 nothing yet)
}
function _ccThumb(cv, f) {
    const g = cv.getContext && cv.getContext("2d"); if (!g) return; g.clearRect(0, 0, cv.width, cv.height); cv._ccEggFor = null;
    const d = f.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[f.evolved] : null, im = d && typeof _evoImg === "function" ? _evoImg(d) : null;
    if (im) { try { const C = d.cell || 144, k = C / 144; if (cv._ccWhole) { evoCellPart(g, im, d.sheet, C, 0, 2, 0, 0, C, C, 0, 0, cv.width, cv.height); return; } evoCellPart(g, im, d.sheet, C, 0, 2, (cv.width > 72 ? 17 : 8) * k, (cv.width > 72 ? 13 : 6) * k, (cv.width > 72 ? 110 : 128) * k, (cv.width > 72 ? 112 : 128) * k, 0, 0, cv.width, cv.height); return; } catch (e) {} }   // (the form's own cell: the Electro Skink's is 192)
    if (!d) { let got = 0; try { got = _ccEggPic(cv, f); } catch (e) {} if (got === 2) return;
        if (typeof _hdImg === "function" && typeof setTimeout === "function") { cv._ccEggFor = f; let n = 0; const again = () => { if (cv._ccEggFor !== f) return; let ok = 0; try { ok = _ccEggPic(cv, f); } catch (e) {} if (ok === 2) cv._ccEggFor = null; else if (++n < CC_EGG_PIC.tries) setTimeout(again, CC_EGG_PIC.wait); }; setTimeout(again, CC_EGG_PIC.wait); }
        if (got) return; }   // (its portrait still loading: the sheet's frame, else the orb below, meanwhile)
    g.save(); const k = cv.width / 72; if (k !== 1) g.scale(k, k);   // (drawn for 72 px: the carousel's big picture is the same, scaled, and an egg's is a glossy orb)
    g.fillStyle = _ccColour(f.element); g.globalAlpha = 0.85; g.beginPath();
    {
        if (k > 1 && typeof g.createRadialGradient === "function") { const gr = g.createRadialGradient(30, 32, 1, 36, 42, 26); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.36, _ccColour(f.element)); gr.addColorStop(1, "rgba(0,0,0,0.55)"); g.globalAlpha = 1; g.fillStyle = gr; }
        g.ellipse(36, 42, 18, 24, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
}

// The right-hand panel: the selected creature as a stat index, and its settings as one-line drop-downs.
// Each setting shows only what it is now; tap it to see the choices (one open at a time), pick one and it folds shut.
function _ccDropdown(side, key, title, value, col, options, off, chip, note) {   // (chip: an element shown beside the value, and an option's own `chip` beside its label: the equip cards' rarity, js/cardsui.js; note: a line under it, what the card worn does; `options` a function: a card slot, whose tap opens the card picker, js/cardsui.js cardPickOpen, in place of a list)
    const open = _ccDD === key && !off;
    const b = _ccEl("button", "cc-dd" + (open ? " open" : "") + (off ? " off" : "")); b.style.setProperty("--c", col || "#19e6c1");
    b.appendChild(_ccEl("span", "cc-dd-k", title)); b.appendChild(_ccEl("span", "cc-dd-v", off || value)); if (chip && !off) { b.classList.add("chipped"); b.appendChild(chip); } b.appendChild(_ccEl("span", "cc-dd-a", open ? "\u25b4" : "\u25be"));
    if (off) b.disabled = true; else if (typeof options === "function") _ccClick(b, () => { _ccDD = key; options(); ccRender(); }); else _ccClick(b, () => { _ccDD = open ? null : key; ccRender(); });
    side.appendChild(b);
    if (note && !off) side.appendChild(_ccEl("div", "cc-dd-fx", note));
    if (open && Array.isArray(options)) {
        const list = _ccEl("div", "cc-dd-list");
        options.forEach(o => { const ob = _ccBtn(o.label, o.col, o.on, () => { o.fn(); _ccDD = null; }, "wide", o.sub); if (o.chip) { ob.classList.add("chipped"); ob.appendChild(o.chip); } if (o.off) ob.disabled = true; list.appendChild(ob); });
        side.appendChild(list);
    }
}
function _ccDrawSide(side) {
    side.textContent = "";
    const S = ccSelectionSummary(), sel = ccSelectionList();
    if (!S.count) {
        _ccDD = null;
        side.appendChild(_ccEl("div", "cc-sel-title", "NOTHING SELECTED"));
        side.appendChild(_ccEl("div", "cc-sel-sub", "TAP A FOLLOWER TO PUT IT IN THE SQUAD, TAKE IT OUT, OR SWAP IT \u00b7 " + ccUnits({}).length + " UNITS"));
        return;
    }
    const one = sel.length === 1 ? sel[0] : null; let statIdx = null;
    if (one) {
        const r = ccRow(one);
        const t = _ccEl("div", "cc-sel-title", r.name); t.style.color = _ccColour(one.element); t.style.textShadow = "0 0 10px " + _ccColour(one.element); side.appendChild(t);
        const sub = _ccElLabel(one.element) + " \u00b7 LV " + r.level + (partyIsMember(one) ? " \u00b7 IN THE SQUAD" : "") + (r.evolved ? " \u00b7 EVOLVED" : ""); side.appendChild(_ccEl("div", "cc-sel-sub", sub));
        const bar = _ccEl("div", "cc-bar big"); bar.style.setProperty("--c", _ccColour(one.element)); const fill = _ccEl("i"); fill.style.width = Math.round(r.hp * 100) + "%"; bar.appendChild(fill); side.appendChild(bar);
        { const xp = typeof xpProgress === "function" ? xpProgress(one) : null;   // its XP under the health bar: how far through its level (the stat index below has the numbers and how far it is from evolving)
          if (xp) { const xb = _ccEl("div", "cc-bar big xp"); xb.style.setProperty("--c", "#9ca8ff"); xb.title = "XP " + xpText(xp) + (xp.evo ? " · " + xpEvoText(xp) : ""); const xf = _ccEl("i"); xf.style.width = Math.round(xp.frac * 100) + "%"; xb.appendChild(xf); side.appendChild(xb); } }
        // THE STAT INDEX: the same sheet as the unit's INFO card (js/unitinfo.js)
        const info = typeof unitInfo === "function" ? unitInfo(one) : null;
        const idx = _ccEl("div", "cc-stats");
        if (info) (info.stats || []).forEach(sec => { idx.appendChild(_ccEl("div", "cc-sec", sec.h)); (sec.rows || []).forEach(rw => { const row = _ccEl("div", "cc-stat"); row.appendChild(_ccEl("span", "cc-stat-k", rw[0])); row.appendChild(_ccEl("span", "cc-stat-v", rw[1])); idx.appendChild(row); }); });
        statIdx = idx;
    } else {
        side.appendChild(_ccEl("div", "cc-sel-title", "SELECTED " + S.count));
        side.appendChild(_ccEl("div", "cc-sel-sub", S.followers + " FOLLOWERS \u00b7 ORDERS IN THE WORLD GO TO THEM"));
    }
    _ccDrawSquadButtons(side, sel);   // (ADD TO SQUAD / REMOVE FROM SQUAD: REMOVE posts it in its room, so there is no STANCE setting here; nobody works, so no DUTY)
    side.appendChild(_ccEl("div", "cc-sec", "SETTINGS"));
    _ccDrawStyles(side, S, sel);
    if (one && typeof energyRosterDraw === "function" && typeof energyFor === "function" && energyFor(one)) energyRosterDraw(side, one);   // its ENERGY slots (js/cardsui.js; on a phone, the roster's one way to them)
    const row = _ccEl("div", "cc-row"); side.appendChild(row);
    if (S.followers) row.appendChild(_ccBtn(ccRerollArmed ? "TAP AGAIN: RE-ROLL " + S.followers : "RE-ROLL", "#ff4a1c", ccRerollArmed, () => { if (!ccRerollArmed) ccRerollArmed = true; else { ccApplyReroll(sel); ccRerollArmed = false; } }, "wide", "BACK TO THE CRYSTAL, MADE AGAIN"));
    row.appendChild(_ccBtn("CLEAR SELECTION", "#8aa0c8", false, () => { ccClearSelection(); ccRerollArmed = false; _ccDD = null; }, "wide"));
    if (statIdx) side.appendChild(statIdx);   // the stat index sits under the settings, so the choices are never pushed off the panel
}
// ATTACK STYLE (the role) and PLAY STYLE for `sel`: a follower's; a clone has neither
function _ccDrawStyles(side, S, sel, car) {   // (car: the carousel, where the attack is no longer picked: the owner, 2026-12-12, "You can no longer select the attack")
    if (!S.followers) return;
    const lab = (list, id) => (list.find(x => x.id === id) || {}).label, mixed = v => v === "mixed", lockedAll = S.followers - S.lockedRole <= 0;
    // (not there at all when no one picked can change it, every one evolved: the owner, 2026-11-07, of "EVOLVED KEEPS ITS ROLE": "Remove this when it's not selectable")
    if (!lockedAll) _ccDropdown(side, "role", "ATTACK STYLE", mixed(S.role) ? "MIXED" : (lab(ATTACK_STYLES, S.role) || "—"), "#ff4a1c",
        ATTACK_STYLES.map(x => ({ label: x.label, col: x.col, sub: x.blurb, on: S.role === x.id, fn: () => ccApplyRole(sel, x.id) })));
    _ccDropdown(side, "play", "PLAY STYLE", mixed(S.playStyle) ? "MIXED" : (lab(PLAY_STYLES, S.playStyle) || "—"), "#ffe733",
        PLAY_STYLES.map(x => ({ label: x.label, col: "#ffe733", sub: x.blurb, on: S.playStyle === x.id, fn: () => ccApplyPlayStyle(sel, x.id) })));
    const M = !car && typeof MOVES !== "undefined" ? ccMoveChoices(sel) : null;
    if (M) {
        const nm = id => id === "normal" ? "NORMAL ATTACK" : id.indexOf("both:") === 0 ? "BOTH \u00b7 " + nm(id.slice(5)) : (MOVES[id] || {}).name || "\u2014";   // (BOTH: the owner, 2026-11-11, "select both of the moves and it will switch automatically")
        const who = m => m.can === M.evo.length ? "ALL CAN USE IT" : m.can + " OF " + M.evo.length + " CAN USE IT";
        _ccDropdown(side, "move", "ATTACK", M.cur === "mixed" ? "MIXED" : nm(M.cur), "#19e6c1",
            M.list.map(m => ({ label: nm(m.id), col: "#19e6c1", sub: m.id === "normal" ? "NO ALTERNATE: ITS EVERYDAY HITS" : m.move ? who(m) + " · SWITCHES ON ITS OWN: " + moveBothText(m.move) : who(m) + " · LOCKED ON, " + _ccMoveTiming(sel), on: M.cur === m.id, fn: () => ccApplyMove(sel, m.id) })));
        const N = _ccMoveNote; if (N && N.units.length === sel.length && sel.every(a => N.units.indexOf(a) >= 0)) side.appendChild(_ccEl("div", "cc-note", N.text));
    }
}

// ── THE CAROUSEL'S PARTS (see the top of this file) ──
// The numbers on the card in view, each with how it stands against the best of your roster (a bar's length); the health bar is how much of its own health is left. A clone has no defense or attack.
function _ccFocusStats(f) {
    const all = ccUnits({}), top = get => Math.max(1, ...all.map(get)), sp = a => Math.round((a.moveSpeed || 0) * 1000), df = a => a.stats ? Math.round(a.stats.defense || 0) : 0;
    const hp = Math.max(0, Math.round(f.health || 0)), mx = Math.max(1, Math.round(f.maxHealth || 1));
    const rows = [["HEALTH", hp / mx, hp + " / " + mx], ["STRENGTH", ccStrength(f) / top(ccStrength), String(ccStrength(f))], ["SPEED", sp(f) / top(sp), typeof cardBattleSpeedTier === "function" ? cardBattleSpeedTier(f) : String(sp(f))]];
    if (f.stats) rows.push(["DEFENSE", df(f) / top(df), String(df(f))]);
    if (f.stats) CC_MORE_STATS.forEach(([k, label]) => { const g = a => a.stats ? Math.round(a.stats[k] || 0) : 0; if (Number.isFinite(f.stats[k])) rows.push([label, g(f) / top(g), String(g(f))]); });   // (the rest of its base stats, here since 2026-12-12: the owner, "all the stats need to be consolidated into the middle section")
    if (typeof accuracyOf === "function" && accuracyOf(f) !== null) rows.push(["ACCURACY", accuracyOf(f), accuracyPct(f) + "%"]);   // (its chance to land any attack, in a card battle: js/evolution.js ACCURACY)
    if (typeof intelligenceOf === "function" && intelligenceOf(f) !== null) rows.push(["INTELLIGENCE", intelligenceOf(f), intelligencePct(f) + "%"]);   // (its chance to hit a target that moved, in a card battle: js/evolution.js INTELLIGENCE; the bar is the chance itself)
    // its XP and how far it is from evolving (js/levels.js xpProgress): ASKED, "I need to see the progress. Add a progress experience bar or something so I know what's going on." The bar is how far through its level it is; EVOLVES is how far along the way from the recruit level to the evolution.
    // (On the card, a thin bar on the line under its name since 2026-12-20, not among its stats: _ccFocusBuild.)
    const p = typeof xpProgress === "function" ? xpProgress(f) : null;
    if (p) { rows.push(["XP", p.frac, p.max ? "MAX" : Math.round(p.into) + " / " + Math.round(p.ask)]); if (p.evo) rows.push(["EVOLVES", p.evo.frac, p.evo.toGo + " TO GO"]); }
    return rows;
}
// STRENGTH (the owner, 2026-12-20: "I think power is used as attack, so that should be labeled as strength"): its attack stat, the one number the card once showed twice, as POWER and as ATTACK (a unit's
// power is set from its stats.attack wherever it is set: js/helpers.js, js/levels.js); it scales the physical part of every hit it lands (js/damage.js dmgApply) and a Brawler's or Technician's spread blow
function ccStrength(a) { return Math.round(a && a.stats ? a.stats.attack || 0 : a && a.power || 0); }
// the base stats the card in view shows after DEFENSE (js/unitinfo.js lists them all, BASE STATS); HP and SPEED are its HEALTH and SPEED above. Only what the card battles read (the owner, 2026-12-20:
// "I don't think willpower is utilized in the new format"; AIM, "Remove it too"): WILL and the old accuracy stat, AIM (REAL-TIME), are read only by the real-time fights, and are off the card.
const CC_MORE_STATS = [["specialAttack", "SP. ATTACK"]];
// the creature in view: its picture, name, state and numbers, with ◂ ▸ to walk the roster; built once, updated in place
function _ccFocusBuild(box) {
    if (box._cf) return box._cf;
    box.textContent = "";
    const arrow = d => { const b = _ccEl("button", "cf-arrow " + (d < 0 ? "prev" : "next")); b.setAttribute("aria-label", d < 0 ? "Previous creature" : "Next creature"); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>'; _ccClick(b, () => ccFocusStep(d)); return b; };
    const card = _ccEl("div", "cf-card"), art = _ccEl("div", "cf-art"), cv = _ccEl("canvas", "cf-cv"); cv.width = cv.height = ccGlass() ? 288 : 128; cv._ccWhole = ccGlass();   // (in glass its whole cell and sharper: a big form, the Rift Mimic, was cut straight at its foot)
     art.appendChild(cv);
    const lv = _ccEl("span", "cf-lv"), el = _ccEl("span", "cf-el"), sc = _ccEl("span", "cf-sc"); art.appendChild(lv); art.appendChild(el); art.appendChild(sc);   // (sc: its subclass tag, js/cards.js)
    const eq = _ccEl("div", "cf-eqtabs"); eq.style.display = "none"; art.appendChild(eq);   // (THE GLASS ROSTER: its two equip cards, small tabs over the foot of its picture, _ccEqTabs)
    const evo = _ccEl("button", "cf-evo"); evo.type = "button"; evo.style.display = "none"; art.appendChild(evo);   // (THE GLASS ROSTER: THE EVOLVE BUTTON on the foot of its picture, _ccEvoBtn)
    _ccClick(evo, () => { const f = _ccFocus; if (!f || f === CC_YOU || evo.disabled) return; if (typeof evolveRoomOpen === "function" && evolveRoomOpen(f)) return; if (typeof energyEvolvePick === "function") energyEvolvePick(f, null); });   // (THE EVOLVE ROOM, js/evolveroom.js; where it cannot open, the picker as before)
    const txt = _ccEl("div", "cf-txt"), name = _ccEl("div", "cf-name"), state = _ccEl("span", "cf-state"), bars = _ccEl("div", "cf-bars"), strow = _ccEl("div", "cf-strow");
    const bar = (cls, k, box) => { const r = _ccEl("div", cls); r._k = k; const ks = _ccEl("span", "cf-k", k), sg = CC_STAT_GEM[k]; if (sg) { const ig = _ccGem(sg[0], sg[1], 16); if (ig) ks.innerHTML = ig + ks.textContent; } r.appendChild(ks); const i = _ccEl("i"); i.appendChild(_ccEl("b")); r.appendChild(i); r.appendChild(_ccEl("em")); box.appendChild(r); return r; };
    const rows = ["HEALTH", "STRENGTH", "SPEED", "DEFENSE"].concat(CC_MORE_STATS.map(x => x[1]), ["ACCURACY", "INTELLIGENCE"]).map(k => bar("cf-bar", k, bars));
    strow.appendChild(state); const xps = ["XP", "EVOLVES"].map(k => bar("cf-xp", k, strow));   // its XP (and EVOLVES, before it has evolved): thin bars on the line under its name, beside its state (the owner, 2026-12-20: "the XP bar can be moved to another location"; "Under its name")
    const en = _ccEl("div", "cf-enbox");   // its ENERGY slots (js/cardsui.js energyRow), under its numbers
    _ccClick(name, () => { const f = _ccFocus; if (f && f !== CC_YOU && typeof unitInfoOpen === "function") unitInfoOpen(f); });   // its INFO: a tap on its name (the owner, 2026-12-12, "Tap the name"; the ▸ after it, game.html)
    txt.appendChild(name); txt.appendChild(strow); txt.appendChild(bars); txt.appendChild(en);
    card.appendChild(art); card.appendChild(txt); card.appendChild(_ccEl("div", "cf-none", "NOBODY HERE: TAP RECRUIT, AT THE END OF THE STRIP, TO CALL A FOLLOWER"));
    const prev = arrow(-1), next = arrow(1); box.appendChild(prev); box.appendChild(card); box.appendChild(next);
    return box._cf = { card, cv, lv, el, sc, name, state, rows, xps, evo, evoSig: null, prev, next, txt, en, enSig: null, pc: null, pcSig: null, key: null, done: false, eq, eqSig: null };
}
function _ccFocusDraw(box) {
    const E = _ccFocusBuild(box), f = _ccFocus, list = _ccStripUnits(), walk = list.length > (f && list.indexOf(f) >= 0 ? 1 : 0);
    E.card.classList.toggle("none", !f); E.prev.disabled = E.next.disabled = !walk;
    const you = f === CC_YOU; E.card.classList.toggle("you", you); E.name.classList.toggle("tap", !!f && !you); if (E.pc) E.pc.style.display = you ? "" : "none";
    if (typeof cardArtUnitClass === "function") cardArtMark(E.card, f && !you ? cardArtUnitClass(f) : "");   // its backdrop, behind its picture and its numbers (js/cardart.js); the player's card has none (it is gold)
    const evoOn = !you && !!f && f.isFollower === true && !f.evolved && ccGlass() && typeof energySacrificeOn === "function" && energySacrificeOn() && typeof energyEvolvePick === "function";   // (THE EVOLVE BUTTON in place of its EVOLVE row)
    _ccEvoBtn(E, evoOn ? f : null);
    if (you || !f || f.isFollower !== true || typeof energyRow !== "function" || evoOn) { if (E.enSig !== "") { E.en.textContent = ""; E.enSig = ""; } }
    else { const sig = _ccUid(f) + "|" + f.evolved + "|" + f.element + "|" + energySlots(f).join() + "|" + energyHeld().map(el => el + energyCount(el)).join() + "|" + f.level; if (E.enSig !== sig) { E.enSig = sig; E.en.textContent = ""; E.en.appendChild(energyRow(f, "cf-en")); } }   // (made again only when what it shows changes)
    _ccEqTabs(E, you ? null : f);
    if (you) { _ccFocusYou(E); return; }
    if (!f) return;
    const col = _ccColour(f.element), st = typeof unitStatus === "function" ? unitStatus(f) : null, set = (e, p, v) => { if (e[p] !== v) e[p] = v; };
    E.card.style.setProperty("--c", col);
    set(E.name, "textContent", typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "FOLLOWER");
    set(E.lv, "textContent", "LV " + (f.level || 1)); E.lv.style.display = ""; set(E.el, "textContent", String(_ccElLabel(f.element)).toUpperCase());
    { const sc = typeof equipSubclassOf === "function" ? equipSubclassLabel(equipSubclassOf(f)) : ""; set(E.sc, "textContent", sc); E.sc.style.display = sc ? "" : "none";   // its SUBCLASS tag, once it has evolved into a form that has one (js/cards.js)
      if (typeof cardArtEmblemClass === "function") cardArtMark(E.sc, sc ? cardArtEmblemClass(equipSubclassOf(f)) : "", "emb"); }   // with its species' emblem before the word, in the species' colour (Part 2: js/cardart.js)
    set(E.state, "textContent", st ? st.text + (st.room ? " · " + st.room : "") : "");
    E.state.style.display = st ? "" : "none"; if (st) E.state.style.setProperty("--tc", st.col);
    const rows = _ccFocusStats(f);
    E.rows.concat(E.xps).forEach(r => {
        const v = rows.find(x => x[0] === r._k); r.style.display = v ? "" : "none"; if (!v) return;
        const xp = r._k === "XP" || r._k === "EVOLVES", w = Math.max(xp ? 0 : 4, Math.round(Math.min(1, v[1]) * 100)) + "%", b = r.querySelector("b"), n = r.querySelector("em"), frac = v[1], cls = r._k === "HEALTH" ? (frac > 0.5 ? "" : frac > 0.25 ? "mid" : "low") : "";   // (an empty XP bar is empty: the others keep a sliver)
        const want = (xp ? "cf-xp" : "cf-bar") + (cls ? " " + cls : "");
        if (b.style.width !== w) b.style.width = w; if (r.className !== want) r.className = want;
        set(n, "textContent", v[2]);
    });
    const key = _ccUid(f) + "|" + f.evolved + "|" + f.element; if (E.key !== key) { E.key = key; E.done = false; _ccThumb(E.cv, f); }
    if (!E.done && f.evolved && typeof EVOLUTIONS !== "undefined") { const d = EVOLUTIONS[f.evolved]; if (d && d._img && d._img.complete) { E.done = true; _ccThumb(E.cv, f); } }   // (an evolved form's picture may still have been loading)
}
// THE STRIP'S ENDS (the owner, 2026-12-20, of a card cut off straight at the strip's end, poking out past the glass's slant: "Also this is unclean"): in the glass roster the strip fades out, along the pane's
// slant, at an end where more cards are hidden (gl-fl at its start once it has scrolled, gl-fr at its end while there is more to its right); a full strip that does not scroll has neither (game.html)
function _ccStripEdges() {
    const g = typeof document !== "undefined" && document.getElementById ? document.getElementById("ccGrid") : null; if (!g || !g.classList || typeof g.classList.toggle !== "function") return;
    const on = ccGlass(), x = +g.scrollLeft || 0, max = (+g.scrollWidth || 0) - (+g.clientWidth || 0);
    g.classList.toggle("gl-fl", on && x > 2); g.classList.toggle("gl-fr", on && x < max - 2);
}
// THE EVOLVE BUTTON (the owner, 2026-12-20, of the EVOLVE row's chips, one for each element held: "Make the evolution button sleek, and maybe an icon involved as well. Don't show every element for the
// button just one button one button somewhere that's not gonna break apart the whole screen."): in the glass roster, one button on the foot of an unevolved follower's picture (as its bay's card has EVOLVE
// NOW on its picture, js/squadfly.js), in place of the row and its note. Lit and glowing once it can evolve and you hold an element's energy card: a tap opens the picker of the cards you hold, each saying
// the form it would take (js/cardsui.js energyEvolvePick; the rules js/energy.js energyEvolve). Dim with a lock till then (no level asked since 2026-12-20, js/energy.js AT ANY LEVEL): NO CARDS when you hold none, LOCKED for any
// other reason (the Circuit's tutorial holding it), the reason in full as its label. (Its words, its icon, its place and its gold: the agent's, provisional.)
const CC_EVO_ICON = '<svg class="cf-evo-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l8.1 4.7v9.4L12 21.4l-8.1-4.7V7.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.2 12.6L12 8.8l3.8 3.8M8.2 16.2L12 12.4l3.8 3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function _ccEvoBtn(E, f) {
    const b = E.evo; if (!b) return;
    if (!f) { if (b.style.display !== "none") b.style.display = "none"; E.evoSig = null; return; }
    const why = energyEvolveWhyNot(f, null), held = energyHeldElements().length > 0, can = !why && held;
    const sub = can ? "" : !why ? "NO CARDS" : "LOCKED", sig = (can ? "go" : "lock") + "|" + sub + "|" + (why || "");
    if (b.style.display === "none") b.style.display = "";
    if (E.evoSig === sig) return; E.evoSig = sig;
    b.disabled = !can; b.classList.toggle("go", can);
    b.innerHTML = (typeof iconSVG === "function" && typeof glassOn === "function" && glassOn() ? '<i class="cf-evo-gem">' + iconSVG(can ? "up" : "lock", can ? "#4dffa6" : "#b9c8e8", 24) + "</i>" : can ? CC_EVO_ICON : typeof energyGlyph === "function" ? energyGlyph("lock", "cf-evo-ic") : "") + '<span class="cf-evo-t">EVOLVE</span>' + (sub ? "<small>" + sub + "</small>" : "");
    b.setAttribute("aria-label", can ? "EVOLVE: CHOOSE THE ENERGY CARD TO GIVE UP" : "EVOLVE: " + (why || "NO ENERGY CARDS · THEY COME IN PACKS"));
}
// the player's health: a count of hits (js/config.js PLAYER_HITS, js/init.js health), not hit points
function _ccYouHits() { const mx = typeof PLAYER_HITS !== "undefined" ? PLAYER_HITS : 3, hp = typeof health === "number" ? Math.max(0, Math.min(mx, Math.round(health))) : mx; return { hp, mx }; }
// THE PLAYER'S CARD in view (CC_YOU, build 2026-11-01l): its picture, YOU, its class and rank, its health (its hits), and YOUR CARDS (its two slots as mini cards: a tap opens that slot's list beside it, js/cardsui.js equipPlayerSlotsBox)
function _ccFocusYou(E) {
    const cls = typeof playerClass === "function" ? playerClass() : null, set = (e, k, v) => { if (e[k] !== v) e[k] = v; };
    E.card.style.setProperty("--c", "#ffe733");
    set(E.name, "textContent", "YOU"); set(E.lv, "textContent", cls && typeof classRank === "function" ? "RANK " + classRank() : ""); E.lv.style.display = E.lv.textContent ? "" : "none"; set(E.el, "textContent", cls ? cls.name : "THE PLAYER");   // (its rank once it has a class)
    E.sc.style.display = "none";
    set(E.state, "textContent", "THE PLAYER · YOU LEAD THE SQUAD"); E.state.style.display = ""; E.state.style.setProperty("--tc", "#ffe733");
    const H = _ccYouHits(), frac = H.hp / H.mx;
    E.xps.forEach(r => { if (r.style.display !== "none") r.style.display = "none"; });   // (the player has no XP)
    E.rows.forEach(r => {
        const show = r._k === "HEALTH"; r.style.display = show ? "" : "none"; if (!show) return;
        const w = Math.max(4, Math.round(Math.min(1, frac) * 100)) + "%", b = r.querySelector("b"), cls2 = "cf-bar" + (frac > 0.5 ? "" : frac > 0.25 ? " mid" : " low");
        if (b.style.width !== w) b.style.width = w; if (r.className !== cls2) r.className = cls2; set(r.querySelector("em"), "textContent", H.hp + " / " + H.mx + " HITS");
    });
    if (typeof equipPlayerSlotsBox === "function") {
        if (!E.pc) { E.pc = _ccEl("div", "cf-pcwrap"); E.txt.appendChild(E.pc); }
        const sig = typeof equipPlayerSig === "function" ? equipPlayerSig() : "";
        if (E.pcSig !== sig || !E.pc.firstChild) { E.pcSig = sig; E.pc.textContent = ""; E.pc.appendChild(_ccEl("div", "cf-pch", "YOUR CARDS · TAP ONE TO CHANGE IT")); E.pc.appendChild(equipPlayerSlotsBox(slot => { if (typeof equipPlayerPick === "function") equipPlayerPick(slot); else { _ccDD = "pslot" + slot; ccRender(); } })); }   // (a tap on one of your cards opens the card picker for that slot)
    }
    if (E.key !== "you") { E.key = "you"; E.done = _ccYouThumb(E.cv); } else if (!E.done) E.done = _ccYouThumb(E.cv);   // (the player's sheet may still have been loading)
}
// the settings column for the creature in view: PLAY STYLE, its two card slots, EXILE and BREED. (The owner, 2026-12-12: the attack no longer picked, the RE-ROLL gone, the SUBCLASS only on
// its picture, every stat on the card in the middle (_ccFocusStats) and its INFO opened by a tap on its name there (_ccFocusBuild).)
function _ccDrawSettings(side) {
    side.textContent = "";
    const one = _ccFocus; if (!one) { _ccDD = null; return; }
    if (one === CC_YOU) { _ccDrawYouSettings(side); return; }
    const sel = [one], S = ccSelectionSummary(sel);
    if (ccGlass() && _ccPop) { const r0 = _ccEl("div", "cc-row cc-poprow"); side.appendChild(r0);
        r0.appendChild(_ccBtn("\u25c2 ALL FOLLOWERS", "#8fe3ff", false, () => ccPopClose(), "wide"));
        r0.appendChild(_ccBtn("INDEX \u25b8", "#ffd23f", false, () => { if (typeof unitInfoOpen === "function") unitInfoOpen(one); }, "wide")); }
    _ccDrawTeamPos(side, one);
    _ccDrawStyles(side, S, sel, true);
    if (ccGlass()) { if (typeof equipSpecialDraw === "function") equipSpecialDraw(side, one); }   // (THE GLASS ROSTER: its two equip cards are tabs on its picture, _ccEqTabs; its SPECIAL ATTACK stays here)
    else if (typeof equipRosterDraw === "function") equipRosterDraw(side, one);   // its two equip card slots (js/cardsui.js)
    const row = _ccEl("div", "cc-row"); side.appendChild(row);
    const exArmed = S.followers > 0 && partyExileArmed([one]);   // EXILE (js/party.js partyExileTap): let it go for good, to make room; the first tap arms it, the second does it, and the next one comes into view
    if (S.followers) row.appendChild(_ccBtn(exArmed ? "TAP AGAIN TO EXILE" : "EXILE", "#ff3a4a", exArmed, () => { const nb = _ccNeighbour(one, 1); if (partyExileTap([one]) === "exiled") _ccFocus = nb && nb !== one && !nb.dead ? nb : null; }, "act cc-exile"));
    if (exArmed) side.appendChild(_ccEl("div", "cc-note", "EXILED: GONE FOR GOOD, NOTHING BACK · ITS PLACE IS FREE FOR SOMEONE NEW"));
    if (S.followers && typeof breedLabel === "function") {   // BREED (js/breeding.js): a bonded pair's offspring at the Crystal for BREED.price, two taps (the first arms it, the second pays); the button says why not when it cannot; unbonded, a line says what bonds
        if (breedPartner(one)) { const bl = breedLabel(one), brow = _ccEl("div", "cc-row"); side.appendChild(brow); brow.appendChild(_ccBtn(bl.text, "#ff7ab8", breedArmed(one), () => { breedTap(one); ccRender(); }, "wide cc-breed", bl.sub)); }
        else side.appendChild(_ccEl("div", "cc-note", "BREED ◆" + BREED.price + ": BONDS FIRST · TWO FOLLOWERS THAT FIGHT SIDE BY SIDE BECOME A PAIR"));
    }
}
// TEAM POSITION (the owner, 2026-12-12: "the play style right under that needs to be the team position. And you can select A, B, or C for that follower within your formations"; "You choose
// which position he is in the formation a b or c"): its spot, A, B or C, in the formation in use (js/battleformations.js formationPick), at the top of the column, PLAY STYLE under it. A
// follower out of the squad has none (the formations are the squad's). Only where the formations are (the card battles with a deck: formationsInGame).
function _ccDrawTeamPos(side, f) {
    if (!f || f.isFollower !== true || typeof formationsInGame !== "function" || !formationsInGame() || typeof formationPick !== "function") return;
    const inSq = typeof partyIsMember === "function" && partyIsMember(f), k = inSq ? formationPos(f) : null, nm = u => typeof unitTypeLabel === "function" ? unitTypeLabel(u) : "FOLLOWER";
    const opts = FORMATION_SPOTS.letters.map((L, j) => { const g = formationAtSpot(j); return { label: L, col: "#ffe733", on: k === j, sub: formationSpotWhere(j) + " · " + (g === f ? "HERE NOW" : g ? nm(g) + " IS HERE: " + (k === null ? "IT MOVES TO A FREE SPOT" : "THE TWO TRADE PLACES") : "EMPTY"), fn: () => formationPick(f, j) }; });
    opts.push({ label: "NONE", col: "#8aa0c8", on: inSq && k === null, sub: "OFF THE FORMATION: IT STANDS WHERE THE BATTLE PUTS IT", fn: () => formationPick(f, null) });
    _ccDropdown(side, "pos", "TEAM POSITION · " + FORMATIONS.names[formationInUse], k === null ? "NONE" : FORMATION_SPOTS.letters[k] + " · " + formationSpotWhere(k), "#ffe733", opts, inSq ? null : "IN THE SQUAD ONLY");
}
// the settings column for the player's card (CC_YOU): YOUR SLOT 1 and YOUR SLOT 2 (js/cardsui.js), then what the player is (its class, its rank, its health)
function _ccDrawYouSettings(side) {
    if (ccGlass() && _ccPop) { const r0 = _ccEl("div", "cc-row cc-poprow"); side.appendChild(r0); r0.appendChild(_ccBtn("\u25c2 ALL FOLLOWERS", "#8fe3ff", false, () => ccPopClose(), "wide")); }
    if (typeof equipPlayerRosterDraw === "function") equipPlayerRosterDraw(side);
    const cls = typeof playerClass === "function" ? playerClass() : null, H = _ccYouHits(), idx = _ccEl("div", "cc-stats");
    idx.appendChild(_ccEl("div", "cc-sec", "YOU"));
    const row = (k, v) => { const r = _ccEl("div", "cc-stat"); r.appendChild(_ccEl("span", "cc-stat-k", k)); r.appendChild(_ccEl("span", "cc-stat-v", v)); idx.appendChild(r); };
    row("CLASS", cls ? cls.name : "NOT CHOSEN YET"); if (cls && typeof classRank === "function") row("RANK", String(classRank()));
    row("HEALTH", H.hp + " OF " + H.mx + " HITS");
    row("SQUAD", (typeof partyMembers === "function" ? partyMembers().length : 0) + " OF " + (typeof PARTY !== "undefined" ? PARTY.max : 3) + " FOLLOW YOU");
    side.appendChild(idx);
}
// the bar at the foot: what the creature in view can do about the squad, in one tap (ASKED: "SWAP … IN FOR", the three who could make room). Redrawn only when it changes.
function _ccSwapDraw(bar) {
    const f = _ccFocus, mem = partyOrdered(), free = PARTY.max - mem.length;
    if (f === CC_YOU) { const sg = "you|" + mem.length; if (sg === _ccSwapSig && bar.firstChild) return; _ccSwapSig = sg; bar.textContent = ""; bar.appendChild(_ccEl("div", "cc-sw-l", "YOU LEAD THE SQUAD: ONLY FOLLOWERS JOIN IT · " + mem.length + " OF " + PARTY.max + " FOLLOW YOU")); return; }
    const kind = !f ? "none" : f.isFollower !== true ? "clone" : partyIsMember(f) ? "member" : f.post ? (free > 0 ? "add" : "swap") : "away";
    const sg = kind + "|" + (f ? _ccUid(f) + "|" + f.partySlot : "") + "|" + free + "|" + mem.map(m => _ccUid(m) + ":" + m.partySlot + ":" + m.element).join(",");
    if (sg === _ccSwapSig && bar.firstChild) return; _ccSwapSig = sg; bar.textContent = "";
    const nm = u => typeof unitTypeLabel === "function" ? unitTypeLabel(u) : "FOLLOWER";
    const label = t => bar.appendChild(_ccEl("div", "cc-sw-l", t));
    const pick = (title, sub, col, fn) => { const b = _ccEl("button", "cc-pick"); b.style.setProperty("--c", col); b.appendChild(_ccEl("span", "orb")); const tx = _ccEl("span", "cc-pk-t", title); if (sub) tx.appendChild(_ccEl("small", null, sub)); b.appendChild(tx); _ccClick(b, () => { fn(); ccRender(); }); bar.appendChild(b); return b; };
    if (kind === "none") label("RECRUIT A FOLLOWER TO FILL THE SQUAD");
    else if (kind === "clone") label("A CLONE IS NOT A FOLLOWER: ONLY FOLLOWERS JOIN THE SQUAD");
    else if (kind === "away") label("NOT IN THE SQUAD, AND NOT HOLDING A ROOM: IT IS ON ITS WAY");
    else if (kind === "member") { label(nm(f) + " IS IN THE SQUAD · SLOT " + (f.partySlot + 1)); pick("✕ REMOVE FROM SQUAD", "IT HOLDS THE ROOM IT IS IN", "#8fe3ff", () => partyRemove([f])); }
    else if (kind === "add") { label("ADD " + nm(f) + " TO THE SQUAD"); pick("ADD TO SQUAD", free + (free === 1 ? " SLOT FREE" : " SLOTS FREE"), "#19e6c1", () => partyAdd([f])); }
    else { label("SWAP " + nm(f) + " IN FOR"); mem.forEach(m => pick(nm(m), "THAT ONE HOLDS ITS ROOM INSTEAD", _ccColour(m.element), () => partySwap(m, f))); }
}
// THE SQUAD'S BUTTONS in the side panel (the facility; ASKED: "when you click the creature on the roster, it should show on the side add to party or add to squad"): ADD TO SQUAD for a follower that holds a room, REMOVE FROM SQUAD for one that is
// in the squad (it holds the room it is in); with the squad full, SWAP WITH one of the three. With more than one selected each button NAMES the follower it is for and acts on exactly that one (REPORTED: "it ends up adding the same follower that was
// previously on the squad back"); when more are selected than the squad has room for, one ADD button per follower; with the squad full and one member and one follower holding a room selected, SWAP IN. A follower a button has dealt with leaves the selection
// (js/party.js), so the next tap is the only one selected.
function _ccDrawSquadButtons(side, sel) {
    const fol = sel.filter(a => a.isFollower === true), mem = fol.filter(partyIsMember), out = fol.filter(a => !partyIsMember(a) && a.post), have = partyMembers().length, free = PARTY.max - have;
    const nm = f => typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "FOLLOWER", many = sel.length > 1, slots = free + (free === 1 ? " SLOT FREE" : " SLOTS FREE");
    side.appendChild(_ccEl("div", "cc-sec", "SQUAD \u00b7 " + have + " OF " + PARTY.max));
    if (!fol.length) { side.appendChild(_ccEl("div", "cc-note", "ONLY FOLLOWERS JOIN THE SQUAD")); return; }
    const row = _ccEl("div", "cc-row wrap sqrow"); side.appendChild(row); const big = b => { b.classList.add("big", "full"); return b; };
    if (free === 0 && mem.length === 1 && out.length === 1) {   // the one to take out and the one to put in are both selected
        row.appendChild(big(_ccBtn("SWAP IN " + nm(out[0]), _ccColour(out[0].element), false, () => partySwap(mem[0], out[0]), "wide", "FOR " + nm(mem[0]) + " \u00b7 THAT ONE HOLDS ITS ROOM")));
    } else {
        if (out.length && free >= out.length) row.appendChild(big(_ccBtn(out.length > 1 ? "ADD " + out.length + " TO SQUAD" : many ? "ADD " + nm(out[0]) + " TO SQUAD" : "ADD TO SQUAD", "#19e6c1", false, () => partyAdd(out), "wide", slots)));
        else if (out.length && free > 0) out.forEach(f => row.appendChild(big(_ccBtn("ADD " + nm(f), _ccColour(f.element), false, () => partyAdd([f]), "wide", "ROOM FOR " + free + " \u00b7 PICK ONE"))));
        else if (out.length === 1 && !many) partyOrdered().forEach(m => row.appendChild(big(_ccBtn("SWAP WITH " + nm(m), _ccColour(m.element), false, () => partySwap(m, out[0]), "wide", "SQUAD FULL \u00b7 THAT ONE HOLDS ITS ROOM INSTEAD"))));
        else if (out.length) { const b = big(_ccBtn("ADD TO SQUAD", "#19e6c1", false, () => {}, "wide", "SQUAD FULL \u00b7 SELECT ONE TO SWAP")); b.disabled = true; row.appendChild(b); }
        if (mem.length) row.appendChild(big(_ccBtn(mem.length > 1 ? "REMOVE " + mem.length + " FROM SQUAD" : many ? "REMOVE " + nm(mem[0]) + " FROM SQUAD" : "REMOVE FROM SQUAD", "#8fe3ff", false, () => partyRemove(mem), "wide", mem.length > 1 ? "THEY HOLD THE ROOMS THEY ARE IN" : "HOLDS THE ROOM IT IS IN")));
    }
    if (!out.length && !mem.length) side.appendChild(_ccEl("div", "cc-note", "NOT IN THE SQUAD, AND NOT HOLDING A ROOM: IT IS ON ITS WAY"));
    // EXILE (js/party.js partyExileTap): the followers selected let go for good, to make room; the first tap arms it, the second does it
    const armed = partyExileArmed(fol), ex = _ccBtn(armed ? "TAP AGAIN TO EXILE" + (fol.length > 1 ? " " + fol.length : "") : fol.length > 1 ? "EXILE " + fol.length : many ? "EXILE " + nm(fol[0]) : "EXILE", "#ff3a4a", armed, () => partyExileTap(fol), "wide", armed ? "GONE FOR GOOD \u00b7 NOTHING BACK" : fol.length > 1 ? "LET THEM GO FOR GOOD \u00b7 MAKES ROOM" : "LET IT GO FOR GOOD \u00b7 MAKES ROOM");
    ex.classList.add("big", "full", "cc-exile"); side.appendChild(ex);
}
// THE SQUADS WINDOW: YOUR SQUAD (ASKED: "when you go at the top to squads, it should already show all three creatures in your squad [...] a little roster card of each of them. And here you can disband them"): the squad's three cards (an open slot is
// dashed), a REMOVE on each, DISBAND SQUAD (they all hold the rooms they are in), and the squad's orders. ccRender empties the body first.
function _ccDrawYourSquad(body) {
    const mem = partyOrdered(), n = mem.length;
    body.appendChild(_ccEl("div", "cc-sq-hint", n ? "THE SQUAD FOLLOWS YOU, UP TO " + PARTY.max + ". A FOLLOWER TAKEN OUT OF IT HOLDS THE ROOM IT IS IN." : "NOBODY IS IN THE SQUAD. TAP AN OPEN SLOT TO SEE WHO COULD JOIN IT."));
    const row = _ccEl("div", "cc-yoursquad"); body.appendChild(row);
    for (let i = 0; i < PARTY.max; i++) {
        const f = mem.find(m => m.partySlot === i) || null;
        if (!f) { const e = _ccEl("div", "cc-card cc-open"); e.appendChild(_ccEl("div", "cc-open-t", "+ OPEN SLOT")); e.appendChild(_ccEl("div", "cc-open-s", "TAP TO SEE WHO COULD FILL IT")); _ccClick(e, () => { ccSquadsOpen = false; ccShowCandidates(); }); row.appendChild(e); continue; }
        const r = ccRow(f), card = _ccMakeCard(r); _ccUpdateCard(card, r);
        card.querySelector(".cc-mid").appendChild(_ccBtn("REMOVE", "#8fe3ff", false, () => partyRemove([f]), "small"));
        row.appendChild(card);
    }
    const dis = _ccBtn("DISBAND SQUAD", "#ff4a1c", false, () => partyDisband(), "wide", n ? "THEY HOLD THE ROOMS THEY ARE IN" : "NOBODY TO DISBAND"); dis.classList.add("big", "full"); if (!n) dis.disabled = true; body.appendChild(dis);
    _ccDrawSquadOrders(body);
}

// The shard readout beside RECRUIT: "◆ 200" and "30 PER RECRUIT · 6 AFFORDABLE" (or "NEED 10 MORE" in red).
function ccShardsUpdate(el, car) {
    const cost = typeof recruitPrice === "function" ? recruitPrice() : typeof RECRUIT_COST !== "undefined" ? RECRUIT_COST : 30, have = typeof shardCount !== "undefined" ? shardCount : 0, n = cost ? Math.floor(have / cost) : 0;   // (cost 0: the tutorial's first recruit, js/clone.js recruitFreeNow)
    const sig = have + "|" + cost + "|" + !!car; if (el._sig === sig) return; el._sig = sig;
    el.classList.toggle("short", have < cost && !car);   // (the carousel's total is only what you have: the RECRUIT tile says what a follower costs, and how many you can afford)
    { const n = el.querySelector(".cc-sh-n"), ig = car ? _ccGem("shard", "#ffcf3a", 24) : ""; if (!ig) { n._sig = null; n.textContent = "\u25c6 " + have; } else if (n._sig !== have) { n._sig = have; n.innerHTML = ig + "<b>" + have + "</b>"; } }
    el.querySelector(".cc-sh-c").textContent = car ? "YOUR SHARDS" : !cost ? "YOUR FIRST RECRUIT IS FREE" : have < cost ? "NEED " + (cost - have) + " MORE" : cost + " EACH \u00b7 " + n + " AFFORDABLE";
}
// What the squad window shows: the squad in its slots (each one's level, health, form, element and state), and whether each is selected.
function _ccSqSig() {
    return partyOrdered().map(m => [m.partySlot, m.level || 1, Math.round((m.health || 0) / Math.max(1, m.maxHealth || 1) * 20), m.evolved || "", m.element, selectedUnits.has(m) ? "*" : "", (typeof unitStatus === "function" && unitStatus(m) || {}).text || ""].join(",")).join("|") + "#" + selectedUnits.size + "/" + partyMembers().length;
}
// Everything the side panel shows: the selection summary, the squad, the scope, the element, who would get world orders.
function _ccSideSigNow() {
    if (ccCarousel()) {   // the carousel's settings are for the creature in view
        const f = _ccFocus; if (!f) return "F-";
        if (f === CC_YOU) return "Y|" + (typeof equipPlayerSig === "function" ? equipPlayerSig() : "") + "|" + _ccDD + "|" + (typeof playerClassId === "function" ? playerClassId() : "") + "|" + (typeof classRank === "function" ? classRank() : "") + "|" + _ccYouHits().hp + "|" + (typeof partyMembers === "function" ? partyMembers().length : 0);   // (the player's card: its slots, the hand, its class, its health)
        return "F" + _ccUid(f) + "|" + [f.level, Math.round((f.health || 0) / 5), f.evolved, f.element, f.role, f.playStyle, f.partySlot, f.post, f.stance, f.isFollower].join() + "|" + JSON.stringify(ccSelectionSummary([f])) + "|" + _ccDD + "|" + ccRerollArmed + "|" + partyExileArmed([f]) + "|" + (typeof equipSig === "function" ? equipSig(f) : "") + "|" + (typeof energySig === "function" ? energySig(f) : "")
            + "|" + (f.partnerUid || "") + "|" + (typeof formationSig === "function" ? formationSig() : "") + "|" + (typeof breedArmed === "function" ? breedArmed(f) : "") + "|" + (typeof BREED !== "undefined" && typeof shardCount === "number" ? shardCount >= BREED.price : "");   // (the BREED button: its partner, its two taps, whether it can pay: js/breeding.js)
    }
    const pool = typeof getCommandPool === "function" ? getCommandPool().filter(f => !f.dead).length : 0;
    const one = ccSelectionList().length === 1 ? ccSelectionList()[0] : null, snap = one ? [one.level, Math.round((one.health || 0) / 5), one.evolved, one.element, typeof energySig === "function" ? energySig(one) : ""].join() : "";
    return JSON.stringify(ccSelectionSummary()) + "|" + snap + "|" + _ccDD + "|" + _ccSqSig() + "|" + partyExileArmed(ccSelectionList().filter(a => a.isFollower === true)) + "|" + squadMode + "|" + (typeof player !== "undefined" ? player.selectedElement : "") + "|" + ccRerollArmed + "|" + pool + "|" + (typeof unlockedElements !== "undefined" ? unlockedElements.size : 0);
}
// The squad-wide orders (they were the COMMAND page): who world orders go to, and orders for the whole pool. Appended to the side panel.
function _ccDrawSquadOrders(side) {
    side.appendChild(_ccEl("div", "cc-sel-title ccs", "SQUAD ORDERS"));
    side.appendChild(_ccEl("div", "cc-sel-sub", (ccSelectionList().length ? ccSelectionList().length + " SELECTED RECEIVE WORLD ORDERS" : (typeof getCommandPool === "function" ? getCommandPool().filter(f => !f.dead).length : 0) + " IN THE COMMAND POOL")));
    const grp = (t, kids) => { side.appendChild(_ccEl("div", "cc-sec", t)); const r = _ccEl("div", "cc-row wrap"); kids.forEach(k => r.appendChild(k)); side.appendChild(r); };
    if (!(typeof hudCorners === "function" && hudCorners())) grp("WHO GETS WORLD ORDERS (WHEN NOBODY IS SELECTED)", [   // (the corners layout has no element picker: the orders reach the whole squad, or the cards that are picked on the squad bar)
        _ccBtn("ALL ELEMENTS", "#19e6c1", squadMode === "all", () => radialSetScope(true), "wide", "THE WHOLE SQUAD"),
        _ccBtn("SELECTED ELEMENT: " + _ccElLabel(player.selectedElement), "#19e6c1", squadMode !== "all", () => radialSetScope(false), "wide", "ONE ELEMENT"),
    ]);
    grp("COMMANDS FOR THE POOL", [
        _ccBtn("SWITCH ROLES", "#ffe733", false, () => cycleCommandPoolRoles(), "wide", "BRAWLER → MAGE → TECHNICIAN"),
    ]);
}

function initCommandCenter() {
    if (typeof document === "undefined" || !document.body || document.getElementById("ccRoot")) return;
    const root = _ccEl("div"); root.id = "ccRoot"; document.body.appendChild(root);
}
try { initCommandCenter(); } catch (e) { /* no page (the test sandbox): the logic above still works */ }

