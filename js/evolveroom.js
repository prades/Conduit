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
//   THE PANEL    on the right: the form under the pointer, its element, family and everyday type, its numbers (each bar against the best of the wheel's), its battle cards, what it is weak to and
//                resists; on the empty place, the follower as it is and how the room works. ACCEPT · EVOLVE under it, lit only for a form it can take now (level 8 and that element's energy card,
//                or the Circuit's tutorial's gift); a locked form says why
//   TURNING      a swipe across the room, ◀ ▶, a tap on a form's tag or on a dot, the arrow keys; ACCEPT (or Enter) evolves it; BACK (or Escape) shuts the room, nothing given up
// Every number and word here not quoted from the owner is the agent's, PROVISIONAL.
const EVOROOM = { on: false, f: null, room: null, root: null, cv: null, E: null, role: null, places: [], prev: null, top: null, at: 0, aim: 0, drag: null, raf: 0, last: 0, sel: -1, sig: "", err: null, frames: 0, manual: false, tagSig: [] };
const EVOROOM_ORDER = ["fire", "electric", "ice", "flux", "core", "toxic", "blossom", "water", "ground"];   // the wheel's places after the empty one, in the drafts' order (draft A)
const EVOROOM_DRAG = 150;    // px of a swipe that turn the wheel a place
const EVOROOM_EASE = 9;      // how fast the wheel settles on a place (per second)
const EVOROOM_START = "#d8e2ea";   // the empty place's colour (the follower as it is)
const _ER_LOCK = '<svg viewBox="0 0 10 12" aria-hidden="true"><rect x="1" y="5" width="8" height="6.5" rx="1.2" fill="currentColor"/><path d="M3 5V3.4a2 2 0 0 1 4 0V5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';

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
    const els = EVOROOM_ORDER.concat((typeof ELEMENTS !== "undefined" ? ELEMENTS : []).map(e => e.id).filter(id => EVOROOM_ORDER.indexOf(id) < 0));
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
    Object.assign(EVOROOM, { on: true, f, room, role: null, at: 0, aim: 0, sel: -1, sig: "", frames: 0, last: 0, drag: null, err: null, tagSig: [] });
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
    _erTabs(); _erTagsBuild(); _erDots(); _erPane();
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
    const R = EVOROOM; if (!R.on || (e.target && e.target.closest && e.target.closest(".er-pane, .er-acc, .er-top, .er-hint, .er-back"))) return;
    R.drag = { id: e.pointerId, x0: e.clientX, a0: R.at, moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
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
    if (D.moved) { const flick = Math.max(-2, Math.min(2, -D.v * 160 / EVOROOM_DRAG)); R.aim = Math.round(R.at + flick); }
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
    const s = _erIdx(R.at); if (s !== R.sel) { R.sel = s; _erPane(); _erDots(); }
}
// the room failed: shut, and the picker as before
function _erFail(e) {
    const f = EVOROOM.f; EVOROOM.err = String((e && e.message) || e); evolveRoomClose();
    if (typeof console !== "undefined" && console.warn) console.warn("the evolve room is off: " + EVOROOM.err);
    if (f && typeof energyEvolvePick === "function") energyEvolvePick(f, null);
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
    E.back = _erEl("button", "er-back", "<span>\u2039 BACK</span>"); E.back.type = "button"; E.back.setAttribute("aria-label", "BACK: NOTHING GIVEN UP"); root.appendChild(E.back);
    E.top = _erEl("div", "er-top"); root.appendChild(E.top);
    E.title = _erEl("div", "er-title", '<b>EVOLVE</b><small>CHOOSE ITS CLASS AND FORM</small>'); E.top.appendChild(E.title);
    E.cls = _erEl("div", "er-cls"); E.cls.setAttribute("role", "tablist"); E.cls.setAttribute("aria-label", "CLASS"); E.top.appendChild(E.cls);
    E.pane = _erEl("div", "er-pane"); root.appendChild(E.pane);
    E.acc = _erEl("button", "er-acc"); E.acc.type = "button"; root.appendChild(E.acc);
    E.hint = _erEl("div", "er-hint"); root.appendChild(E.hint);
    E.prev = _erEl("button", "er-arw prev", "\u25c0"); E.prev.type = "button"; E.prev.setAttribute("aria-label", "TURN THE WHEEL LEFT");
    E.next = _erEl("button", "er-arw next", "\u25b6"); E.next.type = "button"; E.next.setAttribute("aria-label", "TURN THE WHEEL RIGHT");
    E.hintT = _erEl("span", "er-hint-t", "SWIPE TO TURN THE WHEEL"); E.dots = _erEl("div", "er-dots");
    const row = _erEl("div", "er-hint-row"); row.appendChild(E.prev); row.appendChild(E.hintT); row.appendChild(E.next); E.hint.appendChild(row); E.hint.appendChild(E.dots);
    E.back.addEventListener("click", () => evolveRoomClose());
    E.acc.addEventListener("click", () => evolveRoomAccept());
    E.prev.addEventListener("click", () => evolveRoomTurn(-1));
    E.next.addEventListener("click", () => evolveRoomTurn(1));
    E.cls.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-role]"); if (b) evolveRoomClass(b.getAttribute("data-role")); });
    E.dots.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-k]"); if (b) evolveRoomGo(+b.getAttribute("data-k")); });
    E.tags.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-k]"); if (b) evolveRoomGo(+b.getAttribute("data-k")); });
    root.addEventListener("pointerdown", _erDown); root.addEventListener("pointermove", _erMove); root.addEventListener("pointerup", _erUp); root.addEventListener("pointercancel", _erUp);
    document.body.appendChild(root);
    Object.assign(EVOROOM, { root, cv, E });
}
// the class tabs: the one shown lit in its colour; its own class marked
function _erTabs() {
    const R = EVOROOM, E = R.E; if (!E) return; E.cls.textContent = "";
    for (const id of _erRoles()) {
        const st = typeof ATTACK_STYLES !== "undefined" ? ATTACK_STYLES.find(s => s.id === id) : null, ic = typeof CC_CLASS_ICON !== "undefined" ? CC_CLASS_ICON[id] : null, on = id === R.role, own = id === _erRoleOf(R.f);
        const b = _erEl("button", "er-tab" + (on ? " on" : "") + (own ? " own" : ""), (ic && typeof cardIconSvg === "function" ? cardIconSvg(ic[0]) : "") + "<span>" + _erTx(st ? st.label : roleLabel(id)) + "</span>" + (own ? "<i>NOW</i>" : ""));
        b.type = "button"; b.setAttribute("data-role", id); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", on ? "true" : "false");
        b.setAttribute("aria-label", (st ? st.label : id) + (own ? " · ITS CLASS NOW" : " · ITS FORMS ON THE WHEEL, ITS CLASS IF IT EVOLVES AS ONE"));
        if (st) b.style.setProperty("--k", st.col);
        E.cls.appendChild(b);
    }
}
// the tags over the forms: an element's name (the form's, on the one under the pointer), a lock on one it cannot take yet; the empty place has none
function _erTagsBuild() {
    const R = EVOROOM, E = R.E; if (!E) return; E.tags.textContent = ""; R.tagEls = [];
    R.places.forEach((p, k) => {
        if (!p.d) { R.tagEls.push(null); return; }
        const t = _erEl("button", "er-tag" + (p.lit ? "" : " lock")); t.type = "button"; t.setAttribute("data-k", String(k)); t.style.setProperty("--c", p.col);
        t.innerHTML = '<i>' + (p.lit ? "" : _ER_LOCK) + '</i><span></span>'; E.tags.appendChild(t); R.tagEls.push(t);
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
function _erDots() {
    const R = EVOROOM, E = R.E; if (!E) return; const s = _erIdx(R.at), sig = R.places.length + "|" + s + "|" + R.role;
    if (E.dots._sig === sig) return; E.dots._sig = sig; E.dots.textContent = "";
    R.places.forEach((p, k) => { const b = _erEl("button", "er-dot" + (k === s ? " on" : "") + (p.d && !p.lit ? " lock" : "")); b.type = "button"; b.setAttribute("data-k", String(k)); b.style.setProperty("--c", p.col); b.setAttribute("aria-label", p.d ? String(p.d.name).toUpperCase() : "AS IT IS"); E.dots.appendChild(b); });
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
function _erCards(g) {   // its battle cards (js/cardbattle.js _cbAllCards: the card battles' own words), BLOCK and MOVE left out (not attacks)
    let cs = []; try { cs = typeof _cbAllCards === "function" ? _cbAllCards(g) : []; } catch (e) { cs = []; }
    const plain = t => typeof cardFacePlain === "function" ? cardFacePlain(t) : String(t || "");
    return cs.filter(c => c && c.kind !== "block" && c.tag !== "MOVE" && c.kind !== "walk").map(c => ({ name: String(c.name || c.tag || "").toUpperCase(), tag: c.kind === "ult" ? "ULTIMATE" : c.dtype && typeof DMG_LABEL !== "undefined" && DMG_LABEL[c.dtype] ? DMG_LABEL[c.dtype] : c.tag || "", ult: c.kind === "ult", fx: plain(c.fx) }));
}
function _erCardsHTML(list) { return list.map(c => '<div class="er-card' + (c.ult ? " ult" : "") + '"><b>' + _erTx(c.name) + '</b><em>' + _erTx(c.tag) + '</em><p>' + _erTx(c.fx) + '</p></div>').join(""); }
function _erPane() {
    const R = EVOROOM, E = R.E, f = R.f; if (!E || !f) return;
    const p = R.places[_erIdx(R.at)] || R.places[0], sig = R.role + "|" + (p.id || "start") + "|" + (p.lit ? 1 : 0); if (R.sig === sig) return; R.sig = sig;
    const lab = id => { const s = typeof ATTACK_STYLES !== "undefined" ? ATTACK_STYLES.find(x => x.id === id) : null; return s ? s.label : roleLabel(id); };
    E.pane.style.setProperty("--c", p.col); E.acc.style.setProperty("--c", p.col);
    if (!p.d) {   // the follower as it is
        const held = typeof energyHeldElements === "function" ? energyHeldElements() : [], name = String(f.name || (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "YOUR FOLLOWER")).toUpperCase();
        E.pane.innerHTML = '<div class="er-hd"><i class="er-gem"></i><b>' + _erTx(name) + '</b><small>' + _erTx(lab(_erRoleOf(f))) + ' \u00b7 LV ' + (f.level || 1) + ' \u00b7 ' + (energyEvolveWhyNot(f, null) ? "NOT READY" : "READY TO EVOLVE") + '</small></div>'
            + '<p class="er-say">Turn the wheel: your follower becomes each form as it comes round, its stats and attacks here. A lit form can be taken: it gives up one energy card of its element, for good. A dim one needs that card. The tabs at the top put another class\'s forms on the wheel: it becomes that class if it evolves as one.</p>'
            + '<div class="er-k">YOUR ENERGY CARDS</div><div class="er-chips">' + (held.length ? held.map(el => '<span style="--c:' + energyColor(el) + '">' + _erTx(energyLabel(el)) + ' \u00d7' + energyCount(el) + '</span>').join("") : '<span class="none">NONE \u00b7 THEY COME IN PACKS</span>') + '</div>'
            + '<div class="er-k">ITS ATTACKS NOW</div>' + _erCardsHTML(_erCards(f));
        E.acc.className = "er-acc dim"; E.acc.disabled = true; E.acc.innerHTML = "<b>TURN THE WHEEL TO CHOOSE</b>"; E.acc.setAttribute("aria-label", "TURN THE WHEEL TO CHOOSE A FORM");
        return;
    }
    const g = R.prev.get(p.id) || _erPreview(f, p.d, R.role), L = t => t && typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : t ? String(t).toUpperCase() : "";
    const fam = typeof dmgSubclass === "function" ? dmgSubclass(g) : null, famL = fam ? ((typeof EQUIP_SUBCLASSES !== "undefined" && (EQUIP_SUBCLASSES.find(x => x.id === fam) || {}).label) || String(fam)).toUpperCase() : null;
    const sub = [energyLabel(p.el), famL, L(typeof dmgFormType === "function" ? dmgFormType(g, "main") : null)].filter(Boolean).join(" \u00b7 ");
    const row = typeof dmgRow === "function" && fam ? dmgRow(g) : null, list = a => (a || []).map(L).join(", ");
    E.pane.innerHTML = '<div class="er-hd"><i class="er-gem"></i><b>' + _erTx(String(p.d.name).toUpperCase()) + '</b><small>' + _erTx(sub) + '</small></div>'
        + '<div class="er-stats">' + _erRows(g).map(r => '<div class="er-st"><span>' + r[0] + '</span><i><b style="width:' + Math.round(Math.max(0.03, Math.min(1, r[1])) * 100) + '%"></b></i><em>' + _erTx(r[2]) + '</em></div>').join("") + '</div>'
        + '<div class="er-k">ATTACKS</div>' + _erCardsHTML(_erCards(g))
        + (row ? '<div class="er-wk">' + (row.weak && row.weak.length ? '<div><span class="w">WEAK</span> ' + _erTx(list(row.weak)) + '</div>' : '') + (row.resist && row.resist.length ? '<div><span class="r">RESISTS</span> ' + _erTx(list(row.resist)) + '</div>' : '') + (row.immune && row.immune.length ? '<div><span class="r">IMMUNE</span> ' + _erTx(list(row.immune)) + '</div>' : '') + '</div>' : '');
    const turns = R.role !== _erRoleOf(f), cost = p.gift ? "THE CRYSTAL'S " + energyLabel(p.el) + " CARD" : "GIVES UP 1 " + energyLabel(p.el) + " ENERGY CARD";
    if (p.lit) { E.acc.className = "er-acc"; E.acc.disabled = false; E.acc.innerHTML = "<b>ACCEPT \u00b7 EVOLVE</b><small>" + (turns ? "BECOMES A " + _erTx(lab(R.role)) + " \u00b7 " : "") + _erTx(cost) + " \u00b7 CAN'T BE UNDONE</small>"; E.acc.setAttribute("aria-label", "ACCEPT: EVOLVE INTO THE " + String(p.d.name).toUpperCase() + (turns ? ", A " + lab(R.role) : "") + " · " + cost + " · CAN'T BE UNDONE"); }
    else { E.acc.className = "er-acc dim lock"; E.acc.disabled = true; E.acc.innerHTML = "<b>" + _ER_LOCK + " LOCKED</b><small>" + _erTx(p.why || "") + "</small>"; E.acc.setAttribute("aria-label", "LOCKED: " + (p.why || "")); }
}
// for the tests: what the room shows
function evolveRoomInfo() {
    const R = EVOROOM; if (!R.on) return { on: false, err: R.err };
    const p = R.places[_erIdx(R.at)] || null;
    return { on: true, role: R.role, places: R.places.map(q => ({ el: q.el, id: q.id, lit: q.lit, gift: q.gift, why: q.why })), at: R.at, aim: R.aim, sel: _erIdx(R.at), shown: p ? p.id : null, frames: R.frames, room: R.room ? R.room.info() : null,
        pane: R.E ? R.E.pane.textContent : "", acc: R.E ? R.E.acc.textContent : "", accOn: R.E ? !R.E.acc.disabled : false, tabs: R.E ? Array.from(R.E.cls.children).map(b => b.textContent + (b.classList.contains("on") ? "*" : "")) : [] };
}
