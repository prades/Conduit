// ── HOW TO PLAY (docs/UI-STYLE.md; the owner, 2027-01-01, by question box, of a page with every battle clip on it: "Menu and battle (Recommended)", "A button on the main menu, and the same page from the ? button during a battle, right when someone is confused.") ──
// One page, three tabs, a topic's clip played large with its words. It opens from the title screen (js/title.js), SETTINGS (js/settings.js) and the ? button's labels in a battle (js/battleguide.js).
// The clips are the tips' own (video/tips/*.mp4: this game's pictures, no sound), each fetched only when its topic is picked; the words are the tips' own where a tip has them (BATTLE_GUIDE.says, .earn, CARD_WORDS), so the two cannot disagree.
// It waits for nobody and changes nothing: off a battle words, packs and news wait behind it (js/dialogue.js dialoguePaused); in one it is open only while you plan, when the battle waits for you.
// THE AGENT'S, PROVISIONAL: the tabs, their names and order, the five topics of the basics and every word that is not a tip's.
const HOW_TO = { clip: id => "video/tips/" + id + ".mp4?v=" + (typeof BUILD_VERSION !== "undefined" ? BUILD_VERSION : ""),
    basics: {   // the first things of a turn, which no tip says: id → [its name, its words, its icon]
        b_energy: ["ADD ENERGY", "Attacks cost energy. Drag an energy card onto a follower, and it can use its stronger attacks.", "power"], b_attack: ["ATTACK", "Tap one of your followers and its cards come up. Drag an attack onto an enemy. If the enemy is too far away, your follower walks there first.", "swords"],
        b_move: ["MOVE", "Pick up your follower and drag it to another tile. Where it stands decides who it can reach, and who can reach it.", "wing"], b_block: ["BLOCK", () => "Tap a follower and use its BLOCK card. It " + CARD_WORDS.BLOCK, "shield"],
        b_end: ["END TURN", "Nothing happens until you tap END TURN. Then both sides play out what they planned, the fastest creature first.", "end"] },
    icon: { setup: "map", sw: "hand", bank: "bank", instinct: "brain", ult: "star", team2: "swords", freeze: "ice" }, fx: ["burning", "poisoned", "soaked", "slowed", "stunned", "shredded", "glitched", "blinded", "bleeding"] };
let _ht = { el: null, open: false, tab: 0, pick: {}, from: null, back: null };
function howToOn() { return _ht.open; }
function howToTabs() {   // [{ id, t, rows: [{ id, t, tag, w, more, ic, col }] }], in the order they stand in
    const S = BATTLE_GUIDE.says, B = HOW_TO.basics, row = (id, t, w, more) => ({ id, t, w, more: more || "", ic: HOW_TO.icon[id] || id, col: id === "freeze" && typeof energyColor === "function" ? energyColor("ice") : "#ffd45a" }), nm = el => typeof energyLabel === "function" ? energyLabel(el) : el.toUpperCase(), tint = el => typeof energyColor === "function" ? energyColor(el) : "#9fc4ff";
    const earn = Object.keys(BATTLE_GUIDE.earn).map(el => ({ id: "el_" + el, el, t: nm(el), tag: EL_SEEN.word[el], w: _htCap(BATTLE_GUIDE.earn[el]) + ", and your " + nm(el).toLowerCase() + " creature gets +1 " + nm(el).toLowerCase() + " energy.", more: COMBO_PAIRS[el] ? "Its tile wears the tag COMBO. The tag lights up when there is a combo to make." : "Once a round for each creature. Its tile wears the tag " + EL_SEEN.word[el] + ", and the tag says EARNED when it is done.", ic: el, col: tint(el) }));
    return [{ id: "battle", t: "THE BATTLE", rows: Object.keys(B).map(id => ({ id, t: B[id][0], w: typeof B[id][1] === "function" ? B[id][1]() : B[id][1], more: "", ic: B[id][2], col: "#ffd45a" })).concat([row("setup", ...S.setup), row("sw", ...S.sw), row("bank", ...S.bank), row("instinct", "INSTINCT", "Play a card on a follower, then have it do what the card is for: an ATTACK card and a hit that lands, a BLOCK card and a blocked hit. That fills the meter.", S.instinct[1]), row("ult", "ULTIMATE", S.ult("A follower"))].concat(typeof TEAMWORK !== "undefined" && TEAMWORK.on ? [row("team2", ...S.team2)] : [])) },
        { id: "earn", t: "EARN ENERGY", rows: earn.concat(typeof comboRule === "function" && comboRule() && CARD_BATTLE.freeze !== false ? [Object.assign(row("freeze", nm("ice"), S.freeze[1], S.freeze[2]), { el: "ice", tag: EL_SEEN.word.ice })] : []) },
        { id: "fx", t: "EFFECTS", rows: HOW_TO.fx.map(s => { const P = Object.keys(COMBO_PAIRS).filter(el => COMBO_PAIRS[el][0] === s).map(el => nm(el).toLowerCase()); return { id: s, fx: s, t: s.toUpperCase(), w: _htCap(CARD_WORDS[s.toUpperCase()]), more: P.length ? "For a combo, hit it with a teammate\u2019s " + P.join(" or ") + " attack." : "", ic: s, col: "#9fd0ff" }; }) }];
}
function _htCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function _htIcon(r, n) {   // its little picture: an element's gem, an effect's symbol, or one of the page's own
    if (r.el && typeof iconSVG === "function") return iconSVG((typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[r.el]) || r.el, r.col, n); if (r.fx && typeof fxGem === "function") { const s = fxGem("st_" + r.fx, null, n); if (s) return s; }
    return typeof iconSVG === "function" && typeof ICON_IDS !== "undefined" && ICON_IDS.indexOf(r.ic) >= 0 ? iconSVG(r.ic, r.col, n) : "";
}
function _htFit() { const s = _ht.el && _ht.el.querySelector(".ht-page"); if (s) s.style.transform = "translate(-50%,-50%) scale(" + Math.min(innerWidth / 1180, innerHeight / 800).toFixed(4) + ")"; }
function howToShow(from, topic) {   // from: "battle", or none (the title, SETTINGS): what its button goes back to; topic: open on that one
    if (_ht.open || typeof document === "undefined" || !document.body || typeof BATTLE_GUIDE === "undefined" || typeof EL_SEEN === "undefined") return false; const T = howToTabs();
    if (!_ht.el) {
        const el = _ht.el = document.createElement("div"); el.id = "howToPlay"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "How to play"); document.body.appendChild(el); for (const k of ["pointerdown", "pointerup", "pointermove", "touchstart", "wheel"]) el.addEventListener(k, ev => ev.stopPropagation(), { passive: true });
        el.addEventListener("click", ev => { ev.stopPropagation(); const t = ev.target && ev.target.closest ? ev.target : null, tab = t && t.closest(".ht-tab"), row = t && t.closest(".ht-row"); if (!t) return; if (t.closest(".ht-go")) { howToHide(); return; } if (tab) { _ht.tab = +tab.dataset.i; _htDraw(); _htSay("tab"); } else if (row) { _ht.pick[_ht.tab] = +row.dataset.i; _htPlay(); _htSay("select"); } });
        window.addEventListener("resize", () => { if (_ht.open) _htFit(); }); window.addEventListener("keydown", ev => { if (_ht.open && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); howToHide(); } }, true); }
    _ht.from = from || null; _ht.back = document.activeElement; if (topic) T.forEach((b, i) => b.rows.forEach((r, j) => { if (r.id === topic) { _ht.tab = i; _ht.pick[i] = j; } }));
    _ht.el.innerHTML = '<div class="ht-dim"></div><div class="ht-page"><div class="ht-gl ht-hd"><h1>HOW TO PLAY</h1></div><button type="button" class="ht-go">' + (from === "battle" ? "BACK TO THE BATTLE" : "BACK") + '</button><div class="ht-tabs" role="tablist"></div><div class="ht-list"></div><div class="ht-gl ht-show"><div class="ht-vid"><video muted loop playsinline preload="auto"></video><i class="ht-load">LOADING\u2026</i></div><h2></h2><p></p><small></small></div></div>';
    const v = _ht.el.querySelector("video"), ld = _ht.el.querySelector(".ht-load"); v.muted = true; v.setAttribute("muted", ""); v.addEventListener("playing", () => { ld.hidden = true; v.style.opacity = 1; }); v.addEventListener("error", () => { if (!v.getAttribute("src")) return; ld.hidden = false; ld.textContent = "THE CLIP WOULD NOT LOAD"; });
    _ht.open = true; _ht.el.className = "open"; _htDraw(); _htFit(); { const go = _ht.el.querySelector(".ht-go"); if (go.focus) go.focus({ preventScroll: true }); } return true;
}
function _htSay(id) { if (typeof sfx === "function") sfx(id); }
function _htDraw() {   // the tabs, and the one's topics
    const T = howToTabs(), t = T[_ht.tab] || T[0], q = s => _ht.el.querySelector(s);
    q(".ht-tabs").innerHTML = T.map((b, i) => '<button type="button" role="tab" class="ht-tab" data-i="' + i + '" aria-selected="' + (i === _ht.tab) + '"><span>' + b.t + "</span></button>").join("");
    q(".ht-list").innerHTML = t.rows.map((r, i) => '<button type="button" class="ht-row" data-i="' + i + '" style="--c:' + r.col + '"><i>' + _htIcon(r, 30) + "</i><b>" + r.t + "</b>" + (r.tag ? "<em>" + r.tag + "</em>" : "") + "</button>").join(""); _htPlay();
}
function _htPlay() {   // the picked topic: its clip from the start, its words under it
    const T = howToTabs(), t = T[_ht.tab] || T[0], i = Math.min(_ht.pick[_ht.tab] || 0, t.rows.length - 1), r = t.rows[i], q = s => _ht.el.querySelector(s), v = q("video"), ld = q(".ht-load"); _ht.el.querySelectorAll(".ht-row").forEach((e, j) => { e.classList.toggle("on", j === i); e.setAttribute("aria-pressed", String(j === i)); });
    q(".ht-show").style.setProperty("--c", r.col); q("h2").textContent = r.tag ? r.t + ": " + r.tag : r.t; q(".ht-show p").textContent = r.w; q(".ht-show small").textContent = r.more; ld.hidden = false; ld.textContent = "LOADING\u2026"; v.style.opacity = 0; v.src = HOW_TO.clip(r.id); try { const p = v.play(); if (p && typeof p.catch === "function") p.catch(() => {}); } catch (e) {}
}
function howToHide() {
    if (!_ht.open) return false; _ht.open = false; const v = _ht.el.querySelector("video"); if (v) try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} _ht.el.className = ""; _ht.el.innerHTML = ""; _htSay("close"); const b = _ht.back; _ht.back = null; if (b && b.isConnected && b.focus) try { b.focus({ preventScroll: true }); } catch (e) {} return true;
}
