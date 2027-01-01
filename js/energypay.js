// A CREATURE EARNS ENERGY, AND YOU SEE IT COME IN (docs/UI-STYLE.md, "Energy earned"; the owner, 2027-01-01: "All first 4", the first "when a creature earns energy, a gem flies to its tile"; then, of a
// draft whose gem flew in an arc: "I'd rather it [...] take more of a direct route and it kind of lights up the tile and then it lights up the energy bar and fills it up, using the colors of the
// attributed [...] circumstance"): a gem of what it earned bursts from the creature on the field, goes STRAIGHT to its tile, the tile lights, then its energy bar lights and fills, all in the colour of
// the element that earned it. Your tiles are put away while a round plays out, so its own tile slides in for it, and leaves again; the robot's side the same, under the play-out's panel.
// A LOOK ONLY: js/combos.js _coPay has put the energy on the creature already; here the bar alone waits for the gem. No rule reads any of it. Timed by the clock, not the game's frames, so nothing waits
// for it; a round skipped (SKIP TO END), or a player who asked for less motion, gets no flight: the tile lights as it comes back. The times, sizes and the sound are the agent's, PROVISIONAL.
// ms: slide, the tile in and out; pop, the gem over the creature before it goes; fly; glow, the tile's light before its bar; fill, the bar; rest, before it leaves. keep: a light waits this long for its tile to come back; most: tiles in at once
const ENERGY_PAY = { on: true, slide: 200, pop: 300, fly: 300, glow: 170, fill: 480, rest: 620, keep: 20000, most: 4, gem: 34 };
let _ep = { jobs: [], lay: null, box: { you: null, foe: null }, seen: 0 };   // jobs: { u, el, n, mine, t: when it was paid, st: 0 to fly, 1 flying, 2 landed, 3 bar lit, go: its flight's start, land: its landing }
function energyPayOn() { return ENERGY_PAY.on && typeof document !== "undefined" && !!document.body && typeof uniformOn === "function" && uniformOn() && typeof _cf !== "undefined" && !!_cf && !!_cf.el && typeof _cf.el.querySelectorAll === "function" && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }
function _epStill() { return (typeof _uniFlyCalm === "function" && _uniFlyCalm()) || (typeof _cbRead !== "undefined" && !!_cbRead && !!_cbRead.skip); }
function _epAway() { return !!_cf.el.classList && _cf.el.classList.contains("away"); }
// js/combos.js _coPay: it has earned n of el
function energyPaid(u, el, n) {
    try {
        if (!u || !el || !energyPayOn() || (typeof _uniNow !== "function")) return false; const now = _uniNow(), mine = typeof _coMine === "function" ? _coMine(u) : !!u.isFollower, still = _epStill(), was = _ep.jobs.find(j => j.u === u && j.el === el && j.st === 0);
        if (was) { was.n += n || 1; return true; }   // (two at once: one gem, +2)
        const j = { u, el, n: n || 1, mine, t: now, st: still ? 2 : 0, go: 0, land: 0, still }; _ep.jobs.push(j); if (!still) { j.go = now + ENERGY_PAY.pop + (_epAway() ? ENERGY_PAY.slide * 0.5 : 0); j.land = j.go + ENERGY_PAY.fly; } return true;
    } catch (e) { return false; }   // (a look: never the battle's fall)
}
// js/battleui.js uniEnergy: energy still on its way, kept off its bar till it lands. By the clock alone, so a bar is never short for longer than a flight
function energyPayHeld(u) { let n = 0; if (_ep.jobs.length) { const now = _uniNow(); for (const j of _ep.jobs) if (j.u === u && !j.still && j.st < 2 && now < j.land + 400) n += j.n; } return n; }
function energyPayReset() { _ep.jobs = []; for (const k of ["you", "foe"]) { if (_ep.box[k]) _ep.box[k].remove(); _ep.box[k] = null; } if (_ep.lay) _ep.lay.remove(); _ep.lay = null; if (typeof _cf !== "undefined" && _cf && _cf.el && _cf.el.classList) _epShow(false); }
function _epShow(on) {   // the shelf seen again, for the tiles that slid in alone (game.html .cf-pay). At once both ways: its own fade would show the rest of it
    const el = _cf.el; if (el.classList.contains("cf-pay") === on) return; el.style.transition = "none"; el.classList.toggle("cf-pay", on); void el.offsetWidth; if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => { if (el.style) el.style.transition = ""; }); else el.style.transition = "";
}
function _epLay() { const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.scr) return null; if (!_ep.lay || !_ep.lay.isConnected) { const d = document.createElement("div"); d.id = "cbPay"; d.setAttribute("aria-hidden", "true"); E.scr.appendChild(d); _ep.lay = d; } return _ep.lay; }
function _epTiles(u) { return [..._cf.el.querySelectorAll(".cf-squad .cf-chip.un:not(.un-you), .un-col > .un-foe")].filter(c => c._coOf === u); }
// the tile a gem goes to: on the shelf while it is up; while it is away, one of its own, slid in at its side
function _epTile(j, make) {
    const away = _epAway(), L = _epTiles(j.u); if (!away) { const c = L.find(c => !c.closest(".un-paybox")); return c || null; }
    const k = j.mine ? "you" : "foe"; let B = _ep.box[k]; if (B && !B.isConnected && make) _cf.el.appendChild(B);   /* (the shelf was drawn anew while it was in: back it goes, its tiles with it, and no second one) */ const has = B && B.isConnected ? [...B.children].find(c => c._coOf === j.u && !c._epOut) : null; if (has || !make) return has || null;
    if (!B || !B.isConnected) { if (!B) { B = document.createElement("div"); B.className = (j.mine ? "cf-squad" : "un-col") + " un-paybox"; _ep.box[k] = B; } _cf.el.appendChild(B); } if (B.children.length >= ENERGY_PAY.most) return null;
    const c = document.createElement("div"), col = typeof energyColor === "function" && j.u.element && j.u.element !== "none" ? energyColor(j.u.element) : "#9fc4ff"; c.className = j.mine ? "cf-chip un un-payin" : "un un-foe un-payin"; c.style.setProperty("--k", col); c.style.setProperty("--c", col);
    uniBlock(c, j.u, _cbLogName(j.u), !j.mine, null, 3); B.appendChild(c); if (!j.mine) _epUnder(B); return c;   // (3: its picture is its own, so the shelf's tile keeps its own)
}
function _epUnder(B) {   // the robot's: under the play-out's panel, which stands where its tiles do
    const E = _cbEls, p = E.scr.querySelector(".cb-read"), r = p && p.getBoundingClientRect(), s = E.scr.getBoundingClientRect(); B.style.top = (r && r.height > 0 && r.width > 0 ? Math.round(r.bottom - s.top + 12) : 64) + "px";
}
function _epBox(e, sk) { const r = e.getBoundingClientRect(), s = _ep.lay.getBoundingClientRect(), d = r.height * sk; return { l: r.left - s.left + d / 2, t: r.top - s.top, w: Math.max(4, r.width - d), h: r.height }; }   // (its box without what its lean adds: .un-tile's and the bar's 9 degrees)
function _epPut(cls, b, col) { const d = document.createElement("i"); d.className = cls; d.style.cssText = "left:" + b.l.toFixed(1) + "px;top:" + b.t.toFixed(1) + "px;width:" + b.w.toFixed(1) + "px;height:" + b.h.toFixed(1) + "px"; d.style.setProperty("--e", col); _ep.lay.appendChild(d); return d; }
function _epRun(el, frames, o, then) { const done = () => { if (then) then(); if (el.parentNode) el.remove(); }; if (typeof el.animate !== "function") { setTimeout(done, o.duration); return; } const a = el.animate(frames, Object.assign({ fill: "both" }, o)); a.onfinish = done; setTimeout(() => { if (el.parentNode) el.remove(); }, (o.delay || 0) + o.duration + 1200); }
function _epCol(el) { return typeof energyColor === "function" ? energyColor(el) : "#8fe8ff"; }
function _epGem(j) {   // the gem, over the creature
    const L = _epLay(), b = typeof _bgBox === "function" ? _bgBox(j.u) : null; if (!L || !b) return null; const s = L.getBoundingClientRect(), x = (b.l + b.r) / 2 - s.left, y = (b.t + b.b) / 2 - s.top, g = document.createElement("i"); g.className = "ep-gem"; g.style.setProperty("--e", _epCol(j.el)); g.style.setProperty("--g", ENERGY_PAY.gem + "px"); g.style.left = x + "px"; g.style.top = y + "px"; g.innerHTML = '<s></s><b>' + (typeof _cfBankIcon === "function" ? _cfBankIcon(j.el, Math.round(ENERGY_PAY.gem * 0.58)) : "") + "</b>"; L.appendChild(g); j.gem = g; j.at = [x, y];
    if (typeof g.animate === "function") g.firstChild.nextSibling.animate([{ transform: "scale(0.2)", opacity: 0 }, { transform: "scale(1.45)", opacity: 1, offset: 0.55 }, { transform: "scale(1)", opacity: 1 }], { duration: ENERGY_PAY.pop, easing: "ease-out", fill: "both" }); return g;
}
function _epFly(j, c) {   // STRAIGHT to its bar, a streak behind it
    const g = j.gem, m = c && c.querySelector(".un-em"); if (!g || !m) { if (g) g.remove(); j.gem = null; return; } const r = m.getBoundingClientRect(), s = _ep.lay.getBoundingClientRect(), dx = r.left - s.left + r.width * 0.12 - j.at[0], dy = r.top - s.top + r.height / 2 - j.at[1], far = Math.hypot(dx, dy), t = g.querySelector("s"); if (t) { t.style.width = Math.min(260, far * 0.55).toFixed(0) + "px"; const a = "rotate(" + (Math.atan2(-dy, -dx) * 180 / Math.PI).toFixed(1) + "deg)"; t.style.transform = a; if (typeof t.animate === "function") t.animate([{ transform: a + " scaleX(0)" }, { transform: a + " scaleX(1)", offset: 0.6 }, { transform: a + " scaleX(0.35)" }], { duration: ENERGY_PAY.fly, fill: "both" }); }   // (it grows out behind it, and is short again as it lands)
    g.classList.add("go"); const ms = Math.max(80, j.land - _uniNow()); _epRun(g, [{ transform: "translate(0,0) scale(1)" }, { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(0.72)" }], { duration: ms, easing: "cubic-bezier(.45,.05,.75,.6)" }); j.gem = null;
}
function _epLand(j, c) {   // the tile lights, in the element's colour
    _epLay(); const g = c.querySelector(".un-g") || c, b = _epBox(g, 0.158), col = _epCol(j.el), d = _epPut("ep-tile", b, col); d.innerHTML = "<b></b>"; _epRun(d, [{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.62 }, { opacity: 0 }], { duration: ENERGY_PAY.glow + ENERGY_PAY.fill + ENERGY_PAY.rest * 0.7 });
    if (!_epStill() && d.firstChild && typeof d.firstChild.animate === "function") d.firstChild.animate([{ transform: "translateX(-110%)" }, { transform: "translateX(110%)" }], { duration: ENERGY_PAY.glow + 260, easing: "ease-out", fill: "both" });
    const n = document.createElement("i"); n.className = "ep-n"; n.textContent = "+" + j.n; n.style.setProperty("--e", col); n.style.top = (b.t + b.h / 2).toFixed(1) + "px"; n.style.left = (j.mine ? b.l + b.w + 46 : b.l - 34).toFixed(1) + "px"; _ep.lay.appendChild(n); _epRun(n, [{ transform: "translate(-50%,-50%) scale(0.5)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.25)", opacity: 1, offset: 0.14 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.24 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.8 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], { duration: ENERGY_PAY.glow + ENERGY_PAY.fill + ENERGY_PAY.rest });
}
function _epFill(j, c) {   // then its bar: what it has now, and filled up to there in the colour that paid for it
    for (const e of _epTiles(j.u)) { const m = e.querySelector(".un-em"); if (!m) continue; const t = document.createElement("div"); t.innerHTML = uniMeterHTML(j.u, !j.mine); if (t.firstChild) m.replaceWith(t.firstChild); }
    const m = c.querySelector(".un-em"); if (!m) return; _epLay(); const E = uniEnergy(j.u, !j.mine), b = _epBox(m, 0.158), d = _epPut("ep-bar", b, _epCol(j.el)), k = Math.max(0.2, E.bars / 5); d.innerHTML = '<u style="width:' + Math.round(k * 100) + '%"><b></b></u>'; const u = d.firstChild, hold = ENERGY_PAY.fill + ENERGY_PAY.rest * 0.6;
    _epRun(d, [{ opacity: 1 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }], { duration: hold }); if (!_epStill() && typeof u.animate === "function") u.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ENERGY_PAY.fill, easing: "cubic-bezier(.2,.7,.25,1)", fill: "both" });
    if (typeof sfx === "function" && j.mine) sfx("tab", 0.7);
}
function energyPaySync() {   // (js/battleui.js uniSync, each frame of the battle screen)
    const Q = _ep.jobs; if (!Q.length && !_ep.box.you && !_ep.box.foe) return; if (!energyPayOn() || typeof cardBattleActive !== "function" || !cardBattleActive()) { energyPayReset(); return; }
    const now = _uniNow(), away = _epAway();
    for (const j of Q) {
        if (j.st === 0) { if (!j.gem && !j.at) { _epGem(j); if (!j.at) j.at = [0, 0]; } if (now > j.t + 60) { const c = _epTile(j, true); if (now >= j.go) { if (!c) { if (j.gem) j.gem.remove(); j.gem = null; j.still = true; j.st = 2; } else { j.st = 1; _epFly(j, c); } } } continue; }   // (no room for its tile: its light waits for the shelf)
        if (j.st === 1 && now >= j.land) { j.st = 2; j.still = false; }
        if (j.st === 2) { const c = j.still && away ? null : _epTile(j, !j.still); if (!c || (j.still && _epStill() && away)) { if (now - j.t > ENERGY_PAY.keep) j.st = 9; continue; } j.st = 3; j.lit = now; _epLand(j, c); continue; }
        if (j.st === 3 && now >= j.lit + ENERGY_PAY.glow) { const c = _epTile(j, false); j.st = 4; if (c) _epFill(j, c); continue; }
        if (j.st === 4 && now >= j.lit + ENERGY_PAY.glow + ENERGY_PAY.fill + ENERGY_PAY.rest) j.st = 9;
    }
    _ep.jobs = Q.filter(j => j.st !== 9 && !(j.u.dead && j.st < 2));
    // the tiles that slid in: away again once nothing is on its way to them, or as the shelf comes back
    let any = false; for (const k of ["you", "foe"]) { const B = _ep.box[k]; if (!B) continue; if (!away) { B.remove(); _ep.box[k] = null; continue; } if (!B.isConnected) _cf.el.appendChild(B);
        for (const c of [...B.children]) { if (_ep.jobs.some(j => j.u === c._coOf && !(j.still && j.st === 2))) continue; if (!c._epOut) { c._epOut = now; c.classList.add("out"); } else if (now - c._epOut > ENERGY_PAY.slide) c.remove(); } if (B.children.length) any = true; else { B.remove(); _ep.box[k] = null; } }
    _epShow(any);
}
