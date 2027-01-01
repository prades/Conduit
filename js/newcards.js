// ── A NEW CARD, USED RIGHT AWAY: EQUIP NOW, INSERT NOW, EDIT DECK (docs/UI-STYLE.md "A new card"; the owner, 2027-01-01: "I need every single time you get a new card or a piece of equipment [...] in the shop
// when you open a pack when you win a battle [...] to be like equipped now or edit deck and or insert now if the deck is empty") ──
//   GEAR            EQUIP NOW: who wears it (js/cardsui.js equipNowOpen). Worn, it says ON and who; a tap opens it again.
//   A DECK'S CARD   (a tactic card or an energy card) INSERT NOW while the deck in use has room ("if the deck is empty", read as: has an empty place): every copy you just got that fits goes in with one tap; then
//                   IN YOUR DECK, and a tap takes it out again. With the deck full there is none, and EDIT DECK is the gold one.
//   EDIT DECK       the deck in use, open in the builder, how many cards it holds on the button; the new cards say NEW there. From the card shop the builder's way out is BACK TO THE SHOP, where you were.
// WHERE           under each card at the end of a pack or a box, and under a card lifted up to read (js/packopen.js); in the shop's pane after BUY (js/cardsui.js _cdGsDetail); after a can of NO REFUNDS's
//                 (js/norefunds.js); a sponsor's gear (js/gear.js); and for what came with no screen of its own, a won battle's energy card, prize card and ward, a card of the casino's shelf, what DUST FEELER digs up,
//                 Side Quest's: THE NEW CARDS' SCREEN, the end of a pack with no pack (newCardsShow), once you can see it.
// A BANNED card (the casino's) has no INSERT NOW unless the deck holds one already: one would have the deck refused upstairs. No deck yet (a new game before the starter pick): neither deck button.
// Nothing here gives, costs or changes a card: only where it goes. Without the glass look the screens are as they were, and a win is told in words as before.
// The words, the sizes, the waits and the reading of "empty" are the agent's, PROVISIONAL.
const NEW_CARDS = { settle: 40, patience: 360 };   // frames: you have been back in the world this long before the screen comes; the longest it waits for a robot to finish talking
let _ncWon = [], _ncAt = 0, _ncMark = new Set(), _ncShop = null, _ncBought = null;   // (won in the world and not shown yet, { key, n, title }; the frames it has waited; the cards marked NEW in the builder; the shop to go back to; the card just bought, { key, n, in })

// ── THE RULES ── (a card by its key: "tactic:<id>", "energy:<element>", or a piece of gear's id)
function newCardGear(key) { return !deckKeyKind(key) && typeof equipCard === "function" && !!equipCard(key); }
function newCardDeck() { const i = typeof decksInGame === "function" && decksInGame() ? deckInUseIndex() : -1; return deckAt(i) ? i : -1; }   // the deck in use, or -1 (it never makes one)
function newCardFull() { const d = deckAt(newCardDeck()); return !!d && deckCount(d) >= DECKS.size; }
function newCardRoom(key, n) {   // how many of the n just got the deck in use can take
    const d = deckAt(newCardDeck()); if (!d || !deckKeyOk(key)) return 0;
    if (deckKeyKind(key) === "tactic" && tacticBanned(deckKeyId(key)) && !deckBanned(d).length) return 0;
    return Math.max(0, Math.min(n, DECKS.size - deckCount(d), deckKeyOwned(key) - deckHas(d, key)));
}
function _ncKeep() { if (typeof facilitySaveWrite === "function" && !(typeof cardBattleActive === "function" && cardBattleActive())) facilitySaveWrite(); }
function newCardPut(key, n) { const i = newCardDeck(), k = newCardRoom(key, n); let put = 0; while (put < k && deckAdd(i, key)) put++; if (put) _ncKeep(); return put; }
function newCardOut(key, n) { const i = newCardDeck(); let out = 0; while (out < n && deckRemove(i, key)) out++; if (out) _ncKeep(); return out; }

// ── THE BUTTONS ── (it: { key, n, in }, in: how many of them INSERT NOW put in)
// what an item's button says now: { t, cls, do }, or null: none (no deck, or no room for it)
function newCardSays(it) {
    if (newCardGear(it.key)) { const w = typeof equipWearer === "function" ? equipWearer(it.key) : null; return w ? { t: "ON " + _cpWho(w), cls: "in", do: "equip" } : { t: "EQUIP NOW", cls: "", do: "equip" }; }
    if (it.in > 0) return { t: "IN YOUR DECK" + (it.n > 1 && it.in < it.n ? " \u00b7 " + it.in + " OF " + it.n : ""), cls: "in", do: "out" };
    if (deckAt(newCardDeck()) && deckKeyKind(it.key) === "tactic" && tacticBanned(deckKeyId(it.key)) && !deckBanned(deckAt(newCardDeck())).length) return { t: "A DECK WITH IT IS REFUSED UPSTAIRS", cls: "note", do: "" };   // (why there is no INSERT NOW)
    const k = newCardRoom(it.key, it.n); return k ? { t: k < it.n ? "INSERT " + k + " OF " + it.n : it.n > 1 ? "INSERT ALL " + it.n : "INSERT NOW", cls: "", do: "in" } : null;
}
function newCardDo(it, then) {
    const S = newCardSays(it); if (!S || !S.do) return false;
    if (S.do === "equip") return equipNowOpen(it.key);
    it.in = S.do === "in" ? newCardPut(it.key, it.n) : (newCardOut(it.key, it.in), 0); if (then) then(); return true;
}
function newCardBtn(it, then) {   // its button; kept right by newCardsFresh as the deck fills
    const b = _cdEl("button", "nc-b"); b.type = "button"; b._nc = it; b.setAttribute("data-key", it.key); _cdClick(b, () => { newCardDo(it, then); newCardsFresh(); }); _ncSay(b); return b;
}
function _ncSay(b) { const S = newCardSays(b._nc); b.hidden = !S; if (!S) return; b.textContent = S.t; b.classList.toggle("in", S.cls === "in"); b.classList.toggle("note", S.cls === "note"); b.disabled = !S.do; if (S.do === "out") b.setAttribute("aria-label", S.t + ", TAP TO TAKE IT OUT"); else b.removeAttribute("aria-label"); }
function newCardEditBtn(cls, keys) {   // EDIT DECK, or null: no deck to edit, or the Circuit's tutorial, which leads you itself
    if (newCardDeck() < 0 || (typeof circuitTutorialOn === "function" && circuitTutorialOn())) return null;
    const b = _cdEl("button", cls + " nc-edit"); b.type = "button"; b._ncEdit = cls; _cdClick(b, () => newCardEdit(keys())); _ncEditSay(b); return b;
}
function _ncEditSay(b) { const d = deckAt(newCardDeck()); if (!d) return; const n = deckCount(d) + " OF " + DECKS.size; if (b._ncEdit === "nc-e") { b.textContent = "EDIT DECK"; b.appendChild(_cdEl("small", null, n)); } else b.textContent = "EDIT DECK \u00b7 " + n; b.classList.toggle("full", newCardFull()); }   // (in the shop's narrow pane on two lines)
function newCardsFresh() { if (typeof document === "undefined" || !document.querySelectorAll) return; for (const b of document.querySelectorAll(".nc-b")) if (b._nc) _ncSay(b); for (const b of document.querySelectorAll(".nc-edit")) _ncEditSay(b); }   // (every one on the page: a card put in may fill the deck for the others; EQUIP NOW's pop-out closing calls it too)

// EDIT DECK: the deck in use in the builder, these cards marked NEW there. From the card shop, its way out is the shop again
function newCardEdit(keys) {
    const i = newCardDeck(); if (i < 0) return false; const shop = cardShopIsOpen() ? { tab: _cdShopTab, big: _cdBig } : null;
    if (typeof packOpenStop === "function") packOpenStop(); if (!cardsOpen()) return false; _ncMark = new Set((keys || []).filter(k => deckKeyKind(k))); _ncShop = shop; _ncBought = null; _cdTab = "decks"; _cdDeckEdit = i; _cdDeckFull = "coll"; if (typeof repPageClose === "function") repPageClose();
    cardsRender(true); const c = document.querySelector("#cardsRoot .gd-cell.nc-new"); if (c && c.scrollIntoView) c.scrollIntoView({ block: "center" }); return true;
}
function newCardMark(key, cell) { if (_ncMark.has(key)) { cell.classList.add("nc-new"); if (deckKeyKind(key) === "tactic") cell.appendChild(_cdEl("i", "nc-flag", "NEW")); } return cell; }   // (an energy chip is too small for the word: a gold edge)
function newCardBack() { return _ncShop && !_cdOpts.shop ? "\u25c2 BACK TO THE SHOP" : ""; }   // (the sheet's way out while you edit a deck from the shop)
function newCardLeave() { const S = newCardBack() ? _ncShop : null; cardsClose(); if (S && cardShopOpen()) { _cdShopTab = S.tab; _cdBig = S.big; cardsRender(true); } }   // (js/cardsui.js: the sheet's ✕ CLOSE)
function newCardsClosed() { _ncMark = new Set(); _ncShop = null; _ncBought = null; }   // (js/cardsui.js cardsClose)

// BOUGHT IN THE SHOP: its buttons over BUY, in the pane beside the cards, till another is bought or the shop is left
function newCardBought(key) { if (_ncBought && _ncBought.key === key && !_ncBought.in) _ncBought.n++; else _ncBought = { key, n: 1, in: 0 }; }
function newCardBoughtBox(key) {
    const it = _ncBought && _ncBought.key === key ? _ncBought : null; if (!it) return null; const box = _cdEl("div", "nc-bought"); box.appendChild(_cdEl("div", "nc-t", it.n > 1 ? "YOU BOUGHT " + it.n : "YOU BOUGHT IT"));
    const row = _cdEl("div", "nc-row"), e = newCardGear(key) ? null : newCardEditBtn("nc-e", () => [key]); row.appendChild(newCardBtn(it)); if (e) row.appendChild(e); box.appendChild(row); return box;
}

// ── UNDER THE CARDS OF A PACK'S END ── (js/packopen.js _poEnd, js/norefunds.js _nrDeal; P: the opening)
const _ncOf = P => (P.cards || []).map(c => ({ e: c, key: c._it.id, n: c._it.n })).concat((P.chips || []).map(c => ({ e: c, key: deckKeyEnergy(c.getAttribute("data-el")), n: c._n || 1, chip: true })));
function newCardsUnder(P) {
    const many = P.cards.length > PACK_OPEN.many, top = P.stage.getBoundingClientRect().top; for (const b of P.use || []) b.remove(); P.use = []; const R = P.rv || P.r || {}, used = R.used = R.used || {};   // (what was put in, kept when the iPad is turned and all is laid out again)
    const row = {}, foot = o => { const t = !o.chip && o.e._tag ? o.e._tag.getBoundingClientRect() : null; return t && t.height ? t.bottom - top : 0; }; for (const o of _ncOf(P)) if (!many && !o.chip) { const y = Math.round(o.e._p.y); row[y] = Math.max(row[y] || 0, foot(o)); }   // (one line of buttons under a row of cards, whatever their labels' heights)
    for (const o of _ncOf(P)) {
        o.e._nc = used[o.key] = used[o.key] || { key: o.key, n: o.n, in: 0 }; if (many) continue;   // (a whole box: on a card lifted up)
        const b = newCardBtn(o.e._nc), p = o.e._p, t = o.chip ? 0 : row[Math.round(p.y)]; b.classList.add("under"); b.style.left = (o.chip ? p.x + o.e.offsetWidth / 2 : p.x) + "px"; b.style.top = (o.chip ? p.y + 32 * p.s + 7 : t ? t + 7 : p.y + PACK_OPEN.H * p.s / 2 + (o.n > 1 ? 66 : 42)) + "px"; P.stage.appendChild(b); P.use.push(b);
    }
    newCardsFresh();
}
function newCardsKeys(P) { return _ncOf(P).map(o => o.key); }
function newCardsLift(P, c) {   // a card lifted up to read: its button and EDIT DECK at the foot; null: put back
    if (P.lift) { P.lift.remove(); P.lift = null; } P.ov.classList.toggle("lifted", !!c); if (!c) return; if (!c._nc) c._nc = { key: c._it.id, n: c._it.n, in: 0 };
    const bar = P.lift = _cdEl("div", "po-acts nc-lift"), e = newCardGear(c._nc.key) || (_cdRevealQueue.length && _cdReveal) ? null : newCardEditBtn("po-act", () => newCardsKeys(P)); bar.appendChild(newCardBtn(c._nc)); if (e) bar.appendChild(e); P.stage.appendChild(bar);
}

// ── THE NEW CARDS' SCREEN ── the end of a pack with no pack: the cards, face up, their buttons, EDIT DECK, DONE
function newCardsCan() { return typeof packOpenCan === "function" && typeof cardsOpen === "function" && packOpenCan({ got: [1] }); }
function newCardsShow(list, title) {   // list: [{ key, n }]; over the casino or the world
    if (!newCardsCan() || !list.length) return false; if (!cardsOpen({ found: true })) return false;
    _cdReveal = { pack: "", ids: [], energy: [], fresh: [], dupes: [], got: list.map(x => ({ key: x.key, n: x.n || 1 })), title: title || "NEW" }; cardsRender(true); return true;
}
function newCardItem(x) {   // a card of it, as js/packopen.js draws one
    const gear = newCardGear(x.key), el = deckKeyKind(x.key) === "energy" ? deckKeyId(x.key) : null, c = gear ? equipCard(x.key) : el ? energyCardOf(el) : tacticCardOf(deckKeyId(x.key)); if (!c) return null;
    return { id: x.key, c, n: x.n, have: gear ? 1 : Math.max(x.n, deckKeyOwned(x.key)), bars: el ? 1 : equipRarityBars(c), word: el ? "ENERGY" : gear ? "GEAR" : undefined, col: el ? energyColor(el) : undefined };
}
// WON, OR FOUND, IN THE WORLD: kept till you can see it (js/circuit.js circuitTick asks each frame). True when a screen will show it, so that the giver needs no words of its own
function newCardWon(key, n, title) {
    if (!newCardsCan() || (typeof circuitTutorialOn === "function" && circuitTutorialOn()) || (!newCardGear(key) && newCardDeck() < 0)) return false;
    const was = _ncWon.find(x => x.key === key); if (was) was.n += n || 1; else _ncWon.push({ key, n: n || 1, title: title || "NEW" }); _ncAt = 0; return true;
}
function newCardsTake(title) { const L = _ncWon.filter(x => x.title === title); _ncWon = _ncWon.filter(x => x.title !== title); return L; }   // (js/results.js: a won battle's, for the page after it)
function newCardsWaiting() { return _ncWon.length > 0; }
function newCardsReset() { _ncWon = []; _ncAt = 0; }
function newCardsTick() {
    if (!_ncWon.length) return false;
    const on = f => typeof f === "function" && f(), busy = on(typeof dialoguePaused === "undefined" ? 0 : dialoguePaused) || on(typeof cardBattleActive === "undefined" ? 0 : cardBattleActive) || on(typeof battleStageOn === "undefined" ? 0 : battleStageOn) || on(typeof cardBattleSurrenderOn === "undefined" ? 0 : cardBattleSurrenderOn)
        || cardsPanelOpen || (typeof ccOpenTab !== "undefined" && !!ccOpenTab) || (typeof nrOpen !== "undefined" && nrOpen) || (typeof bjOpen !== "undefined" && bjOpen) || (typeof rlOpen !== "undefined" && rlOpen);
    if (busy) { _ncAt = 0; return false; }
    if (++_ncAt < NEW_CARDS.settle || (_ncAt < NEW_CARDS.patience && typeof dialogueCurrent === "function" && dialogueCurrent())) return false;   // (a robot still telling you what it gives you: after it)
    const L = _ncWon; newCardsReset(); return newCardsShow(L, L[0].title);
}
