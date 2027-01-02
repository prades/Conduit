// THE FAN: the hand as giant cards (the owner, 2026-12-05: "Right now the cards are little little small rectangles when they should be giant cards in the bottom of the screen";
// of three drafts, "I like number one fan. The only thing I would change is the level indicator that's on the right side normally it should be moved to the left that way like you
// can see it on each fan the card"; docs/INSTINCT-BATTLES.md §9.8, design/battle/hand-draft-a-fan.png). With the deck (the Instinct game), in your round:
//   THE HAND    the squad's energy cards and tactic cards as the CARDS screen draws a card (js/cardsui.js _cdCard: the one card face, js/cardface.js, flat; docs/CARD-READABILITY.md
//               §9 step 4, build 2026-11-17ja), fanned along the bottom of the screen; what it costs now or why it waits on a tab over its top (.cf-st)
//   ITS OWN     the cards of the one shown (a follower's BASIC, its Secondary, its Ultimate and MOVE; the cube's own), in their battle look made big: not beside the hand but in its
//               place, one or the other (the owner, 2026-12-05: "switch between [attacks] and tactics [...] they'll be grayed out with a little arrow saying tactic cards or attack
//               moves and you can switch [...] by clicking the grayed out card at the very end that will open up all of the options in a card view [...] hand"; asked, "Toggle only").
//               THE SWITCH, a grey card at the fan's end, shows the other set: ATTACK MOVES from the hand, TACTIC CARDS from the attacks. A follower's chip tapped opens its
//               ATTACK MOVES, YOU's your hand. A follower's energy is not in its view: it is the orbs on its plate (the owner: "The followers don't have a hand of energy").
//               Shown anew (another one, or the other set), the cards rise in one after another (the owner: "they pop up whenever a new creature is selected"); an attack
//               with no picture of its own shows the creature's (one of its attack pictures: "it redraws them to show the card art")
//   THE SQUAD   the pop-up's chips stacked at the left, each with its level, health and energy: tapped, that one is shown (a follower: its ATTACK MOVES; YOU: your hand); a card let go on one, that one has it
//   A TAP       a card touched rises straight up at full size, to be read; dragged, it is played as the pop-up's cards are (js/cardbattle.js _cbDragStart, cardFanUnit: the one shown plays it,
//               or the one it is let go on)
// The pop-up is still made as before (js/cardbattle.js cardBattleScreen, _cbEnHandHTML; the tests read it): the fan is made from it, and the pop-up is hidden under the fan, its place
// kept (a card let go over the bottom of the screen is let go "over the pop-up", as before). Sizes, angles and words are the agent's. ?fan=off: the pop-up as it was.
const CARD_FAN = {
    w: 225, h: 315,        // a card's face, as the CARDS screen draws it (js/cardsui.js _cdSlab, game.html .cd-art)
    scale: 0.30,           // its height in the fan: this share of the screen's height (0.74 of its face on a 768-point iPad), kept between min and max
    min: 0.6, max: 0.9,
    up: 1.24,              // the card touched: this much bigger than the fan's, straight, risen
    raise: 70,             // its foot this far above the screen's bottom (points)
    span: 106,             // the step between two cards' middles at most (points; closer when the hand is long)
    tilt: 5,               // degrees a card turns for each place from the middle (less as the step narrows)
    drop: 6,               // how much lower each card sits, by its place from the middle squared (points)
    sink: 2,               // the middle card's foot this far below the screen's bottom (points): its name and words in sight
    robDull: 150,          // frames the robot's discard floats over its card (THE DISCARD, SEEN, 2026-12-20; game.html .cf-rdull)
    pop: 70,               // shown anew: each card rises this many ms after the one before (game.html cfPop, 340 ms each)
    flipOff: [34, 14],     // THE SWITCH sits this far right and down of its place in the fan, apart from the cards it is not (points), in the screen's shadowed corner (game.html .cf-shade)
    left: typeof glassOn === "function" && glassOn() ? 344 : 300, right: 226,
                           // the room the fan leaves at the left (the squad's chips, and RESET's icon at their right side: 262 before it; in the glass look the shelf, 300 wide, and RESET past
                           // its edge) and the right (points): BATTLE LOG, RUN and END TURN's column in the bottom right corner (188 wide, 12 from the edge: game.html .cb-acts; 200 in the
                           // glass look) and a gap; 30 before build 2026-11-17ku, when they stood at the top right
    tightAt: 84, rowAt: 40, rowScale: 0.62, rowUp: 0.58,   // (ONE HAND, _cfLayout: the step under which the chips are their sign alone; the step under which the hand is two rows, its cards' size at most, and how much of a card's height the back row is raised)
    tap: 8,                // a touch that moves less than this (points) is a tap: the card rises and stays up
    peek: 46               // A CARD DRAGGED (the owner, 2026-12-13: "Cards drop while dragging"): the hand slides down, this much of each card's top left in sight at the bottom (points); let go
                           // there, or on the squad's plates, as before over the hand. A MODIFY card's attack cards stay up, to be let go on. The agent's size, provisional
};
function _cfFaceWords(id, face) { const m = typeof cardMakerOf === "function" ? cardMakerOf(id) : null; return cardFaceFx(face, m ? c => _cmKey(CARD_MAKERS[m], c) : null); }   // (a card's words, in its maker's colours: an OVERLOADED card's, js/cardburn.js)
function cardFanOn() { return typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && !(typeof location !== "undefined" && /[?&]fan=off(&|$)/.test(location.search || "")); }
let _cf = null;   // { el, key, up, html, view, who, popAt }: the fan's layer (#cbFan, in the battle screen), what it was made from, the card risen, the column, which set is shown
                  // ("hand" or "own"), whose cards they are, and when they were shown anew
// the one who plays a card of the fan: the one shown (js/cardbattle.js _cbDragStart asks it, for a card in no column)
function cardFanUnit(card) { const m = card && card.closest ? card.closest(".cf-mt") : null; if (m) return m._cfU || null; return card && card.closest && card.closest("#cbFan") && typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF || null : null; }   // (a MODIFY card's attack cards, raised: their follower's, cardFanTargets)
// the card drawn for a card of the hand: its energy card or its tactic card (BLOCK is one); none for SHUFFLE (nobody's card): it keeps its battle look
function _cfCardOf(kind, id, maker) {
    if (kind === "energy") return typeof energyCardOf === "function" ? energyCardOf(id, maker) : null;
    const t = kind === "block" ? "block" : kind === "chance" || kind === "team" ? id : null; return t && typeof tacticCardOf === "function" ? tacticCardOf(t) : null;   // (a TEAM card too: its tactic card's face)
}
// WHICH COMPANY PRINTED EACH ENERGY CARD OF THE HAND (docs/CARD-MAKERS.md §4b; the owner, 2026-12-28: "Can't tell in a fight": a look only). The battle knows an energy card by its element alone, so the fan
// gives each one a company out of your own cards of that element (js/energy.js energyMakerEach), in an order of its own for every battle (never Math.random: nothing of a battle may turn on a look). It
// keeps it while it is in the hand; the one you took hold of last is the one that went; one that comes back the same round comes back as it was.
let _cfEn = { fight: null, round: null, by: {}, gone: {}, bag: {}, held: null };
function _cfEnBag(el) {
    const B = _cfEn.bag[el]; if (B && B.length) return B.pop(); const L = typeof energyMakerEach === "function" ? energyMakerEach(el) : []; if (!L.length) return "";
    let s = ((_cfEn.fight | 0) * 7919 + el.length * 131 + el.charCodeAt(0) * 17 + (_cfEn.round | 0) * 31) >>> 0; for (let i = L.length - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = (s >>> 8) % (i + 1), t = L[i]; L[i] = L[j]; L[j] = t; }
    _cfEn.bag[el] = L; return L.pop();
}
function cardFanEnergyMakers(els) {   // the hand's energy, in order -> each one's company
    const E = _cfEn, b = typeof _cb !== "undefined" ? _cb : null, f = b ? b.fights | 0 : 0, r = b ? b.round | 0 : 0; if (E.fight !== f) { E.fight = f; E.bag = {}; E.by = {}; E.round = null; } if (E.round !== r) { E.round = r; E.gone = {}; E.held = null; }
    const n = {}; for (const el of els) n[el] = (n[el] || 0) + 1;
    for (const el of new Set(Object.keys(n).concat(Object.keys(E.by)))) { const L = E.by[el] || (E.by[el] = []), G = E.gone[el] || (E.gone[el] = []), want = n[el] || 0;
        while (L.length > want) { const at = E.held && E.held.el === el ? L.indexOf(E.held.mk) : -1; E.held = null; G.push(L.splice(at < 0 ? L.length - 1 : at, 1)[0]); }
        while (L.length < want) L.push(G.length ? G.pop() : _cfEnBag(el)); }
    const k = {}; return els.map(el => E.by[el][k[el] = k[el] === undefined ? 0 : k[el] + 1]);
}
// a chip's own: the follower its data-i names, the cube for data-you
function _cfChipUnit(ch) { if (ch.hasAttribute("data-you")) return typeof player !== "undefined" ? player : null; const sq = typeof _cb !== "undefined" && _cb.squad ? _cb.squad : []; return sq[+ch.getAttribute("data-i")] || null; }
function _cfChipWords(ch, f) {
    if (!f) return "";
    if (ch.hasAttribute("data-you") && typeof cubeOptionsOn === "function" && cubeOptionsOn()) return "POWER " + cubePower() + "/" + CUBE_POWER + " · " + (cubeIsOpen() ? "YOUR OPTIONS · TAP FOR THE HAND" : "TAP FOR YOUR OPTIONS");   // (THE CUBE'S OPTIONS: its bar is its power, js/cubeoptions.js)
    if (ch.hasAttribute("data-you")) { const mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3, hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)); return hp + "/" + mx + " · YOUR HAND"; }
    const n = typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).length : 0;
    return "LV " + (f.level || 1) + " · " + (typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.max(0, Math.round(f.health || 0))) + "/" + Math.round(f.maxHealth || 0) + " · " + (n ? n + " ENERGY" : "NO ENERGY");
}
function _cfChipCol(ch, f) {
    if (ch.hasAttribute("data-you")) return typeof classColour === "function" && typeof playerClassKey !== "undefined" ? classColour(playerClassKey) : "#ffe733";
    return f && f.element && typeof energyColor === "function" ? energyColor(f.element) : "#19e6c1";
}
// THE SQUAD'S PLATES (the owner, 2026-12-05, then "write the full creatures name there instead and then have an icon for brawler, mage, and technician and the spacing between [...] the roster cards should be smaller": "make that a little cooler with actual pictures of the creatures and actual health bars. And when an energy shows up there, it should show up in
// the middle of the border, and it should like flicker around a circle"; of three drafts, "1 but energy icons too": the HEX PLATE, its energy on the top edge toward the right). Each chip: the
// creature's picture in a hexagon standing out of the plate's left end (the Command Center's thumbnail, js/commandcenter.js _ccThumb; the cube's own, _cbYouThumb), its name and level, its health
// as a segmented bar (green, yellow under 60%, red under 30%) with its numbers, and each energy on it an orb of its element's colour with the element's icon (js/icons.js), a ring spinning round it.
// The old words stay in the chip, out of sight, for a screen reader and the tests. The look, the segments and the colours' steps are the agent's.
const CF_PLATE = { segs: 12, mid: 0.6, low: 0.3, thumb: 144, youRow: 0, youFit: 0.86 };   // (thumb: the picture's canvas, 144 since 2026-12-21: about the plate's window at an iPad's 2 pixels a point, 96 was stretched soft; youRow: the cube's facing in its sheet, js/hdsprites.js hdRow: 0 turned to the side)
const _cfThumbs = new Map();   // a unit's picture, drawn once (its key: the unit's id, form and element), the same canvas moved into each new plate
function _cfThumb(f, you, col, tile) {   // (tile: its 2ND roster tile's own copy, 2026-12-19: one canvas cannot stand in two plates)
    const key = (you ? "you|" + col : (f.uid || f.id || "") + "|" + (f.evolved || "") + "|" + (f.element || "")) + (tile ? "|" + tile : ""); let cv = _cfThumbs.get(key);
    if (!cv) { cv = document.createElement("canvas"); cv.width = cv.height = CF_PLATE.thumb; const draw = () => { try { if (you) { if (!_cfYouModel(cv)) _cbYouThumb(cv, col); } else if (typeof _ccThumb === "function") { _ccThumb(cv, f); const w = f.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[f.evolved] : null; cv._whole = !w || typeof _evoImg !== "function" || !!_evoImg(w); } } catch (e) {} }; draw();   // (_whole: drawn from its own sheet, not what stands in while that loads: js/effectmarks.js _fxFace)
        if (you && !_cfYouModel(null)) { let n = 0; const again = () => { if (_cfYouModel(null)) draw(); else if (++n < 40) setTimeout(again, 300); }; setTimeout(again, 300); }   // (its sheet still loading)
        const d = !you && f.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[f.evolved] : null;
        if (d && typeof _evoImg === "function" && !_evoImg(d)) { let n = 0; const again = () => { if (_evoImg(d)) draw(); else if (++n < 40) setTimeout(again, 300); }; setTimeout(again, 300); }   // (its sheet still loading: drawn again when it has come)
        _cfThumbs.set(key, cv); if (_cfThumbs.size > 40) _cfThumbs.delete(_cfThumbs.keys().next().value); }
    return cv;
}
// YOU's picture: the cube turned to the side (the owner, 2026-12-05: "a turn to the side, a 3D image of him"), a still frame of its sheet baked from its 3D model (js/hdsprites.js; its class
// gear's sheet when it has one, as drawHdPlayer chooses). `cv` null: only whether the sheet is ready
function _cfYouModel(cv) {
    if (typeof _hdImg !== "function" || typeof HD_BOX === "undefined") return false;
    const gear = typeof playerGearSheet === "function" ? playerGearSheet(false) : null; let key = gear && HD_BOX[gear.key] ? gear.key : null, img = key ? _hdImg(key) : null;
    if (!img) { key = "player"; img = _hdImg(key); } if (!img) return false; if (!cv) return true;
    const g = cv.getContext && cv.getContext("2d"); if (!g) return false; const B = HD_BOX[key], W = cv.width, H = cv.height, k = Math.min(W / B.cw, H / B.ch) * CF_PLATE.youFit;
    g.clearRect(0, 0, W, H); g.drawImage(img, 0, CF_PLATE.youRow * B.ch, B.cw, B.ch, (W - B.cw * k) / 2, (H - B.ch * k) / 2 + H * 0.04, B.cw * k, B.ch * k); return true;
}
function _cfPlate(c, ch, f) {
    if (typeof uniformOn === "function" && uniformOn()) { uniPlate(c, ch, f); return; }   // (THE UNIFORM BATTLE SCREEN, js/battleui.js: behind ?uniform)
    const you = ch.hasAttribute("data-you"), name = c.textContent, words = _cfChipWords(ch, f), col = _cfChipCol(ch, f); c.textContent = "";
    let hp = 0, mx = 1, lv = "";
    if (you && typeof cubeOptionsOn === "function" && cubeOptionsOn()) { mx = CUBE_POWER; hp = cubePower(); }   // (THE CUBE'S OPTIONS: nothing hurts the cube; its bar is its three power points)
    else if (you) { mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3; hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)); }
    else if (f) { hp = typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.max(0, Math.round(f.health || 0)); mx = Math.max(1, Math.round(f.maxHealth || 1)); lv = "LV " + (f.level || 1); }
    const segs = you ? mx : CF_PLATE.segs, k = Math.max(0, Math.min(1, hp / mx)), on = you ? hp : hp > 0 ? Math.max(1, Math.round(k * segs)) : 0, tone = you ? " you" : k > CF_PLATE.mid ? "" : k > CF_PLATE.low ? " mid" : " low";   // (YOU: one yellow block a point, the owner: "it should only have 3 yellow bars for him")
    const en = !you && f && typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f) : [];
    const role = !you && f && f.isFollower ? (f.role === "sniper" || f.role === "camper" ? f.role : "brawler") : null;
    let h = '<i class="cf-pl"></i><i class="cf-hex"><i class="cf-pic"></i></i><span class="cf-w">' + (role ? '<i class="cf-role" title="' + _cfEsc(typeof roleLabel === "function" ? roleLabel(role) : role) + '"></i>' : "") + '<b class="cf-nm">' + _cfEsc(name) + '</b>' + (lv ? '<i class="cf-lv">' + lv + '</i>' : "") + '<i class="cf-bar' + tone + '">';
    for (let i = 0; i < segs; i++) h += i < on ? '<b class="on"></b>' : '<b></b>';
    h += '</i><i class="cf-hp">' + hp + ' / ' + mx + '</i></span><small class="cf-words">' + _cfEsc(words + (!you && f && typeof passiveText === "function" ? " · " + passiveText(f) : "")) + '</small>';   // (PASSIVES on the battle plate's words)
    let tags = !you && f && typeof cardBattleCharged === "function" ? cardBattleCharged(f) : [];
    if (ch.hasAttribute("data-ord")) tags = [{ tag: ch.getAttribute("data-ord"), line: null, ord: true }].concat(tags);   // (ONE OF ITS TWO TILES, 2026-12-19: 1ST or 2ND and the order it holds, before what waits on it)   // WHAT WAITS ON IT (js/cardbattle.js cardBattleCharged: FOCUSED ×2, STALKING, a block...): the first two, a tag under its bar
    if (tags.length) h += '<i class="cf-tag' + (tags[0].line ? " cf-charged" : "") + (tags[0].ord ? " cf-ord" : "") + '">' + _cfEsc(tags.slice(0, tags[0].ord ? 1 : 2).map(t => t.tag).join(" \u00b7 ")) + '</i>';
    const nw = !you && f && typeof cardBattleEnergyFresh === "function" ? cardBattleEnergyFresh(f) : [];   // (THIS ROUND'S ENERGY: a dashed ring, js/cardbattle.js _cbEnNw; RESET gives it back)
    const was = f && !you ? _cfOrbsWas.get(f) : undefined; if (f && !you) _cfOrbsWas.set(f, en.length);   // (THE GLASS LOOK: an energy just put on pours into its cubby; not again at every rebuild)
    en.forEach((el, i) => { const ec = typeof energyColor === "function" ? energyColor(el) : "#cfd8e3", ic = typeof energyIcon === "function" ? energyIcon(el, 14) : "", duo = typeof energyDuo === "function" ? energyDuo(el) : { cls: "", css: "" };
        h += '<i class="cf-orb' + duo.cls + (nw.indexOf(i) >= 0 ? " cf-new" : "") + (was !== undefined && i >= was ? " cf-pour" : "") + '" data-n="' + i + '" data-el="' + _cfEsc(el) + '" style="--e:' + ec + duo.css + ';--n:' + i + '">' + ic + (nw.indexOf(i) >= 0 ? '<b class="cf-dash"></b>' : "") + '<em class="cf-no"></em></i>'; });   // (cf-no: its place in the paying order, shown while it is slid or a cost is lit)
    if (!you && f && typeof glassOn === "function" && glassOn()) { const K = _cfCubs(f, en.length); h += K.html; c.style.setProperty("--m", String(en.length)); c.style.setProperty("--cs", K.cs + "px"); c.style.setProperty("--cx", CF_CUBS.x + "px"); }   // (THE GLASS LOOK: its cubbies, the energy in them)
    if (!you && f && ch.getAttribute("data-n") !== "2" && typeof fxOn === "function" && fxOn()) h += fxRowHTML(f);   // (THE EFFECT MARKS, js/effectmarks.js: what the dice and the cards do to it now, along the plate's foot; the row is there with nothing in it too, so no plate changes height)
    c.innerHTML = h;
    const pic = c.querySelector(".cf-pic"); if (pic) pic.appendChild(_cfThumb(f || {}, you, col, ch.getAttribute("data-n") === "2" ? 2 : 0));
    // DICE CORE (owner 2026-12-24): little dice-core button bottom-right on its battle roster card, public live face, tap to inspect it / open its upgrades
    // (2 energy a face, js/dicecore.js); in round 1, while your one roll waits, a tap rolls it.
    if (!you && f && typeof diceChipButton === "function") {
        const chip = diceChipButton(f, "cf-dice"); if (chip) c.appendChild(chip);
        if (typeof diceTraitBadge === "function") { const tb = diceTraitBadge(f, "cf-trait", true); if (tb) c.appendChild(tb); }   // (behavior trait glyph bottom-left; die bottom-right, owner 2026-12-24)
    }
    const ri = role ? c.querySelector(".cf-role") : null; if (ri) { const gem = typeof glassOn === "function" && glassOn() && typeof CLASS_ICON !== "undefined" ? iconSVG(CLASS_ICON[role], CARD_FACE_ROLE[role] || "#8fe3ff", 17) : ""; if (gem) { ri.classList.add("gem"); ri.innerHTML = gem; } else ri.appendChild(_cfRoleIcon(role)); }   // (its class's emblem, js/icons.js, the same on every screen since 2026-12-25)
}
// THE CUBBIES (the glass look, docs/UI-STYLE.md; the owner, 2026-12-20: "Cubbies for the energy on the roster side bar", "up to its Ultimate"; the draft approved, "Keep it"): under a
// follower's name and health a row of small recesses, one for each energy its Ultimate costs (js/cardbattle.js ENERGY_COSTS; more if more is on it), 2ND over the one its second attack
// costs (a Technician's utility Secondary its own, js/techsecond.js), ULT over the last; its energy lit in them as gems from the left, the one that pays first at the right end of the row
// (game.html .cf-orb). CF_CUBS: where the row starts in the cubicle, a cubby's width, the most room it takes, the widest step. Its sizes the agent's, from the draft
const CF_CUBS = { x: 74, w: 15, room: 146, step: 18.2 };   // (room 146, was 174, 2026-12-25: clear of the die at the plate's right end)
const _cfOrbsWas = new WeakMap();   // (how many energy each follower's plate showed last: the new ones pour in)
function _cfCubs(f, on) {
    const c = f && f.evolved && typeof ENERGY_COSTS !== "undefined" ? ENERGY_COSTS[f.evolved] : null, cut = k => typeof equipCostCut === "function" ? equipCostCut(f, k) : 0, ult = c ? Math.max(ULT_COST_LEAST, c[1] - cut("ult")) : 0; let sec = c ? c[0] : 0;   // (its equip cards' discounts, 2026-12-21: js/cards.js equipCostCut)
    if (c) { try { const md = typeof followerMoveDef === "function" ? followerMoveDef(f) : null, ids = md && typeof evoMoveIds === "function" ? evoMoveIds(md) : [], id = ids.length && typeof techSecondId === "function" ? techSecondId(f, ids[0]) : ids[0], t = id && typeof techSecondCost === "function" ? techSecondCost(id) : undefined; if (t !== undefined) sec = t; } catch (e) { /* its card's cost */ } sec = Math.max(0, sec - cut("move")); }
    const n = Math.max(ult, on || 0), cs = n > 1 ? Math.min(CF_CUBS.step, (CF_CUBS.room - CF_CUBS.w) / (n - 1)) : CF_CUBS.step, at = i => Math.round((CF_CUBS.x + i * cs) * 10) / 10;
    let html = ""; for (let i = 0; i < n; i++) html += '<i class="cf-cub" style="left:' + at(i) + 'px"></i>';
    if (sec >= 1 && sec < ult) html += '<i class="cf-mk" style="left:' + (at(sec - 1) - 1) + 'px">2ND</i>';
    if (ult >= 1) html += '<i class="cf-mk ult" style="left:' + (at(ult - 1) - 2) + 'px">ULT</i>';
    return { n, sec, ult, cs: Math.round(cs * 100) / 100, html };
}
// a role's emblem (js/draw.js _drawRoleEmblem: BRAWLER crossed blades, MAGE a spark, TECHNICIAN a gear), drawn once a role, copied into each plate
const _cfRoles = new Map();
function _cfRoleIcon(role) {
    let src = _cfRoles.get(role); if (!src) { src = document.createElement("canvas"); src.width = src.height = 40; const g = src.getContext && src.getContext("2d"); if (g && typeof _drawRoleEmblem === "function") { g.scale(4, 4); try { _drawRoleEmblem(g, role, "#ffffff"); } catch (e) {} } _cfRoles.set(role, src); }
    const cv = document.createElement("canvas"); cv.width = cv.height = 40; const g = cv.getContext && cv.getContext("2d"); if (g) g.drawImage(src, 0, 0); return cv;
}
// THE TAB over a card's top: what it costs now or why it waits. In the glass look (2026-12-25) a cost with a part from the bank says only that part, with the bank's icon: the gem on the card says
// the rest (the whole of it, 2 ENERGY · 2 FLUX · 1 FROM BANK, was cut at both ends); the whole of it stays its title and its label
function _cfTab(t) {
    const r = document.createElement("i"), full = String(t).trim(), m = typeof glassOn === "function" && glassOn() ? /^\d+ ENERGY \u00b7 (?:.* \u00b7 )?(\d+ FROM BANK)$/.exec(full) : null; r.className = "cf-st"; r.textContent = m ? m[1] : full; if (r.textContent.length > 16) r.classList.add("cf-long");
    if (m) { r.title = full; r.setAttribute("aria-label", full); if (typeof iconSVG === "function" && r.insertAdjacentHTML) r.insertAdjacentHTML("afterbegin", iconSVG("bank", "#ffd84a", 15)); } return r;
}
function _cfEsc(t) { return String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]); }
// RESET's button (the owner, 2026-12-06: "a reset button above each follower's roster card, allowing you to redo what they do"; then, of the first look, a tab with the word over the plate:
// "they don't need to be on top, they need to be on the side. And it just needs to be a little refresh icon", marked at the plate's right end): a round refresh icon at the right side of the
// plate of each follower with something to take back in your planning (an order, a tactic card placed on it). Its drawing, size and showing it only then are the agent's, provisional
// (docs/OPEN-QUESTIONS.md §2-next)
const CF_RESET_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M20.6 3.4v5.4h-5.4z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
function _cfMayReset(f) { return typeof planOn === "function" && planOn() && typeof _cb !== "undefined" && !_cb.playing && !!_cb.turn && _cb.turn.who === "you" && typeof cardBattleResetCan === "function" && cardBattleResetCan(f); }
// called by cardBattleScreen each frame with the pop-up's column as made (its chips and the one shown) and whether it is away (not your round): the fan follows it
// AN OWN CARD ON THE ONE CARD FACE (docs/CARD-READABILITY.md §9 step 4, build 2026-11-17ja; the owner, 2026-12-07, "Sep 4" for "Step 4"): a follower's BASIC, Secondary and Ultimate,
// a tactic card placed or ordered (the cube's options keep the look of their own the owner chose, 2026-12-05), drawn by js/cardface.js cardFaceHTML from the pop-up card it is a copy of (js/cardbattle.js _cbCardHTML): ACTION in the band
// (§4.1: a follower's own attacks are ACTION; a tactic card its own type), what it costs in the gem (data-cost; a basic attack FREE), its kind and element, its name, "Its own",
// its picture with its damage type's badge (or its symbol), its words (js/cardshapes.js, until step 5 rewrites them), its charge or recharge in the foot, the MODIFY cards on it
// at the foot's right (with the liquid border, §4.4, kept round the card). Its state (READY, 2 ENERGY · 1 FROM HAND, ORDER 1 · TAKE BACK...) on the tab over its top, as a hand
// card's. The pop-up card's parts stay in it, hidden (game.html .cf-faced), so the rest of the fan reads them as before. The kind words are the agent's, provisional.
const CF_KIND = { basic: "BASIC ATTACK", move: "SECONDARY", ult: "ULTIMATE", block: "BLOCK" };
function _cfOwnModel(s, f) {
    const q = sel => { const e = s.querySelector(sel); return e ? String(e.textContent || "").trim() : ""; }, kind = s.dataset.kind || "", id = s.dataset.id || "";
    const art = s.querySelector(".cb-art"), pm = art && art.style ? /url\(["']?([^"')]+)["']?\)/.exec(art.style.backgroundImage || "") : null, pic = pm ? pm[1] : null;
    const ty = s.querySelector(".cb-type"), typ = ty ? String(ty.getAttribute("title") || "").toLowerCase() : null, tt = (String(s.className).match(/\btt-([a-z]+)\b/) || [])[1] || null;
    const you = typeof player !== "undefined" && f === player, lab = f && !you && f.element && f.element !== "none" && typeof energyLabel === "function" ? energyLabel(f.element) : "";
    const ico = kind === "option" ? "option:" + id : kind === "basic" ? "basic" : kind === "block" ? "block" : null, has = typeof cardIconHas === "function";
    const cost = s.dataset.cost !== undefined && s.dataset.cost !== "" ? +s.dataset.cost : kind === "basic" ? 0 : null, mods = q(".cb-mods");
    const F = /^(basic|move|ult)$/.test(kind) && typeof cardShapeFace === "function" ? cardShapeFace(f, kind, id || null) : null;   // (step 5: its target, shape and words in the face's markup, js/cardshapes.js)
    const B = kind === "block" && typeof TACTIC_BLOCK !== "undefined" ? TACTIC_BLOCK : null;   // (ITS OWN BLOCK, every follower's like its basic attack since 2026-12-11, docs/INSTINCT-BATTLES.md §9.33: BLOCK's own words)
    return { form: typeof formCardOf === "function" ? formCardOf(f, kind, q(".cb-tag")) : null,   /* (AN EVOLVED FOLLOWER'S OWN CARD, on the uniform screen: its species' border, js/formcards.js) */ type: tt || "action", cost, target: F ? F.target : B ? B.tgt : "", shape: F ? F.shape : B ? B.shape : null, kind: CF_KIND[kind] ? CF_KIND[kind] + (lab ? " \u00b7 " + lab : "") : q(".cb-tag"), col: (s.style && s.style.getPropertyValue("--k")) || null,
        name: q(".cb-nm"), who: kind === "option" ? "The cube's option" : you ? "Yours" : "Its own", fx: F ? F.fx || (kind === "basic" ? "Its everyday hit." : "") : B ? B.face : q(".cb-fx"), pic, typ: pic ? typ : null, sym: pic ? null : ico && has && cardIconHas(ico) ? ico : typ && has && cardIconHas("type:" + typ) ? "type:" + typ : null,
        footL: q(".cb-rc").toLowerCase().replace(/^./, c => c.toUpperCase()).replace(/(\d+)/g, "<b>$1</b>"), footR: mods ? mods.replace(/^\+\s*/, "+ ") : "" };
}
// THE CLASS CARD'S FACE (the owner, 2026-12-20: "a real polish that would make each class card recognizable and apart from the regular series cards, like the tactic cards", "the class icon prominently in
// the background, as well as a new player class background texture"; draft 1, design/cards/class/class-cards-draft1.jpg, "Approved"; docs/PLAYER-CLASSES.md): a class card (one of the cube's options,
// js/cubeoptions.js) in a frame of its own, cut corners and a bevel in its class's colour; the shared player-class texture (the cube's screen: a glowing dot mesh and scan lines) tinted in that colour;
// its class's icon big behind it (js/cardicons.js "class:<class>"); CLASS CARD and the class in the band; its power dots and its Instinct level; its own symbol in a round medallion; its words; THE
// CUBE PLAYS IT at its foot. What it asks now (NEEDS 2 POWER, PICK SECOND...) on the tab over its top, as any card's. The pop-up card's own parts stay under it (the tests and the drag read them).
const CF_CLASS_AIM = { ally: "DROP ON ONE OF YOURS", ally2: "ONE OF YOURS, THEN ANOTHER", foe: "DROP ON AN ENEMY", none: "DROP IT ON THE FIGHT" };
function _cfClassFace(d) {
    const id = d.dataset.id, O = typeof CUBE_OPTIONS !== "undefined" ? CUBE_OPTIONS[id] : null; if (!O || typeof cardIconSvg !== "function") return false;
    const col = typeof cubeClsColour === "function" ? cubeClsColour(O.cls) : "#ffb347", cn = typeof cubeClsName === "function" ? cubeClsName(O.cls) : String(O.cls).toUpperCase(), big = cardIconSvg("class:" + O.cls);
    const trick = typeof CUBE_TRICK !== "undefined" && O.cls === CUBE_TRICK.cls, pay = trick && O.instinct > 0 && !O.cost ? O.instinct + " INSTINCT" : Math.max(0, Math.min(3, O.cost || 0)) + " POWER";   // (A TRICK CARD, any class's: TRICK CARD in its band, ANY CLASS for its class; its Instinct at its foot)
    const aim = CF_CLASS_AIM[O.aim === "ally" && O.pick === 2 ? "ally2" : O.aim] || CF_CLASS_AIM.none, cost = Math.max(0, Math.min(3, O.cost || 0)), dots = "<b class=\"on\"></b>".repeat(cost) + "<b></b>".repeat(3 - cost);
    const f = document.createElement("div"); f.className = "cl-face"; f.style.setProperty("--k", col);
    f.innerHTML = '<i class="cl-tex"></i><i class="cl-big">' + big + '</i><i class="cl-band"><span>' + (trick ? "TRICK CARD" : "CLASS CARD") + '</span><span class="cl-cls">' + big + (trick ? "ANY CLASS" : _cfEsc(cn)) + '</span></i>'
        + '<i class="cl-pw">' + dots + '</i><i class="cl-lv">LV ' + (O.level || 1) + '</i><i class="cl-med">' + cardIconSvg("option:" + id) + '</i>'
        + '<b class="cl-nm' + (String(O.name).length > 16 ? " cl-xlong cl-xxlong" : String(O.name).length > 14 ? " cl-xlong" : String(O.name).length > 11 ? " cl-long" : "") + '">' + _cfEsc(O.name) + '</b><i class="cl-aim">' + aim + '</i><span class="cl-fx">' + _cfEsc(O.fx || "") + '</span><i class="cl-ft">THE CUBE PLAYS IT \u00b7 ' + pay + '</i>';
    d.appendChild(f); d.classList.add("cf-classed"); if (trick) d.classList.add("cf-trick"); d.style.setProperty("--k", col);
    const st = d.querySelector(".cb-st"), t = st ? String(st.textContent).trim() : ""; if (t && !/^POWER \d$/.test(t) && !/^\d INSTINCT$/.test(t)) { const r = document.createElement("i"); r.className = "cf-st"; r.textContent = t; if (t.length > 16) r.classList.add("cf-long"); d.appendChild(r); }
    return true;
}
function _cfFace(d, f) {
    if (typeof cardFaceHTML !== "function" || !d.querySelector || d.dataset.kind === "option") return false;   // (the cube's options keep the look of their own: the owner, 2026-12-05, "A look of their own")
    const kind = d.dataset.kind || "", o = kind === "chance" && d.dataset.id !== undefined ? _cfCardOf(kind, d.dataset.id) : null;   // (a BLOCK is a follower's own since 2026-12-11, drawn as its attacks are; it was a card of the hand)
    let face = null; if (o && typeof _cdCard === "function") face = _cdCard(o, ""); else { face = document.createElement("div"); face.className = "cd-card cd-fcard"; const a = document.createElement("div"); a.className = "cd-art"; a.innerHTML = cardFaceHTML(_cfOwnModel(d, f)); face.appendChild(a); }
    face.classList.add("cf-face"); { const im = face.querySelector(".fc-prod"); if (im) { im.loading = "eager"; im.decoding = "sync"; } }   // (a maker's product, js/cardmakers.js: in the hand it is there at once, never a blank card)
    d.appendChild(face); d.classList.add("cf-faced");
    const st = d.querySelector(".cb-st"); if (st && st.textContent && !/^(FREE|READY|\d+ ENERGY)$/.test(st.textContent.trim())) { const tb = typeof uniformOn === "function" && uniformOn() && typeof uniCardPrice === "function" ? uniCardPrice(d, st.textContent) : _cfTab(st.textContent); if (tb) d.appendChild(tb); }   // (what it costs is the gem's: a tab only for what the gem does not say)
    return true;
}
// ITS DAMAGE ON AN ATTACK CARD, before it is picked (js/attackguess.js attackGuessCard; the owner, 2027-01-02)
function _cfDmg(d, f, c, at) { const fc = d.querySelector && d.querySelector(".cf-face"), e = fc && /^(basic|move|ult)$/.test(c.kind || "") && typeof attackGuessBadge === "function" ? attackGuessBadge(f, c, at) : null; if (e) fc.appendChild(e); }
// the tactic cards of the deck in use, for their pictures (js/cardmakers.js cardMakersWarm)
function _cfDeckIds() { const D = typeof deckActive === "function" ? deckActive() : null; return D && D.cards && typeof deckKeyKind === "function" ? Object.keys(D.cards).filter(k => deckKeyKind(k) === "tactic").map(deckKeyId) : []; }
function cardFanSync(E, html, away) {
    if (!E || !E.scr || typeof document === "undefined" || !document.createElement) return;
    if (away && typeof uniBankFlyHold === "function" && uniBankFlyHold()) away = false;   // (THE HAND'S ENERGY ON ITS WAY TO YOUR BANK, js/battleui.js, the owner, 2026-12-27: your tile stays up till the last one has clicked in)
    const on = cardFanOn(); if (E.scr.classList) E.scr.classList.toggle("cf-on", on);
    if (!on) { if (typeof cardInfoHide === "function") cardInfoHide(); if (_cf && _cf.el && _cf.el.remove) _cf.el.remove(); if (_cf && _cf.bank && _cf.bank.remove) _cf.bank.remove(); _cfPileClose(); _cf = null; return; }
    if (!_cf) { _cf = { el: null, key: "", up: null, html: "", view: "hand", who: undefined, popAt: -1e9 }; if (typeof cardMakersWarm === "function") cardMakersWarm(_cfDeckIds()); if (typeof formCardsWarm === "function") formCardsWarm(typeof _cb !== "undefined" ? _cb.squad : [], _cfDeckIds()); }   // (the deck's products fetched as the battle begins)
    if (!_cf.el || !_cf.el.isConnected) { const el = document.createElement("div"); el.id = "cbFan"; el.addEventListener("pointerdown", _cfDown); el.addEventListener("click", _cfClick); E.scr.appendChild(el); _cf.el = el; _cf.key = ""; }
    if (_cf.el.classList) _cf.el.classList.toggle("away", !!away); if (_cf.bank && _cf.bank.classList && typeof uniformOn === "function" && uniformOn()) _cf.bank.classList.toggle("away", !!away);   /* (THE UNIFORM BATTLE SCREEN: the bank is on your tile, and goes with it) */ if (away && _cf.up && typeof cardInfoHide === "function") { _cf.up = null; cardInfoHide(); _cf.key = ""; }   // (the orders play out: the card read is let down, its pop-out gone)
    _cfBank(E);   // (THE ENERGY BANK at the top left, and the link that feeds it: below)
    if (_cf.orb) return;   // (an orb held on its plate, REARRANGING: nothing made anew under the finger)
    const sq = (typeof _cb !== "undefined" && _cb.squad) || [], live = sq.map(f => f ? (typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.round(f.health || 0)) + ":" + (typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).join("") : "") + "/" + (typeof cardBattleEnergyFresh === "function" ? cardBattleEnergyFresh(f).join("") : "") + ":" + (typeof cardBattleCharged === "function" ? cardBattleCharged(f).map(t => t.tag).join("+") : "") : "").join(",");
    const key = html + "|" + live + "|" + sq.map(f => f && _cfMayReset(f) ? 1 : 0).join("") + "|" + _cf.view + "|" + (typeof innerWidth === "number" ? innerWidth + "x" + innerHeight : "") + "|" + (typeof cubeIsOpen === "function" && cubeIsOpen() ? "open" : "") + (typeof cubePower === "function" ? cubePower() : "") + "|" + _cfRobKey() + "|" + (typeof cardBurnPicking === "function" ? cardBurnPicking() + JSON.stringify(_cb.tc && [_cb.tc.way, _cb.tc.here, _cb.ashPick && _cb.ashPick.got] || 0) : "") + "|" + (typeof uniSpeedSig === "function" ? uniSpeedSig() : "");   // (a Fire card's way, and FEED THE FIRE waiting: js/cardburn.js)
    if (typeof uniSync === "function") uniSync();   // (THE UNIFORM BATTLE SCREEN, js/battleui.js: the page's class before the shelf is made and measured)
    if (_cf.key !== key && !(typeof uniSlideHeld === "function" && uniSlideHeld())) { _cf.key = key; _cf.html = html; _cfBuild(html); _cfHeldAgain(); if (typeof _cbDrag !== "undefined" && _cbDrag && _cbDrag.onto && typeof _cbOntoMark === "function") _cbOntoMark(_cbDrag.onto, !_cbDrag.ontoWhy); _cf.costK = null; _cfSquadLean(); _cfBankDock(); if (typeof cardCondSync === "function") cardCondSync(true); }   // (THE ENERGY CONDUIT over the shelf made anew)
    _cfCostLight(); if (typeof cardCondSync === "function") cardCondSync();   // (a card with a condition lit while it is met: js/formcards.js)
    if (typeof uniSync === "function") uniSync();
}
// THE DECK HELPER (the drone by the hand, DECK n · USED n, SEARCH ENERGY, REFRESH HAND; 2026-12-20) REMOVED the same day (the owner: "I'm sorry I had you make this whole little deck bot thing,
// but I think the real solution here is to have it to where energies and tactic cards are different things"; "Remove it"). In its place:
// THE ENERGY BANK (the owner, 2026-12-20: "shoots energy to your energy little bank on the top left [...] a little circular little meter that has all your energy [...] and you can pull the
// energies to your followers like normal"; docs/TACTIC-VETTING.md, docs/INSTINCT-BATTLES.md §9.44, docs/UI-STYLE.md): a round meter at the top left (#cbBank, game.html; in the glass look since 2026-12-21 THE ENERGY CONDUIT on the roster's shelf, below), the
// bank's energy (js/cardbattle.js cardBattleBank: _cb.en.hand) as orbs of their elements' colours with their icons orbiting slowly inside its ring, n/CAP in its middle, ENERGY under it. In
// your planning an orb is dragged onto one of yours as an energy card of the hand was (js/cardbattle.js _cbDragStart, cardBattleAttach), and lit with a number when a cost would take it
// (_cfCostLight). Its own layer, made again only when its key changes; the spin is the page's (a CSS animation), nothing per frame here. The look, sizes and times the agent's, PROVISIONAL.
// THE LINK (the owner: "it's really dramatic, sort of like it at the end of your turn it shows the link between instinct and energy and shoots energy to your energy little bank on the top
// left"): as your turn ends (js/cardbattle.js _cbBankEnd: a new _cb.link) the Instinct strip under the banner flares, an orb for each energy gained flies from it to the bank in an arc, one
// after another, the bank pulses as they land and "+n ENERGY" floats by it ("n LOST · THE BANK IS FULL" under it when some was over the cap). Under a second and a half for six; the round
// plays out meanwhile. Page elements only (no picture, no canvas)
// THE ENERGY CONDUIT (the owner, 2026-12-21: Instinct to "tie into" the roster at the bottom left; of three drafts "C: The strip on the shelf", then "energy should be incorporated into that as
// well. It doesn't have to be a little rotating energy bank [...] This whole little diagram down here should look really cool"; of three more, the conduit tube, its pull tabs then dropped: "make
// it like square or slanted rectangle chips for each energy with an icon and have it somewhere on there it says like take energies or taking energy to your follower"): IN THE GLASS LOOK the bank
// is no longer a ring at the top left but one piece docked on top of the roster's shelf (_cfBankDock): Instinct a round gold gauge at its left end (its level, its ticks as arcs: .cbk-inst),
// feeding a glass tube (.cbk-tube) in which each energy is a slanted chip in its element's colour with its icon (the same .cbk-orb elements, laid in a row by game.html), an empty slot for
// each the cap has room for (the cap is the Instinct level), n/CAP at the right, DRAG ENERGY ONTO A FOLLOWER over it in your planning. Instinct's strip under the banner is away in the glass
// look; THE LINK flies from the gauge into the tube. It stays a layer of the battle screen's own (not the fan's, which goes while the round plays out, as the energy comes in). The look, sizes
// and words the agent's, provisional. Without the glass look (?glass=off) the ring at the top left as before
const CF_BANK = { orb: 20, small: 16, many: 8, ring: 38, fly: 620, gap: 90, float: 1500, pulse: 700 };
// ONE HAND (the owner, 2026-12-25, js/cardbattle.js cardBattleOneHand; docs/DECK-ECONOMY.md): the energy cards stand in the fan with the tactic cards, and the piece over the roster's shelf shows, by
// Instinct's gauge, YOUR DECK and YOUR DISCARD PILE with their counts in place of the bank's energy ("Glowing deck + short line"): the deck glows amber when it cannot fill your next draw, red when it is
// empty, and the line over it says so (NEXT DRAW: 2 OF 4). A tap on the discard pile shows what is in it (_cfPileOpen). The look the agent's, PROVISIONAL
function _cfOneHand() { return typeof cardBattleOneHand === "function" && cardBattleOneHand(); }
function _cfEnergyEls() { if (_cfOneHand()) return _cf && _cf.el ? [..._cf.el.querySelectorAll('.cf-hand[data-kind="energy"]:not([data-dull])')] : []; const B = cardFanBank(); return B ? [...B.querySelectorAll(".cbk-orb")] : []; }
function _cfPileLine(P) { return P.state === "empty" ? "YOUR DECK IS EMPTY \u00b7 NO MORE DRAWS" : P.state === "low" ? "RUNNING LOW \u00b7 NEXT DRAW: " + P.deck + " OF " + P.want : "NEXT DRAW: " + P.want; }
function _cfPiles(B, P, I) {   // the piles drawn; false when nothing changed
    const key = "p|" + [P.deck, P.discard, P.burnedN, P.want, P.state, P.debt, P.hand, P.max, I ? I.level + ":" + I.ticks : ""].join("|"); if (key === _cf.bankKey) return false; const was = _cf.pileN; _cf.bankKey = key; _cf.pileN = P.discard;
    const ic = (id, c, px) => typeof iconSVG === "function" ? iconSVG(id, c, px) : "", orbit = B.querySelector(".cbk-orbit"), H = B.querySelector(".cbk-hint"), G = B.querySelector(".cbk-inst"); if (!orbit) return true;
    orbit.innerHTML = '<b class="cbk-pile deck"><i>' + ic("deck", "#8fb4ff", 22) + '</i><strong>' + P.deck + '</strong><small>DECK</small></b>'
        + '<button type="button" class="cbk-pile disc' + (was !== undefined && P.discard > was ? " in" : "") + '" aria-label="Discard pile, ' + P.discard + ' cards. Tap to look through it"' + (P.discard || P.burnedN ? "" : " disabled") + '><i>' + ic("draw", "#ff9a8a", 20) + '</i><strong>' + P.discard + '</strong><small>DISCARD</small></button>';
    if (H) H.textContent = _cfPileLine(P) + (P.debt ? " \u00b7 DEBT " + P.debt : ""); if (G) G.innerHTML = I ? _cfInstGauge(I) : "";
    if (B.classList) { B.classList.add("piles"); for (const c of ["ok", "low", "empty"]) B.classList.toggle("dk-" + c, P.state === c); for (const c of ["yours", "full", "many", "empty"]) B.classList.remove(c); }
    if (B.setAttribute) B.setAttribute("aria-label", "Your deck: " + P.deck + " cards. Your discard pile: " + P.discard + " cards. " + _cfPileLine(P)); return true;
}
function cardFanPileOpen() { return !!(_cf && _cf.pileEl && _cf.pileEl.isConnected); }
function _cfPileShown() { if (_cf) { _cf.key = ""; _cf.up = null; } if (typeof cardBattleScreen === "function") cardBattleScreen(); }
function _cfPileClose() { if (_cf && _cf.pileEl) { if (_cf.pileEl.remove) _cf.pileEl.remove(); _cf.pileEl = null; } }
function _cfPileOpen() {   // YOUR DISCARD PILE, looked through: its cards, each once with how many, energy first; a tap anywhere shuts it
    const P = typeof cardBattlePiles === "function" ? cardBattlePiles() : null; if (!P || !(P.discard || P.burnedN) || !_cf || !_cf.bank || !_cf.bank.parentNode || typeof document === "undefined") return false; _cfPileClose(); if (typeof cardInfoHide === "function") { _cf.up = null; cardInfoHide(); }
    const give = typeof cardTradePicking === "function" && cardTradePicking() === "take" ? _cb.ashPick.give : null, fetch = !give && typeof habitFetching === "function" ? habitFetching() : null, pick = !give && !fetch && typeof cardPicking === "function" ? cardPicking() : null, can = (kind, id) => give || pick || fetch ? cardPileOldN(_cb, kind === "energy" ? "energy" : "tactic", id) > 0 : kind !== "energy" && P.here.indexOf(id) >= 0;   // (lit: what a trade may take, a RECYCLE you pick, or what may be played from it: js/cardburn.js)
    const count = L => { const n = new Map(), add = (k, id) => { const q = k + "|" + id; n.set(q, (n.get(q) || 0) + 1); }; for (const el of L.energy) add("energy", el); for (const id of L.tactic) add("chance", id); return n; };
    const d = document.createElement("div"); d.id = "cbPile"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Your discard pile"); const h = document.createElement("div"); h.className = "cbp-h"; h.innerHTML = "<b>YOUR DISCARD PILE</b><small>" + (give ? "TAP THE CARD YOU WANT FOR " + _cbDullName(give.kind, give.id) : fetch ? _cbLogName(fetch.f) + " \u00b7 TAP THE CARD IT FETCHES \u00b7 IT IS ITS TURN" : pick ? pick.name + " \u00b7 TAP UP TO " + pick.n + " TO PUT BACK INTO YOUR DECK" : P.here.length ? "TAP A LIT CARD TO PLAY IT FROM HERE \u00b7 ONE A ROUND, THEN IT IS BURNED" : P.discard + (P.discard === 1 ? " CARD" : " CARDS") + " \u00b7 TAP TO CLOSE") + "</small>"; d.appendChild(h);
    if (give) { const b = document.createElement("button"); b.type = "button"; b.className = "cbp-no"; b.textContent = "KEEP IT, TRADE NOTHING"; b.addEventListener("click", e => { e.stopPropagation(); cardTradeNone(); _cfPileClose(); if (_cf) _cf.key = ""; if (typeof cardBattleScreen === "function") cardBattleScreen(); }); d.appendChild(b); }
    if (fetch) { const b = document.createElement("button"); b.type = "button"; b.className = "cbp-no"; b.textContent = "FETCH NOTHING"; b.addEventListener("click", e => { e.stopPropagation(); habitFetchNone(); _cfPileClose(); _cfPileShown(); }); d.appendChild(b); }   // (A DRONE's FETCH: js/habits.js)
    if (pick) { const b = document.createElement("button"), k = pick.marks.length; b.type = "button"; b.className = "cbp-no cbp-done" + (k ? " on" : ""); b.textContent = k ? "DONE \u00b7 PUT " + k + " BACK" : "PUT NOTHING BACK"; b.addEventListener("click", e => { e.stopPropagation(); cardPickDone(); _cfPileClose(); _cfPileShown(); }); d.appendChild(b); }   // (its marks taken; the pile shut any other way keeps them, and the strip over your tile opens it again)
    const G = document.createElement("div"); G.className = "cbp-all"; const list = (n, cls) => { const g = document.createElement("div"); g.className = "cbp-g" + cls; for (const [q, k] of n) { const [kind, id] = q.split("|"), o = _cfCardOf(kind, id), c = document.createElement("div"); c.className = "cbp-c"; c.setAttribute("data-id", id); if (o && typeof _cdCard === "function") c.appendChild(_cdCard(o, "")); else c.textContent = id; if (!cls && can(kind, id)) { c.classList.add("lit"); const t = document.createElement("em"); t.className = "cbp-go"; const m = pick ? cardPickN(pick, kind === "energy" ? "energy" : "tactic", id) : 0; if (m) c.classList.add("marked"); t.textContent = give ? "TAKE IT" : fetch ? "FETCH IT" : pick ? (m ? "\u2713 GOES BACK" + (m > 1 ? " \u00d7" + m : "") : "PUT BACK") : "PLAY IT"; c.appendChild(t); if (pick) c.setAttribute("aria-pressed", String(m > 0)); c.setAttribute("role", "button"); c.addEventListener("click", e => { e.stopPropagation(); if (pick) { const y = G.scrollTop; cardPickTap(kind, id); _cfPileOpen(); const g2 = _cf && _cf.pileEl && _cf.pileEl.querySelector ? _cf.pileEl.querySelector(".cbp-all") : null; if (g2) g2.scrollTop = y; return; } if (give) cardTradeTake(kind, id); else if (fetch) habitFetchTake(kind, id); else cardHereTake(id); _cfPileClose(); if (_cf) { _cf.key = ""; _cf.up = null; } if (typeof cardBattleScreen === "function") cardBattleScreen(); }); } else if (!cls && (give || pick || fetch || P.here.length)) c.classList.add("dim");
            if (k > 1) { const b = document.createElement("i"); b.className = "cbp-n"; b.textContent = "\u00d7" + k; c.appendChild(b); } g.appendChild(c); }
    G.appendChild(g); }; if (P.discard) list(count(P), "");
    if (P.burnedN) { const b = document.createElement("div"); b.className = "cbp-h burned"; b.innerHTML = "<b>BURNED</b><small>" + P.burnedN + (P.burnedN === 1 ? " CARD" : " CARDS") + " \u00b7 GONE UNTIL THE NEXT BATTLE</small>"; G.appendChild(b); list(count(P.burned), " burned"); }   // (js/cardburn.js: out of this battle)
    d.appendChild(G); d.addEventListener("pointerdown", e => { e.stopPropagation(); }); d.addEventListener("click", e => { e.stopPropagation(); _cb.fetch = null; _cfPileClose(); });   /* (shut without a card: nothing fetched, its turn still its own) */ _cf.bank.parentNode.appendChild(d); _cf.pileEl = d; if (pick) pick.fresh = false; return true;
}
function cardFanBank() { const B = _cf && _cf.bank; return B && B.isConnected && !B.hidden ? B : null; }   // (the tests read it)
function _cfBankCol(el) { return typeof energyColor === "function" ? energyColor(el) : "#cfd8e3"; }
function _cfBankIcon(el, px) { return typeof energyIcon === "function" ? energyIcon(el, px) : ""; }
function _cfDuo(el) { return typeof energyDuo === "function" ? energyDuo(el) : { cls: "", css: "" }; }   // (a TWO IN ONE's ground: both of its colours)
function _cfBank(E) {
    const S = typeof cardBattleBank === "function" ? cardBattleBank() : null;
    if (!_cf.bank || !_cf.bank.isConnected) { const b = document.createElement("div"); b.id = "cbBank"; b.setAttribute("role", "group");
        b.innerHTML = '<i class="cbk-ring" aria-hidden="true"></i><i class="cbk-tube" aria-hidden="true"></i><div class="cbk-orbit"></div><b class="cbk-n"></b><i class="cbk-nm">ENERGY</i><i class="cbk-hint">DRAG ENERGY ONTO A FOLLOWER</i><div class="cbk-inst" aria-hidden="true"></div>';   // (tube, hint, inst: THE ENERGY CONDUIT's, the glass look only)
        b.addEventListener("pointerdown", _cfBankDown); E.scr.appendChild(b); _cf.bank = b; _cf.bankKey = ""; if (_cf.linkId === undefined) _cf.linkId = S && S.link ? S.link.id : 0; _cfBankDock(); }
    const B = _cf.bank, show = !!(S && S.on); if (B.hidden !== !show) B.hidden = !show; if (!show || typeof B.querySelector !== "function") return;   // (a test's stand-in page: its state only)
    { const P = typeof cardBattlePiles === "function" ? cardBattlePiles() : null, one = !P && _cfOneHand(); if (P) { _cfPiles(B, P, typeof _cb !== "undefined" && _cb.inst && typeof instinctOn === "function" && instinctOn() ? _cb.inst : null); if (_cf.pileEl && (typeof _cb === "undefined" || _cb.playing)) _cfPileClose(); return; } if (B.classList) { B.classList.remove("piles"); B.classList.toggle("onlyinst", one); } }   // (ONE HAND: the piles; the Circuit tutorial's battles, with no deck yet, the gauge alone)
    const yours = typeof _cb !== "undefined" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing, L = S.link, fresh = !!L && L.id !== _cf.linkId;
    const I = typeof _cb !== "undefined" && _cb.inst && typeof instinctOn === "function" && instinctOn() ? _cb.inst : null;   // (THE ENERGY CONDUIT's gauge)
    const key = S.energy.join() + "|" + S.cap + "|" + (S.debt || 0) + "|" + (yours ? 1 : 0) + "|" + (L ? L.id : 0) + "|" + (I ? I.level + ":" + I.ticks : "") + "|" + S.left; if (key === _cf.bankKey) return; _cf.bankKey = key;
    const n = S.energy.length, from = fresh ? n - L.got : n, sz = n > CF_BANK.many ? CF_BANK.small : CF_BANK.orb;
    if (B.style && typeof B.style.setProperty === "function") B.style.setProperty("--o", sz + "px");
    { const H = B.querySelector(".cbk-hint"); if (H) H.textContent = S.left === null || S.left === undefined ? "DRAG ENERGY ONTO A FOLLOWER" : S.left ? "DRAG ONTO A FOLLOWER \u00b7 " + S.left + " LEFT IN DECK" : "NO ENERGY LEFT IN YOUR DECK"; }   // (ENERGY FROM THE DECK: what is left of it)
    const orbit = B.querySelector(".cbk-orbit"), num = B.querySelector(".cbk-n"); if (!orbit || !num) return;
    orbit.innerHTML = S.energy.map((el, i) => '<i class="cbk-orb' + _cfDuo(el).cls + (yours ? " ready" : "") + (i >= from ? " cbk-new" : "") + '" data-kind="energy" data-id="' + _cfEsc(el) + '" style="--k:' + _cfBankCol(el) + _cfDuo(el).css + ";--a:" + Math.round(i * 360 / Math.max(1, n)) + "deg" + (i >= from ? ";--d:" + (CF_BANK.fly + (i - from) * CF_BANK.gap) + "ms" : "") + '" title="' + _cfEsc((typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY: drag it onto one of yours") + '">' + _cfBankIcon(el, Math.round(sz * 0.62)) + '</i>').join("")
        + '<i class="cbk-slot" aria-hidden="true"></i>'.repeat(Math.max(0, Math.min(12, S.cap - n)));   // (THE ENERGY CONDUIT: the room left under the cap, an empty slot each; never shown in the ring)
    { const G = B.querySelector(".cbk-inst"); if (G) G.innerHTML = I ? _cfInstGauge(I) : ""; }
    num.innerHTML = n + "<small>/" + S.cap + "</small>" + (S.debt ? '<small class="cbk-debt">DEBT ' + S.debt + "</small>" : "");   // (OVERDRAFT, 2026-12-22: the debt by the bank)
    if (B.classList) { B.classList.toggle("full", n >= S.cap); B.classList.toggle("empty", !n); B.classList.toggle("yours", yours && n > 0); B.classList.toggle("many", n > 6); }   // (yours: the whole ring takes a press, _cfBankDown)
    if (B.setAttribute) B.setAttribute("aria-label", "Energy bank: " + n + " of " + S.cap + (S.debt ? ", debt " + S.debt : ""));
    if (fresh) { _cf.linkId = L.id; if (!_cfOneHand()) _cfLink(L); }
}
// an orb pressed: lifted as an energy card of the hand was (js/cardbattle.js _cbDragStart: only ready in your planning). A PRESS ANYWHERE ON THE RING (2026-12-21; the owner: "I want the
// players to be able to move the energy from their bank to their followers on the side roster"; the drag was there, but an orb is about 20 px and spinning, and a finger 20 px off lifted nothing):
// in your planning the whole ring takes the press (#cbBank.yours), and the orb nearest the finger is lifted. The agent's, provisional
function _cfInstGauge(I) {   // THE ENERGY CONDUIT's gauge: the level in its middle, INSTINCT under it, its ticks to the next level as arcs round it (all lit at the top level)
    const per = INSTINCT.perLevel, top = I.level >= INSTINCT.top, R = 26, c = 31, gp = 16, P = a => [c + R * Math.cos(a * Math.PI / 180), c + R * Math.sin(a * Math.PI / 180)];
    let arcs = ""; for (let i = 0; i < per; i++) { const on = top || i < Math.floor(I.ticks), half = !on && i === Math.floor(I.ticks) && I.ticks % 1, A = P(-90 + i * 360 / per + gp / 2), B = P(-90 + (i + 1) * 360 / per - gp / 2);
        arcs += '<path class="' + (on ? "on" : half ? "half" : "") + '" d="M' + A[0].toFixed(1) + " " + A[1].toFixed(1) + " A" + R + " " + R + " 0 0 1 " + B[0].toFixed(1) + " " + B[1].toFixed(1) + '"/>'; }
    return '<svg viewBox="0 0 62 62">' + arcs + '</svg><b>' + I.level + '</b><i>' + (top ? "TOP" : "INSTINCT") + '</i>';
}
// THE ENERGY CONDUIT docked on the shelf (the glass look): over the roster's shelf, its width, from the shelf's place in the fan (offsets: the fan's slide away while the round plays out is not
// counted, so it stays put); read once each time the fan is made anew (_cfBuild), not each frame
function _cfBankDock() {
    const B = _cf && _cf.bank; if (!B || !B.style) return; const sq = _cf.el && _cf.el.querySelector ? _cf.el.querySelector(".cf-squad") : null, glass = typeof document !== "undefined" && !!document.body && !document.body.classList.contains("noglass");
    if (!glass || !sq || !sq.offsetWidth) { B.style.left = B.style.bottom = B.style.width = ""; return; }
    if (typeof uniformOn === "function" && uniformOn()) { const you = sq.querySelector(".cf-chip.un-you"), H = _cf.el.clientHeight || (typeof innerHeight === "number" ? innerHeight : 768);   // (THE UNIFORM BATTLE SCREEN: a strip along your tile's top edge, to its far right)
        if (you) { const z = typeof uniZoom === "function" ? uniZoom() : 1, sh = sq.offsetHeight || 0; B.style.left = (sq.offsetLeft + (you.offsetLeft + 55) * z).toFixed(1) + "px"; B.style.width = (you.offsetWidth - 61) + "px"; B.style.bottom = (H - sq.offsetTop - sh + (sh - you.offsetTop - 14) * z).toFixed(1) + "px"; return; } }   // (the roster is drawn z times its size from its bottom left corner, the bank with it: game.html --uz)
    const H = _cf.el.clientHeight || (typeof innerHeight === "number" ? innerHeight : 768); B.style.left = (sq.offsetLeft + 4) + "px"; B.style.width = (sq.offsetWidth - 8) + "px"; B.style.bottom = (H - sq.offsetTop + 4) + "px";
}
// THE PLATES FOLLOW THE SHELF'S LEAN (the owner, 2026-12-21, the lower plates circled where their right ends went past the shelf's slanted edge, "shown corrections by shifting it to the
// left"): in the glass look the shelf leans with the kit (skewX(--gl-sk) about its middle) and each plate leans about its own, so each plate is moved sideways by the shelf's lean at its own
// height (--lean, game.html): right above the shelf's middle, left below it. Read once each time the fan is made anew; none without the glass look
function _cfSquadLean() {
    const sq = _cf && _cf.el && _cf.el.querySelector ? _cf.el.querySelector(".cf-squad") : null; if (!sq || !sq.querySelectorAll) return;
    const B = typeof document !== "undefined" ? document.body : null; let t = 0;
    if (B && B.classList && !B.classList.contains("noglass") && typeof getComputedStyle === "function") { const cs = getComputedStyle(typeof uniformOn === "function" && uniformOn() ? sq : B), a = cs && typeof cs.getPropertyValue === "function" ? parseFloat(cs.getPropertyValue("--gl-sk")) : NaN; if (isFinite(a)) t = Math.tan(a * Math.PI / 180); }   // (a test's stand-in page: no lean)
    if (typeof uniEnergyRoom === "function") uniEnergyRoom(sq);   // (energy held: the tiles bigger, js/battleui.js)
    const you = typeof uniformOn === "function" && uniformOn() ? sq.querySelector(".un-you") : null, mid = you ? you.offsetTop + you.offsetHeight / 2 : (sq.offsetHeight || 0) / 2;   // (THE UNIFORM BATTLE SCREEN: your tile keeps its place by the wall however many stand under it)
    for (const c of sq.querySelectorAll(".cf-chip, .cf-deck")) if (c.style && typeof c.style.setProperty === "function") c.style.setProperty("--lean", (t && c.offsetHeight ? (c.offsetTop + c.offsetHeight / 2 - mid) * t : 0).toFixed(1) + "px");
}
function _cfBankDown(ev) {
    { const p = ev.target && ev.target.closest ? ev.target.closest(".cbk-pile.disc") : null; if (p) { ev.stopPropagation(); if (cardFanPileOpen()) _cfPileClose(); else _cfPileOpen(); return; } } if (_cfOneHand() && !(typeof cardBattleStoreOn === "function" && cardBattleStoreOn())) return;   // (THE ENERGY BANK AS STORAGE, js/cardbattle.js: its gems are dragged as the old bank's were)
    if (typeof _cbDragStart !== "function") return; const hit = ev.target && ev.target.closest ? ev.target.closest(".cbk-orb.ready") : null; if (hit) { _cbDragStart(ev); return; }
    const B = _cf && _cf.bank; if (!B || !B.classList || !B.classList.contains("yours")) return; let o = null, bd = Infinity;
    for (const q of B.querySelectorAll(".cbk-orb.ready")) { const r = q.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY); if (d < bd) { bd = d; o = q; } }
    if (o) _cbDragStart({ target: o, clientX: ev.clientX, clientY: ev.clientY, pointerId: ev.pointerId, preventDefault: () => ev.preventDefault(), stopPropagation: () => ev.stopPropagation() });
}
function _cfLink(L) {   // THE LINK, shown: from the Instinct strip to the bank
    if (typeof document === "undefined" || !_cf || !_cf.bank) return; const B = _cf.bank, host = B.parentNode; if (!host) return;
    const gauge = B.querySelector ? B.querySelector(".cbk-inst") : null, glass = !!gauge && !!gauge.textContent && !!gauge.getBoundingClientRect && gauge.getBoundingClientRect().width > 0;   // (THE ENERGY CONDUIT: from its gauge, into its tube)
    const inst = glass ? gauge : host.querySelector ? host.querySelector(".cb-inst") : null, ri = inst && inst.textContent && inst.getBoundingClientRect ? inst.getBoundingClientRect() : null, to = glass ? B.querySelector(".cbk-orbit") || B : B, rb = to.getBoundingClientRect ? to.getBoundingClientRect() : null;
    const W = typeof innerWidth === "number" ? innerWidth : 1024, sx = ri && ri.width ? ri.left + ri.width / 2 : W / 2, sy = ri && ri.height ? ri.top + ri.height / 2 : 60, tx = rb ? rb.left + rb.width / 2 : 70, ty = rb ? rb.top + rb.height / 2 : 210;
    if (inst && inst.classList) { inst.classList.remove("cb-feed"); void inst.offsetWidth; inst.classList.add("cb-feed"); clearTimeout(_cf.feedT); _cf.feedT = setTimeout(() => inst.classList.remove("cb-feed"), CF_BANK.fly + L.got * CF_BANK.gap + 200); }
    const made = [];
    if (L.got) { const bm = document.createElement("div"), dx = tx - sx, dy = ty - sy; bm.className = "cbk-beam"; bm.style.left = Math.round(sx) + "px"; bm.style.top = Math.round(sy) + "px"; bm.style.width = Math.round(Math.hypot(dx, dy)) + "px"; bm.style.transform = "rotate(" + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1) + "deg)"; host.appendChild(bm); made.push(bm); }   // (the link itself: a line of light from the strip to the bank while they fly)
    L.els.forEach((el, i) => { const w = document.createElement("div"); w.className = "cbk-fly"; w.style.left = Math.round(sx) + "px"; w.style.top = Math.round(sy) + "px"; w.style.setProperty("--dx", Math.round(tx - sx) + "px"); w.style.setProperty("--dy", Math.round(ty - sy) + "px"); w.style.setProperty("--d", i * CF_BANK.gap + "ms"); w.style.setProperty("--k", _cfBankCol(el));
        const c = document.createElement("i"); c.className = "cbk-fly-o"; c.innerHTML = _cfBankIcon(el, 17); w.appendChild(c); host.appendChild(w); made.push(w); });
    const end = CF_BANK.fly + Math.max(0, L.got - 1) * CF_BANK.gap;
    setTimeout(() => { for (const w of made) if (w.remove) w.remove(); }, end + 120);
    if (L.got) setTimeout(() => { if (!B.classList) return; B.classList.remove("cbk-pulse"); void B.offsetWidth; B.classList.add("cbk-pulse"); setTimeout(() => B.classList.remove("cbk-pulse"), CF_BANK.pulse); }, CF_BANK.fly - 60);
    const t = document.createElement("div"); t.className = "cbk-float" + (L.got ? "" : " lost"); t.innerHTML = "<b>" + (L.got ? "+" + L.got + " ENERGY" : "BANK FULL") + "</b>" + (L.lost ? "<i>" + L.lost + " LOST \u00b7 THE BANK HOLDS " + (L.level * (typeof ENERGY_BANK !== "undefined" ? ENERGY_BANK.cap : 1)) + "</i>" : "");
    t.style.setProperty("--d", Math.round(CF_BANK.fly * 0.6) + "ms"); B.appendChild(t); setTimeout(() => { if (t.remove) t.remove(); }, CF_BANK.float + end);
}
// THE ROBOT'S CARD (the owner, 2026-12-20: "make sure that the robot in battle is easy to read for the player", "Robot card by YOU card"; 2026-12-23, corrected: NOT the follower enemy
// card — "whenever you're in a battle and you see the enemy robots card it says their instinct level and stuff that needs to be upgraded and put in the top right", with "bars and icons for
// the different pieces of his kit"; then a real status card "like an NFL sort of roster card thing with like bars and interlocking elements of the whole card"): in a Circuit robot's battle its plate stands at the TOP RIGHT (it stood at the top of the squad's stack, over YOU's): its picture (the talking box's,
// js/dialogue.js _dlgRobotPic), its name, its element and CHALLENGER, and a broadcast roster/status card: big portrait/name/element, INSTINCT level/ticks integrated cleanly under its name (no SYNC pentagon badge — the owner, of build pq: "that little sink little pentagon up there that looks so ugly"), and interlocking angled panels for its energy BANK, HAND, FORMS (diamond energy pips on them) and DECK/DRAW, segmented bars in each; then, of build pm, "it needs the glass aesthetic bro, and it needs to be smaller and I don't like the square rectangular look" — then a compact stepped translucent-glass shard; then, of build pq, "the background shape is not right. I need a little bit less rigid", and of build pr that an NFL roster card has no circular elements — then of pv: rectangular with two corners cut off, little modular cut-off pieces for Instinct and deck cards, bars and gears like a dashboard; then of px, simplified to resemble the other upgraded glass UI exactly, only a little extra circuitry emphasis and modular design, no gears overload/circles/pentagon. Counts only, never which cards: what a player across the table sees; nothing
// of its plan, INSTINCT-BATTLES.md §9.29. The look the agent's, PROVISIONAL. Null outside one
function _cfRobInfo() {
    const R = typeof _cb !== "undefined" && _cb && _cb.rob ? _cb.rob : null; if (!R || !R.en || !R.tc) return null;
    const r = typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === R.id) : null, on = [];
    for (const [a, L] of R.en.on) if (typeof _cbFoeOk !== "function" || _cbFoeOk(a)) for (const el of L) on.push(el);
    const forms = typeof _cbFoeOk === "function" ? (_cb.foes || []).filter(a => _cbFoeOk(a) && !a.showcaseDummy).length : 0;
    const D = R.dullAt, fresh = D && typeof _cbF === "function" && _cbF() - D.at >= 0 && _cbF() - D.at < CARD_FAN.robDull, dull = fresh ? D.name : null;   // (THE DISCARD, SEEN, 2026-12-20: the card it dulled, a moment over its card)
    const level = Math.max(1, (R.inst && R.inst.level) || 1);
    return { id: R.id, name: String(R.name || (r && r.def && r.def.name) || "ROBOT"), style: String(R.style || ""), col: (r && r.col) || "#ff7a3a", hand: _cfOneHand() ? _cbPileHandN(R) : R.tc.hand.length, deck: _cfOneHand() ? _cbPileLeft(R) : R.tc.pool.length, one: _cfOneHand(), used: _cfOneHand() ? (x => x.energy.length + x.tactic.length)(_cbDiscardOf(R)) : 0, bank: R.en.hand.length, ice: typeof cardIce === "function" && !!cardIce(R), left: typeof cardBattleSupply === "function" ? cardBattleSupply(R) : null, on, forms, level, ticks: (R.inst && R.inst.ticks) || 0,
        cap: typeof _ccBankCap === "function" ? _ccBankCap(R) : level, handMax: typeof _cbHandMax === "function" ? _cbHandMax(R) : level,
        draw: level + (typeof _cbHandRaise === "function" ? _cbHandRaise(R) : 0), dull };   /* (THE HAND'S RAISES, as yours, 2026-12-20) */   // (draw: its round's draw, its Instinct level, as yours: DRAWS n; bank: its energy bank, ENERGY FROM INSTINCT, 2026-12-20; level/ticks/cap/handMax: its kit's bars, 2026-12-23)
}
function _cfRobKey() { const I = _cfRobInfo(); return I ? [I.name, I.hand, I.deck, I.used, I.bank, I.left, I.on.join(""), I.forms, I.draw, I.level, I.ticks, I.cap, I.handMax, I.dull || "", I.ice ? "ice" : "", typeof _dlgRobotPic === "function" && _dlgRobotPic(I.col, I.id) ? "pic" : ""].join(":") : ""; }   // (pic: made again once its picture has loaded)
function cardFanRobot() { return _cfRobInfo(); }   // (the tests read it)
function _cfRobPlate() {
    if (typeof uniformOn === "function" && uniformOn()) return null;   // (THE UNIFORM BATTLE SCREEN: the enemy's side is js/battleui.js uniFoes, its tile and a block a creature)
    const I = _cfRobInfo(); if (!I) return null;
    const d = document.createElement("div"); d.className = "cf-rob"; d.style.setProperty("--k", I.col);
    const per = typeof INSTINCT !== "undefined" ? INSTINCT.perLevel : 3, top = typeof INSTINCT !== "undefined" ? INSTINCT.top : 6;
    const seg = (n, cap, cls) => { const total = Math.max(1, Math.min(12, Math.round(cap) || 1)), lit = Math.max(0, Math.min(total, Math.round((cap ? n / cap : 0) * total))); let h = '<b class="cf-rseg ' + (cls || "") + '">'; for (let i = 0; i < total; i++) h += '<u class="' + (i < lit ? "on" : "") + '"></u>'; return h + '</b>'; };
    const stat = (cls, ico, label, big, small, n, cap) => '<i class="cf-rstat ' + cls + '"><b class="cf-rstat-top"><b class="cf-rico">' + ico + '</b><b class="cf-rlabel">' + label + '</b></b><b class="cf-rbig">' + big + '<small>' + small + '</small></b>' + seg(n, cap, cls) + '</i>';
    const bankDial = () => { const total = Math.max(1, Math.min(12, Math.round(I.cap) || 1)), lit = Math.max(0, Math.min(total, I.bank)); let h = '<b class="cf-rbank-dial">'; for (let i = 0; i < total; i++) h += '<u class="' + (i < lit ? "on" : "") + '" style="--a:' + Math.round(i * 360 / total) + 'deg"></u>'; return h + '<b class="cf-rbank-core"><strong>' + I.bank + '</strong></b></b>'; };   // (the bank as its own circular module inlaid in the card, radial boxes round it for the cap, one clean big number in its middle (no fraction, the owner 2026-12-23): extra energy past the cap lights every box and only the number grows, no clutter; the owner, 2026-12-23)
    const ticks = I.level >= top ? per : Math.max(0, Math.min(per, Math.floor(I.ticks)));
    let tickHtml = ""; for (let i = 0; i < per; i++) tickHtml += '<u class="' + (i < ticks ? "on" : "") + '"></u>';
    const onDots = I.on.slice(0, 8).map(el => '<b style="--e:' + (typeof energyColor === "function" ? energyColor(el) : "#cfd8e3") + '"></b>').join("");
    const gem = (id, col, px, alt) => typeof iconSVG === "function" ? iconSVG(id, col, px) : alt, el = (I.style || "").toLowerCase(), elc = typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[el === "bloom" ? "blossom" : el] ? gem(ELEMENT_ICON[el === "bloom" ? "blossom" : el], I.col, 15, "") : "";   // (THE GLASS GEMS, js/icons.js, 2026-12-25: a flat square and a triangle before)
    let h = '<i class="cf-pl"></i><i class="cf-rshine"></i>'
        + '<section class="cf-rhero"><i class="cf-rportrait"><i class="cf-hex"><i class="cf-pic"></i></i><b class="cf-rteam">' + _cfEsc(I.style ? energyLabel(I.style) : "ROBOT") + '</b></i>'
        + '<span class="cf-rtitle"><b class="cf-reye">ENEMY ROBOT</b><b class="cf-nm">' + _cfEsc(I.name) + '</b><i class="cf-rs">' + elc + _cfEsc((I.style ? energyLabel(I.style) + " \u00b7 " : "") + "CHALLENGER") + '</i>'
        + '<b class="cf-rinstinct"><span>INSTINCT</span><strong>LV ' + I.level + '</strong><b class="cf-rticks">' + tickHtml + '</b><small>' + (I.level >= top ? "TOP" : ticks + "/" + per) + '</small></b></span></section>'
        + '<section class="cf-rgrid">'
        + '<i class="cf-rstat bank">' + bankDial() + '<b class="cf-rbank-words"><b class="cf-rlabel">ENERGY<br>' + (I.one ? "CARDS" : "BANK") + '</b><small>' + (I.one ? "IN ITS HAND" : I.bank > I.cap ? "+" + (I.bank - I.cap) + " EXTRA" : "MAX " + I.cap) + (I.left === null || I.left === undefined ? "" : "<br>" + I.left + " LEFT") + '</small></b></i>' 
        + stat("hand", gem("hand", "#8fe3ff", 15, "\u25a4"), "HAND", I.hand, "/" + I.handMax, I.hand, I.handMax)
        + '<i class="cf-rstat forms"><b class="cf-rstat-top"><b class="cf-rico">' + gem("creature", "#ff9a5a", 16, "\u25b2") + '</b><b class="cf-rlabel">FORMS</b></b><b class="cf-rbig">' + I.forms + '</b>' + seg(I.forms, Math.max(3, I.forms), "forms")
        + '<b class="cf-ren" title="Energy on its forms">' + (onDots || '<em>NO ENERGY</em>') + '</b></i>'
        + '</section>'
        + '<section class="cf-rdeck"><b class="cf-rdeck-id"><b class="cf-rico">' + gem("deck", "#8fb4ff", 22, "\u25a4") + '</b><b><small>DECK</small><strong>' + I.deck + '</strong></b></b>'
        + '<b class="cf-rdeck-meter"><b class="cf-rdeck-lab"><span>' + (I.one ? I.used + " DISCARDED" : "CARDS LEFT") + '</span></b>' + seg(I.deck, Math.max(1, I.deck + I.hand), "deck") + '</b>'
        + '<b class="cf-rdraw"><small>DRAWS</small><strong>+' + I.draw + '</strong></b></section>';
    if (I.dull) h += '<i class="cf-rdull">\u2715 DISCARDS ' + _cfEsc(I.dull) + '</i>';
    d.innerHTML = h; d.setAttribute("aria-label", I.name + ", Instinct level " + I.level + ", " + I.hand + " cards in hand, " + I.deck + " in deck, draws " + I.draw + " a round, " + I.on.length + " energy on its forms, " + I.bank + (I.one ? " of them energy, " + I.used + " discarded, " : " in its bank, ") + I.forms + " forms standing" + (I.dull ? ", discards " + I.dull : ""));
    const pic = d.querySelector(".cf-pic"), src = typeof _dlgRobotPic === "function" ? _dlgRobotPic(I.col, I.id) : null;
    if (pic && src) { const cv = document.createElement("canvas"); cv.width = cv.height = 112; const g = cv.getContext && cv.getContext("2d"); if (g) g.drawImage(src, 6, 8, 100, 100); pic.appendChild(cv); }
    return d;
}
function _cfBuild(html) {
    const el = _cf.el, t = document.createElement("template"); t.innerHTML = html || ""; const C = t.content; if (!C || typeof C.querySelectorAll !== "function") return;   // (no page to draw on: a test's stand-in document)
    const spWas = typeof uniSpeedWas === "function" ? uniSpeedWas(el.querySelector(".cf-squad")) : null; el.textContent = "";
    // THE SQUAD, stacked at the left: the pop-up's chips (their state, their data-i), each with its words
    const sq = document.createElement("div"); sq.className = "cf-squad";
    const deck = [...C.querySelectorAll(".cb-enh .cb-left")].map(e => (String(e.textContent).match(/^\d+/) || ["0"])[0]);
    const oneP = _cfOneHand() && typeof cardBattlePiles === "function" && !!cardBattlePiles();   // (ONE HAND: the counts are the piles' own, by the gauge)
    if (deck.length) { const d = document.createElement("i"); d.className = "cf-deck"; const line = "IN THE DECK · " + deck[deck.length - 1] + (deck[deck.length - 1] === "1" ? " CARD" : " CARDS") + (typeof cardBattleDrawN === "function" && typeof cardBattleDeckOn === "function" && cardBattleDeckOn() ? " · DRAW " + cardBattleDrawN() + " A ROUND" : "") +   /* (ONE DECK, 2026-12-19: one count, energy and the rest together; it was ENERGY n · TACTICS n) */ (typeof cardBattleNextTactic === "function" && cardBattleNextTactic() ? " · NEXT: " + cardBattleNextTactic() : "");   /* (STACKED DECK: the next tactic card, js/cardbattle.js) */ d.appendChild(Object.assign(document.createElement("span"), { className: "cf-dk-t", textContent: line }));
        if (typeof glassOn === "function" && glassOn() && typeof iconSVG === "function") { const nx = typeof cardBattleNextTactic === "function" ? cardBattleNextTactic() : "", dr = typeof cardBattleDrawN === "function" && typeof cardBattleDeckOn === "function" && cardBattleDeckOn() ? cardBattleDrawN() : 0, w = document.createElement("span"); w.className = "cf-dk-i"; w.setAttribute("aria-hidden", "true");   // (the line as two counts with their icons in the glass look: the words stay for a reader, 2026-12-25)
            w.innerHTML = (oneP ? "" : '<b title="Cards in the deck">' + iconSVG("deck", "#8fb4ff", 16) + deck[deck.length - 1] + '</b>') + (dr && !oneP ? '<b title="Cards drawn a round">' + iconSVG("draw", "#4dffa6", 15) + "+" + dr + '</b>' : "") + (nx ? '<em>NEXT ' + _cfEsc(nx) + '</em>' : ""); d.appendChild(w); }
        sq.appendChild(d); }
    const rb = _cfRobPlate();   // (THE ROBOT'S CARD, top right since 2026-12-23: appended to the fan itself below, not the squad's shelf)
    for (const ch of typeof uniSpeedSort === "function" ? uniSpeedSort([...C.querySelectorAll(".cb-chip")], _cfChipUnit) : C.querySelectorAll(".cb-chip")) {   // (THE SPEED ORDER, js/battleui.js: who acts first at the top)
        const f = _cfChipUnit(ch), c = ch.cloneNode(true); c.classList.add("cf-chip"); c.style.setProperty("--k", _cfChipCol(ch, f));
        _cfPlate(c, ch, f);
        const tn = +(ch.getAttribute("data-n") || 0);   // (one of its two tiles: RESET on the 2ND takes its second order back alone, and shows only once that order is given)
        if (f && !ch.hasAttribute("data-you") && _cfMayReset(f) && !(tn === 2 && typeof cardBattleTileN === "function" && cardBattleTileN(f) < 2) && !(tn === 1 && typeof cardBattleTileN === "function" && cardBattleTileN(f) < 1 && !(typeof cardBattleTcPlaced === "function" && cardBattleTcPlaced(f).length))) { const r = document.createElement("button"); r.type = "button"; r.className = "cf-reset"; r.setAttribute("data-i", ch.getAttribute("data-i")); if (tn) r.setAttribute("data-n", String(tn));   // RESET, a refresh icon at its plate's right side (js/cardbattle.js cardBattleResetUnit)
            const un = typeof uniformOn === "function" && uniformOn() && typeof uniUndoFace === "function";
            if (un && (c.classList.contains("held") || c.classList.contains("done")) && !uniStepLeft(f)) { const s = document.createElement("span"); s.className = "un-slide"; s.innerHTML = uniSlideWords(); c.appendChild(s); c.classList.add("un-spent"); sq.appendChild(c); continue; }   // (ITS MOVE PICKED: its tile dull, SLIDE TO UNDO, js/battleui.js uniSlideTile; not while it has a free step left, RELAY's)
            if (un) r.className += " un-undo"; r.innerHTML = un ? uniUndoFace() : CF_RESET_ICON; r.setAttribute("aria-label", un ? "Undo all of " + _ulTitle(_cbLogName(f)) + "'s turn" : "Reset " + String(ch.textContent || "its").trim() + "'s orders"); r.title = un ? "UNDO" : "RESET"; c.appendChild(r); c.classList.add("cf-resettable"); }
        sq.appendChild(c);
    }
    el.appendChild(sq); if (rb) el.appendChild(rb); if (typeof uniSpeedGlide === "function") uniSpeedGlide(spWas, sq);
    // THE CARDS: the hand's (its energy cards, then its tactic cards) or the shown one's own, then the switch. Each keeps the pop-up card's class, data and colour, so it is lifted and played as that is
    const who = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF || null : null, you = typeof player !== "undefined" && !!who && who === player;
    // THE CUBE'S FOUR (the owner, 2026-12-05: "Tap the cube's head", "The four replace the hand"): on your own column the four options show only once YOU's plate is tapped, and then in place of the hand
    const youShown = you && typeof cubeOptionsOn === "function" && cubeOptionsOn(), open = youShown && typeof cubeIsOpen === "function" && cubeIsOpen();
    const uniOn = typeof uniformOn === "function" && uniformOn();   // (THE UNIFORM BATTLE SCREEN, a follower's portfolio, js/battleui.js: its attack cards, a MOVE card beside them and the hand's cards it can use, together; no switch)
    const own = [...C.querySelectorAll(".cb-card")].filter(s => !s.closest(".cb-enh") && !(youShown && !open && s.dataset.kind === "option") && (s.dataset.kind !== "walk" || uniOn));   // (no MOVE card: the plate is dragged to move, js/cardbattle.js cardBattleDragUnit; the owner, 2026-12-05: "Remove the card")
    const now = typeof performance !== "undefined" ? performance.now() : 0, whoKey = you ? (open ? "you-open" : "you") : who;
    if (whoKey !== _cf.who) { _cf.who = whoKey; _cf.view = you ? (open ? "own" : "hand") : who && own.length ? "own" : "hand"; _cf.popAt = now; _cf.deal = false; }   // (a follower picked: its ATTACK MOVES; YOU: your hand, or the four once its plate is tapped)
    if (you) _cf.view = open ? "own" : "hand"; if (!own.length) _cf.view = "hand";
    // A NEW ROUND'S HAND POPS IN FROM THE RIGHT (the owner, 2026-12-27, with a fresh hand every round: "let's make it to where each card pops in from the right side every round"): as each of your
    // rounds begins, every card in sight comes in from the right, one after another (game.html cfDeal; the same pace as the rise from below, which stays for a follower's cards shown anew)
    { const rk = typeof _cb !== "undefined" && _cb && _cb.turn && _cb.turn.who === "you" && !_cb.playing ? (_cb.fights | 0) * 1e4 + (_cb.round | 0) + 1 : 0; if (rk && rk !== _cf.dealKey) { _cf.dealKey = rk; _cf.popAt = now; _cf.deal = true; } }
    const since = now - _cf.popAt; let i = 0, n = 0;
    const rise = d => { const left = n++ * CARD_FAN.pop + 340 - since; if (left > 0) { d.classList.add(_cf.deal ? "cf-deal" : "cf-pop"); d.style.setProperty("--d", Math.round(left - 340) + "ms"); } };   // (a rebuild while they rise keeps them rising from where the time has got to)
    const its = who && !you && typeof _cbAlive === "function" && _cbAlive(who) ? who : null, mine = its && typeof cardBattleCards === "function" ? cardBattleCards(its) : null, live = its ? (_cb.foes || []).filter(_cbFoeOk) : null;   // (a follower's TACTIC CARDS: the hand's it can play now; never an energy card, the owner: "they don't have energy cards in their hand")
    let none = false;
    const burning = typeof cardBurnPicking === "function" ? cardBurnPicking() : "";   // (FEED THE FIRE or ASH LEDGER waits: every card of the hand in sight, its chip BURN)
    const fg = burning && typeof forgePicking === "function" ? forgePicking() : null, got = fg ? fg.got.slice() : [];   // (HAMMERED IN waits: every other tactic card FORGE, those picked marked: js/forge.js)
    const doHand = () => { const fresh = typeof cardFreshHeld === "function" && _cb.tc && _cb.en ? cardFreshHeld(_cb) : null; let hereAt = null; if (typeof cardHereOut === "function" && _cb.tc) for (const s of C.querySelectorAll(".cb-enh .cb-card")) if (s.dataset.kind === "chance" && !s.hasAttribute("data-dull") && cardHereOut(_cb, s.dataset.id)) hereAt = s;   // (NEVER HERE: the card out of your discard pile, the last of its name)
      const inHand = [...C.querySelectorAll('.cb-enh .cb-card[data-kind="energy"]')].filter(s => s.dataset.from !== "bank"), byCo = cardFanEnergyMakers(inHand.map(s => s.dataset.id));
      for (const s of C.querySelectorAll(".cb-enh .cb-card")) {
        const enr = s.dataset.kind === "energy"; if (enr && (!_cfOneHand() || (its && (!uniOn || (typeof _cbConduitOk === "function" && !_cbConduitOk(its)))))) continue;   // (ONE HAND, 2026-12-25: the energy cards are in your hand, YOURS; never in a follower's column, but under THE UNIFORM BATTLE SCREEN, where a picked follower's cards and the hand's stand together, js/battleui.js) // (ENERGY FROM INSTINCT, 2026-12-20: the energy is the bank's at the top left, _cfBank; no energy card in the hand)
        const dull = s.hasAttribute("data-dull");   // (THE DISCARD: a dulled card is shown in every column, to be undone)
        if (its && uniOn && !burning && _cfWholeSquads(s)) continue;   // (TEAM, RESONANCE and SETUP cards are never in a picked creature's cards: below)
        if (its && !dull && !enr && !burning && !_cfMayPlay(its, s.dataset.kind, s.dataset.id || null, live, mine) && !(s.dataset.kind === "chance" && typeof cardWayCould === "function" && cardWayCould(its, s.dataset.id, live))) continue;   // (one it could play CHEAP is shown, to be set so: js/cardburn.js)
        const co = enr && inHand.indexOf(s) >= 0 ? byCo[inHand.indexOf(s)] : undefined, o = _cfCardOf(s.dataset.kind, s.dataset.id, co), d = s.cloneNode(!o); if (co !== undefined) d.dataset.mk = co; d.classList.add("cf-card", "cf-hand"); d._cfKey = "h|" + s.dataset.kind + "|" + (s.dataset.id || "") + "|" + i++;
        if (o && typeof _cdCard === "function") d.appendChild(_cdCard(o, "")); else d.classList.add("cf-plain");
        const here = !dull && s === hereAt; if (o && !dull && /^(chance|team)$/.test(s.dataset.kind) && typeof cardWayFace === "function" && (here || !(hereAt && hereAt.dataset.id === s.dataset.id))) cardWayFace(d, s.dataset.id);
        if (o && !dull && /^(chance|team)$/.test(s.dataset.kind) && typeof cardPackFace === "function") { cardPackFace(d, s.dataset.id, its); cardThawFace(d, s.dataset.id, its); if (fresh) cardFreshFace(d, s.dataset.id, fresh); }   // (MULTIPACK: the second MOREWATT! card of the round, 1 less, js/cardburn.js)
        const st = s.querySelector("small"); if (st && o && !/^(FREE|READY|\d+ ENERGY)$/.test(String(st.textContent).trim())) { const tb = uniOn && typeof uniCardPrice === "function" ? uniCardPrice(d, st.textContent) : _cfTab(st.textContent); if (tb) d.appendChild(tb); }   // (THE UNIFORM BATTLE SCREEN: what it costs is its gem's alone, js/battleui.js uniCardPrice) // (a long tab in a smaller face, so it is not cut)
        if (dull) { d.classList.add("cf-dulled"); const m = document.createElement("i"); m.className = "cf-dullmark"; m.textContent = "DISCARD"; d.appendChild(m); }
        if (_cfDullable(s) && !(fg && (enr || dull || (hereAt === s)))) { const b = document.createElement("button"); b.type = "button"; const own = burning && s.dataset.id === burning, brn = !!burning && !dull && !own; b.className = "cf-dull" + (dull || own ? " undo" : "") + (own ? " own" : "") + (brn ? burning === "on_ice" ? " burn ice" : burning === "trade" ? " burn give" : " burn" : ""); b.setAttribute("data-dk", s.dataset.kind === "energy" ? "energy" : "tactic"); b.setAttribute("data-did", s.dataset.id || "");
            if (fg && !own && !here) { const at = got.indexOf(s.dataset.id), on = at >= 0; if (on) { got.splice(at, 1); d.classList.add("cf-forged"); } b.className = "cf-dull burn forge" + (on ? " picked" : ""); b.textContent = on ? "\u2713 PICKED" : "FORGE"; b.setAttribute("aria-label", (on ? "Do not forge " : "Forge ") + String(s.title || s.dataset.id || "the card").split(":")[0]); d.appendChild(b); rise(d); el.appendChild(d); continue; }
            if (brn && burning === "on_ice" && typeof coIceMay === "function" && !coIceMay(s.dataset.kind, s.dataset.id)) b.hidden = true;   /* (CRYOSTASIS: KELVIN+CROSS cards alone) */ if (here) { b.className = "cf-dull here"; if (burning) b.hidden = true; } b.textContent = here ? "\u21ba PUT BACK" : dull ? "\u21ba KEEP" : own ? "\u21ba PUT AWAY" : brn ? burning === "on_ice" ? "ICE" : burning === "trade" ? "GIVE" : burning === "hurl" ? "DISCARD" : "BURN" : "\u2715 DISCARD"; b.setAttribute("aria-label", (here ? "Put back in your discard pile " : dull ? "Keep " : own ? "Put away " : brn ? burning === "on_ice" ? "Put on ice " : burning === "trade" ? "Give up " : burning === "hurl" ? "Discard " : "Burn " : "Discard ") + String(s.title || s.dataset.id || "the card").split(":")[0]); d.appendChild(b); }
        rise(d); el.appendChild(d);
    } };
    const doOwn = () => { const art = own.map(s => s.querySelector(".cb-art")).filter(Boolean)[0], pic = art && art.style ? art.style.backgroundImage : "";   // (the creature's picture: one of its attacks')
        for (const s of own) { const d = s.cloneNode(true); d.classList.add("cf-card", "cf-own"); d._cfKey = "o|" + s.dataset.kind + "|" + (s.dataset.id || "") + "|" + i++;
            if (pic && /^(basic|move|ult)$/.test(s.dataset.kind || "") && !d.querySelector(".cb-art")) { const a = document.createElement("i"); a.className = "cb-art"; a.style.backgroundImage = pic; d.insertBefore(a, d.firstChild); d.classList.add("art", "cf-lent"); }
            if (d.dataset.kind === "option" && _cfClassFace(d)) { rise(d); el.appendChild(d); continue; }   // (A CLASS CARD: its own face, above)
            if (_cfFace(d, who)) { _cfDmg(d, who, { kind: s.dataset.kind, id: s.dataset.id }, null); rise(d); el.appendChild(d); continue; }   // (THE ONE CARD FACE, step 4: the pop-up card's own parts hidden under it, its state on the tab over its top)
            const st = d.querySelector(".cb-st"); if (st && st.textContent.length > 12) { st.classList.add("cf-long"); const parts = st.textContent.split(" \u00b7 "), sp = document.createElement("span");   // (a long band, 2 ENERGY · 1 FROM HAND, in a smaller face, a line for each part)
                parts.forEach((t, k) => { if (k) sp.appendChild(document.createElement("br")); sp.appendChild(document.createTextNode(k < parts.length - 1 ? t + " \u00b7" : t)); }); st.textContent = ""; st.appendChild(sp); }
            rise(d); el.appendChild(d); } };
    const uniB = uniOn && !!its && own.length > 0;   // (the owner, 2026-12-26: "pulls up the creatures attack cards and cards that it works with within your hand", "Show only the ones that work", "A MOVE card beside its attacks")
    const TF = typeof targetFirstCards === "function" ? targetFirstCards() : null;   // (PICK THE ENEMY FIRST, below: the attacks that can hit the enemy picked, then the cards that can go on the one chosen, in the hand's place)
    if (TF) TF.forEach((it, k) => { let d = null;
        if (it.cr) d = _tfCreature(it);
        else if (it.c) { const t = document.createElement("template"); t.innerHTML = _cbCardHTML(it.c); d = t.content.firstElementChild; if (!d) return; d.classList.add("cf-card", "cf-own", "cf-tf");
            if (!d.querySelector(".cb-art")) { const b = document.createElement("div"); b.innerHTML = cardBattleCards(it.f).filter(c => !c.hand && /^(basic|move)$/.test(c.kind)).map(_cbCardHTML).join(""); const a = b.querySelector(".cb-art"); if (a) { d.insertBefore(a.cloneNode(true), d.firstChild); d.classList.add("art", "cf-lent"); } }   // (its picture lent it as in the hand, doOwn: an Ultimate's was black)
            _cfFace(d, it.f); _cfDmg(d, it.f, it.c, _tf.foe);
            d.appendChild(_tfMarks([it], it.ok === "walk" && !_tfWalks(TF))); }
        else { const src = [...C.querySelectorAll('.cb-enh .cb-card[data-kind="chance"]')].find(x => x.dataset.id === it.id && !x.hasAttribute("data-dull")); if (!src) return; const o = _cfCardOf("chance", it.id); d = src.cloneNode(!o); d.classList.add("cf-card", "cf-hand", "cf-tf"); if (o && typeof _cdCard === "function") d.appendChild(_cdCard(o, "")); else d.classList.add("cf-plain"); }
        d._cfKey = "tf|" + k; d.dataset.tf = String(k); rise(d); el.appendChild(d); });
    else if (uniB) { doOwn(); doHand(); } else if (_cf.view === "hand") doHand(); else doOwn();
    if (its && own.length && !uniB && !TF) { const f = document.createElement("div"), to = _cf.view === "hand" ? "ATTACK MOVES" : "TACTIC CARDS"; f.className = "cf-card cf-flip"; f.dataset.kind = "flip"; f._cfKey = "flip";   // THE SWITCH (a follower's; YOU's four open from its plate)
        none = _cf.view === "hand" && i === 0; const sh = document.createElement("i"); sh.className = "cf-shade"; el.appendChild(sh);   // (the corner it stands in greyed out: the owner, 2026-12-05, "that side of the screen would be grayed out and it would have a shadowy card there")
        f.innerHTML = '<i class="cf-ar">\u25B6</i><b>' + to + '</b><small>' + (none ? "NO TACTIC CARD IT CAN PLAY NOW \u00b7 " : "") + 'TAP TO SWITCH</small>'; f.setAttribute("aria-label", "Show " + to.toLowerCase()); el.appendChild(f); }
    if (TF) el._unSets = null;   // (no set's name over its cards)
    if (uniOn && !TF && typeof uniHandSort === "function") uniHandSort(el, whoKey);   // (THE HAND IN SETS, js/battleui.js: the cards of a kind together; a set opened, only its cards)
    if (_cf.up && ![...el.children].some(c => c._cfKey === _cf.up)) _cf.up = null;
    if (_cf.mt) _cfMtMake();   // (made anew under a MODIFY card's drag: its attack cards still up)
    _cfLayout();
}
// A CARD DRAGGED (the owner, 2026-12-13, of a picture where an enemy stood under the risen card while one was dragged: "Cards drop while dragging"): while a card of the fan is dragged
// (js/cardbattle.js _cbDrag) the hand slides down out of the fight, its tops in sight; it comes back when the card is let go. cardFanLow: that drag, or null. _cfKeep: a card that stays up, an
// attack card (or a follower's BLOCK) a MODIFY card is dragged to (js/cardbattle.js _cbModAt). cardFanDragged: called as the drag starts and ends. cardFanHolds: a point over what stays the
// hand's place while the cards are down (their tops, the squad's plates, a card kept up): let go there as over the hand (js/cardbattle.js _cbOverBand)
// THE HAND MADE ANEW UNDER A DRAG (2026-12-26): the card or plate in hand was the old hand's, so the hand forgot it was held: it came back up over the fight with that card raised, and where a card may be let go
// went back to the whole hand's. The drag is given the new hand's own of it, and stays down
function _cfHeldAgain() {
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null, c = D && D.card; if (!c || !_cf || !_cf.el || c.isConnected !== false || !c.classList) return;
    const bare = k => String(k || "").replace(/\|\d+$/, ""), all = [..._cf.el.querySelectorAll(c.classList.contains("cf-chip") ? ".cf-chip[data-i]" : ".cf-card")];   // (a card's key ends in its place in the hand, which a card gone before it changes)
    const n = c.classList.contains("cf-chip") ? all.find(x => x.dataset.i === c.dataset.i) : c._cfKey ? all.find(x => x._cfKey === c._cfKey) || all.find(x => bare(x._cfKey) === bare(c._cfKey)) : null; if (!n) return;
    D.card = n; n.classList.add("lifted"); cardFanDragged();
}
function cardFanLow() { const D = typeof _cbDrag !== "undefined" ? _cbDrag : null; return D && D.card && D.card.closest && D.card.closest("#cbFan") ? D : null; }
function _cfKeep(c, D) {
    if (!D || D.kind !== "chance" || !c || !c.dataset || typeof CARD_CHANCE === "undefined") return false; const C = CARD_CHANCE[D.id], k = c.dataset.kind; if (!C) return false;
    return C.guard ? k === "block" : !!C.attack && (k === "basic" || k === "move" || k === "ult");
}
function cardFanDragged() { if (typeof uniEnergySync === "function") uniEnergySync(); if (!_cf || !_cf.el) return; const D = cardFanLow(); _cf.el.classList.toggle("cf-dragging", !!D);
    const shown = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF || null : null; _cf.mt = undefined; cardFanTargets(D && shown && !(typeof player !== "undefined" && shown === player) ? shown : null); _cfTakes(); }
// EVERY ATTACK A DRAGGED CARD CAN GO ON IS LIT (the owner, 2027-01-01: "I tried to use a card powered up in attack and it wouldn't let me it doesn't highlight the actions that get modified only
// highlights the basic attack which is incorrect. It should show all the [attacks] that can be modified"). With a follower picked its own cards stand in the hand's row (BASIC ATTACK, its
// SECONDARY, its ULTIMATE, BLOCK, MOVE: js/battleui.js, the hand two ways), and the older way of raising a second set of its attack cards for a MODIFY card (_cfMtMake) put copies over that
// row: the copy of BASIC ATTACK lay across the row's SECONDARY, so only one looked like a place to let go. Now, where the row shows its attacks, no copies are made: each card of the row the
// dragged card can go on (_cfKeep: its basic, SECONDARY and ULTIMATE for a MODIFY card; its BLOCK for a block card) is marked `cf-takes`, ringed and pulsing, ready or not (a MODIFY card may be
// laid before its attack can be paid for), and the rest go down as before. The ring's look: the agent's, PROVISIONAL.
function _cfOwnRow(f) { const el = _cf && _cf.el; if (!el || !f || typeof _cbEls === "undefined" || !_cbEls || _cbEls.popF !== f) return false; return [...el.children].some(c => c.classList && c.classList.contains("cf-own") && !c.classList.contains("cf-mt") && c.dataset && (c.dataset.kind === "basic" || c.dataset.kind === "move" || c.dataset.kind === "ult")); }
function _cfTakes() { const el = _cf && _cf.el; if (!el) return; const D = cardFanLow(); for (const c of el.children) if (c.classList && c.classList.contains("cf-card")) c.classList.toggle("cf-takes", !!D && D.card !== c && !c.classList.contains("lifted") && _cfKeep(c, D)); }
// A MODIFY CARD'S ATTACKS (the owner, 2026-12-20: "I can't play the card Affinity on my Manta Ray creature. I don't know why."): while a MODIFY card is dragged, one follower's attack cards
// (its basic, SECONDARY and ULTIMATE) rise where the hand stood, to be let go on (js/cardbattle.js _cbModAt, "a MODIFY card keeps a follower's attack cards up"): dragged from a follower's TACTIC
// CARDS, that follower's; from the cube's hand, those of the follower it was last held over (its plate, its chip or its body), js/cardbattle.js _cbDragMove. Before, no view of the hand had an
// attack card in it: a MODIFY card could go only on the basic hit, and AFFINITY, which takes no basic hit, nowhere. The agent's, provisional
function _cfMtOn(D) { const C = D && D.kind === "chance" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[D.id] : null; return !!C && !!C.attack && typeof CARD_BATTLE !== "undefined" && !!CARD_BATTLE.typed && typeof cardBattleDeckOn === "function" && cardBattleDeckOn(); }
function cardFanTargets(f) {   // f's attack cards up for the MODIFY card dragged (null: none); the cube, or one down, leaves the last one's up
    if (!_cf || !_cf.el) return; if (!_cfMtOn(cardFanLow())) f = null;
    if (f && ((typeof player !== "undefined" && f === player) || (typeof _cbAlive === "function" && !_cbAlive(f)))) return;
    if (f === _cf.mt) return; _cf.mt = f || null; _cfMtMake(); _cfLayout();
}
function cardFanTargetUnit() { return _cf && _cf.mt ? _cf.mt : null; }   // (the tests read it)
function _cfMtMake() {
    const el = _cf && _cf.el; if (!el) return; for (const c of [...el.querySelectorAll(".cf-mt")]) c.remove(); const f = _cf.mt;
    if (!f || typeof cardBattleCards !== "function" || typeof _cbCardHTML !== "function" || typeof document === "undefined") return;
    if (_cfOwnRow(f)) return;   // (its own attack cards already stand in the hand's row: they are lit there, no second set over them, below)
    const box = document.createElement("div"); box.innerHTML = cardBattleCards(f).filter(c => !c.hand && (c.kind === "basic" || c.kind === "move" || c.kind === "ult")).map(_cbCardHTML).join("");
    const cs = [...box.children], art = cs.map(s => s.querySelector(".cb-art")).filter(Boolean)[0], pic = art && art.style ? art.style.backgroundImage : "";   // (the creature's picture: one of its attacks', as its ATTACK MOVES have it)
    for (const d of cs) { d.classList.add("cf-card", "cf-own", "cf-mt"); d._cfKey = "t|" + d.dataset.kind; d._cfU = f;
        if (pic && !d.querySelector(".cb-art")) { const a = document.createElement("i"); a.className = "cb-art"; a.style.backgroundImage = pic; d.insertBefore(a, d.firstChild); d.classList.add("art", "cf-lent"); }
        _cfFace(d, f); el.appendChild(d); }
}
function cardFanHolds(ev) {
    if (!_cf || !_cf.el || !ev || !cardFanLow()) return false; const H = typeof innerHeight === "number" ? innerHeight : 768; if (ev.clientY >= H - CARD_FAN.peek - 8) return true;
    if (typeof uniPortHolds === "function" && uniPortHolds(ev)) return true;   // (a follower's portfolio card in the roster's place: js/battleui.js)
    const sq = _cf.el.querySelector(".cf-squad"), r = sq && sq.getBoundingClientRect ? sq.getBoundingClientRect() : null; if (r && r.width && ev.clientX <= r.right + 8 && ev.clientY >= r.top - 8) return true;
    if (sq && typeof uniformOn === "function" && uniformOn() && typeof _cbChipAlly === "function" && _cbChipAlly(ev)) return true;   // (a tile grown past the squad's column: still a tile)
    const D = cardFanLow(); return [..._cf.el.children].some(c => c.classList && c.classList.contains("cf-card") && _cfKeep(c, D) && (r2 => r2 && ev.clientX >= r2.left && ev.clientX <= r2.right && ev.clientY >= r2.top && ev.clientY <= r2.bottom)(c.getBoundingClientRect && c.getBoundingClientRect()));
}
// each card's place: fanned along the bottom, the middle one highest, each turned a little from the middle; the one touched straight, bigger and risen; down, its top in sight, while a card is dragged
// THE TABS OF WHAT IS PAID GO GREY (the owner, 2026-12-29: "Dim the tab on cards in hand"): once an archetype has paid this round, the tab of it on every card of your hand is grey until
// your next round: the hand's own class, ap-<archetype>, and game.html's rule for a tab under it. Nothing is drawn anew: the cards' faces are as they were made.
function cardFanArcPaid() { const el = _cf && _cf.el; if (!el || !el.classList || typeof INSTINCT_ARC === "undefined") return; const P = (typeof _cb !== "undefined" && _cb.inst && _cb.inst.arc && _cb.inst.arc.paid) || {}; for (const k of INSTINCT_ARC.kinds) el.classList.toggle("ap-" + k, !!P[k]); }
function _cfLayout() {
    cardFanArcPaid(); _cfTakes(); const el = _cf && _cf.el; if (!el) return; const all = [...el.children].filter(c => c.classList && c.classList.contains("cf-card")), cs = all.filter(c => !c.classList.contains("cf-mt")), mt = all.filter(c => c.classList.contains("cf-mt")), n = cs.length; if (!n && !mt.length) return;
    if (_cf.deal) { const since = (typeof performance !== "undefined" ? performance.now() : 0) - _cf.popAt; cs.forEach((c, j) => { if (!c.classList.contains("cf-deal")) return; const left = j * CARD_FAN.pop + 360 - since; if (left > 0) c.style.setProperty("--d", Math.round(left - 360) + "ms"); else c.classList.remove("cf-deal"); }); }   // (A NEW ROUND'S HAND: in from the right in the order they stand, the leftmost first, whatever order they were made in)
    const F = CARD_FAN, W = typeof innerWidth === "number" ? innerWidth : 1024, H = typeof innerHeight === "number" ? innerHeight : 768;
    const UL = typeof uniformOn === "function" && uniformOn() ? uniHandBounds() : null;   // (THE UNIFORM BATTLE SCREEN, step 6, js/battleui.js: the hand from your column to the screen's right edge, side by side while there is room and pressed together when it is long, a slight fan)
    const x0 = UL ? UL.left : F.left, x1 = W - (UL ? UL.right : F.right);
    const tfN = cs.filter(c => c.classList.contains("cf-tf")).length, tfC = tfN && cs[0].classList.contains("tf-cr");   // (PICK THE ENEMY FIRST: on a narrow screen its creatures and cards are smaller before they overlap; the creatures never do)
    const sc0 = Math.max(F.min, Math.min(F.max, H * F.scale / F.h)), sc = tfN ? Math.min(sc0, Math.max(tfC ? 0.3 : TARGET_FIRST.least, (x1 - x0 - (UL ? UL.gap : 0) * (tfN - 1)) / tfN / F.w)) : sc0, cw = F.w * sc, avail = Math.max(cw, x1 - x0);
    const pos = cs.map((c, i) => i), last = n - 1;
    const span = last > 0 ? Math.min(UL ? cw + UL.gap : F.span, (avail - cw) / last) : 0, k = span / F.span, cx = (x0 + x1) / 2;
    const half = Math.max(1, last / 2), tiltK = UL ? UL.tilt / half : F.tilt * k, dropK = UL ? UL.drop / (half * half) : F.drop * k * k;   // (uniform: the outermost card UL.tilt degrees and UL.drop points lower, however long the hand)
    const D = cardFanLow(), peek = D && typeof uniEnergyHeld === "function" && uniEnergyHeld() ? UNI_EN.peek : F.peek;   // (energy held: down to its edge, js/battleui.js)
    // ONE HAND: a hand of seven. On a narrow screen (an iPad upright), where a card would show less than F.rowAt of itself, the hand stands in two rows, the back one raised, its cards F.rowScale at most; and
    // where the cards stand close, the DISCARD chips are their sign alone, but on the risen card (game.html .cf-tight). The agent's, PROVISIONAL
    const rows = n > 4 && span < F.rowAt && _cfOneHand() && _cf.view === "hand" && !cs.some(c => c._cfKey === "flip"), sr = rows ? Math.min(sc, F.rowScale) : sc, back = Math.ceil(n / 2), step = m => m > 1 ? Math.min(F.span, (avail - F.w * sr) / (m - 1)) : 0;
    if (el.classList) el.classList.toggle("cf-tight", _cfOneHand() && last > 0 && span < F.tightAt);
    const SP = UL && !tfN && typeof uniHandSplit === "function" ? uniHandSplit(cs) : null; if (UL && typeof uniHandWhole === "function" && !SP) uniHandWhole(el, cs);   // (A PICKED CREATURE'S CARDS and your deck's, parted: the side stack or the two rows, js/battleui.js)
    if (SP) uniHandPlace(el, SP, { x0, x1, W, H, sc: sc0, D, peek }); else cs.forEach((c, i) => {
        if (rows) { const b = i < back, m = b ? back : n - back, j = b ? i : i - back, low = !!D && !_cfKeep(c, D), up = !low && !!_cf.up && c._cfKey === _cf.up, s = up ? sc : sr, x = cx + (j - (m - 1) / 2) * step(m), foot = low ? H - peek + F.h * s : up ? H - F.raise : H + F.sink - (b ? F.h * sr * F.rowUp : 0);
            c.style.transform = "translate(" + Math.round(Math.min(x, W - F.w * s / 2 - 8) - F.w / 2) + "px," + Math.round(foot - F.h) + "px) scale(" + s.toFixed(3) + ")"; c.style.zIndex = String(up ? 60 : 10 + i); if (c.classList) c.classList.toggle("cf-up", up); return; }
        const low = !!D && !_cfKeep(c, D), t = pos[i] - last / 2, up = !low && !!_cf.up && c._cfKey === _cf.up, s = up ? sc * F.up : sc;
        const cr = !!c.classList && c.classList.contains("tf-cr");   // (PICK THE ENEMY FIRST: its creatures stand upright, side by side)
        const fo = c._cfKey === "flip" ? F.flipOff : null, mx = fo ? Math.min(cx + t * span + fo[0], W - F.right - F.w * s / 2 + 18) : cx + t * span;   // (THE SWITCH a little apart, upright at the middle card's height, kept on the screen, clear of the corner's buttons)
        const foot = low ? H - peek + F.h * s : up ? H - F.raise : fo ? H + F.sink : H + F.sink + (cr ? 0 : t * t * dropK), rot = up || fo || low || cr ? 0 : t * tiltK;   // (down: upright, its top F.peek above the bottom)
        c.style.transform = "translate(" + Math.round(mx - F.w / 2) + "px," + Math.round(foot - F.h + (fo ? fo[1] : 0)) + "px) rotate(" + rot.toFixed(2) + "deg) scale(" + s.toFixed(3) + ")";
        c.style.zIndex = String(up ? 60 : 10 + i); if (c.classList) c.classList.toggle("cf-up", up); c._unMx = mx; c._unK = s;
    });
    if (UL && typeof uniHandBrackets === "function") uniHandBrackets(el, cs, cw, H + F.sink - F.h * sc, x0, !!D || !!SP);   // (the faint bracket over each set, js/battleui.js)
    if (typeof _tfBar === "function") _tfBar(el, H + F.sink - F.h * sc - TARGET_FIRST.over - TARGET_FIRST.bar, cx - (last * span + cw) / 2, cx + (last * span + cw) / 2);   // (PICK THE ENEMY FIRST: whose attacks, BACK, NEXT)
    const ml = mt.length - 1, msp = ml > 0 ? Math.min(F.span, (avail - cw) / ml) : 0, mk = msp / F.span;   // (A MODIFY CARD'S ATTACKS: as the hand stands, in the middle, over the hand let down)
    mt.forEach((c, i) => { const t = i - ml / 2, foot = H + F.sink + t * t * F.drop * mk * mk;
        c.style.transform = "translate(" + Math.round(cx + t * msp - F.w / 2) + "px," + Math.round(foot - F.h) + "px) rotate(" + (t * F.tilt * mk).toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")"; c.style.zIndex = String(70 + i); });
    if (typeof cardInfoSync === "function") cardInfoSync();   // (THE CARD POP-OUT beside the risen card, js/cardinfo.js)
    if (typeof uniGhoSync === "function") uniGhoSync();   // (THE CREATURE OVER THE ENERGY, js/battleui.js)
}
// THE DISCARD (the owner, 2026-12-19: "Have a discard option that dulls out the card, you may refresh it [...] the option is available during the turn not after"): a tap on a card already
// lifts it to be read and a drag plays it, so the dulling has its own control: a small chip on the card's top edge, ✕ DISCARD, while you plan your turn; tapped, the card is dimmed with DISCARD
// across it and cannot be played; its chip then says ↺ KEEP, which undoes it. At your next turn the dulled cards go and are replaced (js/cardbattle.js _cbDullFlush). The chip is the agent's, provisional
function _cfDullable(s) { const k = s.dataset.kind; return (k === "chance" || k === "team" || (k === "energy" && _cfOneHand())) && !s.classList.contains("queued") && typeof cardBattleDullOk === "function" && cardBattleDullOk(); }
function _cfDullTap(b) { const k = b.getAttribute("data-dk"), id = b.getAttribute("data-did"); if (b.classList.contains("undo") && !(typeof cardBurnPicking === "function" && cardBurnPicking() === id)) { if (typeof cardBattleUndull === "function") cardBattleUndull(k, id); } else if (b.classList.contains("forge")) forgePick(k, id, b.classList.contains("picked")); else if (b.classList.contains("here")) cardHerePut(); else if (typeof cardBattleDull === "function") cardBattleDull(k, id); if (typeof cardTradePicking === "function" && cardTradePicking() === "take") _cfPileOpen(); if (_cf) { _cf.key = ""; _cf.up = null; } }
// a card touched: it rises (or, risen, comes down); then it is lifted as the pop-up's are. Let go within a few points of where it was touched, it was a tap: nothing is played
function _cfDown(ev) {
    if (ev.target && ev.target.closest && ev.target.closest(".cf-tf")) return;   // (PICK THE ENEMY FIRST: its cards are tapped, never lifted or dragged)
    { const q = ev.target && ev.target.closest ? ev.target.closest('.cf-card[data-mk]') : null; if (q) _cfEn.held = { el: q.dataset.id, mk: q.dataset.mk }; }   // (which of its element's energy cards you took hold of: cardFanEnergyMakers)
    if (ev.target && ev.target.closest && ev.target.closest(".cf-reset")) return;   // (RESET is a tap: its plate is not lifted to move)
    if (ev.target && ev.target.closest && ev.target.closest(".cf-dull")) { if (ev.stopPropagation) ev.stopPropagation(); return; }   // (THE DISCARD's chip is a tap: its card is not lifted, _cfClick)
    { const orb = ev.target && ev.target.closest ? ev.target.closest(".cf-orb") : null, oc = orb && orb.closest ? orb.closest(".cf-chip[data-i]") : null;   // (REARRANGING: an orb held and slid along its row)
      if (orb && oc && _cfOrbMay(_cfChipUnit(oc))) { _cfOrbHold(ev, orb, oc); return; } }
    { const ch = ev.target && ev.target.closest ? ev.target.closest(".cf-chip[data-i]") : null;   // (DRAG THE ROSTER PLATE TO MOVE, js/cardbattle.js cardBattleDragUnit: pressed and moved, it is lifted; a tap stays a tap, _cfClick)
      if (_cf) _cf.dragged = false;
      if (ch && _cf && ch.classList.contains("un-spent") && typeof uniSlideTile === "function") { if (!(ev.target.closest && ev.target.closest(".dice-chip"))) uniSlideTile(ev, _cfChipUnit(ch), ch, +(ch.getAttribute("data-n") || 0)); return; }   // (SLIDE TO UNDO)
      if (ch && _cf && typeof cardBattleDragUnit === "function") { const f = _cfChipUnit(ch), x = ev.clientX, y = ev.clientY, pid = ev.pointerId;
        const mv = e => { if (pid !== undefined && e.pointerId !== pid) return; if (Math.hypot(e.clientX - x, e.clientY - y) < CARD_FAN.tap) return; off(); if (cardBattleDragUnit(e, f, ch)) { _cf.dragged = true; } };
        const off = () => { window.removeEventListener("pointermove", mv, true); window.removeEventListener("pointerup", off, true); window.removeEventListener("pointercancel", off, true); };
        if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("pointermove", mv, true); window.addEventListener("pointerup", off, true); window.addEventListener("pointercancel", off, true); }
        return; } }
    const card = ev.target && ev.target.closest ? ev.target.closest(".cf-card") : null; if (!card || !_cf) return;
    if (card.classList.contains("cf-flip")) { cardFanFlip(); if (typeof sfx === "function") sfx("tab"); if (ev.preventDefault) ev.preventDefault(); return; }   // (THE SWITCH: nothing is lifted)
    const stk = card.classList.contains("cf-stk"), was = _cf.up === card._cfKey; _cf.up = was || stk ? null : card._cfKey;   /* (a card of the side stack: a tap opens the stack, a drag takes that card) */ _cf.lifting = true; _cfLayout();   // (lifting: the pop-out waits for the tap to be known)
    const x = ev.clientX, y = ev.clientY, pid = ev.pointerId;
    const up = e => { if (pid !== undefined && e.pointerId !== pid) return; window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true); if (_cf) _cf.lifting = false;
        if (Math.hypot(e.clientX - x, e.clientY - y) < CARD_FAN.tap) { if (stk) uniStackSwap(); if (typeof sfx === "function") sfx(was ? "lower" : "select"); if (typeof cardInfoSync === "function") cardInfoSync(); if (typeof _cbDragCancel === "function") _cbDragCancel(); return; }   // (a tap: the card stays risen to be read)
        if (_cf) { _cf.up = null; _cfLayout(); } };
    if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true); }   // (before the drag's own: a tap is known first)
    if (typeof _cbDragStart === "function") _cbDragStart(ev);
}
// THE SWITCH: the other set shown, risen in anew. `to` "hand" or "own" (none: the other); returns the set shown
function cardFanFlip(to) {
    if (!_cf) return null; const v = to === "hand" || to === "own" ? to : _cf.view === "hand" ? "own" : "hand"; if (v !== _cf.view) { _cf.view = v; _cf.up = null; _cf.popAt = typeof performance !== "undefined" ? performance.now() : 0; _cf.key = ""; if (_cf.el) _cfBuild(_cf.html); }
    return _cf.view;
}
// a chip tapped: that one's cards are shown (YOU: back to your hand), as the pop-up's chips do
function _cfClick(ev) {
    if (_cf && _cf.dragged) { _cf.dragged = false; return; }   // (the end of a plate's drag is no tap)
    { const q = ev.target && ev.target.closest ? ev.target.closest(".cf-tf") : null; if (q && typeof targetFirstChoose === "function") { targetFirstChoose(+q.dataset.tf); return; } }   // (PICK THE ENEMY FIRST: a tap on one of its cards)
    { const b = ev.target && ev.target.closest ? ev.target.closest(".cf-dull") : null; if (b) { _cfDullTap(b); return; } }   // (THE DISCARD: dulled, or kept)
    { const m = ev.target && ev.target.closest ? ev.target.closest(".cf-fx.has") : null, c = m && m.closest(".cf-chip"), f = c && typeof _cb !== "undefined" && _cb.squad ? _cb.squad[+c.getAttribute("data-i")] : null; if (f && typeof fxPlateTap === "function") { fxPlateTap(m, c, f); return; } }   // (THE EFFECT MARKS: where each comes from, while the orders play out too)
    const rs = ev.target && ev.target.closest ? ev.target.closest(".cf-reset") : null;   // RESET: all of the follower's taken back, it shown to be ordered anew
    if (rs) { const f = typeof _cb !== "undefined" && _cb.squad ? _cb.squad[+rs.getAttribute("data-i")] : null;
        if (f && rs.getAttribute("data-n") === "2" && typeof cardBattleResetTile === "function") cardBattleResetTile(f, 2);   /* (ITS 2ND TILE: the second order alone, 2026-12-19) */
        else if (f && typeof cardBattleResetUnit === "function") { const ch = rs.closest ? rs.closest(".cf-chip") : null, from = (typeof cardBattleEnergyFresh === "function" ? cardBattleEnergyFresh(f) : []).map(i => ch && ch.querySelector('.cf-orb[data-n="' + i + '"]')).filter(Boolean).map(o => ({ r: o.getBoundingClientRect(), el: o.dataset.el, col: o.style.getPropertyValue("--e") }));
            if (cardBattleResetUnit(f)) { if (typeof sfx === "function") sfx("undo"); if (from.length) _cfFlyBack(from); } }   // (THIS ROUND'S ENERGY: each flies back to the hand)
        if (_cf) _cf.key = ""; return; }
    const ch = ev.target && ev.target.closest ? ev.target.closest(".cf-chip") : null; if (!ch || typeof planOn !== "function" || !planOn() || typeof _cb === "undefined" || _cb.playing) return;
    if (typeof sfxTap === "function") sfxTap();
    if (ch.hasAttribute("data-you")) { if (typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && typeof player !== "undefined" && player) {
        const shown = typeof _cbEls !== "undefined" && _cbEls && _cbEls.popF === player;
        if (typeof cubeOpenSet === "function") cubeOpenSet(shown ? !cubeIsOpen() : false);   // (THE CUBE'S FOUR: YOU tapped while shown opens or shuts them; from a follower, back to your hand)
        _cb.popPick = player; if (_cf) _cf.key = ""; _cbRefresh(); } return; }
    const f = (_cb.squad || [])[+ch.getAttribute("data-i")]; if (f && _cbAlive(f) && (!_cb.acted.has(f) || (typeof _cbHasBack === "function" && _cbHasBack(f)))) { if (typeof cubeOpenSet === "function") cubeOpenSet(false); _cb.popPick = f; _cbRefresh(); }   // (one with its order too, when it has something to take back: its order, a placed tactic card)
}
// THE COST, LIT (the owner, 2026-12-19, §9.36: the energy paid "from hand first then the energy nearest to the right edge"; the draft, design/battle/laying/3a-cost.jpg and 3b-cost.jpg, approved:
// "Yes, build them"): while a card is dragged onto one of yours (a tactic card; on an enemy, the one shown who plays it), or one of a follower's own attack cards is dragged out, what it would
// pay is lit in the order it pays (js/cardbattle.js cardBattlePayPlan): the hand's energy cards first, a number on each, then the orbs on its plate from the right edge, numbered on; what stays
// is dimmed. Under the line over the card (js/cardbattle.js _cbTellShow), its words: COSTS 3 · 1 FROM YOUR HAND · 2 OFF RIFT MIMIC. A free card, none. The look the agent's, provisional.
function _cfCostOf(D) {
    if (!D || typeof cardBattlePayPlan !== "function" || typeof _cb === "undefined") return null; const you = typeof player !== "undefined" ? player : null, kind = D.kind; let f = null;
    if (kind === "chance") f = D.onto && !D.ontoWhy ? D.onto : D.f && D.f !== you && D.foe ? D.f : null;
    else if (kind === "basic" || kind === "move" || kind === "ult") f = D.f && D.f !== you ? D.f : null;
    if (!f) return null; const P = cardBattlePayPlan(f, kind, kind === "move" || kind === "chance" ? D.id : null); return P && P.n > 0 ? { f, P } : null;
}
function cardFanCostWords(D) {
    const c = _cfCostOf(D); if (!c) return ""; const hN = typeof _cb !== "undefined" && _cb.en ? _cb.en.hand.length : 0, bk = typeof cardBattleStoreOn === "function" && cardBattleStoreOn() ? c.P.hand.filter(i => i >= hN).length : 0, h = c.P.hand.length - bk, o = c.P.on.length, nm = typeof unitTypeLabel === "function" ? unitTypeLabel(c.f) : "IT";   // (THE BANK PAYS TOO, js/cardbattle.js _cbPool: how much of it the bank pays)
    return "COSTS " + c.P.n + (h ? " \u00b7 " + h + " FROM YOUR " + (_cfOneHand() ? "HAND" : "BANK") : "") + (bk ? " \u00b7 " + bk + " FROM YOUR BANK" : "") + (o ? " \u00b7 " + o + " OFF " + nm + (c.P.pearl ? " (ITS PEARL PAYS " + HABIT.pearl + ")" : "") : "");
}
function _cfCostLight() {   // each frame: the page touched only when what is lit changes
    const el = _cf && _cf.el; if (!el || !el.querySelectorAll) return; const D = typeof _cbDrag !== "undefined" ? _cbDrag : null, c = D ? _cfCostOf(D) : null, sq = (typeof _cb !== "undefined" && _cb.squad) || [];
    const k = c ? sq.indexOf(c.f) + "|" + c.P.hand.join(",") + "|" + c.P.on.join(",") : ""; if (k === _cf.costK) return; _cf.costK = k;
    for (const R of [el, cardFanBank()]) if (R) { for (const e of R.querySelectorAll(".cf-pay, .cf-dim")) { e.classList.remove("cf-pay"); e.classList.remove("cf-dim"); } for (const e of R.querySelectorAll(".cf-payno")) e.remove(); }   // (the fan's and the bank's)
    if (el.classList) el.classList.toggle("cf-costing", !!c); if (!c) return; const h = c.P.hand.length;
    const cards = _cfEnergyEls();   // (ONE HAND: the hand's energy cards) // (the bank's orbs, in its order: ENERGY FROM INSTINCT, 2026-12-20; it was the hand's energy cards)
    if (cards.length === _cb.en.hand.length) cards.forEach((d, i) => { const j = c.P.hand.indexOf(i); if (j < 0) { d.classList.add("cf-dim"); return; } d.classList.add("cf-pay"); const b = document.createElement("i"); b.className = "cf-payno"; b.textContent = String(j + 1); d.appendChild(b); });   // (the hand's shown: a follower's TACTIC CARDS show none)
    const ch = el.querySelector('.cf-chip[data-i="' + sq.indexOf(c.f) + '"]');
    if (ch) for (const o of ch.querySelectorAll(".cf-orb")) { const j = c.P.on.indexOf(+o.dataset.n), no = o.querySelector(".cf-no"); if (j < 0) { o.classList.add("cf-dim"); continue; } o.classList.add("cf-pay"); if (no) no.textContent = String(h + j + 1); }
}
// REARRANGING (the owner, 2026-12-19, §9.36: "you should be able to rearrange them"; the draft, 5-rearrange.jpg, approved): in your planning, an orb on a follower's plate held and slid along the
// row; the others make room, small numbers show the order they pay in (the right edge first), and it drops where it is let go (js/cardbattle.js cardBattleEnergyMove). Pulled up or down
// instead, the plate is lifted to MOVE as before; a tap stays the plate's tap. CF_ORB: the orbs' places (game.html .cf-orb: its right edge 26 points in, 22 wide, 30 apart; in the glass look
// the cubbies', CF_CUBS)
const CF_ORB = { right: 26, size: 22, step: 30 };
function _cfOrbMay(f) { return !!f && typeof cardBattleEnergyMove === "function" && typeof _cb !== "undefined" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing && typeof cardBattleEnergyOf === "function" && cardBattleEnergyOf(f).length >= 2; }
function _cfOrbHold(ev, orb, ch) {
    const f = _cfChipUnit(ch), orbs = [...ch.querySelectorAll(".cf-orb")], n = orbs.length, from = +orb.dataset.n, x0 = ev.clientX, y0 = ev.clientY, pid = ev.pointerId; let to = from, moved = false, done = false;
    _cf.orb = { f, from };
    const place = at => { for (const o of orbs) { const i = +o.dataset.n; let k = i; if (o === orb) k = at; else if (from < to && i > from && i <= to) k = i - 1; else if (to < from && i >= to && i < from) k = i + 1;
        o.style.setProperty("--n", String(k)); const no = o.querySelector(".cf-no"); if (no) no.textContent = String((o === orb ? to : k) + 1); } };
    const glass = typeof glassOn === "function" && glassOn(), cs = parseFloat(ch.style.getPropertyValue("--cs")) || CF_CUBS.step;   // (THE GLASS LOOK: the cubbies from the left, the first to pay at the right end of the row: _cfCubs)
    const slot = e => { const r = ch.getBoundingClientRect(), sc = ch.offsetWidth ? r.width / ch.offsetWidth : 1; return glass ? n - 1 - ((e.clientX - r.left) / sc - CF_CUBS.x - CF_CUBS.w / 2) / cs : ((r.right - e.clientX) / sc - CF_ORB.right - CF_ORB.size / 2) / CF_ORB.step; };
    const off = () => { done = true; window.removeEventListener("pointermove", mv, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", cancel, true); ch.classList.remove("cf-arranging"); orb.classList.remove("cf-held"); if (_cf) { _cf.orb = null; _cf.key = ""; } };
    const mv = e => { if (done || (pid !== undefined && e.pointerId !== pid)) return; const dx = e.clientX - x0, dy = e.clientY - y0;
        if (!moved) { if (Math.hypot(dx, dy) < CARD_FAN.tap) return;
            if (Math.abs(dy) > Math.abs(dx) * 1.2) { off(); if (typeof cardBattleDragUnit === "function" && cardBattleDragUnit(e, f, ch) && _cf) _cf.dragged = true; return; }   // (pulled up or down: the plate lifted to MOVE)
            moved = true; ch.classList.add("cf-arranging"); orb.classList.add("cf-held"); }
        if (e.preventDefault) e.preventDefault(); const s = slot(e); to = Math.max(0, Math.min(n - 1, Math.round(s))); place(Math.max(-0.4, Math.min(n - 0.6, s))); };
    const up = e => { if (done || (pid !== undefined && e.pointerId !== pid)) return; const was = moved; off(); if (!was) return;
        if (_cf) { _cf.dragged = true; setTimeout(() => { if (_cf) _cf.dragged = false; }, 80); }   // (the end of a slide is no tap)
        to = Math.max(0, Math.min(n - 1, to)); place(to); if (cardBattleEnergyMove(f, from, to) && typeof sfx === "function") sfx("over"); };
    const cancel = e => { if (done || (pid !== undefined && e.pointerId !== pid)) return; off(); to = from; place(from); };
    window.addEventListener("pointermove", mv, true); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", cancel, true);
    if (ev.preventDefault) ev.preventDefault();
}
// RESET's energy flying back (the draft, 4-reset.jpg): each of this round's energy given back leaves its orb as a small card of its colour and arcs to its orb in the bank at the top left
// (in the glass look since 2026-12-21, its chip in THE ENERGY CONDUIT on the roster's shelf)
// (ENERGY FROM INSTINCT, 2026-12-20; it arced down to its card in the hand). The look and the times the agent's, provisional
function _cfFlyBack(from) {
    if (typeof document === "undefined" || !_cf || !_cf.el || !_cf.el.parentNode) return; const host = _cf.el.parentNode, made = [];
    for (const o of from) { const w = document.createElement("div"); w.className = "cf-fly"; w.style.left = Math.round(o.r.left + o.r.width / 2) + "px"; w.style.top = Math.round(o.r.top + o.r.height / 2) + "px"; w.style.setProperty("--e", o.col || "#fff");
        const c = document.createElement("i"); c.className = "cf-fly-c"; c.innerHTML = _cfBankIcon(o.el, 16); w.appendChild(c); host.appendChild(w); made.push([w, c, o]); }
    setTimeout(() => {   // (after the fan is made anew, the card back in the hand)
        const W = typeof innerWidth === "number" ? innerWidth : 1024, H = typeof innerHeight === "number" ? innerHeight : 768, B = _cfOneHand() ? null : cardFanBank(), cards = _cfEnergyEls(), rb = B ? B.getBoundingClientRect() : null;   // (back to the bank, its orb there: ENERGY FROM INSTINCT, 2026-12-20; it was the hand's energy card)
        made.forEach(([w, c, o], i) => { const t = cards.filter(d => d.dataset.id === o.el).pop(), r = t ? t.getBoundingClientRect() : rb, x = r ? r.left + r.width / 2 : W / 2 + i * 30, y = r ? r.top + r.height / 2 : H - 30;
            w.style.transform = "translateX(" + Math.round(x - parseFloat(w.style.left)) + "px)"; c.style.transform = "translateY(" + Math.round(y - parseFloat(w.style.top)) + "px) rotate(-8deg) scale(1.15)"; w.classList.add("go"); });
        setTimeout(() => { for (const [w] of made) if (w.remove) w.remove(); }, 700);
    }, 60);
}
// THE AURAS (the owner, 2026-12-05: "Whenever a card is available to be used on a creature, that tile for the creature should light up with an aura, like a light aura"). In your round of the
// Instinct game, the hex of each creature a card in sight can be used on right now glows with a soft light on the floor. The cards in sight are the set the fan shows (its hand or the shown one's own), or with
// ?fan=off the pop-up's column). By the battle's own rules, so it cannot say other than letting go does:
//   ONE OF YOURS   an energy card: every follower that can take one (js/cardbattle.js cardBattleAttach); a tactic card or BLOCK of the hand: every follower that can play it (cardBattleCards' ready,
//                  and for a card on one enemy or an attack card, an enemy it can be used on from where it stands: _cbTcPlace's rules, A TARGET FIRST)
//   AN ENEMY       the shown follower's own attacks that would land on it (cardBattlePreview: HITS NOW, or CHARGES; not where it would only walk in), and a tactic card of the hand it can use on that
//                  enemy (not from your own column: rule 13a, a card from there goes onto one of yours)
//   A CARD PICKED UP (risen in the fan, or dragged) narrows the light to that card's creatures, a little brighter. Drawn first, under an Ultimate's field (cardUltDraw), the dragged card's lit squares
//   (js/cardshapes.js cardShapeDraw) and the gold square under the finger (_cbFoeTileDraw): called from cardBattleReticles. The look, the narrowing, leaving out the walk-in, and every number the agent's. ?aura=off: none.
const CARD_AURA = {
    col: "#5ff0ff", rim: "#c8fdff", dark: "rgba(4,36,56,0.45)",   // its light (a bright cyan, apart from the gold of the square under the finger), its rim, and a thin dark line under the rim (seen on the pale floor)
    fill: [0.07, 0.45], held: 1.35, // the hex's light from its middle (faint: the creature stands there) to its rim; with a card picked up, this much stronger
    glow: 0.3, glowW: 12,   // the soft light round the rim (a wide faint stroke, points)
    breathe: 0.12,          // how far the light rises and falls (a slow pulse)
    // ONLY WHILE A CARD IS HELD (the owner, 2026-12-27, of the lit hexes under their followers with nothing picked up: "These little highlighted tiles are still happening [...] What are they?"; 2026-12-28:
    // "Only show the cyan tiles while I'm holding a card"): no light for the cards merely in sight; the hexes light for the card dragged, or the one risen in the fan (the agent's reading of "holding":
    // a card tapped up counts, as it has since 2026-12-05), and go out when it is let go or put down
    heldOnly: true
};
function cardAuraOn() { return typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && !(typeof location !== "undefined" && /[?&]aura=off(&|$)/.test(location.search || "")); }
const _ca = { key: "", list: [], heldOn: false, turn: null, tn: 0 };
// the card picked up: the one dragged (js/cardbattle.js _cbDrag), else the one risen in the fan; null for none
function _caHeld() {
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null; if (D && D.kind) return { kind: D.kind, id: D.id || null };
    if (_cf && _cf.up && _cf.el && _cf.el.children) { for (const c of _cf.el.children) if (c._cfKey === _cf.up && c.dataset) return { kind: c.dataset.kind, id: c.dataset.id || null }; }
    return null;
}
// a card of the hand that f can play right now (js/cardbattle.js cardBattleCards: its ready, its class, element and energy), and for a card on one enemy or an attack card, an enemy it can be used
// on from where it stands (A TARGET FIRST). Energy cards and SHUFFLE are nobody's to play: false. The fan's TACTIC CARDS of a follower and the auras both ask this (the owner, 2026-12-05: "Ones it can play now")
// A PICKED CREATURE'S CARDS ARE WHAT IT CAN DO (the owner, 2027-01-01: "Whenever you're selecting or have a creature selected and you're looking through it's attack. You should not have cards like team cards or
// residence cards or cards that would be played during the set up phase"): TEAM cards, RESONANCE cards and every card of SETUP are out of its hand, marked to DISCARD or not. They are in the hand with nobody picked,
// where they are played from. (FEED THE FIRE's and ON ICE's picks still show every card: any of them can be burnt.)
function _cfWholeSquads(s) { if (s.dataset.kind === "team") return true; const C = s.dataset.kind === "chance" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[s.dataset.id] : null; return !!C && !!(C.team || C.res || (typeof cardSetupCard === "function" && cardSetupCard(C) && cardSetupOn())); }
function _cfMayPlay(f, kind, id, live, list) {
    if (!f || (kind !== "chance" && kind !== "block") || typeof cardBattleCards !== "function") return false;
    const C = kind === "chance" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, need = !!C && (!!C.target || !!C.attack);
    const L = list || cardBattleCards(f), c = L.find(x => x.hand && x.kind === kind && (kind !== "chance" || x.id === id));
    if (c && c.ready && C && C.attack && typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.typed && L.some(x => !x.hand && (x.kind === "move" || x.kind === "ult"))) return true;   // (A MODIFY CARD'S ATTACKS, 2026-12-20: one that can go on its Secondary or Ultimate needs no enemy in its basic hit's reach, js/cardbattle.js _cbTcPlace; AFFINITY goes nowhere else)
    return !!c && !!c.ready && (!need || _caTcFoes(f, C, live || (_cb.foes || []).filter(_cbFoeOk)).length > 0);
}
// the enemies a tactic card can be used on by f from where it stands (js/cardbattle.js _cbTcPlace's rules): one enemy (in its reach, within its range, poisoned for CONTAGION); an attack card's
// enemy its basic hit can strike. Other cards: none (they need no enemy)
function _caTcFoes(f, C, live) {
    if (!C) return [];
    if (C.target) return live.filter(e => (C.reach ? _cbCanHit(f, e, "basic", null) : C.range ? _cbHexDist(f, e) <= C.range : C.contagion ? e.toxicWeakened > 0 || e.poisoned > 0 : true) && (!C.phase || (typeof _cbPhaseMate === "function" && !!_cbPhaseMate(f, e, live))));   // (PHASE SWAP: a second enemy to trade with)
    if (C.attack) return live.filter(e => _cbCanHit(f, e, "basic", null));
    return [];
}
// the creatures to light: for the card picked up, else for every card in sight
function _caList(H) {
    const out = new Set(); if (typeof _cb === "undefined" || typeof _cbSquad !== "function") return [];
    const you = typeof player !== "undefined" ? player : null, shown = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF || null : null, fromYou = !shown || shown === you;
    const mine = _cbSquad().filter(g => g && g !== you && _cbConduitOk(g)), live = (_cb.foes || []).filter(_cbFoeOk), cards = new Map(), cardsOf = g => { if (!cards.has(g)) cards.set(g, cardBattleCards(g)); return cards.get(g); };
    const ok = P => !!P && (P.ok === "now" || P.ok === "later");
    const one = (kind, id) => {
        if (kind === "energy") { if (_cb.en && _cb.en.hand.indexOf(id) >= 0) for (const g of mine) out.add(g); return; }
        if (kind === "team") { if (typeof _cbTeamWhy === "function" && !_cbTeamWhy(id) && typeof CARD_CHANCE !== "undefined") for (const g of _cbTeamWho(CARD_CHANCE[id])) if (g !== you) out.add(g); return; }   // (A TEAM CARD: every follower it would act on, while the hand pays for it)
        if (kind === "chance" || kind === "block") {
            const C = kind === "chance" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, need = !!C && (!!C.target || !!C.attack);
            for (const g of mine) if (_cfMayPlay(g, kind, id, live, cardsOf(g))) out.add(g);
            if (need && !fromYou && _cbAlive(shown)) { const c = cardsOf(shown).find(x => x.hand && x.kind === kind && x.id === id); if (c && c.ready) for (const e of _caTcFoes(shown, C, live)) out.add(e); }
            return; }
        if ((kind === "basic" || kind === "move" || kind === "ult") && !fromYou && _cbAlive(shown)) {
            const c = cardsOf(shown).find(x => !x.hand && x.kind === kind && (kind !== "move" || x.id === id)); if (!c || !c.ready) return;
            for (const e of live) { let P = null; try { P = cardBattlePreview(shown, kind, kind === "basic" ? null : id, e); } catch (err) { P = null; } if (ok(P)) out.add(e); }
            if (kind === "basic" && typeof cardBattleFlasks === "function") for (const t of cardBattleFlasks()) { let P = null; try { P = cardBattlePreview(shown, "basic", null, t); } catch (err) { P = null; } if (ok(P)) out.add(t); }   // (A FLASK IN A BATTLE: a Mage's basic card, on an explosive flask it sees: js/cardbattle.js cardBattleFlask)
        }
    };
    if (H) one(H.kind, H.id);
    else {
        const fan = cardFanOn() && !!_cf, hand = !fan || _cf.view !== "own", ownIn = !fan || _cf.view === "own";   // (with the fan, the set it shows)
        const its = fan && !fromYou && _cbAlive(shown);   // (a follower's TACTIC CARDS: no energy, only what it can play now)
        if (hand && !its && _cb.en) for (const el of new Set(_cb.en.hand)) one("energy", el);
        if (hand && _cb.tc && cardBattleDeckOn()) for (const id of new Set(_cb.tc.hand)) if (id !== "shuffle") { const k = id === "block" ? "block" : typeof CARD_CHANCE !== "undefined" && CARD_CHANCE[id] && CARD_CHANCE[id].team ? "team" : "chance", i = id === "block" ? null : id; if (!its) one(k, i); else if (_cfMayPlay(shown, k, i, live, cardsOf(shown))) {   // (its own card: the light on it, and on an enemy it can use the card on; a TEAM card is the cube's, not a follower's to play)
            out.add(shown); const C = k === "chance" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[i] : null; if (C && (C.target || C.attack)) for (const e of _caTcFoes(shown, C, live)) out.add(e); } }
        if (ownIn && !fromYou && _cbAlive(shown)) for (const c of cardsOf(shown)) if (!c.hand && (c.kind === "basic" || c.kind === "move" || c.kind === "ult")) one(c.kind, c.id || null);
    }
    return [...out];
}
// the creatures lit now (for the tests): in your round, with nothing being played out
function cardAuraList() { return _ca.list.slice(); }
function _caYourRound() { return typeof _cb !== "undefined" && typeof cardBattleActive === "function" && cardBattleActive() && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }
// what the rules read, as a few words: the rules are read again only when it changes (a reading costs a few milliseconds; this, a few microseconds a frame)
function _caKey(H) {
    if (_cb.turn !== _ca.turn) { _ca.turn = _cb.turn; _ca.tn++; }
    const E = _cb.en, sq = _cbSquad(), shown = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF : null, w = [H ? H.kind + "|" + (H.id || "") : "", _ca.tn, E ? E.hand.join() : "", _cb.tc ? _cb.tc.hand.join() : "",
        _cb.acted ? _cb.acted.size : 0, _cb.orders ? _cb.orders.length : 0, _cb.youActed ? 1 : 0, typeof player !== "undefined" && shown === player ? "Y" : sq.indexOf(shown), _cf ? _cf.view : ""];
    for (const u of sq) { if (!u) continue; const q = _cbSq(u); w.push(cardHexKey(q[0], q[1]) + (u.health > 0 && !u.dead ? "" : "x") + (E && E.on && E.on.get(u) ? E.on.get(u).length : 0)); }
    for (const a of (_cb.foes || [])) { if (!a) continue; const q = _cbSq(a); w.push(cardHexKey(q[0], q[1]) + (_cbFoeOk(a) ? "" : "x") + (a.poisoned > 0 || a.toxicWeakened > 0 ? "p" : "")); }
    return w.join(";");
}
function cardAuraUpdate(force) {
    if (!cardAuraOn() || !_caYourRound()) { _ca.list = []; _ca.key = ""; _ca.heldOn = false; return _ca.list; }
    const H = _caHeld(); if (!H && CARD_AURA.heldOnly) { _ca.list = []; _ca.key = ""; _ca.heldOn = false; return _ca.list; }   // (ONLY WHILE A CARD IS HELD, the owner, 2026-12-28: below)
    const k = _caKey(H);
    if (force || k !== _ca.key) { _ca.key = k; _ca.heldOn = !!H; try { _ca.list = _caList(H); } catch (e) { _ca.list = []; } }
    return _ca.list;
}
function cardAuraDraw(V) {
    if (typeof targetFirstDraw === "function") targetFirstDraw(V);   // (PICK THE ENEMY FIRST: the picked enemy's hex ringed, below)
    const L0 = cardAuraUpdate(false); if (!L0.length || !V || typeof V.screenNow !== "function" || typeof ctx === "undefined") return;
    const A = CARD_AURA, r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1;
    const br = (1 + A.breathe * Math.sin((typeof _cbF === "function" ? _cbF() : 0) * 0.08)) * (_ca.heldOn ? A.held : 1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    for (const u of L0) {
        if (!u || u.dead || !(u.health > 0) || (!u.isHazardTarget && typeof V.has === "function" && !V.has(u) && !(typeof view3dDrawn2D === "function" && view3dDrawn2D(u)))) continue;   // (a flask's stand-in is no body the view has: its hex is lit where it stands)
        const q = _cbSq(u), h = cardHex(q[0], q[1]), lift = cardBattleLift(h[0], h[1]), P = cardHexCorners(h[0], h[1], 0.05).map(c => V.screenNow(c[0], c[1], lift)), C = V.screenNow(h[0], h[1], lift);
        if (!P.every(c => Number.isFinite(c[0]) && Number.isFinite(c[1])) || !Number.isFinite(C[0])) continue;
        let R = 0; for (const c of P) R = Math.max(R, Math.hypot(c[0] - C[0], c[1] - C[1]));
        const path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };
        const g = ctx.createRadialGradient(C[0], C[1], 0, C[0], C[1], R || 1); g.addColorStop(0, "rgba(95,240,255," + Math.min(1, A.fill[0] * br).toFixed(3) + ")"); g.addColorStop(1, "rgba(95,240,255," + Math.min(1, A.fill[1] * br).toFixed(3) + ")");
        path(); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fill();   // (the light pooled in the hex, strongest at its rim)
        ctx.globalAlpha = Math.min(1, A.glow * br); ctx.strokeStyle = A.col; ctx.lineWidth = A.glowW * k; ctx.stroke();   // (the soft light round it)
        ctx.globalAlpha = 1; ctx.strokeStyle = A.dark; ctx.lineWidth = 4 * k; ctx.stroke(); ctx.strokeStyle = A.rim; ctx.lineWidth = 2 * k; ctx.stroke();   // (its rim)
    }
    ctx.restore();
}

// ── PICK THE ENEMY FIRST (the owner, 2026-12-28: "I've got an idea, but I don't know if it'll be permanent or not. It's like a new way of engaging in fights in combat. [...] in the battlefield,
// you select a creature that you want to attack, and then it'll show you all your options. It'll show you [...] which attacks you can use to attack it, and then it'll show you which cards you
// can use to modify the attack if you choose the attack."; by question box: "Tap shows my attack options"; "In the hand's place"; "Order given, then the modify cards"; "Only those that can hit it
// now"). On the uniform battle screen, while you plan your turn:
//   1. a TAP on an enemy on the floor picks it (its hex ringed gold).
//   2. CREATURE FIRST: the hand's place shows each creature of yours that can attack it, its picture over its name; a tap on one opens its attacks alone, full size (BACK: the others again). Only one
//      can: its attacks at once.
//   3. a tap on an attack gives that order at once (UNDO takes it back). The hand's MODIFY cards that creature can put on an attack now then stand there: a tap on one puts it on that attack.
//   4. NEXT: your other creatures that can attack the same enemy, as in 2 (DONE when none is left; by itself when there is no card to add).
//   5. a tap anywhere else, END TURN, or the turn going on, ends it: the hand is back.
// THE SECOND VERSION (the owner, 2026-12-29, four question boxes, each of a picture of nine cards pressed together): "Creature first"; "Show walk-up attacks" (superseding "Only those that can hit it
// now": an attack whose creature has to walk up first is shown too, MOVES IN FIRST over it; one it cannot pay for stays hidden); "Strong or weak mark" (each attack marked STRONG or RESISTED against that
// enemy by the weaknesses on its card, js/damage.js dmgMatch); "Continue with the next one".
// A WALK UP IS THE WHOLE TURN (the game's rule, docs/INSTINCT-BATTLES.md, "Attack if able, else a move"): one out of reach at its slot walks toward the enemy, the attack not made, its energy back. So it is
// said (WALKS CLOSER, NO HIT YET), and no MODIFY card is offered on it: it would be spent on a walk.
// ONLY WHAT REACHES THAT ENEMY (found 2026-12-29): a move that does nothing to it is no attack on it (SEEDFALL's and JELLY SHIELDS' help for your squad, FORT, the TUNNELs, MURK, a wall), nor one that hits
// another enemy and not this one (_tfReaches); before, the game's HITS NOW was taken for them.
// The enemy's own card, which a tap opened till then, is a long press on it now (and its tile at the top right, as ever): js/effectmarks.js. The old ways (a creature's tile or the creature itself
// tapped, a card dragged) are all still there. A TRIAL: ?targetfirst=off is the game without it. The rings, the words said, the marks' look and the long press's time are the agent's, PROVISIONAL.
const TARGET_FIRST = { long: 450, ring: "#ffd34a", dark: "rgba(40,24,0,0.5)", mine: "#6fe9ff", bar: 46, over: 58, side: [244, 338], glow: [2, 1.75, 1.5, 1.25, 1], least: 0.6, area: { decoy: 1, net: 1 }, areaId: { phase_field: 1 }, helps: { self: 1, fort: 1, tunnel: 1, network: 1 }, helpsId: { murk: 1, glacier_wall: 1, ion_orb: 1, fast_lane: 1 } };
const _tf = { foe: null, step: 0, who: null, f: null, kind: null, id: null, list: null, done: null };   // step 1: whose attacks (`who` null: the creatures themselves), 2: the MODIFY cards for `f`'s attack; done: those that have their order on this enemy
function targetFirstOn() { return typeof uniformOn === "function" && uniformOn() && typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && !(typeof location !== "undefined" && /[?&]targetfirst=off(&|$)/.test(location.search || "")); }
function _tfPlanning() { return typeof _cb !== "undefined" && typeof cardBattleActive === "function" && cardBattleActive() && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }
function targetFirstMay() { return targetFirstOn() && _tfPlanning(); }
function _tfName(u) { return typeof unitTypeLabel === "function" ? unitTypeLabel(u) : typeof _cbLogName === "function" ? _cbLogName(u) : "IT"; }
function _tfSay(text) { _cb.say = { text, until: _cbF() + 150 }; }
function _tfRedo() { if (_cf) { _cf.key = ""; _cf.up = null; } if (typeof _cbRefresh === "function") _cbRefresh(); }
// does this attack do anything to `foe`: "now" by the enemies its shape catches; "walk" by what kind of move it is
function _tfReaches(f, kind, id, foe, ok) {
    const def = typeof cardShapeDef === "function" ? cardShapeDef(f, kind, id) : null; if (!def) return true; if (def.heal || TARGET_FIRST.helps[def.kind] || TARGET_FIRST.helpsId[id]) return false;
    if (ok === "walk" || TARGET_FIRST.area[def.kind] || TARGET_FIRST.areaId[id] || typeof cardShapeFor !== "function" || !_cb.lay) return true;
    const a = cardShapeAim(def), q = _cbSq(foe), h = cardHex(q[0], q[1]); let S = null; try { S = cardShapeFor(f, kind, id, a === "any" ? null : a === "tile" ? { x: h[0], y: h[1], tile: true } : foe); } catch (e) { return true; } return !S || S.mask.indexOf(foe) >= 0;
}
// the kinds of hit an attack does, as its card says them ([]: no damage)
function _tfTypes(f, c) {
    if (c.kind === "move" && typeof techSecondIs === "function" && techSecondIs(c.id) && typeof ATTACK_GUESS !== "undefined" && ATTACK_GUESS.second[c.id] && !ATTACK_GUESS.second[c.id].length) return [];   // (a Technician's tool: TAPROOT, PHASE FIELD and their like take nothing off anyone)
    if (c.kind === "ult") return typeof dmgUltTypes === "function" ? dmgUltTypes(f.evolved) || [] : [];
    if (c.kind === "move" && typeof cardShapeFace === "function") { let F = null; try { F = cardShapeFace(f, "move", c.id); } catch (e) { F = null; } if (F && /\bno damage\b/i.test(String(F.fx))) return []; }
    return typeof dmgFormType === "function" ? [dmgFormType(f, c.kind === "basic" ? "main" : "alt")] : [];
}
// every attack of yours on `foe`: [{ f, c (its card, js/cardbattle.js cardBattleCards), who, ok: "now" (hits it from where it stands) | "walk" (too far: only walks closer this round), mark: 1 strong | -1 resisted | 0 }], the fastest creature's first, those that hit it now before those that walk up
function targetFirstAttacks(foe) {
    const out = []; if (!foe || !_tfPlanning() || !_cbFoeOk(foe)) return out; const you = typeof player !== "undefined" ? player : null, sp = typeof cardBattleSquadOrder === "function" ? cardBattleSquadOrder().map(s => s.u) : [], at = f => { const i = sp.indexOf(f); return i < 0 ? sp.length : i; };
    for (const f of _cbSquad().slice().sort((a, b) => at(a) - at(b))) { if (!f || f === you || !_cbAlive(f) || !_cbConduitOk(f)) continue;
        for (const c of cardBattleCards(f)) { if (c.hand || !c.ready || !(c.kind === "basic" || c.kind === "move" || c.kind === "ult")) continue; const id = c.kind === "basic" ? null : c.id;
            let P = null; try { P = cardBattlePreview(f, c.kind, id, foe); } catch (e) { P = null; } if (!P || !(P.ok === "now" || P.ok === "walk") || !_tfReaches(f, c.kind, id, foe, P.ok)) continue;
            out.push({ f, c, who: _tfName(f), ok: P.ok, mark: typeof dmgMatch === "function" ? dmgMatch(f, foe, _tfTypes(f, c), c.kind === "ult") : 0 }); } }
    const now = new Set(out.filter(x => x.ok === "now").map(x => x.f)); return out.filter(x => now.has(x.f)).concat(out.filter(x => !now.has(x.f)));
}
// those attacks by creature, one that has its order on this enemy already left out: [{ f, who, L }]
function _tfByWho(foe) { const G = []; for (const it of targetFirstAttacks(foe)) { if (_tf.done && _tf.done.has(it.f)) continue; let g = G.find(x => x.f === it.f); if (!g) G.push(g = { f: it.f, who: it.who, L: [] }); g.L.push(it); } return G; }
// the hand's MODIFY cards its creature can put on an attack now (js/cardfan.js _cfMayPlay), one of each
function targetFirstMods() {
    const out = [], f = _tf.f; if (_tf.step !== 2 || !f || !_cbAlive(f) || !_cb.tc || typeof CARD_CHANCE === "undefined") return out; const live = (_cb.foes || []).filter(_cbFoeOk), L = cardBattleCards(f);
    for (const id of new Set(_cb.tc.hand)) { const C = CARD_CHANCE[id]; if (C && C.attack && _cfMayPlay(f, "chance", id, live, L)) out.push({ id }); }
    return out;
}
// what the hand's place shows now, or null for the hand itself: creatures [{ f, who, cr }], one's attacks [{ f, c, who, ok, mark }], or MODIFY cards [{ id }]. Ends itself when its moment is over (the
// turn going on, the enemy gone, nothing left to show)
function targetFirstCards() {
    if (!_tf.foe) return null; if (!targetFirstMay() || !_cbFoeOk(_tf.foe)) { targetFirstClose(true); return null; }
    let L; if (_tf.step === 1) { const G = _tfByWho(_tf.foe); let g = _tf.who ? G.find(x => x.f === _tf.who) : null; if (!g) { _tf.who = null; if (G.length === 1) { g = G[0]; _tf.who = g.f; } } _tf.more = G.length - (g ? 1 : 0); L = g ? g.L : G.map(x => ({ f: x.f, who: x.who, cr: x.L })); }
    else { L = targetFirstMods(); _tf.more = _tfByWho(_tf.foe).length; }
    if (!L.length) { targetFirstClose(true); return null; } _tf.list = L; return L;
}
function targetFirstPicked() { return _tf.foe; }
function targetFirstStep() { return _tf.foe ? _tf.step : 0; }
function targetFirstWho() { return !_tf.foe ? null : _tf.step === 2 ? _tf.f : _tf.who; }   // whose attacks, or whose attack, is up
function _tfAsk(again) { const L = targetFirstCards(); if (L) _tfSay(_tfName(_tf.foe) + " \u00b7 " + (L[0].cr ? again ? "PICK THE NEXT CREATURE" : "PICK A CREATURE" : "PICK AN ATTACK")); return L; }
function targetFirstPick(foe) {
    if (!targetFirstMay() || !foe || !_cbFoeOk(foe)) return false; const L = targetFirstAttacks(foe);
    if (!L.length) { targetFirstClose(true); _tfSay(_tfName(foe) + " \u00b7 NOTHING OF YOURS CAN ATTACK IT NOW"); _tfRedo(); return false; }
    _tf.foe = foe; _tf.step = 1; _tf.who = null; _tf.f = null; _tf.kind = null; _tf.id = null; _tf.list = null; _tf.done = new Set(); if (typeof uniFoeClose === "function") uniFoeClose(); if (typeof circuitTutorialTapped === "function") circuitTutorialTapped();
    _tfAsk(); _tfRedo(); return true;
}
function targetFirstChoose(k) {
    const it = _tf.list && _tf.list[k], foe = _tf.foe; if (!it || !foe || !targetFirstMay()) return false;
    if (it.cr) { _tf.who = it.f; _tfAsk(); if (typeof sfx === "function") sfx("select"); _tfRedo(); return true; }
    if (_tf.step === 1) { const f = it.f, c = it.c; if (!cardBattlePlay(f, c.kind, c.kind === "basic" ? null : c.id, foe)) { _tfRedo(); return false; }
        _tf.done.add(f); _tf.step = 2; _tf.f = f; _tf.kind = c.kind; _tf.id = c.id || null; if (it.ok !== "walk" && targetFirstMods().length) { _tfSay(_tfName(f) + " \u00b7 ADD A CARD, OR " + (_tfByWho(foe).length ? "NEXT" : "DONE")); _tfRedo(); } else targetFirstNext(it.ok === "walk" ? f : null); return true; }
    const ok = typeof _cbTcPlace === "function" && _cbTcPlace(_tf.f, it.id, foe, _tf.kind); if (ok && !targetFirstMods().length) targetFirstNext(); else _tfRedo(); return !!ok;
}
// NEXT: the others that can attack the same enemy; none: it ends, the hand is back. `walked`: the one just told to walk up, said
function targetFirstNext(walked) {
    if (!_tf.foe) return false; _tf.step = 1; _tf.who = null; _tf.f = null; _tf.kind = null; _tf.id = null; const L = _tfAsk(true); if (walked) _tfSay(_tfName(walked) + " \u00b7 WALKS CLOSER, NO HIT YET"); _tfRedo(); return !!L;
}
function targetFirstBack() { if (!_tf.foe || _tf.step !== 1 || !_tf.who || !(_tf.more > 0)) return false; _tf.who = null; _tfAsk(!!(_tf.done && _tf.done.size)); _tfRedo(); return true; }   // BACK: the creatures again
function targetFirstClose(quiet) { const was = !!_tf.foe; _tf.foe = null; _tf.step = 0; _tf.who = null; _tf.f = null; _tf.kind = null; _tf.id = null; _tf.list = null; _tf.done = null; _tf.more = 0; if (was && !quiet) _tfRedo(); return was; }
// THE ATTACK EMBLEMS (the owner, 2026-12-29: "Now switch out those ugly buttons for some attack style iconography that's designed specifically for each type of attack"): one real 3D emblem for each of the
// game's six types of hit, lit in the creature's element: SLASHING three claw marks, PIERCING a spear through its ring, PROJECTILE a shot, CRUSHING a hammer landing, EARTHQUAKE stone out of the ground,
// ELEMENTAL the element itself (as for a move that does no damage). An Ultimate's stands on a gold burst. img/attack/<type>-<element>.webp, baked by design/battle/attack-emblems/bake.py. In place of
// the plate under each creature, of the boxes the marks stood in, and of BACK's, NEXT's and DONE's. Which type a hit is: _tfTypes, its card's own; the first when it is two. Their look is the agent's, PROVISIONAL
function attackEmblemSrc(n) { const v = typeof IMG_ATTACK !== "undefined" ? IMG_ATTACK[n] : null; return "img/attack/" + n + ".webp?v=" + (v || (typeof BUILD_VERSION !== "undefined" ? BUILD_VERSION : "")); }
function attackEmblem(f, c) {   // { n: its picture's name, type }
    const el = f && f.element && f.element !== "none" ? f.element : "none", T = _tfTypes(f, c), ty = T.find(t => t !== "elemental") || T[0] || "elemental"; return { type: ty, n: (el === "none" && ty === "elemental" ? "projectile" : ty) + "-" + el };
}
function _tfEm(it, walk) { const E = attackEmblem(it.f, it.c), u = it.c.kind === "ult"; return '<i class="tf-em' + (u ? " u" : "") + (walk ? " w" : "") + '" data-t="' + E.type + '" style="background-image:url(\'' + attackEmblemSrc(E.n) + "\')" + (u ? ",url(\'" + attackEmblemSrc("ult") + "\')" : "") + '">' + (it.mark ? '<u style="background-image:url(\'' + attackEmblemSrc(it.mark > 0 ? "up" : "down") + "\')\"></u>" : "") + "</i>"; }
let _tfWarmAt = null; const _tfWarmed = new Set();
function _tfWarm() {   // your squad's emblems fetched as the turn comes to you, so none is blank at the first tap
    if (typeof Image === "undefined" || _tfWarmAt === _cb.turn || !targetFirstMay()) return; _tfWarmAt = _cb.turn; try { const S = new Set(["ult", "up", "down", "go", "back", "done", "undo", "surrender", "endturn", "instinct", "noinstinct"]); for (const f of _cbSquad()) for (const c of cardBattleCards(f)) if (!c.hand && (c.kind === "basic" || c.kind === "move" || c.kind === "ult")) S.add(attackEmblem(f, c).n); for (const n of S) if (!_tfWarmed.has(n)) { _tfWarmed.add(n); const i = new Image(); i.src = attackEmblemSrc(n); } } catch (e) {}
}
// THE MARKS over a card or a creature: STRONG or RESISTED against the enemy picked. A creature's: STRONG when one of its attacks is, RESISTED when all are. TOO FAR: WALKS CLOSER (js/cardbattle.js CB_TOO_FAR; MOVES IN FIRST till build 2026-12-29l) is said once: under a creature,
// in the bar over its attacks when all of them do (_tfWalks), and over the card itself only beside one that does not
function _tfWalks(L) { return L.length > 0 && L.every(x => x.ok === "walk"); }
function _tfWords(m, wk) { return (m > 0 ? '<b class="st">STRONG</b>' : m < 0 ? '<b class="rs">RESISTED</b>' : "") + (wk ? '<b class="wk">' + CB_TOO_FAR + "</b>" : ""); }
// THE KIND OF HIT BY ITS NAME beside its emblem (the owner, 2026-12-29: "Name over the card": "Under the creatures it stays pictures only. Tap a creature, and each attack card shows its emblem with its name
// beside it, like PIERCING."): its type's own word (js/damage.js DMG_LABEL); a move that does no damage says so. STRONG, RESISTED and TOO FAR stand under it
function attackEmblemName(f, c) { return _tfTypes(f, c).length ? (typeof DMG_LABEL !== "undefined" && DMG_LABEL[attackEmblem(f, c).type]) || attackEmblem(f, c).type.toUpperCase() : "NO DAMAGE"; }
function _tfMarks(L, walk) {
    const st = L.some(x => x.mark > 0), rs = !st && L.every(x => x.mark < 0), wk = !!walk;
    const w = document.createElement("i"); w.className = "cf-tfwho" + (wk ? " walks" : ""); w.innerHTML = _tfEm(L[0], wk) + '<span><b class="ty">' + attackEmblemName(L[0].f, L[0].c) + "</b>" + _tfWords(st ? 1 : rs ? -1 : 0, wk).replace(": ", ":<br>") + "</span>"; return w;
}
// A CREATURE to pick, in the hand's place, a card wide: its picture (js/battleui.js _uniPic) standing on a glass plate with its name and how many attacks it has on that enemy
function _tfCreature(it) {
    const d = document.createElement("div"), el = it.f.element && it.f.element !== "none" && typeof energyColor === "function" ? energyColor(it.f.element) : "#8fb4ff"; d.className = "cf-card cf-tf tf-cr"; d.setAttribute("role", "button"); d.setAttribute("aria-label", it.who + ", " + it.cr.length + (it.cr.length === 1 ? " attack" : " attacks")); d.style.setProperty("--el", el);
    const wk = _tfWalks(it.cr), m = it.cr.some(x => x.mark > 0) ? 1 : it.cr.every(x => x.mark < 0) ? -1 : 0, n = it.cr.length;
    d.innerHTML = '<i class="tf-glow"></i><span class="tf-pic"></span><span class="tf-ems n' + Math.min(6, n) + '">' + it.cr.map(x => _tfEm(x, x.ok === "walk")).join("") + '</span><span class="tf-pl"><b>' + _cfEsc(it.who) + "</b><small>" + _tfWords(wk ? 0 : m, wk) + "</small></span>"; if (typeof _uniPic === "function") d.querySelector(".tf-pic").appendChild(_uniPic(it.f, "tf"));
    return d;
}
// THE BAR over the cards: whose attacks they are, BACK to the other creatures, and NEXT or DONE once an attack is given (js/cardfan.js _cfLayout places it)
function _tfBar(el, top, x0, x1) {
    if (typeof innerWidth === "number" && top < innerHeight * 0.7 - 78) x1 = Math.max(x0 + 260, Math.min(x1, innerWidth - 26 - TARGET_FIRST.side[typeof uniAllDone === "function" && uniAllDone() ? 1 : 0]));   // (level with UNDO, SURRENDER and END TURN, on a small iPad on its side: it stops short of them, game.html .cb-acts)
    const f = targetFirstWho(), old = el.querySelector(".tf-bar"); if (!f || !_tf.list || !_tf.list.length || _tf.list[0].cr) { if (old) old.remove(); return; }
    const back = _tf.step === 1 && _tf.more > 0, next = _tf.step === 2, walks = !next && _tfWalks(_tf.list), key = [_tf.step, _tfName(f), back, _tf.more > 0, walks].join("|"); let b = old;
    if (!b || b.dataset.k !== key) { if (b) b.remove(); b = document.createElement("div"); b.className = "tf-bar"; b.dataset.k = key; const ar = n => '<i style="background-image:url(\'' + attackEmblemSrc(n) + "\')\"></i>";
        b.innerHTML = (back ? '<button type="button" class="tf-b tf-back" aria-label="Back to your other creatures">' + ar("back") + "<b>BACK</b></button>" : "") + '<span class="tf-nm">' + _cfEsc(_tfName(f)) + (next ? "<small>ATTACK SET</small>" : walks ? '<small class="wk">' + CB_TOO_FAR + "</small>" : "") + "</span>" + (next ? '<button type="button" class="tf-b tf-next' + (_tf.more > 0 ? "" : " dn") + '" aria-label="' + (_tf.more > 0 ? "Next creature" : "Done") + '"><b>' + (_tf.more > 0 ? "NEXT" : "DONE") + "</b>" + ar(_tf.more > 0 ? "go" : "done") + "</button>" : "");
        const on = (q, fn) => { const e = b.querySelector(q); if (e) e.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (typeof sfx === "function") sfx("select"); fn(); }); }; on(".tf-back", targetFirstBack); on(".tf-next", () => { targetFirstNext(); }); el.appendChild(b); }
    b.style.left = Math.round(x0) + "px"; b.style.width = Math.round(x1 - x0) + "px"; b.style.top = Math.round(top) + "px";
}
// the picked enemy's hex, ringed (drawn with the auras, under the bodies: cardAuraDraw)
function targetFirstDraw(V) {
    _tfWarm(); if (!_tf.foe) _tfHintDraw(V);
    if (!_tf.foe || !V || typeof V.screenNow !== "function" || typeof ctx === "undefined" || !_tfPlanning() || !_cbFoeOk(_tf.foe)) return; const w = targetFirstWho(); if (w && _cbAlive(w)) _tfRing(V, w, TARGET_FIRST.mine); _tfRing(V, _tf.foe, TARGET_FIRST.ring);   // (and the creature whose attacks are up, in blue)
}
// THE FIRST BATTLE'S HINT (the owner, 2026-12-29: "First-battle hint": "The robot coaching your first battle says it in one line, and the enemy glows until you tap it. It shows once and never comes back.";
// js/circuittutorial.js circuitTutorialTapHint: the lesson that asks for it): each enemy something of yours can attack is ringed as a picked one is, till one is tapped
let _tfHintAt = null, _tfHintL = [];
function _tfHintDraw(V) {
    if (typeof circuitTutorialTapHint !== "function" || !circuitTutorialTapHint() || !V || typeof V.screenNow !== "function" || typeof ctx === "undefined" || !targetFirstMay()) return;
    const k = _cb.round + "|" + _cb.orders.length + "|" + _cb.foes.length; if (k !== _tfHintAt) { _tfHintAt = k; _tfHintL = _cb.foes.filter(a => _cbFoeOk(a) && targetFirstAttacks(a).length); } for (const a of _tfHintL) if (_cbFoeOk(a)) { _tfGlow(V, a, TARGET_FIRST.ring); _tfRing(V, a, TARGET_FIRST.ring); }
}
// the glow: gold light on the floor round it, past its body (the ring alone lies under the creature, most of it hidden), and a ring going out from it, once a second and a half
function _tfGlow(V, u, col) {
    const q = _cbSq(u), h = cardHex(q[0], q[1]), lift = cardBattleLift(h[0], h[1]), C = cardHexCorners(h[0], h[1], 0.04), P = s => C.map(c => V.screenNow(h[0] + (c[0] - h[0]) * s, h[1] + (c[1] - h[1]) * s, lift)), t = typeof _cbF === "function" ? _cbF() : 0, w = (t % 90) / 90;
    const path = L => { if (!L.every(c => Number.isFinite(c[0]) && Number.isFinite(c[1]))) return false; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]); ctx.closePath(); return true; };
    const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; ctx.fillStyle = col; ctx.globalAlpha = 0.17 + 0.05 * Math.sin(t * 0.07); for (const s of TARGET_FIRST.glow) if (path(P(s))) ctx.fill();
    if (path(P(1 + 1.3 * w))) { ctx.globalAlpha = 0.9 * (1 - w); ctx.strokeStyle = col; ctx.lineWidth = 5 * k; ctx.stroke(); } ctx.restore();
}
function _tfRing(V, u, col) {
    const q = _cbSq(u), h = cardHex(q[0], q[1]), lift = cardBattleLift(h[0], h[1]), P = cardHexCorners(h[0], h[1], 0.04).map(c => V.screenNow(c[0], c[1], lift)); if (!P.every(c => Number.isFinite(c[0]) && Number.isFinite(c[1]))) return;
    const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1, br = 0.75 + 0.25 * Math.sin((typeof _cbF === "function" ? _cbF() : 0) * 0.12);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath();
    ctx.globalAlpha = 0.16 * br; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = TARGET_FIRST.dark; ctx.lineWidth = 7 * k; ctx.stroke(); ctx.globalAlpha = br; ctx.strokeStyle = col; ctx.lineWidth = 4 * k; ctx.stroke(); ctx.restore();
}
// a press anywhere but on its cards ends it (the press still does what it does there: another enemy tapped is picked in its place, js/effectmarks.js)
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("pointerdown", ev => { if (!_tf.foe) return; const t = ev.target; if (t && t.closest && t.closest(".cf-tf, .tf-bar")) return; targetFirstClose(); }, { capture: true, passive: true });
