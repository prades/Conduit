// THE UNIFORM BATTLE SCREEN (docs/UI-STYLE.md "The uniform battle screen"; the owner, 2026-12-25: "I like to have all of these different elements of the display to be in fitted little blocks [...]
// It needs to be the same size", then drafts A to C by interview and "Start building it"). Built in steps behind ?uniform until every step is approved; without it nothing here runs.
// STEP 1: your tile and your followers' blocks, in the squad's shelf (js/cardfan.js _cfPlate hands each plate here).
// STEP 2 (the owner of step 1, 2026-12-26: "Step one looks so good dude"): THE ENEMY'S SIDE, top right, the same blocks ("Mirror my side"): the robot's tile (its energy along its top edge, its
//   forms still standing as bars beside its name, HAND and DECK, its Instinct's meter) and a block for each of its creatures, in place of its one large card (js/cardfan.js _cfRobPlate); and
//   OVER AN ENEMY IN THE FIGHT "A small health bar only" (uniHeadBar, in place of the pins and their labels, js/cardbattle.js).
//   A FOLLOWER'S BLOCK, 44 px tall, every one the same: its picture in a soft hexagon breaking out of the top left corner; its name; its die's face by name with a shorthand of symbols;
//   a health bar; AN ENERGY METER on the bottom edge (five bars from none to its Ultimate's price; LOW ENERGY under its second attack's price, MEDIUM from there, HIGH at its Ultimate's,
//   written faintly in the bar, no number: the owner's); what waits on it as a tab on the top edge. Its energy's gems, its class and its level are the pop-out's (step 5).
//   YOUR TILE (the owner's pick of four drafts, "C", then rounded and cleared): the bank a clear strip along its whole top edge (js/cardfan.js #cbBank, docked there), your picture a large
//   soft hexagon, YOU with your health as bars beside it, two fitted chips HAND and DECK, and INSTINCT a meter along the whole bottom edge, a cell a level, each a hotter colour.
//   THE LEAN goes the other way (the owner's marked picture: "The other way"): the battle screen's glass leans +9 degrees, each lower block a step to the right (game.html body.uni).
// STEP 3 (the owner, 2026-12-26: "go on to step 3"): BATTLE LOG ONE BLOCK (js/cardbattle.js _cbPeekDom: its name and its latest line; "One BATTLE LOG block"): a tap pops its last six lines out under
//   it, FULL LOG at their foot (the whole log, as the old button opened; that button is gone); the turn's bar a block of the same module (game.html). THE CAMERA'S BUTTONS ARE GONE from the
//   screen (the owner, 2026-12-26: "get rid of that those arrows on the screen"): a swipe turns and a pinch zooms as before, and on a computer the arrow keys do (js/view3d.js).
//   A POP-OUT (uniPop): one open at a time, on a pin from its block; a tap on its block again, or anywhere else, puts it away. A CREATURE'S CARD (step 5) stands in its roster's place instead, yours
//   at the left and an enemy's at the right, and both can be out.
const UNIFORM = { lean: 9, hot: ["#6fd3ff", "#5fe3c0", "#ffd84a", "#ffa53d", "#ff6a3d", "#ff3d5a"], meter: ["#7fa6d9", "#ffd84a", "#ff8a3d"], words: ["LOW", "MEDIUM", "HIGH"] };   // (hot, meter: the agent's colours, provisional)
let _uniOn = null;
function uniformOn() { if (_uniOn === null) _uniOn = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.uniform === true && typeof glassOn === "function" && glassOn();   /* (js/config.js enginePlan: the plain address over the web since build 2026-11-17wc, the owner: "Make the new battle screen the default for everyone"; ?uniform anywhere; ?uniform=off the screen before) */ return _uniOn; }
// BIGGER TILES (the owner, 2027-01-01, of four pictures of the tiles' small words, ticked: "Bigger tiles, everything grows"): your roster with the bank on it and the enemy's column are drawn UNI_ZOOM.most times their size,
// from their own corners (game.html --uz); the blocks' own measures, 228 by 44 and the rest, are as they were. Less where there is no room: an upright iPad's width between the turn's bar and the robot's tile, and the
// height over SURRENDER and END TURN with many enemies out. Both sides always the same. What is measured inside a tile is its own; what is measured on the screen is this much more. The size: the picture's
const UNI_ZOOM = { most: 1.22, bar: 166, up: 510, wide: 252, head: 104, each: 52, top: 18 };   // (bar: half the turn's bar and the gaps, px; up: an upright iPad's log and turn's bar, side by side there, and the gaps; wide: a tile and its picture past its edge; head: the robot's tile with its bank and gap; each: a creature's tile and gap; top: over the column and under it)
let _uniZ = 1, _uniZKey = "";
function uniZoom() { return _uniZ; }
function _uniZoomSync() {
    const W = typeof innerWidth === "number" ? innerWidth : 1024, H = typeof innerHeight === "number" ? innerHeight : 768, n = Math.max(3, typeof _cb !== "undefined" && _cb && _cb.foes ? _cb.foes.length : 0), key = W + "|" + H + "|" + n; if (key === _uniZKey) return; _uniZKey = key; const Z = UNI_ZOOM;
    const up = W < H; document.body.classList.toggle("uni-tall", up); const z = Math.round(100 * Math.max(1, Math.min(Z.most, (up ? (W - Z.up) / Z.wide : (W / 2 - Z.bar) / Z.wide), (H / 2 - Z.top) / (Z.head + Z.each * n)))) / 100; if (z === _uniZ && document.body.style.getPropertyValue("--uz")) return; _uniZ = z; document.body.style.setProperty("--uz", String(z));
    document.body._uniPortKey = ""; if (typeof _cfBankDock === "function") _cfBankDock();   // (what stands on the tiles is placed again)
}
// a flat-topped hexagon w by h with its six corners rounded r, as a polygon() in px (the owner: "Hexagons with soft corners")
function uniSoftHex(w, h, r) {
    const V = [[0.25 * w, 0], [0.75 * w, 0], [w, 0.5 * h], [0.75 * w, h], [0.25 * w, h], [0, 0.5 * h]], out = [];
    V.forEach((v, i) => { const a = V[(i + 5) % 6], b = V[(i + 1) % 6], ua = Math.hypot(a[0] - v[0], a[1] - v[1]), ub = Math.hypot(b[0] - v[0], b[1] - v[1]), p = [v[0] + (a[0] - v[0]) * r / ua, v[1] + (a[1] - v[1]) * r / ua], q = [v[0] + (b[0] - v[0]) * r / ub, v[1] + (b[1] - v[1]) * r / ub];
        for (let k = 0; k <= 5; k++) { const t = k / 5, m = 1 - t; out.push((m * m * p[0] + 2 * m * t * v[0] + t * t * q[0]).toFixed(1) + "px " + (m * m * p[1] + 2 * m * t * v[1] + t * t * q[1]).toFixed(1) + "px"); } });
    return "polygon(" + out.join(",") + ")";
}
// WHAT ITS DIE AND THE CARDS ON IT DO (the owner: "a simplified little symbol language that could shorthand the effects on the main screen"; then, 2026-12-26: "Use the 16 symbols on the new battle
// screen too"): THE EFFECT MARKS, js/effectmarks.js, in place of this screen's own shorthand (eleven small symbols, each with a number): the die's beside its face's name, the cards' on the tab
// A FOLLOWER'S ENERGY, as the meter reads it: { n (it holds), sec, ult (its prices, its equip cards' cuts counted: js/cardfan.js _cfCubs), bars (of five), lv (0 LOW, 1 MEDIUM, 2 HIGH) }
function uniEnergy(f, foe) {
    const n = !f ? 0 : Math.max(0, (foe ? (typeof circuitEnergyOf === "function" ? circuitEnergyOf(f).length : 0) : typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).length : 0) - (typeof energyPayHeld === "function" ? energyPayHeld(f) : 0)), K = typeof _cfCubs === "function" ? _cfCubs(f, n) : { sec: 0, ult: 0 }, ult = Math.max(1, K.ult || 0), v = f && n && typeof habitPearl === "function" && habitPearl(f) ? n + HABIT.pearl - 1 : n;   // (v: what it pays for, a MOLLUSK's pearl for 2)
    return { n, sec: K.sec, ult: K.ult, bars: Math.max(0, Math.min(5, Math.round(5 * v / ult))), lv: K.ult >= 1 && v >= K.ult ? 2 : (K.sec >= 1 ? v >= K.sec : v >= 1) ? 1 : 0 };
}
function uniMeterHTML(f, foe) { const E = uniEnergy(f, foe); let h = '<i class="un-em" data-lv="' + E.lv + '" style="--m:' + UNIFORM.meter[E.lv] + '">'; for (let i = 0; i < 5; i++) h += i < E.bars ? '<b class="on"></b>' : "<b></b>"; return h + "<span>" + UNIFORM.words[E.lv] + " ENERGY</span></i>"; }
// a unit's picture for its block: whole, in the middle and as large as the others (js/diceroll.js _drPicture), drawn once and moved into each new plate (its own by its uid: yours and a robot's of the same form shared one, and the first tile went blank, 2026-12-28)
const _uniPics = new Map();
function _uniPic(f, tile) { const key = (f.uid || f.id || f.name || "") + "|" + (f.evolved || "") + "|" + (f.element || "") + "|" + (tile || 0); let cv = _uniPics.get(key); if (!cv) { cv = typeof _drPicture === "function" ? _drPicture(f) : document.createElement("canvas"); cv.className = ""; _uniPics.set(key, cv); if (_uniPics.size > 24) _uniPics.delete(_uniPics.keys().next().value); } return cv; }
// THE SPEED ORDER (the owner, 2026-12-27: "a speed tier list. [...] they'll also be placed in the right order, descending order, who goes first, and maybe like a speed marks, like little notches on the
// right side of the card or the tile"): your followers' tiles stand in the order they act in, the fastest at the top, with NOTCHES on the right edge, one SLOW in orange, two NORMAL in yellow, three FAST in
// green (the owner: "make those little tabs or meters red, yellow, and green", "Or green yellow and orange"), SPEED written beside them in their colour ("you should have it say speed on there as well");
// one a speed card gives has a white heart. No number: each tile had its place, 1, 2, 3, at its left until the owner, the same day: "remove the 123 on the left side of the roster". All of it is the
// battle's own order (js/cardbattle.js cardBattleSquadOrder); a card that changes the order moves the tiles. The look is the agent's, PROVISIONAL.
let _uniSpd = null;   // the order the shelf was last made in: { L, sig }
function uniSpeedSig() { if (!uniformOn() || typeof cardBattleSquadOrder !== "function") return ""; return cardBattleSquadOrder().map(s => (_cb.squad || []).indexOf(s.u) + ":" + s.tier + "." + s.up).join(); }   // (js/cardfan.js cardFanSync: the shelf made anew when it changes)
function uniSpeedSort(chips, unit) {   // the shelf's chips in that order: yourself first as ever, then the squad by speed, one that is down last; a follower's two tiles stay together
    _uniSpd = null; if (!uniformOn() || typeof cardBattleSquadOrder !== "function") return chips; const L = cardBattleSquadOrder(); if (!L.length) return chips; _uniSpd = L;
    const at = ch => { if (ch.hasAttribute("data-you")) return -1; const f = unit(ch), i = L.findIndex(s => s.u === f); return i < 0 ? L.length : i; };
    return chips.map((ch, i) => [ch, at(ch), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]);
}
const UNI_TIER = ["SLOW", "NORMAL", "FAST"];
// AN ENEMY CREATURE'S TOO (the owner, 2026-12-27: "Add the speed notches to the enemy tiles too"): how fast it is, SLOW, NORMAL or FAST, as yours. Its tile keeps its place: where it comes in the round is not
// told while you plan (docs/INSTINCT-BATTLES.md §9.29)
function uniFoeSpeed(a) { return uniformOn() && typeof _cbSpeedOn === "function" && _cbSpeedOn() && typeof _cbSpeedKey === "function" ? _cbSpeedKey({ u: a, side: "foe" }) : null; }
function uniSpeedHTML(f, foe) {
    const s = foe ? uniFoeSpeed(f) : _uniSpd ? _uniSpd.find(q => q.u === f) : null; if (!s) return ""; const t = Math.max(0, Math.min(2, s.tier)), own = Math.max(0, Math.min(2, s.tier - s.up));
    let h = '<i class="un-spd" data-t="' + t + '" role="img" aria-label="Speed: ' + UNI_TIER[t] + '" title="' + UNI_TIER[t] + '"><em>SPEED</em>'; for (let i = 2; i >= 0; i--) h += "<b" + (i <= t ? ' class="on' + (i > own ? " up" : "") + '"' : "") + "></b>"; return h + "</i>";
}
// the tiles move to their new places when the order changes (the shelf is made anew each time, so each is eased from where its follower's tile stood)
function uniSpeedWas(sq) { if (!uniformOn() || !sq || !sq.querySelectorAll) return null; const M = new Map(), L = [...sq.querySelectorAll(".cf-chip.un[data-i]")]; L.forEach((c, i) => M.set(c.getAttribute("data-i") + "|" + (c.getAttribute("data-n") || ""), [i, c.offsetLeft, c.offsetTop])); return M; }
function uniSpeedGlide(was, sq) {
    if (!was || !was.size || !sq || _uniFlyCalm()) return; const L = [...sq.querySelectorAll(".cf-chip.un[data-i]")], key = c => c.getAttribute("data-i") + "|" + (c.getAttribute("data-n") || ""), old = L.map(c => was.get(key(c))).filter(Boolean).map(w => w[0]); if (!old.some((w, i) => i && w < old[i - 1])) return;   // (none has passed another)
    for (const c of L) { const w = was.get(key(c)); if (!w || typeof c.animate !== "function") continue; const x = w[1] - c.offsetLeft, y = w[2] - c.offsetTop; if (y) try { c.animate([{ translate: x + "px " + y + "px" }, { translate: "0px 0px" }], { duration: 320, easing: "cubic-bezier(.2,.8,.3,1)" }); } catch (e) { /* (an old browser: they are simply there) */ } }
}
// A PLATE OF THE SQUAD'S SHELF, made the uniform way (called by js/cardfan.js _cfPlate in its place): c the plate in the fan, ch the pop-up's chip it stands for, f its unit
function uniPlate(c, ch, f) {
    const you = ch.hasAttribute("data-you"), name = c.textContent, col = _cfChipCol(ch, f); c.textContent = ""; c.classList.add("un"); if (you) c.classList.add("un-you");
    let h = '<i class="un-g"></i>';
    if (you) {
        let hp, mx; if (typeof cubeOptionsOn === "function" && cubeOptionsOn()) { mx = CUBE_POWER; hp = cubePower(); } else { mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3; hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)); }
        h += '<i class="un-hex"><i></i><b class="un-pic"></b></i><b class="un-nm">' + _cfEsc(name) + '</b><i class="un-segs" title="' + hp + " / " + mx + '">'; for (let i = 0; i < mx; i++) h += i < hp ? '<b class="on"></b>' : "<b></b>";
        h += '</i><i class="un-opt" aria-hidden="true"><b>\u22ef</b></i><i class="un-chipx" data-u="hand"><span><small>HAND</small><b></b></span></i><i class="un-chipx" data-u="deck"><span><small>DECK</small><b></b></span></i><i class="un-chipx" data-u="disc" role="button" aria-label="Your discard pile"><span><small>DISC</small><b></b></span></i><i class="un-inst"></i>';
        c.innerHTML = h; const pic = c.querySelector(".un-pic"); if (pic) pic.appendChild(_cfThumb(f || {}, true, col, 0)); c._unKey = ""; return;
    }
    if (!f) { c.innerHTML = h + '<b class="un-nm">' + _cfEsc(name) + "</b>"; return; }
    let tags = typeof cardBattleCharged === "function" ? cardBattleCharged(f) : [];   // (WHAT WAITS ON IT, as js/cardfan.js _cfPlate: its tile's order first, then the first two)
    if (ch.hasAttribute("data-ord")) tags = [{ tag: ch.getAttribute("data-ord"), line: null, ord: true }].concat(tags);
    uniBlock(c, f, name, false, tags, ch.getAttribute("data-n") === "2" ? 2 : 0);
}
// A STATUS ON ITS TILE (the owner, 2027-01-01: "you need to have textures on the [roster] tiles [...] if there's a status on it and they need to work together if you're like poisoned and frozen, they need to not match, but they need to
// fix on top of each other"; docs/UI-STYLE.md): each status a material of its own in a place of its own, img/status/ (baked by design/battle/status-tiles/bake.py), laid over the tile's glass and under its words in this order, so
// any of them stack. Poisoned and slowed, the cold one, the slime's drips are frozen. burning, stunned and glitched have a second picture they move between. A new one grows in once (its time is kept, so a tile made again goes on)
const UNI_TX = { order: ["soaked", "asleep", "blinded", "burning", "poisoned", "slowed", "glitched", "shredded", "bleeding", "stunned"], two: { burning: 1, stunned: 1, glitched: 1 }, grow: 620 };
const _uniTx = new WeakMap(); let _uniTxWarm = false;
function uniTxSrc(n) { const v = typeof IMG_STATUS !== "undefined" ? IMG_STATUS[n] : null; return "img/status/" + n + ".webp?v=" + (v || (typeof BUILD_VERSION !== "undefined" ? BUILD_VERSION : "")); }
function uniTxOf(u) { const m = u && typeof statusLookMask === "function" ? statusLookMask(u) : 0; return m ? UNI_TX.order.filter(s => m & (1 << STATUS_LOOKS.indexOf(s))) : []; }   // the statuses it has, bottom to top
function uniTxSig(u) { return typeof uniformOn === "function" && uniformOn() ? uniTxOf(u).join("+") : ""; }
function uniTxHTML(u) {
    const L = uniTxOf(u), now = typeof performance !== "undefined" ? performance.now() : 0; let T = _uniTx.get(u); if (!T) _uniTx.set(u, T = {}); for (const s in T) if (L.indexOf(s) < 0) delete T[s]; if (!L.length) return "";
    const calm = _uniFlyCalm(), cold = L.indexOf("slowed") >= 0, pic = (s, n, c) => '<b data-s="' + s + '"' + (c ? ' class="' + c + '"' : "") + ' style="background-image:url(' + uniTxSrc(n) + ')' + (c ? ";animation-delay:" + (c === "new" ? Math.round(T[s] - now) : -Math.round(now)) + "ms" : "") + '"></b>';
    return '<i class="un-tx" aria-hidden="true">' + L.map(s => { if (T[s] === undefined) T[s] = now; const fresh = !calm && now - T[s] < UNI_TX.grow, two = UNI_TX.two[s] && !calm && !fresh;
        return pic(s, s === "poisoned" && cold ? "poisoned-iced" : s, fresh ? "new" : two ? "a" : "") + (two ? pic(s, s + "-2", "b") : ""); }).join("") + "</i>";
}
function uniTxWarm() { if (_uniTxWarm || typeof Image === "undefined" || typeof IMG_STATUS === "undefined") return; _uniTxWarm = true; for (const n in IMG_STATUS) { const im = new Image(); im.src = uniTxSrc(n); } }   // (about 230 KB, asked for at the first battle's first tile)
// A BLOCK'S BODY, the same for one of yours and for an enemy creature: its glass, its stripe, its picture, its name, its die, its health, its energy's meter, what waits on it
function uniBlock(c, f, name, foe, tags, tile) {
    const hp = typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.max(0, Math.round(f.health || 0)), mx = Math.max(1, Math.round(f.maxHealth || 1)), k = Math.max(0, Math.min(1, hp / mx)), tone = foe ? " foe" : k > CF_PLATE.mid ? "" : k > CF_PLATE.low ? " mid" : " low";
    uniTxWarm(); let h = '<i class="un-g"></i>' + uniTxHTML(f) + '<i class="un-stripe"></i><i class="un-hex"><i></i><b class="un-pic"></b></i><b class="un-nm' + (String(name).length > 14 ? " long" : "") + '">' + _cfEsc(name) + '</b><span class="un-die"></span><i class="un-hp' + tone + '" title="' + hp + " / " + mx + '"><u style="width:' + Math.round(k * 100) + '%">' + (foe ? '<s></s>' : "") + "</u></i>" + (f.mudpup ? "" : uniMeterHTML(f, foe));   // (the big MUD PUP has no energy)
    // its tile's order on the tab at its top's right, as before; WHAT WAITS ON IT by its marks (js/effectmarks.js) on a tab of their own over its name, clear of the energy meter that hangs from the block
    // above (of an enemy, what is seen alone). Where each comes from is on its card, a tap on its block away
    const wait = typeof fxUniMarks === "function" && tile !== 2 ? fxUniMarks(f, false).slice(0, 5) : [], ord = tags && tags.length && tags[0].ord ? tags[0] : null;
    if (ord) h += '<i class="un-tab ord">' + _cfEsc(ord.tag) + "</i>";
    h += uniSpeedHTML(f, foe);
    if (wait.length) h += '<i class="un-fx" aria-label="' + _cfEsc("On it: " + wait.map(m => m.w).join(", ")) + '">' + fxUniHTML(wait, f, 92, 13, 5) + "</i>";
    c.innerHTML = h; c._coOf = f;
    const pic = c.querySelector(".un-pic"); if (pic) pic.appendChild(_uniPic(f, tile || 0));
    if (foe) { c.classList.add("un-tap"); c.addEventListener("click", ev => { if (ev.target && ev.target.closest && ev.target.closest(".dice-chip")) return; ev.preventDefault(); ev.stopPropagation(); uniUnitPop(f, true); }); }   // (an enemy creature's card: a tap anywhere on its block)
    else c.addEventListener("click", ev => { if (ev.target && ev.target.closest && ev.target.closest(".dice-chip, .cf-reset")) return; const was = _uniPicked; setTimeout(() => { if (was === f) uniPortfolioTap(f); }, 0); });   // (one of yours: its tile's tap picks it, the game's, and its card opens with the pick, _uniPortfolio; picked already, the tap opens or shuts its card)
    const d = c.querySelector(".un-die"); if (d) {   // its die: the button the plate had (a tap inspects it, js/dicecore.js), its live face by name, its marks
        const chip = typeof diceChipButton === "function" ? diceChipButton(f, "cf-dice") : null; if (chip) { chip.classList.add("un-dice"); d.appendChild(chip); }
        const live = typeof diceLiveFaces === "function" ? diceLiveFaces(f)[0] : null;
        if (live) { const fam = typeof diceCoreOf === "function" ? diceCoreOf(f).family : "", lab = String(typeof diceFaceLabel === "function" ? diceFaceLabel(live.face) : live.face).replace(" \u00b7 CLASS PAYOFF", "");
            d.insertAdjacentHTML("beforeend", '<span class="un-fn" style="--c:' + (typeof diceFaceColor === "function" ? diceFaceColor(live.face, fam) : "#ffd97a") + '">' + _cfEsc(lab) + '</span><span class="un-sh">' + (typeof fxUniMarks === "function" ? fxUniHTML(fxUniMarks(f, true), f, (foe ? 148 : 144) - lab.length * 6.6, 13, 5.7) : "") + "</span>"); }
    }
}
// INSTINCT'S METER, yours or the robot's: a cell a level (INSTINCT.top), the next part-filled by its ticks, each cell a hotter colour; the word spelled across it
function uniInst(M, level, ticks, on) {
    const top = INSTINCT.top, lv = on ? Math.max(1, Math.min(top, level)) : 0, part = on && lv < top ? Math.max(0, Math.min(1, Math.floor(ticks) / INSTINCT.perLevel)) : 0, hot = i => "linear-gradient(90deg," + UNIFORM.hot[Math.max(0, i - 1)] + "," + UNIFORM.hot[Math.min(UNIFORM.hot.length - 1, i)] + ")";
    let h = ""; for (let i = 0; i < top; i++) h += "<b>" + (i < lv ? '<u style="right:0;background:' + hot(i) + '"></u>' : i === lv && part > 0 ? '<u class="part" style="width:' + Math.round(part * 100) + "%;background:" + hot(i) + '"></u>' : "") + "</b>";
    M.innerHTML = h + "<span>INSTINCT</span>"; M.setAttribute("data-lv", String(lv)); M.title = on ? "Instinct " + lv + (lv < top ? ", " + Math.floor(ticks) + " of " + INSTINCT.perLevel + " to the next" : ", the top") : "";
}
// THE ENEMY'S SIDE (step 2): made again only when what it shows changes (the robot's counts, each creature's health, energy, die and what waits on it)
let _uniFoes = null;   // { el, key }
function _uniFoeList() { return typeof _cb !== "undefined" && _cb && _cb.foes && typeof _cbFoeOk === "function" ? _cb.foes.filter(a => _cbFoeOk(a) && !a.showcase && !a.showcaseDummy) : []; }
// A ROBOT'S NAME on its tile, small enough to be read whole (SIR SALVAGE's, the arena's CARRIERs': 18 px cut them to "SIR SA..."): its size from its letters and the room its forms' bars leave it (game.html .un-rob .un-nm)
function uniRobName(name, n) { const px = Math.floor((142 - Math.max(1, n) * 20) / (String(name || "").length * 0.62)); return px < 18 ? ' style="font-size:' + Math.max(10, px) + 'px"' : ""; }
// WHAT A ROBOT'S OWN TRICK IS DOING, under its creatures' tiles (js/tournament.js tourneyTile): a word of it (BLAZE: REDLINE +36%, OUT OF GAS), or its sponsors' three logos, the one it plays now lit, the next one marked (PROMO; the owner, 2027-01-02: "its
// next logo shown"). Where it is and how it looks the agent's, PROVISIONAL
function uniRobOwn(o) {
    if (!o) return ""; if (!o.logos) return '<i class="un-own" style="--o:' + o.col + '"><b class="un-own-t">' + _cfEsc(o.text) + "</b></i>";
    const look = m => typeof TEAMWORK_SEEN !== "undefined" && TEAMWORK_SEEN.look[m] || { bg: "#ffffff", ink: "#14161a", edge: CARD_MAKERS[m].col };   // (each company's own colours, as on its TEAMWORK tab)
    return '<i class="un-own un-spon" aria-label="Its sponsors">' + o.logos.map((m, i) => { const K = look(m), at = i === o.now ? "now" : i === o.next ? "next" : ""; return '<b class="' + at + '" style="--o:' + K.edge + ";--b:" + K.bg + '"><i>' + cardMakerLogo(m, m === "grudge" ? K.ink : K.edge) + "</i><small>" + (at === "now" ? "NOW" : at ? (o.left > 1 ? "IN " + o.left + " ROUNDS" : "NEXT ROUND") : "") + "</small></b>"; }).join("") + "</i>";
}
function uniFoes() {
    const I = typeof _cfRobInfo === "function" ? _cfRobInfo() : null, fan = _cf.el;
    const wild = !I && fan && _uniFoeList().some(a => a.mudpup);   // (THE BIG MUD PUP, js/mudpup.js: no robot over it, its own block alone in the column)
    if (!I && !wild) { if (_uniFoes && _uniFoes.el && _uniFoes.el.isConnected) _uniFoes.el.remove(); _uniFoes = null; return; }
    const L = _uniFoeList(), en = a => typeof circuitEnergyOf === "function" ? circuitEnergyOf(a) : [], live = a => { const f = typeof diceLiveFaces === "function" ? diceLiveFaces(a)[0] : null; return f ? f.face : ""; }, wait = a => { try { return typeof cardBattleCharged === "function" ? cardBattleCharged(a) : []; } catch (e) { return []; } };
    const RS = I && typeof cardBattleStoreOn === "function" && cardBattleStoreOn() ? { en: _cbStoreOf(_cb.rob), cap: _cbStoreCap(_cb.rob) } : null;   // (THE ENERGY BANK AS STORAGE: the robot's strip is its bank, as yours)
    const own = I && typeof tourneyTile === "function" ? tourneyTile(I) : null;   // (BLAZE's REDLINE, PROMO's sponsors: js/tournament.js)
    const key = (own ? JSON.stringify(own) : "") + (I ? _cfRobKey() + "|" + _cb.rob.en.hand.join("") : "wild") + "|" + (RS ? RS.en.join("") + "/" + RS.cap : "") + "|" + L.map(a => [_cbLogName(a), Math.round(a.health || 0), Math.round(a.maxHealth || 0), en(a).length, live(a), wait(a).map(t => t.tag).join("+"), typeof fxSig === "function" ? fxSig(a) : "", uniTxSig(a), (s => s ? s.tier + "." + s.up : "")(uniFoeSpeed(a))].join(":")).join("|") + "|" + (typeof innerWidth === "number" ? innerWidth : 0);
    if (_uniFoes && _uniFoes.el.isConnected && _uniFoes.key === key) return;
    if (_uniFoes && _uniFoes.el && _uniFoes.el.isConnected) _uniFoes.el.remove();
    const col = document.createElement("div"); col.className = "un-col"; _uniFoes = { el: col, key };
    // the robot's tile: as yours
    let r = null; if (I) { r = document.createElement("div"); r.className = "un un-rob" + (I.one ? " un-piles" : ""); r.style.setProperty("--k", I.col); const total = Math.max(I.forms, (_cb.foes || []).filter(a => !a.showcaseDummy).length), cap = RS ? Math.min(6, RS.cap) : Math.min(5, Math.max(I.cap || 0, _cb.rob.en.hand.length));
    let h = '<i class="un-g"></i><i class="un-rbank">'; for (let i = 0; i < cap; i++) { const e = (RS ? RS.en : _cb.rob.en.hand)[i]; h += e ? '<i class="on" style="--e:' + _cfBankCol(e) + '">' + _cfBankIcon(e, 13) + "</i>" : "<i></i>"; }
    h += '<b class="un-cap"><b>' + (RS ? RS.en.length + "/" + RS.cap : I.left === null || I.left === undefined ? "\u221e" : I.left) + "</b><small>" + (RS ? "BANK" : "LEFT") + '</small></b></i><i class="un-hex"><i></i><b class="un-pic"></b></i><b class="un-nm"' + uniRobName(I.name, total) + '>' + _cfEsc(I.name) + '</b><i class="un-segs foe" title="' + I.forms + ' forms standing">';
    for (let i = 0; i < total; i++) h += i < I.forms ? '<b class="on"></b>' : "<b></b>";
    h += '</i><i class="un-chipx" data-u="hand"><span><small>HAND</small><b>' + I.hand + '</b></span>' + (I.ice ? '<em class="un-burn ice" title="A card on ice">' + (typeof iconSVG === "function" ? iconSVG("ice", "#04324a", 11) : "1") + "</em>" : "") + '</i><i class="un-chipx" data-u="deck"><span><small>DECK</small><b>' + I.deck + '</b></span></i><i class="un-chipx" data-u="disc" aria-label="Its discard pile"><span><small>DISC</small><b>' + I.used + '</b></span></i><i class="un-inst"></i>' + (I.dull ? '<i class="un-tab">DISCARDS ' + _cfEsc(I.dull) + "</i>" : "");
    r.innerHTML = h; r.style.setProperty("--sg", String(Math.max(1, total))); uniInst(r.querySelector(".un-inst"), I.level, I.ticks, true);
    { const src = typeof _dlgRobotPic === "function" ? _dlgRobotPic(I.col, I.id) : null, pic = r.querySelector(".un-pic"); if (src && pic) { if (src.getContext) { const cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height; try { cv.getContext("2d").drawImage(src, 0, 0); } catch (e) {} pic.appendChild(cv); } else { const im = document.createElement("img"); im.alt = ""; im.src = src.src || String(src); pic.appendChild(im); } } }
    col.appendChild(r); }
    for (const a of L) { const b = document.createElement("div"); b.className = "un un-foe"; b.style.setProperty("--k", a.element && a.element !== "none" && typeof energyColor === "function" ? energyColor(a.element) : "#ff8d7f"); uniBlock(b, a, _cbLogName(a), true, null, 0); b._uniOf = a; col.appendChild(b); }
    if (own) { const o = document.createElement("div"); o.innerHTML = uniRobOwn(own); col.appendChild(o.firstChild); }   // (under its creatures: clear of the turn's bar and of what it says)
    fan.appendChild(col);
    if (r) r.addEventListener("click", ev => { if (!_uniFoePop) return; ev.preventDefault(); ev.stopPropagation(); uniFoeClose(); });   // (its creatures back from behind the card open in their place: your tile's tap, mirrored)
    _uniFoeLean();
}
// OVER AN ENEMY IN THE FIGHT: a small health bar only (the owner), leaning as the blocks do; the piece just lost pale for a moment (js/cardbattle.js _cbShown, asked once a frame)
// WHAT YOUR ATTACKS WOULD TAKE OFF IT (the owner, 2026-12-29: "Show it on their health": "The part of the enemy's health bar the attack would take off blinks"; js/attackguess.js reckons it): that part of its
// red bar blinks pale, over it and on its tile at the top right, in step; all of what is left when they would finish it. Its colour and pace are the agent's, PROVISIONAL
function _uniGuess() {   // each enemy tile's, set in place as it changes (the tiles are not made again for it)
    const C = _uniFoes && _uniFoes.el; if (!C || !C.children || typeof attackGuessOn !== "function") return;
    for (const b of C.children) { const a = b._uniOf; if (!a) continue; const g = attackGuessOn(a), hp = Math.max(0, a.health || 0), k = g > 0 && hp > 0 ? Math.max(4, Math.round(Math.min(1, g / hp) * 100)) : 0; if (b._uniG === k) continue; b._uniG = k;
        const s = b.querySelector(".un-hp s"), t = typeof performance !== "undefined" && performance.now ? performance.now() : 0; if (s && s.style) { s.style.width = k + "%"; s.style.animationDelay = "-" + Math.round(t % ATTACK_GUESS.blink) + "ms"; } if (b.classList) b.classList.toggle("un-guess", k > 0); }
}
function uniHeadBar(V, a) {
    const top = typeof V.top === "function" ? V.top(a) : 22, q = V.screenNow(a.x, a.y, cardBattleLift(a.x, a.y) + top); if (!q || !Number.isFinite(q[0]) || !Number.isFinite(q[1])) return;
    const k = typeof innerWidth === "number" && innerWidth ? canvas.width / innerWidth : 1, w = 46 * k, hh = 6 * k, s = hh * Math.tan(UNIFORM.lean * Math.PI / 180), x0 = q[0] - w / 2, y0 = q[1] - 14 * k, mx = a.maxHealth || 1, sh = typeof _cbShown === "function" ? _cbShown(a) : { v: a.health, chip: a.health }, f = Math.max(0, Math.min(1, sh.v / mx)), c = Math.max(f, Math.min(1, sh.chip / mx));
    const bar = (x, ww) => { ctx.beginPath(); ctx.moveTo(x - s / 2, y0); ctx.lineTo(x + ww - s / 2, y0); ctx.lineTo(x + ww + s / 2, y0 + hh); ctx.lineTo(x + s / 2, y0 + hh); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = 1; ctx.lineJoin = "round"; bar(x0, w); ctx.fillStyle = "rgba(4,9,22,0.72)"; ctx.fill(); if (c > f) { bar(x0, w * c); ctx.fillStyle = "#ffe6dc"; ctx.fill(); } if (f > 0) { bar(x0, w * f); ctx.fillStyle = "#ff5a48"; ctx.fill(); }
    { const g = f > 0 && typeof attackGuessOn === "function" ? attackGuessOn(a) : 0; if (g > 0) { const p = Math.min(w * f, Math.max(3 * k, w * g / mx)); bar(x0 + w * f - p, p); ctx.globalAlpha = 0.95 * attackGuessBlink(); ctx.fillStyle = "#fff6d8"; ctx.fill(); ctx.globalAlpha = 1; } }   // (what your attacks would take)
    bar(x0, w); ctx.lineWidth = 1.5 * k; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.stroke(); ctx.restore();
    { const g = f > 0 && typeof attackGuessOn === "function" ? attackGuessOn(a) : 0; if (g > 0) { const t = g >= (a.health || 0) ? "KO" : "\u2212" + attackGuessShown(a, g); ctx.save(); ctx.font = "italic 900 " + Math.round(17 * k) + "px " + ((typeof getComputedStyle === "function" && getComputedStyle(document.body).getPropertyValue("--gl-ff").trim()) || "system-ui, sans-serif"); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 4 * k; ctx.strokeStyle = "#060b18"; ctx.strokeText(t, x0 + w + 6 * k, y0 + hh / 2); ctx.fillStyle = "#ffe27a"; ctx.fillText(t, x0 + w + 6 * k, y0 + hh / 2); ctx.restore(); } }   // (the same as a number beside it: the owner, 2027-01-02, "Show damage numbers"; js/attackguess.js)
    const st = typeof comboHot === "function" ? comboHot().foes.get(a) : null, M = st ? _fxPin(st) : null; if (!M) return;   // (A COMBO THERE IS TO MAKE, js/combos.js: the status one of yours can finish, beating beside its bar)
    const b = comboBeat(), r = (8.5 + 2 * b) * k, cx = x0 - 13 * k, cy = y0 + hh / 2, ic = M[2] ? _cbPinIcon(M[2]) : null; ctx.save(); ctx.globalAlpha = 0.35 + 0.35 * b; _cbHexPath(cx, cy, r * (1.25 + 0.3 * b)); ctx.fillStyle = M[1]; ctx.fill(); ctx.globalAlpha = 1;
    _cbHexPath(cx, cy, r * 1.14); ctx.fillStyle = "rgba(4,9,22,0.9)"; ctx.fill(); _cbHexPath(cx, cy, r); ctx.fillStyle = M[1]; ctx.fill(); if (ic) ctx.drawImage(ic, cx - r * 0.72, cy - r * 0.72, r * 1.44, r * 1.44); ctx.restore();
}
// A COMBO THERE IS TO MAKE (js/combos.js; the owner, 2027-01-01: "Glow on both"): on the tile of the enemy that carries the status, and on the tile of each of yours that can finish it, that status's mark beating
// (on yours the COMBO tag of js/elementseen.js beats instead, in the word SPEED's place, since the owner's "Yes, on every tile", the same day)
function _uniCombo() {
    if (typeof comboHot !== "function" || !_cf || !_cf.el || !_cf.el.querySelectorAll) return; const H = comboHot(), L = [..._cf.el.querySelectorAll(".cf-squad .cf-chip.un, .un-col > .un-foe")];
    for (const c of L) { const u = c._coOf, foe = c.classList.contains("un-foe"), st = !u ? null : foe ? H.foes.get(u) || null : H.mine.has(u) && !(typeof elSeenOn === "function" && elSeenOn()) && !(typeof _cbSpent === "function" && _cbSpent(u)) ? (COMBO_PAIRS[u.element] || [])[0] : null; if ((c._coSt || null) === st && (!st || c.querySelector(".un-co"))) continue; c._coSt = st;
        const was = c.querySelector(".un-co"); if (was) was.remove(); c.classList.toggle("un-hot", !!st); if (!st) continue; const e = document.createElement("i"), M = _fxPin(st); e.className = "un-co"; e.style.setProperty("--s", M ? M[1] : "#fff"); e.innerHTML = fxGem("st_" + st, u, foe ? 15 : 13) + (foe ? "" : "<b>COMBO</b>");
        e.setAttribute("aria-label", foe ? st + ": one of yours can finish it for a combo" : "It can finish a combo on a " + st + " enemy"); c.appendChild(e); }
}
const UNI_LOG = { pop: 4 };   // (the pop-out's entries: the agent's; about two turns show, the rest by a scroll)
// A POP-OUT: one at a time. { kind, el, key, fill }
let _uniPop = null;
// each lower block a step to the right, the last flush with the column's right; a creature's card in their place is the lowest then, and the robot's tile leans over it
function _uniFoeLean() {
    const col = _uniFoes && _uniFoes.el; if (!col) return; const t = Math.tan(UNIFORM.lean * Math.PI / 180), P = _uniFoePop && _uniFoePop.el, H = P && P.isConnected && P._unFoot ? (P._unFoot - col.getBoundingClientRect().top) / uniZoom() : col.offsetHeight || 0;
    for (const c of col.children) c.style.setProperty("--lean", (H ? (c.offsetTop + c.offsetHeight / 2 - H) * t : 0).toFixed(1) + "px");
}
// something of the battle screen is open to be read, or an enemy is picked: the idle camera waits (js/cardbattle.js _cbIdleOk). A follower's own card is not counted: one stands open most of your round
function uniBusy() { return uniformOn() && ((typeof battleGuideOpen === "function" && battleGuideOpen()) || !!_uniFoePop || (!!_uniPop && !/^unit:m/.test(_uniPop.kind)) || (typeof targetFirstStep === "function" && targetFirstStep() > 0) || (typeof document !== "undefined" && !!document.getElementById && !!document.getElementById("cbPile"))); }
function uniPopOpen() { return _uniPop ? _uniPop.kind : ""; }   // (the tests read it)
function uniPopClose() { const was = _uniPop; if (_uniPop && _uniPop.el && _uniPop.el.isConnected) _uniPop.el.remove(); _uniPop = null; if (was && /^unit:m/.test(was.kind)) _uniHandLay(); if (typeof document !== "undefined" && document.querySelectorAll) for (const e of document.querySelectorAll("#cbFan .un-sel")) e.classList.remove("un-sel"); if (typeof document !== "undefined" && document.removeEventListener) document.removeEventListener("pointerdown", _uniPopAway, true); }
function _uniPopAway(ev) { const t = ev && ev.target; if (_uniPop && /^unit:m/.test(_uniPop.kind)) return;   // (one of yours' portfolio stays while you play its cards: its pick puts it away)
    if (_uniPop && t && t.closest && (t.closest(".un-pop") || (_uniPop.from && _uniPop.from.contains(t)) || t.closest(".un-tap"))) return; uniPopClose(); }   // (a press anywhere else: away; on its block: the block's own tap decides)
function uniPop(kind, from, fill) {
    const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.scr) return null; const again = _uniPop && _uniPop.kind === kind; uniPopClose(); if (again) return null;
    const el = document.createElement("div"); el.className = "un-pop un-pop-" + kind; el.innerHTML = '<i class="un-pin" aria-hidden="true"></i><div class="un-popin"></div>'; E.scr.appendChild(el);
    _uniPop = { kind, el, from, key: null, fill }; fill(el.querySelector(".un-popin"), true); document.addEventListener("pointerdown", _uniPopAway, true); return el;
}
// THE LOG, EASIER TO READ (the owner, 2026-12-26: "we need to really update the battle log though. I need to make that a lot easier to read"; of three drafts "C and a", of their two blends
// "1", ROW ON TOP; docs/UI-STYLE.md): what the log holds (js/cardbattle.js _cb.log, a line a thing in capitals) is told as ENTRIES in plain upper and lower case: a round a ruled heading; A ROW A
// TURN (its unit's picture, its name in its side's colour, what it did and to whom, the result at the right: damage dealt gold, damage taken red, MISS and BLOCKED grey), and under it a line a
// thing with a symbol: a part of the hit RESISTED or WEAK ("Doesn't the Hydra stone resist [...] I don't see anything about that"), its chance, a status put on, the card's words; the game's own
// notes (the order by speed, the dice, a discard, Instinct) small and centred. The joining and the words are the agent's, PROVISIONAL. The log itself is not changed: only how it is shown.
function _ulTitle(t) { return String(t).toLowerCase().replace(/(^|[\s\-(\u00b7+\u2192,])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bLv\b/g, "LV"); }
function _ulUnits() { const M = new Map(); if (typeof _cb === "undefined") return M; for (const u of (typeof _cbSquad === "function" ? _cbSquad() : [])) if (u) M.set(_cbLogName(u), { u, mine: true }); for (const u of _cb.foes || []) if (u && !M.has(_cbLogName(u))) M.set(_cbLogName(u), { u, mine: false }); if (typeof player !== "undefined") M.set("YOU", { u: player, mine: true }); return M; }
function _ulText(t, M) { let s = String(t).toLowerCase(); s = s.charAt(0).toUpperCase() + s.slice(1); if (M) for (const n of M.keys()) { const low = n.toLowerCase(); if (low.length > 2 && s.toLowerCase().indexOf(low) >= 0) s = s.replace(new RegExp("\\b" + low.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi"), _ulTitle(n)); } return s; }   // (a sentence, its units' names kept as names)
function uniLogLine(e) { return _ulTitle(e && e.text ? e.text : ""); }
// THE BLOCK'S ONE LINE: the last action, never one of the game's notes (the owner, 2026-12-26, by question box: "Keep notes out of the BATTLE LOG line"): { mine (null: none yet), text }
function uniLogHead(L) {
    const items = uniLogItems((L || []).slice(-30));
    for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if (it.t !== "row") continue; const one = it.hits.length === 1 ? it.hits[0] : null, res = one ? (one.miss ? "MISS" : one.blocked ? "BLOCKED" : one.dmg ? "\u2212" + one.dmg : "") : it.hits.length ? it.hits.length + " hit" : "";
        return { mine: it.mine, text: it.name + (it.act ? " \u00b7 " + it.act : "") + (one ? " on " + one.name : "") + (res ? " \u00b7 " + res : "") }; }
    return { mine: null, text: "" };
}
function _ulMult(kind, o, many, who) { const n = _ulTitle(o.name) + (kind === "el" ? " part" : ""), to = many && who ? " (" + who + ")" : "", x = +(+o.m).toFixed(2);   // (its multiplier as the game worked it out: the element chart, and its form's own row where it is weak or resistant to elemental damage, js/damage.js)
    return o.m > 1 ? ["weak", "WEAK! " + n + " \u00b7 \u00d7" + x + to] : o.m <= 0 ? ["res", n + ": no effect" + to] : ["res", n + " resisted \u00b7 \u00d7" + x + to]; }
// the log's lines as entries: { t: "round", n } | { t: "sys", txt, sub } | { t: "dice", list: [[name, face, mine]] } | { t: "row", u, name, mine, act, hits: [{ name, dmg, bad, miss, blocked, pct, down, el, phys }], notes: [[kind, text]] }
function uniLogItems(L) {
    const M = _ulUnits(), out = []; let cur = null; const row = (who, act) => { const k = M.get(who) || null; cur = { t: "row", u: k ? k.u : null, name: _ulTitle(who), raw: who, mine: k ? k.mine : false, act: act || "", hits: [], notes: [] }; out.push(cur); return cur; };
    for (const e of L || []) {
        if (!e) continue; const text = String(e.text || "");
        if (e.kind === "round") { const m = /^ROUND (\d+)$/.exec(text); if (m) { out.push({ t: "round", n: +m[1] }); cur = null; } else { const p = text.split(" \u00b7 "); out.push({ t: "sys", txt: _ulText(p[0]), sub: p.slice(1).map(x => _ulTitle(x)).join(" \u00b7 ") }); } continue; }
        if (e.kind === "hit") { const sn = e.src ? _cbLogName(e.src) : "BLAST", tn = _cbLogName(e.tgt); if (!cur || cur.raw !== sn) { row(sn, e.src ? "Attack" : ""); if (!e.src) cur.name = "Blast"; }
            cur.hits.push({ name: _ulTitle(tn), dmg: Math.max(1, Math.round(e.dmg || 0)), bad: !!e.bad, down: / \u00b7 DOWN$/.test(text), el: e.el || null, phys: e.phys || null }); continue; }
        const p = text.replace(/\((IT [A-Z]+) \u00b7 (\d+%)\)/, "($1, $2)").split(" \u00b7 "), ar = p[0].split(" \u2192 "), M0 = typeof fxUniLog === "function" ? fxUniLog(e) : [];   // (MISSES (IT MOVED \u00b7 60%) is one piece; M0: the line's marks, js/effectmarks.js)
        const tell = from => { const L = cur.notes, said = []; for (const m of M0) { if (!m.w) { said.push(m.html); continue; } const n = L.slice(from).find(q => String(q[1]).toLowerCase() === m.w.toLowerCase()); if (n) n[2] = m.html; else L.splice(from++, 0, ["fx", _ulText(m.w, M), m.html, m.bad]); }
            if (said.length) { const n = L.slice(from).find(q => /^with /i.test(q[1])); if (n) n[2] = said.join(""); else L.splice(from, 0, ["fx", "", said.join("")]); } };   // (a mark beside the words that say the same, else a line of its own; symbols alone by the card they are of)
        if (ar.length === 2) { const rest = p.slice(1), miss = rest.length && /^MISSES/.test(rest[0]), pm = /(\d+%)\)/.exec(rest.join(" ")), ex = /\((IT [A-Z]+)/.exec(rest.join(" "));
            if (!cur || cur.raw !== ar[0]) row(ar[0], miss ? "Attack" : _ulText(rest[0] ? rest[0].replace(/\s*\([^)]*\)/, "") : "", M));
            cur.hits.push({ name: _ulTitle(ar[1]), miss: !!miss, pass: !miss, pct: pm ? pm[1] : "", why: ex ? _ulText(ex[1]) : "" }); for (const x of rest.slice(1)) cur.notes.push(["note", _ulText(x, M)]); continue; }
        if (e.kind === "stfoe" || e.kind === "stmine") { const who = _ulTitle(p[0]), st = _ulTitle(p[1] || ""); if (cur && cur.hits.some(h => h.name === who)) cur.notes.push(["st", (cur.hits.length > 1 ? who + ": " : "") + st, M0.map(m => m.html).join("")]); else out.push({ t: "sys", txt: who, sub: st.toLowerCase(), pic: M0.map(m => m.html).join("") }); continue; }
        if (p[1] && /^DICE /.test(p[1])) { const last = out[out.length - 1], it = [_ulTitle(p[0]), _ulTitle(p[1].replace(/^DICE (BONUS )?/, "").replace(/\s*\(\+1 energy\)/i, "")), M.has(p[0]) ? M.get(p[0]).mine : false, M0.map(m => m.html).join("")]; if (last && last.t === "dice") last.list.push(it); else out.push({ t: "dice", list: [it] }); continue; }
        if (p[1] && /^BLOCKED BY /.test(p[1])) { row(p[0], "Attack blocked"); cur.hits.push({ name: _ulTitle(p[1].replace(/^BLOCKED BY /, "")), blocked: true }); for (const x of p.slice(2)) cur.notes.push(["note", _ulText(x, M)]); continue; }
        if (M.has(p[0])) { row(p[0], _ulTitle(p[1] || "")); for (const x of p.slice(2)) cur.notes.push(["note", _ulText(x, M)]); if (M0.length && !e.fx) tell(0); if (e.fx) cur.notes.push(["card", String(e.fx), M0.map(m => m.html).join("")]); continue; }   // (its card's own sentence, where it has one, says it: the symbol alone beside it)
        out.push({ t: "sys", txt: _ulTitle(p[0]), sub: p.slice(1).map((x, i) => i ? _ulText(x, M).replace(/^./, c => c.toLowerCase()) : /^[+\u2212\d]/.test(x) ? _ulText(x, M).replace(/^./, c => c.toLowerCase()) : _ulTitle(x)).join(" \u00b7 ") });   // (what it did as a name, the rest as words)
    }
    return out;
}
// a unit's small picture for a row: whole and in the middle (js/diceroll.js _drFit), drawn once a unit and copied into each row
const _ulPics = new Map();
function _ulPic(u) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 48; cv.className = "ul-pic"; if (!u) return cv;
    const you = typeof player !== "undefined" && u === player, key = you ? "you" : (u.id || u.name || "") + "|" + (u.evolved || "") + "|" + (u.element || ""), now = Date.now(); let S = _ulPics.get(key);
    if (!S || (!S.ok && now - S.t > 400)) { const c = document.createElement("canvas"); c.width = c.height = 96; let ok = false;
        try { if (you) { ok = !!(typeof _cfYouModel === "function" && _cfYouModel(c)); if (!ok && typeof _cbYouThumb === "function") { _cbYouThumb(c, "#8aa0c8"); ok = true; } }
            else if (typeof _ccThumb === "function" && typeof _drFit === "function") { const src = document.createElement("canvas"); src.width = src.height = 288; src._ccWhole = true; _ccThumb(src, u); _drFit(src, c); const d = c.getContext("2d").getImageData(0, 0, 96, 96).data; for (let i = 3; i < d.length && !ok; i += 164) ok = d[i] > 40; } } catch (e) {}
        S = { cv: c, ok, t: now }; _ulPics.set(key, S); if (_ulPics.size > 24) _ulPics.delete(_ulPics.keys().next().value); }
    try { cv.getContext("2d").drawImage(S.cv, 0, 0, 48, 48); } catch (e) {} return cv;
}
const UL_FX = { pct: "miss", res: "less", weak: "hard", down: "hurt", hit: "multi" };   // (what a line of an entry shows when it has no mark of its own: one of the sixteen; a plain note a dot)
function uniLogRender(box, L, last) {
    let items = uniLogItems(L); if (last && items.length > last) items = items.slice(-last);
    const el = (cls, html) => { const d = document.createElement("div"); d.className = cls; if (html !== undefined) d.innerHTML = html; return d; }, ic = (k, pic) => pic || (UL_FX[k] && typeof fxGem === "function" ? fxGem(UL_FX[k], null, 14) : '<i class="ul-dot"></i>');
    const chip = h => h.miss ? '<span class="ul-chip miss">MISS</span>' : h.blocked ? '<span class="ul-chip miss">BLOCKED</span>' : h.dmg ? '<span class="ul-chip ' + (h.bad ? "hurt" : "dmg") + '">\u2212' + h.dmg + "</span>" : "";
    for (const it of items) {
        if (it.t === "round") { box.appendChild(el("ul-rd", "ROUND " + it.n)); continue; }
        if (it.t === "sys") { box.appendChild(el("ul-sy", "<b>" + _cfEsc(it.txt) + "</b>" + (it.sub ? " \u00b7 " + (it.pic || "") + _cfEsc(it.sub) : ""))); continue; }
        if (it.t === "dice") { box.appendChild(el("ul-sy ul-dice", "<b>Dice</b> \u00b7 " + it.list.map(d => '<span class="' + (d[2] ? "me" : "fo") + '">' + _cfEsc(d[0]) + "</span> " + _cfEsc(d[1]) + (d[3] || "")).join(" \u00b7 "))); continue; }
        const r = el("ul-row " + (it.mine ? "me" : "fo")), one = it.hits.length === 1 ? it.hits[0] : null, top = el("ul-top"); top.appendChild(_ulPic(it.u));
        top.appendChild(el("ul-w", '<div class="ul-nm">' + _cfEsc(it.name) + '</div><div class="ul-ac">' + _cfEsc(it.act) + (one ? (it.act ? " <i>on</i> " : "") + _cfEsc(one.name) : "") + "</div>")); if (one) top.insertAdjacentHTML("beforeend", chip(one)); r.appendChild(top);
        const li = (k, t, extra, pic, bad) => r.appendChild(el("ul-li " + k + (bad ? " bad" : ""), ic(k, pic) + "<span>" + _cfEsc(t) + "</span>" + (extra || "")));
        if (!one) for (const h of it.hits) li("hit", h.name, chip(h));
        for (const h of it.hits) { if (h.el) { const m = _ulMult("el", h.el, !one, h.name); li(m[0], m[1]); } if (h.phys) { const m = _ulMult("phys", h.phys, !one, h.name); li(m[0], m[1]); } if (h.miss && (h.pct || h.why)) li("pct", (h.pct ? h.pct + " to hit" : h.why) + (!one ? " (" + h.name + ")" : "")); if (h.down) li("down", h.name + " is down"); }
        for (const n of it.notes) li(n[0], n[1], "", n[2], n[3]);
        box.appendChild(r);
    }
    if (!items.length) box.appendChild(el("ul-sy", "Nothing has happened yet."));
}
// THE LOG'S POP-OUT: its last entries in the same telling, scrolled to the latest; FULL LOG at their foot
function _uniLogFill(box) {
    const L = typeof _cb !== "undefined" && _cb.log ? _cb.log : [], lastE = L[L.length - 1], key = L.length + "|" + (lastE ? lastE.text + "|" + (lastE.el ? lastE.el.m : "") + (lastE.phys ? lastE.phys.m : "") : ""); if (_uniPop && _uniPop.key === key) return; if (_uniPop) _uniPop.key = key;
    box.textContent = ""; const W = document.createElement("div"); W.className = "un-poplines"; uniLogRender(W, L.slice(-40), UNI_LOG.pop);
    const b = document.createElement("button"); b.type = "button"; b.className = "un-popbtn"; b.textContent = "FULL LOG"; b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); uniPopClose(); if (typeof cardBattleLogShow === "function") cardBattleLogShow("full"); });
    box.appendChild(W); box.appendChild(b); W.scrollTop = 1e9;
}
// BATTLE LOG'S BLOCK IS THE HEADLINER OF ITS WINDOW (the owner, 2026-12-26, of the whole log as a panel of its own: "it kind of looks out of place with just different, like, layout. Make the
// battle log like a headliner of that whole card window"): the block stays on top, and the log hangs from under it as one piece, its small window or the whole log; a tap on the block opens the
// small one, FULL LOG lengthens it, and a tap on the block again closes whichever is open
function uniLogToggle(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); } if (!uniformOn()) return; const E = typeof _cbEls !== "undefined" ? _cbEls : null;
    if (typeof cardBattleLogFull === "function" && cardBattleLogFull()) { uniPopClose(); cardBattleLogShow("close"); return; }
    uniPop("log", E && E.peek, _uniLogFill);
}
// STEP 5 (the owner, 2026-12-26: "Step 5"): A FOLLOWER'S AND AN ENEMY CREATURE'S POP-OUT. What its block leaves out is here: its class and level, its health in numbers, ITS ENERGY'S GEMS (the
// interview: "In the pop-out"; an enemy's "Its exact gems too") with its second attack's and its Ultimate's prices, its die's face with its full words, INFO and ITS DIE. It opens by a tap on
// ITS PICTURE for one of yours (by question box: "Tap its picture"; the rest of its block picks it for orders as before) and by a tap anywhere on an enemy creature's block. One of yours' gems are
// held and slid along their row in your planning to change which pays first, as on the old plate (js/cardbattle.js cardBattleEnergyMove: the first in the row pays first; a number under each);
// one put on this round is ringed in gold (RESET gives it back). The pop-out stands beside its block and level with it on a straight pin; the hand moves aside for one of yours' (the owner: "push your cards to the side so that it has room").
// ITS PORTFOLIO CARD (the owner's interview, 2026-12-26, docs/UI-STYLE.md "A follower's window as its portfolio card": "I just don't like the look of that window anymore"; it needs "The creature
// itself", "Fitted blocks", "Its attacks"; its shape "Like a card"; the biggest thing on it "Its dice effect"; its buttons "Small emblems"): an upright card, its picture on top with its name on a
// banner and two emblems in the corner (INFO, ITS DIE), its die's face the largest block, then fitted blocks: its health, its energy's gems, and its three attacks with their prices, lit when it
// can pay. IT OPENS WHEN THE FOLLOWER IS PICKED, by a tap anywhere on its tile or on it in the fight ("Tap anywhere on its tile", "Same as tapping its tile"), and stays while you play its cards;
// its tile again, or picking another, puts it away. An enemy creature's opens by a tap on its block, as before.
// THE CARD LEANS AS THE ROSTER BESIDE IT, AND ITS INSIDE IS MODULAR CHIPS WITH ICONS (the owner, 2026-12-26, of the upright card of fitted blocks: "No, I don't like that too much either. I think
// it should be slanted to match the direction of the slant on the roster to the left of it, or vice versa on the opposing side. And I don't like the look of the inside of it too much. It needs
// icons, it needs less uniformity and more like modular chip design."): the pane leans with the game's glass; its rows follow the lean; each thing is a chip of its own shape with an icon: its
// picture a hexagon out of the corner, its class, level and element as small chips, its die a large chip with its shorthand as chips, its health a meter, its energy cells, its attacks three
// chips with an icon each and their price in diamonds, lit as it can pay. The chips' shapes and icons are the agent's, PROVISIONAL.
const UNI_FOOT = 6;   // (your roster's foot over the screen's, and its open card's: game.html .cf-squad; 18 until 2026-12-27, the owner: "that whole bracket pushed back into the corner more")
const UNI_UNIT = { w: 236, h: 440, top: 12, hand: 16, least: 340 };   // (h: 372, then 398 for the owner's "Make that box taller so the text can be bigger", 2026-12-26; 440 since the effects' tiles stand in it. An enemy's: top, under the robot's tile; hand, over the hand's cards; least, its least height)
function _uniUnitEl(u, foe) {   // its block on the page now (the shelf is made anew as the battle goes)
    if (typeof _cf === "undefined" || !_cf || !_cf.el) return null;
    if (foe) { const L = _uniFoeList(), i = L.indexOf(u), col = _uniFoes && _uniFoes.el && _uniFoes.el.isConnected ? _uniFoes.el : null; return col && i >= 0 ? col.querySelectorAll(".un-foe")[i] || null : null; }
    const i = typeof _cb !== "undefined" && _cb.squad ? _cb.squad.indexOf(u) : -1; return i >= 0 ? _cf.el.querySelector('.cf-chip.un[data-i="' + i + '"]') : null;
}
function uniUnitPop(u, foe) {
    if (!uniformOn() || !u) return null; if (foe) return _uniFoeCard(u); const kind = "unit:m" + (_cb.squad || []).indexOf(u), from = _uniUnitEl(u, false);
    const el = uniPop(kind, from, (box, first) => _uniUnitFill(box, first, u, false)); if (el) { el.classList.add("un-pop-unit"); el.style.setProperty("--k", "#7ff0dc"); _uniUnitPlace(el, u); _uniHandLay(); } return el;
}
// its place: right beside its block, level with it, on a straight pin (the owner, 2026-12-26, of the pop-out held up over the hand on a pin that turned: "they're not popping out like that. I don't
// like that [...] just like push your cards to the side so that it has room. I don't like how it's like all the way up above it"): one of yours' at its block's right, the hand moved aside for it
// (uniHandBounds); an enemy creature's at its block's left
function _uniUnitPlace(el, u) {   // ONE OF YOURS: THE ROSTER GOES AND ITS CARD STANDS IN ITS PLACE (the owner, 2026-12-26: "I wanted to hide the roster whenever you open up the card. So actually keep the HP there"): at the
    // bottom left where your followers' blocks were, no pin; your tile and the bank are lifted to stand over it (_uniPortLift). A gem or a card let go on it is let go on that follower (data-i)
    const blk = _uniUnitEl(u, false); if (!blk || typeof blk.getBoundingClientRect !== "function") return; const U = UNI_UNIT, sq = _cf.el.querySelector(".cf-squad"), sr = (sq || blk).getBoundingClientRect();
    el.style.left = Math.round(sr.left + 24 + Math.round(U.h / 2 * Math.tan(UNIFORM.lean * Math.PI / 180))) + "px"; el.style.top = Math.round(innerHeight - UNI_FOOT - U.h) + "px"; el.setAttribute("data-i", String((_cb.squad || []).indexOf(u))); el._unAt = "port";
}
// AN ENEMY CREATURE'S CARD, AS YOURS (the owner, 2026-12-26: "this roster card is a pop-out that covers up the roster or hides the roster while it's out, and it does the same for the enemy or the
// opposing creatures. When you click on the creature, it pulls out the info page and hides the other creatures"): a tap on its block, or on it in the fight, and its card stands in its column's
// place under the robot's tile, which stays as your tile does; the other creatures' blocks are away (game.html body.uni-foe), END TURN and FORFEIT step to the card's left, and the fight is
// framed clear of it (js/cardbattle.js _cbIdleOpen). One of yours can be out at the same time, one on each side. It stays while you play your cards, one let go on it is let go on that enemy, and
// its emblem, the robot's tile or the creature itself puts it away; so does your turn's end, for its creatures' health to be seen as the orders play out. On a short screen it is as tall as the
// hand leaves it, its picture's band lower. Where the buttons go, both at once and what puts it away are the agent's, PROVISIONAL.
let _uniFoePop = null;   // { u, el, key, tab, fill, yours }
function uniFoeOpen() { return _uniFoePop ? "unit:f" + _uniFoeList().indexOf(_uniFoePop.u) : ""; }   // (the tests read it)
function _uniFoeAway(on) { if (typeof document !== "undefined" && document.body && document.body.classList) document.body.classList.toggle("uni-foe", on); if (typeof _cb !== "undefined" && _cb) _cb.openAt = null; _uniFoeLean(); _uniHandLay(); }
function uniFoeClose() { const P = _uniFoePop; if (!P) return; _uniFoePop = null; if (P.el && P.el.isConnected) P.el.remove(); const col = _uniFoes && _uniFoes.el; if (col) for (const e of col.querySelectorAll(".un-sel")) e.classList.remove("un-sel"); _uniFoeAway(false); }
function _uniFoeCard(u) {
    const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.scr || !_uniUnitEl(u, true)) return null; const again = _uniFoePop && _uniFoePop.u === u; uniFoeClose(); if (again) return null;
    const el = document.createElement("div"); el.className = "un-pop un-pop-unit foe"; el.innerHTML = '<div class="un-popin"></div>'; el.style.setProperty("--k", "#ff9c8f"); E.scr.appendChild(el);
    _uniFoePop = { u, el, key: null, tab: "", yours: false, fill: (box, first) => _uniUnitFill(box, first, u, true) }; _uniFoePlace(el); _uniFoePop.fill(el.firstChild, true); _uniFoeAway(true); return el;
}
function _uniFoePlace(el) {
    const col = _uniFoes && _uniFoes.el, r = col && (col.querySelector(".un-rob") || col.querySelector(".un-foe")); if (!r) return; const U = UNI_UNIT, c = col.getBoundingClientRect(), y = Math.round(c.top + (r.offsetTop + r.offsetHeight) * uniZoom() + U.top), at = [innerWidth, innerHeight, Math.round(c.right), y].join(); if (el._unAt === at) return; el._unAt = at;
    const h = Math.round(Math.max(U.least, Math.min(U.h, innerHeight * 0.7 - U.hand - y)));   // (the hand's cards stand 30vh tall, their DISCARD emblems over them)
    el.style.height = h + "px"; el.style.top = y + "px"; el.style.left = Math.round(c.right - h / 2 * Math.tan(UNIFORM.lean * Math.PI / 180) - U.w) + "px"; el.classList.toggle("short", h < U.h - 20); el._unFoot = y + h;
}
function _uniFoeSync() {   // (each time the screen is brought up to date)
    const P = _uniFoePop; if (!P) return; const E = typeof _cbEls !== "undefined" ? _cbEls : null, on = !!(E && E.end && E.end._on); if (!P.el.isConnected || (P.yours && !on)) return uniFoeClose(); if (on) P.yours = true;
    const a = P.el._unAt; _uniFoePlace(P.el); if (P.el._unAt !== a) _uniFoeAway(true); P.fill(P.el.firstChild, false);
}
function uniFoeHeld(ev) { const P = _uniFoePop; if (!P || !ev || !P.el.isConnected) return null; const r = P.el.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom ? P.u : null; }   // (a card dragged over it: that enemy, js/cardbattle.js _cbDragFoe)
function uniFoeTap(ev) { return uniformOn() && typeof _cbDragFoe === "function" ? _cbDragFoe(ev) || (typeof _cbFoeOnTileAt === "function" ? _cbFoeOnTileAt(ev) : null) : null; }   // (the enemy creature under a tap on the fight: js/effectmarks.js)
function _uniFoeEdge(y) {   // (the card's left edge at a height of the page, where it reaches so low; else none)
    const P = _uniFoePop, e = P && P.el && P.el.isConnected ? P.el : null; if (!e || !(e._unFoot > y)) return Infinity; const h = parseFloat(e.style.height) || 0; return (parseFloat(e.style.left) || 0) + (y - e._unFoot + h / 2) * Math.tan(UNIFORM.lean * Math.PI / 180);
}
// while one of yours' card is open: your followers' blocks are away (game.html body.uni-port) and your tile, with the bank on it, is lifted to stand just over the card; back when it is put away
function _uniPortOn() { return !!_uniPop && /^unit:m/.test(_uniPop.kind) && !!_uniPop.el && !!_uniPop.el.isConnected; }
function _uniPortLift() {
    if (typeof document === "undefined" || !document.body || typeof _cf === "undefined" || !_cf || !_cf.el) return; const B = document.body, on = _uniPortOn(), sq = _cf.el.querySelector(".cf-squad");
    const key = on ? "1|" + (sq ? sq.children.length : 0) + "|" + innerHeight : "0"; if (B._uniPortKey === key) return; B._uniPortKey = key; B.classList.toggle("uni-port", on);
    { const you = sq ? sq.querySelector(".cf-chip.un-you") : null, yb = you ? innerHeight - UNI_FOOT - (sq.offsetHeight - you.offsetTop - you.offsetHeight) * uniZoom() : 0, want = innerHeight - UNI_FOOT - UNI_UNIT.h - 30;   // (yb: its foot with no lift, from the layout, never from where it stands: asked again while it was still on its way up, 2027-01-01, it went too high, under the ? button. want: clear of the card's tab of emblems; on the body: the roster's element is made anew with the fan)
      if (on && you && yb > want) B.style.setProperty("--un-lift", Math.round(yb - want) + "px"); else B.style.removeProperty("--un-lift"); }
    if (typeof _cfBankDock === "function") _cfBankDock(); _uniHandLay();
}
// ENERGY IN YOUR HAND, HELD (the owner, 2026-12-27: "whenever I'm in a battle and I'm moving energy from my hand to a follower, the hand needs to minimize, and the cards for the creatures should get
// a little bigger. And [...] whenever you're hovering over one of the tiles, the roster tiles, it should grow bigger, indicating that you're putting the energy on it. And also, whenever you have the
// creature selected and [...] you pull it over to the giant player creature card, it should get highlighted"): while an energy card of the hand, or a gem of the bank, is dragged, your followers'
// tiles are bigger, your tile and the bank stepping up to make room (game.html body.uni-en); the hand is down to its edge (UNI_EN.peek; a gem of the bank leaves it up: it may go back there). The
// tile under the finger is bigger still and gold, and so is a follower's open card (js/cardbattle.js _cbOntoMark), for every card that goes onto a follower. The sizes the agent's, provisional
const UNI_EN = { peek: 14 };   // (of each card's top left in sight, points; js/cardfan.js CARD_FAN.peek for any other card)
function uniEnergyHeld() { const D = typeof _cbDrag !== "undefined" ? _cbDrag : null; return !!D && D.kind === "energy" && uniformOn(); }
function uniEnergySync() { if (typeof document !== "undefined" && document.body && document.body.classList) document.body.classList.toggle("uni-en", uniEnergyHeld()); uniGhoSync(); }   // (js/cardfan.js cardFanDragged: a drag begun, ended, or the hand made anew under it)
// THE CREATURE OVER THE ENERGY (the owner, 2026-12-28: "I hate dragging my finger cross my screen whenever I select energy from my hand, it should create a large transparent image of the creature that is
// selected right above the energy, and I can drag it to the creature image above the energy to attach it"): while an energy card of your hand is held, or stands risen after a tap, the creature whose cards
// are shown stands large and see-through just over it. The energy let go on it is attached; so is a risen one when the creature over it is tapped. With no creature picked, each of yours stands there,
// smaller, side by side. Its tile, its card, its body on the floor and the bank take energy as before. The words, the sizes, the tap and the row for no pick are the agent's, provisional
// one, many: a creature's size, alone or in the row (points); lift: its foot this far over the finger that took the card, so the energy has a short way up to go; gap: over a risen card; top: never higher;
// pad: round it, still on it; foot: the energy must be this far into it, so a card only nudged is not given
const UNI_GHO = { one: 210, many: 136, lift: 88, gap: 8, top: 66, pad: 16, foot: 14 };
let _uniGho = null;   // { el, key, how, took, L: [{ f, el, x, y, w }] } (x: its middle, y: its top)
function _uniGhoWho() {   // the one picked, else each of yours, in the roster's order
    const ok = f => !!f && (typeof player === "undefined" || f !== player) && _cbConduitOk(f), pf = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF : null; if (ok(pf)) return [pf]; if (ok(_cb.sel)) return [_cb.sel];
    const L = (_uniSpd && _uniSpd.L ? _uniSpd.L : _cb.squad || []).filter(ok); return L.length ? L : (_cb.squad || []).filter(ok);
}
function _uniGhoWant() {   // { how, id, x, foot } the energy it stands over now, or null
    if (!uniformOn() || typeof _tfPlanning !== "function" || !_tfPlanning() || typeof cardBattleEnergyOn !== "function" || !cardBattleEnergyOn() || typeof _cf === "undefined" || !_cf || !_cf.el) return null;
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null, H = innerHeight; if (D) return D.kind === "energy" && !D.bank && Number.isFinite(D.sx) ? { how: "held", id: D.id, x: D.sx, foot: Math.min(H - 100, D.sy - UNI_GHO.lift) } : null;
    if (!_cf.up || _cf.lifting) return null; const c = [..._cf.el.children].find(q => q._cfKey === _cf.up); if (!c || !c.dataset || c.dataset.kind !== "energy" || !c.classList.contains("ready")) return null;
    const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\).*scale\(([\d.]+)\)/.exec(c.style.transform || ""); return m ? { how: "up", id: c.dataset.id, x: +m[1] + CARD_FAN.w / 2, foot: +m[2] + CARD_FAN.h * (1 - +m[3]) - UNI_GHO.gap } : null;
}
function uniGhoSync() {
    if (typeof document === "undefined" || typeof _cbEls === "undefined" || !_cbEls || !_cbEls.scr || typeof _cb === "undefined") return; const M = _uniGhoWant(), who = M ? _uniGhoWho() : []; if (!who.length) return _uniGhoAway();
    const key = who.map(f => (f.id || f.name || "") + (f.evolved || "")).join("|"); if (_uniGho && (_uniGho.key !== key || !_uniGho.el.isConnected)) _uniGhoAway(true);
    if (!_uniGho) { const el = document.createElement("div"); el.className = "un-ghos"; _uniGho = { el, key, how: "", took: null, L: [] };
        for (const f of who) { const g = document.createElement("div"); g.className = "un-gho"; g.setAttribute("role", "button"); const nm = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT"; g.setAttribute("aria-label", "Give it to " + nm); g.innerHTML = '<i class="un-ghg"></i><b class="un-ghp"></b><b class="un-ghn">' + _cfEsc(nm) + "</b>";
            g.style.setProperty("--el", f.element && f.element !== "none" && typeof energyColor === "function" ? energyColor(f.element) : "#8fb4ff"); g.querySelector(".un-ghp").appendChild(_uniPic(f, "gho")); g.addEventListener("click", ev => { ev.stopPropagation(); _uniGhoTap(f); }); el.appendChild(g); _uniGho.L.push({ f, el: g, x: 0, y: 0, w: 0 }); }
        _cbEls.scr.appendChild(el); }
    const G = _uniGho, n = G.L.length, W = innerWidth, x0 = uniHandBounds().left - 30, x1 = W - 12, w = Math.min(n > 1 ? UNI_GHO.many : UNI_GHO.one, M.foot - UNI_GHO.top, (x1 - x0) / n); if (!(w > 60)) return _uniGhoAway(true);
    const mid = Math.max(x0 + w * n / 2, Math.min(x1 - w * n / 2, M.x)), y = M.foot - w; G.how = M.how; G.id = M.id; G.el.classList.toggle("up", M.how === "up");
    G.L.forEach((q, i) => { q.x = mid + (i - (n - 1) / 2) * w; q.y = y; q.w = w; q.el.style.cssText += ";left:" + Math.round(q.x - w / 2) + "px;top:" + Math.round(y) + "px;width:" + Math.round(w) + "px;height:" + Math.round(w) + "px"; });
}
function _uniGhoAway(now) { const G = _uniGho; if (!G) return; _uniGho = null; const t = G.took && !now ? G.L.find(q => q.f === G.took) : null; if (!t) { G.el.remove(); return; } for (const q of G.L) if (q !== t) q.el.remove(); t.el.classList.remove("on"); t.el.classList.add("took"); G.el.classList.remove("up"); setTimeout(() => G.el.remove(), 340); }   // (the one given it swells and fades)
// the one the energy held is on (js/cardbattle.js _cbDragAim): the energy itself, which rides over the finger, or the finger
function uniGhoAt(ev, D) {
    const G = _uniGho; if (!G || G.how !== "held" || !ev || !D) return null; const P = UNI_GHO, by = ev.clientY - (D.up || 0), on = q => { const l = q.x - q.w / 2 - P.pad, r = q.x + q.w / 2 + P.pad, t = q.y - P.pad, b = q.y + q.w - P.foot, x = ev.clientX; return x >= l && x <= r && ((by >= t && by <= b) || (ev.clientY >= t && ev.clientY <= b)); };
    let best = null; for (const q of G.L) if (on(q) && (!best || Math.abs(q.x - ev.clientX) < Math.abs(best.x - ev.clientX))) best = q; for (const q of G.L) q.el.classList.toggle("on", q === best); return best ? best.f : null;
}
function uniGhoTake(f) { if (_uniGho) _uniGho.took = f; }
function _uniGhoTap(f) {   // a risen energy card, the creature over it tapped: given to it
    const G = _uniGho; if (!G || G.how !== "up" || typeof cardBattleAttach !== "function") return; const did = cardBattleAttach(G.id, f, null); if (typeof sfx === "function") sfx(did ? "energy" : "deny"); if (!did) return; G.took = f; if (_cf) { _cf.up = null; _cf.key = ""; } _uniGhoAway(); if (typeof _cfLayout === "function") _cfLayout(); _cbRefresh();
}
function uniEnergyRoom(sq) {   // (the squad's tiles made: each one's place from the foot, and how many your own tile stands over, for game.html's steps)
    if (!uniformOn() || !sq || typeof document === "undefined" || !document.body || !document.body.style || typeof document.body.style.setProperty !== "function") return; const L = [...sq.querySelectorAll(".cf-chip.un:not(.un-you)")]; L.forEach((c, i) => c.style.setProperty("--j", String(L.length - 1 - i))); document.body.style.setProperty("--en-n", String(L.length));
}
function uniPortHolds(ev) { if (!_uniPortOn() || !ev) return false; const r = _uniPop.el.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right + 24 && ev.clientY >= r.top && ev.clientY <= r.bottom; }   // (a card dragged over it: let go on its follower, not in the fight, js/cardfan.js cardFanHolds)
// STEP 6, THE HAND (the owner, 2026-12-26: "The hands are going to get pretty big now, up to 7 cards, maybe 8. So make sure you're smashing the cards in. And the little surrender and pass turn
// thing, that might need to move up, because I'm going to want to have the entirety of the hand stretch from the left side roster window all the way to the right side of the screen"; the
// interview: "Slight fan"): js/cardfan.js _cfLayout asks here for the hand's room: from your column (and RESET beside it) to the screen's right edge, every card one size, side by side with a
// small gap while there is room and pressed together evenly when the hand is long, the outermost card turned a few degrees and a little lower. AND THE HAND MOVES ASIDE for one of yours' pop-out
// ("push your cards to the side so that it has room"): while it is open the hand's room starts at the pop-out's right edge, so the cards press closer and clear it; back when it is put away.
const UNI_HAND = { left: 344, right: 16, gap: 8, tilt: 3.5, drop: 8 };   // (left: js/cardfan.js CARD_FAN.left, your column and RESET; tilt, drop: the agent's)
function uniHandBounds() {
    const P = _uniPop, mine = !!P && /^unit:m/.test(P.kind) && P.el && P.el.isConnected && P.el.style, pr = mine ? (parseFloat(P.el.style.left) || 0) + UNI_UNIT.w + 20 + Math.round(UNI_UNIT.h / 2 * Math.tan(UNIFORM.lean * Math.PI / 180)) : 0;   /* (and room for the first card's turn and the pane's lean at its foot) */
    return { left: Math.max(UNI_HAND.left, pr), right: UNI_HAND.right, gap: UNI_HAND.gap, tilt: UNI_HAND.tilt, drop: UNI_HAND.drop };
}
// THE HAND IN SETS (the owner, 2026-12-26: "I think it'd be cool to have your hand divvied up into sections like attacks, modify, energy, and whatever else. And it only shows the categories that
// you have, and it's just a little faint little bracket above the cards in your hand, and they're still smushed together, and whenever you click the bracket it expands to have just the cards
// within that set."): the hand's cards stand together by kind, a faint bracket with the kind's name over each run of them, only for the kinds in the hand. A bracket tapped: the hand is only
// that set's cards, with the room to stand apart; the other sets are small names over it, a tap on one opens it instead; the open bracket tapped again: the whole hand. The kinds are the game's
// own: a follower's ATTACKS (its basic, second and Ultimate), its MOVE and BLOCK, the cube's CLASS cards, and a tactic card's type (MODIFY, ACTION, ACT TWICE, TEAM, RESONANCE: js/decks.js
// tacticType). AND ENERGY (the owner, 2026-12-26, asked whether to show the bank's energy as cards in the hand again: "Yes, add an energy bracket"): a card for each energy in the bank, the
// game's own energy cards (js/cardbattle.js, hidden from the fan since 2026-12-20), dragged onto a follower as the bank's are; the bank on your tile stays. The sets' order and the names
// MOVE · BLOCK and CLASS are the agent's, PROVISIONAL.
const UNI_SETS = ["setup", "attack", "order", "option", "modify", "action", "twice", "team", "direct", "resonance", "energy", "other"];   /* (direct: DIRECT cards, 2026-12-27, js/decks.js) */
let _uniHandCat = null, _uniHandWho = null;
function uniHandCatOf(c) {
    const k = c.dataset ? c.dataset.kind || "" : ""; if (c.classList.contains("cf-own")) return k === "basic" || k === "move" || k === "ult" ? "attack" : k === "option" ? "option" : "order";
    if (k === "energy") return "energy"; const t = k === "chance" && typeof tacticType === "function" ? tacticType(c.dataset.id) : k === "team" ? (typeof tacticType === "function" && tacticType(c.dataset.id) === "direct" ? "direct" : "team") : k === "block" ? "modify" : null; return t && UNI_SETS.indexOf(t) >= 0 ? t : "other";
}
function _uniSetName(key, cards) {
    if (key === "attack") return "ATTACKS"; if (key === "option") return "CLASS"; if (key === "other") return "OTHER"; if (key === "energy") return "ENERGY";
    if (key === "order") { const ks = cards.map(c => c.dataset.kind), mv = ks.indexOf("walk") >= 0, bl = ks.some(x => x !== "walk"); return mv && bl ? "MOVE \u00b7 BLOCK" : mv ? "MOVE" : "BLOCK"; }
    return typeof TACTIC_TYPE_WORDS !== "undefined" && TACTIC_TYPE_WORDS[key] ? TACTIC_TYPE_WORDS[key] : key.toUpperCase();
}
function uniHandSort(el, who) {   // (js/cardfan.js _cfBuild, the fan made anew: the cards put in their sets' order; a set open, the others taken out)
    if (who !== _uniHandWho) { _uniHandWho = who; _uniHandCat = null; }   // (another's cards: the whole hand)
    const cards = [...el.children].filter(c => c.classList && c.classList.contains("cf-card") && !c.classList.contains("cf-mt") && !c.classList.contains("cf-flip")), by = new Map();
    for (const c of cards) { c._unCat = uniHandCatOf(c); if (!by.has(c._unCat)) by.set(c._unCat, []); by.get(c._unCat).push(c); }
    const keys = UNI_SETS.filter(k => by.has(k)); el._unSets = keys.map(k => ({ key: k, name: _uniSetName(k, by.get(k)), n: by.get(k).length }));
    if (_uniHandCat && !by.has(_uniHandCat)) _uniHandCat = null; if (keys.length < 2) _uniHandCat = null;   // (one set: nothing to open)
    for (const k of keys) for (const c of by.get(k)) { if (_uniHandCat && k !== _uniHandCat) c.remove(); else el.appendChild(c); }
}
function uniHandSet(key) { _uniHandCat = key && key !== _uniHandCat ? key : null; if (_uniHandCat && typeof circuitTutorialLessonSet === "function") circuitTutorialLessonSet(_uniHandCat);   /* (THE CIRCUIT'S TUTORIAL: battle 2's lesson of the sets) */ if (typeof _cf !== "undefined" && _cf) { _cf.key = ""; _cf.up = null; } if (typeof _cbRefresh === "function") _cbRefresh(); return _uniHandCat; }
function uniHandBrackets(el, cs, cw, top, x0, low) {   // (js/cardfan.js _cfLayout: the cards placed; a bracket over each run of a set, kept by its set's name, not made anew each time)
    const sets = el._unSets || [], have = new Map(); for (const b of el.querySelectorAll(".un-brk")) have.set(b.getAttribute("data-set"), b);
    const runs = []; for (const c of cs) { if (!c._unCat) continue; const r = runs[runs.length - 1]; if (r && r.key === c._unCat) r.cards.push(c); else runs.push({ key: c._unCat, cards: [c] }); }
    const show = !low && sets.length >= 2, used = new Set(), y = Math.round(top - 44);   // (over the tab of a card with its order, game.html; 52 while a row of DISCARD crosses stood over the hand)
    const mk = key => { let b = have.get(key); if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "un-brk"; b.setAttribute("data-set", key); b.innerHTML = "<b></b><i></i>";
            b.addEventListener("pointerdown", ev => ev.stopPropagation()); b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); uniHandSet(key); }); el.appendChild(b); have.set(key, b); } used.add(key); return b; };
    if (show) { runs.forEach((r, i) => { const S = sets.find(s => s.key === r.key); if (!S) return; const nx = runs[i + 1], l = r.cards[0]._unMx - cw / 2 + 4, rt = Math.min(_uniFoeEdge(y) - 6, nx ? nx.cards[0]._unMx - cw / 2 - 5 : r.cards[r.cards.length - 1]._unMx + cw / 2 - 4); if (rt - l < 30 && _uniFoePop) return; const b = mk(r.key);   // (one under an enemy's card, on a short screen: as much of it as shows)
            b.className = "un-brk" + (_uniHandCat === r.key ? " open" : ""); b.style.left = Math.round(l) + "px"; b.style.width = Math.max(30, Math.round(rt - l)) + "px"; b.style.top = y + "px"; b.firstChild.textContent = S.name; b.lastChild.textContent = _uniHandCat === r.key ? "\u2715" : String(S.n);
            b.setAttribute("aria-label", _uniHandCat === r.key ? "Show the whole hand" : "Show only " + S.name.toLowerCase()); });
        if (_uniHandCat) { let x = Math.round(x0 + 4); for (const S of sets) { if (S.key === _uniHandCat) continue; const b = mk(S.key); b.className = "un-brk stub"; b.style.left = x + "px"; b.style.width = ""; b.style.top = (y - 22) + "px"; b.firstChild.textContent = S.name; b.lastChild.textContent = String(S.n);
                b.setAttribute("aria-label", "Show only " + S.name.toLowerCase()); x += Math.round(S.name.length * 7.2 + 40); } } }   // (the other sets: small names over it, a tap opens one instead)
    for (const [k, b] of have) if (!used.has(k)) b.remove();
}
// A PICKED CREATURE'S CARDS, TWO WAYS TO SEE THEM (the owner, 2027-01-01, of four drawings of a hand of eleven squeezed into one row: the side stack and the two rows both circled, "SWITCH VIEWER"; the interview:
// SWITCH changes "the layout", and a new player sees the "Side stack" first; docs/UI-STYLE.md, the battle hand): with one of yours picked, its own cards (attacks, BLOCK, MOVE) and your deck's stand apart.
//   SIDE   its own open in a row and whole, your deck's a small stack at the right, each one's top in sight; a tap on the stack, or on its name, and the two trade places (_uniStackOpen); a card of the
//          stack can also be dragged straight from it
//   ROWS   its own in front, your deck's in a row behind, their tops over them; a tap raises one, as ever
// SWITCH, over the row's first card, changes from one to the other, and the last one used is kept (UNI_VIEW.key): a picture with no word, two cards trading places, in UNDO's and END TURN's steel (the owner, 2027-01-01,
// of a teal tag that said SWITCH: "make it just an icon and make it recognizable"; design/battle/attack-emblems/scenes.py switch). The sets' brackets are not over them (they stand over a hand with nobody picked).
// The sizes are the agent's, PROVISIONAL
const UNI_VIEW = { key: "conduit_fp_handview", least: 3, foot: 8, share: 0.36, sink: 0.34, back: 0.88, over: 0.06, stack: 0.44, step: 36, room: 0.33, gap: 16, sw: 60, top: 26, sinkFoe: 0.2, clear: 10 };   // (sinkFoe, clear: with an enemy's card open, how much of a back card is in sight, and the room kept under that card; least: own cards for the two to part; foot: under the cards; share: the two rows' height, of the screen's; sink: of a back card, in sight; over: a card over the next at most, of its width, before they get smaller; stack, step, room: the stack's size, the step between its cards at most, its height at most, of the screen's; sw: SWITCH, its picture's size, over the first card)
let _uniView = null, _uniStackOpen = false, _uniStackWho;
function uniHandView() { if (_uniView === null) { let v = null; try { v = localStorage.getItem(UNI_VIEW.key); } catch (e) {} _uniView = v === "rows" ? "rows" : "side"; } return _uniView; }
function uniHandSwitch(to) { const v = to === "side" || to === "rows" ? to : uniHandView() === "side" ? "rows" : "side"; _uniView = v; _uniStackOpen = false; try { localStorage.setItem(UNI_VIEW.key, v); } catch (e) {} if (typeof _cf !== "undefined" && _cf) _cf.up = null; if (typeof circuitTutorialLessonSet === "function") circuitTutorialLessonSet(v); _uniHandLay(); return v; }
function uniStackSwap(open) { _uniStackOpen = open === undefined ? !_uniStackOpen : !!open; if (typeof _cf !== "undefined" && _cf) _cf.up = null; if (typeof circuitTutorialLessonSet === "function") circuitTutorialLessonSet("stack"); _uniHandLay(); return _uniStackOpen; }
function uniHandSplit(cs) {   // (js/cardfan.js _cfLayout) { own, deck, view } while a creature's cards and your deck's are both in the hand; else null
    if (_uniHandCat) return null; const own = cs.filter(c => c.classList.contains("cf-own")), deck = cs.filter(c => !c.classList.contains("cf-own")); if (own.length < UNI_VIEW.least || !deck.length || cs.some(c => c._cfKey === "flip")) return null;
    if (_uniStackWho !== _cf.who) { _uniStackWho = _cf.who; _uniStackOpen = false; }   // (another's cards: its own open first)
    return { own, deck, view: uniHandView(), ask: deck.some(c => c.querySelector(".cf-dull.burn")) };   // (ask: a card played asks for one of your deck's cards, to burn, ice, give, discard or forge: those come to the front by themselves, whole, in either layout, till it is picked)
}
function _uniHandCap(H, foot) { const e = _uniFoePop && _uniFoePop.el; return e && e.isConnected && e._unFoot ? Math.max(H * 0.2, foot - e._unFoot - UNI_VIEW.clear) : Infinity; }   // (an enemy's card stands over the hand's right: the hand no higher than its foot, the card's own height never changed)
function uniHandPlace(el, S, B) {   // B: { x0, x1, W, H, sc, D, peek }: the cards' places; the names over them
    const F = CARD_FAN, V = UNI_VIEW, side = S.view === "side", front = S.ask || (side && _uniStackOpen) ? S.deck : S.own, rest = front === S.own ? S.deck : S.own, foot = B.H - V.foot, fit = (w, n) => w / (F.w * (1 + (n - 1) * (1 - V.over))), cap = _uniHandCap(B.H, foot), tall = Math.min(B.H * V.share, cap), sink = tall < B.H * V.share ? V.sinkFoe : V.sink;
    const rowsS = Math.max(0.5, Math.min(B.sc, tall / (F.h * (1 + sink * V.back)), fit(B.x1 - B.x0, Math.max(front.length, 5)))), rowsTop = foot - F.h * rowsS * (1 + sink * V.back);
    const ks = Math.min(V.stack, B.sc * 0.6), sw = F.w * ks, x1 = side ? B.x1 - sw - V.gap : B.x1, av = x1 - B.x0, fs = side ? Math.max(0.5, Math.min(B.sc, fit(av, Math.max(front.length, 5)))) : rowsS;
    const put = (c, i, x, ft, s, z) => { const low = !!B.D && !_cfKeep(c, B.D), up = !low && !!_cf.up && c._cfKey === _cf.up, k = up ? Math.max(s, B.sc) * F.up : s, mx = up ? Math.max(F.w * k / 2 + 8, Math.min(x, B.W - F.w * k / 2 - 8)) : x, f = low ? B.H - B.peek + F.h * k : up ? B.H - F.raise : ft;
        c.style.transform = "translate(" + Math.round(mx - F.w / 2) + "px," + Math.round(f - F.h) + "px) scale(" + k.toFixed(3) + ")"; c.style.zIndex = String(up ? 60 : z + i); c.classList.toggle("cf-up", up); c._unMx = mx; c._unK = k; };
    const row = (L, s, ft, z) => { const w = F.w * s, n = L.length, st = n > 1 ? Math.min(w + 8, (av - w) / (n - 1)) : 0; L.forEach((c, i) => { c.classList.remove("cf-stk"); put(c, i, B.x0 + w / 2 + i * st, ft, s, z); }); };
    if (side) { const n = rest.length, h = F.h * ks, st = n > 1 ? Math.max(0, Math.min(V.step, (Math.min(B.H * V.room, cap - V.top) - h) / (n - 1))) : 0; row(front, fs, foot, 20); rest.forEach((c, i) => { c.classList.add("cf-stk"); put(c, i, B.x1 - sw / 2, foot - (n - 1 - i) * st, ks, 30); });
        _uniViewTag(el, "stk", !B.D, B.x1 - sw, foot - h - (n - 1) * st - V.top, sw, (rest === S.deck ? "YOUR DECK " : "ITS CARDS ") + n, rest === S.deck ? "Open your deck's cards" : "Open its own cards"); }
    else { row(rest, rowsS * V.back, rowsTop + F.h * rowsS * V.back, 10); row(front, rowsS, foot, 30); _uniViewTag(el, "stk", false); }
    if (el.classList) el.classList.toggle("cf-tight", true); _uniViewTag(el, "sw", !B.D, B.x0 - 4, (side ? foot - F.h * fs : rowsTop) - V.sw, 0, "SWITCH", side ? "Switch your cards to two rows" : "Switch your cards to a row and a stack");
}
function uniHandWhole(el, cs) { for (const c of cs) if (c.classList && c.classList.contains("cf-stk")) c.classList.remove("cf-stk"); _uniViewTag(el, "stk", false); _uniViewTag(el, "sw", false); }   // (nobody picked: one row, as ever)
function _uniViewTag(el, k, on, x, y, w, word, say) {
    let b = el.querySelector(":scope > .un-vw." + k); if (!on) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "un-vw " + k; b.innerHTML = k === "sw" ? '<i aria-hidden="true"' + (typeof attackEmblemSrc === "function" ? ' style="background-image:url(\'' + attackEmblemSrc("switch") + '\')"' : "") + "></i>" : "<b></b>"; b.addEventListener("pointerdown", ev => ev.stopPropagation());
        b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (k === "sw") uniHandSwitch(); else uniStackSwap(); if (typeof sfx === "function") sfx("tab"); }); el.appendChild(b); }
    const t = b.querySelector("b"); if (t && t.textContent !== word) t.textContent = word; b.title = say; b.setAttribute("aria-label", say); b.style.left = Math.round(x) + "px"; b.style.top = Math.round(y) + "px"; b.style.width = w ? Math.round(w) + "px" : "";
}
// THE ENERGY BANK AS STORAGE, on your tile's strip (the owner, 2026-12-26: "the energy bank is for storing your energy. That way you can draw more cards if there's no space in your hand";
// js/cardbattle.js cardBattleStore): the strip along your tile's top edge is the bank: a gem for each energy stored, an empty cell for each place left, its count and its most (your Instinct
// level) at its end. An energy card of your hand let go on it is stored; a gem of it dragged onto a follower is given, and let go over the hand it comes back (js/cardbattle.js _cbDragEnd).
// It is lit while an energy card of the hand is held. The piles main shows in this piece (2026-11-17vc) are your tile's DECK and DISC chips here.
// THE HAND'S ENERGY FLIES UP TO YOUR BANK AND CLICKS IN (the owner, 2026-12-27: "Whenever you end your turn with energy in your hand, make a little animation where the energy is sent up to your
// bank"; then, shown sparks that flew to where the bank had stood: "make it to where the energy goes to the bank and a player tile, not nothing. It needs to visibly show, like clicking into the
// energy bank"; js/cardbattle.js _cbEndStore, `_cb.bankFly`). As you END TURN your tile and its bank STAY UP (js/cardfan.js cardFanSync asks uniBankFlyHold) till the last energy is in: a spark of
// each energy's colour leaves where its card stood in your hand, lands on its own place in the bank, and its gem clicks in there as it lands, one after another; then your tile is put away as
// the round plays out. Where the cards stood is read once, as END TURN is taken (uniBankFlyNote). A player who asked for less motion (prefers-reduced-motion) gets no spark and no wait: the gems
// are simply there. The look and the timing (UNI_FLY): THE AGENT'S, PROVISIONAL.
const UNI_FLY = { fly: 620, gap: 130, click: 400, rest: 260 };   // ms: a spark's flight; between two sparks; a gem's click; the tile's rest after the last one
let _uniFlyFrom = [], _uniFlyRec = null, _uniFlyUntil = 0;
function _uniNow() { return typeof performance !== "undefined" && performance && typeof performance.now === "function" ? performance.now() : Date.now(); }
function _uniFlyCalm() { return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
function uniBankFlyNote() {
    _uniFlyFrom = []; _uniFlyUntil = 0; try { if (typeof uniformOn !== "function" || !uniformOn() || typeof _cf === "undefined" || !_cf || !_cf.el || _uniFlyCalm()) return;
        for (const e of _cf.el.querySelectorAll('[data-kind="energy"]:not([data-from="bank"])')) { const r = e.getBoundingClientRect(); if (r.width > 0) _uniFlyFrom.push([r.left + r.width / 2, r.top + r.height / 2]); }
        if (_uniFlyFrom.length) _uniFlyUntil = _uniNow() + UNI_FLY.fly + UNI_FLY.gap * _uniFlyFrom.length + UNI_FLY.click + UNI_FLY.rest; } catch (e) { _uniFlyFrom = []; _uniFlyUntil = 0; }
}
function uniBankFlyHold() { return _uniFlyUntil > 0 && _uniNow() < _uniFlyUntil; }   // your tile stays up while the energy is on its way (js/cardfan.js cardFanSync)
function _uniBankFly() {
    const F = typeof _cb !== "undefined" && _cb ? _cb.bankFly : null; if (!F || F === _uniFlyRec) return; _uniFlyRec = F;
    if (!uniBankFlyHold() || !_uniFlyFrom.length || typeof document === "undefined" || !document.body) return;
    const B = typeof cardFanBank === "function" ? cardFanBank() : null, gems = B && typeof B.querySelectorAll === "function" ? [...B.querySelectorAll(".cbk-orb.un-new")] : [], br = B && typeof B.getBoundingClientRect === "function" ? B.getBoundingClientRect() : null; if (!br) return;
    F.els.forEach((el, i) => { const from = _uniFlyFrom[i]; if (!from) return; const tr = gems[i] && gems[i].getBoundingClientRect(), to = tr && tr.width > 0 ? [tr.left + tr.width / 2, tr.top + tr.height / 2] : [br.left + 18 + i * 26, br.top + br.height / 2];
        const g = document.createElement("i"); g.className = "un-fly"; g.style.setProperty("--k", _cfBankCol(el)); g.style.left = from[0] + "px"; g.style.top = from[1] + "px"; document.body.appendChild(g);
        const dx = to[0] - from[0], dy = to[1] - from[1], gone = () => { if (g.parentNode) g.parentNode.removeChild(g); };
        if (typeof g.animate !== "function") { setTimeout(gone, 60); return; }
        const a = g.animate([{ transform: "translate(-50%,-50%) scale(1.3)", opacity: 1 }, { transform: "translate(calc(-50% + " + dx * 0.45 + "px), calc(-50% + " + (dy * 0.55 - 34) + "px)) scale(1.15)", opacity: 1, offset: 0.5 }, { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.6)", opacity: 1 }], { duration: UNI_FLY.fly, delay: i * UNI_FLY.gap, easing: "cubic-bezier(.35,.1,.3,1)", fill: "both" });
        a.onfinish = gone; setTimeout(gone, UNI_FLY.fly + i * UNI_FLY.gap + 900); });
}
function _uniStore() {
    const B = typeof cardFanBank === "function" ? cardFanBank() : null; if (!B || !B.classList) return; const S = typeof cardBattleStore === "function" ? cardBattleStore() : null, on = !!S && S.on; B.classList.toggle("un-st", on);
    let box = B.querySelector(":scope > .un-store"); if (!on) { if (box) box.remove(); return; } if (B.hidden) B.hidden = false;
    if (!box) { box = document.createElement("div"); box.className = "un-store"; B.appendChild(box); box._k = ""; }
    const yours = typeof _cb !== "undefined" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing, drag = (typeof _cbDrag !== "undefined" && !!_cbDrag && _cbDrag.kind === "energy" && !_cbDrag.bank) || (!!_uniGem && !!_uniGem.lifted);   /* (a follower's gem lifted off its row, on its way here too) */
    B.classList.toggle("un-drop", drag && S.room > 0); B.classList.toggle("un-full", drag && S.room < 1); B.classList.toggle("yours", yours && S.energy.length > 0);
    const F = typeof _cb !== "undefined" && _cb ? _cb.bankFly : null, pop = F && uniBankFlyHold() ? Math.min(F.els.length, S.energy.length) : 0;   // (the energy your END TURN is sending up: each gem clicks in as its spark lands, _uniBankFly)
    const key = S.energy.join() + "|" + S.cap + "|" + (yours ? 1 : 0) + "|" + (pop ? "f" + F.id : ""); if (box._k === key) return; box._k = key;
    box.innerHTML = '<div class="cbk-orbit">' + S.energy.map((el, i) => '<i class="cbk-orb' + _cfDuo(el).cls + (yours ? " ready" : "") + (i >= S.energy.length - pop ? " un-new" : "") + '" data-kind="energy" data-from="bank" data-id="' + _cfEsc(el) + '" style="--k:' + _cfBankCol(el) + _cfDuo(el).css + (i >= S.energy.length - pop ? ";animation-delay:" + (UNI_FLY.fly + (i - (S.energy.length - pop)) * UNI_FLY.gap - 30) + "ms" : "") + '" title="' + _cfEsc((typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY, stored: drag it onto a follower, or back to your hand") + '">' + _cfBankIcon(el, 13) + "</i>").join("")
        + '<i class="cbk-slot" aria-hidden="true"></i>'.repeat(Math.max(0, S.cap - S.energy.length)) + '</div><b class="cbk-cap"><b>' + S.energy.length + "/" + S.cap + "</b><small>BANK</small></b>";
    B.setAttribute("aria-label", "Energy bank: " + S.energy.length + " of " + S.cap + " stored");
}
// ON ICE (the owner, 2026-12-26: "build Ice"; js/cardburn.js): the card you set aside, a frosted strip over your bank's, the bank's size: its name, the rounds it has waited, and what a tap does (from the next round on
// it comes back to your hand). While a card is being picked for it, the strip asks for it, and a tap on it means none. Nothing on ice: no strip. The look the agent's, PROVISIONAL
function _uniIce(you) {
    const c = typeof cardIce === "function" ? cardIce(_cb) : null, trade = typeof cardTradePicking === "function" && !!cardTradePicking(), back = !trade && typeof cardPicking === "function" ? cardPicking() : null, pick = trade || !!back || (typeof cardIcePicking === "function" && cardIcePicking()); let b = you.querySelector(":scope > .un-ice");
    if (typeof freezeSync === "function") { freezeSync(you, pick); if (!pick) { if (b) b.remove(); return; } }   // (FREEZE, 2027-01-01, js/freeze.js: the cards on ice stand in the ice over your bank, each joined to the ICE energy that holds it; the strip only asks now)
    if (!c && !pick) { if (b) b.remove(); return; } if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "un-ice"; b._k = ""; b.addEventListener("pointerdown", ev => ev.stopPropagation());
        b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (cardTradePicking()) cardTradeNone(); else if (cardPicking()) { if (cardFanPileOpen()) _cfPileClose(); else _cfPileOpen(); return; } else if (cardIcePicking()) cardIceNone(); else cardIceTake(); if (typeof _cf !== "undefined" && _cf) { _cf.key = ""; _cf.up = null; } if (typeof cardBattleScreen === "function") cardBattleScreen(); }); you.appendChild(b); }
    const more = typeof cardIceN === "function" ? Math.max(0, cardIceN(_cb) - 1) : 0;   /* (more than one on ice, with ICE creatures: the oldest is named, the rest counted; a tap takes the oldest) */
    const n = cardIceWaited(_cb), why = c ? cardIceTakeWhy() : "", key = [pick, trade, c && c.id, n, why, more, back ? back.name + back.n + ":" + back.marks.length : ""].join("|"); if (back && back.fresh && typeof _cfPileOpen === "function" && !cardFanPileOpen()) _cfPileOpen();   /* (A RECYCLE YOU PICK: the pile opens by itself, once) */ if (b._k === key) return; b._k = key; const nm = c ? _cbDullName(c.kind, c.id) + (more ? " +" + more : "") : "";
    b.classList.toggle("pick", pick); b.classList.toggle("ready", !pick && !why); const say = back ? (back.marks.length ? back.marks.length + " MARKED \u00b7 " : "") + "TAP TO OPEN" : pick ? "TAP HERE FOR NONE" : !why ? "TAP TO TAKE IT BACK" : why === "ONLY WHILE YOU PLAN" ? "ON ICE" : why;
    b.innerHTML = '<i class="un-icei">' + (typeof iconSVG === "function" ? iconSVG(trade || back ? "draw" : "ice", "#e8faff", 15) : "") + '</i><span><b>' + _cfEsc(trade ? "TRADE: GIVE ONE" : back ? "PUT BACK UP TO " + back.n : pick ? "PUT A CARD ON ICE" : nm) + "</b><small>" + say + "</small></span>" + (pick || !n ? "" : '<em title="Rounds on ice">' + n + "</em>");
    b.setAttribute("aria-label", trade ? "Pick a card to give up for one of your discard pile. Tap here for none" : back ? "Pick up to " + back.n + " cards of your discard pile to put back into your deck. Tap to open it" : pick ? "Pick a card to put on ice. Tap here for none" : nm + ", on ice for " + n + (n === 1 ? " round. " : " rounds. ") + (why || "Tap to take it back"));
}
function _uniHandLay() { if (typeof _cfLayout === "function" && typeof _cf !== "undefined" && _cf && _cf.el) { try { _cfLayout(); } catch (e) {} } }   // (the hand laid out again: a pop-out came or went)
function _uniUnitFill(box, first, u, foe) {
    const P = foe ? _uniFoePop : _uniPop; if (!u || u.dead || !(u.health > 0) || !_uniUnitEl(u, foe)) { if (foe) uniFoeClose(); else uniPopClose(); return; }
    const en = foe ? (typeof circuitEnergyOf === "function" ? circuitEnergyOf(u) : []) : typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(u) : [], fresh = !foe && typeof cardBattleEnergyFresh === "function" ? cardBattleEnergyFresh(u) : [], K = typeof _cfCubs === "function" ? _cfCubs(u, en.length) : { sec: 0, ult: 0 }, pearlAt = typeof habitPearlAt === "function" ? habitPearlAt(u) : -1, enV = en.length + (pearlAt >= 0 ? HABIT.pearl - 1 : 0);   // (enV: what its energy pays for: a MOLLUSK's pearl for 2, drawn two places wide)
    const live = typeof diceLiveFaces === "function" ? diceLiveFaces(u)[0] : null, hp = typeof _cbHpShown === "function" && !foe ? _cbHpShown(u.health) : Math.max(0, Math.round(u.health || 0)), mx = Math.max(1, Math.round(u.maxHealth || 1)), may = !foe && typeof _cfOrbMay === "function" && _cfOrbMay(u);
    let own = []; if (!foe) { try { own = (typeof cardBattleCards === "function" ? cardBattleCards(u) : []).filter(c => c && !c.hand && (c.kind === "basic" || c.kind === "move" || c.kind === "ult")); } catch (e) { own = []; } }
    const key = [hp, mx, typeof habitSig === "function" ? habitSig(u) : "", typeof comboSig === "function" ? comboSig(u) : "", en.join(""), fresh.join(""), !foe && typeof cardBattleLockedAt === "function" ? cardBattleLockedAt(u).join("") : "", K.sec, K.ult, live ? live.face : "", typeof _fxPopSig === "function" ? _fxPopSig(u) : "", may ? 1 : 0, own.map(c => c.kind + (c.ready ? 1 : 0)).join(""), !foe && typeof _cfMayReset === "function" && _cfMayReset(u) ? 1 : 0, !foe && uniSpent(u) ? 1 : 0, P && P.tab ? P.tab : ""].join("|"), blk = _uniUnitEl(u, foe);
    if (blk && blk.classList && !blk.classList.contains("un-sel")) blk.classList.add("un-sel");
    if (!first && P && P.key === key) { const d0 = box.querySelector(".pc-die"); if (d0 && box._unFitH !== d0.offsetHeight) _uniPcFit(box); return; }   // (nothing new to show; its words set again if its panel's size has changed since they were: it is first filled before it has its place)
    if (!first && !foe && uniSlideHeld()) return;   // (a slide under a finger)
    if (P) P.key = key; if (_uniGem) return;   // (a gem held: nothing made anew under the finger)
    const role = u.isFollower || foe ? (u.role === "sniper" || u.role === "camper" ? u.role : "brawler") : null, fam = typeof diceCoreOf === "function" ? diceCoreOf(u).family : "", k = Math.max(0, Math.min(1, hp / mx)), col = u.element && u.element !== "none" && typeof energyColor === "function" ? energyColor(u.element) : "#8fb4ff";
    if (P && P.el && P.el.style) P.el.style.setProperty("--el", col);
    const svg = (d, w) => '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="' + (w || 1.5) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>", gi = (map, k, c, px) => typeof iconSVG === "function" && map && map[k] ? iconSVG(map[k], c, px) : "";
    const HEART = '<path d="M6 10.2C2.6 7.8 1.4 6.2 1.4 4.4A2.4 2.4 0 0 1 6 3.4A2.4 2.4 0 0 1 10.6 4.4C10.6 6.2 9.4 7.8 6 10.2Z" fill="currentColor"/>', elLab = u.element && u.element !== "none" && typeof energyLabel === "function" ? (u.elements || [u.element]).map(energyLabel).join(" \u00b7 ") : "";   // (several at once: the big MUD PUP)
    // A PLAYER CARD (the owner, 2026-12-26, of the card of joined chips: "this is the all the relevant data that I would like to have in a card. Now, please hyper freaking make it look like a NFL
    // roster card sort of vibe with the glass look. It needs to have a real freaking player card in the middle of a battle feel."): the same data, laid out as a sports player card of the game's
    // own (no league's marks): a hero band in its element's colour with speed stripes, its level a big jersey numeral, its picture large and die-cut, breaking out of the card's top; a nameplate
    // across the band's foot with its class and element; a strip of stat cells (HEALTH, ENERGY, 2ND, ULT) in big numerals; its die as the card's headline; WEAK and RESISTS; the energy bar
    // with its marks; a sheen that runs across the glass once as it opens. The layout, the stat cells' choice and the sheen are the agent's, PROVISIONAL.
    // THE PANEL'S WORDS FILL ITS BOX (the owner, 2026-12-26, with the die's words circled: "The way this text fills this box is wrong awkward mostly"): they stand in a layer that leans as the box
    // does, so every line's edge follows the box's edge (the letters upright: two wedges the lines flow between, set to the box's lean once it is laid out, below); their size is by their length, so short words are large and long ones still fit; the lines are evened; the block is centred in the room under
    // the panel's heading. `before`: a line over them (an attack's reach); `html`: the words as HTML, when they are already (an attack's)
    const pcText = (t, before, html) => { const n = String(t || "").length + (before ? 26 : 0), fs = n <= 46 ? [16.5, 20] : n <= 78 ? [15, 18] : n <= 112 ? [13.5, 16.5] : [12.5, 15];   /* (bigger, with the taller panel; brought down below only if they do not fit) */ return '<div class="pc-dp"><i class="pc-wdl"></i><i class="pc-wdr"></i><i class="pc-sp"></i><div class="pc-dtxw">' + (before || "") + (t ? '<p class="pc-dtx" data-fs="' + fs[0] + '" style="font-size:' + fs[0] + "px;line-height:" + fs[1] + 'px">' + (html || _cfEsc(String(t))).replace(/ (\S{1,8})$/, "\u00a0$1") + "</p>" : "") + "</div></div>"; };
    const tab0 = P && P.tab ? P.tab : "die"; let AT = null; if (tab0 !== "die") { try { AT = typeof _erAtks === "function" ? _erAtks(u) : null; } catch (e) { AT = null; } }
    const atk = AT ? (tab0 === "sec" ? AT.second : AT.ult) : null, tab = atk ? tab0 : "die";   // (THE TABS, the owner, 2026-12-26: DIE, 2ND, ULT; an attack it has not: its die)
    const nmLen = String(_cbLogName(u)).length;   // (a long name in a smaller face, on one line: the card's height is fixed)
    let h = (first ? '<i class="pc-sheen" aria-hidden="true"></i>' : "") + '<button type="button" class="un-back" data-un="roster" aria-label="' + (foe ? "Back to its creatures" : "Back to your roster and hand") + '">' + svg('<path d="M10.4 6H2.2M5.6 2.3L1.9 6L5.6 9.7"/>', 1.9) + "<b>" + (foe ? "VIEW" : "SELECT") + "<br>ANOTHER</b></button>" + '<div class="pc-hero"><i class="pc-band" aria-hidden="true"></i><span class="pc-lv"><small>LV</small><b>' + (u.level || 1) + '</b></span><span class="pc-port"><b></b></span>';
    h += '<span class="pc-emb">' + '<button type="button" class="un-pc-eb" data-un="info" aria-label="Its sheet">' + svg('<path d="M6 5.4V8.6M6 3.3V3.4"/><circle cx="6" cy="6" r="4.6"/>', 1.4) + '</button><button type="button" class="un-pc-eb" data-un="die" aria-label="Its die"></button>' + "</span>";
    h += '</div><div class="pc-plate"><b class="pc-nm" style="font-size:' + (nmLen <= 11 ? 20 : nmLen <= 14 ? 17 : nmLen <= 18 ? 14.5 : 12.5) + 'px">' + _cfEsc(_cbLogName(u)) + '</b><span class="pc-chips">' + (role && !u.mudpup ? '<i class="pc-chip cls">' + gi(typeof CLASS_ICON !== "undefined" ? CLASS_ICON : null, role, "#ffffff", 11) + "<em>" + _cfEsc(typeof roleLabel === "function" ? roleLabel(role) : role) + "</em></i>" : "") + (elLab ? '<i class="pc-chip el">' + gi(typeof ELEMENT_ICON !== "undefined" ? ELEMENT_ICON : null, u.element, "#ffffff", 11) + "<em>" + _cfEsc(elLab) + "</em></i>" : "") + "</span></div>";
    h += '<div class="pc-stats"><span class="pc-st hp' + (foe ? " foe" : k > CF_PLATE.mid ? "" : k > CF_PLATE.low ? " mid" : " low") + '"><small><i class="pc-ic">' + svg(HEART) + '</i>HEALTH</small><b>' + hp + "</b><i>/" + mx + '</i><u class="pc-bar"><u style="width:' + Math.round(k * 100) + '%"></u></u></span><button type="button" class="pc-st pc-tab' + (tab === "die" ? " sel" : "") + '" data-tab="die" aria-label="Its die"><small>DIE</small><b class="pc-tdie"></b></button><button type="button" class="pc-st pc-tab' + (tab === "sec" ? " sel" : "") + (K.sec > 0 && enV >= K.sec ? " on" : "") + '" data-tab="sec" aria-label="Its second attack"><small>2ND</small><b>' + (K.sec > 0 ? K.sec : "\u2013") + '</b></button><button type="button" class="pc-st pc-tab' + (tab === "ult" ? " sel" : "") + (K.ult > 0 && enV >= K.ult ? " on" : "") + '" data-tab="ult" aria-label="Its Ultimate"><small>ULT</small><b>' + (K.ult > 0 ? K.ult : "\u2013") + "</b></button></div>";
    if (!foe && typeof _cfMayReset === "function" && _cfMayReset(u) && !uniSpent(u)) h += '<button type="button" class="un-undo" aria-label="Undo all of ' + _cfEsc(_ulTitle(_cbLogName(u))) + '\'s turn">' + uniUndoFace() + "</button>";
    if (!atk) {
        // WHAT IS ON IT, ONE TILE EACH, IN THE CARD (the owner, 2026-12-26, of the pane of effects that stood beside it, an arrow drawn from each of its tiles to this panel: "this little simplified effects
        // tabs to be inside of this new player or creature roster card"): js/effectmarks.js fxRows: its die's face first, then each card on it, then what has been done to an enemy; each with its picture, its
        // symbols and its words in full. The tiles share the panel and fill it, their words as large as fit (_uniPcFit); more than fit are drawn up with a finger, the card's size the same
        const rows = typeof fxRows === "function" ? fxRows(u, true) : "";
        h += '<div class="pc-die pc-onit"><div class="pc-tiles">' + (u.mudpup && typeof mudpupRowsHTML === "function" ? mudpupRowsHTML() + (rows || "") : rows || '<div class="fx-r" style="--c:#8fb4ff"><i class="fx-p" data-die="' + _cfEsc(typeof diceCoreOf === "function" ? diceCoreOf(u).fam.signature : "") + '"></i><div class="fx-w"><b>NO ROLL YET</b></div><p>Its die rolls with everyone\'s from\u00a0round\u00a03.</p></div>') + (typeof comboRowHTML === "function" ? comboRowHTML(u) : "") + (typeof habitRowHTML === "function" ? habitRowHTML(u) : "") + "</div></div>";   // (its species' HABIT under it: js/habits.js)
    } else {   // AN ATTACK'S TAB: how it works and what it does, in the game's own words (js/evolveroom.js _erAtks: its name, its kind of damage, whom it reaches with its shape's icon, what it does), over its picture where it has one
        const tI = t => t && typeof cardIconSvg === "function" ? cardIconSvg("type:" + t) : "", tN = t => typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : String(t).toUpperCase(), tys = tab === "ult" ? (atk.ultTypes || []) : atk.type ? [atk.type] : [];
        const pic = tab === "ult" ? (u.evolved && typeof _erUltPic === "function" ? _erUltPic(u.evolved) : null) : (typeof CARD_BATTLE_ART !== "undefined" && u.evolved && atk.id && CARD_BATTLE_ART[u.evolved + ":" + atk.id] ? (typeof imgSrc === "function" ? imgSrc(CARD_BATTLE_ART[u.evolved + ":" + atk.id]) : CARD_BATTLE_ART[u.evolved + ":" + atk.id]) : null);
        h += '<div class="pc-die pc-atkp">' + (pic ? '<i class="pc-apic" style="background-image:url(&quot;' + _cfEsc(pic) + '&quot;)"></i>' : "") + '<div class="pc-dw"><b class="pc-dn">' + _cfEsc(String(atk.name || "")) + '</b><span class="pc-toks">' + (tys.length ? tys.map(t => '<i class="un-tok">' + tI(t) + _cfEsc(tN(t)) + "</i>").join("") : tab === "ult" && atk.ultTypes ? '<i class="un-tok">NO DAMAGE</i>' : "") + "</span></div>"
            + pcText(String(atk.fx || ""), atk.target ? '<p class="pc-tg">' + (typeof _erShapeIcon === "function" ? _erShapeIcon(atk.shape) : "") + "<span>" + _cfEsc(typeof _erTargetSays === "function" ? _erTargetSays(atk.target) : atk.target) + "</span></p>" : "", atk.fx ? (typeof _erFx === "function" ? _erFx(atk.fx) : _cfEsc(atk.fx)) : "") + "</div>";
    }
    const spent = !foe && uniSpent(u); if (box.classList) box.classList.toggle("un-spent", spent); if (box.parentNode && box.parentNode.classList) box.parentNode.classList.toggle("un-grey", spent);
    h += '<div class="pc-vit">'; if (spent) h += '<div class="pc-slide" role="button" tabindex="0" aria-label="Slide to undo ' + _cfEsc(_ulTitle(_cbLogName(u))) + '\'s turn"><i class="un-fill"></i><span>' + uniSlideWords() + '</span><i class="un-knob"><svg class="un-emb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + UNI_EMB.cbUndo + "</svg></i></div>";
    // ITS WEAKNESSES AND RESISTANCES (the owner, 2026-12-26: "should have in this area somewhere on this window about its weaknesses and resistances"): a floor between its health and its energy:
    // WEAK and RESISTS, each the kinds of hit of its species' row (js/damage.js dmgRow) and the elements of the chart (js/elements.js: weak to those that beat its element, resisting those it
    // beats), as icons; an element not in the game yet is left out. Icons alone: the agent's, PROVISIONAL (their names are on its INFO sheet)
    if (!spent) { const row = typeof dmgRow === "function" ? dmgRow(u) : null, EI = typeof ELEMENT_ICON !== "undefined" ? ELEMENT_ICON : {}, el = u.element && u.element !== "none" ? u.element : null, has = e => !!EI[e] && e !== "none";
      const many = u.elements && typeof elementsNet === "function" ? Object.keys(ELEMENT_BEATS).filter(has) : null, wkE = many ? many.filter(e => elementsNet(e, u.elements) > 0) : el && typeof ELEMENT_BEATEN_BY !== "undefined" ? (ELEMENT_BEATEN_BY[el] || []).filter(has) : [], rsE = many ? many.filter(e => elementsNet(e, u.elements) < 0) : el && typeof ELEMENT_BEATS !== "undefined" ? (ELEMENT_BEATS[el] || []).filter(has) : [];
      const ty = L => (L || []).map(t => '<i class="pc-wi ty" data-w="' + t + '" title="' + _cfEsc(tyNm0(t)) + '">' + (typeof cardIconSvg === "function" ? cardIconSvg("type:" + t) : "") + "</i>").join(""), tyNm0 = t => typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : String(t).toUpperCase();
      const es = L => L.map(e => '<i class="pc-wi el" data-w="' + e + '" title="' + _cfEsc(typeof energyLabel === "function" ? energyLabel(e) : e) + '">' + (typeof iconSVG === "function" ? iconSVG(EI[e], typeof energyColor === "function" ? energyColor(e) : "#fff", 12) : "") + "</i>").join("");
      const wk = ty(row && row.weak) + es(wkE), rs = ty(row && (row.resist || []).concat(row.immune || [])) + es(rsE);
      h += '<div class="pc-wr"><span class="pc-wk"><em>WEAK</em>' + (wk || "<small>\u2013</small>") + '</span><span class="pc-rs"><em>RESISTS</em>' + (rs || "<small>\u2013</small>") + "</span></div>"; }
    // ONE ENERGY BAR (the owner, 2026-12-26, of the bar of three attack boxes at the card's foot: "we don't need information about the whole bottom bar. I don't like that. It should have one bar
    // that has marks at what point it gets the gets to use the move, and it should also, this bar should also be for how much energy they have."): a track of cells as long as its Ultimate's
    // price (longer when it holds more); a cell an energy it holds, its own gem (yours held and slid to change which pays first), or an empty place; a mark under the track at each attack's
    // price (a Mage's basic hit's too), gold once it holds that much
    // EACH MARK SHOWS WHAT TYPE OF ATTACK IT IS (the owner, 2026-12-26: "the certain marks on the energy level bar should show what type of attack it is"): its damage type's icon (js/damage.js
    // dmgFormType, dmgUltTypes; js/cardicons.js), its first attack's too, at the bar's start (or at a Mage's price)
    const tyOf = w => { try { if (w === "ult") { const L = typeof dmgUltTypes === "function" ? dmgUltTypes(u && u.evolved) : null; return L && L.length ? L[0] : null; } return typeof dmgFormType === "function" ? dmgFormType(u, w === "basic" ? "main" : "alt") : null; } catch (e) { return null; } };
    const tyIc = t => t && typeof cardIconSvg === "function" ? cardIconSvg("type:" + t) : "", tyNm = t => t ? (typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : String(t).toUpperCase()) : "";
    const costs = [["1ST", typeof cardBattleCost === "function" && !foe ? cardBattleCost(u, "basic") : 0, tyOf("basic")], ["2ND", K.sec, tyOf("move")], ["ULT", K.ult, tyOf("ult")]].filter((c, i) => i === 0 || c[1] > 0), n = Math.max(enV, K.ult || 0, 1), cw = n > 7 ? 17 : 20;
    // (each marker's pill centred on its tick, kept inside the bar and off its neighbours: its place worked out here, its tick drawn at the attack's true price. The first attack's, free, is its type's icon alone at the bar's start)
    const TW = UNI_UNIT.w - 52, pw = c => c[1] <= 0 ? 20 : 26 + c[0].length * 6, mx0 = costs.map(c => Math.max(0, Math.min(TW - pw(c), c[1] / n * TW - pw(c) / 2)));
    for (let q = 1; q < mx0.length; q++) mx0[q] = Math.max(mx0[q], mx0[q - 1] + pw(costs[q - 1]) + 2); for (let q = mx0.length - 1; q >= 0; q--) { mx0[q] = Math.min(mx0[q], (q === mx0.length - 1 ? TW : mx0[q + 1] - 2) - pw(costs[q])); }
    h += '<div class="pc-en"' + (u.mudpup ? ' style="visibility:hidden"' : "") + '><div class="pc-trk" style="--n:' + n + '"><span class="pc-marks">' + (spent ? [] : costs).map((c, q) => '<i class="pc-mk' + (enV >= c[1] ? " on" : "") + (c[1] <= 0 ? " start" : "") + '" data-k="' + c[1] + '" data-t="' + (c[2] || "") + '" style="left:' + Math.round(mx0[q]) + "px;width:" + pw(c) + "px;--tx:" + Math.round(Math.max(1, Math.min(TW - 1, c[1] / n * TW)) - mx0[q]) + 'px" title="' + _cfEsc(c[0] + (c[2] ? ": " + tyNm(c[2]) : "")) + '"><u>' + tyIc(c[2]) + "</u><b>" + c[0] + "</b></i>").join("") + '</span><span class="un-gems' + (may ? " may" : "") + '">';
    const lockd = !foe && typeof cardBattleLockedAt === "function" ? cardBattleLockedAt(u) : [];   // (FULL TANK's starting energy, and energy STUCK on it (ENERGY ON A CREATURE, js/cardbattle.js): a little padlock, it cannot go to the bank)
    for (let k = 0; k < n - (enV - en.length); k++) h += k < en.length ? '<i class="un-gemw' + _cfDuo(en[k]).cls + (k === pearlAt ? " pearl" : "") + (lockd.indexOf(k) >= 0 ? " lock" : "") + (fresh.indexOf(k) >= 0 ? " new" : "") + '" data-n="' + k + '" style="--e:' + _cfBankCol(en[k]) + _cfDuo(en[k]).css + '"><i class="un-gem">' + _cfBankIcon(en[k], 15) + "</i></i>" : '<i class="pc-cell"></i>';
    h += "</span></div></div></div>";
    const up0 = box.querySelector(".pc-tiles"), at0 = up0 ? up0.scrollTop : 0; box.innerHTML = h; { const T = box.querySelector(".pc-tiles"); if (T && typeof fxRowsDie === "function") fxRowsDie(T, u); if (T && typeof habitRowOn === "function") habitRowOn(T, u); box._unUp = at0;
      if (T) T.addEventListener("click", ev => { const r = ev.target && ev.target.closest ? ev.target.closest(".fx-r") : null; if (!r || !(T.classList.contains("brief") || r.classList.contains("lite"))) return; ev.preventDefault(); ev.stopPropagation(); const n = r.querySelector(".fx-w > b").textContent; box._unOpen = box._unOpen === n ? "" : n; box._unUp = 0; _uniPcFit(box); }); }
    { const db = box.querySelector('.un-pc-eb[data-un="die"]'), c2 = document.createElement("canvas"); c2.width = c2.height = 96   /* (the die's picture is drawn 96 across: a smaller canvas cut it off) */; try { if (typeof _diceIcon === "function") _diceIcon(c2.getContext("2d"), u, diceCoreOf(u).fam.signature); } catch (e) {} if (db) db.appendChild(c2);
      const pic = box.querySelector(".pc-port b"); if (pic) { const pc = typeof _drPicture === "function" ? _drPicture(u) : document.createElement("canvas"); pc.className = ""; pic.appendChild(pc); } }
    _uniPcFit(box);
    { const td = box.querySelector(".pc-tdie"), c3 = document.createElement("canvas"); c3.width = c3.height = 96; try { if (typeof _diceIcon === "function") _diceIcon(c3.getContext("2d"), u, live ? live.face : diceCoreOf(u).fam.signature); } catch (e) {} if (td) td.appendChild(c3); }
    for (const t of box.querySelectorAll(".pc-tab")) t.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (!P) return; P.tab = t.getAttribute("data-tab"); P.key = null; _uniUnitFill(box, false, u, foe); });   // (a tab tapped: its panel)
    for (const b of box.querySelectorAll(".un-pc-eb")) b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); const w = b.getAttribute("data-un"); if (w === "info" && typeof unitInfoOpen === "function") unitInfoOpen(u); else if (w === "die" && typeof diceOpenPanel === "function") diceOpenPanel(u); });
    { const bk = box.querySelector(".un-back"); if (bk) bk.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); uniBack(foe); }); }
    { const ub = box.querySelector(".un-undo"); if (ub) ub.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); cardBattleResetUnit(u); if (P) P.key = null; }); }
    { const sl = box.querySelector(".pc-slide"); if (sl) _uniSlideCard(sl, u); }
    if (may) for (const g of box.querySelectorAll(".un-gemw")) g.addEventListener("pointerdown", ev => _uniGemHold(ev, g, u));
}
// THE FOLLOWER PICKED HAS ITS PORTFOLIO OPEN (each frame, uniSync): picked by its tile or in the fight (js/cardbattle.js: the one whose cards are shown, _cbEls.popF), its card opens; another
// picked, it changes; none, or the cube, it is put away. Its tile tapped while it is picked and its card away (put away by hand): the card again (uniPortfolioTap)
let _uniPicked = null;
function _uniPortfolio() {
    // (THE CIRCUIT'S TUTORIAL picks no follower for you: from build 2026-11-17wc to wf its lessons' rounds picked the first of yours, so the cards a lesson names were in sight; the owner,
    // 2026-12-26: "No, the tutorial should not take the follower for you. You get to pick it." **Removed**)
    const E = typeof _cbEls !== "undefined" ? _cbEls : null, you = typeof player !== "undefined" ? player : null, pf = E && E.popF && E.popF !== you && typeof _cbSquad === "function" && _cbSquad().indexOf(E.popF) >= 0 && E.end && E.end._on ? E.popF : null;
    if (pf === _uniPicked) return; _uniPicked = pf;
    if (!pf) { if (_uniPop && /^unit:m/.test(_uniPop.kind)) uniPopClose(); return; }
    const kind = "unit:m" + (_cb.squad || []).indexOf(pf); if (!_uniPop || _uniPop.kind !== kind) uniUnitPop(pf, false);
    if (typeof circuitTutorialLessonPicked === "function") circuitTutorialLessonPicked(pf);   // (THE CIRCUIT'S TUTORIAL, lesson 1: you picked it, js/circuittutorial.js)
}
// THE PANEL'S WORDS, FITTED (docs/UI-STYLE.md; called when the card is filled, and again when its panel's height is not what it was fitted to): the two wedges set to the box's leaning edges at
// the heights the words' room spans, the words' size brought down from their own (data-fs) half a point at a time until they fit, and the block centred in the room
// more tiles than fit: a chip at the panel's foot says how many are under it, gone at the last; a tap on it draws the next up
function _uniTileMore(T) {
    let b = T.parentNode.querySelector(".pc-more"); const say = () => { let n = 0; for (const r of T.querySelectorAll(".fx-r")) if (r.offsetTop + r.offsetHeight > T.scrollTop + T.clientHeight + 6) n++; b.hidden = !n; b.textContent = n + " MORE \u25be"; };
    if (!T.classList.contains("more")) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "pc-more"; T.parentNode.appendChild(b); b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); for (const r of T.querySelectorAll(".fx-r")) if (r.offsetTop + r.offsetHeight > T.scrollTop + T.clientHeight + 6) { T.scrollTop = Math.max(T.scrollTop + 20, Math.min(r.offsetTop, r.offsetTop + r.offsetHeight - T.clientHeight + 24)); break; } say(); }); T.addEventListener("scroll", say, { passive: true }); }
    say();
}
const UNI_TILE = [15, 14, 13, 12.5, 12, 11.5], UNI_BRIEF = [13, 12.5, 12, 11.5];   // (a tile's words, px; when they are short: the agent's)
function _uniPcFit(box) {
    { const T = box.querySelector(".pc-tiles"); if (T) { const H = T.clientHeight; box._unFitH = T.parentNode.offsetHeight; if (H < 20) return; T.classList.remove("more", "brief", "tight");   // (WHAT IS ON IT: the largest words at which every tile shows whole)
        // TOO MUCH TO SAY IN FULL: EVERY TILE IN ITS SHORT FORM (the owner, 2026-12-26: "whenever the amount of information on the card gets too long, you can simplify it. Each of those tabs can be
        // simplified into their simplified jargon"): its name, its symbols and their short words. One tapped says it in full, the others staying short; tapped again, short. The tap, and the
        // chip that counts what even so does not fit (many at once on a short screen), are the agent's, PROVISIONAL
        const fits = S => { for (const fs of S) { T.style.setProperty("--fs", fs + "px"); if (T.scrollHeight <= H + 1) return true; } return false; }, R = [...T.querySelectorAll(".fx-r")]; let more = false, open = null;
        const opened = r => { const on = r.querySelector(".fx-w > b").textContent === box._unOpen; r.classList.toggle("open", on); return on; };
        // (ITS SPECIES' HABIT, always there, gives way first: short before what a card or its die has put on it gets small or short; not a DRONE's FETCH that can be used now, its button stays in sight; the agent's)
        // (since 2027-01-01 its element's COMBO or JOB too, js/combos.js: after the habit; then the two share one line, CHILLS · RETURN, which opens both)
        const co = T.querySelector(".co-r"), hb = T.querySelector(".hb-r"), own = (co ? 1 : 0) + (hb ? 1 : 0), may = !!hb && !hb.querySelector(".hb-go:not(.no)"), some = S => R.length > own && !fits(S);
        const lite = r => { r.classList.add("lite"); T.classList.add("tight"); opened(r); }, join = () => { const on = opened(hb); co.classList.toggle("gone", !on); co.classList.toggle("open", on); hb.classList.toggle("with", !on); hb.querySelector(".fx-w > b").setAttribute("data-with", co.querySelector(".fx-w > b").textContent + " \u00b7 "); };
        for (const r of [co, hb]) if (r) r.classList.remove("lite", "gone", "with"); if (may && some(UNI_TILE.slice(0, 3))) lite(hb); if (co && some(UNI_TILE.slice(0, 5))) { lite(co); if (may) join(); }
        if (!fits(UNI_TILE) && R.length > 1) { T.classList.add("brief"); for (const r of R) { if (opened(r)) open = r; } if (co && may && R.length > own) join(); more = !fits(UNI_BRIEF); }
        T.classList.toggle("more", more); T.scrollTop = open && more ? Math.max(0, open.offsetTop + open.offsetHeight - H + 20) : box._unUp || 0; _uniTileMore(T); return; } }
    const dp = box.querySelector(".pc-dp"), die = box.querySelector(".pc-die"), wl = dp && dp.querySelector(".pc-wdl"), wr = dp && dp.querySelector(".pc-wdr"), sp = dp && dp.querySelector(".pc-sp"), tw = dp && dp.querySelector(".pc-dtxw");
    if (!dp || !die || !wl || !wr) return; const H = die.offsetHeight; box._unFitH = H; if (!H || dp.offsetHeight < 20) return;   // (not laid out yet, or too small to be its real place)
    const t = Math.tan(UNIFORM.lean * Math.PI / 180), y0 = dp.offsetTop, y1 = y0 + dp.offsetHeight, P = 15, xl = yy => Math.max(0, P + (yy - H / 2) * t), xr = yy => Math.max(0, P - (yy - H / 2) * t), px = v => v.toFixed(1) + "px";
    const wL = Math.max(xl(y0), xl(y1)), wR = Math.max(xr(y0), xr(y1)); wl.style.width = px(wL); wl.style.shapeOutside = "polygon(0 0, " + px(xl(y0)) + " 0, " + px(xl(y1)) + " 100%, 0 100%)"; wr.style.width = px(wR); wr.style.shapeOutside = "polygon(" + px(wR - xr(y0)) + " 0, 100% 0, 100% 100%, " + px(wR - xr(y1)) + " 100%)";
    if (!sp || !tw) return; const tx = tw.querySelector(".pc-dtx"); sp.style.height = "0px";
    if (tx) { let fz = parseFloat(tx.getAttribute("data-fs")) || 12; const set = () => { tx.style.fontSize = fz + "px"; tx.style.lineHeight = Math.round(fz * 1.21) + "px"; }; set(); while (tw.offsetHeight > dp.offsetHeight && fz > 9.5) { fz -= 0.5; set(); } }
    sp.style.height = Math.max(0, Math.floor((dp.offsetHeight - tw.offsetHeight) / 2)) + "px";
}
// A CARD'S PRICE IS ITS GEM'S ALONE (the owner, 2026-12-26: "I don't like how the energy requirement on the cards at the top is cluttered, and the X on the card doesn't look like it belongs to the
// card. You need to make that sort of dynamic a little bit easier to read"): js/cardfan.js asks here for the tab over a card's top. What it costs is no tab any more: the number in its gem is
// what the follower picked would pay (a class's card FREE for its class, its price for another), the gem dark with a red rim while it cannot pay; which energy pays is lit as the card is dragged,
// as before (docs/INSTINCT-BATTLES.md §9.36), and said whole in the card's label. A tab stays for what a price is not: NEEDS 2 MORE (on the card risen), ORDER 1 · TAKE BACK, PLACED, why it waits.
// DISCARD is no row of crosses over the hand: it is the risen card's own foot (game.html .cf-dull). The look and NEEDS 2 MORE are the agent's, PROVISIONAL
function uniCardPrice(d, t) {
    const full = String(t || "").trim(), m = /^(?:(\d+)\/)?(\d+) ENERGY(?: \u00b7 .+)?$/.exec(full); if (!m) return _cfTab(full);
    const g = d.querySelector(".fc-cost"), b = g && g.querySelector("b"), n = +m[2]; if (!b) return _cfTab(full);
    b.textContent = n ? String(n) : "FREE"; if (g.classList) g.classList.toggle("free", !n); const p = g.querySelector(".fc-gem polygon"); if (p && n) p.setAttribute("fill", "#ffe733"); g.setAttribute("aria-label", full);
    if (m[1] === undefined) return null; d.classList.add("un-short"); const need = Math.max(1, n - (+m[1])), r = _cfTab("NEEDS " + need + " MORE"); r.classList.add("un-need"); r.setAttribute("aria-label", full); return r;
}
// SELECT ANOTHER (the owner, 2026-12-26: "need a way to back off of a selected creature's [...] tile card and attacks"; then "the roster card pop-up. It needs a way to back out of that and all the selected
// cards. Or viewed cards within that creature's filter"; and of a picture with the empty corner left of the card's foot circled: "Like right here, it should be like view another creature or select another
// or return something easy to understand"): SELECT ANOTHER, an arrow back over the words, in that corner, in place of the small list emblem that did it unseen. One tap: the card is put away,
// your followers' tiles are back, and the hand is yours again, whole, with no card risen and no set open. An enemy's card has VIEW ANOTHER in the like corner, right of its top (clear of the
// creatures on the floor): its other creatures' blocks are back. The two wordings (both the owner's words), the enemy's and the look are the agent's, PROVISIONAL
function uniBack(foe) {
    if (foe) { uniFoeClose(); return; } if (typeof _cb !== "undefined" && typeof player !== "undefined") _cb.popPick = player; uniPopClose(); _uniHandCat = null; if (typeof cubeOpenSet === "function") cubeOpenSet(false);
    if (typeof _cf !== "undefined" && _cf) { _cf.up = null; _cf.key = ""; } if (typeof _cbRefresh === "function") _cbRefresh();
}
function uniPortfolioTap(f) { if (!uniformOn() || !f || f !== _uniPicked) return; const kind = "unit:m" + (_cb.squad || []).indexOf(f); if (!_uniPop || _uniPop.kind !== kind) uniUnitPop(f, false); else uniPopClose(); }
// A GEM HELD AND SLID ALONG ITS ROW (one of yours, in your planning): the others make room, and it is put where it is let go: the order they pay in
let _uniGem = null;
function _uniGemHold(ev, g, f) {
    const row = g.parentNode, all = [...row.querySelectorAll(".un-gemw")], n = all.length, from = +g.getAttribute("data-n"), x0 = ev.clientX, pid = ev.pointerId, step = n > 1 ? all[1].getBoundingClientRect().left - all[0].getBoundingClientRect().left : 26; let to = from, moved = false;
    ev.preventDefault(); ev.stopPropagation(); _uniGem = { f, from };
    const off = () => { window.removeEventListener("pointermove", mv, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true); _uniGem = null; if (_uniPop) _uniPop.key = null; };
    // ONTO YOUR BANK (the owner, 2026-12-27: "you can take any energy from your followers and put it into your bank", "A rule for everyone"): lifted off its row (dragged 18px up or down) the gem
    // follows the finger, the bank's strip lights while it has room, and let go over the strip it is in the bank (js/cardbattle.js cardBattleEnergyBank)
    const y0 = ev.clientY, bank = () => typeof cardFanBank === "function" ? cardFanBank() : null, over = e => { const B = bank(), r = B && typeof B.getBoundingClientRect === "function" ? B.getBoundingClientRect() : null; return !!r && e.clientX >= r.left - 14 && e.clientX <= r.right + 14 && e.clientY >= r.top - 18 && e.clientY <= r.bottom + 18; };
    let lifted = false; const lit = on => { const B = bank(); if (B && B.classList) { const S = typeof cardBattleStore === "function" ? cardBattleStore() : null; const no = typeof cardBattleLockedAt === "function" && cardBattleLockedAt(f).indexOf(from) >= 0; B.classList.toggle("un-drop", !!on && !!S && S.room > 0 && !no); B.classList.toggle("un-full", !!on && !!S && (S.room < 1 || no)); } };   /* (FULL TANK's starting energy is locked: the strip refuses it) */
    const mv = e => { if (pid !== undefined && e.pointerId !== pid) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!moved && Math.abs(dx) < 6 && Math.abs(dy) < 6) return; moved = true; g.classList.add("held"); if (e.preventDefault) e.preventDefault();
        if (!lifted && Math.abs(dy) > 18 && typeof cardBattleStoreOn === "function" && cardBattleStoreOn()) { lifted = true; if (_uniGem) _uniGem.lifted = true; for (const o of all) if (o !== g) o.style.transform = ""; lit(true); }
        if (lifted) { g.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.25)"; g.style.zIndex = "50"; to = from; return; }
        to = Math.max(0, Math.min(n - 1, Math.round(from + dx / step))); g.style.transform = "translateX(" + Math.max(-from * step, Math.min((n - 1 - from) * step, dx)) + "px)";
        for (const o of all) { if (o === g) continue; const i = +o.getAttribute("data-n"); o.style.transform = from < to && i > from && i <= to ? "translateX(" + (-step) + "px)" : to < from && i >= to && i < from ? "translateX(" + step + "px)" : ""; } };
    const up = e => { if (pid !== undefined && e.pointerId !== pid) return; off(); if (lifted) { lit(false); g.style.transform = ""; g.style.zIndex = ""; g.classList.remove("held"); if (e.type === "pointerup" && over(e) && typeof cardBattleEnergyBank === "function") cardBattleEnergyBank(f, from); }
        else if (moved && to !== from && typeof cardBattleEnergyMove === "function" && cardBattleEnergyMove(f, from, to) && typeof sfx === "function") sfx("over"); if (typeof _cf !== "undefined" && _cf) _cf.key = ""; };
    window.addEventListener("pointermove", mv, true); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true);
}
// STEP 4 (the owner, 2026-12-26: "I can move onto a step"): FORFEIT AND END TURN AS EMBLEMS (the interview: "condense those [...] to emblems and then whenever you click it a small pop out appears
// asking you if you want to are you sure and tell him what you're doing"; of END TURN: "If all the moves have been conducted, then the [END TURN] button should expand"). The game's own two
// buttons (js/cardbattle.js #cbRun, #cbEnd), shown as a flag and a play-to-the-bar; a tap opens a small pop-out that says what happens and asks; its yes presses the button as before. END TURN
// with every follower's move made is the whole gold button, and goes straight through. The emblems' drawings and the pop-outs' words are the agent's, PROVISIONAL.
// EACH FOLLOWER'S OWN UNDO (the owner, 2026-12-26: "Undo the energy that went onto a follower", "you undo the first ordered follower"): everything it was given this turn taken back at once, and what
// depended on it (js/cardbattle.js cardBattleResetUnit, _cbBackHung): at its block's side in place of the round refresh arrow, and off its card's side (it was the third of four little emblems, 24 by 19), the
// same arrow and word as the UNDO beside END TURN
// A FOLLOWER WHOSE MOVE IS PICKED (the owner, 2026-12-26: "whenever you finished with a creature, its tile kind of [dulls] out, but it still shows like the elements that you need to see, but then [...]
// it says swipe to undo"; then, a box drawn round the foot of its card with an arrow to the left across it: "Have it right here whenever you've finished picking your move for a character in action
// have it sort of grayed out this entire card and right here have the option be to slide and undo the move"): its card is grey, its health and its energy still in colour, and the foot of it is a
// SLIDE TO UNDO: the knob drawn to the left takes back all it was given this turn (cardBattleResetUnit, and what hung on it). Its tile on the roster is dull the same way and says the same: a finger
// run across it undoes it too. The button beside a tile is for one not finished that has something to take back (energy put on it, a card waiting). THE AGENT'S, PROVISIONAL: the knob, how far it must go, and that its
// weaknesses give the slide their place while it is grey
function uniSpent(f) { return !!f && typeof _cfMayReset === "function" && _cfMayReset(f) && typeof _cbSpent === "function" && _cbSpent(f) && !uniStepLeft(f); }
function uniStepLeft(f) { return typeof gearStep === "function" && gearStep(f) > 0; }   // (a free step still to take, RELAY's: not finished, js/gearpieces.js)
const UNI_SLIDE = { go: 0.62, tile: 84, step: 55, burst: 260 };   // how far along its track the knob must be let go; how far a finger runs across a tile, points; ms between two frames of the flicker; its burst when it is undone
function uniSlideWords() { return '<i class="un-chv" aria-hidden="true"><b></b><b></b><b></b></i>SLIDE TO UNDO'; }
let _uniSlideAt = 0;   // when a finger last moved on a slide; 0: none is
function uniSlideHeld() { return _uniSlideAt > 0 && Date.now() - _uniSlideAt < 5000; }   // a slide under a finger: its tile and its card are not made anew till it is let go (js/cardfan.js cardFanSync too), or the flicker would go with the old one; five seconds still, they are all the same
function _uniSlideDrag(ev, move, done) {   // a finger from where it was put down: move(dx, x) as it goes, done(dx, x) let go (0 when it was taken away)
    const x0 = ev.clientX, pid = ev.pointerId; let dx = 0; _uniSlideAt = Date.now(); const mine = e => pid === undefined || e.pointerId === pid;
    const mv = e => { if (!mine(e)) return; _uniSlideAt = Date.now(); dx = e.clientX - x0; if (e.preventDefault) e.preventDefault(); move(dx, e.clientX); }, end = e => { if (!mine(e)) return; for (const [n, h] of [["pointermove", mv], ["pointerup", end], ["pointercancel", end]]) window.removeEventListener(n, h, true); _uniSlideAt = 0; done(e.type === "pointerup" ? dx : 0, e.clientX); };
    for (const [n, h] of [["pointermove", mv], ["pointerup", end], ["pointercancel", end]]) window.addEventListener(n, h, true);
}
// THE DIGITAL FLICKER (the owner, 2026-12-26: "when you slide to unlock it, the actual tile doesn't move. It actually just like has like a digital flicker effect, I guess, as your finger swipes across
// it"): the tile stays where it is; over what the finger has crossed, bits of picture in its colour, cyan, pink and white break up along lines, thickest under the finger, and the grey itself flickers
// back to its colours, the more the further it has gone. Undone, one burst over the whole of it. Drawn on a small canvas only while a finger is on it (nothing a frame otherwise), some eighteen times a
// second; with REDUCE MOTION a still light under the finger. The bits, colours and timings are the agent's, PROVISIONAL
function _uniFlick(host, grey, col) {
    const cv = document.createElement("canvas"), W = Math.max(1, host.offsetWidth), H = Math.max(1, host.offsetHeight), g = cv.getContext ? cv.getContext("2d") : null, still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; cv.width = W; cv.height = H; cv.className = "un-glitch"; cv.setAttribute("aria-hidden", "true"); host.appendChild(cv);
    const C = [col || "#7ff0ff", "#7ff0ff", "#ff5ad0", "#ffffff"]; let a = 0, b = 0, k = 0, last = 0, id = 0;
    const draw = () => { if (!g) return; const lo = Math.min(a, b), hi = Math.max(a, b), R = Math.random; g.clearRect(0, 0, W, H); if (hi - lo < 1) return;
        g.globalAlpha = 0.3; g.fillStyle = "#04101c"; for (let y = 0; y < H; y += 3) g.fillRect(lo, y, hi - lo, 1);
        if (!still) for (let n = Math.round(H / 5) + 5; n > 0; n--) { const near = R() < 0.6, w = 2 * Math.round(3 + R() * (near ? 13 : 22)), x = near ? b + (a < b ? -1 : 1) * R() * 46 - w / 2 : lo + R() * (hi - lo) - w / 2; g.globalAlpha = 0.25 + R() * (near ? 0.65 : 0.35); g.fillStyle = C[Math.floor(R() * C.length)]; g.fillRect(2 * Math.round(Math.max(lo - 8, Math.min(hi + 8 - w, x)) / 2), 2 * Math.floor(R() * H / 2), w, R() < 0.75 ? 2 : 4); }
        const j = still ? 0 : Math.round(R() * 3); g.globalAlpha = 0.85; g.fillStyle = "#ff5ad0"; g.fillRect(b - 3 - j, 0, 2, H); g.fillStyle = "#7ff0ff"; g.fillRect(b + 2 + j, 0, 2, H); g.globalAlpha = 1; g.fillStyle = "#ffffff"; g.fillRect(b - 1, 0, 3, H); };
    const loop = t => { id = requestAnimationFrame(loop); if (t - last < UNI_SLIDE.step) return; last = t; draw(); if (!still) grey.classList.toggle("un-flick", Math.random() < k); };
    if (typeof requestAnimationFrame === "function") id = requestAnimationFrame(loop);
    return { at(x0, x, p) { a = x0; b = Math.max(0, Math.min(W, x)); k = p >= 1 ? 1 : 0.12 + 0.6 * p; }, off() { if (id && typeof cancelAnimationFrame === "function") cancelAnimationFrame(id); id = 0; cv.remove(); grey.classList.remove("un-flick"); } };
}
function _uniFlickBurst(r, col) { if (typeof sfx === "function") sfx("undo");   // undone: the whole of it breaks up once, over where it stands (its tile or card is made anew under it)
    const at = document.getElementById("cbScreen"); if (!at || !r || !(r.width > 0) || typeof setTimeout !== "function") return; const e = document.createElement("div"), o = at.getBoundingClientRect(); e.className = "un-burst"; e.style.cssText = "left:" + (r.left - o.left) + "px;top:" + (r.top - o.top) + "px;width:" + r.width + "px;height:" + r.height + "px"; at.appendChild(e);
    const F = _uniFlick(e, e, col); F.at(0, r.width, 1); setTimeout(() => { F.off(); e.remove(); }, UNI_SLIDE.burst);
}
function _uniSlideCol(u) { return typeof energyColor === "function" && u && u.element && u.element !== "none" ? energyColor(u.element) : "#7ff0ff"; }
function _uniSlideCard(sl, u) {   // the card's: the knob from the right end to the left, the flicker behind it and the card's grey with it
    const kn = sl.querySelector(".un-knob"), pop = sl.closest(".un-pop"), grey = sl.closest(".un-popin"), go = () => { _uniFlickBurst(pop && pop.getBoundingClientRect(), _uniSlideCol(u)); cardBattleResetUnit(u); if (_uniPop) _uniPop.key = null; if (typeof _cf !== "undefined" && _cf) _cf.key = ""; };
    sl.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } });
    sl.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); const W = sl.clientWidth, far = Math.max(1, W - kn.offsetWidth - 6), at = dx => Math.max(0, Math.min(1, -dx / far)); sl.classList.add("held"); const F = _uniFlick(sl, grey, _uniSlideCol(u));
        _uniSlideDrag(ev, dx => { const k = at(dx); kn.style.transform = "translateX(" + (-k * far).toFixed(1) + "px)"; sl.style.setProperty("--p", k.toFixed(3)); sl.classList.toggle("go", k >= UNI_SLIDE.go); F.at(W - 3, W - 3 - k * far, k); },
            dx => { F.off(); sl.classList.remove("held", "go"); if (at(dx) >= UNI_SLIDE.go) go(); else { kn.style.transform = ""; sl.style.setProperty("--p", "0"); } }); });
}
function uniSlideTile(ev, f, ch, n) {   // a tile of the roster (js/cardfan.js _cfDown): a finger run across it, to either side; it stays where it is; a tap is still a tap (its card)
    const r = ch.getBoundingClientRect(), z = ch.offsetWidth ? r.width / ch.offsetWidth : 1, x0 = (ev.clientX - r.left) / z; let F = null;
    _uniSlideDrag(ev, (dx, x) => { if (!F && Math.abs(dx) < CARD_FAN.tap) return; if (!F) { F = _uniFlick(ch, ch, _uniSlideCol(f)); if (_cf) _cf.dragged = true; } F.at(x0, (x - r.left) / z, Math.min(1, Math.abs(dx) / UNI_SLIDE.tile)); ch.classList.toggle("un-go", Math.abs(dx) >= UNI_SLIDE.tile); },
        dx => { if (!F) return; F.off(); ch.classList.remove("un-go"); setTimeout(() => { if (_cf) _cf.dragged = false; }, 80);   /* (the end of a slide is no tap) */
            if (Math.abs(dx) >= UNI_SLIDE.tile) { _uniFlickBurst(r, _uniSlideCol(f)); if (n === 2) cardBattleResetTile(f, 2); else cardBattleResetUnit(f); if (_cf) _cf.key = ""; } });
}
function uniUndoFace() { return '<svg class="un-emb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + UNI_EMB.cbUndo + "</svg><b>UNDO</b>"; }
const UNI_EMB = { cbRun: '<path d="M6 21V4M6 5H18L15 9.5L18 14H6" fill="rgba(255,255,255,0.25)"/>', cbEnd: '<path d="M5 5L13 12L5 19Z" fill="rgba(255,255,255,0.25)"/><path d="M18 5V19"/>', cbUndo: '<path d="M8.5 4.5L4 9L8.5 13.5"/><path d="M4.5 9H14a5.5 5.5 0 0 1 0 11H9"/>' };
const UNI_ACT = { cbUndo: ["undo", "UNDO"], cbRun: ["surrender", "SURRENDER"], cbEnd: ["endturn", "END TURN"] };   // (the three buttons at the right: picture, word)
function uniMovesLeft() { return typeof _cbSquad === "function" && typeof _cbSpent === "function" ? _cbSquad().filter(f => f && !f.dead && f.health > 0 && (!_cbSpent(f) || uniStepLeft(f))) : []; }   // (your followers that still have a move to make)
// END TURN EMPHASIZED ONLY WHEN NOTHING IS LEFT (the owner, 2026-12-29: "whenever you've completed actions for all your creatures and used up any free or usable cards"; "Not shining but emphasized"): large once every
// creature's move is made AND no card of the hand could still be used; till then (2026-12-26: "If all the moves have been conducted") the moves alone. Usable is what the hand itself shows as usable for a
// creature of yours (js/cardfan.js _cfMayPlay, js/cardburn.js cardWayCould) or, a TEAM card, for the cube. AN ENERGY CARD DOES NOT COUNT (the agent's, PROVISIONAL): at END TURN the hand's energy goes to your bank by itself
let _uniCL = { at: -1e9, n: 0, k: "" };
function uniCardsLeft() {   // how many different cards of the hand could still be used now; reckoned anew when something of it changes, and every second and a half
    const T = typeof _cb !== "undefined" ? _cb.tc : null; if (!T || !T.hand || !T.hand.length || typeof cardBattleCards !== "function" || typeof _cfMayPlay !== "function" || typeof cardBattleMayPlace !== "function" || typeof _cbSquad !== "function") return 0;
    const fr = _cbF(), S = _cbSquad().filter(f => f && _cbAlive(f)), k = [_cb.round, _cb.orders.length, (_cb.tcPlaced || []).length, T.hand.join(), _cb.en ? _cb.en.hand.length : 0, _cb.ashPick ? 1 : 0, S.map(f => _cbEnCount(f)).join()].join("|"); if (k === _uniCL.k && fr >= _uniCL.at && fr - _uniCL.at < 90) return _uniCL.n;
    const ids = new Set(T.hand); ids.delete("shuffle"); ids.delete("block"); const live = (_cb.foes || []).filter(_cbFoeOk), L = S.map(f => [f, cardBattleCards(f)]); let n = 0;
    for (const id of ids) { const C = CARD_CHANCE[id]; if (!C) continue; if (C.team ? L.some(([f, own]) => own.some(c => c.kind === "team" && c.id === id && c.ready)) : L.some(([f, own]) => uniCardCould(f, id, live, own))) { n++; continue; }
        if (!C.team && typeof cardWayCould === "function") for (const [f] of L) if (uniCardCheap(f, id, live)) { n++; break; } }   // (CHEAP: js/cardburn.js)
    _uniCL = { at: fr, n, k }; return n;
}
const _uniCould = (f, id) => (CARD_CHANCE[id].attack ? ["basic", "move", "ult"] : [null]).some(on => cardBattleMayPlace(f, id, on));
function uniCardCould(f, id, live, own) { return _cfMayPlay(f, "chance", id, live, own) && _uniCould(f, id); }   // (this card on that one, asked by the very rules, nothing done)
function uniCardCheap(f, id, live) {   // the same, played CHEAP
    const T = _cb.tc; if (!T || typeof cardWayCould !== "function" || !cardWayCould(f, id, live)) return false; if (!T.way) T.way = {}; const was = T.way[id]; T.way[id] = "cheap"; try { return _uniCould(f, id); } finally { if (was === undefined) delete T.way[id]; else T.way[id] = was; }
}
function uniAllDone() { return !uniMovesLeft().length && !uniCardsLeft(); }
function _uniActsClick(ev) {
    if (!uniformOn()) return; const t = ev.target && ev.target.closest ? ev.target.closest("#cbRun, #cbEnd") : null; if (!t) return;
    if (t._uniGo) { t._uniGo = false; return; }   // (its pop-out's yes: through, as the button always went)
    if (t.id === "cbEnd" && typeof cardSetupYours === "function" && cardSetupYours()) return;   // (SETUP: DONE asks nothing)
    if (t.id === "cbEnd" && typeof cardBattleEndEmpty === "function" && cardBattleEndEmpty()) return;   // (nothing ordered at all: it cannot end, and the banner says what to do first; asked ARE YOU SURE and then refused until 2027-01-02)
    if (t.id === "cbEnd" && !uniMovesLeft().length) return;   // (every move made: END TURN goes straight through)
    ev.preventDefault(); ev.stopPropagation(); uniAsk(t);
}
function uniAsk(btn) {
    const run = btn.id === "cbRun", el = uniPop(run ? "askrun" : "askend", btn, (box, first) => {
        if (!first) return; const I = typeof cardFanRobot === "function" ? cardFanRobot() : null, left = uniMovesLeft().map(f => _ulTitle(_cbLogName(f)));
        const names = left.length > 1 ? left.slice(0, -1).join(", ") + " and " + left[left.length - 1] : left[0] || "";
        const h = document.createElement("div"); h.className = "un-askh"; h.textContent = run ? "SURRENDER THIS BATTLE?" : "END YOUR TURN?";
        const p = document.createElement("div"); p.className = "un-askp"; p.textContent = run ? "The battle ends at once" + (I ? " and " + _ulTitle(I.name) + " wins by forfeit." : ".") : names + (left.length > 1 ? " still have" : " still has") + " a move to make.";
        const row = document.createElement("div"); row.className = "un-askrow"; const yes = document.createElement("button"), no = document.createElement("button"); yes.type = no.type = "button"; yes.className = "un-popbtn yes" + (run ? " bad" : ""); no.className = "un-popbtn"; yes.textContent = run ? "SURRENDER" : "END TURN"; no.textContent = run ? "KEEP FIGHTING" : "KEEP PLAYING";
        yes.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); uniPopClose(); btn._uniGo = true; btn.click(); }); no.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); uniPopClose(); });
        row.appendChild(yes); row.appendChild(no); box.appendChild(h); box.appendChild(p); box.appendChild(row); });
    if (el && typeof btn.getBoundingClientRect === "function") { const b = btn.getBoundingClientRect(), r = el.getBoundingClientRect(); el.style.setProperty("--px", Math.round(b.left + b.width / 2 - r.left) + "px"); }   // (its pin: down to the emblem it asks for)
}
function _uniActs() {
    const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.acts) return;
    if (!E.acts._uni && typeof E.acts.addEventListener === "function") { E.acts._uni = true; E.acts.addEventListener("click", _uniActsClick, true);
        // UNDO (the owner, 2026-12-26: "Whenever you want to undo an action, I don't see that option available"): a third emblem before them, always in its place on your turn, dim when there is nothing to take
        // back; each tap takes back the last thing you did (js/cardbattle.js cardBattleUndo). It has its word under it (the owner had not seen the RESET arrow). Its drawing, word and place are the agent's, PROVISIONAL
        if (typeof cardBattleUndo === "function" && typeof E.acts.insertBefore === "function" && typeof document.createElement === "function") { const u = document.createElement("button"); u.type = "button"; u.id = "cbUndo"; u.textContent = "UNDO"; E.undo = u; E.acts.insertBefore(u, E.acts.firstChild);
            u.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (_uniPop && /^ask/.test(_uniPop.kind)) uniPopClose(); if (cardBattleUndo() && typeof sfx === "function") sfx("undo"); if (typeof _cf !== "undefined" && _cf) _cf.key = ""; }); }
        // STEEL ICONS AND WORDS (the owner, 2026-12-29: "Steel icons + words": "Lose the boxes, get 3D steel icons like the new BACK and NEXT arrows, each with its word: UNDO, SURRENDER, END TURN"): their pictures are the
        // attack emblems' (js/cardfan.js attackEmblemSrc; design/battle/attack-emblems)
        for (const b of [E.run, E.end, E.undo]) if (b && UNI_ACT[b.id] && typeof attackEmblemSrc === "function") { b.innerHTML = '<i class="un-emb" aria-hidden="true" style="background-image:url(\'' + attackEmblemSrc(UNI_ACT[b.id][0]) + "\')\"></i><b>" + UNI_ACT[b.id][1] + "</b>"; if (b === E.run) b.setAttribute("aria-label", "Surrender the battle"); } }
    if (E.undo) { const on = !!(E.end && E.end._on), u = on ? cardBattleUndoLast() : null, say = u ? "Undo: " + _ulTitle(cardBattleUndoWords(u)) : "Nothing to undo"; if (E.undo._say !== say || E.undo._vis !== on) { E.undo._say = say; E.undo._vis = on; E.undo.style.visibility = on ? "visible" : "hidden"; E.undo.classList.toggle("off", !u); E.undo.setAttribute("aria-label", say); E.undo.title = say; } }
    if (E.end && E.end.classList) { const setup = typeof cardSetupYours === "function" && cardSetupYours(), word = setup ? "END SETUP" : "END TURN", b = E.end.querySelector && E.end.querySelector("b"); if (b && b.textContent !== word) { b.textContent = word; E.end.setAttribute("aria-label", setup ? "End setup: your turn is not ended, its planning comes next" : "End your turn: the orders play out"); E.end.classList.toggle("setup", setup); }   /* (END SETUP, not DONE or END TURN: the owner, 2027-01-01, "make it clear that it is the set up that you're not ending your turn": js/setupphase.js) */
        const wide = !!E.end._on && !setup && uniAllDone(); if (E.end._uniWide !== wide) { E.end._uniWide = wide; E.end.classList.toggle("un-wide", wide); } }
    if (_uniPop && (_uniPop.kind === "askend" || _uniPop.kind === "askrun") && E.end && !E.end._on && _uniPop.kind === "askend") uniPopClose();   // (the turn went on without it)
}
// THE ROUND'S ORDER, AS A LINE OF PORTRAITS (the owner, 2027-01-01: "easier to understand who is going first in the battle and who goes after who"; "I wouldn't want a straight number system"; of three drafts,
// "A: line of portraits"; the enemy's places too: "Yes, show the order"; docs/UI-STYLE.md, the order's line): under the turn's tag, both sides in one line, the biggest the next to go, an arrow to the one after it;
// two in a tie side by side with no arrow (the coin is tossed as the round plays out). As the round plays out each one done leaves and the line moves up. The sizes and words are the agent's, PROVISIONAL
const UNI_ORDER = [50, 42, 37, 33, 30, 28, 27, 26];   // (px wide, by place)
function _uniOrder() {
    const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.scr || typeof cardBattleRoundOrder !== "function") return; let el = E.order; if (!el) { el = E.order = document.createElement("div"); el.className = "un-order"; E.scr.appendChild(el); }
    const play = typeof cardBattlePlaying === "function" && cardBattlePlaying(), all = cardBattleRoundOrder().filter(s => !s.done || s.now), at = all.findIndex(s => s.now), L = at > 0 ? all.slice(at) : all, on = L.length > 0 && !(typeof dialogueOn === "function" && dialogueOn());   // (away while somebody speaks: the speech stands where it does)
    const sig = on ? (play ? "p" : "") + L.map(s => (s.u.uid || s.u.id || _cbLogName(s.u)) + ":" + (s.u.evolved || "") + (s.same ? "=" : ">")).join("") + (at >= 0) : ""; if (el._sig === sig) return; el._sig = sig; el.classList.toggle("on", on); el.textContent = ""; if (!on) return;
    L.forEach((s, i) => { if (i) { const a = document.createElement("b"); a.className = s.same ? "ut" : "ua"; if (s.same) a.textContent = "="; el.appendChild(a); }
        const c = document.createElement("div"), h = document.createElement("i"), p = document.createElement("span"); c.className = "uo " + s.side + (i ? "" : " now"); c.style.setProperty("--w", UNI_ORDER[Math.min(i, UNI_ORDER.length - 1)] + "px"); p.appendChild(_fxFace(s.u)); h.appendChild(p); c.appendChild(h);
        if (!i) { const w = document.createElement("em"); w.textContent = play && at >= 0 ? "GOES NOW" : L[1] && L[1].same ? "TIED FOR FIRST" : play ? "NEXT" : "GOES FIRST"; c.appendChild(w); } el.appendChild(c); });
    el.setAttribute("role", "img"); el.setAttribute("aria-label", "The order of the round: " + L.map(s => (s.side === "foe" ? "enemy " : "your ") + _ulTitle(_cbLogName(s.u))).join(", "));
}
// each frame the fan is synced (js/cardfan.js cardFanSync): the page's class, the soft hexagons' outlines (once), and your tile's counts and Instinct's meter when they change
function uniSync() {
    if (typeof document === "undefined" || !document.body || !document.body.classList) return; const B = document.body, on = uniformOn();
    if (B.classList.contains("uni") !== on) { B.classList.toggle("uni", on); if (on && B.style && typeof B.style.setProperty === "function") { B.style.setProperty("--un-hx", uniSoftHex(54, 50, 7)); B.style.setProperty("--un-hxi", uniSoftHex(50, 46, 6)); B.style.setProperty("--un-hxb", uniSoftHex(78, 70, 9)); B.style.setProperty("--un-hxbi", uniSoftHex(74, 66, 8)); B.style.setProperty("--un-cell", uniSoftHex(24, 22, 3)); B.style.setProperty("--un-hxp", uniSoftHex(60, 54, 7)); B.style.setProperty("--un-hxpi", uniSoftHex(56, 50, 6)); } }
    if (!on || typeof _cf === "undefined" || !_cf || !_cf.el || typeof _cf.el.querySelector !== "function") return;
    try { _uniZoomSync(); } catch (e) { /* the tiles' size */ }
    try { uniFoes(); } catch (e) { /* the enemy's side: never the battle's fall */ }
    try { _uniGuess(); } catch (e) { /* what your attacks would take off them */ }
    try { _uniOrder(); } catch (e) { /* the round's order */ }
    try { _uniCombo(); } catch (e) { /* the combos there are to make */ }
    try { if (typeof teamworkSeen === "function") teamworkSeen(); } catch (e) { /* a company's cards together (js/teamworkseen.js) */ }
    try { if (typeof elSeenSync === "function") elSeenSync(); } catch (e) { /* how each element earns (js/elementseen.js) */ }
    try { if (typeof cardFillSync === "function") cardFillSync(); } catch (e) { /* a card that grows, its picture filling (js/cardfill.js) */ }
    try { if (typeof energyPaySync === "function") energyPaySync(); } catch (e) { /* energy earned, seen coming in (js/energypay.js) */ }
    try { _uniActs(); } catch (e) { /* the two emblems */ }
    try { if (typeof battleGuideSync === "function") battleGuideSync(); } catch (e) { /* the ? button and the first-time tips (js/battleguide.js) */ }
    try { if (_uniFoePop) { if (typeof cardBattleActive === "function" && !cardBattleActive()) uniFoeClose(); else _uniFoeSync(); } } catch (e) { /* an enemy creature's card */ }
    try { _uniPortfolio(); } catch (e) { /* the picked follower's portfolio */ }
    try { _uniPortLift(); } catch (e) { /* the roster away for it */ }
    try { if (_uniGho) uniGhoSync(); } catch (e) { /* the creature over the energy */ }
    { const E = typeof _cbEls !== "undefined" ? _cbEls : null, P = E && E.peek; if (P && !P._uni && typeof P.addEventListener === "function") { P._uni = true; P.addEventListener("click", uniLogToggle); P.setAttribute("role", "button"); P.setAttribute("aria-label", "Battle log"); }   // (BATTLE LOG's block takes a tap)
      if (P && P.classList) P.classList.toggle("open", (!!_uniPop && _uniPop.kind === "log") || (typeof cardBattleLogFull === "function" && cardBattleLogFull()));   // (its arrow turns while its window is open)
      if (_uniPop && _uniPop.el.isConnected) { if (typeof cardBattleActive === "function" && !cardBattleActive()) uniPopClose(); else _uniPop.fill(_uniPop.el.querySelector(".un-popin"), false); } }
    const you = _cf.el.querySelector(".cf-chip.un-you"); if (!you) return;
    const D = typeof cardBattleDeckState === "function" ? cardBattleDeckState() : null, I = typeof _cb !== "undefined" && _cb.inst && typeof instinctOn === "function" && instinctOn() ? _cb.inst : null, S = typeof cardBattleBank === "function" ? cardBattleBank() : null;
    try { _uniStore(); } catch (e) { /* the bank as storage */ }
    try { _uniBankFly(); } catch (e) { /* the hand's energy flying to the bank */ }
    try { _uniIce(you); } catch (e) { /* the card on ice */ }
    const PL = typeof cardBattlePiles === "function" ? cardBattlePiles() : null;   // (ONE HAND, main's 2026-11-17vc: your deck and discard pile; their counts on your tile's chips, the discard's chip tapped to look through it)
    { const dc = you.querySelector('.un-chipx[data-u="disc"]'); if (dc && !dc._unBound) { dc._unBound = true; dc.addEventListener("pointerdown", ev => ev.stopPropagation()); dc.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (typeof cardFanPileOpen === "function" && cardFanPileOpen()) _cfPileClose(); else if (typeof _cfPileOpen === "function") _cfPileOpen(); }); } }
    const key = (D ? D.handN + "/" + D.left : "") + "|" + (I ? I.level + ":" + Math.floor(I.ticks) : "") + "|" + (S ? S.left : "") + "|" + (PL ? [PL.deck, PL.discard, PL.burnedN, PL.state, PL.hand, PL.max, PL.here.length].join() : ""); if (you._unKey === key) return; you._unKey = key;
    const set = (u, v) => { const e = you.querySelector('.un-chipx[data-u="' + u + '"] b'); if (e) e.textContent = v; }; set("hand", PL ? PL.hand + "/" + PL.max : D ? D.handN : 0); set("deck", PL ? PL.deck : D ? D.left : 0); set("disc", PL ? PL.discard : 0); { const dc = you.querySelector('.un-chipx[data-u="disc"]'); if (dc) dc.classList.toggle("here", !!PL && PL.here.length > 0); }   // (NEVER HERE: a card in it can be played now)
   
    { const dc = you.querySelector('.un-chipx[data-u="disc"]'); if (dc) { let b = dc.querySelector(".un-burn"); if (PL && PL.burnedN) { if (!b) { b = document.createElement("em"); b.className = "un-burn"; dc.appendChild(b); } b.textContent = PL.burnedN; b.title = "BURNED"; } else if (b) b.remove(); } }   // (the cards BURNED this battle, a small flame count on DISC: js/cardburn.js; a tap shows them)
    you.classList.toggle("un-piles", !!PL); { const dk = you.querySelector('.un-chipx[data-u="deck"]'); if (dk) { dk.classList.toggle("low", !!PL && PL.state === "low"); dk.classList.toggle("empty", !!PL && PL.state === "empty"); } }
    const M = you.querySelector(".un-inst"); if (M) uniInst(M, I ? I.level : 0, I ? I.ticks : 0, !!I);
    const bank = typeof cardFanBank === "function" ? cardFanBank() : null;   // the bank's end cap: what the deck still holds (the deck is named once, on your tile's chip: the owner, "deck's written twice")
    if (bank && typeof bank.querySelector === "function" && !(typeof cardBattleStoreOn === "function" && cardBattleStoreOn())) { let cap = bank.querySelector(":scope > .cbk-cap"); if (!cap) { cap = document.createElement("b"); cap.className = "cbk-cap"; bank.appendChild(cap); } cap.innerHTML = "<b>" + (S && S.left !== null && S.left !== undefined ? S.left : "\u221e") + "</b><small>LEFT</small>"; }
}
