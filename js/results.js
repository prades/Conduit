// THE PAGE AFTER A BATTLE (docs/UI-STYLE.md "After a battle"; the owner, 2027-01-01: "All first 4", the second a results page; of two drafts, with the XP panel turned down on 2026-11-18 named in the question:
// "2A: full page (Recommended)"): three big cards, one a follower: its picture, a ribbon for what it was best at, DAMAGE, BLOCKED and ENERGY EARNED with a bar against the others', and its XP; what you won
// along the bottom, with INSERT NOW and EDIT DECK (js/newcards.js); one tap on CONTINUE closes it, and whatever waited behind it (a robot's words, a pack to tear, a sponsor's news) goes on.
// It COUNTS and SHOWS; it gives, costs and changes nothing, and no rule reads it. A battle you won or lost has it; a FORFEIT keeps its own page; the Circuit's tutorial, the test chamber and the website's background have none.
//   DAMAGE   the health a follower's blows took off the other side (not past nothing: a blow for 90 on a creature with 10 left is 10). A burn or a poison's own ticks belong to nobody.
//   BLOCKED  what the other side's blows would have taken off it, less what they did take: its blocks, its plates, its shields and its gear, and a team's card that stopped a blow on it.
//   ENERGY   what it earned by a combo or its job (js/combos.js _coPay), not what you put on it.
// The ribbons, the words, a page for a battle you lost, and its waits are the agent's, PROVISIONAL.
const RESULTS = { on: true, wait: 26, most: 90, stats: [["DAMAGE", "burst", "#ff7a5a", "dmg"], ["BLOCKED", "shield", "#3fe0cf", "blocked"], ["ENERGY EARNED", "power", "#ffe45a", "energy"]] };   // wait: frames from the battle's end (the cut back, the last XP paid); most: never more than these
let _rs = { key: null, by: new Map(), end: null, won: null, after: [], el: null, open: false, big: null };   // by: each of yours → its tally; end: the battle that is over, waiting for its page; won: what it paid; after: what waits for the page to close

function resultsCan() { return RESULTS.on && typeof uniformOn === "function" && uniformOn() && typeof document !== "undefined" && !!document.body && typeof Element !== "undefined" && !!Element.prototype && typeof Element.prototype.animate === "function" && !(typeof testChamberOn === "function" && testChamberOn()) && !(typeof attractOn === "function" && attractOn()) && !(typeof showcaseOn === "function" && showcaseOn()); }
function resultsOn() { return _rs.open || !!_rs.end; }   // (up, or about to be: js/dialogue.js dialoguePaused, so words, packs and news wait for it)
function resultsComing() { return resultsCan() && (!!_rs.end || (typeof cardBattleActive === "function" && cardBattleActive() && _rs.key !== null)); }   // (js/circuit.js: a win is paid as its last form falls, the battle still closing)

// ── THE TALLY ── (one for a battle: _cb.fights is the battles over)
function _rsOf(u) {
    if (typeof _cb === "undefined" || _cb.phase !== "on" || !u || !u.isFollower) return null; const k = _cb.fights || 0;
    if (_rs.key !== k) { _rs.key = k; _rs.by = new Map(); for (const f of _cb.squad || []) if (f && f.isFollower) _rs.by.set(f, { dmg: 0, blocked: 0, energy: 0, combos: 0, kos: 0, hurt: 0, level: f.level, xp: Number.isFinite(f.xp) ? f.xp : null }); }
    return _rs.by.get(u) || null;
}
// js/helpers.js applyDamage: a blow that came through with `dmg`; `open`: what it was before whatever stopped some of it
function resultsBlow(t, source, dmg, open, fixed) {
    if (typeof _cb === "undefined" || _cb.phase !== "on" || !RESULTS.on || !t) return; const src = typeof hitSource === "function" ? hitSource(source) : source;
    if ((_cb.foes || []).indexOf(t) >= 0) { const S = _rsOf(src); if (S && dmg > 0) { S.dmg += Math.max(0, dmg + Math.min(0, t.health)); if (!(t.health > 0) && !t._rsDown) { t._rsDown = true; S.kos++; } } return; }   // (t.health is what the blow left)
    const S = _rsOf(t); if (!S) return; if (dmg > 0) S.hurt += dmg; if (fixed || !(open > 0) || (_cb.foes || []).indexOf(src) < 0) return;
    let full = open * (typeof defenseMult === "function" ? defenseMult(t, source) : 1); if (typeof COMBAT !== "undefined" && COMBAT.hitCap > 0) full = Math.min(full, (t.maxHealth || 20) * COMBAT.hitCap); if (full - dmg >= 0.5) S.blocked += full - Math.max(0, dmg);
}
function resultsEarned(u, name) { const S = RESULTS.on ? _rsOf(u) : null; if (S) { S.energy++; if (name === "COMBO") S.combos++; } }   // (js/combos.js _coPay)
// js/cardbattle.js cardBattleEnd, before anything of the battle is let go: how it ended, and what the page will say of it
function resultsEnd() {
    if (_cb.phase !== "on") return null; _rsOf((_cb.squad || []).find(f => f && f.isFollower)); const foes = (_cb.foes || []).filter(Boolean), up = a => !a.dead && a.health > 0, won = foes.length > 0 && !foes.some(up), you = typeof _cbSquad === "function" ? _cbSquad().length : 0, lost = !won && (!you || (typeof player !== "undefined" && !!player && (player.dead || player.health <= 0)));
    for (const a of foes) a._rsDown = false; if (_cb.mkRan || (!won && !lost) || !resultsCan() || !_rs.by.size) { _rs.key = null; return null; }
    const a = foes.find(f => f.circuitRobot), r = a && typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === a.circuitRobot) : null;
    return (_rs.end = { won, at: _cbF(), rounds: Math.max(1, _cb.round | 0), name: r && r.def ? r.def.name : foes[0] && typeof targetName === "function" ? String(targetName(foes[0])).toUpperCase() : "", robot: r ? r.id : null, stage: r && !r.def.tourney && typeof circuitStageOf === "function" ? circuitStageOf(r) : 0, match: r && r.def.tourney ? tourneyMatchName(r.def.tourney) : "", by: _rs.by });   // (match: THE BEGINNER TOURNAMENT's, js/tournament.js)
}
function resultsWon(r, out, more) { if (!resultsComing()) return false; _rs.won = { robot: r ? r.id : null, shards: out && out.shards > 0 ? out.shards : 0, coupon: out && out.coupon || 0, stage: out ? out.stage : 0, egg: more && more.egg || null }; return true; }   // (js/circuit.js circuitWon: what the win paid)
function resultsTook(who, key, decks) { if (!resultsComing()) return false; _rs.took = { who, key, decks: (decks || []).map(d => d.name + (d.short ? " (TOO FEW CARDS NOW)" : "")) }; return true; }   // (js/snare.js snareSettle: a card bet and lost; the page says it, in place of the words over the floor)
function resultsPack(pack, show) { if (!resultsComing()) return false; _rs.after.push(show); _rs.pack = pack; return true; }   // (js/circuit.js circuitReward: a first win's booster pack, torn open after the page)

// ── WHAT EACH WAS BEST AT ── one ribbon at most: the most damage, the best defense, the combos (or the most energy), each to the one it is true of; then, for one with none, its knockouts, or that nothing hit it
function resultsRibbons(by) {
    const L = [...by.entries()].map(([u, S]) => ({ u, S })), out = new Map(), top = k => { let b = null; for (const q of L) if (q.S[k] >= 1 && (!b || Math.round(q.S[k]) > Math.round(b.S[k]))) b = q; return b; };
    const give = (q, w) => { if (q && !out.has(q.u)) out.set(q.u, w); }; if (L.length > 1) { give(top("dmg"), "MOST DAMAGE"); give(top("blocked"), "BEST DEFENSE"); }
    const c = top("combos"); if (c) give(c, c.S.combos + (c.S.combos > 1 ? " COMBOS" : " COMBO")); else if (L.length > 1) give(top("energy"), "MOST ENERGY");
    for (const q of L) if (!out.has(q.u)) { if (q.S.kos > 0) out.set(q.u, q.S.kos + (q.S.kos > 1 ? " KNOCKOUTS" : " KNOCKOUT")); else if (!(q.S.hurt > 0)) out.set(q.u, "NEVER HIT"); }
    return out;
}
// its XP since the battle began: { lv, got, up, a, b }, the bar's old part and its new one (0 to 1); at the top level, full
function resultsXp(u, S) {
    const P = typeof xpProgress === "function" ? xpProgress(u) : null, cap = typeof LEVEL_CAP === "number" ? LEVEL_CAP : 99, lv = u.level || 1; if (!(lv < cap)) return { lv, got: 0, up: 0, max: true, a: 1, b: 1 };
    const lo = xpForLevel(lv), hi = xpForLevel(lv + 1), at = x => Math.max(0, Math.min(1, (x - lo) / Math.max(1, hi - lo))), now = Number.isFinite(u.xp) ? u.xp : lo, was = S.xp === null ? xpForLevel(S.level || lv) : S.xp;
    return { lv, got: Math.max(0, Math.round(now - was)), up: Math.max(0, lv - (S.level || lv)), max: false, a: lv > (S.level || lv) ? 0 : at(was), b: at(now), p: P };
}

// ── THE PAGE ──
function _rsDiv(cls, html) { const d = document.createElement("div"); d.className = cls; if (html !== undefined) d.innerHTML = html; return d; }
const _rsEsc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function _rsFit() { const s = _rs.el && _rs.el.querySelector(".rs-page"); if (s) s.style.transform = "translate(-50%,-50%) scale(" + Math.min(innerWidth / 1180, innerHeight / 800).toFixed(4) + ")"; }
function _rsMon(u, S, rib, most, i) {
    const col = typeof energyColor === "function" && u.element && u.element !== "none" ? energyColor(u.element) : "#9fc4ff", X = resultsXp(u, S), nm = typeof targetName === "function" ? String(targetName(u)).toUpperCase() : "", d = _rsDiv("rs-gl rs-mon"); d.style.setProperty("--c", col); d.style.setProperty("--i", i);
    d.innerHTML = '<div class="rs-ray"></div><div class="rs-pic"></div>' + (rib ? '<i class="rs-rib">' + _rsEsc(rib) + "</i>" : "") + '<h2>' + _rsEsc(nm) + "</h2>" + RESULTS.stats.map(([w, ic, k, f], j) => { const n = Math.round(S[f]), v = most[f] > 0 ? Math.max(n > 0 ? 0.04 : 0, S[f] / most[f]) : 0;
        return '<div class="rs-st" style="top:' + (238 + j * 42) + "px;--k:" + k + '"><span>' + (typeof iconSVG === "function" ? iconSVG(ic, k, 26) : "") + "</span><span>" + w + "</span><em>" + n + '</em><u><s style="width:' + (v * 100).toFixed(1) + '%"></s></u></div>'; }).join("")
        + '<div class="rs-xp' + (X.up ? " up" : "") + '"><span><b>LV ' + X.lv + "</b><b>" + (X.max ? "MAX LEVEL" : X.up ? "LEVEL UP!" : "+" + X.got + " XP") + '</b></span><u><s style="width:' + (X.a * 100).toFixed(1) + '%"></s><s class="n" style="width:' + ((X.b - (X.max ? 1 : X.a)) * 100).toFixed(1) + '%"></s></u></div>';
    const p = d.querySelector(".rs-pic"); if (typeof _drPicture === "function") p.appendChild(_drPicture(u)); return d;
}
function _rsFace(key, w) {   // a card's own face, w wide
    const gear = typeof newCardGear === "function" && newCardGear(key), c = gear ? equipCard(key) : deckKeyKind(key) === "energy" ? energyCardOf(deckKeyId(key)) : tacticCardOf(deckKeyId(key)), h = _rsDiv("rs-face"), e = c ? _cdCard(c, "") : null; if (!e) return h; h.style.width = w + "px"; h.style.height = Math.round(w * 1.4) + "px"; e.style.cssText += ";position:absolute;left:0;top:0;margin:0;width:225px;height:315px;max-width:none;transform-origin:0 0;transform:scale(" + (w / 225).toFixed(4) + ")"; h.appendChild(e); return h;   // (the face is 225 by 315: game.html .fc-card)
}
function _rsLift(key) { if (_rs.big) { _rs.big.remove(); _rs.big = null; } if (!key || !_rs.el) return; const b = _rsDiv("rs-big"); b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "The card, close up. Tap to put it back"); b.appendChild(_rsFace(key, 380)); _rs.el.appendChild(b); _rs.big = b; }   // (a card of the strip, large enough to read)
function resultsShow(E, won, cards, pack, took) {
    if (typeof _cbMake === "function") _cbMake(); if (!_rs.el) {
        const el = document.createElement("div"); el.id = "battleResults"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "After the battle"); document.body.appendChild(el); _rs.el = el;
        el.addEventListener("pointerdown", ev => ev.stopPropagation()); el.addEventListener("click", ev => { ev.stopPropagation(); if (_rs.big) { _rsLift(null); return; } const t = ev.target && ev.target.closest ? ev.target : null, c = t && t.closest(".rs-cd .rs-face"); if (t && t.closest(".rs-go")) resultsClose(); else if (c) _rsLift(c.parentNode.getAttribute("data-key")); });
        window.addEventListener("resize", () => { if (_rs.open) _rsFit(); }); window.addEventListener("keydown", ev => { if (!_rs.open || (typeof cardsPanelOpen !== "undefined" && cardsPanelOpen)) return; if (ev.key === "Enter" || ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); if (_rs.big) _rsLift(null); else if (!(document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("nc-b"))) resultsClose(); else document.activeElement.click(); } }, true);
    }
    const el = _rs.el, L = [...E.by.entries()].filter(([u]) => u), rib = resultsRibbons(E.by), most = {}; for (const s of RESULTS.stats) most[s[3]] = Math.max(0, ...L.map(q => q[1][s[3]])); _rsLift(null);
    const n = (typeof CIRCUIT !== "undefined" && CIRCUIT.arena && CIRCUIT.arena.stages) || 4; el.className = (E.won ? "won" : "lost") + (!E.won && took ? " took" : "") + " open"; el.innerHTML = '<div class="rs-dim"></div>'; const P = _rsDiv("rs-page"); el.appendChild(P);
    P.appendChild(_rsDiv("rs-gl rs-hd", "<h1>" + (E.won ? "YOU WON" : "YOU LOST") + "</h1><p>" + _rsEsc(E.name) + "<small>" + (E.match ? _rsEsc(E.match) + " \u00b7 " : E.stage ? "STAGE " + E.stage + " OF " + n + " \u00b7 " : "") + E.rounds + (E.rounds > 1 ? " ROUNDS" : " ROUND") + "</small></p>"));
    const W = 322, G = 46, x0 = 590 - (L.length * W + (L.length - 1) * G) / 2; L.slice(0, 3).forEach(([u, S], i) => { const m = _rsMon(u, S, rib.get(u), most, i); m.style.left = x0 + i * (W + G) + "px"; P.appendChild(m); });
    const S = _rsDiv("rs-gl rs-win"), row = _rsDiv("rs-row"), has = [];
    if (E.won) {
        if (won && won.shards > 0) has.push(_rsDiv("rs-it rs-sh", (typeof iconSVG === "function" ? iconSVG("shard", "#ffe45a", 54) : "") + "<b>+" + won.shards + "</b><i>SHARDS</i>" + (won.coupon ? "<em>" + won.coupon + " FROM THE COUPON</em>" : "")));   // (DOUBLE EIGHT's 4th card: js/teamwork.js)
        if (pack && typeof packHasArt === "function" && packHasArt(pack)) has.push(_rsDiv("rs-it rs-pk", '<img alt="" src="' + packSrc(pack) + '"><i>A PACK</i>')); if (won && won.egg) { const d = _rsDiv("rs-it rs-egg"); d.appendChild(_drPicture(won.egg)); d.appendChild(_rsDiv("", "<i>" + _rsEsc((typeof energyLabel === "function" ? energyLabel(won.egg.element) : String(won.egg.element).toUpperCase()) + " EGG") + "</i>")); has.push(d); }
        for (const c of cards) { const d = _rsDiv("rs-it rs-cd"), it = { key: c.key, n: c.n || 1, in: 0 }, b = _rsDiv("rs-bt"), ed = newCardGear(c.key) ? null : newCardEditBtn("nc-e", () => cards.map(q => q.key)); d.setAttribute("data-key", c.key); d.appendChild(_rsFace(c.key, 118)); if (it.n > 1) d.appendChild(_rsDiv("rs-n", "\u00d7" + it.n)); b.appendChild(newCardBtn(it)); if (ed) { ed.addEventListener("click", () => resultsClose(true), true); b.appendChild(ed); } d.appendChild(b); has.push(d); }
    }
    if (!E.won && took) { const d = _rsDiv("rs-it rs-cd"); d.setAttribute("data-key", took.key); d.appendChild(_rsFace(took.key, 118)); d.appendChild(_rsDiv("rs-from", "<b>" + _rsEsc(took.who) + " TOOK IT</b>" + _rsEsc(took.decks.length ? "OUT OF " + took.decks.join(", ") : "OUT OF YOUR COLLECTION"))); has.push(d); }   // (the card you bet, and where it came out of)
    if (E.won || !took) S.appendChild(_rsDiv("rs-h3", E.won ? "YOU GET" : "NOTHING LOST")); if (has.length) { for (const h of has) row.appendChild(h); S.appendChild(row); } else S.appendChild(_rsDiv("rs-line", E.won ? "" : E.match ? "THE TOURNAMENT STARTS OVER FROM MATCH 1" : "FIGHT " + _rsEsc(E.name || "IT") + " AGAIN WHEN YOU ARE READY")); if (has.length || !E.won) P.appendChild(S);
    const go = document.createElement("button"); go.type = "button"; go.className = "rs-go"; go.innerHTML = '<i style="background-image:url(' + (typeof attackEmblemSrc === "function" ? attackEmblemSrc("endturn") : "") + ')"></i>CONTINUE'; P.appendChild(go);
    _rs.open = true; _rsFit(); if (row.parentNode && row.scrollWidth > row.clientWidth + 1) row.style.zoom = (row.clientWidth / row.scrollWidth).toFixed(3); return true;
}
function resultsClose(now) {
    if (!_rs.open) return false; _rs.open = false; _rsLift(null); const el = _rs.el; el.classList.add("leave"); const off = () => { if (!_rs.open) { el.className = ""; el.innerHTML = ""; } }; if (now) off(); else setTimeout(off, 240); return true;
}
function resultsReset() { _rs.end = _rs.won = _rs.pack = _rs.took = null; _rs.after = []; _rs.key = null; if (_rs.open) resultsClose(true); }
// each frame (js/cardbattle.js cardBattleTick): the page, once the cut back is made and the last XP is paid; then, closed, what waited for it
function resultsTick() {
    const E = _rs.end; if (!E && !_rs.after.length) return; const up = typeof cardsPanelOpen !== "undefined" && cardsPanelOpen;
    if (E) { const f = _cbF() - E.at; if (f < 0 || f > RESULTS.most * 20) { resultsReset(); return; } if (cardBattleActive() || (typeof battleStageOn === "function" && battleStageOn()) || up || f < RESULTS.wait || (E.won && E.robot && !_rs.won && f < RESULTS.most) || (!E.won && E.robot && typeof _ci !== "undefined" && !!_ci.active && f < RESULTS.most)) return;   // (lost to a robot: once it has gone back in, a bet paid: js/circuit.js circuitTick)
        const W = _rs.won && (!_rs.won.robot || _rs.won.robot === E.robot) ? _rs.won : null, C = typeof newCardsTake === "function" ? newCardsTake("YOU WON") : [], pack = _rs.pack || null, took = _rs.took || null; _rs.end = _rs.won = _rs.pack = _rs.took = null; _rs.key = null;
        try { resultsShow(E, W, C, pack, took); } catch (e) { _rs.open = false; if (_rs.el) _rs.el.className = ""; for (const c of C) newCardWon(c.key, c.n, "YOU WON"); if (typeof console !== "undefined") console.error(e); } return; }   // (a page: never the game's fall, and never a card unsaid)
    if (!E && resultsComing()) return;   // (THE PACK WAITS FOR THE PAGE: a win is paid as the last form falls, while the battle is still closing and its end not yet told here; the pack, queued then, was torn open
    //   at once over the winning blow, and YOU WON came after it. Till 2027-01-02: the novice's play test, docs/HOTFIX-SCHEDULE.md)
    if (!_rs.open && !up) { const L = _rs.after; _rs.after = []; for (const f of L) try { f(); } catch (e) {} }
}
