// ── THE BATTLE EXPLAINS ITSELF (docs/UI-STYLE.md, the battle guide; the owner, 2027-01-01, by ticked drawings and question boxes) ──
// THE ? BUTTON     "Tap ? and the screen explains itself": by BATTLE LOG. The screen dims and a short label points at each part of it, "all at once"; one tap anywhere puts them away.
// FIRST-TIME TIPS  "A small tip, the first time something new happens": a small card with a line to it, GOT IT and SHOW ME ("Play a short clip": "a small card with a few seconds of the game showing it happen, then
//                  back to your battle"). Each shows once, kept in this browser (BATTLE_GUIDE.key). It stands in nobody's way: the battle plays on under it, and it goes when its moment is over.
// THE AGENT'S, PROVISIONAL: which things have a tip and their words; one tip a round at most; none while the Circuit's tutorial is teaching; a tip with no clip has GOT IT alone; the labels while a creature is picked.
// The clips are this game's own pictures (video/tips/*.mp4, no sound), fetched only when SHOW ME is tapped. Only on the uniform battle screen.
const BATTLE_GUIDE = { key: "conduit_fp_battletips", every: 200, settle: 900, edge: 12, gap: 10, tipW: 300, clips: { soaked: 1, bank: 1, freeze: 1, ult: 1, setup: 1, instinct: 1, sw: 1, team2: 1, burning: 1, poisoned: 1, slowed: 1, stunned: 1, glitched: 1, shredded: 1, blinded: 1, bleeding: 1, el_fire: 1, el_toxic: 1, el_water: 1, el_electric: 1, el_core: 1, el_flux: 1, el_blossom: 1, el_ground: 1, el_rock: 1, el_metal: 1 },
    earn: { fire: "burn a card", toxic: "put a card into the enemy\u2019s discard pile", water: "bring a card back from your discard pile", electric: "hit an enemy a teammate has SOAKED", core: "block a hit", flux: "push, pull or swap any creature", blossom: "heal a hurt teammate", ground: "take a hit and stay on its hex", rock: "put 2 cards into your own discard pile", metal: "hit an enemy a teammate has SLOWED" } };   // (every: ms between looks; settle: ms a thing has stood before its tip)
// the tips' own words, kept here because the page HOW TO PLAY says them too (js/howtoplay.js): id → [name, words, a little more]
BATTLE_GUIDE.says = { setup: ["SETUP", "Play cards that change the field, or tap END SETUP. Your turn comes after."], sw: ["YOUR CARDS, TWO WAYS", "The small stack is your deck: tap it to open it. This button lays them all out in two rows."], bank: ["YOUR BANK", "Energy you did not use waits here. Drag it onto a follower."],
    freeze: ["FREEZE A CARD", "Your ice creature can freeze one card a turn. Drag it here: it waits, and costs 1 less when you take it back.", "An ice energy in your bank holds it. Spend that energy and the card thaws."], team2: ["TEAMWORK", "Cards from one company help each other: your 2nd gives a small bonus, your 4th a big one.", "The card that earns it lights up with the bonus\u2019s name. Once a battle for each company. From the 2nd on, its cards also do 10% more."], instinct: ["INSTINCT", "Each level is one more card in your hand, every round."], ult: n => n + " has enough energy for its biggest move. Tap it, then use its ULTIMATE card." };
let _bg = { open: null, tip: null, clip: null, seen: null, at: 0, round: null, want: null, wantAt: 0 };
function battleGuideSeen() { if (!_bg.seen) { let L = []; try { L = JSON.parse(localStorage.getItem(BATTLE_GUIDE.key) || "[]"); } catch (e) {} _bg.seen = new Set(Array.isArray(L) ? L.filter(x => typeof x === "string") : []); } return _bg.seen; }
function _bgMark(id) { const S = battleGuideSeen(); if (S.has(id)) return; S.add(id); try { localStorage.setItem(BATTLE_GUIDE.key, JSON.stringify([...S])); } catch (e) {} }
function battleGuideOn() { return typeof uniformOn === "function" && uniformOn() && typeof cardBattleActive === "function" && cardBattleActive() && !(typeof showcaseOn === "function" && showcaseOn()); }
function battleGuideOpen() { return !!(_bg.open || _bg.clip || (typeof howToOn === "function" && howToOn())); }   // (the camera waits: js/battleui.js uniBusy)
function _bgYours() { return typeof _cb !== "undefined" && _cb.phase === "on" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing && !_cb.intro && !(typeof dialogueOn === "function" && dialogueOn()); }
// where a thing is on the screen: an element's box, or a creature's own place on the field
function _bgBox(at) {
    if (typeof at === "function") at = at(); if (!at) return null; if (typeof at === "string") at = document.querySelector(at); if (!at) return null;
    if (typeof at.getBoundingClientRect === "function") { const r = at.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; }
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null, c = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null; if (!V || !c || !(c.width > 0)) return null;
    const p = V.screenNow(at.x, at.y, cardBattleLift(at.x, at.y) + (typeof V.top === "function" ? V.top(at) * 0.55 : 12)), k = c.width / canvas.width; if (!p || !Number.isFinite(p[0] + p[1])) return null;
    const x = c.left + p[0] * k, y = c.top + p[1] * k; return x > 0 && x < innerWidth && y > 0 && y < innerHeight ? { l: x - 4, t: y - 4, r: x + 4, b: y + 4 } : null;
}
// ── the labels ──
function battleGuideLabels() {   // what stands on the screen now, each with its words: [{ k, t, w, at: box, dir: the way its label goes first }]
    const fan = typeof _cf !== "undefined" && _cf ? _cf.el : null, out = [], put = (k, t, w, at, dir) => { const box = _bgBox(at); if (box) out.push({ k, t, w, at: box, dir }); }; if (!fan) return out; const q = s => fan.querySelector(s);
    const setup = typeof cardSetupYours === "function" && cardSetupYours(), own = [...fan.querySelectorAll(".cf-card.cf-own:not(.cf-stk):not(.cf-tf)")], deck = [...fan.querySelectorAll(".cf-card:not(.cf-own):not(.cf-stk)")], stk = [...fan.querySelectorAll(".cf-card.cf-stk")], mid = L => L[Math.floor((L.length - 1) / 2)];
    put("order", "WHO GOES FIRST", "The fastest is on the left", ".un-order.on", "down"); { const F = fan.querySelectorAll(".un-col .un-foe"); put("foe", "THE ENEMY", "Tap one to see who can hit it", F[F.length - 1], "down"); }
    put("bank", "BANK", "Saved energy. Drag it onto a follower", typeof cardFanBank === "function" ? cardFanBank() : null, "right"); put("frz", "FREEZE", "Drag a card here to keep it for later", q(".un-frs:not(.no)"), "right"); put("frc", "FROZEN CARD", "Tap it to take it back", q(".un-frc"), "right"); put("inst", "INSTINCT", "Fill it for a bigger hand", q(".cf-chip.un-you .un-inst"), "right");
    if (own.length) { put("own", "ITS CARDS", "Drag one onto an enemy to attack", mid(own), "up"); put("sw", "SWITCH", "Two ways to lay out your cards", q(".un-vw.sw i"), "up"); if (stk.length) put("stk", "YOUR DECK", "Tap to open these cards", q(".un-vw.stk"), "left"); }
    else if (deck.length) { if (!q(".un-pop")) put("mine", "YOUR FOLLOWERS", "Tap one to see its attacks", q(".cf-squad .cf-chip.un:not(.un-you)"), "right"); if (!q(".un-pop")) { const T = fan.querySelectorAll(".cf-squad .un-elt"); put("earn", "EARN ENERGY", "Do what its tag says for 1 energy", T[T.length - 1], "right"); } put("hand", "YOUR HAND", "Drag a card onto a follower", mid(deck), "up"); if (stk.length) put("stk", "ITS CARDS", "Tap to open its attacks", q(".un-vw.stk"), "left"); }
    put("end", setup ? "DONE" : "END TURN", setup ? "On to planning your attacks" : "Then everyone\u2019s moves play out", "#cbEnd", "up"); return out;
}
function _bgOver(a, b, g) { return a.l < b.r + g && a.r > b.l - g && a.t < b.b + g && a.b > b.t - g; }
function _bgPlace(at, w, h, dir, taken, keep) {   // a label's place by what it points at: first its own way, then the others, further off till it lies over nothing
    const E = BATTLE_GUIDE.edge, G = BATTLE_GUIDE.gap, cx = (at.l + at.r) / 2, cy = (at.t + at.b) / 2, W = innerWidth, H = innerHeight, ways = { up: d => [[cx - w / 2, at.t - h - d], [cx - w, at.t - h - d], [cx, at.t - h - d]], down: d => [[cx - w / 2, at.b + d], [cx - w, at.b + d], [cx, at.b + d]], left: d => [[at.l - w - d, cy - h / 2], [at.l - w - d, cy]], right: d => [[at.r + d, cy - h / 2], [at.r + d, cy - h], [at.r + d, cy]] };
    let best = null; const order = [dir, "up", "down", "left", "right"].filter((x, i, L) => L.indexOf(x) === i);
    for (const d of [26, 44, 66, 96, 130, 170]) for (const way of order) for (const [x0, y0] of ways[way](d)) { const x = Math.max(E, Math.min(W - w - E, x0)), y = Math.max(E, Math.min(H - h - E, y0)), b = { l: x, t: y, r: x + w, b: y + h }; if (_bgOver(b, at, 6)) continue;
        const hit = taken.filter(t => _bgOver(b, t, G)).length * 100 + keep.filter(t => _bgOver(b, t, 2)).length * 10 + Math.abs(x - x0) / 40 + Math.abs(y - y0) / 40 + (way === dir ? 0 : 3) + d / 60; if (!best || hit < best.hit) best = { l: x, t: y, hit }; }
    return best || { l: E, t: E };
}
function _bgLine(at, b) { const x1 = (at.l + at.r) / 2, y1 = (at.t + at.b) / 2, x = Math.max(b.l + 10, Math.min(b.r - 10, x1)), y = Math.max(b.t + 6, Math.min(b.b - 6, y1)); return { x1, y1, x2: x, y2: y }; }
const _bgSVG = L => '<svg class="bg-svg" aria-hidden="true">' + L.map(s => '<path d="M' + [s.x2, s.y2].map(Math.round).join() + "L" + [s.x1, s.y1].map(Math.round).join() + '"/><circle cx="' + Math.round(s.x1) + '" cy="' + Math.round(s.y1) + '" r="6"/>').join("") + "</svg>";
function battleGuideShow() {
    battleGuideHide(); _bgTipOff(); const E = typeof _cbEls !== "undefined" ? _cbEls : null, L = battleGuideOn() ? battleGuideLabels() : []; if (!E || !E.scr || !L.length) return false;
    const o = document.createElement("div"); o.className = "bg-over"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "What is on the screen. Tap anywhere to close"); E.scr.appendChild(o); const taken = [], lines = [], keep = L.map(x => x.at);
    if (typeof howToShow === "function") { const b = document.createElement("button"); b.type = "button"; b.className = "bg-how"; b.innerHTML = "<b>HOW TO PLAY</b><span>Watch it all in short clips</span>"; b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); battleGuideHide(); howToShow("battle"); }); o.appendChild(b); taken.push(_bgBox(b) || { l: 0, t: 0, r: 0, b: 0 }); }   // (THE PAGE OF CLIPS, js/howtoplay.js: the owner, 2027-01-01, "Menu and battle")
    for (const x of L) { const d = document.createElement("div"); d.className = "bg-lab"; d.dataset.k = x.k; d.innerHTML = "<b></b><span></span>"; d.firstChild.textContent = x.t; d.lastChild.textContent = x.w; o.appendChild(d); const w = d.offsetWidth, h = d.offsetHeight, p = _bgPlace(x.at, w, h, x.dir, taken, keep), b = { l: p.l, t: p.t, r: p.l + w, b: p.t + h }; d.style.left = Math.round(p.l) + "px"; d.style.top = Math.round(p.t) + "px"; taken.push(b); lines.push(_bgLine(x.at, b)); }
    o.insertAdjacentHTML("afterbegin", _bgSVG(lines)); const shut = ev => { ev.preventDefault(); ev.stopPropagation(); battleGuideHide(); }; o.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); }); o.addEventListener("click", shut); _bg.open = o; return true;
}
function battleGuideHide() { if (!_bg.open) return false; _bg.open.remove(); _bg.open = null; return true; }
// ── the tips ──
// what is new on the screen now, the first of it: { id, t, w, at: an element or a creature, clip }
function _bgName(u) { return typeof _ulTitle === "function" && typeof _cbLogName === "function" ? _ulTitle(_cbLogName(u)) : "Your follower"; }
// HOW EACH OF YOURS EARNS ENERGY (the owner, 2027-01-01, of two drafts of how the first battles teach the tags: "B: a small tip (Recommended)", "A white tip by the tag, with GOT IT and a SHOW ME button that plays a short clip."):
// the first battle with a follower of an element in it says what its tile's tag asks (js/elementseen.js), once an element; ICE's tag is the freezing's own tip. Before the statuses: it stands from the first round
function _bgTag(fan, sq, seen) {
    if (typeof elSeenOn !== "function" || !elSeenOn()) return null;
    for (const f of sq) { const W = BATTLE_GUIDE.earn[f.element], id = "el_" + f.element; if (!W || seen.has(id)) continue; const at = () => { const c = [...fan.querySelectorAll(".cf-squad .cf-chip.un:not(.un-you)")].find(c => _cfChipUnit(c) === f); return c ? c.querySelector(".un-elt") : null; }; if (!_bgBox(at)) continue;
        return { id, t: EL_SEEN.word[f.element], w: "How " + _bgName(f) + " earns energy: " + W + ", and it gets +1 " + (typeof energyLabel === "function" ? energyLabel(f.element).toLowerCase() : f.element) + " energy.", more: "Once a round." + (_ES_TABBED.indexOf(f.element) >= 0 ? " A card that can do it wears the same tag." : ""), at, edge: true }; }
    return null;
}
function _bgNews() {
    const seen = battleGuideSeen(), S = BATTLE_GUIDE.says, fan = typeof _cf !== "undefined" && _cf ? _cf.el : null; if (!fan) return null; const sq = _cbSquad().filter(f => f && f.isFollower && _cbAlive(f)), foes = _cb.foes.filter(_cbFoeOk);
    const setup = typeof cardSetupYours === "function" && cardSetupYours(); if (setup) return seen.has("setup") ? null : { id: "setup", t: S.setup[0], w: S.setup[1], at: "#cbEnd" };
    if (!seen.has("sw")) { const s = fan.querySelector(".un-vw.sw i"); if (s && fan.querySelector(".cf-card.cf-stk")) return { id: "sw", t: S.sw[0], w: S.sw[1], at: s }; }
    { const N = _bgTag(fan, sq, seen); if (N) return N; }
    if (typeof uniTxOf === "function") for (const [L, mine] of [[foes, false], [sq, true]]) for (const u of L) for (const s of uniTxOf(u)) { if (seen.has(s)) continue; const W = typeof CARD_WORDS !== "undefined" ? CARD_WORDS[s.toUpperCase()] : null; if (!W) continue;
        const P = !mine && typeof COMBO_PAIRS !== "undefined" && (typeof comboOn !== "function" || comboOn()) ? Object.keys(COMBO_PAIRS).filter(el => COMBO_PAIRS[el][0] === s && sq.some(f => f.element === el)) : []; return { id: s, t: s.toUpperCase(), w: P.length ? "Hit it with a teammate\u2019s " + P.join(" or ") + " for a combo." : W.charAt(0).toUpperCase() + W.slice(1), more: !P.length ? "" : "A combo does 25% more damage" + (P.every(el => el === "ice") && typeof freezeOn === "function" && freezeOn() ? "." : P.indexOf("ice") >= 0 && typeof freezeOn === "function" && freezeOn() ? ", and gives an electric attacker 1 energy." : " and gives the attacker 1 energy."), at: u }; }
    if (!seen.has("freeze")) { const s = fan.querySelector(".un-frs:not(.no)"); if (s) return { id: "freeze", t: S.freeze[0], w: S.freeze[1], more: S.freeze[2], at: s }; }
    if (!seen.has("team2")) { const s = fan.querySelector(".cf-card.cf-hand > .cf-twt"); if (s) return { id: "team2", t: S.team2[0], w: S.team2[1], more: S.team2[2], at: s }; }   // (js/teamworkseen.js)
    if (!seen.has("bank") && typeof cardBattleStore === "function" && cardBattleStore().energy.length) return { id: "bank", t: S.bank[0], w: S.bank[1], at: cardFanBank() };
    if (!seen.has("instinct") && _cb.inst && _cb.inst.level > 1) { const M = fan.querySelector(".cf-chip.un-you .un-inst"); if (M) return { id: "instinct", t: S.instinct[0] + " LEVEL " + _cb.inst.level, w: S.instinct[1], at: M }; }
    if (!seen.has("ult")) for (const f of sq) if (cardBattleCards(f).some(c => c.kind === "ult" && !c.hand && c.ready)) { const i = [...fan.querySelectorAll(".cf-squad .cf-chip[data-i]")].find(c => _cfChipUnit(c) === f); return { id: "ult", t: "ULTIMATE", w: S.ult(_bgName(f)), at: i && _bgBox(i) ? i : f }; }
    return null;
}
function _bgQuiet() {   // may a tip come up now? your go, nothing held, nothing open over the field, and nobody teaching
    return _bgYours() && !battleGuideOpen() && !(typeof _cbDrag !== "undefined" && _cbDrag) && !(typeof _cf !== "undefined" && _cf && _cf.up) && !(typeof uniBusy === "function" && uniBusy()) && !(typeof circuitTutorialOn === "function" && circuitTutorialOn()) && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson());
}
function _bgTipOff() { if (!_bg.tip) return; _bg.tip.el.remove(); _bg.tip.line.remove(); _bg.tip = null; }
function battleTipShow(N) {   // a tip's card: its words, SHOW ME (when there is a clip) and GOT IT
    _bgTipOff(); const E = typeof _cbEls !== "undefined" ? _cbEls : null, at = _bgBox(N.at); if (!E || !E.scr || !at) return false; const d = document.createElement("div"), l = document.createElement("div"), clip = !!BATTLE_GUIDE.clips[N.id]; d.className = "bg-tip"; l.className = "bg-tipl"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "New: " + N.t);
    d.innerHTML = "<b></b><span></span><div>" + (clip ? '<button type="button" class="bg-show">SHOW ME</button>' : "") + '<button type="button" class="bg-got">GOT IT</button></div>'; d.children[0].textContent = "NEW: " + N.t; d.children[1].textContent = N.w; d.addEventListener("pointerdown", ev => ev.stopPropagation());
    E.scr.appendChild(l); E.scr.appendChild(d); _bg.tip = { id: N.id, el: d, line: l, at: N.at, edge: !!N.edge, round: _cb.round, fight: _cb.fights | 0 }; _bgTipAt(true); _bgMark(N.id);
    d.querySelector(".bg-got").addEventListener("click", ev => { ev.stopPropagation(); if (typeof sfx === "function") sfx("select"); _bgTipOff(); }); if (clip) d.querySelector(".bg-show").addEventListener("click", ev => { ev.stopPropagation(); if (typeof sfx === "function") sfx("select"); _bgTipOff(); battleClipShow(N); }); return true;
}
function _bgTipAt(first) {   // its place, chosen once; its line follows what it points at
    const T = _bg.tip, at = T && _bgBox(T.at); if (!T) return; if (!at) { T.line.innerHTML = ""; return; }
    if (first) { const w = T.el.offsetWidth, h = T.el.offsetHeight, keep = [".cf-squad", ".un-col", "#cbBank", ".un-pop", ".cb-turn", ".un-order.on", ".cb-acts", ".cf-card:not(.cf-mt)"].map(s => _bgBox(s)).filter(Boolean), hand = typeof _cf !== "undefined" && _cf && _cf.el ? [..._cf.el.querySelectorAll(".cf-card")].map(_bgBox).filter(Boolean) : [];
        for (const u of _cbSquad().concat(_cb.foes)) { const b = _bgBox(u); if (b && u !== T.at) keep.push({ l: b.l - 26, t: b.t - 30, r: b.r + 26, b: b.b + 26 }); } const p = _bgPlace(at, w, h, at.t > innerHeight * 0.55 ? "up" : "left", [], keep.concat(hand)); T.b = { l: p.l, t: p.t, r: p.l + w, b: p.t + h }; T.el.style.left = Math.round(p.l) + "px"; T.el.style.top = Math.round(p.t) + "px"; }
    const s = _bgLine(at, T.b); if (T.edge) { const r = at.r <= T.b.l, l = at.l >= T.b.r; if (r || l) s.x1 = r ? at.r + 2 : at.l - 2; else s.y1 = at.b <= T.b.t ? at.b + 2 : at.t - 2; }   /* (the line ends at the tag's side: its word stays in sight) */
    const k = [s.x1, s.y1].map(Math.round).join(); if (T.k !== k) { T.k = k; T.line.innerHTML = _bgSVG([s]); }
}
// ── SHOW ME: a few seconds of the game, over and over, till it is closed ──
function battleClipShow(N) {
    battleClipHide(); const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.scr) return false; const o = document.createElement("div"); o.className = "bg-over clip"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", N.t);
    o.innerHTML = '<div class="bg-clip"><video muted loop playsinline autoplay preload="auto"></video><i class="bg-load">LOADING\u2026</i><b></b><span></span><button type="button" class="bg-got">BACK TO THE BATTLE</button></div>'; const v = o.querySelector("video"); v.muted = true; v.setAttribute("muted", ""); o.querySelector("b").textContent = N.t; o.querySelector("span").textContent = N.more ? N.w + " " + N.more : N.w;
    const ld = o.querySelector(".bg-load"); v.addEventListener("playing", () => { ld.hidden = true; }); v.addEventListener("error", () => { ld.hidden = false; ld.textContent = "THE CLIP WOULD NOT LOAD"; });
    v.src = "video/tips/" + N.id + ".mp4?v=" + (typeof BUILD_VERSION !== "undefined" ? BUILD_VERSION : ""); o.addEventListener("pointerdown", ev => ev.stopPropagation()); o.addEventListener("click", ev => { ev.stopPropagation(); if (ev.target === o || (ev.target.closest && ev.target.closest(".bg-got"))) battleClipHide(); });
    E.scr.appendChild(o); _bg.clip = { el: o, v, id: N.id }; try { const p = v.play(); if (p && typeof p.catch === "function") p.catch(() => {}); } catch (e) {} return true;
}
function battleClipHide() { if (!_bg.clip) return false; const C = _bg.clip; _bg.clip = null; try { C.v.pause(); C.v.removeAttribute("src"); C.v.load(); } catch (e) {} C.el.remove(); return true; }
// each look (js/battleui.js uniSync): the ? button, and what is new
function battleGuideSync() {
    const E = typeof _cbEls !== "undefined" ? _cbEls : null; if (!E || !E.scr) return; const on = battleGuideOn(); if (!on) { battleGuideHide(); battleClipHide(); _bgTipOff(); if (E.help) E.help.hidden = true; return; }
    if (!E.help) { const b = E.help = document.createElement("button"); b.type = "button"; b.id = "cbHelp"; b.textContent = "?"; b.title = "What is on this screen"; b.setAttribute("aria-label", "Explain this screen"); b.addEventListener("pointerdown", ev => ev.stopPropagation()); b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (typeof sfx === "function") sfx("tab"); if (!battleGuideHide()) battleGuideShow(); }); E.scr.appendChild(b); }
    const yours = _bgYours(); if (E.help.hidden === yours) E.help.hidden = !yours; if (!yours) battleGuideHide(); const now = typeof performance !== "undefined" ? performance.now() : Date.now(), T = _bg.tip;
    if (T) { if (!yours || T.round !== _cb.round || T.fight !== (_cb.fights | 0) || (T.at && T.at.isConnected === false) || (typeof _cbDrag !== "undefined" && _cbDrag) || (typeof uniBusy === "function" && uniBusy())) _bgTipOff(); else _bgTipAt(false); return; }
    if (now - _bg.at < BATTLE_GUIDE.every) return; _bg.at = now; const key = (_cb.fights | 0) + ":" + _cb.round; if (_bg.round === key) return; if (!_bgQuiet()) { _bg.want = null; return; } const N = _bgNews(); if (!N) { _bg.want = null; return; }
    if (_bg.want !== N.id) { _bg.want = N.id; _bg.wantAt = now; return; } if (now - _bg.wantAt < BATTLE_GUIDE.settle) return; if (battleTipShow(N)) _bg.round = key; _bg.want = null;
}
