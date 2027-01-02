// ─────────────────────────────────────────────────────────
//  THE EVOLVE ROOM (docs/UI-STYLE.md "The evolve room")
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-20: "maybe whenever you click evolve, you're inserted into a room where your follower is there, and behind it you can choose, you can rotate a dial, a revolving 3D dial or wheel
// that's laid flat horizontally, and it starts on the neutral unevolved follower, and that's absent from the wheel, and as soon as you flip through the wheel, the character or the follower switches
// to the follower on the wheel and lists the stats and the different attacks somewhere on the screen and asks you if you want to accept." Asked: "All 9, locked ones dim", "Nothing until level 8",
// "A 3D room of its own", "Drafts first"; of the three drafts (design/evolve-room/), "A, dark room plz"; of draft A's wheel, "All these creatures need to face slightly sideways they're mostly facing
// opposite directions right now"; then "You also need to be able to switch the different class types within this. Maybe you can shift it at the top or next to the creature at the bottom", and
// asked, "Evolve into any class" and "Top, by EVOLVE".
// WHAT IT IS: EVOLVE (the glass roster's button on an egg's picture, js/commandcenter.js _ccEvoBtn; EVOLVE NOW on its squad card's picture, js/squadfly.js) opens this room over everything. Where it
// cannot (the look before the glass, ?glass=off; no 3D view, or it failed; the room's own failure) the pickers are as they were (js/cardsui.js energyEvolvePick; the squad card's CHOOSE ITS EVOLUTION).
//   THE ROOM     view3d/evolveroom.js, on a canvas of its own: the follower on a pedestal in front, the wheel behind with a place for each form its class can take and the empty place it starts on
//   THE CLASS    three tabs by EVOLVE at the top: BRAWLER, MAGE, TECHNICIAN. One puts that class's forms on the wheel (the same element kept under the pointer); ACCEPT then evolves it into that
//                class's form, its class the form's for good (js/energy.js energyEvolve's `role`)
//   THE PANEL    on the right: the form under the pointer, its element, family and everyday type, its numbers (each bar against the best of the wheel's), its Ultimate (as tall
//                as what is in it); on the empty place, the follower as it is and how the room works. ACCEPT · EVOLVE under it, lit only for a form it can take now (any level since 2026-12-20, and that element's energy card,
//                or the Circuit's tutorial's gift); a locked form says why
//   ITS ATTACKS  round the follower on the pedestal, no box (the owner, 2026-12-20, of draft A's attack tiles: "Move these attack display tiles to these new locations drop the border and make
//                it kind of wrap around the [creature] and have icons for piercing and crushing or whatever it might be and explain the attacks the secondary mostly"): the basic attack on its
//                left, the Secondary on its right, each line pushed out round the pedestal and the follower (CSS shape-outside); each its kind of hit with that kind's icon, who it hits (its
//                shape's icon and words) and what it does in the card battles' words, the Secondary in full with what it costs and how long it sits out; WEAK and RESISTS bowed under the
//                pedestal, each with its icon
//   THE ULTIMATE a box of its own under the panel, large (the owner, 2026-12-20, the Ultimate circled and arrowed to the room under the panel: "the new row allows for a large ultimate
//                bracket thats shows a picture of its use in battle"): its name, its cost, a picture of it played in a card battle (img/ult/<form>.jpg, taken by tools/ultshots.js), who it
//                hits and what it does
//   TURNING      by hand alone (the owner, 2026-12-20, the swipe bar arrowed: "The swipe info bar is unnecessary, just allow the user to move the wheel with jesters and click on what
//                ever follower"): a swipe across the room, a tap on a form on the wheel or on its tag, the arrow keys; ACCEPT (or Enter) evolves it; BACK (or Escape) shuts the room
// Every number and word here not quoted from the owner is the agent's, PROVISIONAL.
const EVOROOM = { on: false, f: null, room: null, root: null, cv: null, E: null, role: null, places: [], prev: null, top: null, at: 0, aim: 0, drag: null, raf: 0, last: 0, sel: -1, sig: "", err: null, frames: 0, manual: false, tagSig: [], wrapSig: "" };
const EVOROOM_ORDER = ["fire", "electric", "ice", "flux", "core", "toxic", "blossom", "water", "ground", "rock", "metal"];   // the wheel's places after the empty one, in the drafts' order (draft A)
const EVOROOM_DRAG = 150;    // px of a swipe that turn the wheel a place
const EVOROOM_EASE = 9;      // how fast the wheel settles on a place (per second)
const EVOROOM_START = "#d8e2ea";   // the empty place's colour (the follower as it is)
const _ER_LOCK = '<svg viewBox="0 0 10 12" aria-hidden="true"><rect x="1" y="5" width="8" height="6.5" rx="1.2" fill="currentColor"/><path d="M3 5V3.4a2 2 0 0 1 4 0V5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';

// an element no player can have yet, by any way (`unfound` and never yet `hadFound`, js/config.js: ROCK, docs/ROCK-LINE.md §7), has no place on the wheel, but in the test chamber
function _erElementShown(id) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === id) : null; return !e || !e.unfound || !!e.hadFound || (typeof testChamberOn === "function" && testChamberOn()); }
// can the room open here? (else the picker as before)
function evolveRoomCan() {
    return typeof document !== "undefined" && !!document.body && typeof glassOn === "function" && glassOn() && typeof VIEW3D !== "undefined" && VIEW3D.state === "ready" && !!VIEW3D.view && typeof VIEW3D.view.evolveRoom === "function";
}
function evolveRoomShown() { return EVOROOM.on; }
function _erRoles() { return typeof ATTACK_STYLES !== "undefined" ? ATTACK_STYLES.map(s => s.id) : ["brawler", "sniper", "camper"]; }
function _erRoleOf(f) { return f && f.role === "hybrid" ? "brawler" : f ? f.role : null; }
function _erGiftOn(f) { return typeof circuitTutorialGift === "function" && circuitTutorialGift(f).length > 0; }   // (the Circuit's tutorial, after its second match: the Crystal gives the card, js/circuittutorial.js)
// THE PLACES for a class: the empty place, then each element with a form for that class: { el, d, id (its model), col, lit (it can be taken now), gift, why (locked: the reason) }
function evolveRoomPlaces(f, role) {
    const as = Object.assign({}, f, { role }), gift = _erGiftOn(f), found = gift && typeof elementsFound === "function" ? elementsFound() : [];
    const els = EVOROOM_ORDER.concat((typeof ELEMENTS !== "undefined" ? ELEMENTS : []).map(e => e.id).filter(id => EVOROOM_ORDER.indexOf(id) < 0)).filter(id => _erElementShown(id));
    const out = [{ el: null, d: null, id: null, col: EVOROOM_START, lit: true, gift: false, why: null }];
    for (const el of els) {
        const d = typeof evolutionForElement === "function" ? evolutionForElement(as, el) : null; if (!d) continue;
        const g = gift && found.indexOf(el) >= 0 && (typeof energyElementOk !== "function" || energyElementOk(el)), why = g ? energyEvolveWhyNot(f, null) : energyEvolveWhyNot(f, el, role);
        out.push({ el, d, id: d.id, col: typeof energyColor === "function" ? energyColor(el) : "#ffffff", lit: !why, gift: g, why });
    }
    return out;
}
// a form's numbers as the follower would have them: a copy of it, evolved (js/levels.js _applyFollowerLevel makes its stats afresh, so the follower itself is not touched)
function _erPreview(f, d, role) {
    const g = Object.assign({}, f, { role: d.role || role, evolved: d.id, element: d.element, energy: [] });
    try { if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(g, true); } catch (e) { /* the numbers it had */ }
    return g;
}

// ── OPEN, SHUT ──
// The room for this follower; false where it cannot open (the caller opens the picker as before)
function evolveRoomOpen(f) {
    if (EVOROOM.on || !f || f.evolved || f.isFollower !== true || !evolveRoomCan()) return false;
    const role = _erRoleOf(f); if (_erRoles().indexOf(role) < 0) return false;
    _erBuild();
    let room = null;
    try { room = VIEW3D.view.evolveRoom(EVOROOM.cv); } catch (e) { EVOROOM.err = String((e && e.message) || e); _erRemove(); return false; }
    Object.assign(EVOROOM, { on: true, f, room, role: null, at: 0, aim: 0, sel: -1, sig: "", frames: 0, last: 0, drag: null, sure: null, err: null, tagSig: [], wrapSig: "" });
    document.body.classList.add("evoRoom");
    window.addEventListener("keydown", _erKey, true);
    _erSetRole(role);
    if (!EVOROOM.manual) EVOROOM.raf = requestAnimationFrame(_erTick);
    return true;
}
function evolveRoomClose() {
    const R = EVOROOM; if (!R.on) return;
    if (R.raf) cancelAnimationFrame(R.raf); R.raf = 0;
    try { if (R.room) R.room.close(); } catch (e) { /* it is going anyway */ }
    window.removeEventListener("keydown", _erKey, true);
    if (document.body) document.body.classList.remove("evoRoom");
    _erRemove();
    Object.assign(R, { on: false, f: null, room: null, places: [], prev: null, top: null, drag: null });
}
function _erRemove() { const r = EVOROOM.root; if (r && r.parentNode) r.parentNode.removeChild(r); EVOROOM.root = EVOROOM.cv = EVOROOM.E = null; }

// ── THE CLASS: its places on the wheel, the same element kept under the pointer
function _erSetRole(role) {
    const R = EVOROOM, f = R.f; if (!f || _erRoles().indexOf(role) < 0) return;
    const was = R.places[_erIdx(R.aim)], keep = was && was.el;
    R.role = role; R.places = evolveRoomPlaces(f, role);
    R.prev = new Map(); for (const p of R.places) if (p.d) R.prev.set(p.id, _erPreview(f, p.d, role));
    const all = [f].concat(Array.from(R.prev.values())), mx = get => Math.max(1e-6, ...all.map(get));
    R.top = { hp: mx(a => a.maxHealth || 0), st: mx(a => _erStr(a)), sp: mx(a => a.moveSpeed || 0), df: mx(a => a.stats ? a.stats.defense || 0 : 0), sa: mx(a => a.stats ? a.stats.specialAttack || 0 : 0) };
    const k = keep ? R.places.findIndex(p => p.el === keep) : -1;
    R.at = R.aim = k > 0 ? k : 0; R.sel = -1; R.sig = ""; R.tagSig = [];
    try { R.room.set({ start: typeof hdEggSheet === "function" ? hdEggSheet(f) : null, places: R.places.map(p => ({ id: p.id, col: p.col, lit: p.lit })), at: R.at }); } catch (e) { _erFail(e); return; }
    _erTabs(); _erTagsBuild(); _erPane();
}
function evolveRoomClass(role) { if (EVOROOM.on && role !== EVOROOM.role) _erSetRole(role); return EVOROOM.role; }

// ── TURNING
function _erIdx(a) { const N = Math.max(1, EVOROOM.places.length); return ((Math.round(a) % N) + N) % N; }
function evolveRoomTurn(d) { const R = EVOROOM; if (!R.on || !d) return; R.aim = Math.round(R.aim) + Math.sign(d) * Math.max(1, Math.abs(Math.round(d))); }
function evolveRoomGo(k) {   // to a place, the short way round
    const R = EVOROOM, N = R.places.length; if (!R.on || !N) return;
    const cur = Math.round(R.aim); let diff = ((k - cur) % N + N) % N; if (diff > N / 2) diff -= N; R.aim = cur + diff;
}
function _erKey(e) {
    if (!EVOROOM.on) return;
    const k = e.key; let used = true;
    if (k === "ArrowLeft") evolveRoomTurn(-1); else if (k === "ArrowRight") evolveRoomTurn(1); else if (k === "Enter") evolveRoomAccept(); else if (k === "Escape") evolveRoomClose(); else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
}
function _erDown(e) {
    const R = EVOROOM; if (!R.on || (e.target && e.target.closest && e.target.closest(".er-col, .er-acc, .er-top, .er-back"))) return;
    const tag = e.target && e.target.closest ? e.target.closest(".er-tag[data-k]") : null;
    R.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, a0: R.at, moved: false, lx: e.clientX, lt: performance.now(), t0: performance.now(), v: 0, tag: tag ? +tag.getAttribute("data-k") : -1 };
    try { R.root.setPointerCapture(e.pointerId); } catch (x) { /* a tap still works */ }
}
function _erMove(e) {
    const D = EVOROOM.drag; if (!D || e.pointerId !== D.id) return;
    const dx = e.clientX - D.x0, t = performance.now(); if (Math.abs(dx) > 6) D.moved = true;
    if (t > D.lt) { D.v = D.v * 0.5 + 0.5 * (e.clientX - D.lx) / (t - D.lt); D.lx = e.clientX; D.lt = t; }
    if (D.moved) EVOROOM.at = D.a0 - dx / EVOROOM_DRAG;
}
function _erUp(e) {
    const R = EVOROOM, D = R.drag; if (!D || e.pointerId !== D.id) return; R.drag = null;
    if (D.moved) { const flick = Math.max(-2, Math.min(2, -D.v * 160 / EVOROOM_DRAG)); R.aim = Math.round(R.at + flick); return; }
    if (performance.now() - D.t0 > 700 || Math.hypot(e.clientX - D.x0, e.clientY - (D.y0 || e.clientY)) > 10) return;   // (a long press, or one that wandered: not a tap)
    const k = D.tag >= 0 ? D.tag : evolveRoomPickAt(e.clientX, e.clientY); if (k >= 0) evolveRoomGo(k);   // A TAP: on a form on the wheel (or its tag), the wheel turns to it
}
// the place under a tap (px on the screen), not on the pedestal and its follower; -1 for none
function evolveRoomPickAt(x, y) {
    const R = EVOROOM; if (!R.on || !R.room || typeof R.room.pick !== "function") return -1;
    try { const P = typeof R.room.ped === "function" ? R.room.ped() : null; if (P && ((x - P.x) / P.rx) ** 2 + ((y - P.y) / P.ry) ** 2 < 1) return -1; return R.room.pick(x, y); } catch (e) { return -1; }
}

// ── A FRAME: the wheel eased to its place, the room drawn, the tags put over their forms, the panel when the place under the pointer changes
function _erTick(now) {
    const R = EVOROOM; if (!R.on) return;
    evolveRoomStep(now);
    if (R.on && !R.manual) R.raf = requestAnimationFrame(_erTick);
}
function evolveRoomStep(now) {
    const R = EVOROOM; if (!R.on) return;
    now = Number.isFinite(now) ? now : performance.now();
    const dt = R.last ? Math.min(0.1, Math.max(0, (now - R.last) / 1000)) : 0; R.last = now;
    if (!R.drag) { R.at += (R.aim - R.at) * (1 - Math.exp(-dt * EVOROOM_EASE)); if (Math.abs(R.aim - R.at) < 0.002) R.at = R.aim; }
    try { R.room.frame(now, R.at); } catch (e) { _erFail(e); return; }
    R.frames++;
    _erTagsPlace();
    const s = _erIdx(R.at); if (s !== R.sel) { R.sel = s; _erPane(); }
    _erWrap();
}
// the room failed: shut, and the picker as before
function _erFail(e) {
    const f = EVOROOM.f; EVOROOM.err = String((e && e.message) || e); evolveRoomClose();
    if (typeof console !== "undefined" && console.warn) console.warn("the evolve room is off: " + EVOROOM.err);
    if (f && typeof energyEvolvePick === "function") energyEvolvePick(f, null, true);   // (true: not the room again)
}

// ── ACCEPT: the form under the pointer taken: its card given up (or the Crystal's given and spent), it evolves into it as that class, the room shut. True when it did
function evolveRoomAccept() {
    const R = EVOROOM; if (!R.on) return false;
    const p = R.places[_erIdx(R.at)], f = R.f, role = R.role; if (!p || !p.d || !p.lit) return false;
    let done = false;
    if (p.gift) { const was = f.role; if (role !== _erRoleOf(f)) f.role = role; done = typeof circuitTutorialGiftEvolve === "function" && circuitTutorialGiftEvolve(f, p.el); if (!done) f.role = was; }
    else done = typeof energyEvolve === "function" && energyEvolve(f, p.el, role);
    if (!done) { _erSetRole(role); return false; }   // (something changed under it: the wheel as it stands now)
    evolveRoomClose();
    if (typeof ccOpenTab !== "undefined" && ccOpenTab && typeof ccRender === "function") ccRender();
    if (typeof partyFlyRender === "function") partyFlyRender(true);
    if (typeof partyBarRender === "function") partyBarRender(true);
    return true;
}

// ── THE PAGE: built once a time it opens
function _erEl(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function _erTx(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function _erBuild() {
    _erRemove();
    const root = _erEl("div", "er-root"), cv = _erEl("canvas", "er-cv"), E = {};
    root.id = "evoRoom"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "EVOLVE");
    root.appendChild(cv);
    E.tags = _erEl("div", "er-tags"); root.appendChild(E.tags);
    E.atkL = _erEl("div", "er-atk l"); E.atkR = _erEl("div", "er-atk r"); E.wk = _erEl("div", "er-wkr"); root.appendChild(E.atkL); root.appendChild(E.atkR); root.appendChild(E.wk);   // (its attacks round the pedestal)
    E.back = _erEl("button", "er-back", "<span>\u2039 BACK</span>"); E.back.type = "button"; E.back.setAttribute("aria-label", "BACK: NOTHING GIVEN UP"); root.appendChild(E.back);
    E.top = _erEl("div", "er-top"); root.appendChild(E.top);
    E.title = _erEl("div", "er-title", '<b>EVOLVE</b><small>CHOOSE ITS CLASS AND FORM</small>'); E.top.appendChild(E.title);
    E.cls = _erEl("div", "er-cls"); E.cls.setAttribute("role", "tablist"); E.cls.setAttribute("aria-label", "CLASS"); E.top.appendChild(E.cls);
    E.col = _erEl("div", "er-col"); root.appendChild(E.col);   // (the right column: the panel, the Ultimate's box under it)
    E.pane = _erEl("div", "er-pane"); E.paneIn = _erEl("div", "er-pane-in"); E.pane.appendChild(E.paneIn); E.col.appendChild(E.pane);   // (the glass slab as tall as what is in it; what is in it scrolls)
    E.ult = _erEl("div", "er-ult"); E.col.appendChild(E.ult);
    E.acc = _erEl("button", "er-acc"); E.acc.type = "button"; root.appendChild(E.acc);
    E.back.addEventListener("click", () => evolveRoomClose());
    // TWO TAPS (2027-01-02, the novice's play test: the wheel had turned one further under his finger, and one tap on a thing that CAN'T BE UNDONE took the wrong form): the first asks, naming the
    // form; the second takes it. Another form under the pointer asks again (_erPane writes the button anew). The agent's, PROVISIONAL.
    E.acc.addEventListener("click", () => { const R = EVOROOM, p = R.places[_erIdx(R.at)]; if (!p || !p.d || !p.lit) return; const k = p.d.id + ":" + R.role;
        if (R.sure !== k) { R.sure = k; const b = E.acc.querySelector("b"); if (b) b.textContent = "TAP AGAIN \u00b7 " + String(p.d.name).toUpperCase(); return; }
        evolveRoomAccept(); });
    E.cls.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-role]"); if (b) evolveRoomClass(b.getAttribute("data-role")); });
    E.tags.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-k]"); if (b) evolveRoomGo(+b.getAttribute("data-k")); });
    root.addEventListener("pointerdown", _erDown); root.addEventListener("pointermove", _erMove); root.addEventListener("pointerup", _erUp); root.addEventListener("pointercancel", _erUp);
    document.body.appendChild(root);
    Object.assign(EVOROOM, { root, cv, E });
}
// the class tabs: the one shown lit in its colour; its own class marked
function _erTabs() {
    const R = EVOROOM, E = R.E; if (!E) return; E.cls.textContent = "";
    for (const id of _erRoles()) {
        const st = typeof ATTACK_STYLES !== "undefined" ? ATTACK_STYLES.find(s => s.id === id) : null, ic = typeof CLASS_ICON !== "undefined" && typeof iconSVG === "function" ? iconSVG(CLASS_ICON[id], (typeof CARD_FACE_ROLE !== "undefined" && CARD_FACE_ROLE[id]) || "#5ff0ff", 22) : "", on = id === R.role, own = id === _erRoleOf(R.f);
        const b = _erEl("button", "er-tab" + (on ? " on" : "") + (own ? " own" : ""), ic + "<span>" + _erTx(st ? st.label : roleLabel(id)) + "</span>" + (own ? "<i>NOW</i>" : ""));
        b.type = "button"; b.setAttribute("data-role", id); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", on ? "true" : "false");
        b.setAttribute("aria-label", (st ? st.label : id) + (own ? " · ITS CLASS NOW" : " · ITS FORMS ON THE WHEEL, ITS CLASS IF IT EVOLVES AS ONE"));
        if (st) b.style.setProperty("--k", st.col);
        E.cls.appendChild(b);
    }
}
// the tags over the forms: an element's name (the form's, on the one under the pointer), a lock on one it cannot take yet; the empty place has none
function _erElGem(el, px) { return typeof iconSVG === "function" && typeof ELEMENT_ICON !== "undefined" ? iconSVG(ELEMENT_ICON[el] || "neutral", typeof energyColor === "function" && el && el !== "none" ? energyColor(el) : "#dfe7f5", px) : ""; }   // (an element's gem, a coloured square before: 2026-12-25)
function _erLock(px) { return typeof iconSVG === "function" ? iconSVG("lock", "#b9c8e8", px) : _ER_LOCK; }
function _erTagsBuild() {
    const R = EVOROOM, E = R.E; if (!E) return; E.tags.textContent = ""; R.tagEls = [];
    R.places.forEach((p, k) => {
        if (!p.d) { R.tagEls.push(null); return; }
        const t = _erEl("button", "er-tag" + (p.lit ? "" : " lock")); t.type = "button"; t.setAttribute("data-k", String(k)); t.style.setProperty("--c", p.col);
        t.innerHTML = '<i>' + (p.lit ? _erElGem(p.el, 20) : _erLock(18)) + '</i><span></span>'; E.tags.appendChild(t); R.tagEls.push(t);
    });
}
function _erTagsPlace() {
    const R = EVOROOM; if (!R.tagEls || !R.room) return;
    let T; try { T = R.room.tags(); } catch (e) { return; }
    for (const q of T) {
        const t = R.tagEls[q.k]; if (!t) continue; const p = R.places[q.k];
        const x = Math.round(q.x), y = Math.round(q.y), on = q.on, sig = x + "," + y + "," + (on ? 1 : 0) + (q.front ? 1 : 0);
        if (R.tagSig[q.k] === sig) continue; R.tagSig[q.k] = sig;
        t.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-100%)"; t.style.display = q.front ? "" : "none";
        t.classList.toggle("sel", on); t.querySelector("span").textContent = on ? String(p.d.name).toUpperCase() : typeof energyLabel === "function" ? energyLabel(p.el) : String(p.el).toUpperCase();
        t.setAttribute("aria-label", String(p.d.name).toUpperCase() + " · " + (p.lit ? "CAN BE TAKEN" : "LOCKED: " + p.why));
    }
}

// ── THE PANEL and ACCEPT, for the place under the pointer
function _erStr(a) { return typeof ccStrength === "function" ? ccStrength(a) : Math.round(a && a.stats ? a.stats.attack || 0 : 0); }
function _erRows(g) {
    const T = EVOROOM.top, sp = Math.round((g.moveSpeed || 0) * 1000), rows = [
        ["HEALTH", (g.maxHealth || 0) / T.hp, String(Math.round(g.maxHealth || 0))],
        ["STRENGTH", _erStr(g) / T.st, String(_erStr(g))],
        ["SPEED", (g.moveSpeed || 0) / T.sp, typeof cardBattleSpeedTier === "function" ? cardBattleSpeedTier(g) : String(sp)]];
    if (g.stats) { rows.push(["DEFENSE", (g.stats.defense || 0) / T.df, String(Math.round(g.stats.defense || 0))]); rows.push(["SP. ATTACK", (g.stats.specialAttack || 0) / T.sa, String(Math.round(g.stats.specialAttack || 0))]); }
    if (typeof accuracyOf === "function" && accuracyOf(g) !== null) rows.push(["ACCURACY", accuracyOf(g), accuracyPct(g) + "%"]);
    if (typeof intelligenceOf === "function" && intelligenceOf(g) !== null) rows.push(["INTELLIGENCE", intelligenceOf(g), intelligencePct(g) + "%"]);
    return rows;
}
// ITS ATTACKS, explained: each its name, the kind of hit it is (DMG_LABEL) with that kind's icon (js/cardicons.js "type:..."), who it hits (its shape's icon and words, js/cardshapes.js
// cardShapeFace) and what it does in the card battles' own words, the Secondary's in full (the face shortens it to three lines) with its own move; what it costs in energy and how many
// turns it sits out after (RECHARGE), as a battle reads them
function _erAtks(g) {
    let cs = []; try { cs = typeof _cbAllCards === "function" ? _cbAllCards(g) : []; } catch (e) { cs = []; }
    const out = { basic: null, second: null, ult: null };
    for (const c of cs) { const k = !c ? null : c.kind === "basic" ? "basic" : c.kind === "move" ? "second" : c.kind === "ult" ? "ult" : null; if (k && !out[k]) out[k] = _erAtk(g, c); }
    return out;
}
function _erEnergyGame() { return typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.energy === true; }   // (the Instinct game: attacks paid in energy, no charging)
function _erCost(g, kind, id) {   // (js/cardbattle.js cardBattleCost, which reads only in a battle)
    if (!_erEnergyGame() || !g) return 0;
    const c = g.evolved && typeof ENERGY_COSTS !== "undefined" ? ENERGY_COSTS[g.evolved] : null;
    if (kind === "basic") return g.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 0;
    const cut = typeof equipCostCut === "function" ? equipCostCut(g, kind) : 0;   // (its equip cards' discounts, 2026-12-21)
    if (kind === "move") return c ? Math.max(0, (typeof techSecondCost === "function" && techSecondCost(id) !== undefined ? techSecondCost(id) : c[0]) - cut) : 0;
    return kind === "ult" && c ? Math.max(ULT_COST_LEAST, c[1] - cut) : 0;   // (never under the battle's least: js/cardbattle.js)
}
function _erAtk(g, c) {
    const kind = c.kind, id = c.id; let F = null;
    try { F = typeof cardShapeFace === "function" ? cardShapeFace(g, kind, id) : null; } catch (e) { F = null; }
    let fx = F ? String(F.fx || "") : String(c.fx || "");   // (no words of its own past who it hits: none; c.fx then is the target again)
    if (kind === "move" && typeof _csSpreadSays === "function" && typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.spread && typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(g, id)) {
        const full = _csSpreadSays(g, id);
        for (const t of [_csSpreadSays(g, id, true), _csSpreadSays(g, id, 2), full]) if (t && fx.slice(-t.length) === t) { fx = fx.slice(0, fx.length - t.length) + full; break; }
    }
    const type = kind !== "ult" && c.dtype ? c.dtype : null, cost = _erCost(g, kind, id), tn = n => n + (n === 1 ? " TURN" : " TURNS");
    const foot = [cost ? cost + " ENERGY" : "", kind === "move" && c.recharge > 0 ? "RECHARGE " + tn(c.recharge) : "", kind === "move" && !_erEnergyGame() && c.chargeT > 0 ? "CHARGE " + tn(c.chargeT) : ""].filter(Boolean);
    const ultTypes = kind === "ult" && typeof dmgUltTypes === "function" ? dmgUltTypes(g.evolved) : null;   // (its Ultimate's kinds of hit: js/damage.js DMG_ULT; [] for none)
    return { kind, ultTypes, name: String(c.name || c.tag || "").toUpperCase(), type, typeL: type && typeof DMG_LABEL !== "undefined" && DMG_LABEL[type] ? DMG_LABEL[type] : type ? String(type).toUpperCase() : "", target: F && F.target ? String(F.target) : "", shape: F ? F.shape : null, fx, foot, cost };
}
const _ER_KIND = { basic: "BASIC ATTACK", move: "SECONDARY", ult: "ULTIMATE" };
// who it hits, said as a sentence (the shape's words from js/cardshapes.js cardShapeFace; words it does not know are shown as they are)
const _ER_TARGET = [
    [/^1 enemy in reach$/, () => "Hits 1 enemy in reach."], [/^1 enemy \+ all by it$/, () => "Hits 1 enemy and every enemy beside it."], [/^1 enemy \+ (\d+) by it$/, m => "Hits 1 enemy and up to " + m[1] + " beside it."],
    [/^1 enemy \+ 1 behind$/, () => "Hits 1 enemy and the one behind it."], [/^Chain, (\d+) hexes a hop$/, m => "Jumps from enemy to enemy, up to " + m[1] + " hexes a hop."],
    [/^Line of (\d+) hexes$/, m => "Hits every enemy in a line " + m[1] + " hexes long."], [/^Zigzag of (\d+) hexes$/, m => "Hits every enemy on a zigzag " + m[1] + " hexes long."],
    [/^(\d+) shots in a fan$/, m => "Fires " + m[1] + " shots in a fan."], [/^A hex and 6 round it$/, () => "Hits a hex you choose and the 6 around it."],
    [/^(\d+) hexes round a hex$/, m => "Hits " + m[1] + " hexes round a hex you choose."], [/^A hex in reach$/, () => "On a hex you choose, in reach."],
    [/^The (\d+) hexes round it$/, m => "Hits the " + m[1] + " hexes round itself."], [/^Within (\d+) hexes of it$/, m => "Hits everything within " + m[1] + " hexes of itself."]];
function _erTargetSays(t) { t = String(t || ""); for (const [re, f] of _ER_TARGET) { const m = t.match(re); if (m) return f(m); } return t; }
function _erFx(t) { return typeof cardFaceFx === "function" ? cardFaceFx(t) : _erTx(typeof cardFacePlain === "function" ? cardFacePlain(t) : t); }
function _erTypeIcon(t) { return t && typeof cardIconSvg === "function" ? cardIconSvg("type:" + t) : ""; }
function _erShapeIcon(sh) { return sh && typeof CARD_FACE_SHAPES !== "undefined" && CARD_FACE_SHAPES[sh] ? CARD_FACE_SHAPES[sh]("currentColor") : ""; }
// one attack round the pedestal: no box; a float first whose outline is the ellipse round the pedestal (its size set by _erWrap), the words after it
function _erAtkHTML(a) {
    if (!a) return "";
    const k = _ER_KIND[a.kind] || "";
    return '<i class="er-fl"></i><div class="er-ak' + (a.kind === "move" ? " sec" : "") + '">' + (k && k !== a.name ? '<small>' + k + '</small>' : '') + '<b>' + _erTx(a.name) + '</b>'
        + (a.typeL ? '<span class="er-ty">' + _erTypeIcon(a.type) + '<em>' + _erTx(a.typeL) + '</em></span>' : '')
        + (a.target ? '<p class="er-tg">' + _erShapeIcon(a.shape) + _erTx(_erTargetSays(a.target)) + '</p>' : '')
        + (a.fx ? '<p class="er-fx">' + _erFx(a.fx) + '</p>' : '')
        + (a.foot.length ? '<p class="er-ft">' + a.foot.map(_erTx).join(" \u00b7 ") + '</p>' : '') + '</div>';
}
// THE ULTIMATE'S BOX under the panel: ULTIMATE and its cost, its name, a picture of it played in a card battle (img/ult/<form>.jpg: tools/ultshots.js; none yet, the box without it),
// who it hits and what it does. No Ultimate (a follower as it is): no box
function _erUltPic(form) { return form ? (typeof imgSrc === "function" ? imgSrc("img/ult/" + form + ".jpg") : "img/ult/" + form + ".jpg") : null; }
function _erUltBox(a, form) {
    const E = EVOROOM.E; if (!E) return;
    if (!a) { E.ult.innerHTML = ""; E.ult.className = "er-ult none"; return; }
    const pic = _erUltPic(form), gem = typeof ultGem === "function" ? ultGem(form, 50) : "";   // (its own symbol, in the glass look)
    E.ult.className = "er-ult" + (pic ? "" : " nopic");
    const n = Math.max(0, Math.min(12, a.cost | 0)), slots = n ? '<span class="er-us" role="img" aria-label="' + n + ' energy">' + '<i></i>'.repeat(n) + '</span>' : '';   // (its cost as empty slots, one an energy: the owner, "the energy should be 6 empty slots")
    const L = t => typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : String(t).toUpperCase(), T = a.ultTypes;   // (the kind of damage it does: the owner, "Mention what type of damage the ultimate does")
    const types = !T ? '' : T.length ? '<span class="er-ty er-uty">' + T.map(t => _erTypeIcon(t) + '<em>' + _erTx(L(t)) + '</em>').join('<i>+</i>') + '</span>' : '<span class="er-ty er-uty none"><em>NO DAMAGE</em></span>';
    E.ult.innerHTML = '<div class="er-ult-hd' + (gem ? ' gem' : '') + '"><small>ULTIMATE</small>' + slots + '<b>' + gem + _erTx(a.name) + '</b>' + types + '</div>'
        + (pic ? '<div class="er-ult-pic"><img alt="" decoding="async" src="' + _erTx(pic) + '"></div>' : '')
        + (a.target ? '<p class="er-tg">' + _erShapeIcon(a.shape) + _erTx(_erTargetSays(a.target)) + '</p>' : '') + (a.fx ? '<p class="er-fx">' + _erFx(a.fx) + '</p>' : '');
    const img = E.ult.querySelector("img"); if (img) img.addEventListener("error", () => { if (!img.isConnected) return; E.ult.classList.add("nopic"); EVOROOM.wrapSig = ""; }, { once: true });   // (no picture taken yet; one of a form already turned past says nothing about the form shown)
}
// WEAK and RESISTS under the pedestal: each kind of hit with its icon
function _erWkHTML(row) {
    if (!row) return "";
    const L = t => typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : String(t).toUpperCase();
    const part = (k, cls, a) => a && a.length ? '<div class="er-wg ' + cls + '"><em>' + k + '</em>' + a.map(t => '<span class="er-wc">' + _erTypeIcon(t) + _erTx(L(t)) + '</span>').join("") + '</div>' : "";
    return part("WEAK", "w", row.weak) + part("RESISTS", "r", row.resist) + part("IMMUNE", "r", row.immune);
}
// THE WORDS ROUND THE FOLLOWER: the basic attack left of the pedestal, the Secondary right of it, each line pushed out round an ellipse about the pedestal and the follower on it (the room's
// ped()); WEAK and RESISTS under the pedestal, bowed up to its sides. Laid again only when the ellipse, the words or the lettering's font change
function _erWrap(force) {
    const R = EVOROOM, E = R.E; if (!E || !R.room || typeof R.room.ped !== "function") return;
    let P; try { P = R.room.ped(); } catch (e) { return; }
    if (!P || !(P.rx > 0) || !(P.ry > 0)) return;
    const font = typeof document !== "undefined" && document.fonts ? document.fonts.status : "", sig = [P.x, P.y, P.rx, P.ry, P.bot, P.w, P.h].map(v => Math.round(v)).join(",") + "|" + R.sig + "|" + font;
    if (!force && R.wrapSig === sig) return; R.wrapSig = sig;
    // the Secondary's right edge: short of the right column (the panel and the Ultimate's box) or ACCEPT where either stands beside the words
    const y0 = P.y - P.ry - 30, y1 = P.y + P.ry + 30, by = r => r.left > P.x && r.bottom > y0 && r.top < y1, pr = E.col.getBoundingClientRect(), ar = E.acc.getBoundingClientRect();
    const lim = by(pr) || by(ar) ? Math.min(by(pr) ? pr.left : Infinity, by(ar) ? ar.left : Infinity) - 22 : pr.left > P.x ? Math.min(P.w - 16, pr.left + 40) : P.w - 16;
    const ex = Math.max(P.rx * 1.05 + 8, Math.min(P.rx * 1.1 + 18, lim - P.x - 200)), ey = P.ry + 12;   // (a little wider than the pedestal, as most forms stand; less where the Secondary's room is short)
    _erWrapOne(E.atkL, "l", 16, P.x, P, ex, ey);
    _erWrapOne(E.atkR, "r", P.x, lim, P, ex, ey);
    _erBow(E.wk, P);
}
const ER_WRAP_MAX = 300;   // px of words at most beside the ellipse (lines above and below it would run on)
function _erWrapOne(el, side, x0, x1, P, ex, ey) {
    const fl = el.querySelector(".er-fl"), tx = el.querySelector(".er-ak");
    if (!fl || !tx || x1 - x0 < ex + 90) { el.style.visibility = "hidden"; return; }
    el.style.visibility = ""; const w = Math.min(x1 - x0, ex + ER_WRAP_MAX);
    el.style.width = Math.round(w) + "px"; el.style.left = Math.round(side === "l" ? x1 - w : x0) + "px";
    fl.style.width = Math.round(ex) + "px";
    let h = 0; fl.style.height = "0px"; fl.style.shapeOutside = "none"; h = tx.offsetHeight;
    for (let i = 0; i < 4; i++) {   // (the words' height and the ellipse's middle settle in two or three; the float a little taller than the words, so a last line never slips under it)
        fl.style.height = Math.ceil(h + 80) + "px";
        const sh = "ellipse(" + Math.round(ex) + "px " + Math.round(ey) + "px at " + (side === "l" ? "100%" : "0") + " " + Math.round(h / 2) + "px)";
        fl.style.shapeOutside = sh; fl.style.webkitShapeOutside = sh;
        const h2 = tx.offsetHeight; if (Math.abs(h2 - h) < 1) { h = h2; break; } h = h2;
    }
    el.style.top = Math.round(P.y - h / 2) + "px";
}
function _erBow(el, P) {
    if (!el.firstChild) return;
    el.style.left = Math.round(P.x) + "px"; el.style.top = Math.round(P.bot + 4) + "px"; el.style.width = Math.round(Math.max(240, P.rx * 2.3)) + "px";
    const chips = el.querySelectorAll(".er-wg em, .er-wc"); for (const c of chips) c.style.transform = "";
    for (const c of chips) {   // (each lifted by how far it is from the middle: the row bowed up round the pedestal's foot)
        const r = c.getBoundingClientRect(), d = Math.max(-1.3, Math.min(1.3, (r.left + r.width / 2 - P.x) / Math.max(1, P.rx)));
        c.style.transform = "translateY(" + (-9 * d * d).toFixed(1) + "px) rotate(" + (-5 * d).toFixed(1) + "deg)";
    }
}
// PASSIVES (the owner, 2026-12-23: "update the evolution room to display current abilities"): the form's
// always-on ability, name and rule, above its stats and before choosing; none is said honestly
function _erPassiveHTML(g) {
    const P = typeof passiveOf === "function" ? passiveOf(g) : null;
    const D = typeof habitDef === "function" ? habitDef(g) : null, hb = D ? '<div class="er-passive hab"><span>' + D.who + '</span><b>' + _erTx(D.name) + '</b><p>' + _erTx(D.short) + '</p></div>' : "";   // (its species' HABIT, js/habits.js, in its short words: the Ultimate's picture keeps its room; the rule in full is on its INFO card)
    if (!P) return '<div class="er-passive none' + (hb ? " wh" : "") + '"><span>PASSIVE</span><b>NONE</b><p>This form has no always-on passive ability.</p></div>' + hb;
    return P.map(p => '<div class="er-passive' + (hb ? " wh" : "") + '"><span>PASSIVE</span><b>' + _erTx(p.name) + '</b><p>' + _erTx(p.rule) + '</p></div>').join("") + hb;
}
function _erPane() {
    const R = EVOROOM, E = R.E, f = R.f; if (!E || !f) return;
    const p = R.places[_erIdx(R.at)] || R.places[0], sig = R.role + "|" + (p.id || "start") + "|" + (p.lit ? 1 : 0); if (R.sig === sig) return; R.sig = sig;
    const lab = id => { const s = typeof ATTACK_STYLES !== "undefined" ? ATTACK_STYLES.find(x => x.id === id) : null; return s ? s.label : roleLabel(id); };
    E.pane.style.setProperty("--c", p.col); E.acc.style.setProperty("--c", p.col);
    if (!p.d) {   // the follower as it is
        const held = typeof energyHeldElements === "function" ? energyHeldElements() : [], name = String(f.name || (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "YOUR FOLLOWER")).toUpperCase();
        const A = _erAtks(f); E.atkL.innerHTML = _erAtkHTML(A.basic); E.atkR.innerHTML = _erAtkHTML(A.second); E.wk.innerHTML = "";
        E.paneIn.innerHTML = '<div class="er-hd"><i class="er-gem">' + _erElGem(f.element, 28) + '</i><b>' + _erTx(name) + '</b><small>' + _erTx(lab(_erRoleOf(f))) + ' \u00b7 LV ' + (f.level || 1) + ' \u00b7 ' + (energyEvolveWhyNot(f, null) ? "NOT READY" : "READY TO EVOLVE") + '</small></div>' + _erPassiveHTML(f)
            + '<p class="er-say">Turn the wheel: your follower becomes each form as it comes round, its stats here and its attacks round it. A lit form can be taken: it gives up one energy card of its element, for good. A dim one needs that card. The tabs at the top put another class\'s forms on the wheel: it becomes that class if it evolves as one.</p>'
            + '<div class="er-k">YOUR ENERGY CARDS</div><div class="er-chips">' + (held.length ? held.map(el => '<span style="--c:' + energyColor(el) + '">' + _erElGem(el, 17) + _erTx(energyLabel(el)) + ' \u00d7' + energyCount(el) + '</span>').join("") : '<span class="none">NONE \u00b7 THEY COME IN PACKS</span>') + '</div>'
            ;
        _erUltBox(A.ult, f.evolved || null);
        E.acc.className = "er-acc dim"; E.acc.disabled = true; E.acc.innerHTML = "<b>TURN THE WHEEL TO CHOOSE</b>"; E.acc.setAttribute("aria-label", "TURN THE WHEEL TO CHOOSE A FORM");
        return;
    }
    const g = R.prev.get(p.id) || _erPreview(f, p.d, R.role), L = t => t && typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : t ? String(t).toUpperCase() : "";
    const fam = typeof dmgSubclass === "function" ? dmgSubclass(g) : null, famL = fam ? ((typeof EQUIP_SUBCLASSES !== "undefined" && (EQUIP_SUBCLASSES.find(x => x.id === fam) || {}).label) || String(fam)).toUpperCase() : null;
    const sub = [energyLabel(p.el), famL, L(typeof dmgFormType === "function" ? dmgFormType(g, "main") : null)].filter(Boolean).join(" \u00b7 ");
    const row = typeof dmgRow === "function" && fam ? dmgRow(g) : null;
    const A = _erAtks(g); E.atkL.innerHTML = _erAtkHTML(A.basic); E.atkR.innerHTML = _erAtkHTML(A.second); E.wk.innerHTML = _erWkHTML(row);
    E.paneIn.innerHTML = '<div class="er-hd"><i class="er-gem">' + _erElGem(p.el, 28) + '</i><b>' + _erTx(String(p.d.name).toUpperCase()) + '</b><small>' + _erTx(sub) + '</small></div>' + _erPassiveHTML(g)
        + '<div class="er-stats">' + _erRows(g).map(r => '<div class="er-st"><span>' + r[0] + '</span><i><b style="width:' + Math.round(Math.max(0.03, Math.min(1, r[1])) * 100) + '%"></b></i><em>' + _erTx(r[2]) + '</em></div>').join("") + '</div>'
        ;
    _erUltBox(A.ult, p.d.id);
    R.sure = null;
    const turns = R.role !== _erRoleOf(f), cost = p.gift ? "THE CRYSTAL'S " + energyLabel(p.el) + " CARD" : "GIVES UP 1 " + energyLabel(p.el) + " ENERGY CARD";
    if (p.lit) { E.acc.className = "er-acc"; E.acc.disabled = false; E.acc.innerHTML = "<b>" + (typeof iconSVG === "function" ? iconSVG("up", "#4dffa6", 26) : "") + "ACCEPT \u00b7 EVOLVE</b><small>" + (turns ? "BECOMES A " + _erTx(lab(R.role)) + " \u00b7 " : "") + _erTx(cost) + " \u00b7 CAN'T BE UNDONE</small>"; E.acc.setAttribute("aria-label", "ACCEPT: EVOLVE INTO THE " + String(p.d.name).toUpperCase() + (turns ? ", A " + lab(R.role) : "") + " · " + cost + " · CAN'T BE UNDONE"); }
    else { E.acc.className = "er-acc dim lock"; E.acc.disabled = true; E.acc.innerHTML = "<b>" + _erLock(20) + " LOCKED</b><small>" + _erTx(p.why || "") + "</small>"; E.acc.setAttribute("aria-label", "LOCKED: " + (p.why || "")); }
}
// for the tests: what the room shows
function evolveRoomInfo() {
    const R = EVOROOM; if (!R.on) return { on: false, err: R.err };
    const p = R.places[_erIdx(R.at)] || null;
    return { on: true, role: R.role, places: R.places.map(q => ({ el: q.el, id: q.id, lit: q.lit, gift: q.gift, why: q.why })), at: R.at, aim: R.aim, sel: _erIdx(R.at), shown: p ? p.id : null, frames: R.frames, room: R.room ? R.room.info() : null,
        pane: R.E ? R.E.pane.textContent : "", passive: R.E && R.E.pane.querySelector(".er-passive") ? Array.from(R.E.pane.querySelectorAll(".er-passive")).map(e => e.textContent).join(" ") : "", atkL: R.E ? R.E.atkL.textContent : "", ult: R.E ? R.E.ult.textContent : "", ultSlots: R.E ? R.E.ult.querySelectorAll(".er-us i").length : 0, ultPic: R.E && R.E.ult.querySelector("img") ? R.E.ult.querySelector("img").getAttribute("src") : null, atkR: R.E ? R.E.atkR.textContent : "", wk: R.E ? R.E.wk.textContent : "", acc: R.E ? R.E.acc.textContent : "", accOn: R.E ? !R.E.acc.disabled : false, tabs: R.E ? Array.from(R.E.cls.children).map(b => b.textContent + (b.classList.contains("on") ? "*" : "")) : [] };
}
