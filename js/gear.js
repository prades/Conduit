// ── GEAR: WHERE IT COMES FROM (docs/CARD-REDESIGN.md §5.3; the owner, 2026-12-29: "I'm completing the challenges with the sponsors is the way you get the equipped cards or what we're gonna call the gear
// cards") ── The cards a follower wears (js/cards.js EQUIP_CARDS, equip cards until then) are GEAR on every screen, and a sponsor's challenges (js/reputation.js) are how you get them:
//   A PICK       every level you reach with a company ("Each level, pick 1 of 3"), one of GEAR_PICK.of of its own gear, kept for good; REP.levels picks a company and no more ("It stays rare")
//   THE OTHERS   what you leave is never offered again in this save ("Gone for this save")
//   THE SHOP     sells none of it ("Challenges only") and still buys what you have; but OFFBRAND's five, until the Casino has a way to give them ("The Casino")
//   A WARD       stays the prize of the first win over its element's robot (js/circuit.js circuitWardPrize; "Keep them from robots"): never offered here
//   THE SHARDS   and the lower prices stay as they were ("Gear and shards")
// THE AGENT'S, PROVISIONAL: the first levels offer a company's plainer gear and the last its rarest; a company with too little gear for three at every level spreads what it has over the levels left (two, or
// one, at some), so that none of them is empty-handed; a level reached before this build is owed its pick; the screens, their words.
// Outside the battle altogether, so a robot has nothing to match (docs/FACILITY-CIRCUIT.md §4).
const GEAR_PICK = { of: 3 };
function gearEarned() { return typeof equipAllForGood === "function" && equipAllForGood(); }   // (the players' game; the older ways to keep a card, js/cards.js EQUIP.startPick, buy it in the shop as they did)
// who gives a piece of gear: a company of the ladder (js/reputation.js REP_LADDER), "robot" (a ward), "player" (Side Quest's, out for now) or "shop"
function gearSource(id) {
    const c = typeof equipCard === "function" ? equipCard(id) : null; if (!c) return null; if (c.kind === "ward") return "robot"; if (c.kind === "player") return "player";
    const m = typeof cardMakerOf === "function" ? cardMakerOf(id) : null; return repIs(m) ? m : "shop";
}
function gearSold(id) { return !gearEarned() || ["shop", "player"].indexOf(gearSource(id)) >= 0; }   // (js/cards.js shopSinglesKeys, shopBuyWhyNot)
function gearFrom(id) {   // where it comes from, in a line (the collection's NOT YOURS YET, the shop)
    const s = gearSource(id), c = equipCard(id); if (!s) return "NO SUCH CARD"; if (s === "robot") return "BEAT " + _equipElementLabel(c.ward) + "'S ROBOT TO WIN IT"; if (s === "player") return "FROM SIDE QUEST"; if (s === "shop") return "IN THE CARD SHOP \u00b7 SINGLES";
    return _gearGone(s, id) ? "YOU LEFT IT \u00b7 GONE FOR GOOD" : "FROM " + _repName(s) + "'S CHALLENGES";
}

function gearWhere(id) { const s = gearSource(id); return !s ? "" : s === "robot" ? _equipElementLabel(equipCard(id).ward) + "'S ROBOT" : s === "player" ? "SIDE QUEST" : s === "shop" ? "CARD SHOP" : _gearGone(s, id) ? "GONE" : _repName(s); }   // (the same in a word or two: a tile of the collection)

// ── THE PICKS ── (kept with where you stand: js/reputation.js _rep, each company's `t` picks made, `g` the gear it has offered in them, `o` the offer of the next)
function _gearGone(m, id) { const S = _rep[m]; return !!S && S.g.indexOf(id) >= 0; }
function gearPool(m) {   // what a company can still offer: its gear in the game, not a ward, not yours, never offered
    if (!repIs(m)) return []; return CARD_MAKERS[m].gear.split(" ").filter(id => { const c = equipCard(id); return !!c && !c.test && gearSource(id) === m && equipBloomReady(c) && equipMarketValue(c) > 0 && !equipOwns(id) && !_gearGone(m, id); });
}
function gearOffer(m) {   // the next pick's, rolled once and kept: the plainest first, by chance among equals
    if (!repIs(m) || !gearEarned()) return []; const S = _repOf(m), left = REP.levels - S.t; if (left <= 0) return [];
    const pool = gearPool(m); S.o = S.o.filter(id => pool.indexOf(id) >= 0); if (S.o.length || !pool.length) return S.o;
    const at = id => EQUIP_RARITIES.findIndex(r => r.id === equipCard(id).rarity), share = Math.ceil(pool.length / left);   // (its share of what is left, so that the last level has some)
    S.o = pool.map(id => [at(id), Math.random(), id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, share).slice(-GEAR_PICK.of).map(x => x[2]); return S.o;
}
function gearOwed(m) { const S = repIs(m) && _rep[m]; return S && S.l > S.t && gearOffer(m).length ? S.l - S.t : 0; }   // (picks reached and not made; none while it has nothing to offer: the pick waits)
function gearOwedAt(first) { return (repIs(first) ? [first] : []).concat(REP_MAKERS.filter(m => m !== first)).filter(m => gearOwed(m) > 0); }   // (the companies with a pick waiting, `first` before the others)
function gearTake(m, id) {   // one of them yours for good, the others gone; saved at once
    if (!gearOwed(m) || (typeof cardBattleActive === "function" && cardBattleActive())) return false; const S = _repOf(m), L = S.o.slice(); if (L.indexOf(id) < 0) return false;
    S.g = S.g.concat(L); S.t++; S.o = []; equipGrant(id); if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return true;
}
// THE SAVE (js/reputation.js repSaveCollect, repSaveApply): a game saved before it has made no pick, so each level it has reached is owed one
function gearSave(S, o) { if (S.t) o.t = S.t; if (S.g.length) o.g = S.g.slice(); if (S.o.length) o.o = S.o.slice(); return o; }
function gearLoad(m, S, r) {
    const L = v => Array.isArray(v) ? v.filter((id, i) => typeof id === "string" && v.indexOf(id) === i && gearSource(id) === m) : [];
    S.t = Number.isFinite(r.t) ? Math.max(0, Math.min(S.l, Math.floor(r.t))) : 0; S.g = L(r.g); S.o = L(r.o).filter(id => S.g.indexOf(id) < 0).slice(0, GEAR_PICK.of);
}

// ── ON THE SCREEN ── (the sponsor's page, js/reputation.js repPage: a pick waiting comes first; what the next level gives under the three challenges)
let _gearSel = null, _gearGot = null, _gearLater = false;   // (the one tapped; the one just taken, { m, id }; the pick put off till the page is opened again)
function gearPageReset() { _gearSel = null; _gearGot = null; _gearLater = false; }
function gearPageUp(first) { return !!_gearGot || (!_gearLater && gearOwedAt(first).length > 0); }
function _gearRender() { if (typeof cardsRender === "function") cardsRender(true); }
function _gearBtn(cls, text, fn) { const b = _repEl("button", cls, text); b.type = "button"; b.addEventListener("click", ev => { ev.stopPropagation(); if (typeof sfxTap === "function") sfxTap(); fn(); }); return b; }
function gearPage(first) {   // the page itself: up to three cards, the one tapped lit, TAKE IT under them; then the one you took
    const got = _gearGot, m = got ? got.m : gearOwedAt(first)[0], L = got ? [got.id] : gearOffer(m), S = _repOf(m), p = _repEl("div", "rp gp"), hd = _repEl("div", "rp-hd"), h = _repEl("div"), row = _repEl("div", "gp-row"), bar = _repEl("div", "gp-bar"); _repTint(p, REP_LADDER[m].col);
    p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "PICK YOUR GEAR"); h.appendChild(_repBrand(m, "big")); const more = got ? gearOwedAt(first).length : 0;
    h.appendChild(_repEl("h2", "", got ? "YOURS FOR GOOD" : "LEVEL " + (S.t + 1) + " \u00b7 " + (L.length > 1 ? "PICK 1 OF THESE " + L.length : "YOUR GEAR"))); hd.appendChild(h);
    hd.appendChild(got ? _gearBtn("rp-x", more ? "NEXT PICK \u25b8" : "\u2715 DONE", () => { _gearGot = null; _gearSel = null; _gearRender(); }) : _gearBtn("rp-x", "LATER", () => { _gearLater = true; _gearRender(); })); p.appendChild(hd);
    if (_gearSel && L.indexOf(_gearSel) < 0) _gearSel = null; const sel = got ? got.id : L.length === 1 ? L[0] : _gearSel;
    for (const id of L) { const c = equipCard(id), b = got ? _repEl("div", "gp-c on") : _gearBtn("gp-c" + (id === sel ? " on" : sel ? " off" : ""), null, () => { _gearSel = id; _gearRender(); }); b.setAttribute("data-id", id); if (!got) { b.setAttribute("aria-label", c.name); b.setAttribute("aria-pressed", id === sel ? "true" : "false"); } b.appendChild(_cdCard(c, "")); row.appendChild(b); }
    p.appendChild(row); const w = _repEl("div", "gp-say"); bar.appendChild(w);
    if (got) { w.appendChild(_repEl("b", "", equipCard(got.id).name)); w.appendChild(_repEl("span", "", "It is in your cards, under GEAR.")); if (typeof equipNowOpen === "function") bar.appendChild(_gearBtn("gp-go", "PUT IT ON SOMEONE", () => equipNowOpen(got.id))); }
    else if (sel) { const n = L.length - 1; w.appendChild(_repEl("b", "", equipCard(sel).name)); w.appendChild(_repEl("span", "", n ? "The " + (n > 1 ? "other two are" : "other one is") + " gone for good." : "Yours for good.")); bar.appendChild(_gearBtn("gp-go", "TAKE IT", () => { if (gearTake(m, sel)) { _gearGot = { m, id: sel }; _gearSel = null; } _gearRender(); })); }
    else { w.appendChild(_repEl("b", "", "Tap the one you want.")); w.appendChild(_repEl("span", "", "It is yours for good. The ones you leave are gone for good.")); }
    p.appendChild(bar); return p;
}
function gearNext(m) {   // what the next level gives: small tiles under the challenges, a tap to see one's words
    const L = repLevel(m) < REP.levels && gearEarned() && !gearOwed(m) ? gearOffer(m) : []; if (!L.length) return null; const e = _repEl("div", "gp-next"), t = _repEl("div", "gp-nt"), row = _repEl("div", "gp-nr"); if (L.indexOf(_gearSel) < 0) _gearSel = null;
    t.appendChild(_repEl("b", "", "LEVEL " + (repLevel(m) + 1) + " GIVES YOU " + (L.length > 1 ? "1 OF THESE" : "THIS"))); t.appendChild(_repEl("span", "", _gearSel ? equipCard(_gearSel).name + ": " + equipShortText(equipCard(_gearSel)) : "Tap one to see what it does.")); e.appendChild(t);
    for (const id of L) { const c = equipCard(id), b = _gearBtn("gp-t" + (id === _gearSel ? " on" : ""), null, () => { _gearSel = _gearSel === id ? null : id; _gearRender(); }), i = _repEl("img"); b.setAttribute("data-id", id); b.setAttribute("aria-label", c.name); i.alt = ""; i.decoding = "async"; i.src = goodsSrc(id); b.appendChild(i); const n = _repEl("span", "", c.name); n.appendChild(_repEl("small", "", equipRarityLabel(c))); b.appendChild(n); row.appendChild(b); }
    e.appendChild(row); return e;
}
function gearGo(first) {   // from the news after a battle to the pick: the deck in use's sponsor's page (js/cardsui.js)
    if (typeof cardsOpen !== "function" || !cardsOpen()) return false; _cdTab = "decks"; _cdDeckEdit = deckInUseIndex(); _cdDeckFull = "coll"; repPageOpenAt(); cardsRender(true); return true;
}
