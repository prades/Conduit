// ─────────────────────────────────────────────────────────
//  THE DIALOGUE BOX — whoever is talking, their picture, and what they said (docs/TUTORIAL.md, "The Crystal speaks")
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2026-11-01): "I want the text in this game to be like an RPG or a JRPG, where the little player or whoever's talking pops up at the bottom, little picture, and it shows the dialogue that they said."
// A QUEUE of lines. A line has a SPEAKER (DLG_SPEAKERS: the Crystal, the player, Side Quest; or a follower) and its words, and is drawn as one slab at the bottom of the screen: the speaker's picture in a square slab at
// the left, their name over the words, the words typed out a few letters a frame, three lines at a time (longer words turn their pages). A typed page waits a reading pace (dwell + perChar a letter) and the next comes; a tap
// on the box, Enter or Space ends the typing, else turns the page, else lets the line go. A HELD line (Side Quest at his station, js/sidequest.js) stays until its sayer replaces or dismisses it (a tap on it asks the sayer:
// onTap, his NEXT), with its CHOICE buttons in the box when there is a choice to make (I PROMISE / NO PROMISES). While a panel is open (the pack, the class picker, the roster, SETTINGS, the quest box...) the box is not drawn
// and the line waits. Nothing here is saved: whoever says a thing once keeps the record (js/tutorial.js S.said, which the save keeps).
// WALKED AWAY FROM (the owner, 2026-12-11: "If you walk away from somebody for a quest, it should close and then in the quest line or the quest log it says go talk to whoever and whenever you
// go back the quest for the dialog box comes back up"): a quest's held line is its sayer's to close when you leave them and say again when you come back (dialogueDismiss, then dialogueSay with
// the same key), its quest box saying to go and talk to them: Side Quest (js/sidequest.js _sqNear), the Crystal's FEED IT (js/circuittutorial.js CIRCUIT_TUTORIAL.talk). docs/TUTORIAL.md, "The Crystal speaks".
// WHO SPEAKS: the Crystal gives the tutorial and the class's stage (js/tutorial.js), the player notes the quest line's turns (js/quests.js), Side Quest talks at his station (js/sidequest.js). Fight feedback (hits, numbers,
// the queen's calls) stays as floating text in the world: it is not talk.
// WHERE: on a tablet or a desktop (THE CORNERS, js/party.js hudCorners) at the top left, under QUESTS, since build 2026-11-12g (the owner: "put the quest information stuff at the top left"; it stood at the foot,
// between the squad's corner and the target's, before); on a phone above the squad bar's row and the battle tool's chip, centred in the room it has. At most DIALOGUE.w wide.
const DIALOGUE = {
    w: 680, h: 118, port: 118, pad: 12, gap: 14,  // the box at its widest; its height; the room the portrait takes at its left; the padding; the gap between the portrait and the words
    big: 1.4, rise: 22, tagH: 24,
    shake: 2, shakeAfter: 18,                     // AN EXCITED LINE (the owner, 2026-12-05: the avatar can "jiggle and buzz"; "Excited lines", "Small shake"): a page with a "!" or a shouted word (3 capitals or more) shakes its portrait by up to `shake` px while it types and `shakeAfter` frames after                 // THE BIG PORTRAIT (the owner, 2026-12-05: "Big portraits"; the draft, "Love all these"): its size, the box's height times this, standing out of the box's top by `rise`; the name tag's height
    cps: 2,                                       // letters typed a frame
    dwell: 150, perChar: 2.4,                     // a typed page stays dwell + perChar × its letters frames (a short line about 3 s, a full page about 9) before the next comes
    lines: 3, lineH: 20, charW: 9.1, size: 15,    // lines of words a page, their pitch, a letter's width at `size` px mono (the wrap's budget), and that size
    charWG: 8.5,                                  // a letter's width in the glass look's face (Saira, `size` + 2 px): a line of capitals is made smaller to fit
    battleW: 500,                                 // its width at most in a battle with a robot (beside its card)
    margin: 12, above: 10,                        // the gutter at the screen's edges; the gap over the dock or the squad row
    choiceH: 40, cursor: 28,                      // the choice buttons' height; the ▼'s blink (frames)
    choiceH3: 80,                                 // a choice of three parts (its label, `sub` and `sub2`: the starter decks' pick, 2026-12-20), the buttons' height
    perRow: 3,                                    // choices to a row; more go on another row under it (build 2026-11-09a: Side Quest's six roles)
    place: 15,                                    // frames a measured place is kept (the page's rectangles are not asked for every frame)
};
const DLG_SPEAKERS = {
    crystal:   { name: () => "THE CRYSTAL", col: () => "#19e6c1" },
    player:    { name: () => { const c = typeof playerClass === "function" ? playerClass() : null; return c ? c.name : "YOU"; }, col: () => { const c = typeof playerClass === "function" ? playerClass() : null; return c ? c.colour : "#ffe733"; } },
    sidequest: { name: () => typeof SIDEQUEST !== "undefined" ? SIDEQUEST.name : "SIDE QUEST", col: () => typeof SIDEQUEST !== "undefined" ? SIDEQUEST.col : "#9fd8ff" },
};
let _dlgQueue = [], _dlgCur = null, _dlgBtns = [], _dlgPlaceAt = -1, _dlgPlaceK = null;
const _dlgBox = { x: 0, y: 0, w: 0, h: 0 };   // where the box is drawn this frame (w 0: not drawn): the taps and the tests read it

function _dlgFrame() { return typeof frame !== "undefined" ? frame : 0; }
// the speaker's name and colour now (a class picked, a follower's element)
function dialogueSpeaker(who) {
    if (who && typeof who === "object" && who.isRobot) return { id: "robot", name: who.name || "ROBOT", col: who.col || "#ffe733", sub: (who.style ? String(who.style).toUpperCase() + " \u00b7 " : "") + "CHALLENGER" };   // a Circuit robot (js/circuit.js circuitSpeaker)
    if (who && typeof who === "object") { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === who.element) : null; return { id: "unit", name: typeof unitTypeLabel === "function" ? unitTypeLabel(who) : "FOLLOWER", col: e ? e.color : "#8aa0c8", sub: (e && !e.none ? e.label + " \u00b7 " : "") + (typeof roleLabel === "function" ? roleLabel(who.role === "sniper" || who.role === "camper" ? who.role : "brawler") : "") }; }
    const sp = DLG_SPEAKERS[who] || DLG_SPEAKERS.player; return { id: DLG_SPEAKERS[who] ? who : "player", name: sp.name(), col: sp.col() };
}
// SAY: who ("crystal", "player", "sidequest", or a follower), text (one string, or an array: its pages), opts { key, group, col, hold, now, choices: [{ label, col, fn, sub }], onTap }
//   (a choice's `sub`: a second, smaller line under its label, shrunk to fit: Side Quest's cards, their price)
//   key: a line already queued or showing with this key is not added again;  group: the sayer's name, for dismissal and replacement;  col: a tint for this one line (the speaker's colour else)
//   hold: it stays until replaced or dismissed;  now: it shows at once, in place of the line showing (which goes back to the front of the queue, unless it is the same group's: then it is replaced)
function dialogueSay(who, text, opts) {
    opts = opts || {};
    const pages = (Array.isArray(text) ? text : [text]).map(t => t == null ? "" : String(t).trim()).filter(t => t.length);
    if (!pages.length) return null;
    const key = opts.key || null;
    if (key) { if (_dlgCur && _dlgCur.key === key) return _dlgCur; const q = _dlgQueue.find(l => l.key === key); if (q) return q; }
    const sp = dialogueSpeaker(who);
    const L = { who, id: sp.id, name: sp.name, sub: sp.sub || null, col: opts.col || sp.col, pages, flow: null, page: 0, shown: 0, t: 0, key, group: opts.group || null, hold: !!opts.hold, life: opts.life > 0 ? opts.life : 0, perRow: opts.perRow > 0 ? opts.perRow : 0,   /* (its choices to a row, when not DIALOGUE.perRow: the starter decks' three, one a row, so each one's words are read whole, 2026-12-19) */ choices: opts.choices && opts.choices.length ? opts.choices : null, onTap: typeof opts.onTap === "function" ? opts.onTap : null, foot: opts.foot || null,   /* (small words at the box's foot, once typed: what a tap does: a Circuit robot's question, js/circuit.js CIRCUIT.ask) */ at: _dlgFrame() };
    if (opts.now) { const was = _dlgCur; _dlgCur = L; if (was && !(L.group && was.group === L.group)) { was.flow = null; was.page = 0; was.shown = 0; was.t = 0; _dlgQueue.unshift(was); } }
    else _dlgQueue.push(L);
    return L;
}
// a group's lines go, queued and showing (Side Quest's, when you walk away from him)
function dialogueDismiss(group) {
    let n = 0; _dlgQueue = _dlgQueue.filter(l => { const g = l.group === group; if (g) n++; return !g; });
    if (_dlgCur && _dlgCur.group === group) { _dlgCur = null; n++; }
    return n;
}
function dialogueClear() { _dlgQueue = []; _dlgCur = null; _dlgBtns = []; _dlgBox.w = 0; }
function dialogueCurrent() { return _dlgCur; }
// what is showing, then what waits (the tests read this)
function dialogueLines() { return (_dlgCur ? [_dlgCur] : []).concat(_dlgQueue).map(l => ({ who: l.id, name: l.name, col: l.col, text: l.pages.join(" "), key: l.key, group: l.group, hold: l.hold, choices: l.choices ? l.choices.map(c => c.label) : null })); }
function dialogueOn() { return !!_dlgCur && !dialoguePaused(); }
// a panel is open: the box is not drawn and the line waits (the website's background shows nothing either: js/attract.js)
function dialoguePaused() {
    return !!((typeof classPickerOpen !== "undefined" && classPickerOpen) || (typeof invPanelOpen !== "undefined" && invPanelOpen) || (typeof settingsPanelOpen !== "undefined" && settingsPanelOpen)
        || (typeof infoPanelOpen !== "undefined" && infoPanelOpen) || (typeof armoryPanelOpen !== "undefined" && armoryPanelOpen)
        || (typeof cardsPanelOpen !== "undefined" && cardsPanelOpen) || (typeof ccOpenTab !== "undefined" && ccOpenTab) || (typeof questBoxOpen !== "undefined" && questBoxOpen)
        || (typeof attractOn === "function" && attractOn()) || (typeof evolveRoomShown === "function" && evolveRoomShown()));   // (THE EVOLVE ROOM, js/evolveroom.js)
}

// ── where it goes ──
function _dlgRect(id) {
    try { if (typeof document === "undefined" || !document.getElementById) return null; const el = document.getElementById(id); if (!el || !el.getBoundingClientRect) return null; const r = el.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 && isFinite(r.top) ? r : null; } catch (e) { return null; }
}
// a page element's box by a selector, or null when it is not shown
function _dlgSel(sel) { try { const el = typeof document !== "undefined" && document.querySelector ? document.querySelector(sel) : null; const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; return r && r.width > 0 && r.height > 0 && isFinite(r.top) ? r : null; } catch (e) { return null; } }
// { x, w, bottom }: measured every DIALOGUE.place frames (the page's rectangles cost a layout)
function dialoguePlace(force) {
    if (typeof canvas === "undefined" || !canvas) return { x: DIALOGUE.margin, w: DIALOGUE.w, bottom: 600, W: 0, H: 0 };
    const f = _dlgFrame(), K = _dlgPlaceK;
    if (!force && K && f - _dlgPlaceAt >= 0 && f - _dlgPlaceAt < DIALOGUE.place && K.W === canvas.width && K.H === canvas.height) return K;
    const W = canvas.width, H = canvas.height, corner = typeof hudCorners === "function" && hudCorners();
    let bottom = typeof uiBottomSafe === "function" ? uiBottomSafe() : H - 8, left = DIALOGUE.margin, right = W - DIALOGUE.margin, top = null;
    if (corner) {
        // AT THE TOP LEFT (build 2026-11-12g; the owner, 2026-11-12: "And you can put the quest information stuff at the top left. Plenty of freedom for that."): the box hangs under QUESTS (game.html), its left
        // on the button's, as wide as it may be short of the room's name and the network's panel at the top right (js/facilitynet.js _fnRect). Until then it stood at the foot, between the squad's corner and THE CORE.
        const q = _dlgSel("#btnQuests"), at = q && q.top < H / 2 && q.left < W / 2 ? q : null;
        const qb = at ? (isFinite(at.bottom) ? at.bottom : at.top + (at.height || 0)) : 0;   // (a rectangle without its bottom: the test sandbox's)
        left = at ? Math.round(at.left) : DIALOGUE.margin; top = (at ? Math.round(qb) + DIALOGUE.above : DIALOGUE.margin) + DIALOGUE.rise;   // (room over it for the portrait standing out of its top)
        const net = typeof _fnRect !== "undefined" && _fnRect && _fnRect.w > 0 ? { left: _fnRect.x, top: _fnRect.y, width: _fnRect.w } : null, low = top + DIALOGUE.h + 2 * (DIALOGUE.choiceH + 10);   // (as tall as it is with two rows of choices)
        for (const r of [_dlgRect("hudRight"), net, _dlgSel("body.cb-on #cbScreen .cb-acts")]) if (r && r.width > 0 && r.left > W / 2 && r.top < low) right = Math.min(right, Math.round(r.left) - DIALOGUE.gap);
        // IN A BATTLE, IN GLASS (2026-12-25): under the turn's tag and beside the robot's card, whose words they mostly are, `battleW` wide at most; it hung at the top left, over the log
        const rob = typeof glassOn === "function" && glassOn() ? _dlgSel("body.cb-on #cbScreen #cbFan .cf-rob") : null;
        if (rob && rob.left > W / 2 - 40) { const cam = _dlgSel("body.cb-on #cbScreen .cb-cam"), tag = _dlgSel("body.cb-on #cbScreen .cb-turn"), peek = _dlgSel("body.cb-on #cbScreen .cb-peek"), edge = cam && cam.top < 60 ? Math.min(cam.left, rob.left) : rob.left, bw = Math.min(DIALOGUE.battleW, edge - DIALOGUE.gap - DIALOGUE.margin);
            if (bw >= 300) { right = Math.round(edge) - DIALOGUE.gap; left = right - bw; top = Math.round((tag ? tag.bottom : 0) + DIALOGUE.above) + DIALOGUE.rise; if (peek && left < peek.right + 8 && top - DIALOGUE.rise < peek.bottom + 8) top = Math.round(peek.bottom + 8) + DIALOGUE.rise; } }
        bottom = top + DIALOGUE.h + DIALOGUE.above;
    } else {   // a phone: over the squad's row and the tool's chip, and clear of the round buttons at the right edge (SETTINGS, QUESTS: js/settings.js, js/questbox.js)
        for (const id of ["squadBar", "mixTool"]) { const r = _dlgRect(id); if (r && r.top > H * 0.45) bottom = Math.min(bottom, Math.round(r.top)); }
        if (typeof dockHasMenus === "function" && !dockHasMenus()) right = Math.min(right, W - 50);
    }
    if (right - left < 240) { left = DIALOGUE.margin; right = W - DIALOGUE.margin; }   // (no room: the box takes the width, over them)
    const w = Math.min(DIALOGUE.w, right - left), x = top !== null ? left : Math.round((left + right) / 2 - w / 2);   // (at the top left it keeps its left on QUESTS'; a phone's is centred in its room)
    _dlgPlaceAt = f; return (_dlgPlaceK = { x, w, top, bottom: bottom - DIALOGUE.above, W, H });   // (top: the box hangs from there and grows down with its choices; else it stands on bottom and grows up)
}

// ── the words, typed ──
function _dlgChars(w) { return Math.max(14, Math.floor((w - DIALOGUE.pad - DIALOGUE.port - DIALOGUE.gap - 22) / (_dlgGlass() ? DIALOGUE.charWG : DIALOGUE.charW))); }   // letters a line in a box w wide
// the line's pages for this width: each page of words wrapped, three lines to a page
function _dlgFlow(L, chars) {
    if (L.flow && L.flow.chars === chars) return L.flow;
    const pages = []; for (const p of L.pages) { const ls = typeof uiWrap === "function" ? uiWrap(p, chars) : [p]; for (let i = 0; i < ls.length; i += DIALOGUE.lines) pages.push(ls.slice(i, i + DIALOGUE.lines)); }
    L.flow = { chars, pages: pages.length ? pages : [[""]] }; if (L.page >= L.flow.pages.length) L.page = L.flow.pages.length - 1; L.shown = Math.min(L.shown, _dlgPageLen(L));
    return L.flow;
}
function _dlgPageLen(L) { const pg = L.flow ? L.flow.pages[L.page] : null; return pg ? pg.reduce((n, l) => n + l.length, 0) : 0; }
function _dlgPages(L) { return L.flow ? L.flow.pages.length : L.pages.length; }
// each frame (js/facilitytutorial.js facilityTutorialTick): the next line comes up, the words type, a typed page waits its reading pace and turns
function dialogueTick() {
    if (dialoguePaused()) return;
    if (!_dlgCur) { if (!_dlgQueue.length) return; _dlgCur = _dlgQueue.shift(); }
    const L = _dlgCur; _dlgFlow(L, _dlgChars(dialoguePlace().w)); const len = _dlgPageLen(L);
    if (L.shown < len) { L.shown = Math.min(len, L.shown + DIALOGUE.cps); L.t = 0; return; }
    L.t++;
    if (L.page + 1 >= _dlgPages(L) && (L.hold || L.choices)) return;   // (a held line, or a choice to make: it waits for its sayer, or for the buttons)
    if (L.t >= (L.life || DIALOGUE.dwell + DIALOGUE.perChar * len)) _dlgTurn();   // (a SHORT line, opts.life: its typed page stays that many frames: a robot's challenge in a card battle, js/circuit.js _ciTalk)
}
function _dlgTurn() { const L = _dlgCur; if (!L) return false; if (L.page + 1 < _dlgPages(L)) { L.page++; L.shown = 0; L.t = 0; return true; } _dlgCur = null; return true; }
// a tap on the box, Enter or Space: the typing ends; else the page turns; else the line goes (a held line asks its sayer; a choice is made on its buttons)
function dialogueAdvance() {
    const L = _dlgCur; if (!L || dialoguePaused()) return false;
    const len = _dlgPageLen(L); if (L.shown < len) { L.shown = len; L.t = 0; return true; }
    if (L.page + 1 < _dlgPages(L)) return _dlgTurn();
    if (L.choices) return true;
    if (L.hold) { if (L.onTap) L.onTap(); return true; }
    _dlgCur = null; return true;
}

// ── the taps (js/input.js: a press on the box is the box's: no ring, no move order, no long press) ──
function _dlgBtnAt(ex, ey) { return _dlgBtns.find(b => ex >= b.x && ex <= b.x + b.w && ey >= b.y && ey <= b.y + b.h) || null; }
function dialoguePress(ex, ey) { if (!_dlgCur || _dlgBox.w <= 0 || dialoguePaused()) return false; if (_dlgBtnAt(ex, ey)) return true; const B = _dlgBox; return ex >= B.x && ex <= B.x + B.w && ey >= B.y && ey <= B.y + B.h; }
function dialogueTap(ex, ey) {
    if (!dialoguePress(ex, ey)) return false;
    const b = _dlgBtnAt(ex, ey); if (b) { if (typeof b.fn === "function") b.fn(); return true; }
    dialogueAdvance(); return true;
}

// ── the picture ──
// the speaker, in the portrait square (cx, cy, s wide): the Crystal's shard (js/facilitystyle.js), the player's own sheet facing you (js/hdsprites.js), Side Quest's void walker facing you (js/sidequest.js sqPortrait), a follower's roster picture (js/commandcenter.js)
function _dlgPortrait(L, cx, cy, s, f) {
    const who = L.id === "unit" || L.id === "robot" ? L.who : L.id;
    if (who === "crystal" && typeof _fpCrystal === "function") { _fpCrystal(cx, cy + s * 0.36, s * 0.72, s * 0.27, L.col, f, 3); return; }
    if (who === "player" && typeof _hdImg === "function" && typeof _hdBlit === "function" && typeof HD_BOX !== "undefined") {
        const img = _hdImg("player");
        if (img) { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.37, s * 0.24, s * 0.09, 0, 0, Math.PI * 2); ctx.fill(); _hdBlit(ctx, img, HD_BOX.player, typeof hdCol === "function" ? hdCol(false, f) : 0, typeof hdRow === "function" ? hdRow(1, 1) : 0, cx, cy + s * 0.37, s * 0.0075); return; }
    }
    if (who === "sidequest" && typeof sqPortrait === "function") { sqPortrait(cx, cy, s, f); return; }
    if (who && typeof who === "object" && who.isRobot) { const cv = _dlgRobotPic(L.col, who.id); if (cv) { ctx.drawImage(cv, cx - s * 0.46, cy - s * 0.5, s * 0.92, s * 0.92); return; } }
    if (who && typeof who === "object" && !who.isRobot && typeof _ccThumb === "function" && typeof document !== "undefined" && document.createElement) {
        const ready = !(who.evolved && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[who.evolved] && typeof _evoImg === "function" && !_evoImg(EVOLUTIONS[who.evolved]));   // (its sheet still loading: drawn again next frame, then kept)
        if (!L.cv || !L.cvDone) { const cv = L.cv || document.createElement("canvas"); if (cv) { cv.width = cv.height = 160; try { _ccThumb(cv, who); _dlgSoft(cv); L.cv = cv; L.cvDone = ready; } catch (e) { L.cv = null; } } }
        if (L.cv) { try { ctx.drawImage(L.cv, cx - s * 0.5, cy - s * 0.5, s, s); return; } catch (e) {} }
    }
    // no picture to hand (a sheet still arriving, the test sandbox): the speaker's initial in their colour
    ctx.fillStyle = L.col; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(cx, cy, s * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = "#05070f"; ctx.font = "italic 900 " + Math.round(s * 0.36) + "px " + (typeof UI_FONT !== "undefined" ? UI_FONT : "sans-serif"); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(L.name).charAt(0), cx, cy + 1);
}
// a picture's edge faded out round it (the big portrait stands in its glow, no square behind it)
function _dlgSoft(cv) { const g = cv.getContext && cv.getContext("2d"); if (!g || !g.createRadialGradient) return; const W = cv.width, gr = g.createRadialGradient(W / 2, W * 0.54, W * 0.3, W / 2, W * 0.54, W * 0.5); gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.globalCompositeOperation = "destination-in"; g.fillStyle = gr; g.fillRect(0, 0, W, W); g.restore(); }
// TOASTY'S PICTURE (the owner, 2026-12-23 evening interview, v2: sleek stainless smart toaster, pristine, small, blank black screen with a few
// smart-breakfast gestures bent into reactions, empty glowing slots, no toast, NO legs — he hovers — a little flush lever, no cord, silent;
// his 3D body is view3d/robot.js view3dToasty): drawn once on a canvas in the same shapes, holding the READY gesture.
let _dlgToasty = null;
function _dlgToastyPic() {
    if (_dlgToasty) return _dlgToasty; if (typeof document === "undefined" || !document.createElement) return null;
    const cv = document.createElement("canvas"); cv.width = cv.height = 160; const g = cv.getContext && cv.getContext("2d"); if (!g) return null;
    const rr = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
    g.save(); g.translate(80, 82); g.rotate(-0.03);   // hovering, a touch cocked: feisty, impatient
    g.fillStyle = "rgba(255,138,42,0.35)"; g.beginPath(); g.ellipse(0, 66, 46, 9, 0, 0, 6.2832); g.fill();   // the warm underglow he floats on (no legs)
    g.strokeStyle = "#ffb03a"; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 66, 40, 7, 0, 0, 6.2832); g.stroke();
    rr(-54, -40, 108, 94, 20, "#dde5ec"); rr(-54, 36, 108, 18, 9, "#ff8a3a");   // pristine stainless body, fire band
    rr(-40, 52, 80, 8, 4, "#1d2129");   // the hover base, tucked under
    rr(-46, -50, 92, 15, 7, "#aeb9c4");   // top plate
    for (const sx of [-23, 23]) { rr(sx - 15, -48, 30, 9, 4, "#1d2129"); rr(sx - 11, -46, 22, 4, 2, "#ff7a26"); }   // empty slots, elements glowing amber. No toast.
    rr(-44, -32, 88, 70, 12, "#aeb9c4"); rr(-40, -28, 80, 62, 10, "#05070a");   // the blank black screen, steel-rimmed
    g.fillStyle = "#ffb03a"; g.font = "900 19px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("READY", 0, -12);   // one gesture, held: readiness
    for (let i = 0; i < 5; i++) rr(-31 + i * 14, 2, 10, 6, 3, i < 5 ? "#ff7a26" : "rgba(255,176,58,0.25)");   // browning bars, full
    g.strokeStyle = "#ffe9c9"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.arc(0, 14, 15, 0.3, Math.PI - 0.3); g.stroke();   // the grin under it
    rr(54, -24, 4, 34, 2, "#1d2129"); rr(56, -28, 7, 13, 3, "#232830"); rr(56, -28, 7, 4, 2, "#ff8a3a");   // the little lever, almost flush
    g.restore(); _dlgSoft(cv);
    return (_dlgToasty = cv);
}
// SUDS'S PICTURE (the owner, 2026-12-23: the water robot in the Purification Chamber; his 3D body is view3d/robot.js view3dSuds): drawn once on a canvas in the same shapes —
// the rounded pressure hull, glass dome over the bubbling filter tank, gill-frond filter pipes, side purification tanks with gauges, porthole eyes, mouth grille, paddle arms.
let _dlgSuds = null;
function _dlgSudsPic() {
    if (_dlgSuds) return _dlgSuds; if (typeof document === "undefined" || !document.createElement) return null;
    const cv = document.createElement("canvas"); cv.width = cv.height = 160; const g = cv.getContext && cv.getContext("2d"); if (!g) return null;
    const rr = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
    const ell = (x, y, rx, ry, fill, stroke) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); } };
    g.save(); g.translate(80, 88);
    for (const s of [-1, 1]) { rr(s * 34 - 7, 52, 14, 8, 3, "#1d2a33"); }   // skid feet
    for (const s of [-1, 1]) {   // side purification tanks and paddle arms
        rr(s * 58 - 13, -18, 26, 62, 12, "#f2e7cf"); rr(s * 58 - 13, 4, 26, 8, 3, "#4fb6ff");
        ell(s * 58, -24, 10, 10, "#1d2a33"); g.strokeStyle = "#4fb6ff"; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 58, -24); g.lineTo(s * 58 + s * 6, -30); g.stroke();
        g.strokeStyle = "#6fa8b8"; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 44, 34); g.lineTo(s * 62, 48); g.stroke();
        g.save(); g.translate(s * 66, 54); g.rotate(s * 0.4); rr(-5, -14, 10, 28, 5, "#4fb6ff"); g.restore();
    }
    ell(0, 8, 52, 46, "#bfe3ea", "#6fa8b8");   // the pressure hull
    g.strokeStyle = "#4fb6ff"; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 8, 50, 44, 0, 0.35, 2.8); g.stroke();   // its water band
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {   // gill fronds: feathery filter pipes
        g.strokeStyle = "#4fb6ff"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath();
        g.moveTo(s * 42, -22 + i * 13); g.quadraticCurveTo(s * 62, -30 + i * 13, s * 72, -42 + i * 15); g.stroke();
        g.strokeStyle = "#6fa8b8"; g.lineWidth = 3;
        for (let j = 0; j < 4; j++) { const u = 0.3 + j * 0.2; g.beginPath(); g.moveTo(s * (42 + 30 * u), -22 + i * 13 - 18 * u); g.lineTo(s * (46 + 30 * u), -34 + i * 13 - 18 * u); g.stroke(); }
    }
    rr(-24, -58, 48, 18, 7, "#6fa8b8");   // the filter tank
    g.beginPath(); g.arc(0, -56, 27, Math.PI, 0); g.closePath(); g.fillStyle = "rgba(191,234,255,0.5)"; g.fill(); g.strokeStyle = "#4fb6ff"; g.lineWidth = 3; g.stroke();   // the glass dome
    ell(0, -50, 21, 8, "rgba(47,140,255,0.55)");   // clean water in it
    for (const [bx, by, br] of [[-11, -62, 3.5], [2, -72, 4.5], [12, -60, 3], [-3, -58, 2.5]]) ell(bx, by, br, br, "rgba(232,251,255,0.85)");
    for (const s of [-1, 1]) { ell(s * 20, -8, 11, 11, "#dff6ff", "#1d2a33"); ell(s * 20, -8, 4, 4, "#1d2a33"); }   // porthole eyes
    ell(0, 22, 12, 12, null, "#1d2a33");   // the mouth grille
    g.strokeStyle = "#6fa8b8"; g.lineWidth = 3; for (const mx of [-6, 0, 6]) { g.beginPath(); g.moveTo(mx, 13); g.lineTo(mx, 31); g.stroke(); }
    g.restore(); _dlgSoft(cv);
    return (_dlgSuds = cv);
}
// A CIRCUIT ROBOT's picture: the Carrier (img/hud/robot-carrier.png, from the robots' review sheet, design/robots/robots-draft1.png), its accents (robot-carrier-accent.png) washed in its style's colour; made once a colour
// GRAVEL's picture (img/hud/robot-gravel.png, taken from his 3D body, view3d/robot.js view3dGravel: node design/robots/render-gravel.js img/hud 4 portrait)
let _dlgGravel = null;
function _dlgGravelPic() {
    if (_dlgGravel) return _dlgGravel; if (typeof document === "undefined" || !document.createElement) return null; const im = _dlgImg("img/hud/robot-gravel.png"); if (!im) return null;
    const cv = document.createElement("canvas"); cv.width = cv.height = 320; const g = cv.getContext && cv.getContext("2d"); if (!g) return null; g.drawImage(im, 0, 0, 320, 320); _dlgSoft(cv); return (_dlgGravel = cv);
}
const _dlgRobots = {};
function _dlgRobotPic(col, id) {
    if (id === "carrier_fire") return _dlgToastyPic();   // TOASTY (2026-12-23): his own picture, drawn below; the other robots keep the Carrier's
    if (id === "suds") return _dlgSudsPic();   // SUDS (2026-12-23): his own picture, drawn above
    if (id === "gravel") return _dlgGravelPic();   // GRAVEL (2026-12-26): his own, taken from his 3D body
    if (_dlgRobots[col]) return _dlgRobots[col]; if (typeof document === "undefined" || !document.createElement) return null;
    const im = _dlgImg("img/hud/robot-carrier.png"), ac = _dlgImg("img/hud/robot-carrier-accent.png"); if (!im || !ac) return null;
    const cv = document.createElement("canvas"), t = document.createElement("canvas"); cv.width = cv.height = t.width = t.height = 160; const g = cv.getContext("2d"), h = t.getContext("2d"); if (!g || !h) return null;
    g.drawImage(im, 0, 0, 160, 160); h.drawImage(ac, 0, 0, 160, 160); h.globalCompositeOperation = "source-in"; h.fillStyle = col; h.fillRect(0, 0, 160, 160); g.drawImage(t, 0, 0); _dlgSoft(cv);
    return (_dlgRobots[col] = cv);
}
const _dlgImgs = {};
function _dlgImg(p) { if (typeof Image === "undefined") return null; let im = _dlgImgs[p]; if (!im) { im = _dlgImgs[p] = new Image(); im.src = typeof imgSrc === "function" ? imgSrc(p) : p; } return im.complete && im.naturalWidth ? im : null; }
// the box's outline: its corners cut, as the battle's plates (js/cardfan.js)
function _dlgMix(col, a) { const m = /^#?([0-9a-f]{6})$/i.exec(String(col || "")); if (!m) return "rgba(25,230,193," + a + ")"; const v = parseInt(m[1], 16); return "rgba(" + (v >> 16) + "," + ((v >> 8) & 255) + "," + (v & 255) + "," + a + ")"; }
function _dlgPath(x, y, w, h, c) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.closePath(); }
// the box (js/game.js render, over the picture and under the panels)
// a page is excited when it has a "!" or a shouted word (3 capitals or more, not a name in the tag)
function _dlgExcited(pg) { const t = (pg || []).join(" "); return /!/.test(t) || /\b[A-Z]{3,}\b/.test(t); }
// a line of words cut into at most `n` lines that fit `maxW` at `size` (the last line keeps the rest: uiCaptionFit shrinks it)
function _dlgWrap(text, size, maxW, n) {
    ctx.save(); ctx.font = typeof uiMono === "function" ? uiMono(size) : size + "px monospace"; const out = []; let cur = "";
    for (const w of String(text).split(" ")) { const t = cur ? cur + " " + w : w; if (cur && ctx.measureText(t).width > maxW && out.length < n - 1) { out.push(cur); cur = w; } else cur = t; }
    if (cur) out.push(cur); ctx.restore(); return out;
}
// THE BOX IN GLASS (docs/UI-STYLE.md "The glass look"; the owner: glass "a hard staple", 2026-12-25 "fix it up in that glass aesthetic"): the canvas's own version of the panes' glass: a leaning
// pane, clear at the top and dark enough under the words, a gloss across its shoulder, a lip of light, an edge from white through the speaker's colour; the name on a chip of coloured glass; the
// words in the kit's face (Saira). Painted once a line into a picture of its own (_dlgGlassPane) and stamped each frame, so a frame costs one drawImage. The look the agent's, PROVISIONAL.
const _dlgGlass = () => typeof glassOn === "function" && glassOn();
const DLG_FACE = '"GL Saira", "Segoe UI", system-ui, sans-serif';
let _dlgPaneK = "", _dlgPaneCv = null;
function _dlgRound(g, x, y, w, h, r, lean) {   // a rounded pane that leans as the kit's do (lean: how far its top stands right of its foot, px)
    const t = k => x + lean * (0.5 - (k - y) / h); g.beginPath(); g.moveTo(t(y) + r, y); g.lineTo(t(y) + w - r, y); g.quadraticCurveTo(t(y) + w, y, t(y + r) + w, y + r); g.lineTo(t(y + h - r) + w, y + h - r); g.quadraticCurveTo(t(y + h) + w, y + h, t(y + h) + w - r, y + h);
    g.lineTo(t(y + h) + r, y + h); g.quadraticCurveTo(t(y + h), y + h, t(y + h - r), y + h - r); g.lineTo(t(y + r), y + r); g.quadraticCurveTo(t(y), y, t(y) + r, y); g.closePath();
}
function _dlgGlassPane(w, h, col, k) {   // the pane as a picture, `m` px of room round it for its glow (k: the canvas's own scale)
    const m = 16, key = [w, h, col].join("|"); if (_dlgPaneK === key && _dlgPaneCv) return _dlgPaneCv; if (typeof document === "undefined" || !document.createElement) return null;
    const cv = document.createElement("canvas"), g = cv.getContext && cv.getContext("2d"); if (!g || typeof g.quadraticCurveTo !== "function" || typeof g.createLinearGradient !== "function") return null;
    cv.width = Math.ceil((w + m * 2) * 2); cv.height = Math.ceil((h + m * 2) * 2); g.scale(2, 2); g.translate(m, m); const lean = Math.min(26, h * 0.16), path = i => _dlgRound(g, i, i, w - i * 2, h - i * 2, 12 - i, lean);
    for (let i = 5; i > 0; i--) { g.lineWidth = i * 4; g.strokeStyle = _dlgMix(col, 0.055); path(0); g.stroke(); }   // (its glow: a few soft strokes, no shadow)
    path(0); { const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, "rgba(70,92,140,0.80)"); b.addColorStop(0.36, "rgba(22,34,66,0.86)"); b.addColorStop(1, "rgba(8,14,32,0.90)"); g.fillStyle = b; g.fill(); }
    g.save(); path(0); g.clip();
    { const t = g.createLinearGradient(0, 0, w * 0.62, 0); t.addColorStop(0, _dlgMix(col, 0.42)); t.addColorStop(1, _dlgMix(col, 0)); g.fillStyle = t; g.fillRect(-lean, 0, w + lean * 2, h); }
    { const t = g.createLinearGradient(0, 0, 0, h * 0.46); t.addColorStop(0, "rgba(255,255,255,0.40)"); t.addColorStop(1, "rgba(255,255,255,0.02)"); g.fillStyle = t; g.fillRect(-lean, 0, w + lean * 2, h * 0.46); }
    for (const [a, b, o] of [[0.10, 0.17, 0.20], [0.19, 0.205, 0.14], [0.70, 0.735, 0.10]]) { g.beginPath(); g.moveTo(w * a + 34, 0); g.lineTo(w * b + 34, 0); g.lineTo(w * b - 6, h); g.lineTo(w * a - 6, h); g.closePath(); g.fillStyle = "rgba(255,255,255," + o + ")"; g.fill(); }   // (the gloss)
    g.restore();
    path(1); { const e = g.createLinearGradient(0, 0, w * 0.8, h); e.addColorStop(0, "#ffffff"); e.addColorStop(0.28, col); e.addColorStop(0.72, col); e.addColorStop(1, "#3d6cff"); g.strokeStyle = e; g.lineWidth = 2; g.stroke(); }
    path(2.6); g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 1; g.stroke();
    cv._m = m; _dlgPaneK = key; return (_dlgPaneCv = cv);
}
// the name's chip: a slanted piece of the speaker's own coloured glass over the pane's top edge, what it is beside it
function _dlgGlassTag(L, tx, y, tw) {
    const th = DIALOGUE.tagH + 2, ty = y - th / 2 - 3, x0 = tx - 10, font = (n, w) => { ctx.font = "italic " + w + " " + n + "px " + DLG_FACE; }; font(16, 800); const nw = ctx.measureText(L.name).width; font(10, 700); const sw = L.sub ? ctx.measureText(L.sub).width + 12 : 0, w = Math.min(tw + 10, nw + sw + 32);
    _dlgRound(ctx, x0, ty, w, th, 6, 5); ctx.fillStyle = "#0b1326"; ctx.fill(); { const g = ctx.createLinearGradient(0, ty, 0, ty + th); g.addColorStop(0, _dlgMix(L.col, 0.95)); g.addColorStop(0.5, _dlgMix(L.col, 0.62)); g.addColorStop(1, _dlgMix(L.col, 0.34)); ctx.fillStyle = g; ctx.fill(); }
    _dlgRound(ctx, x0 + 3, ty + 2, w - 6, th * 0.42, 4, 2); ctx.fillStyle = "rgba(255,255,255,0.34)"; ctx.fill(); _dlgRound(ctx, x0, ty, w, th, 6, 5); ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.lineJoin = "round"; const put = (t, x, n, wt, a) => { font(n, wt); ctx.globalAlpha = a; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(4,9,22,0.72)"; ctx.strokeText(t, x, ty + th / 2 + 1); ctx.fillStyle = "#ffffff"; ctx.fillText(t, x, ty + th / 2 + 1); ctx.globalAlpha = 1; };
    put(L.name, tx + 3, 16, 800, 1); if (L.sub) put(L.sub, tx + 3 + nw + 11, 10, 700, 0.94);
}
function _dlgGlassWords(t, full, x, y, maxW) {   // a line of words in the kit's face, made smaller only if the whole line would not fit
    let n = DIALOGUE.size + 2; ctx.font = "600 " + n + "px " + DLG_FACE; const w = ctx.measureText(full).width; if (w > maxW && w > 0) { n = Math.max(11, n * maxW / w); ctx.font = "600 " + n.toFixed(1) + "px " + DLG_FACE; }
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(4,9,22,0.62)"; ctx.strokeText(t, x, y); ctx.fillStyle = "#f4f8ff"; ctx.fillText(t, x, y);
}
function dialogueDraw() {
    _dlgBox.w = 0; _dlgBtns = [];
    const L = _dlgCur; if (!L || dialoguePaused() || typeof ctx === "undefined" || typeof uiSlab !== "function") return;
    const P = dialoguePlace(), f = _dlgFrame(), pad = DIALOGUE.pad, ps = DIALOGUE.port, w = P.w, flow = _dlgFlow(L, _dlgChars(w)), pg = flow.pages[L.page], len = _dlgPageLen(L), typed = L.shown >= len, last = L.page + 1 >= flow.pages.length;
    const per = L.perRow || DIALOGUE.perRow, choices = L.choices && last && typed ? L.choices : null, rows = choices ? Math.ceil(choices.length / per) : 0;   // (more than DIALOGUE.perRow choices wrap onto more rows: Side Quest's six roles, build 2026-11-09a)
    const CH = choices && choices.some(c => c && c.sub2) ? DIALOGUE.choiceH3 : DIALOGUE.choiceH;   // (a choice of three lines: every button of the box that tall)
    const h = DIALOGUE.h + (choices ? rows * (CH + 10) : 0), x = P.x, y = P.top !== null && P.top !== undefined ? P.top : P.bottom - h;
    _dlgBox.x = x; _dlgBox.y = y; _dlgBox.w = w; _dlgBox.h = h;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // THE BOX: its corners cut, washed in the speaker's colour at the left, its rim in that colour
    const glass = _dlgGlass(), pane = glass ? _dlgGlassPane(w, h, L.col) : null;
    if (pane) ctx.drawImage(pane, x - pane._m, y - pane._m, w + pane._m * 2, h + pane._m * 2);
    else { const gr = ctx.createLinearGradient(x, 0, x + w * 0.6, 0); gr.addColorStop(0, _dlgMix(L.col, 0.24)); gr.addColorStop(1, "rgba(7,11,24,0.96)"); _dlgPath(x, y, w, h, 14); ctx.fillStyle = "rgba(7,11,24,0.96)"; ctx.fill(); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = L.col; ctx.stroke(); }
    // THE BIG PORTRAIT: out of the box's top at its left, in a glow of the speaker's colour
    const S = Math.round(h * DIALOGUE.big), pcx = x + 8 + ps / 2, pcy = y + h - S / 2 - 2;
    { const gl = ctx.createRadialGradient(pcx, pcy, 0, pcx, pcy, S * 0.48); gl.addColorStop(0, _dlgMix(L.col, 0.42)); gl.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(pcx, pcy, S * 0.48, 0, Math.PI * 2); ctx.fill(); }
    const sh = _dlgExcited(pg) && (!typed || L.t < DIALOGUE.shakeAfter) ? DIALOGUE.shake : 0;   // an excited line: the portrait shakes
    ctx.save(); try { _dlgPortrait(L, pcx + (sh ? Math.round(Math.sin(f * 2.1) * sh) : 0), pcy + (sh ? Math.round(Math.cos(f * 2.9) * sh * 0.6) : 0), S, f); } catch (e) {} ctx.restore();
    const tx = x + 8 + ps + DIALOGUE.gap, tw = x + w - 22 - tx;
    // THE NAME TAG: on the box's top edge, in the speaker's colour, the name dark on it and what it is beside it
    if (pane) _dlgGlassTag(L, tx, y, tw);
    else { const th = DIALOGUE.tagH, ty = y - th / 2 - 2; ctx.font = "italic 900 15px " + (typeof UI_FONT !== "undefined" ? UI_FONT : "sans-serif"); const nw = ctx.measureText(L.name).width; ctx.font = (typeof uiMono === "function" ? uiMono(10) : "10px monospace"); const sw = L.sub ? ctx.measureText(L.sub).width + 10 : 0, tgw = Math.min(tw + 10, nw + sw + 34);
      ctx.fillStyle = L.col; ctx.beginPath(); ctx.moveTo(tx - 12 + 9, ty); ctx.lineTo(tx - 12 + tgw, ty); ctx.lineTo(tx - 12 + tgw - 9, ty + th); ctx.lineTo(tx - 12, ty + th); ctx.closePath(); ctx.fill();
      ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = "#05070f"; ctx.font = "italic 900 15px " + (typeof UI_FONT !== "undefined" ? UI_FONT : "sans-serif"); ctx.fillText(L.name, tx + 2, ty + th / 2 + 1);
      if (L.sub) { ctx.font = (typeof uiMono === "function" ? uiMono(10) : "10px monospace"); ctx.globalAlpha = 0.75; ctx.fillText(L.sub, tx + 2 + nw + 10, ty + th / 2 + 1); ctx.globalAlpha = 1; } }
    let n = 0, yy = y + pad + 24;
    for (const ln of pg) { if (n >= L.shown) break; const part = L.shown - n >= ln.length ? ln : ln.slice(0, L.shown - n); n += ln.length; if (pane) _dlgGlassWords(part, ln, tx, yy, tw); else uiCaption(part, tx, yy, "#e8f0ff", "left", DIALOGUE.size); yy += DIALOGUE.lineH; }
    if (typed && !choices && (!last || !L.hold || L.onTap) && Math.floor(f / DIALOGUE.cursor) % 2 === 0) {   // the ▼: a tap turns the page, lets the line go, or (a held line with a NEXT) asks its sayer
        ctx.fillStyle = L.col; const cx = x + w - 24, cy = y + h - 15; ctx.beginPath(); ctx.moveTo(cx - 6, cy - 4); ctx.lineTo(cx + 6, cy - 4); ctx.lineTo(cx, cy + 4); ctx.closePath(); ctx.fill();
    }
    if (L.foot && typed && last && !choices) uiCaption(L.foot, x + w - 40, y + h - 15, L.col, "right", 12);
    if (choices && typeof uiButton === "function") {
        const k = Math.min(choices.length, per), bw = Math.floor((tw - 10 * (k - 1)) / k), by0 = y + h - pad - rows * CH - (rows - 1) * 10;
        choices.forEach((c, i) => {
            const row = Math.floor(i / per), col = i % per;
            const r = { x: tx + col * (bw + 10), y: by0 + row * (CH + 10), w: bw, h: CH, label: c.label, fn: c.fn, yes: c.yes, sub: c.sub || null, sub2: c.sub2 || null, card: c.card || null };
            if (c.sub2 && typeof uiCaptionFit === "function") {   // (a choice of three parts: the label up top, the sub under it whole on up to two lines, the sub2 at the foot)
                uiSlab(r.x, r.y, r.w, r.h, c.col || L.col, false, null); uiTextFit(c.label, r.x + r.w / 2, r.y + 17, 15, "#fff", "center", r.w - 20);
                const ln = _dlgWrap(c.sub || "", 12, r.w - 16, 2), mid = r.y + (ln.length > 1 ? 37 : 44); ln.forEach((t, k) => uiCaptionFit(t, r.x + r.w / 2, mid + k * 15, "#dfe8ff", "center", 12, r.w - 14));
                uiCaptionFit(c.sub2, r.x + r.w / 2, r.y + r.h - 12, "#8aa0c8", "center", 11, r.w - 14); }
            else if (c.sub && typeof uiCaptionFit === "function") { uiButton(r, c.label, c.col || L.col, false, 15, " "); uiCaptionFit(c.sub, r.x + r.w / 2, r.y + r.h * 0.76, "#8aa0c8", "center", 12, r.w - 14); }   // (the label up top, the sub shrunk to fit under it)
            else uiButton(r, c.label, c.col || L.col, false, 16);
            _dlgBtns.push(r);
        });
    }
    ctx.restore();
}
// Enter or Space: as a tap on the box (not from a button or a field that has the keyboard)
try { if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", e => { if (!e || e.repeat || !_dlgCur || !(typeof facilityPlay !== "undefined" && facilityPlay)) return; if ((e.key === "Enter" || e.key === " ") && !(e.target && /INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName || "")) && dialogueAdvance()) e.preventDefault(); }); } catch (e) { /* no page (the test sandbox) */ }
