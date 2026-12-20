// ─────────────────────────────────────────────────────────
//  A SQUAD MEMBER'S CARD, ON THE FLY (the facility's corners layout: docs/UI-STYLE.md "The HUD", docs/TUTORIAL.md "The squad")
// ─────────────────────────────────────────────────────────
// ASKED: "the on screen squad roster should shuffle into the nook above the attack menu to the left, remove the element picker and replace with 'all' button the player can select each squad member and pull their card roster information up on the fly and
// may choose to dismiss from squad from this little side menu and index." The squad's three cards stand over RETREAT / HOLD / COME at the bottom left (js/party.js, game.html "THE CORNERS"); a tap on one picks that member (the orders go to them alone,
// the battle tool says so, and ALL lets them go) and opens THEIR CARD beside the stack: the picture, the name, element, level and role, how they are (their state, health, power and speed), INDEX (the unit info: attacks, jobs and stats, js/unitinfo.js)
// and DISMISS FROM SQUAD (they hold the room they are in, as REMOVE does in the roster: js/party.js partyRemove). It is for a tablet or a desktop (hudCorners); a phone keeps the bar it has, with the i on each card for its INFO.
// ASKED: "it would not be on the home screen side HUD roster. I think it would be in the main roster with all the creatures in the separate window." EXILE is not on this card: it is in the roster
// (js/commandcenter.js; on a phone, the ROSTER's cards: js/radialmenu.js).
// REPORTED: "when I select a creature from my squad and it pulls up ... the little index card, when I click away, it should still have that character selected, but the card should go away."
// A press anywhere but on the card or the stack puts the card away and leaves the member picked (partyFlyPressAway); the next member tapped on the stack opens their card again.
// ASKED (2026-11-01): "be able to equip different equipment cards from the on-screen roster open tab, like the active squad bar." ITS TWO EQUIP CARD SLOTS are on the card (CARD 1 and CARD 2, as on the roster's
// settings column: js/cardsui.js equipRosterDraw): tap a slot for the hand's cards (EMPTY, then each card, the ones that do not fit saying why), tap one and the member wears it at once (js/cards.js equipPut),
// its rarity chip beside the name; one list is open at a time, and a press away closes the card as before.
// ASKED (2026-11-10): "Whenever I open the pop-out menu for a follower, make it to where it hides the mini roster and the battle tactics menu, and puts the creature information over that, so it doesn't
// invade on the world view", "when the player clicks away from the menu in some way, the menu refreshes to the normal look", and "a little tab ... where the player can return to the mini roster battle
// tactics menu without having to interact with the world or click a button they don't want to". While the card is open the stack and the tool's orders give way to it (game.html body.flyOpen; the
// enemy card stayed until build 2026-11-12g, when it, CARDS and the PACK give way too: "Keep it down low at the bottom of the screen") and it stands where they stood; its tab, ◂ SQUAD & ORDERS, or a
// press anywhere else puts it away and brings them back, the member still picked.
let _sfEls = null, _sfSig = "", _sfDD = null;   // _sfDD: the slot whose list of cards is open on the card (0, 1 or "sp", its SPECIAL ATTACK; "en0" to "en2", an ENERGY slot's tray; "evo", CHOOSE ITS EVOLUTION), or null (its ATTACK has no list since build 2026-11-12g)
function partyFlyEl() { return typeof document !== "undefined" && document.getElementById ? document.getElementById("squadFly") : null; }
// the member whose card is open: the last one tapped that is still picked, else the first that is picked; nobody when nothing is picked, when the card was put away (the member
// is still picked: partyFlyPressAway), or when this is not the corners layout
function partyFlySubject() {
    if (_sfAway || !(typeof hudCorners === "function" && hudCorners()) || typeof ccSelectionList !== "function") return null;
    const sel = ccSelectionList().filter(u => typeof partySquadHas === "function" ? partySquadHas(u) : partyIsMember(u)); if (!sel.length) return null;   // (a member, or the Mutator's clone: js/party.js partyClone)
    return sel.indexOf(_sfLast) >= 0 ? _sfLast : sel[0];
}
function partyFlyBuild(root) {
    if (_sfEls && _sfEls.root === root) return _sfEls;
    // LANDSCAPE (build 2026-11-12g; the owner, 2026-11-12: "keep the roll out card view function but make it fit a horizontal landscape and make the move selection already selectable with out the drop down
    // menu needed and the energy slots should be above the followers picture and they could react to the energy placements in the picture"): three columns. At the left its ENERGY over its picture (each slot's
    // line runs down into the picture, which glows in the colours of the energy in it and hops when one goes in: _sfEnergyDraw); its name over the middle and the right; in the middle how it is, what its
    // energy opens and DISMISS; at the right its ATTACK, every choice a button (_sfMovesDraw), and its card slots. An energy token's tray lies over the middle and the right while it is open.
    root.innerHTML = '<div class="sf-card"><button class="sf-back" type="button" data-act="back" aria-label="Back to the squad and its orders">◂ SQUAD &amp; ORDERS</button>'
        + '<div class="sf-left"><div class="sf-energy"></div><div class="sf-pic"><canvas class="sf-thumb" width="280" height="280"></canvas><i class="sf-burst"></i><b class="sf-evnow"></b></div></div>'   // (its ENERGY over its picture: _sfEnergyDraw)
        + '<div class="sf-head"><span class="sf-ht"><b class="sf-name"></b><i class="sf-sub"></i></span><button class="sf-btn sf-index" data-act="index">INDEX ▸</button></div>'
        + '<div class="sf-mid"><div class="sf-tags"></div><div class="sf-hp"><span>HP</span><span class="sb-hp"><u></u></span><em class="sf-hpn"></em></div><div class="sf-xp"><span>XP</span><span class="sb-xp"><u></u></span><em class="sf-xpn"></em></div><div class="sf-evo"></div><div class="sf-kv"><span>POWER<b class="sf-pw"></b></span><span>SPEED<b class="sf-sp"></b></span></div><div class="sf-en-unl"></div>'   // (what its energy opens: _sfEnergyDraw)
        + '<div class="sf-btns sf-swaprow"><button class="sf-btn sf-swap" data-act="swap">SWAP PLACES ⇄<small class="sf-swapw"></small></button></div>'   // (GRAVITY ENGINEER's SWAP: shown only while that role is awake, js/playercards.js)
        + '<div class="sf-btns"><button class="sf-btn sf-moveto" data-act="moveto">MOVE TO ▸<small class="sf-movew">Tap a spot: it holds there</small></button></div>'   /* (THE FOLLOWER'S CLOSE-UP: js/view3d.js view3dFocusCam) */
        + '<div class="sf-btns"><button class="sf-btn sf-dismiss" data-act="dismiss">DISMISS FROM SQUAD<small>Holds the room it is in</small></button></div></div>'
        + '<div class="sf-body"><div class="sf-stance"></div><div class="sf-moves"></div><div class="sf-cards"></div></div>'   /* (sf-stance: how it fights, CAUTIOUS to TANK, _sfStanceDraw) */   // (the right: what scrolls when the card is taller than its room)
        + '<div class="sf-trayw"></div></div>';   // (an energy token's tray, over the middle and the right: _sfEnergyTray)
    root.addEventListener("click", partyFlyClick);
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("pointerdown", partyFlyPressAway, true);   // (capture: before the floor's own press)
    if (typeof document !== "undefined" && document.fonts && typeof document.fonts.addEventListener === "function") document.fonts.addEventListener("loadingdone", () => partyFlyRender(true));   // (a font that loads after it was placed changes its height: it is placed again)
    const q = s => root.querySelector(s);
    _sfEls = { root, card: q(".sf-card"), thumb: q(".sf-thumb"), name: q(".sf-name"), sub: q(".sf-sub"), tags: q(".sf-tags"), hp: q(".sb-hp u"), hpn: q(".sf-hpn"), xp: q(".sf-xp .sb-xp u"), xpn: q(".sf-xpn"), evo: q(".sf-evo"), pw: q(".sf-pw"), sp: q(".sf-sp"), cards: q(".sf-cards"), cardSig: "", energy: q(".sf-energy"), enSig: "", body: q(".sf-body"), subject: null, thumbKey: null,
               moves: q(".sf-moves"), moveSig: "", pic: q(".sf-pic"), unl: q(".sf-en-unl"), trayw: q(".sf-trayw"), enPrev: null };
    return _sfEls;
}
function partyFlyClick(ev) {
    const t = ev && ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    const f = _sfEls ? _sfEls.subject : null; if (!f) return;
    // A CARD SLOT's list: a card picked goes on (EMPTY takes the card off); the slot's own row opens or shuts its list (one open at a time)
    const o = t.closest(".sf-opt");
    if (o) { if (o.disabled) return; const raw = o.getAttribute("data-slot"), id = o.getAttribute("data-card") || null; if (raw === "alt") { if (typeof followerAltChoose === "function") followerAltChoose(f, id); } else if (raw === "sp") { if (typeof equipSpecialPut === "function") equipSpecialPut(f, id); } else if (typeof equipPut === "function") equipPut(f, +raw, id); _sfDD = null; partyFlyRender(true); if (typeof partyBarRender === "function") partyBarRender(true); return; }
    // ITS ENERGY (_sfEnergyDraw): a token opens its slot's tray (a second tap shuts it); a token in the tray goes in that slot, TAKE OUT takes the card out (js/energy.js energyPut: the roster's rules)
    const et = t.closest(".sf-entok");
    if (et) { if (et.disabled) return; const ev = et.getAttribute("data-ev"), slot = +et.getAttribute("data-slot"), id = et.getAttribute("data-card") || null;
        if (ev) { if (typeof energyEvolve === "function") energyEvolve(f, ev); } else if (typeof energyPut === "function") energyPut(f, slot, id ? energyCardEl(id) : null);   // (EVOLVING BY SACRIFICE's token: the card given up, js/energy.js energyEvolve)
        _sfDD = null; partyFlyRender(true); if (typeof partyBarRender === "function") partyBarRender(true); return; }
    // EVOLVE NOW (_sfEvolveDraw): the lit picture opens CHOOSE ITS EVOLUTION (again, or ✕, shuts it); a form's card gives its energy card up and it evolves, the picture flashing in its new colour
    const eo = t.closest(".sf-evc-opt");
    if (eo) { const el = eo.getAttribute("data-evo"), gift = eo.getAttribute("data-gift") === "1" && typeof circuitTutorialGiftEvolve === "function"; _sfDD = null; if ((gift ? circuitTutorialGiftEvolve(f, el) : typeof energyEvolve === "function" && energyEvolve(f, el)) && _sfEls && _sfEls.pic && _sfEls.pic.classList) { const pic = _sfEls.pic; if (pic.style && typeof pic.style.setProperty === "function") pic.style.setProperty("--pc", energyColor(el)); pic.classList.remove("pulse"); void pic.offsetWidth; pic.classList.add("pulse"); }
        partyFlyRender(true); if (typeof partyBarRender === "function") partyBarRender(true); return; }
    const ep = t.closest(".sf-pic.evo-now");
    if (ep) { if (_sfDD !== "evo" && typeof evolveRoomOpen === "function" && evolveRoomOpen(f)) return; _sfDD = _sfDD === "evo" ? null : "evo"; partyFlyRender(true); return; }   // (THE EVOLVE ROOM, js/evolveroom.js; where it cannot open, CHOOSE ITS EVOLUTION as before)
    const hx = t.closest(".sf-hexw");
    if (hx) { if (hx.disabled) return; const ev = hx.getAttribute("data-ev"), k = ev ? "ev:" + ev : "en" + hx.getAttribute("data-en"); _sfDD = _sfDD === k ? null : k; partyFlyRender(true); return; }
    const s = t.closest(".sf-slot");
    if (s) { if (s.disabled) return; const raw = s.getAttribute("data-slot"), slot = raw === "sp" ? raw : +raw; _sfDD = _sfDD === slot ? null : slot; partyFlyRender(true); return; }
    const b = t.closest("[data-act]"); if (!b) return;
    const act = b.getAttribute("data-act");
    if (act === "evoshut") { _sfDD = null; partyFlyRender(true); return; }
    if (act === "back") { _sfAway = true; _sfDD = null; partyFlyRender(true); return; }   // ◂ SQUAD & ORDERS: put away as a press elsewhere puts it, the member still picked; the stack and the tool are back
    if (act === "index") { if (typeof unitInfoOpen === "function") unitInfoOpen(f); return; }
    if (act === "stance") { if (typeof ccApplyPlayStyle === "function") ccApplyPlayStyle([f], b.getAttribute("data-style")); partyFlyRender(true); if (typeof partyBarRender === "function") partyBarRender(true); return; }   /* (its STANCE: the roster's PLAY STYLE, js/commandcenter.js) */
    if (act === "moveto") { _sfMoveTo = _sfMoveTo === f ? null : f; partyFlyRender(true); return; }   /* (MOVE TO: the next tap on the floor sends it there to hold, partyFlyMoveTap; a second press calls it off) */
    if (act === "swap") { if (typeof playerSwap === "function") { const r = playerSwap(f); if (!r.ok && typeof _pcSay === "function") _pcSay(r.why, "#ff9c8a"); } partyFlyRender(true); return; }   // (GRAVITY ENGINEER: js/playercards.js)
    if (act === "dismiss") {
        if (typeof partyRemove === "function") partyRemove([f]);
        _sfLast = null; _sfSig = ""; _sfDD = null; partyFlyRender(true); if (typeof partyBarRender === "function") partyBarRender(true); if (typeof mixToolRender === "function") mixToolRender(true);
    }
}
// A press anywhere but on the card or on the stack (the floor, the orders, the enemy card, the dock) puts the card away; the member stays picked, so the orders still go to them
// alone. A tap on the stack picks or lets go as it did (js/party.js partyBarClick). A press on the unit info (the card's INDEX, the stack's i: js/unitinfo.js) or while the
// card is hidden (the Command Center) is not one away from it: closing those brings it back.
function partyFlyPressAway(ev) {
    const E = _sfEls; if (!E || !E.subject || (typeof E.root.getClientRects === "function" && !E.root.getClientRects().length)) return;
    const t = ev && ev.target && ev.target.closest ? ev.target : null;
    if (t && (t.closest(".sf-card") || t.closest("#squadBar") || t.closest("#unitInfo"))) return;
    if (_sfMoveTo && E.subject === _sfMoveTo && !_sfMoveTo.dead) return;   /* (MOVE TO is waiting for its spot: the press is that spot, partyFlyMoveTap; the card stays) */
    _sfAway = true; partyFlyRender(true);
}
// THE FOLLOWER'S CLOSE-UP (the owner, 2026-11-23: with card battles off, "if you click on them, you can pull up the index and watch them fight, and you can switch which attacks they'd be using, or
// choose a new location for them to move to, and these will all be options available in that new on-screen index pop-out card"; asked: the card is this one at the bottom ("Today the followers index
// card is at the squad menu at the bottom and it doesn't hide the entire screen"), MOVE TO "Hold there", only with card battles off ("Real-time only")). A tap on one of your squad in the world (the
// 3D view, card battles off, no battle on) picks it alone and opens its card, and the camera holds on it (js/view3d.js view3dFocusCam) while the card is open. Its ATTACK choices were on the card
// already; MOVE TO arms the next tap on the floor: it walks there and holds (as POSITION does, js/commands.js issueMoveCommand).
let _sfMoveTo = null;
function partyFlyTapUnit(f) {
    if (!f || f.dead || typeof hudCorners !== "function" || !hudCorners() || typeof selectedUnits === "undefined") return false;
    if (typeof partySquadHas === "function" ? !partySquadHas(f) : !(typeof partyIsMember === "function" && partyIsMember(f))) return false;
    selectedUnits.clear(); selectedUnits.add(f); _sfLast = f; _sfAway = false; _sfDD = null; _sfMoveTo = null; if (typeof _sbPeek !== "undefined") _sbPeek = null;
    if (typeof partyBarRender === "function") partyBarRender(true); if (typeof mixToolRender === "function") mixToolRender(true); partyFlyRender(true); return true;
}
// ITS CARD WITH CHOOSE ITS EVOLUTION OPEN (the Circuit's tutorial, after its second match: js/circuittutorial.js circuitTutorialChoose). True when it is showing.
function partyFlyEvolve(f) {
    if (!f || f.dead || f.evolved || typeof selectedUnits === "undefined") return false;
    if (typeof partySquadHas === "function" ? !partySquadHas(f) : !(typeof partyIsMember === "function" && partyIsMember(f))) return false;
    selectedUnits.clear(); selectedUnits.add(f); _sfLast = f; _sfAway = false; _sfMoveTo = null; if (typeof _sbPeek !== "undefined") _sbPeek = null;
    if (typeof partyBarRender === "function") partyBarRender(true); partyFlyRender(true);
    if (!_sfEls || _sfEls.subject !== f || !_sfEvolveOpts(f, typeof energyHeldElements === "function" ? energyHeldElements() : []).length) return false;
    _sfDD = "evo"; partyFlyRender(true); return _sfDD === "evo";
}
// a tap on the floor while MOVE TO waits: the member walks to that tile and holds it. True when the tap was taken.
function partyFlyMoveTap(tile) {
    const f = _sfMoveTo; if (!f) return false; _sfMoveTo = null;
    if (f.dead || !tile) { partyFlyRender(true); return !!tile; }
    f.job = { type: "move", target: tile, hex: true }; f.stance = "hold"; f._fpPath = null;   // (hex: in the 3D game, a hex's middle there, js/npc.js, §2.85)
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "HOLDING THERE", color: "#8fe3ff", size: 12, life: 50, vy: -0.03 });
    partyFlyRender(true); return true;
}
// ITS STANCE (the owner, 2026-11-23: "you also need to be able to change their positioning on this little index at the bottom, like how they stand. Are they aggressive? Are they defensive? Are they
// balanced? That type of setting that needs to be adjustable on the card there at the bottom pop out"): the roster's PLAY STYLE (js/commandcenter.js PLAY_STYLES, ccApplyPlayStyle), one button each,
// the one it has lit. A clone has none (as in the roster).
function _sfStanceDraw(E, f) {
    const box = E.root.querySelector ? E.root.querySelector(".sf-stance") : null; if (!box) return;
    const list = typeof PLAY_STYLES !== "undefined" ? PLAY_STYLES : [], cur = f.playStyle || "balanced", sig = list.map(p => p.id).join() + "|" + cur;
    if (box._sig === sig) return; box._sig = sig; box.textContent = ""; if (box.style) box.style.display = list.length ? "" : "none"; if (!list.length) return;
    const hd = document.createElement("div"); hd.className = "sf-mv-hd"; hd.textContent = "STANCE"; box.appendChild(hd);
    const row = document.createElement("div"); row.className = "sf-strow"; box.appendChild(row);
    for (const p of list) { const b = document.createElement("button"); b.type = "button"; b.className = "sf-st" + (p.id === cur ? " on" : ""); b.setAttribute("data-act", "stance"); b.setAttribute("data-style", p.id); b.textContent = p.label; b.title = p.blurb || ""; row.appendChild(b); }
}
function partyFlyMoveArmed() { return !!_sfMoveTo && !_sfMoveTo.dead; }
function _sfSet(el, prop, v) { if (el && el[prop] !== v) el[prop] = v; }
// GRAVITY ENGINEER's SWAP (a Player card: js/playercards.js): its row is on the card only while that role is awake; it says when it is ready, or why it cannot be used with this member, and is off until it can
function _sfSwapDraw(E, f) {
    const row = E.root.querySelector ? E.root.querySelector(".sf-swaprow") : null, b = row && row.querySelector ? row.querySelector(".sf-swap") : null, w = row && row.querySelector ? row.querySelector(".sf-swapw") : null; if (!row) return;
    const st = typeof playerSwapState === "function" ? playerSwapState() : null, v = st ? "" : "none"; if (row.style && row.style.display !== v) row.style.display = v; if (!st) return;
    const why = typeof playerSwapWhyNot === "function" ? playerSwapWhyNot(f) : null;
    if (w) _sfSet(w, "textContent", why || "YOU TAKE ITS PLACE, IT TAKES YOURS"); if (b) _sfSet(b, "disabled", !!why);
}
// ITS TWO EQUIP CARD SLOTS (js/cards.js; the same rows as the roster's CARD 1 and CARD 2, js/cardsui.js equipRosterDraw): the slot's row names the card it wears (EMPTY when none; NO CARDS IN YOUR HAND, and no list, when the hand
// is empty), with the card's rarity chip; its list, when it is open, is EMPTY and then every card the hand holds, the ones that do not fit this follower disabled and saying why, the one worn lit. Redrawn only when any of it changes.
function _sfCardsDraw(E, f) {
    const box = E.cards; if (!box) return;
    const can = !!f && f.isFollower === true && typeof equipSlots === "function" && typeof EQUIP !== "undefined";
    const sig = can ? [typeof equipSig === "function" ? equipSig(f) : "", _sfDD, f.uid || f.id || ""].join("|") : "";
    if (sig === E.cardSig) return;
    E.cardSig = sig; box.textContent = ""; if (box.style) box.style.display = can ? "" : "none"; if (!can) return;
    const all = typeof equipUsableCards === "function" ? equipUsableCards() : [], chip = c => typeof _cdChip === "function" ? _cdChip(c, true) : null;
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; if (txt != null) e.textContent = txt; return e; };
    if (!can) return;
    // CARD 1 and CARD 2 list the cards that are not card attacks; SPECIAL ATTACK ("sp": the owner, 2026-11-06, "Including access main hud") lists the card attacks (js/cards.js equipSpecialWhyNot). Only the cards the
    // slot can take are listed, and the one worn, each with its short text (the owner, 2026-11-07: "don't display cards that aren't available to the follower, and use shortened text": js/cards.js equipShortText)
    for (const slot of [0, 1].concat(typeof equipSpecialFor === "function" && equipSpecialFor(f) ? ["sp"] : [])) {   // (its SPECIAL ATTACK only on a form some card attack is for)
        const sp = slot === "sp", hand = all.filter(c => !!c.attack === sp), why0 = c => sp ? equipSpecialWhyNot(f, c.id) : equipWhyNot(f, c.id, slot);
        const cur = sp ? f.special || null : equipSlots(f)[slot], card = typeof equipCard === "function" ? equipCard(cur) : null, shown = hand.filter(c => c.id === cur || !why0(c));
        const usable = !!card || shown.length > 0, open = _sfDD === slot && usable;   // (a slot with no card on and none that fits it is off: nothing to list)
        const b = mk("button", "sf-slot" + (open ? " open" : "") + (usable ? "" : " off") + (sp ? " sp" : "")); b.type = "button"; b.setAttribute("data-slot", String(slot));
        b.appendChild(mk("span", "sf-sk", sp ? "SPECIAL ATTACK" : "CARD " + (slot + 1))); b.appendChild(mk("span", "sf-sv", usable ? (card ? card.name : "EMPTY") : hand.length ? "NO CARD FITS" : sp ? "NO CARD ATTACKS IN YOUR HAND" : "NO CARDS IN YOUR HAND"));
        if (card) { const ch = chip(card); if (ch) b.appendChild(ch); }
        b.appendChild(mk("span", "sf-sa", open ? "▴" : "▾"));
        if (!usable) b.disabled = true;
        box.appendChild(b);
        if (!open) continue;
        const list = mk("div", "sf-slot-list");
        const opt = (label, sub, on, off, id, c) => { const el = mk("button", "sf-opt" + (on ? " on" : "")); el.type = "button"; el.setAttribute("data-slot", String(slot)); el.setAttribute("data-card", id || ""); el.appendChild(mk("span", "sf-ol", label)); if (sub) el.appendChild(mk("small", "sf-os", sub)); if (c) { const ch = chip(c); if (ch) el.appendChild(ch); const fx = typeof equipShortText === "function" ? equipShortText(c) : c.text; if (fx) el.appendChild(mk("small", "sf-ofx", fx)); } if (off) el.disabled = true; list.appendChild(el); };   // (sf-ofx: what the card does, short)
        opt("EMPTY", cur ? "TAKE IT OFF" : "", !cur, !cur, null, null);
        shown.forEach(c => opt(c.name, "", c.id === cur, false, c.id, c));
        box.appendChild(list);
    }
}
// ITS ATTACK (the owner, 2026-11-07: "the alternate attacks must be visible from the index and the pop out menu on the HUD"), EVERY CHOICE A BUTTON since build 2026-11-12g (the owner: "make the move selection
// already selectable with out the drop down menu needed"; it was one row whose list opened): NORMAL ATTACK, each move it may lock on (js/moves.js followerAltSet), and BOTH with each (build 2026-11-11s: its normal
// attack and that move, switching on their own); the one chosen lit, and under them what it does (WINDING UP or COOLING DOWN while it does, written in place: the buttons are not made again under a finger)
function _sfMoveLine(f, cur, both) {
    if (!cur) return "ITS EVERYDAY HITS";
    if (both) return "SWITCHES ON ITS OWN · " + (typeof moveBothText === "function" ? moveBothText(cur.id) : "");
    const cools = typeof altCools === "function" && altCools(f), fr = typeof frame !== "undefined" ? frame : 0;
    return f._altWind > 0 ? "LOCKED ON · WINDING UP" : cools && (f._altReadyAt || 0) > fr ? "LOCKED ON · COOLING DOWN" : cools ? "LOCKED ON · STRIKES, THEN COOLS DOWN" : "LOCKED ON · WINDS UP IN PLACE";   // (short: the owner, 2026-11-07, "use shortened text"; a Brawler cools down after it since build 2026-11-10a)
}
function _sfMovesDraw(E, f) {
    const box = E.moves; if (!box) return;
    const ev = typeof followerMoveDef === "function" ? followerMoveDef(f) : null, altIds = ev && typeof evoMoveIds === "function" ? evoMoveIds(ev).filter(id => evoMoveAllowed(f, ev, id)) : [];   // (its alternates: js/moves.js; BASH before it evolves, build 2026-11-07ss)
    const cur = altIds.length && typeof evoMoveOf === "function" ? evoMoveOf(f, ev) : null, both = !!cur && !!f.altBoth;
    const sig = altIds.length ? [f.uid || f.id || "", cur ? cur.id : "", both ? "both" : "", altIds.join()].join("|") : "";
    if (sig !== E.moveSig) {
        E.moveSig = sig; box.textContent = ""; if (box.style) box.style.display = altIds.length ? "" : "none"; if (!altIds.length) return;
        const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; if (txt != null) e.textContent = txt; return e; };
        box.appendChild(mk("div", "sf-mv-hd", "ATTACK"));
        const opt = (label, on, id) => { const el = mk("button", "sf-opt sf-mv" + (on ? " on" : "")); el.type = "button"; el.setAttribute("data-slot", "alt"); el.setAttribute("data-card", id || ""); el.setAttribute("aria-pressed", on ? "true" : "false"); el.appendChild(mk("span", "sf-ol", label)); box.appendChild(el); };
        opt("NORMAL ATTACK", !cur, null);
        for (const id of altIds) opt(MOVES[id].name, !!cur && cur.id === id && !both, id);
        for (const id of altIds) opt("BOTH \u00b7 " + MOVES[id].name, both && cur.id === id, "both:" + id);
        box.appendChild(mk("div", "sf-mv-tx", ""));
    }
    if (!altIds.length) return;
    const tx = box.querySelector ? box.querySelector(".sf-mv-tx") : null; if (tx) _sfSet(tx, "textContent", _sfMoveLine(f, cur, both));
}
// ITS ENERGY (build 2026-11-10e: the owner picked draft B of three, "B looks great and explains progression. Nice touch"; in place of build 2026-11-10d's ENERGY row, the owner: "You also need to be able to
// equip energy cards ... from the pop-out menus as well. Fly-out menu for the roster"). A bright band under its name, in its element's colour, with ENERGY and the energy mark (js/energy.js energyGlyph), and three hex
// tokens: an egg's one slot (ELEMENT) and two locked until it evolves (AT LV 8; the owner's rule: one slot until it evolves), or an evolved one's three (ENERGY 1 to 3). A token shows its card's symbol in its colour,
// an empty one the energy mark. A tap on one opens its tray here (_sfEnergyTray). Under them, what its cards do now: an egg's element, used up as it evolves; an evolved one's 2ND ATTACK and ULTIMATE, locked or open,
// and its hybrids. The rules are js/energy.js energyWhyNot and energyPut's, as the roster's.
function _sfEnergyDraw(E, f) {
    const box = E.energy; if (!box) return;
    const on = typeof energyFor === "function" && energyFor(f), held = on ? (typeof energySacrificeOn === "function" && energySacrificeOn() ? energyHeldElements() : energyHeld()) : [], sac = on && typeof energySacrificeOn === "function" && energySacrificeOn();
    const sig = on ? [energySig(f), f.element, !!f.evolved, _sfDD, f.uid || f.id || "", sac ? "S" + f.level + (energyEvolveReady(f) ? "r" : "") + (_sfDD === "evo" ? _sfEvoImgs(f, held) : "") + (typeof circuitTutorialEvolveHold === "function" && circuitTutorialEvolveHold(f) ? "h" : "") : ""].join("|") : "";
    if (sig === E.enSig) return;
    E.enSig = sig; box.textContent = ""; const under = E.unl || box, tw = E.trayw || box; if (E.unl) E.unl.textContent = ""; if (E.trayw) E.trayw.textContent = "";
    for (const el of [box, E.unl]) if (el && el.style) el.style.display = on ? "" : "none";
    _sfPicEnergy(E, on && !sac ? energySlots(f) : null);   // (the picture under it: its glow, and its hop when an energy goes in; no lines without slots)
    if (box.style) box.style.display = on && !sac ? "" : "none";   // (EVOLVING BY SACRIFICE: no band, the picture alone: _sfEvolveDraw)
    if (E.pic && E.pic.parentNode && E.pic.parentNode.classList) E.pic.parentNode.classList.toggle("solo", !!(on && sac));
    if (!(on && sac)) _sfPicEvolve(E, null);
    if (!on) return;
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }, gl = energyGlyph;
    if (sac) { _sfEvolveDraw(E, f, held, mk, box, under, tw); return; }   // (EVOLVING BY SACRIFICE: EVOLVE in the band's place)
    const s = energySlots(f), filled = s.filter(Boolean).length, open = typeof _sfDD === "string" && /^en\d$/.test(_sfDD) ? +_sfDD.slice(2) : -1;
    if (box.style && typeof box.style.setProperty === "function") box.style.setProperty("--c", energyElementOk(f.element) ? energyColor(f.element) : "#8fe3ff");
    box.appendChild(mk("div", "sf-en-hd", gl("energy", "sf-en-em") + "ENERGY<small>" + (f.evolved ? filled + " / " + s.length + " FILLED" : s.length + " SLOT · " + (ENERGY.evolvedSlots - s.length) + " MORE AT LV " + ENERGY.evolveLevel) + "</small>"));
    const toks = mk("div", "sf-en-toks");
    for (let i = 0; i < ENERGY.evolvedSlots; i++) {
        const locked = i >= s.length, el = locked ? null : s[i], b = mk("button", "sf-hexw" + (open === i ? " open" : "")); b.type = "button"; b.setAttribute("data-en", String(i));
        const h = mk("span", "sf-hex " + (locked ? "locked" : el ? "full" : "empty"), "<b>" + gl(locked ? "lock" : el || "energy", "sf-hex-gl") + "</b>"); if (h.style && typeof h.style.setProperty === "function") h.style.setProperty("--c", el ? energyColor(el) : "#cfd8e3");
        b.appendChild(h); b.appendChild(mk("span", "sf-hex-cap", locked ? "AT LV " + ENERGY.evolveLevel : f.evolved ? "ENERGY " + (i + 1) : "ELEMENT"));
        b.setAttribute("aria-label", "ENERGY " + (i + 1) + ": " + (locked ? "OPENS WHEN IT EVOLVES" : el ? energyLabel(el) + " · " + energySlotRole(f, i) : "EMPTY"));
        if (locked) b.disabled = true;   // (it opens when it evolves)
        toks.appendChild(b);
    }
    box.appendChild(toks);
    if (open >= 0 && open < s.length) tw.appendChild(_sfEnergyTray(f, open, s[open], held, mk));   // (over the middle and the right of the card, its picture still in sight)
    const pill = (lit, k, txt) => under.appendChild(mk("span", lit ? "on" : "", gl(k, "sf-en-pg") + txt));   // what its cards open, in the middle under its numbers
    if (!f.evolved) pill(!!s[0], s[0] || "energy", s[0] ? energyLabel(s[0]) + " · USED UP AS IT EVOLVES" : held.length ? "NEUTRAL · PUT ONE IN" : "NEUTRAL · ENERGY COMES IN PACKS");
    else { const a = energyAltOpen(f), u = energyUltOpen(f), hy = energyHybrids(f).length; pill(a, a ? "open" : "lock", "2ND ATTACK"); pill(u, u ? "open" : "lock", "ULTIMATE"); pill(energyPower(f) >= 1, "energy", energyLabel(f.element) + " POWER " + Math.round(energyPower(f) * 100) + "%"); if (hy) pill(false, "energy", hy + " OF ANOTHER ELEMENT · NO POWER"); }
}
// EVOLVING BY SACRIFICE (INSTINCT's step 6, build 2026-11-17fx; js/energy.js energyEvolve). Since build 2026-11-17hi (the owner, 2026-12-06: "make it to where the evolution is more clean. I don't want to have
// all the energies piled up there next to it in the roster picture. Let's make it to where there's like a highlighted creature picture, and it says evolution or evolve now"; and "you get to choose what the
// evolution is") there is no band of energy tokens over the picture: the picture fills the left of the card. Once the follower can evolve (level 8 or above, and an energy card held of an element with a form
// for its class) the picture glows and says EVOLVE NOW; a tap on it opens CHOOSE ITS EVOLUTION over the middle and the right: one card for each form it can take, its picture, its name, its element and the card
// it costs (YOU HOLD n). A tap on one gives that card up and it evolves (the picture flashes in its new colour); a second tap on the picture, or ✕, shuts it. Ready with no card to give: READY TO EVOLVE ·
// NEEDS AN ENERGY CARD on the picture, dim. Under the numbers, where it stands; an evolved one's line, its attacks paid in energy from your hand in a battle.
function _sfEvolveOpts(f, held) {   // (and THE CRYSTAL'S CARDS in the Circuit's tutorial, after its second match: one of each element with a form for its class, only the one chosen given and spent, js/circuittutorial.js circuitTutorialGift)
    if (f.evolved) return []; const gift = typeof circuitTutorialGift === "function" ? circuitTutorialGift(f) : [];
    return gift.concat(held.filter(el => gift.indexOf(el) < 0)).map(el => ({ el, gift: gift.indexOf(el) >= 0, d: typeof evolutionForElement === "function" ? evolutionForElement(f, el) : null })).filter(o => o.d && !energyEvolveWhyNot(f, o.gift ? null : o.el));
}
function _sfEvoImgs(f, held) { return _sfEvolveOpts(f, held).map(o => typeof _evoImg === "function" && _evoImg(o.d) ? 1 : 0).join(""); }   // (a form's picture that has not arrived: drawn again when it has)
function _sfPicEvolve(E, state, why) {   // the picture's EVOLVE NOW: "now" lit, "wait" dim (ready, no card), "hold" dim with `why` (the Circuit's tutorial holds it), null nothing
    const pic = E.pic; if (!pic || !pic.classList) return;
    pic.classList.toggle("evo-now", state === "now"); pic.classList.toggle("evo-wait", state === "wait" || state === "hold"); pic.classList.toggle("evo-open", state === "now" && _sfDD === "evo");
    const lab = pic.querySelector ? pic.querySelector(".sf-evnow") : null; if (lab) _sfSet(lab, "textContent", state === "now" ? "EVOLVE NOW" : state === "wait" ? "READY TO EVOLVE \u00b7 NEEDS AN ENERGY CARD" : state === "hold" ? String(why || "") : "");
    if (typeof pic.setAttribute === "function" && typeof pic.removeAttribute === "function") { if (state === "now") { pic.setAttribute("role", "button"); pic.setAttribute("aria-label", "EVOLVE NOW: CHOOSE ITS EVOLUTION"); } else { pic.removeAttribute("role"); pic.removeAttribute("aria-label"); } }
}
function _sfEvolveDraw(E, f, held, mk, box, under, tw) {
    const gl = energyGlyph, ready = energyEvolveReady(f), why = energyEvolveWhyNot(f, null), opts = _sfEvolveOpts(f, held), can = opts.length > 0;
    const pill = (lit, k, txt) => under.appendChild(mk("span", lit ? "on" : "", gl(k, "sf-en-pg") + txt));
    if (f.evolved) { _sfPicEvolve(E, null); pill(true, "open", "ITS ATTACKS ARE PAID IN ENERGY FROM YOUR HAND IN A BATTLE"); return; }
    if (_sfDD === "evo" && !can) _sfDD = null;
    const hold = !can && typeof circuitTutorialEvolveHold === "function" ? circuitTutorialEvolveHold(f) : null;   // (THE CIRCUIT'S TUTORIAL holds evolving till the Crystal's beat: its reason on the picture, where EVOLVE NOW would be, once it is of the level)
    _sfPicEvolve(E, can ? "now" : ready ? "wait" : hold && (f.level || 0) >= (typeof ENERGY !== "undefined" ? ENERGY.evolveLevel : 8) ? "hold" : null, hold);
    if (_sfDD === "evo") {   // CHOOSE ITS EVOLUTION: one card for each form it can take
        const tray = mk("div", "sf-en-tray sf-evc"), hd = mk("div", "sf-evc-hd");
        hd.appendChild(mk("span", "sf-evc-t", "CHOOSE ITS EVOLUTION<small>GIVE UP 1 ENERGY CARD OF ITS NEW ELEMENT \u00b7 FOR GOOD</small>"));
        const x = mk("button", "sf-evc-x", "\u2715"); x.type = "button"; x.setAttribute("data-act", "evoshut"); x.setAttribute("aria-label", "CLOSE"); hd.appendChild(x); tray.appendChild(hd);
        const row = mk("div", "sf-evc-row");
        for (const o of opts) {
            const b = mk("button", "sf-evc-opt"); b.type = "button"; b.setAttribute("data-evo", o.el); b.setAttribute("aria-label", "EVOLVE INTO THE " + o.d.name + " \u00b7 GIVE UP 1 " + energyLabel(o.el) + " ENERGY CARD");
            if (b.style && typeof b.style.setProperty === "function") b.style.setProperty("--c", energyColor(o.el));
            const cv = mk("canvas", "sf-evc-pic"); cv.width = 160; cv.height = 160; if (typeof _ccThumb === "function") _ccThumb(cv, { evolved: o.d.id, element: o.el, role: f.role });
            b.appendChild(cv); b.appendChild(mk("span", "sf-evc-nm", o.d.name));
            if (o.gift) b.setAttribute("data-gift", "1");
            b.appendChild(mk("span", "sf-evc-el", gl(o.el, "sf-evc-gl") + "1 " + energyLabel(o.el) + " CARD<small>" + (o.gift ? "THE CRYSTAL'S CARD" : "YOU HOLD " + energyCount(o.el)) + "</small>"));
            row.appendChild(b);
        }
        tray.appendChild(row); tw.appendChild(tray);
    }
    pill(ready, ready ? "open" : "lock", ready ? (can ? "READY \u00b7 TAP ITS PICTURE TO EVOLVE" : "READY \u00b7 NO ENERGY CARDS: THEY COME IN PACKS") : "NO ELEMENT \u00b7 " + (why || ""));
}
// THE PICTURE REACTS (build 2026-11-12g; the owner: "the energy slots should be above the followers picture and they could react to the energy placements in the picture"): each slot's line runs down into the picture
// (--l0 to --l2: the energy's colour, or dim while empty, darker while locked) and the picture glows under it in that colour (--e0 to --e2), brighter the more are in (n0 to n3); an energy that goes in makes the
// picture flash in its colour and the creature hop (.pulse, once: game.html). A change of member is no placement (E.enPrev is cleared with the member: partyFlyRender).
function _sfPicEnergy(E, s) {
    const pic = E.pic; if (!pic || !pic.style || typeof pic.style.setProperty !== "function") return;
    const now = s ? s.map(x => x || "").join(",") : "", was = E.enPrev; E.enPrev = s ? now : null;
    for (let i = 0; i < 3; i++) { const el = s && s[i]; pic.style.setProperty("--e" + i, el ? energyColor(el) : "transparent"); pic.style.setProperty("--l" + i, el ? energyColor(el) : !s ? "transparent" : i < s.length ? "rgba(143,227,255,0.35)" : "rgba(42,51,80,0.9)"); }   // (no energy panel, a clone: no lines)
    const n = s ? s.filter(Boolean).length : 0; if (pic.classList) for (let i = 0; i <= 3; i++) pic.classList.toggle("n" + i, !!s && i === n);
    if (!s || typeof was !== "string" || was === now || !pic.classList) return;
    const prev = was.split(","); let hit = -1; for (let i = 0; i < s.length; i++) if (s[i] && s[i] !== prev[i]) { hit = i; break; }
    if (hit < 0) return;   // (taken out: no flash)
    pic.style.setProperty("--pc", energyColor(s[hit])); pic.classList.remove("pulse"); void pic.offsetWidth; pic.classList.add("pulse");   // (the reflow starts the flash again for a second energy in a row)
}
// a token's tray: TAKE OUT for the card in it, then the energy cards you hold (not the element already in it), each a token with how many and what it would do there (ELEMENT, NEXT ATTACK, HYBRID)
function _sfEnergyTray(f, slot, cur, held, mk) {
    const tray = mk("div", "sf-en-tray"), gl = energyGlyph, n = typeof energyTotal === "function" ? energyTotal() : 0;
    tray.appendChild(mk("div", "sf-en-tt", "ENERGY " + (slot + 1) + " · " + (held.some(el => el !== cur) ? "TAP ONE TO SLOT IT · YOU HOLD " + n : "NONE TO PUT IN · ENERGY CARDS COME IN PACKS")));
    const row = mk("div", "sf-en-row");
    const tok = (k, col, cap, id, count, cls) => {
        const b = mk("button", "sf-entok " + cls, gl(k, "sf-entok-gl")); b.type = "button"; b.setAttribute("data-slot", String(slot)); b.setAttribute("data-card", id || "");
        if (b.style && typeof b.style.setProperty === "function") b.style.setProperty("--c", col);
        if (count) b.appendChild(mk("span", "sf-entok-n", "×" + count)); b.appendChild(mk("span", "sf-entok-cap", cap));
        b.setAttribute("aria-label", id ? energyLabel(energyCardEl(id)) + " ENERGY ×" + count + " · " + cap : cap); row.appendChild(b); return b;
    };
    if (cur) tok("out", "#cfd8e3", "TAKE OUT", "", 0, "out");
    for (const el of held) if (el !== cur) { const b = tok(el, energyColor(el), !f.evolved ? "ELEMENT" : el === f.element ? "NEXT ATTACK" : "HYBRID", "energy:" + el, energyCount(el), "full"); if (energyWhyNot(f, slot, el)) b.disabled = true; }
    if (row.firstChild) tray.appendChild(row);
    return tray;
}
function partyFlyRender(force) {
    const has = u => typeof partySquadHas === "function" ? partySquadHas(u) : partyIsMember(u);
    if (_sfAway && !(typeof ccSelectionList === "function" && ccSelectionList().some(has))) _sfAway = false;   // (nobody picked now: the next one picked opens their card)
    const root = partyFlyEl(); if (!root) return;
    const f = partyFlySubject(), bar = typeof _sbEls !== "undefined" ? _sbEls : null, slot = f && bar ? (f.partySlot !== undefined ? bar.slots[f.partySlot] : null) : null;   // (the clone's card is its own: js/party.js _partyCloneCard)
    if (!f || !slot) { if (_sfEls) { _sfEls.subject = null; _sfEls.cardSig = ""; } _sfDD = null; if (root.classList) root.classList.remove("on"); _sfCorner(false); _sfSig = ""; return; }
    const E = partyFlyBuild(root); if (E.subject !== f) { _sfDD = null; E.cardSig = ""; E.moveSig = ""; E.enSig = ""; E.enPrev = null; E.thumbKey = null; } E.subject = f;   // (another member's card, or the card opened again: its own slots, no list open, no flash)
    const def = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === f.element) : null, col = def ? def.color : "#19e6c1", st = typeof unitStatus === "function" ? unitStatus(f) : null;
    if (E.card && E.card.style && typeof E.card.style.setProperty === "function") E.card.style.setProperty("--c", col);
    if (typeof cardArtUnitClass === "function") cardArtMark(E.card, cardArtUnitClass(f));   // its backdrop (js/cardart.js); a clone has no element or class to show
    const role = ({ brawler: "BRAWL", sniper: "MAGE", camper: "TECH" })[f.role === "hybrid" ? "brawler" : f.role] || "BRAWL", style = f.playStyle === "defensive" ? "CAUT" : f.playStyle === "aggressive" ? "RECK" : f.playStyle === "tank" ? "TANK" : "BAL";
    const roleName = ({ brawler: "BRAWLER", sniper: "MAGE", camper: "TECHNICIAN" })[f.role === "hybrid" ? "brawler" : f.role] || "BRAWLER";
    const hp = Math.max(0, Math.round(f.health || 0)), mx = Math.max(1, Math.round(f.maxHealth || 1)), frac = Math.max(0, Math.min(1, hp / mx));
    _sfSet(E.name, "textContent", typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "FOLLOWER");
    _sfSet(E.sub, "textContent", (def ? def.label.toUpperCase() : "") + " · LV " + (f.level || 1) + " · " + roleName + (f.evolved ? " · EVOLVED" : ""));
    const tagList = [st ? st.text : "FOLLOWING", role, style, "SQUAD"], tags = tagList.join("|"), tcol = st ? st.col : "#19e6c1";
    if (_sfSig !== tags + "|" + tcol || force) {
        _sfSig = tags + "|" + tcol; E.tags.innerHTML = "";
        const mk = (cls, txt) => { const s = document.createElement("span"); s.className = cls; s.textContent = txt; return s; };
        const a = mk("sf-tag", tagList[0]); if (a.style) a.style.background = tcol; E.tags.appendChild(a); for (const t of tagList.slice(1)) E.tags.appendChild(mk("sf-rt", t));
    }
    { const dm = E.root.querySelector ? E.root.querySelector(".sf-dismiss") : null; if (dm && dm.style) { const v = ""; if (dm.style.display !== v) dm.style.display = v; } }   // (a clone is not dismissed from the squad: it is released at the Clone Bay)
    const w = Math.round(frac * 100) + "%", cls = frac > 0.5 ? "" : frac > 0.25 ? "mid" : "low";
    if (E.hp) { if (E.hp.style && E.hp.style.width !== w) E.hp.style.width = w; _sfSet(E.hp, "className", cls); }
    { const p = typeof xpProgress === "function" ? xpProgress(f) : null;   // its XP: how far through its level, and (until it evolves) how far from evolving (js/levels.js)
      if (E.xp && E.xp.style && p) { const xw = Math.round(p.frac * 100) + "%"; if (E.xp.style.width !== xw) E.xp.style.width = xw; }
      if (E.xpn) _sfSet(E.xpn, "textContent", p ? (p.max ? "MAX" : Math.round(p.into) + " / " + Math.round(p.ask)) : "");
      if (E.evo) { _sfSet(E.evo, "textContent", p ? (p.evo ? xpEvoText(p) : f.evolved ? "EVOLVED" : "") : ""); if (E.evo.classList) E.evo.classList.toggle("soon", !!(p && p.evo && p.evo.levels <= 1)); } }
    _sfSet(E.hpn, "textContent", hp + " / " + mx); _sfSet(E.pw, "textContent", String(Math.round(f.power || 0))); _sfSet(E.sp, "textContent", String(((f.moveSpeed || 0) * 1000).toFixed(0)));
    { const mv = E.root.querySelector ? E.root.querySelector(".sf-moveto") : null, armed = _sfMoveTo === f; if (mv) { if (mv.classList) mv.classList.toggle("on", armed); const sm = mv.querySelector(".sf-movew"); if (sm) _sfSet(sm, "textContent", armed ? "Now tap where it goes" : "Tap a spot: it holds there"); } }   /* (MOVE TO, waiting for its spot: lit) */
    _sfStanceDraw(E, f);  // how it fights
    _sfEnergyDraw(E, f);  // its ENERGY panel, under its name
    _sfMovesDraw(E, f);   // its ATTACK, every choice a button
    _sfCardsDraw(E, f);   // its two equip card slots
    _sfSwapDraw(E, f);    // GRAVITY ENGINEER's SWAP, while that role is awake
    const ed = f.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[f.evolved] : null, ready = !ed || (typeof _evoImg === "function" && !!_evoImg(ed));   // (its form's sheet not here yet: drawn again when it is)
    const key = f.evolved + "|" + f.element + "|" + (f.id || "") + "|" + ready;
    if (E.thumbKey !== key && E.thumb) { if (typeof _ccThumb === "function") { E.thumbKey = key; _ccThumb(E.thumb, f); } }
    // IN THE SQUAD'S CORNER (since build 2026-11-10c; it stood beside the stack, over the world): the strip, the tool's orders and the dock give way to it (game.html body.flyOpen) and it stands where they stood,
    // its left on the orders' and its foot on theirs, as wide as game.html lets it (--sf-w: the landscape card, build 2026-11-12g). Since build 2026-11-12g CARDS, the PACK and the enemy card give way too (the
    // owner: "Keep it down low at the bottom of the screen"), so it stays at the foot; it keeps clear of THE CORE and of QUESTS and the Crystal's words at the top left (its tab still on the screen).
    if (root.classList) root.classList.add("on");
    _sfCorner(true);
    if (typeof slot.getBoundingClientRect === "function" && root.style) {
        const q = s => { const el = typeof document !== "undefined" && document.querySelector ? document.querySelector(s) : null; return el && typeof el.getBoundingClientRect === "function" ? el.getBoundingClientRect() : null; };
        const br = bar && bar.root && bar.root.getBoundingClientRect ? bar.root.getBoundingClientRect() : slot.getBoundingClientRect(), H = typeof innerHeight === "number" ? innerHeight : 700;
        const tool = q("#mixTool .mt-panel"), tab = q("#squadFly .sf-back");
        const left = Math.round(tool && tool.width > 0 ? tool.left : br.width > 0 ? br.left : 14), own = typeof root.getBoundingClientRect === "function" ? root.getBoundingClientRect() : null, cw = own && own.width || 340, ch = own && own.height || 322;   // (its left on the orders' since build 2026-11-12g: the squad is a strip along the bottom now, the orders the corner)   // (hidden, the strip and the tool keep their places: visibility, not display)
        let floor = tool && tool.height > 0 ? tool.bottom : H - 8, ceil = 8;
        const under = b => b && b.width > 0 && b.height > 0 && b.left < left + cw && b.right > left;
        { const b = q("#coreHud"); if (under(b) && b.top > H * 0.3) floor = Math.min(floor, b.top - 8); }   // (THE CORE, should it lie under its width. The dock, CARDS, the PACK and the enemy card are hidden while it is open, so it keeps the foot: game.html body.flyOpen, build 2026-11-12g)
        for (const sel of ["#hudLeft", "#hudCentre", "#facilityNewChip", "#btnQuests"]) { const b = q(sel); if (under(b) && b.bottom < H / 2) ceil = Math.max(ceil, b.bottom + 8); }   // (the top left: QUESTS since build 2026-11-12g; the crystals, the bars and NEW GAME before THE CORE)
        if (typeof _dlgBox !== "undefined" && _dlgBox.w > 0 && _dlgBox.x < left + cw && _dlgBox.x + _dlgBox.w > left && _dlgBox.y + _dlgBox.h < H / 2) ceil = Math.max(ceil, Math.round(_dlgBox.y + _dlgBox.h) + 8);   // (the Crystal's words under QUESTS: js/dialogue.js)
        const lift = own && tab && tab.height > 0 ? Math.max(0, own.top - tab.top) : 0;   // (how far the tab stands above it)
        // taller than the room between them (a list or a tray open on a short screen, builds 2026-11-10d and e): its right column scrolls inside it, so it never runs under the top left or the dock
        const sc = E.body, hid = sc && sc.scrollHeight > sc.offsetHeight ? sc.scrollHeight - sc.offsetHeight : 0, natural = ch + hid, room = floor - ceil - lift;   // (its box, not its client height: a scrollbar is not its content)   // (its body: its ATTACK and its card slots, the right of the card, build 2026-11-12g)
        if (sc && sc.style) { const cap = natural > room ? Math.max(48, Math.floor(sc.scrollHeight - (natural - room))) : 0, was = parseFloat(sc.style.maxHeight) || 0; if (Math.abs(cap - was) >= 1) { sc.style.maxHeight = cap ? cap + "px" : ""; sc.style.overflowY = cap ? "auto" : ""; sc.style.overflowX = cap ? "hidden" : ""; } }   // (whole pixels, written only when it moves: a fraction flipped it every render)
        const top = Math.round(Math.max(ceil + lift, floor - Math.min(natural, room)));
        root.style.left = left + "px"; root.style.top = top + "px";
    }
}
// the squad's corner shows the stack and the tool, or a member's card in their place (game.html: body.flyOpen hides the two)
function _sfCorner(on) {
    const b = typeof document !== "undefined" && document.body && document.body.classList ? document.body.classList : null;
    if (b && b.contains("flyOpen") !== on) b.toggle("flyOpen", on);
}
