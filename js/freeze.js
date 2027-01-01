// ── FREEZE: AN ICE CREATURE PUTS A CARD OF THE HAND ON ICE BY ITSELF (docs/CARD-REDESIGN.md §6.5a; the owner, 2027-01-01) ──
// "the ability to freeze cards and that requires ice energy [...] I think ice followers in general could just be able to freeze a card and they don't have that energy creation ability". By question box:
// "Lose the energy only" (CHILLS keeps its +25% and pays no energy: js/combos.js comboLanded); "Once a turn, free"; "Yes, build it" (the picture: a slot that grows out of the ICE energy in the bank, a card
// dragged into it frosts over, and it stands in the ice joined to the energy that holds it); the other elements: "Only ICE".
//   WHO       each ICE creature standing, once a round each, while its side plans. It costs nothing and is not its action: it moves and attacks as ever
//   HOW MANY  the rule that was there (js/cardburn.js "HOW MANY, AND THE BANK'S ICE"): one card on ice, or as many as the side has ICE creatures standing; each held by its own ICE energy in the bank
//   AFTER     ON ICE as COLD CASE's is: back from the next round on by a tap, a tactic card 1 less, once; the energy gone, it thaws
//   ROBOTS    by the same rule: what is left in its hand once its round is planned (freezeRob)
// THE AGENT'S, PROVISIONAL: a card that cannot be played now may be dragged to the ice too (it is the one worth keeping); an energy card is not frozen this way (near the bank a drop is the bank's); a tap on a
// card frozen this same round takes it straight back, as if it never went; the slot says what is missing while a card is held; the words, the sizes, the look. CARD_BATTLE.freeze false: none of it, and CHILLS pays.
CARD_BATTLE.freeze = true;
const FREEZE = { w: 61, h: 85, pad: 18, near: 170, held: 104 };   // (a frozen card's size on your tile; how far round the slot a drop counts; from how far off it frosts over; its width in hand there: points)
function freezeOn() { return CARD_BATTLE.freeze !== false && typeof comboOn === "function" && comboOn() && cardWaysOn(); }
function _fzSide(H) { return H === _cb ? _cbSquad().filter(u => u && u.isFollower && _cbAlive(u)) : (_cb.foes || []).filter(a => a && !a.dead && a.health > 0); }
function freezeUsed(u) { return !!u && u._cbFrz === _coKey(); }
function freezeWho(H) { return freezeOn() && H && H.tc ? _fzSide(H).find(u => u.element === "ice" && !freezeUsed(u)) || null : null; }   // (who would do it now)
function _fzPicking() { return !!_cb.ashPick && _cb.ashPick.round === _cb.round; }   // (a card waits for one to be picked: that first)
function freezeMay() { return !!freezeWho(_cb) && _cwPlanning() && !_fzPicking() && !(typeof cardSetupYours === "function" && cardSetupYours()); }
function freezeWhy() {   // why a card cannot be frozen now ("": it can)
    if (!freezeMay()) return "NO ICE CREATURE CAN FREEZE A CARD NOW"; const n = cardIceN(_cb); if (n >= cardIceCap(_cb)) return "THE ICE IS FULL";
    return cardIceBank(_cb) <= n ? "NEEDS " + (n ? "ANOTHER " : "") + "ICE ENERGY IN YOUR BANK" : "";
}
function freezeCard(kind, id) { return (kind === "chance" || kind === "team") && !!id && !!_cb.tc && _cb.tc.hand.indexOf(id) >= 0 && !cardHereOut(_cb, id); }   // (a tactic card of your hand)
function freezeDo(id) {
    const u = freezeWho(_cb), w = freezeWhy(); if (w || !freezeCard("chance", id)) { _cb.say = { text: w || "NOT A CARD OF YOUR HAND", until: _cbF() + 120 }; _cbRefresh(); return false; }
    const c = cardIcePut(_cb, "tactic", id); if (!c) return false; c.by = u; u._cbFrz = _coKey(); _cbShuffleCheck(); _cbUndoNote("iced", { rec: c, P: null }); const nm = _cbDullName("tactic", id);
    _cb.say = { text: nm + " \u00b7 FROZEN \u00b7 BACK FROM NEXT ROUND" + (tacticCost(id) > 0 ? ", 1 LESS" : ""), until: _cbF() + 120 }; _cbLogAdd(_cbLogName(u) + " FREEZES " + nm, "you"); _cbRefresh(); return true;
}
function freezeBack(c) { if (c && c.by && c.by._cbFrz === _coKey() && c.r === (_cb.round | 0)) c.by._cbFrz = null; }   // (js/cardburn.js cardIceUndo: taken back, its creature may freeze again)
function freezeTap(i) {   // a card in the ice tapped
    const c = cardIceList(_cb)[i | 0]; if (!c) return false;
    if (c.by && c.r === (_cb.round | 0) && _cwPlanning()) { if (!cardIceBack(_cb, c)) return false; freezeBack(c); _cb.undo = (_cb.undo || []).filter(u => u.rec !== c); _cb.say = { text: _cbDullName(c.kind, c.id) + " \u00b7 BACK IN YOUR HAND", until: _cbF() + 120 }; _cbRefresh(); return true; }
    return cardIceTake(i);
}
function freezeRob() {   // the robot's: once its round is planned, the card it keeps for later
    const R = typeof _ccRob === "function" ? _ccRob() : null; if (!R || !freezeOn()) return 0; let n = 0;
    for (let k = 0; k < 8; k++) { const u = freezeWho(R); if (!u || cardIceRoom(R) < 1) break; const id = _ccIcePick(R, _ccForms(), _ccYours(), null), c = id ? cardIcePut(R, "tactic", id) : null; if (!c) break; c.by = u; u._cbFrz = _coKey(); _cbLogAdd(_cbLogName(u) + " FREEZES A CARD OF " + R.name + "'S HAND", "foe"); n++; }
    return n;
}

// ── DRAGGED TO THE ICE ──
function freezeHold(card) { return !!card && !!card.dataset && !!freezeWho(_cb) && freezeCard(card.dataset.kind, card.dataset.id); }   // (js/cardbattle.js _cbDragStart: a card that cannot be played now is lifted too, for the ice alone)
function _fzSlot() { const s = typeof _cf !== "undefined" && _cf && _cf.el && _cf.el.querySelector ? _cf.el.querySelector(".un-frs") : null, r = s && s.getBoundingClientRect ? s.getBoundingClientRect() : null; return r && r.width > 0 ? r : null; }
function _fzFar(r, x, y) { return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); }
function freezeAt(D, ev) {   // (js/cardbattle.js _cbDragAim) is it held over the slot? D.fz: how near, 0 to 1
    D.frz = false; D.fz = 0; if (!D || !freezeMay() || !freezeCard(D.kind, D.id)) return false; const r = _fzSlot(); if (!r) return false;
    const g = { x: ev.clientX, y: ev.clientY - (D.up || 0) }, d = Math.min(_fzFar(r, ev.clientX, ev.clientY), _fzFar(r, g.x, g.y)); D.fz = Math.max(0, Math.min(1, 1 - d / FREEZE.near)); return D.frz = d <= FREEZE.pad;
}
function freezeDrag(D) {   // what is in hand frosts over as it nears the slot: the ball gives way to the card in its ice
    const g = D.g; if (!g || !g.querySelector) return; const k = D.fz || 0; let f = g.querySelector(":scope > .fz-held"); if (!f && k <= 0) return;
    if (!f) { f = document.createElement("div"); f.className = "fz-held"; f.style.width = FREEZE.held + "px"; f.style.height = FREEZE.held * 1.4 + "px"; f.innerHTML = _fzFace("tactic", D.id, FREEZE.held); g.appendChild(f); }
    f.style.opacity = Math.min(1, k * 2.2).toFixed(2); const b = g.querySelector(".co-ball"), i = f.querySelector(".fz-ice"); if (b) b.style.opacity = (1 - Math.min(1, k * 2.2)).toFixed(2); if (i) i.style.opacity = (D.frz ? 1 : k * 0.8).toFixed(2);
    const s = _cf && _cf.el ? _cf.el.querySelector(".un-frs") : null; if (s) s.classList.toggle("hot", !!D.frz);
}
function freezeTell(D) {   // the line over what is in hand
    if (!D) return null; if (D.frz) { const w = freezeWhy(); return { text: w || "LET GO TO FREEZE IT", ok: w ? "no" : "now" }; } if (D.fz > 0.3 && !D.onto && !freezeWhy()) return { text: "ONTO THE ICE TO KEEP IT", ok: "walk" }; return D.cold ? { text: "CANNOT BE PLAYED NOW \u00b7 " + (freezeWhy() || "ONTO THE ICE TO KEEP IT"), ok: "walk" } : null;
}

// ── SEEN ──
function _fzFace(kind, id, w) {
    const o = typeof _cfCardOf === "function" ? _cfCardOf(kind === "energy" ? "energy" : "chance", id) : null, m = o && typeof _cdFaceModel === "function" ? _cdFaceModel(o, "") : null;
    return '<span class="fz-c" style="transform:scale(' + (w / 225).toFixed(4) + ')">' + (m && typeof cardFaceHTML === "function" ? cardFaceHTML(m) : "") + '</span><i class="fz-ice" style="background-image:url(' + imgSrc("img/fx/iceblock.png") + ')"></i>';
}
function _fzSay(c) {   // what a card in the ice says of itself
    const now = _cwPlanning(), less = c.kind !== "energy" && tacticCost(c.id) > 0 ? cardIceCheap(_cb, c) : 0; if (cardIceWaitedOf(c) < 1) return c.by && now ? "TAP TO UNDO" : "NEXT ROUND";
    return now && _cbHandRoom(_cb) < 1 ? "HAND FULL" : less ? "COSTS " + less + " LESS" : "TAP TO TAKE";
}
function freezeSync(you, pick) {   // (js/battleui.js _uniIce) the cards in the ice and the slot, over your bank; `pick`: a card waits for one to be picked, and its strip stands there
    let R = you.querySelector(":scope > .un-frz"); const D = typeof _cbDrag !== "undefined" ? _cbDrag : null, held = !!D && freezeCard(D.kind, D.id), L = pick ? [] : cardIceList(_cb), w = pick || !freezeMay() ? "-" : freezeWhy(), slot = w === "" ? "on" : w !== "-" && held && w !== "THE ICE IS FULL" ? "no" : "";
    _fzTiles(w === ""); if (!L.length && !slot) { if (R) R.remove(); _fzTies(null); return; }
    const S = _cbStoreOf(_cb), key = [L.map(c => c.kind + c.id + _fzSay(c)).join(), slot, S.join(), innerWidth, innerHeight, document.body.classList.contains("uni-port") ? 1 : 0].join("|");
    if (!R) { R = document.createElement("div"); R.className = "un-frz"; R._k = ""; R.addEventListener("pointerdown", ev => ev.stopPropagation());
        R.addEventListener("click", ev => { const b = ev.target && ev.target.closest ? ev.target.closest(".un-frc") : null; ev.preventDefault(); ev.stopPropagation(); if (!b) return; const ok = freezeTap(+b.dataset.at); if (typeof sfx === "function") sfx(ok ? "undo" : "deny"); if (typeof _cf !== "undefined" && _cf) { _cf.key = ""; _cf.up = null; } if (typeof cardBattleScreen === "function") cardBattleScreen(); }); you.appendChild(R); }
    if (R._k === key) return; const was = R._ids || []; R._k = key; R._ids = L.map(c => c.id);
    R.innerHTML = L.map((c, i) => { const nm = _cbDullName(c.kind, c.id), say = _fzSay(c), n = cardIceWaitedOf(c); return '<button type="button" class="un-frc' + (i >= was.length ? " in" : "") + '" data-at="' + i + '" aria-label="' + _cfEsc(nm + ", frozen" + (n ? " for " + n + (n === 1 ? " round" : " rounds") : "") + ". " + say) + '">' + _fzFace(c.kind, c.id, FREEZE.w) + '<span class="fz-nm' + (nm.length > 13 ? " long" : "") + '"><b>' + _cfEsc(nm) + "</b><small>" + say + "</small></span></button>"; }).join("")
        + (slot ? '<div class="un-frs' + (slot === "no" ? " no" : "") + '" aria-label="' + (slot === "no" ? w : "Drag a card here to freeze it") + '">' + (typeof iconSVG === "function" ? iconSVG("ice", "#eefbff", 22) : "") + "<b>" + (slot === "no" ? "NEEDS ICE ENERGY" : "FREEZE HERE") + "</b></div>" : "");
    _fzTies(R);
}
// each card in the ice, and the slot, joined to the ICE energy that holds it
function _fzTies(R) {
    const B = typeof cardFanBank === "function" ? cardFanBank() : null, orbs = B && B.querySelectorAll ? [...B.querySelectorAll(".cbk-orb[data-id]")] : []; for (const o of orbs) o.classList.remove("fz-by"); if (!R) return;
    const ice = orbs.filter(o => energyIs(o.dataset.id, "ice")), P = [...R.querySelectorAll(".un-frc, .un-frs:not(.no)")], r0 = R.getBoundingClientRect(), z = R.offsetWidth ? r0.width / R.offsetWidth : 1, up = _cf.el.getBoundingClientRect().top; let h = "";   // (up: the whole shelf still sliding in as the battle starts; the bank, not its child, stands in its place already)
    P.forEach((p, i) => { const o = ice[i]; if (!o) return; o.classList.add("fz-by"); const a = p.getBoundingClientRect(), b = o.getBoundingClientRect(); if (!(a.width > 0) || !(b.width > 0)) return;
        h += '<path d="M' + [(a.left + a.width / 2 - r0.left) / z, (a.bottom - r0.top) / z - 2].map(v => v.toFixed(1)).join() + "L" + [(b.left + b.width / 2 - r0.left) / z, (b.top - r0.top + up) / z + 2].map(v => v.toFixed(1)).join() + '"/>'; });
    R.insertAdjacentHTML("beforeend", '<svg class="fz-tie" aria-hidden="true">' + h + "</svg>");
}
function _fzTiles(on) {   // FREEZE on the tile of each ICE creature of yours that may still freeze one (every element has its tag there now, js/elementseen.js, and ICE's is one of them: this one only without it)
    if (!_cf || !_cf.el) return; if (typeof elSeenOn === "function" && elSeenOn()) on = false; for (const c of _cf.el.querySelectorAll(".cf-squad .cf-chip.un:not(.un-you)")) { const u = _cfChipUnit(c), may = on && !!u && u.element === "ice" && _cbAlive(u) && !freezeUsed(u); let b = c.querySelector(":scope > .un-frb");
        if (!may) { if (b) b.remove(); continue; } if (b) continue; b = document.createElement("i"); b.className = "un-frb"; b.innerHTML = (typeof iconSVG === "function" ? iconSVG("ice", "#04324a", 11) : "") + "<b>FREEZE</b>"; c.appendChild(b); }
}
