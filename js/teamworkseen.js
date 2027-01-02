// ── TEAMWORK ON THE SCREEN (docs/CARD-REDESIGN.md §5.1; the owner, 2027-01-02, by question boxes with drawings: "A: on the card itself", "Logo and slogan", "When it's one card away") ──
// A CARD OF YOUR HAND that would earn its company's bonus right now glows in its company's colour, the bonus's name on a tab at its top edge; nothing else counts them for you (js/teamwork.js teamworkReady).
// THE 4TH CARD   its company's logo, the bonus's name and its slogan cross the field for about a second, like a tiny commercial, and the game stands still under it (js/montage.js battleHolds); then the effect.
// A ROBOT one card from a big bonus wears that company's logo beside its tile: 1 CARD AWAY.
// THE AGENT'S, PROVISIONAL: the times, the sizes, each company's colours here (its cards' own, and its letters).
const TEAMWORK_SEEN = { ms: 1250, in: 170, out: 190, again: 60, at: { x: 30, gap: 6, low: -19, high: -45 },   // ms: how long it stands, comes and goes; frames: how often the cards are asked anew with nothing changed; at: where a tab stands on its card (px: from its left, after an element's, its two rows)
    look: {   // bg, ink and edge: its tab and its banner (ad: the banner's own); font: its letters; k: how big against GRUDGE HEAVY's; low: in small letters; caps: letters that have no small ones
        grudge: { bg: "#ffb400", ink: "#14161a", edge: "#14161a", font: '400 {n}px/1 "MK Stencil"', k: 1, caps: true, ad: ["#14161a", "#ffb400", "#ffb400"] }, motherwall: { bg: "#f4ead0", ink: "#3a2a12", edge: "#e08a1a", font: '400 {n}px/1 "MK Caprasimo"', k: 1.02, low: true },
        morewatt: { bg: "#ffe11f", ink: "#1a0d3a", edge: "#ff2fae", font: '400 {n}px/1 "MK Dela"', k: 0.92, caps: true }, kelvin: { bg: "#e9f4fb", ink: "#0f2533", edge: "#2f9fe0", font: '400 {n}px/1 "MK Michroma"', k: 0.78, caps: true },
        honeybane: { bg: "#f4ffd9", ink: "#1f3312", edge: "#3f8f0a", font: '600 {n}px/1 "MK Bodoni"', k: 1.14, low: true }, elsewhere: { bg: "#e9dcff", ink: "#1c0d44", edge: "#7a3cff", font: '700 {n}px/1 "MK Syncopate"', k: 0.8 },
        newpeak: { bg: "#ffffff", ink: "#00604a", edge: "#00795c", font: '900 {n}px/1 "MK Figtree"', k: 1.04 }, double8: { bg: "#fff1c4", ink: "#b00c16", edge: "#e3141c", font: 'italic 900 {n}px/1 "MK Archivo"', k: 1.08 },
    } };
const _tw = { key: "", at: -1e9, map: new Map(), ad: null, warn: "", up: false, fonts: false, ears: false };
function _twFont(m, n) { const L = TEAMWORK_SEEN.look[m]; return L.font.replace("{n}", (n * L.k).toFixed(1)) + ", var(--gl-ff, system-ui, sans-serif)"; }
function _twSay(m, s) { return TEAMWORK_SEEN.look[m].low ? s.charAt(0) + s.slice(1).toLowerCase() : s; }
function _twLogo(m, col, px, on) { const s = cardMakerLogo(m, col).replace("<svg ", '<svg width="' + px + '" height="' + px + '" '); return m === "grudge" && on ? s.replace(/stroke="#14161a"/g, 'stroke="' + on + '"') : s; }   // (on: what it lies on, GRUDGE HEAVY's G cut out of it)

// ── THE TAB ON A CARD ──
function teamworkTabs() {   // id → { m, big, name }, of the cards of your hand that would earn one now: asked anew when something of it changes, and about once a second
    const T = _cb.tc, t = _cb.turn; if (!teamworkOn() || !T || !T.hand || !T.hand.length || !t || t.who !== "you" || _cb.playing || _cb.asking) return new Map();
    const n = o => o ? Object.keys(o).map(m => m + o[m].length + (o[m].some(r => r.twS) ? "s" : "") + (o[m].some(r => r.twB) ? "b" : "")).join() : "", P = _cb.popPick, one = P && P.isFollower !== false && (_cb.squad || []).indexOf(P) >= 0 ? P : null, fr = _cbF();
    const k = [_cb.fights, _cb.round, n(T.tw), T.hand.join(), _cb.orders.length, _cb.acted.size, one ? one.evolved : "", T.way ? JSON.stringify(T.way) : "", _cb.en ? _cb.en.hand.length : 0, cardBattleStore().energy.length, (_cb.squad || []).map(_cbEnCount).join(), !!_cb.setup, _cb.foes.filter(_cbFoeOk).length].join("|");
    if (k === _tw.key && fr >= _tw.at && fr - _tw.at < TEAMWORK_SEEN.again) return _tw.map; _tw.key = k; _tw.at = fr; const M = _tw.map = new Map(), live = _cb.foes.filter(_cbFoeOk), own = new Map();
    for (const id of new Set(T.hand)) { const R = teamworkReady(id, one), C = CARD_CHANCE[id]; if (!R) continue;
        const L = one ? [one] : _cbSquad().filter(f => f && f.isFollower && _cbAlive(f)), can = C.team ? !_cbTeamWhy(id) : L.some(f => { if (!own.has(f)) own.set(f, cardBattleCards(f)); return uniCardCould(f, id, live, own.get(f)) && teamworkReady(id, f); }); if (can) M.set(id, R); }
    return M;
}
function _twCards() {
    const M = teamworkTabs(), L = _cf.el.querySelectorAll(".cf-card.cf-hand"); let any = false, moved = _tw.fonts; for (const d of L) {
        const R = (d.dataset.kind === "chance" || d.dataset.kind === "team") && !d.hasAttribute("data-dull") ? M.get(d.dataset.id) : null, k = R ? R.m + R.name : "", was = d._twT && d._twT.parentNode === d ? d._twT : null; if (k) any = true;
        if ((d._twK || "") !== k || !!k !== !!was) { d._twK = k; d._twT = null; moved = true; if (was) was.remove(); d.classList.toggle("cf-tw", !!k); if (k) { const S = TEAMWORK_SEEN.look[R.m], b = d._twT = document.createElement("span"); b.className = "cf-twt" + (R.big ? " big" : ""); b.title = "TEAMWORK: " + R.name; d.style.setProperty("--tw", S.bg);
            b.style.cssText = "--b:" + S.bg + ";--i:" + S.ink + ";--e:" + S.edge + ";font:" + _twFont(R.m, 12) + ";--n:" + (12 * S.k).toFixed(1) + "px"; b.innerHTML = _twLogo(R.m, S.ink, 16, S.bg) + "<span></span>"; b.lastChild.textContent = _twSay(R.m, R.name); d.appendChild(b); } }
        if (d._twMx !== d._unMx || d._twS !== d._unK || d._twE !== d._esK || d._twAt !== d.classList.contains("cf-stk")) { d._twMx = d._unMx; d._twS = d._unK; d._twE = d._esK; d._twAt = d.classList.contains("cf-stk"); moved = true; } }
    if (moved && any) _twPlace(L); _tw.fonts = false; const up = any && _tw.up; if (_cf.el.classList.contains("tw-up") !== up) _cf.el.classList.toggle("tw-up", up);
    if (!_tw.ears && document.fonts && document.fonts.addEventListener) { _tw.ears = true; document.fonts.addEventListener("loadingdone", () => { _tw.fonts = true; }); }   // (a company's letters come in late: the tabs measured again)
}
// where each tab stands: at its card's left (after an element's tab, clear of the SWITCH button), in the lower row or one higher, whichever way they cover each other least (the sets' brackets over the hand
// rise with a higher one, game.html .tw-up)
function _twPlace(L) {
    const V = TEAMWORK_SEEN.at, E = [], T = [], sw = _cf.el.querySelector(".un-vw.sw"), from = sw && sw.offsetWidth ? sw.offsetLeft + sw.offsetWidth + 4 : -1e9; _tw.up = false;
    for (const d of L) { const t = d._twT, e = d.querySelector(":scope > .cf-elt"); if (d.classList.contains("cf-stk")) { if (t) { t.style.left = t.style.top = ""; t.style.right = e ? "calc(100% + " + (e.offsetWidth - 2) + "px)" : ""; } continue; }   /* (in the side stack: beside an element's tab) */
        if (!(t || e) || !Number.isFinite(d._unMx)) continue; const k = d._unK || 1, x = d._unMx - d.offsetWidth * k / 2, a = Math.max(x + V.x * k, e ? -1e9 : from), ew = e ? e.offsetWidth * k : 0; if (e) E.push([a, a + ew]); if (t) T.push({ t, x, k, w: t.offsetWidth * k, at: [e ? a + ew + V.gap * k : a, a] }); }
    T.sort((a, b) => a.x - b.x); const n = Math.min(T.length, 9), over = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])), span = (q, r) => [q.at[r], q.at[r] + q.w + 2]; let best = 0, least = 1e9;
    for (let m = 0; m < 1 << n; m++) { let c = 0; const last = [null, null]; for (let i = 0; i < n && c < least; i++) { const r = m >> i & 1, s = span(T[i], r); if (r) c += 2; else for (const e of E) c += over(s, e) * 3; if (last[r]) c += over(s, last[r]); last[r] = s; } if (c < least) { least = c; best = m; } }
    T.forEach((q, i) => { const r = best >> i & 1; if (r) _tw.up = true; q.t.style.right = "auto"; q.t.style.left = ((q.at[r] - q.x) / q.k).toFixed(1) + "px"; q.t.style.top = (r ? V.high : V.low) + "px"; });
}
// ── A ROBOT ONE CARD AWAY ──
function _twWarns() {
    const r = _cf.el.querySelector(".un-rob"); if (!r) return; const L = teamworkWarn().slice(0, 3), k = L.join(), was = r.querySelector(":scope > .un-tw"); if ((was ? was.dataset.k : "") === k) return; if (was) was.remove(); if (!k) return;
    const b = document.createElement("i"); b.className = "un-tw"; b.dataset.k = k; b.innerHTML = L.map(m => '<span title="' + _twName(m) + ": " + TEAMWORK.name[m][1] + '">' + _twLogo(m, CARD_MAKERS[m].k && !CARD_MAKERS[m].light ? CARD_MAKERS[m].k : TEAMWORK_SEEN.look[m].bg, 24) + "1 CARD AWAY</span>").join(""); r.appendChild(b);
}
function teamworkSeen() { if (_cf && _cf.el && _cf.el.querySelectorAll) { _twCards(); _twWarns(); } }   // (js/battleui.js uniSync, each frame of the battle screen)

// ── THE 4TH CARD'S MOMENT ── each waits its turn for the game's own running loop, as a played card's picture does (js/cardplay.js): a test that steps the game by hand counts it and goes on
function teamworkMoment(H, m, name) { _cb.twShown = (_cb.twShown || 0) + 1; if (_cb.phase !== "on" || !montageRule() || _mzOff() || (typeof _cbRead !== "undefined" && _cbRead.skip)) return false; const Q = _cb.twQ = _cb.twQ || []; Q.push({ m, name, by: H === _cb ? "" : H.name }); if (Q.length > 3) Q.shift(); return true; }
function teamworkHolds(now) {   // (js/montage.js battleHolds, each refresh) true while it stands on the field
    if (_tw.ad) return _twDraw(now); const Q = _cb.twQ; if (!Q || !Q.length) return false; if (_cb.phase !== "on" || typeof document === "undefined" || !document.body) { Q.length = 0; return false; } return _twShow(Q.shift(), now);
}
function _twShow(N, now) {
    const M = CARD_MAKERS[N.m], S = TEAMWORK_SEEN.look[N.m], d = document.createElement("div"); d.className = "tw-ad" + (N.by ? " foe" : ""); d.setAttribute("aria-hidden", "true"); const K = S.ad || [S.bg, S.ink, S.edge], caps = s => S.caps ? s.toUpperCase() : s; d.style.cssText = "--b:" + K[0] + ";--i:" + K[1] + ";--e:" + K[2];
    d.innerHTML = '<div class="tw-in">' + _twLogo(N.m, K[1], 96, K[0]) + '<div><small></small><b style="font:' + _twFont(N.m, 52).replace(/"/g, "&quot;") + '"></b><i style="font:' + _twFont(N.m, 21).replace(/"/g, "&quot;") + '"></i></div></div>';
    d.querySelector("small").textContent = (N.by ? N.by + " \u00b7 " : "") + "TEAMWORK"; d.querySelector("b").textContent = _twSay(N.m, N.name); d.querySelector("i").textContent = caps(M.name + (M.say ? ": " + M.say : ""));
    document.body.appendChild(d); _tw.ad = { d, in: d.firstChild, t0: now, foe: !!N.by, still: _mzStill() }; d.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); if (_tw.ad) _tw.ad.t0 -= TEAMWORK_SEEN.ms; }); if (typeof sfx === "function") { sfx("modify", 0.9); sfx("crushing", 0.45); } return _twDraw(now);
}
function _twDraw(now) {
    const A = _tw.ad, t = now - A.t0, S = TEAMWORK_SEEN; if (t >= S.ms || _cb.phase !== "on" || !A.d.isConnected) { teamworkAdOff(); return false; }
    const a = Math.min(1, t / S.in), z = Math.max(0, (t - (S.ms - S.out)) / S.out), e = 1 - Math.pow(1 - a, 3), w = (A.foe ? 1 : -1) * 100; A.d.style.opacity = String(A.still ? Math.min(1, a * 2) * (1 - z) : 1 - z * z);
    if (!A.still) { A.d.style.transform = "translate3d(" + (w * (1 - e) - w * 0.4 * z * z).toFixed(2) + "%,0,0) skewY(-4deg)"; A.in.style.transform = "translate3d(" + (-w * 0.02 * (t / S.ms - 0.5)).toFixed(3) + "%,0,0) scale(" + (1 + 0.1 * Math.pow(1 - a, 2) + 0.02 * t / S.ms).toFixed(4) + ")"; } return true;
}
function teamworkAdOff() { if (_tw.ad) { _tw.ad.d.remove(); _tw.ad = null; } }
