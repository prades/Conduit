// ─────────────────────────────────────────────────────────
//  THE TITLE SCREEN: white tiles, the followers hanging about, the first track at full
// ─────────────────────────────────────────────────────────
// THE OWNER, 2026-12-28: "then you wanna have like a title screen that has that epic first remix song that you sent me"; of a picture of one creature from every element before a ring, "That does not
// look great to me"; then "Maybe have it to where it goes to where it's like a blank tile area on it. It's white background white tiles and it zooms in on creatures or families of creatures like all
// all the flux creatures or all of the mollusks or a or two creatures that have no relevance just hanging out together, Vibin". docs/STARTUP.md, "The title screen".
//   WHEN     after the loading screen, before the game's clock starts (js/init.js _suGo waits for it), in the players' game (enginePlan's `title`, js/config.js; off the web ?title names it).
//   WHAT     the 3D view's own stage (view3d/titlestage.js) on a canvas of its own; over it the game's name in pipes, a light running through them in the colour of whoever is on.
//   A TAP    begins the song (a browser lets sound start only from a tap) and cuts to the next group on its first beat; PLAY comes up. PLAY: white, then the game, its own music coming in.
//   WHO      from the game's own lists, so it cannot fall behind them: an element's three, a species' all, or two of nothing in common (the player among them); a new order each time.
// It can never keep the player out: no 3D view, or any fault in here, and the game starts as it did. Every number is the agent's, PROVISIONAL.
const TITLE = { on: false, stage: null, state: "off", raf: 0, at: 0, mb: null, k0: 0, last: 0, shown: -1, shots: [], el: null, done: null, slow: 0, n: 0 };
const TITLE_BPM = 104, TITLE_GROUP = 16;      // (beats a group is on for: four bars, a piece of the song)
function titleOn() { return TITLE.on; }

// ── who stands together ──
function _tiShuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const TITLE_AWAY = [];      // not on the title (DUSTJAW was, the owner, 2026-12-28: "Not the dustjaw lol, he's probably gonna get a re design"; he has had it since 2026-12-29)
function titleShots(rnd) {
    rnd = rnd || Math.random; const kinds = typeof EQUIP_FORM_SUBCLASS !== "undefined" ? EQUIP_FORM_SUBCLASS : {}, colour = {}; for (const e of ELEMENTS) colour[e.id] = e.color;
    const all = Object.keys(EVOLUTIONS).map(k => EVOLUTIONS[k]).filter(d => d && !d.legacy && !d.aside && colour[d.element] && TITLE_AWAY.indexOf(d.id) < 0).map(d => ({ id: d.id, name: d.name, el: d.element, sp: kinds[d.id] || null, col: colour[d.element] }));
    const you = { id: "player", name: "YOU", el: null, sp: null, col: "#19e6c1" }, fam = (name, who, col) => ({ kind: "family", name, who: _tiShuffle(who, rnd), col: col || null });
    const els = _tiShuffle(ELEMENTS.map(e => fam(e.label, all.filter(d => d.el === e.id), e.color)).filter(s => s.who.length > 1), rnd);
    const sps = _tiShuffle((typeof EQUIP_SUBCLASSES !== "undefined" ? EQUIP_SUBCLASSES : []).map(s => fam(s.label, all.filter(d => d.sp === s.id))).filter(s => s.who.length > 1), rnd);
    const pool = _tiShuffle(all, rnd), pairs = [], yours = pool.length ? { kind: "pair", who: [you, pool.pop()] } : null;
    while (pool.length > 1) { const a = pool.pop(), i = pool.findIndex(b => b.el !== a.el && b.sp !== a.sp); if (i < 0) break; pairs.push({ kind: "pair", who: [a, pool.splice(i, 1)[0]] }); }
    if (yours) pairs.splice(Math.min(1, pairs.length), 0, yours);      // (you and a friend early on)
    const out = [];      // an element, a pair, a species, a pair ...
    for (let i = 0; els.length || sps.length || pairs.length; i++) { const from = [els, pairs, sps, pairs][i % 4]; if (from.length) out.push(from.shift()); }
    for (const s of out) if (s.kind === "pair") s.name = s.who.map(w => w.name).join(" + ");
    return out;
}

// ── the name, in pipes: each letter a dark pipe, a tube of glass in it, and the light that runs through the tube ──
const _TI_LETTERS = [["M60 10H34Q10 10 10 34V66Q10 90 34 90H60", 70], ["M34 10H42Q66 10 66 34V66Q66 90 42 90H34Q10 90 10 66V34Q10 10 34 10Z", 76], ["M10 90V34Q10 10 34 10H42Q66 10 66 34V90", 76], ["M10 10H42Q66 10 66 34V66Q66 90 42 90H10Z", 76], ["M10 10V66Q10 90 34 90H42Q66 90 66 66V10", 76], ["M10 10V90", 20], ["M8 10H68M38 10V90", 76]];
function _tiLogo() {
    let x = 6, pipe = "", tube = "", light = ""; const GAP = 14;
    _TI_LETTERS.forEach(([d, w], i) => { const g = (cls, extra) => '<path class="' + cls + '" transform="translate(' + x + ' 6)" d="' + d + '"' + (extra || "") + "/>"; pipe += g("p"); tube += g("t"); light += g("l", ' pathLength="100" style="--i:' + i + '"'); x += w + GAP; });
    return '<svg class="ti-logo" viewBox="0 0 ' + (x - GAP + 6) + ' 112" role="img" aria-label="CONDUIT">' + pipe + tube + light + "</svg>";
}
function _tiBuild(host) {
    const el = document.createElement("div"); el.id = "titleScreen"; el.className = "wait";
    el.innerHTML = '<canvas class="ti-world" aria-hidden="true"></canvas><div class="ti-head">' + _tiLogo() + '<div class="ti-words">COMBAT · OPERATIONS · ROGUELITE · EVOLUTIONS</div></div>' +
        '<div class="ti-who" aria-hidden="true"><i></i><span></span></div><button type="button" class="ti-tap"><span>TAP TO START</span></button><button type="button" class="ti-play"><span>PLAY</span></button><button type="button" class="ti-how"><span>HOW TO PLAY</span></button><button type="button" class="ti-sound" data-music></button><div class="ti-white"></div>';
    host.appendChild(el); host.classList.add("title"); return el;
}

// ── begin: a promise that comes good when PLAY is tapped; null: no title, the game goes straight on ──
function titleBegin(start) {      // (start: what PLAY starts, the game's clock; a promise of it, for the stage runner, or null: no title)
    try {
        if (TITLE.state !== "off" || typeof document === "undefined" || typeof ENGINE_PLAN === "undefined" || !ENGINE_PLAN.title) return null;
        if (typeof VIEW3D === "undefined" || VIEW3D.state !== "ready" || !VIEW3D.view || typeof VIEW3D.view.titleStage !== "function") return null;
        const host = document.getElementById("startupOverlay"); if (!host || !host.appendChild) return null;
        const el = _tiBuild(host); TITLE.el = el;
        try { TITLE.stage = VIEW3D.view.titleStage(el.querySelector(".ti-world")); TITLE.shots = titleShots(); if (!TITLE.stage.set(TITLE.shots)) throw new Error("nobody to show"); TITLE.stage.frame(performance.now(), 0); }
        catch (e) { console.error("THE TITLE:", e); _tiAway(); return null; }
        TITLE.state = "wait"; TITLE.on = true; TITLE.last = 0;
        if (typeof musicTitleReady === "function") musicTitleReady(); if (typeof musicButton === "function") musicButton();
        el.querySelector(".ti-tap").onclick = titleTap; el.querySelector(".ti-play").onclick = titlePlay; el.querySelector(".ti-how").onclick = e => { e.stopPropagation(); if (TITLE.state === "open" && typeof howToShow === "function") howToShow(); };   // (the page of the battle's clips, js/howtoplay.js)
        el.querySelector(".ti-sound").onclick = e => { e.stopPropagation(); if (typeof musicToggle === "function") musicToggle(); };
        TITLE.raf = requestAnimationFrame(_tiFrame); requestAnimationFrame(() => el.classList.add("in"));
        return new Promise((ok, no) => { TITLE.done = () => { try { if (start) start(); ok(); } catch (e) { no(e); } }; });
    } catch (e) { console.error("THE TITLE:", e); _tiAway(); return null; }
}
function titleTap() { if (TITLE.state !== "wait") return false; TITLE.state = "open"; if (typeof musicWake === "function") musicWake(); TITLE.el.classList.remove("wait"); TITLE.el.classList.add("open"); return true; }
function titlePlay() {
    if (TITLE.state !== "open") return false; TITLE.state = "leaving"; TITLE.on = false;      // (the music hears it: the song goes, the light one comes)
    TITLE.el.classList.add("out"); setTimeout(() => { const ok = TITLE.done; _tiAway(true); if (ok) ok(); }, 420); return true;
}
function _tiAway(keep) {      // (keep: the white stays up while the start screen fades into the game)
    if (TITLE.raf) cancelAnimationFrame(TITLE.raf); TITLE.raf = 0; TITLE.on = false; TITLE.done = null; TITLE.state = "over";
    if (TITLE.stage) try { TITLE.stage.close(); } catch (e) {} TITLE.stage = null;
    if (TITLE.el && !keep) { if (TITLE.el.parentNode) TITLE.el.parentNode.classList.remove("title"); TITLE.el.remove(); TITLE.el = null; }
}
// ── a frame: the song's beat when it plays, else the same beat counted by the clock; whose turn it is, from that ──
function _tiFrame(now) {
    if (!TITLE.stage) return; TITLE.raf = requestAnimationFrame(_tiFrame); if (typeof howToOn === "function" && howToOn()) { TITLE.last = now; return; }   // (behind HOW TO PLAY it stands still: nothing is drawn for nobody)
    const dt = TITLE.last ? Math.max(0, Math.min(0.1, (now - TITLE.last) / 1000)) : 0; TITLE.last = now; TITLE.n++;
    if (dt > 0.04) TITLE.slow++; else if (TITLE.slow > 0) TITLE.slow -= 0.5; if (TITLE.slow > 45 && TITLE.stage.soft) { TITLE.stage.soft(); TITLE.slow = -1e9; }      // (an old iPad: a softer picture, not a slower one)
    const mb = typeof musicTitleBeat === "function" ? musicTitleBeat() : null;
    if (mb !== null) { if (TITLE.mb === null || mb < TITLE.mb - 1) TITLE.k0 = TITLE.n < 3 ? 0 : Math.floor(TITLE.at) + 1; TITLE.at = TITLE.k0 + mb / TITLE_GROUP; } else TITLE.at += dt * TITLE_BPM / 60 / TITLE_GROUP;
    TITLE.mb = mb;
    try { TITLE.stage.frame(now, TITLE.at); } catch (e) { console.error("THE TITLE:", e); try { TITLE.stage.close(); } catch (e2) {} TITLE.stage = null; return; }      // (its picture lost: the name and the buttons stay)
    const k = Math.floor(TITLE.at); if (k !== TITLE.shown) { TITLE.shown = k; const s = TITLE.shots[k % TITLE.shots.length], w = TITLE.el.querySelector(".ti-who"); w.querySelector("span").textContent = s.name; TITLE.el.style.setProperty("--lit", s.col || s.who[0].col); w.classList.remove("go"); void w.offsetWidth; w.classList.add("go"); }
}
