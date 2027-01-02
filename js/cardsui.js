// ─────────────────────────────────────────────────────────
//  THE EQUIP CARDS' SCREENS (js/cards.js has the rules; the Notion "Conduit Game Design Archive" has the design)
// ─────────────────────────────────────────────────────────
// ASKED (chosen with the user): "The CARDS screen is a new dock button on tablet and desktop. Phones get it in a later update", the card slots on the roster, "Illuminated bars" for the rarity, and a start-of-run choice of up to three cards.
//
//   THE ROSTER  (the Command Center's carousel, js/commandcenter.js): beside the creature in view, CARD 1 and CARD 2 as drop-downs under its styles, listing the hand: what does not fit says why, and with no card in the hand
//               they say so; its SUBCLASS (a row, and a tag on its picture) is under RE-ROLL / INFO / EXILE, which a small tablet must still show. A phone's roster has none of this yet.
//   YOU         (build 2026-11-01l; the owner: "a new player icon and player card in the roster that the player can equip their cards to their own player") the strip's first tile is the player; in view, the player's card
//               shows its two cards, and YOUR SLOT 1 and YOUR SLOT 2 are its drop-downs (Player cards only: equipPlayerRosterDraw below).
//   CARDS       the dock's button opens a screen over the game, as the Command Center does: THE COLLECTION (every card: unlocked or locked; UNLOCK for EQUIP.unlockCost shards, two taps; TAKE INTO THE RUN or PUT BACK).
//               Rarity is a CHIP on each card's edge: six segments, one lit for each step (and a small flat one beside a card in a slot or a list).
//               Each card is a tilted 3D slab (2026-11-01: _cdSlab below; its texture and its crystal or cube are js/cardart.js's), what can be done with it flat under it.
//   A NEW RUN   the same screen opens by itself, with a banner and a START button, when a run begins and the collection holds a card (js/cards.js equipRunStart).
//   PACK 1      BOOSTER PACK (a button: ◆EQUIP_PACK.price, two taps; the cards it dealt last are shown under it, a duplicate says what it paid) and its BOOSTER BOX (six packs for five's price, opened one after another).
//               The cards the packs gave are FOUND for the run: worn at once; ◆EQUIP.unlockCost keeps one for good. (Until the card shop's stage 2 a MARKET was here: ◇ credits and a rotating shelf of six. Superseded.)
//   SERIES 2    BOOSTER PACK · SERIES 2 under Pack 1's box (build 2026-11-01j): the same box for EQUIP_PACK2 (◆150), its button off and saying "UNLOCKS AFTER THE PURIFICATION" until the Sewers are purified.
//   TWO MENUS   (build 2026-11-01l; the owner: "make it to where the items in the shop are in a new menu on the card menu called shop", and "your hand and the cards you found this run should be consolidated into
//               this rotating thing at the bottom ... sorted under a new assortment of owned cards, and the player may view all the cards that are in the game with the same scroll mechanics"): CARDS (THE COLLECTION's
//               stage and rail, showing OWNED, the cards kept for good and found this run, or ALL) and SHOP (the booster packs and the market). The YOUR HAND and FOUND THIS RUN rows of big cards are gone: those cards
//               are on the rail. Then: "the hand part should be out of the picture. Cards that have been permanently unlocked and that the player brought along with them should be in their collection ... with an
//               illuminated background that is yellow, matching the purchased button color scheme ... remove the entire bordered in menu": nothing is beside the stage; a card taken into the run is lit gold from
//               behind, on the rail and on the stage, and the player's slots are on the roster (YOU, above).
//   A PACK      opened, its cards rise out of it one by one into a straight row over the sheet, the rarest lit from behind (_cdRevealBox below); a box's six, one after another (CONTINUE brings the next).
//   THE CARD SHOP (docs/CARD-SHOP.md, stage 2, the owner, 2026-12-06): with ?hexfloor buying and selling are the shop's alone: the counter (js/stations.js STATION_KINDS.card_shop) opens this sheet as THE CARD SHOP
//               (cardShopOpen), its tabs PACKS (each pack and its box), SINGLES (every card in the game, by kind and rarity, its price on it: BUY, then a second tap) and SELL (your cards, its sale price on each:
//               SELL, then a second tap; a card in one of your decks says to take it out first). There the CARDS sheet has no SHOP tab, and REDEEM A CODE is on its collection. Without ?hexfloor the CARDS sheet
//               keeps its SHOP tab, with the same three panels under it (the agent's reading: else the game has no way to buy a pack). The rules are js/cards.js shop*. The look is the sheet's own.
// Nothing here is drawn on the canvas, and nothing runs in a frame: the screen redraws only when what it shows has changed (a redraw under a finger loses the tap).

let cardsPanelOpen = false, _cdOpts = {}, _cdSig = "", _cdTimer = 0, _cdArm = null;   // _cdArm: { id, until }, a card whose UNLOCK (or a pack, or a market buy) is armed
const CARDS_ARM_MS = 3000;
// the menu shown ("cards" or "shop") and the collection's view ("owned" or "all"), kept between openings; _cdReveal: the pack whose cards are being revealed, or null
let _cdBig = null;   // THE BIG VIEW (the owner, 2026-12-06: "a big view where you can look at the cards one by one, in a large view"): { keys, i, mode: "look" | "buy" | "sell" }, or null
let _cdShopTab = "packs", _cdShopKind = "tactic", _cdShopRar = "all", _cdRevealQueue = [];   // THE CARD SHOP's panel ("packs", "singles", "sell"), its filters (kind: "equip", "tactic", "energy"; rarity: "all" or a rarity), a box's packs still to reveal
// FIND AND FIT (the owner, 2026-12-07: "in the deck builder or the buying all the singles, whatever [...] search for key terms and find deck compatibility, make deck compatibility easier"; asked,
// "Search box only" and "Filter only"): a SEARCH box over the shop's BROWSE, SINGLES and SELL and over the DECKS builder, every word typed found in a card's name, its words, its kind, rarity,
// element, class and type (cardSearchMatch); a card that does not match is hidden as you type, the sheet not redrawn (so the iPad's keyboard stays up); and a FITS MY DECK button (FITS THIS DECK in
// the builder) that shows only the cards that fit the deck (js/decks.js deckFits: the shop's against the deck in use, the builder's against the deck open; in the builder a card already in it is
// always shown). The searches start empty each time the sheet opens; the two buttons are kept. The words and the look: the agent's, provisional (docs/INSTINCT-BATTLES.md §9.27).
let _cdFind = "", _cdFits = false, _cdDeckFind = "", _cdDeckFits = false;
let _cdTab = "cards", _cdView = "owned", _cdReveal = null, _cdCode = "", _cdCodeSay = null, _cdDeckEdit = -1;   // (_cdDeckEdit: the deck open in the DECKS menu's builder, or none)   // (_cdCode: what is typed in the REDEEM CODE box, kept while the sheet redraws; _cdCodeSay: what the last try said, { ok, text })

function _cdEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function _cdClick(el, fn) { el.addEventListener("click", ev => { ev.stopPropagation(); if (typeof sfxTap === "function") sfxTap(); fn(ev); }); }
function _cdNow() { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); }

// ── the dock's button (game.html): always there; with no card to show, the sheet says so ──
function cardsToggle() { if (cardsPanelOpen) cardsClose(); else cardsOpen(); }
// THE SHOP FROM THE SHARD COUNT (the owner, 2026-11-27: "when you're looking at the game and you see at the bottom it shows your shard total, cards, and pack. I want to make it to where you click the shard
// total box and it'll pull up the shop menu"): the sheet opened on its SHOP menu, or turned to it if it is open on CARDS; a tap while the shop is up closes it, as the CARDS button closes the sheet.
// Both shard counts call it: THE CORE's at the bottom right (js/corehud.js) and the top HUD's (game.html #shards)
// On the hexagon floor (the card shop at its counter) the shard counts open the CARDS sheet on its collection, or close it: the sheet has no SHOP there (the agent's reading).
function cardsOpenShop() {
    if (cardShopHere()) { if (cardsPanelOpen && !_cdOpts.shop && !_cdReveal) { cardsClose(); return true; } _cdTab = "cards"; return cardsOpen(); }
    if (cardsPanelOpen && _cdTab === "shop" && !_cdReveal) { cardsClose(); return true; }
    _cdTab = "shop"; _cdArm = null; if (cardsPanelOpen) { cardsRender(true); return true; }
    return cardsOpen();
}
// THE CARD SHOP (docs/CARD-SHOP.md, stage 2): is it here (the hexagon floor, ?hexfloor), and its sheet opened from the counter
function cardShopHere() { return typeof HEX_FLOOR_ON !== "undefined" && !!HEX_FLOOR_ON; }
function cardShopOpen() { _cdGsVisit++; return cardsOpen({ shop: true }); }   // (a visit: the Stocker's next line, _cdGsLine)
function cardShopIsOpen() { return cardsPanelOpen && !!_cdOpts.shop; }
function cardsOpen(opts) {
    const root = document.getElementById("cardsRoot"); if (!root) return false;
    _cdOpts = opts || {}; _cdArm = null; _cdSig = ""; _cdDetail = false; _cdCollFind = ""; _cdReveal = null; _cdRevealQueue = []; cardsPanelOpen = true; _cdFind = ""; _cdDeckFind = "";   // (FIND AND FIT: the searches start empty)
    if (_cdOpts.start) _cdTab = "cards";   // (the start of a run: the hand is chosen from the collection)
    root.classList.add("open"); root.classList.toggle("nc-over", (typeof nrOpen !== "undefined" && nrOpen) || (typeof bjOpen !== "undefined" && bjOpen)); if (document.body) document.body.classList.add("cardsOpen");   // (over NO REFUNDS or the casino when one is open: EDIT DECK, js/newcards.js)
    clearInterval(_cdTimer); _cdTimer = setInterval(cardsRender, 400);
    if (typeof cardMakersWarm === "function") cardMakersWarm(Object.keys(typeof tacticStock !== "undefined" ? tacticStock : {}).concat(typeof equipFound !== "undefined" ? equipFound : []), true);   // (the frames of the cards you have and the makers' letters, once: js/cardmakers.js; each product comes as its card is shown)
    cardsRender(); return true;
}
let _cdMkVisit = false;   // (the shop was shown since the sheet opened)
function cardsClose() {
    if (_ceId) equipNowClose();   // (EQUIP NOW's pop-out is the sheet's: it goes with it)
    if (_cdMkVisit && typeof marketShopSeen === "function") marketShopSeen(marketPricedKeys()); _cdMkVisit = false;   // (THE CARD MARKET: the prices of this visit, for the next visit's arrows)
    if (typeof packOpenStop === "function") packOpenStop();
    newCardsClosed(); cardsPanelOpen = false; _cdOpts = {}; _cdArm = null; _cdBig = null; _cdSig = ""; _cdReveal = null; _cdRevealQueue = []; clearInterval(_cdTimer); _cdTimer = 0;
    const root = document.getElementById("cardsRoot"); if (root) { root.classList.remove("open", "po-up"); root.textContent = ""; }
    if (document.body) document.body.classList.remove("cardsOpen");
}

// ── one card, as a slab ──
// THE RARITY CHIP (docs/CARD-SYSTEM.md: "a cartridge-inspired rarity indicator" of illuminated bars): a notched plate set into the card's edge, six segments, one lit for each step of the rarity (the lowest at the foot).
// On a card it stands on the right edge; in a slot or a list it is the same plate laid flat and small (.mini). Its title and label say the tier ("RARITY · PRECISION · 3 OF 6").
function _cdChip(c, mini) {
    const en = !!c && c.kind === "energy", n = en ? 0 : equipRarityBars(c), chip = _cdEl("span", "cd-chip" + (mini ? " mini" : "") + (en ? " en" : "")), say = en ? "ENERGY CHIP · NO RARITY" : "RARITY · " + equipRarityLabel(c) + " · " + n + " OF " + EQUIP_RARITIES.length;   // (an ENERGY CARD has no rarity: its chip is kept for the card's shape, unseen: js/energy.js)
    chip.title = say; chip.setAttribute("role", "img"); chip.setAttribute("aria-label", say); chip.style.setProperty("--c", _cdKindCol(c));
    // AN ENERGY CARD'S TAB (build 2026-11-13n; the owner: "Make the energy cards have a tab inside the card that says "energy" slanted border... goes off the card slightly"): on a card, in the rarity chip's
    // place, the chip is a slanted tab with ENERGY on it, in the card's element colour, standing a little off the card's right edge (game.html). In a slot or a list (.mini) it is unseen, as before.
    if (en && !mini) { chip.classList.add("tab"); chip.appendChild(_cdEl("b", "", "ENERGY")); return chip; }
    for (let i = 0; i < EQUIP_RARITIES.length; i++) { const seg = _cdEl("i", i < n ? "on" : ""); seg.style.setProperty("--i", String(i)); chip.appendChild(seg); }   // (--i: its place, so a lit chip can light up one segment after another)
    return chip;
}
function _cdKindCol(c) {   // a card's colour: its element's (an element card, a Mage's aura), gold for a Player card, a species card its species' (js/cardart.js CARD_ART.species, Part 2), else the class cyan
    const el = c.kind === "element" || c.kind === "ward" ? c.match : c.aura ? c.aura.el : c.el || null;   // (a card attack: its form's element; a WARD: the element it resists)
    if (c.kind === "energy" && typeof energyParts === "function" && energyParts(el)) return energyColor(el);   // (a TWO IN ONE: its first element's)
    if (el) return ((typeof ELEMENTS !== "undefined" && ELEMENTS.find(e => e.id === el)) || {}).color || "#8fe3ff";
    if (c.kind === "player") return "#ffe733";
    if (c.kind === "tactic" && typeof CARD_ICON_COL !== "undefined" && CARD_ICON_COL[c.id]) return CARD_ICON_COL[c.id];   // (a TACTIC card: the colour of what it rewards, js/cardicons.js)
    return (c.kind === "subclass" && typeof cardArtSpeciesColour === "function" && cardArtSpeciesColour(c.match)) || "#8fe3ff";
}
// THE 3D CARD (ASKED 2026-11-01: "actual cards that look 3D ... a 3D looking object inside the card, and the card itself is kind of like tilted a little bit on an axis ... the text might be a raised hologram"; the
// design canvas's chosen board, then "Make an update to implement this style"). The card is a slab tilted in 3D with a little thickness (game.html "THE 3D CARDS"): its face wears the card's texture under a veil
// (js/cardart.js: its element's, a class card's class's, a species card's species'), the element's crystal or a class card's cube floats over it, the rarity and the card's state are along its top, the rarity chip stands on its right
// edge, and its name, kind and text are a raised hologram with a blurred copy under it for its shadow. `extra` is its state: "hand", "found", "locked" (or "" for none). The callers put what can be done with it
// (its buttons, who wears it) under the slab, flat: a tap there is never lost to the tilt.
const _CD_STATE = { hand: "IN YOUR HAND", found: "FOUND THIS RUN", locked: "LOCKED" };
// AN ENERGY CARD'S WORLD AND ITS 3D GEM (build 2026-11-12q, the owner's "B world"; js/energygem.js): its element's world, moving, and its baked gem hovering over it, in its .cd-en,
// in place of the card's crystal (hidden on an energy card: game.html). It replaced build 2026-11-12n's SVG gems, which replaced the plasma background of build 2026-11-09nn.
// The card picks up an `el-<element>` class (its element, for a style or a test).
// THE CARD FACE ON THE CARDS SCREENS (docs/CARD-READABILITY.md §9 step 3, build 2026-11-17ix; the owner, 2026-12-07: "Step 3", and of the tilt: "A: Flat"): the shop (BROWSE, SINGLES, SELL, the
// big view), the collection's stage, a pack's reveal and the card picker draw a card as js/cardface.js cardFaceHTML draws it, flat: the type band, the cost gem, the picture, kind and rarity, the name,
// who, the target, the effect, the foot. Its state ("IN YOUR HAND", "FOUND THIS RUN", "LOCKED") is the note at the band's end. A TACTIC card is its own model (js/decks.js tacticFaceModel); an ENERGY
// card ATTACH, its moving world and 3D gem (js/energygem.js) in the picture's place, its words today's (step 6 rewrites them); an EQUIP card WORN, its symbol, its SHORT words (js/cards.js
// equipShortText: its full words are the big view's, until step 7 puts them in turns and hexes). The battle's fan still draws _cdSlab below (step 4). `extra` and `short` as _cdSlab's.
// who wears a piece of gear, as a deck card says who plays it (js/cards.js equipFit: its element, its class, its species, its form; anyone)
function _cdFitsWho(c) {   // (its own name since 2026-12-28: EQUIP NOW's _cdWornBy below, "who wears it now", had taken this one's in build 2026-11-17uu, and every piece of gear's face had lost the line)
    const form = c.kind === "form" && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[c.match] : null;
    return c.kind === "player" ? "Worn by you" : c.kind === "element" ? _equipElementLabel(c.match) + " followers only" : c.kind === "class" ? (typeof roleLabel === "function" ? roleLabel(c.match) : String(c.match).toUpperCase()) + "s only" : c.kind === "subclass" ? equipSubclassLabel(c.match) + " followers only" : form ? form.name + " only" : "Any follower";
}
function _cdFaceModel(c, extra) {
    if (!c) return null; let m;
    if (c.kind === "tactic" && c.face) m = Object.assign({}, c.face);
    else if (c.kind === "energy") { const L = typeof energyLabel === "function" ? energyLabel(c.el) : String(c.el).toUpperCase(), sac = typeof energySacrificeOn !== "function" || energySacrificeOn();   // (today's two uses, said short: js/energy.js energyCardOf's words)
        if (c.el === "none") m = { type: "attach", cost: null, kind: equipKindLabel(c), el: c.el, name: c.name, who: "Any follower", fx: "Pays any cost but an element's own. <<Neutral follower:>> {{+10%}} basic hit.", footL: "It <b>never evolves</b> a follower" };   // (NEUTRAL, docs/INSTINCT-BATTLES.md §9.31: it pays, is kept on a follower with no element, and never evolves one)
        else m = { type: "attach", cost: null, kind: equipKindLabel(c), el: c.el, name: c.name, who: "Any follower", fx: sac ? "<<In a battle:>> {{1}} [[" + L + "]] energy, to pay what a card costs." : "<<On an egg:>> it evolves at LV {{" + (typeof EVOLVE_LEVEL === "number" ? EVOLVE_LEVEL : 8) + "}}, used up. <<On a [[" + L + "]] form:>> its next attack.",
            footL: sac ? "Given up: evolves <b>any LV</b>" : "" };
        const mk = c.maker || (typeof ENERGY_MAKER_PLAIN !== "undefined" ? ENERGY_MAKER_PLAIN : "");
        if (mk && typeof CARD_MAKERS !== "undefined") { m.maker = mk; m.type = "energy"; m.name = String(c.name).replace(" ENERGY", ""); m.said = m.fx; m.fx = m.footL = ""; } }   // (printed by a company: its frame, its crystal and its element, docs/CARD-MAKERS.md §4b; what it does is told beside a tapped card, js/cardinfo.js)
    else m = { card: c.id, type: "worn", cost: null, kind: equipKindLabel(c), el: c.kind === "element" || c.kind === "ward" ? c.match : null, role: c.kind === "class" ? c.match : null, col: _cdKindCol(c), rarity: equipRarityBars(c), rarityName: typeof equipRarityLabel === "function" ? equipRarityLabel(c) : "", name: c.name, who: _cdFitsWho(c),
        fx: typeof equipFaceText === "function" ? equipFaceText(c) : c.text || "", sym: typeof cardIconHas === "function" && cardIconHas(c.id) ? c.id : null };
    if (_CD_STATE[extra]) m.typeNote = _CD_STATE[extra];
    return m;
}
function _cdCard(c, extra) {
    const s = _cdEl("div", "cd-card cd-fcard" + (extra ? " " + extra : "")), m = _cdFaceModel(c, extra); s.style.setProperty("--c", _cdKindCol(c));
    const art = _cdEl("div", "cd-art"); art.innerHTML = typeof cardFaceHTML === "function" && m ? cardFaceHTML(m) : ""; s.appendChild(art);
    const fc = art.firstElementChild;
    if (c && c.kind !== "energy" && c.kind !== "tactic" && fc && !fc.classList.contains("mk")) {   // (a maker's card shows its product: js/cardmakers.js) the approved art kept on the flat face: the card's texture behind its symbol (its element's, class's or species'), its species' emblem before its kind
        if (typeof cardArtFaceClass === "function") cardArtMark(fc.querySelector(".fc-art"), cardArtFaceClass(c));
        if (typeof cardArtKindEmblemClass === "function") cardArtMark(fc.querySelector(".fc-kind"), cardArtKindEmblemClass(c), "emb");
    }
    if (c && c.kind === "energy" && fc) { s.classList.add("en", "el-" + (c.el || "none")); const en = _cdEl("i", "cd-en"); en.setAttribute("aria-hidden", "true"); if (typeof energyGemInit === "function") energyGemInit(en, c.el); if (!fc.classList.contains("mk")) fc.insertBefore(en, fc.children[1] || null); }   // (its world and its gem, over the face's ground, under its words)
    return s;
}
function _cdSlab(c, extra, short) {   // (short: its text is its short text, js/cards.js equipShortText: the card picker's cards)
    const s = _cdEl("div", "cd-card" + (extra ? " " + extra : "")), col = _cdKindCol(c), fx = short && typeof equipShortText === "function" ? equipShortText(c) : c.text || ""; s.style.setProperty("--c", col);
    const art = _cdEl("div", "cd-art"), slab = _cdEl("div", "cd-slab"), face = _cdEl("div", "cd-face");
    slab.appendChild(_cdEl("i", "cd-back"));   // (its back plate, which shows along its right edge and its foot: its thickness)
    const tex = _cdEl("i", "cd-tex"); if (typeof cardArtFaceClass === "function") cardArtMark(tex, cardArtFaceClass(c)); face.appendChild(tex);
    if (c.kind === "energy") { s.classList.add("en", "el-" + (c.el || "none")); const en = _cdEl("i", "cd-en"); en.setAttribute("aria-hidden", "true"); if (typeof energyGemInit === "function") energyGemInit(en, c.el); face.appendChild(en); }   // (its world and its 3D gem, by element: js/energygem.js)
    face.appendChild(_cdEl("i", "cd-frame"));
    const top = _cdEl("div", "cd-top"); top.appendChild(_cdEl("span", "cd-rar", equipRarityLabel(c))); if (_CD_STATE[extra]) top.appendChild(_cdEl("span", "cd-state", _CD_STATE[extra])); face.appendChild(top);
    face.appendChild(_cdChip(c));   // (on the card's right edge)
    if (c.ctype && typeof TACTIC_TYPE_WORDS !== "undefined" && TACTIC_TYPE_WORDS[c.ctype]) { s.classList.add("ct-" + c.ctype); face.appendChild(_cdEl("div", "cd-ctype", TACTIC_TYPE_WORDS[c.ctype])); }   // (CARD TYPES: MODIFY, ACTION, ACT TWICE, a band across its top: INSTINCT-BATTLES.md §9.19)
    face.appendChild(_cdEl("i", "cd-glow")); face.appendChild(_cdEl("i", "cd-shadow"));
    const gem = _cdEl("i", "cd-gem"); if (typeof cardArtObjectClass === "function") cardArtMark(gem, cardArtObjectClass(c, col), "gem"); face.appendChild(gem);
    // THE CARD'S ITEM (js/cardart.js CARD_ITEMS: EMBER PLATING's is live since build 2026-11-01j; a new piece is on a preview until approved): the card's own 3D object, in place of the crystal (still made, hidden under it),
    // standing in front of the tilted card and rising past its top edge, hovering
    const item = typeof cardIconHas === "function" && cardIconHas(c.id) ? "" : typeof cardArtItemUrl === "function" ? cardArtItemUrl(c) : "";   // (a card with a symbol shows it, not its item: the owner, 2026-12-04, "update all the artwork")
    const long = /\S{12,}/.test(c.name) ? " long" : "";   // (a name with a long word, CORE REINFORCEMENT, is set smaller so that it breaks between words, not inside one)
    const ghost = _cdEl("div", "cd-holo ghost"); ghost.setAttribute("aria-hidden", "true");   // the hologram's shadow: its own class names, so a card has one .cd-name, .cd-kind and .cd-text
    // a species card's emblem before its kind (Part 2: js/cardart.js cardArtKindEmblemClass), on the hologram and its shadow alike, so the shadow stays under it
    const emb = typeof cardArtKindEmblemClass === "function" ? cardArtKindEmblemClass(c) : "", gk = _cdEl("div", "cd-gk", equipKindLabel(c)), kd = _cdEl("div", "cd-kind", equipKindLabel(c));
    if (emb) { cardArtMark(gk, emb, "emb"); cardArtMark(kd, emb, "emb"); }
    ghost.appendChild(_cdEl("div", "cd-gn" + long, c.name)); ghost.appendChild(gk); ghost.appendChild(_cdEl("div", "cd-gt", fx)); face.appendChild(ghost);
    const holo = _cdEl("div", "cd-holo"); holo.appendChild(_cdEl("div", "cd-name" + long, c.name)); holo.appendChild(kd); holo.appendChild(_cdEl("div", "cd-text", fx)); face.appendChild(holo);
    face.appendChild(_cdEl("i", "cd-emit l")); face.appendChild(_cdEl("i", "cd-emit r"));
    slab.appendChild(face); art.appendChild(slab);
    if (item) { s.classList.add("itemed"); const im = _cdEl("i", "cd-item"); im.style.backgroundImage = 'url("' + item + '")'; im.setAttribute("aria-hidden", "true"); art.appendChild(im); }
    s.appendChild(art);
    return s;
}
function _cdBtn(label, sub, col, fn, disabled) {
    const b = _cdEl("button", "cd-btn"); b.style.setProperty("--c", col || "#19e6c1"); b.appendChild(_cdEl("span", "cd-bl", label)); if (sub) b.appendChild(_cdEl("span", "cd-bs", sub));
    if (disabled) b.disabled = true; else _cdClick(b, () => { fn(); cardsRender(true); }); return b;
}
// what can be done with a card of the collection: UNLOCK (two taps) while it is not yours, else TAKE INTO THE RUN or PUT IT BACK (gold, as the buttons that buy: a card taken into the run is lit gold, build 2026-11-01l);
// and under it, for a card kept for good or found this run, EQUIP NOW (build 2026-11-07rr: equipNowOpen, below)
function _cdCollectionActions(c) {
    const now = _cdEnergyNoSlots(c) ? [] : equipOwns(c.id) || equipIsFound(c.id) ? [_cdEquipNowBtn(c)] : [];
    if (typeof equipAllForGood === "function" && equipAllForGood()) return equipOwns(c.id) || equipIsFound(c.id) ? now : [_cdBtn("NOT YOURS YET", equipUnlockWhyNot(c.id), "#ffe733", () => {}, true)];   // (the new game: every card yours for good, no hand, nothing to unlock: js/cards.js equipAllForGood)
    if (!equipOwns(c.id)) {
        const why = equipUnlockWhyNot(c.id), armed = _cdArm && _cdArm.id === c.id && _cdNow() < _cdArm.until;
        return [_cdBtn(armed ? "TAP AGAIN TO UNLOCK" : "UNLOCK ◆" + EQUIP.unlockCost, why || (armed ? "◆" + EQUIP.unlockCost + " OF YOUR SHARDS, FOR GOOD" : "FOR GOOD, EVERY RUN"), "#ffe733", () => {
            if (_cdArm && _cdArm.id === c.id && _cdNow() < _cdArm.until) { _cdArm = null; equipUnlock(c.id); } else _cdArm = { id: c.id, until: _cdNow() + CARDS_ARM_MS };
        }, !!why)].concat(now);
    }
    const worn = equipWearers(c.id);
    if (equipInHand(c.id)) return [_cdBtn("IN YOUR HAND ✓", "PUT IT BACK" + (worn ? " · COMES OFF " + worn : ""), "#ffe733", () => equipHandRemove(c.id))].concat(now);
    const full = equipHand.length >= equipHandCap(); return [_cdBtn("TAKE INTO THE RUN", full ? "YOUR HAND IS FULL (" + EQUIP.startPick + ")" : "", "#ffe733", () => equipHandAdd(c.id), full)].concat(now);
}
// EQUIP NOW: on for a card you can wear now (in the hand or found), or one kept for good while the hand has room (it is taken into the run as it goes on)
function _cdEquipNowWhy(c) {
    if (c && c.kind === "energy") return typeof energySacrificeOn === "function" && energySacrificeOn() ? "IN YOUR STOCK" : energyCount(c.el) > 0 ? null : "NONE LEFT · ALL IN SLOTS";   // (an energy card: while you hold one of its element, js/energy.js; EVOLVING BY SACRIFICE: no slots, no EQUIP NOW, _cdEnergyNoSlots)
    return equipUsable(c.id) || equipNowTakes(c.id) ? null : equipOwns(c.id) ? "YOUR HAND IS FULL (" + EQUIP.startPick + ")" : "NOT YOURS YET";
}
function _cdEnergyNoSlots(c) { return !!c && c.kind === "energy" && typeof energySacrificeOn === "function" && energySacrificeOn(); }   // (EVOLVING BY SACRIFICE, js/energy.js: an energy card goes in no slot; it is your stock's, for the hand in a battle or to evolve a follower)
// who wears it, in the sheet's words: in the players' game its one wearer's name (js/cards.js equipOneEach), else how many wear it
function _cdWornBy(id, n) { const w = typeof equipOneEach === "function" && equipOneEach() ? equipWearer(id) : null; return w ? _cpWho(w) : n; }
function _cdEquipNowBtn(c) {
    const why = _cdEquipNowWhy(c), worn = equipWearers(c.id);
    const sub = why || (c.kind === "energy" ? "" : equipUsable(c.id) ? (worn ? "WORN BY " + _cdWornBy(c.id, worn) + (equipOneEach() ? " · MOVE IT TO ANOTHER" : " · PUT IT ON ANOTHER") : "PICK WHO WEARS IT") : "PICK WHO WEARS IT · IT GOES INTO YOUR HAND");   // (an energy card: EQUIP NOW alone, as under it in a pack's reveal; it goes into no hand)
    return _cdBtn("EQUIP NOW", sub, "#19e6c1", () => equipNowOpen(c.id), !!why);
}
function _cdStateOf(c) { return c.tacticId ? (tacticOwned(c.tacticId) > 0 ? "" : "locked") : equipOwns(c.id) ? (equipInHand(c.id) ? "hand" : "") : equipIsFound(c.id) ? "found" : "locked"; }
// the player's own cards (THE COLLECTION's OWNED view): those kept for good and those found this run; the hand is among them
function _cdOwnedCards() { return Object.values(equipCards()).filter(c => equipOwns(c.id) || equipIsFound(c.id)); }
// YOUR DECKS' CARDS IN THE COLLECTION (the owner, 2026-12-27: "whenever I go look at my collection, I could tap a card and it pulls up the information like it would in a battle"): the collection held
// only the EQUIP cards. In glass it holds the tactic cards too, CARDS or EQUIP by two buttons with the shop's own words (_CD_SHOP_KINDS), CARDS first. Not the banned ones (the Underground's)
let _cdCollKind = "tactic";
function _cdCollTactics() { return _cdGlassCards() ? _cdAllTactics() : []; }
function _cdAllTactics() { return typeof glassOn === "function" && glassOn() && !_cdOpts.start && typeof decksInGame === "function" && decksInGame() && typeof tacticCardOf === "function" ? tacticIds().filter(id => tacticIs(id) && (tacticOwned(id) > 0 || (!tacticBanned(id) && tacticFound(id)))).map(tacticCardOf).filter(Boolean) : []; }
function _cdCollCard(id) { return typeof equipPackCard === "function" ? equipPackCard(id) : equipCard(id); }
function _cdTacticHave(c) { const k = c.tacticId, own = tacticOwned(k), i = deckInUseIndex(), d = deckAt(i), n = d ? deckHas(d, deckKeyTactic(k)) : 0; return own ? "YOU OWN " + own + (n ? " \u00b7 " + n + " IN " + d.name : " \u00b7 NOT IN " + (d ? d.name : "YOUR DECK")) : "NOT YOURS YET \u00b7 IT COMES FROM PACKS AND THE CARD SHOP"; }

// ── a booster pack (Pack 1; Series 2 when it is on sale: js/cards.js EQUIP_PACKS): its button (two taps, as an unlock is) and what the last pack of it dealt ──
function _cdPackKinds(pack) { return "CARDS FOR YOUR DECKS"; }   // (no equipment cards in packs since 2026-12-23, js/cards.js equipPackPool: a pack's cards are its deck tactic cards, with its energy)
function _cdPackGuarantee(pack) { if (pack.energyOnly) return "ANY TWO ELEMENTS YOU HAVE FOUND";   /* (GLYPH's) */ if (pack.copies > 1) return "TWO OF EACH";   /* (DOUBLE EIGHT's pack: its 2-PACK) */ return "ONE " + equipRarityLabel({ rarity: pack.guaranteed.rarity }) + (pack.guaranteed.orHigher ? " OR BETTER" : ""); }   // (Pack 2's guarantee is "Precision or higher": js/cards.js)
function _cdPackCards(pack) { return pack.size * (pack.copies > 1 ? pack.copies : 1) + (pack.energy || 0); }   // (its cards: its own and its ENERGY CARDS, js/energy.js)
function _cdOffWord(m) { const k = shopOff(m); return k ? " (" + k + "% OFF)" : ""; }   // (after a price your standing with its company lowers: js/reputation.js)
function _cdPackSub(pack) { if (pack.energyOnly) return "◆" + packPrice(pack) + _cdOffWord(pack.maker) + " · " + pack.energy + " TWO IN ONE ENERGY CARDS, EACH PAYS AS EITHER OF ITS TWO ELEMENTS · A BOX: " + EQUIP_MARKET.box.packs + " PACKS FOR ◆" + shopBoxPrice(pack); return "◆" + packPrice(pack) + _cdOffWord(pack.maker) + " · " + (pack.energy ? pack.energy + " ENERGY CHIPS AND " : "") + pack.size + " " + _cdPackKinds(pack) + ", ALWAYS " + _cdPackGuarantee(pack) + (_cdForGood() ? " · YOURS FOR GOOD · A BOX: " : " · THEY ARE FOUND FOR THIS RUN · ◆" + EQUIP.unlockCost + " KEEPS ONE FOR GOOD · A BOX: ") + EQUIP_MARKET.box.packs + " PACKS FOR ◆" + shopBoxPrice(pack); }
function _cdPackLeaves(pack) { return shopShelfMakers()[0] === pack ? " · GONE AFTER YOUR NEXT BATTLE: " + shopShelfNext().name + " COMES IN" : ""; }   // (the shelf turns: js/cards.js SHOP_SHELF)
function _cdArmed(key) { return !!_cdArm && _cdArm.id === key && _cdNow() < _cdArm.until; }
function _cdTwoTaps(key, fn) { return () => { if (_cdArmed(key)) { _cdArm = null; fn(); } else _cdArm = { id: key, until: _cdNow() + CARDS_ARM_MS }; }; }   // (the first tap arms, the second does it: every price on the sheet)
function _cdRv(L, box) { return { pack: L.pack, ids: L.ids.slice(), fresh: L.fresh.slice(), energy: (L.energy || []).slice(), dupes: (L.dupes || []).slice(), box: box || null, shop: true }; }   // (a pack's deal, to reveal; shop: bought, so the opening offers another)
// where the shop's shelf shows this pack ({ x, y, w }, its middle), for the pack to fly up from: js/packopen.js; null off the glass shop's shelf
function _cdPackFrom(pack) { const el = typeof document !== "undefined" && document.querySelector ? document.querySelector('#cardsRoot .gs-pack[data-pack="' + pack.id + '"] .gs-foilpic:last-child') : null, r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth || r.width } : null; }
function _cdBuyPack(pack) { const from = _cdPackFrom(pack); if (equipPackOpen(undefined, pack) && equipPackLast) _cdReveal = Object.assign(_cdRv(equipPackLast), { from }); }   // (its cards come out of it: _cdRevealBox; its ENERGY CARDS with them)
function _cdBuyBox(pack) { const from = _cdPackFrom(pack), got = shopBoxOpen(pack); if (!got) return; const rv = got.map((L, i) => _cdRv(L, { i: i + 1, n: got.length, all: got })); rv[0].from = from; _cdReveal = rv.shift(); _cdRevealQueue = rv; }
/* THE NEW GAME'S WORDS (the owner, 2026-12-18: the screen that asks for three cards to bring along "shouldn't exist right now"): every card is yours for good, so no hand, no run to find a card for and no ◆ to keep one are named. */
function _cdAllSay(deckers) { return (deckers ? "EVERY CARD IN THE GAME · THEY COME FROM PACKS AND THE CARD SHOP" : "ALL THE GEAR IN THE GAME · IT COMES FROM YOUR SPONSORS' CHALLENGES"); }
function _cdForGood() { return typeof equipAllForGood === "function" && equipAllForGood(); }
function _cdNewTag() { return _cdForGood() ? "NEW · YOURS FOR GOOD" : "NEW · FOUND FOR THIS RUN"; }
function _cdDupTag(c) { return "DUPLICATE · +◆" + equipSellPrice(c) + " SHARDS (YOU HAVE IT)"; }   // (a card the collection already holds pays its sale value: js/cards.js equipPackOpen)
function _cdPackOpenBtn(pack, short) {   // its OPEN button (two taps); short: the glass shop's words
    const why = equipPackWhyNot(pack), key = pack === EQUIP_PACK ? "pack" : "pack:" + pack.id, armed = _cdArmed(key);
    return _cdBtn(armed ? "TAP AGAIN TO OPEN" : (short ? "OPEN ◆" : "OPEN A PACK ◆") + packPrice(pack), why || (armed ? "◆" + packPrice(pack) + " OF YOUR SHARDS · " + _cdPackCards(pack) + " CARDS" : _cdPackCards(pack) + " CARDS · " + (pack.energy ? pack.energy + " ENERGY · " : "") + _cdPackGuarantee(pack) + " AT LEAST"), "#ffe733", _cdTwoTaps(key, () => _cdBuyPack(pack)), !!why);
}
function _cdPackBoxBtn(pack, short) {   // ITS BOOSTER BOX (stage 2 of the card shop): six packs of it for five's price, two taps, opened one after another (each its own reveal; CONTINUE brings the next)
    const bkey = "box:" + pack.id, bwhy = shopBoxWhyNot(pack), bp = shopBoxPrice(pack), barmed = _cdArmed(bkey), n = EQUIP_MARKET.box.packs;
    const bb = _cdBtn(barmed ? "TAP AGAIN TO OPEN THE BOX" : short ? "BOX · " + n + " FOR " + EQUIP_MARKET.box.pays + " · ◆" + bp : "OPEN A BOX ◆" + bp, bwhy || (barmed ? "◆" + bp + " OF YOUR SHARDS · " + n + " PACKS, ONE AFTER ANOTHER" : n + " PACKS FOR THE PRICE OF " + EQUIP_MARKET.box.pays + " · ONE AFTER ANOTHER"), "#ffb347", _cdTwoTaps(bkey, () => _cdBuyBox(pack)), !!bwhy); bb.classList.add("cd-boxbtn"); return bb;
}
function _cdPackLast(pack, box) {   // what the last pack of it dealt, under it (nothing when the last pack was another)
    if (!(equipPackLast && (equipPackLast.pack || EQUIP_PACK.id) === pack.id)) return;
    box.appendChild(_cdEl("div", "cd-note", "THE LAST PACK"));
    const row = _cdEl("div", "cd-row");
    // EQUIP NOW under each of them too (the owner, 2026-11-27: "after I see the cards, I'll click something and it'll go away. It'll go back to the shop menu and it'll show the pack, but it'll be under
    // the last pack menu. And all of those options, you can't equip them. So make it to where you can equip those energy cards and you can equip those item cards from that screen"): the reveal's own
    // button (_cdEquipNowBtn: the EQUIP NOW pop-out, or why not), so a card can still go on after the reveal is closed
    equipPackLast.ids.map(typeof equipPackCard === "function" ? equipPackCard : equipCard).filter(Boolean).forEach(c => { const s = _cdCard(c, "found");
        if (c.kind === "tactic") { s.appendChild(_cdEl("div", "cd-worn", "CARD · YOU OWN " + tacticOwned(c.tacticId) + " · FOR YOUR DECKS")); row.appendChild(s); return; }   // (step 5: a tactic card dealt, built into a deck on the DECKS tab)
        s.appendChild(_cdEl("div", "cd-worn", equipPackLast.fresh.indexOf(c.id) >= 0 ? _cdNewTag() : _cdDupTag(c))); s.appendChild(_cdEquipNowBtn(c)); row.appendChild(s); });
    for (const el of equipPackLast.energy || []) { const c = typeof energyCardOf === "function" ? energyCardOf(el, pack.maker || "") : null; if (!c) continue; const s = _cdCard(c, "found"); s.appendChild(_cdEl("div", "cd-worn", "ENERGY CHIP · YOU HOLD " + energyCount(el))); s.appendChild(_cdEquipNowBtn(c)); row.appendChild(s); }   // (its ENERGY CARDS: js/energy.js)
    box.appendChild(row);
}
function _cdPackBox(pack) {
    pack = pack || EQUIP_PACK;
    const box = _cdEl("div", "cd-pack");
    box.appendChild(_cdPackOpenBtn(pack)); box.appendChild(_cdPackBoxBtn(pack)); _cdPackLast(pack, box);
    return box;
}

// ── the screen: drawn once per change ──
// REDEEM A CODE (js/redeem.js; the owner, 2026-11-12: a code card feature, on the pack/card screen): a box to type a code in and a button; what it said stays under it
function _cdRedeemBox() {
    const box = _cdEl("div", "cd-redeem"), row = _cdEl("div", "cd-redeem-row"), inp = _cdEl("input", "cd-redeem-in");
    inp.type = "text"; inp.placeholder = "TYPE A CODE"; inp.maxLength = 32; inp.value = _cdCode; inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocapitalize", "none"); inp.setAttribute("autocorrect", "off"); inp.spellcheck = false; inp.setAttribute("aria-label", "Code");
    const go = () => { const r = typeof redeemTry === "function" ? redeemTry(_cdCode) : { ok: false, why: "CODES ARE NOT HERE" }; _cdCodeSay = { ok: r.ok, text: r.ok ? r.say : r.why }; if (r.ok) _cdCode = ""; };
    inp.addEventListener("input", () => { _cdCode = inp.value; });
    for (const t of ["keydown", "keyup", "keypress"]) inp.addEventListener(t, ev => { if (ev.key === "Escape") return; ev.stopPropagation(); if (t === "keydown" && ev.key === "Enter") { ev.preventDefault(); go(); cardsRender(true); } });   // (the game's keys stay out of the box; Escape still closes the sheet)
    inp.addEventListener("pointerdown", ev => ev.stopPropagation()); inp.addEventListener("click", ev => ev.stopPropagation());
    row.appendChild(inp); row.appendChild(_cdBtn("REDEEM", "", "#7be3ff", go)); box.appendChild(row);
    if (_cdCodeSay) box.appendChild(_cdEl("div", "cd-note cd-redeem-say " + (_cdCodeSay.ok ? "ok" : "no"), _cdCodeSay.text));
    return box;
}
// ── FIND AND FIT (above, at _cdFind): the search's words for a card, its match, the bar, and the hiding as you type ──
function cardSearchText(key) {   // a card's words, lower case: its name and words, its kind, rarity, element, class and type
    const c = typeof shopCard === "function" ? shopCard(key) : null; if (!c) return "";
    const kd = shopKind(key), parts = [c.name, c.text, kd === "equip" ? "equip" : kd === "tactic" ? "tactic" : kd === "energy" ? "energy" : "", c.rarity ? equipRarityLabel(c) : ""];
    const el = kd === "energy" ? deckKeyId(key) : kd === "tactic" ? c.el : typeof deckFitEquipEl === "function" ? deckFitEquipEl(c) : null;
    if (el && typeof energyLabel === "function") parts.push(energyLabel(el));
    if (kd === "tactic") { const id = deckKeyId(key), d = tacticDef(id); if (d) parts.push(d.fx || ""); if (d && d.role) parts.push(tacticRoleLabel(id)); if (c.ctype && TACTIC_TYPE_WORDS[c.ctype]) parts.push(TACTIC_TYPE_WORDS[c.ctype]); }
    else if (kd === "equip" && c.match && typeof roleLabel === "function") parts.push(roleLabel(c.match));
    return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").toLowerCase();
}
function cardSearchMatch(key, q) { const w = String(q || "").toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return true; const t = cardSearchText(key); return w.every(x => new RegExp("(^|[^a-z0-9])" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(t)); }   // (every word typed, at the start of a word anywhere in its words: "pois" finds POISONED, "mage" no longer every card that says "damage" (the card face's words, 2026-11-17iu))
// the bar: the box, ✕ to empty it, the count, and the FITS button (o: { q, set, fits, toggle, label, off: why it cannot be pressed, or "" })
function _cdFindBar(o) {
    const bar = _cdEl("div", "cd-deckbar cd-findbar"), inp = _cdEl("input", "cd-redeem-in cd-find-in");
    inp.type = "text"; inp.placeholder = "SEARCH · A NAME OR A WORD"; inp.maxLength = 40; inp.value = o.q || ""; inp.setAttribute("enterkeyhint", "search"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocapitalize", "none"); inp.setAttribute("autocorrect", "off"); inp.spellcheck = false; inp.setAttribute("aria-label", "Search the cards");
    inp.addEventListener("input", () => { o.set(inp.value); _cdFindApply(); });
    for (const t of ["keydown", "keyup", "keypress"]) inp.addEventListener(t, ev => { if (ev.key === "Escape") return; ev.stopPropagation(); if (t === "keydown" && ev.key === "Enter") { ev.preventDefault(); inp.blur(); } });   // (the game's keys stay out of the box; Enter puts the keyboard away)
    inp.addEventListener("pointerdown", ev => ev.stopPropagation()); inp.addEventListener("click", ev => ev.stopPropagation());
    const x = _cdEl("button", "cd-view cd-findx", "\u2715"); x.type = "button"; x.setAttribute("aria-label", "Empty the search"); _cdClick(x, () => { o.set(""); inp.value = ""; _cdFindApply(); });
    bar.appendChild(inp); bar.appendChild(x); bar.appendChild(_cdEl("span", "cd-dlab cd-findn", ""));
    const f = _cdEl("button", "cd-view cd-fits" + (o.fits ? " on" : ""), o.label); f.type = "button"; f.setAttribute("aria-pressed", o.fits ? "true" : "false");
    if (o.off) { f.disabled = true; f.title = o.off; } else _cdClick(f, () => { o.toggle(); _cdArm = null; cardsRender(true); });
    bar.appendChild(f);
    return bar;
}
// what FITS compared with, in a line under the bar while it is on
function _cdFitLine(d, what) {
    if (!d || !deckCount(d)) return _cdEl("div", "cd-worn cd-fitline", what + " IS EMPTY · EVERY CARD FITS IT");
    const els = deckElements(d).map(el => energyLabel(el));
    return _cdEl("div", "cd-worn cd-fitline", what + " · " + (els.length ? "ITS ELEMENT " + els.join(" & ") : "NO ELEMENT YET") + " · SHOWN: CARDS IT CAN PAY FOR THAT SHARE ITS ELEMENT OR WORK WITH ITS CARDS");
}
// as you type: each card that does not match hidden (not redrawn), and the count said
function _cdFindApply() {
    const root = typeof document !== "undefined" ? document.getElementById("cardsRoot") : null; if (!root || !root.querySelector) return;
    const inp = root.querySelector(".cd-find-in"); if (!inp) return;
    const q = inp.value || "", items = root.querySelectorAll(".cd-findable"); let shown = 0;
    Array.prototype.forEach.call(items, el => { const ok = cardSearchMatch(el.getAttribute("data-key"), q); el.style.display = ok ? "" : "none"; if (ok) shown++; });
    const n = root.querySelector(".cd-findn"); if (n) n.textContent = q.trim() ? (shown ? shown + " OF " + items.length + " MATCH" : "NONE MATCH") : items.length + (items.length === 1 ? " CARD" : " CARDS");
}
function _cdFitDeck() { return typeof decksInGame === "function" && decksInGame() && typeof deckAt === "function" ? deckAt(deckInUseIndex()) : null; }   // (the shop's: the deck in use; none outside the new game)
// ── THE CARD SHOP'S PANELS (docs/CARD-SHOP.md, stage 2): PACKS, SINGLES and SELL; the rules are js/cards.js shop* ──
const _CD_SHOP_TABS = [["packs", "PACKS"], ["singles", "SINGLES"], ["sell", "SELL"]], _CD_SHOP_KINDS = [["tactic", "CARDS"], ["equip", "GEAR"], ["energy", "ENERGY CHIPS"]];   /* (GEAR, the owner, 2026-12-29: "what we're gonna call the gear cards"; it read EQUIP and came first; ENERGY CHIPS AND CARDS, the owner, 2026-12-20: "DECK / ENERGY CHIPS / CARDS"; they read TACTIC and ENERGY) */
function _cdShopSub(k) {   // what each panel holds, in a line (the shop's tabs)
    if (k === "packs") return shopShelf().map(p => p.name).join(" · ") + " · BOXES";
    if (k === "singles") return "BUY ANY CARD · " + shopSinglesKeys().length + " ON SALE";
    return "YOUR CARDS · " + Math.round(EQUIP_MARKET.sell * 100) + "% OF A CARD'S VALUE";
}
// the KIND and RARITY filters over a list of keys; returns the keys they let through (a kind with none is passed over for one that has some). In parts, for the glass shop's toolbar too (_cdGsTools)
function _cdShopSort(keys) {   // the keys by kind, the kind shown, its rarities present
    const by = { equip: [], tactic: [], energy: [] }; for (const k of keys) { const kd = shopKind(k); if (by[kd]) by[kd].push(k); }
    if (!by[_cdShopKind].length) { const f = _CD_SHOP_KINDS.find(([k]) => by[k].length); if (f) _cdShopKind = f[0]; }
    const list = by[_cdShopKind], rs = _cdShopKind === "energy" ? [] : EQUIP_RARITIES.map(r => r.id).filter(r => list.some(k => (shopCard(k) || {}).rarity === r));
    if (_cdShopRar !== "all" && rs.indexOf(_cdShopRar) < 0) _cdShopRar = "all";
    return { by, list, rs };
}
function _cdKindBtn(k, t, n) {
    const b = _cdEl("button", "cd-view" + (_cdShopKind === k ? " on" : ""), t + " " + n); b.type = "button"; b.setAttribute("aria-pressed", _cdShopKind === k ? "true" : "false"); b.setAttribute("data-kind", k);
    if (!n) b.disabled = true; else _cdClick(b, () => { if (_cdShopKind !== k) { _cdShopKind = k; _cdShopRar = "all"; _cdArm = null; _cdBig = null; cardsRender(true); } }); return b;
}
function _cdRarBtns(bar, rs) {
    [["all", "ALL"]].concat(rs.map(r => [r, equipRarityLabel({ rarity: r })])).forEach(([r, t]) => { const b = _cdEl("button", "cd-sort" + (_cdShopRar === r ? " on" : ""), t); b.type = "button"; b.setAttribute("aria-pressed", _cdShopRar === r ? "true" : "false"); b.setAttribute("data-rarity", r);
        _cdClick(b, () => { if (_cdShopRar !== r) { _cdShopRar = r; _cdArm = null; cardsRender(true); } }); bar.appendChild(b); });
}
function _cdShopFind() { const D = _cdFitDeck(), inGame = typeof decksInGame === "function" && decksInGame(); return { D, bar: _cdFindBar({ q: _cdFind, set: q => { _cdFind = q; }, fits: _cdFits && !!D, toggle: () => { _cdFits = !_cdFits; }, label: "FITS MY DECK", off: D ? "" : inGame ? "NO DECK YET" : "NO DECKS HERE" }) }; }   // (FIND AND FIT: the box, and FITS MY DECK against the deck in use)
function _cdShopPass(list, D) { return list.filter(k => (_cdShopRar === "all" || (shopCard(k) || {}).rarity === _cdShopRar) && !(_cdFits && D && !deckFits(D, k))); }
function _cdShopFilter(body, keys) {
    const S = _cdShopSort(keys), bar = _cdEl("div", "cd-deckbar cd-shopbar"); bar.appendChild(_cdEl("span", "cd-dlab", "KIND"));
    _CD_SHOP_KINDS.forEach(([k, t]) => bar.appendChild(_cdKindBtn(k, t, S.by[k].length)));
    if (S.rs.length > 1) { bar.appendChild(_cdEl("span", "cd-dlab sep", "RARITY")); _cdRarBtns(bar, S.rs); }
    body.appendChild(bar);
    const F = _cdShopFind(); body.appendChild(F.bar);
    if (_cdFits && F.D) body.appendChild(_cdFitLine(F.D, "YOUR DECK IN USE, " + F.D.name));
    return _cdShopPass(S.list, F.D);
}
// a card of the shop: its face, then one slim row under it: what you hold (short) and its price tag, BUY ◆n or SELL +◆n (two taps); no tag in BROWSE. EASY TO SEE (the owner, 2026-12-06: "it's really
// hard to read the cards in the shop [...] consolidate the little buy icon"): the face lies flat here (no tilt), a tap on it opens THE BIG VIEW on it (_cdBigBox), the list it was in to step through.
function _cdShopHold(key, long) {   // what you hold of it, in a few words (long: the big view's whole line)
    const kd = shopKind(key), eq = kd === "equip", own = shopOwned(key), deck = shopInDecks(key), worn = eq && own ? equipWearers(key) : 0;
    if (eq) return (equipOwns(key) ? (long ? "YOURS FOR GOOD" : "YOURS") + (equipUsable(key) ? "" : long ? " · NOT IN THIS RUN" : "") : equipIsFound(key) ? "FOUND THIS RUN" : long ? "NOT YOURS YET" : "") + (worn ? " · WORN BY " + worn : "");
    return (kd === "energy" ? "YOU HOLD " : "YOU OWN ") + own + (deck ? " · " + deck + " IN A DECK" : "");
}
function _cdShopAct(key, mode, big) {   // its price tag (the grid) or its button (the big view): BUY or SELL, two taps, the same arming either way
    const kd = shopKind(key), eq = kd === "equip", own = shopOwned(key), worn = eq && own ? equipWearers(key) : 0;
    if (mode === "sell") {
        const p = shopSellPrice(key), why = shopSellWhyNot(key), k = "sell:" + key, armed = _cdArmed(k);
        const b = _cdBtn(armed ? "TAP AGAIN TO SELL" : "SELL +◆" + p, why || (armed ? "+◆" + p + " TO YOUR SHARDS" : eq ? (gearSold(key) ? "IT LEAVES YOUR COLLECTION" : "YOU CANNOT GET IT BACK") + (worn ? " · COMES OFF " + worn : "") : (shopSellable(key) < own ? shopSellable(key) + " NOT IN A DECK" : "ONE OF " + own)), "#ff8a5a", _cdTwoTaps(k, () => shopSell(key)), !!why);
        b.classList.add(big ? "cd-bigbtn" : "cd-price"); if (armed) b.classList.add("armed"); return b;
    }
    const v = shopPrice(key), why = shopBuyWhyNot(key), k = "buy:" + key, armed = _cdArmed(k);
    const b = _cdBtn(armed ? "TAP AGAIN TO BUY" : "BUY ◆" + v, why || (armed ? "◆" + v + " OF YOUR SHARDS" : eq ? (_cdForGood() ? "YOURS FOR GOOD" : equipOwns(key) ? "FOUND FOR THIS RUN" : "KEPT FOR GOOD, EVERY RUN") : kd === "energy" ? "ONE MORE FOR YOUR STOCK" : "ONE MORE FOR YOUR DECKS"), "#ffe733", _cdTwoTaps(k, () => { if (shopBuy(key)) newCardBought(key); }), !!why);
    b.classList.add(big ? "cd-bigbtn" : "cd-price"); if (armed) b.classList.add("armed"); return b;
}
function _cdShopSlab(key, sell, list, look) {
    const c = shopCard(key), kd = shopKind(key), eq = kd === "equip", s = _cdCard(c, eq && shopOwned(key) ? _cdStateOf(c) : ""), mode = look ? "look" : sell ? "sell" : "buy"; s.setAttribute("data-key", key); s.classList.add("cd-findable");
    if (!look && _cdGlassShop()) return _cdGsSlab(s, key, sell, list, mode);   // (THE CARD SHOP IN GLASS: the whole card a tap, a small price tag)
    const art = s.querySelector ? s.querySelector(".cd-art") : null;
    if (art && list) { art.classList.add("cd-tapbig"); art.setAttribute("role", "button"); art.setAttribute("aria-label", "SEE " + (c.name || "IT") + " BIG"); _cdClick(art, () => { const keys = list.filter(k => cardSearchMatch(k, _cdFind)); _cdBig = { keys, i: Math.max(0, keys.indexOf(key)), mode }; _cdArm = null; cardsRender(true); }); }   // (the big view steps through what the search shows)
    const row = _cdEl("div", "cd-tagrow"); row.appendChild(_cdEl("div", "cd-worn cd-shopline", _cdShopHold(key, false)));
    { const v = shopValue(key), dir = typeof marketArrow === "function" ? marketArrow(key, v) : 0;   // THE CARD MARKET: its price moved since your last visit (js/cardmarket.js)
      if (dir) { const m = _cdEl("div", "cd-mkt " + (dir > 0 ? "up" : "down"), (dir > 0 ? "▲ " : "▼ ") + "◆" + v + " · WAS ◆" + marketSeenPrice(key)); m.setAttribute("aria-label", "PRICE " + (dir > 0 ? "UP" : "DOWN") + " SINCE YOUR LAST VISIT"); s.appendChild(m); } }
    if (!look) row.appendChild(_cdShopAct(key, mode, false));
    s.appendChild(row);
    return s;
}
// THE BIG VIEW (the owner, 2026-12-06: "maybe have a big view where you can look at the cards one by one, in a large view"): over the sheet, the card big and flat in the middle, its words beside it in
// large type (its kind and rarity, its name, all it does, what you hold, its price), ◀ and ▶ (or a swipe) to the one before or after in the list it was opened from (round at the ends), n / m, ✕ to go
// back. From SINGLES its BUY, from SELL its SELL (two taps, as the grid's); from BROWSE no button, the price only. The look: the agent's, provisional.
function _cdBigBox() {
    const B = _cdBig, n = B.keys.length; if (!n) { _cdBig = null; return _cdEl("i"); }
    B.i = ((B.i % n) + n) % n; const key = B.keys[B.i], c = shopCard(key) || {}, kd = shopKind(key);
    const box = _cdEl("div", "cd-bigview"); box.style.setProperty("--c", _cdKindCol(c)); box.setAttribute("role", "dialog"); box.setAttribute("aria-label", (c.name || "CARD") + " · BIG VIEW");
    const top = _cdEl("div", "cd-bigtop"); top.appendChild(_cdEl("span", "cd-bign", (B.i + 1) + " / " + n));
    top.appendChild(_cdEl("span", "cd-bigmode", B.mode === "look" ? "BROWSE" : B.mode === "sell" ? "SELL" : "SINGLES"));
    const x = _cdEl("button", "cd-bigx", "✕ BACK"); x.type = "button"; _cdClick(x, () => { _cdBig = null; _cdArm = null; cardsRender(true); }); top.appendChild(x); box.appendChild(top);
    const step = d => { _cdBig.i += d; _cdArm = null; cardsRender(true); };
    const mid = _cdEl("div", "cd-bigmid");
    const arrow = (d, t) => { const a = _cdEl("button", "cd-bigarrow " + (d < 0 ? "prev" : "next"), t); a.type = "button"; a.setAttribute("aria-label", d < 0 ? "THE CARD BEFORE" : "THE NEXT CARD"); if (n < 2) a.disabled = true; else _cdClick(a, () => step(d)); return a; };
    mid.appendChild(arrow(-1, "◀"));
    const cw = _cdEl("div", "cd-bigcard"), slab = _cdCard(c, kd === "equip" && shopOwned(key) ? _cdStateOf(c) : ""); cw.appendChild(slab);
    let x0 = null; cw.addEventListener("pointerdown", e => { x0 = e.clientX; }); cw.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (n > 1 && Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); });   // (a swipe: left for the next)
    mid.appendChild(cw);
    const info = _cdEl("div", "cd-biginfo");
    info.appendChild(_cdEl("div", "cd-bigkind", (kd === "equip" ? "GEAR CARD" : kd === "tactic" ? "CARD" : "ENERGY CHIP") + (c.rarity ? " · " + equipRarityLabel(c) : "")));
    info.appendChild(_cdEl("div", "cd-bigname", c.name || ""));
    { const w = typeof cardInfoEl2 === "function" ? cardInfoEl2(c) : null; if (w) info.appendChild(w); else if (c.text) info.appendChild(_cdEl("div", "cd-bigtext", c.text)); }   // (THE CARD POP-OUT's words, js/cardinfo.js; what the card does is on its face)
    info.appendChild(_cdEl("div", "cd-bighold", _cdShopHold(key, true)));
    if (B.mode === "sell") info.appendChild(_cdShopAct(key, "sell", true));
    else if (B.mode === "buy") info.appendChild(_cdShopAct(key, "buy", true));
    else info.appendChild(_cdEl("div", "cd-bigprice", "◆" + shopPrice(key) + " IN SINGLES" + _cdOffWord(shopMaker(key))));
    mid.appendChild(info);
    mid.appendChild(arrow(1, "▶"));
    box.appendChild(mid);
    return box;
}
// the shop's body: in THE CARD SHOP sheet (the counter) the panel its tab shows; in the CARDS sheet's SHOP tab (no ?hexfloor) the three panels' buttons first, as the collection's SHOW
function _cdShopBody(body, sec, inSheet) {
    _cdMkVisit = true;   // (THE CARD MARKET: a visit to the shop; as the sheet closes the prices seen are kept, cardsClose)
    if (inSheet) {
        const bar = _cdEl("div", "cd-deckbar cd-shoptabs"); bar.appendChild(_cdEl("span", "cd-dlab", "SHOP"));
        _CD_SHOP_TABS.forEach(([k, t]) => { const b = _cdEl("button", "cd-view" + (_cdShopTab === k ? " on" : ""), t); b.type = "button"; b.setAttribute("aria-pressed", _cdShopTab === k ? "true" : "false"); b.setAttribute("data-shop", k); _cdClick(b, () => { if (_cdShopTab !== k) { _cdShopTab = k; _cdArm = null; _cdBig = null; cardsRender(true); } }); bar.appendChild(b); });
        body.appendChild(bar);
    }
    if (_cdGlassShop()) return _cdGsBody(body);   // THE CARD SHOP IN GLASS (below)
    if (_cdShopTab === "singles") {
        const keys = shopSinglesKeys();
        sec("SINGLES", "EVERY CARD IN THE GAME, ITS PRICE UNDER IT · TAP THE PRICE, THEN AGAIN TO BUY · TAP A CARD TO SEE IT BIG");
        const list = _cdShopFilter(body, keys), grid = _cdEl("div", "cd-grid cd-shop");
        list.forEach(k => grid.appendChild(_cdShopSlab(k, false, list)));
        body.appendChild(list.length ? grid : _cdEl("div", "cd-note", "NO CARDS ON SALE HERE"));
    } else if (_cdShopTab === "sell") {
        const keys = shopSellKeys();
        sec("SELL", "YOUR CARDS · EACH SELLS FOR " + Math.round(EQUIP_MARKET.sell * 100) + "% OF ITS VALUE · TAP THE PRICE, THEN AGAIN TO SELL · A CARD IN ONE OF YOUR DECKS MUST BE TAKEN OUT FIRST");
        if (!keys.length) { body.appendChild(_cdEl("div", "cd-note", "NOTHING TO SELL · YOUR CARDS COME FROM PACKS AND SINGLES")); return; }
        const list = _cdShopFilter(body, keys), grid = _cdEl("div", "cd-grid cd-shop");
        list.forEach(k => grid.appendChild(_cdShopSlab(k, true, list)));
        body.appendChild(list.length ? grid : _cdEl("div", "cd-note", "NOTHING OF THIS KIND TO SELL"));
    } else {
        // the booster packs (a pack not on sale, one without its price or odds, is not shown; a locked one is, its buttons saying when it opens), each with its box
        for (const pack of shopShelf()) { sec("BOOSTER PACK · " + pack.name, _cdPackSub(pack) + _cdPackLeaves(pack)); body.appendChild(_cdPackBox(pack)); }
        const lp = equipPackLast ? equipPackById(equipPackLast.pack) || EQUIP_PACK : null; if (lp && shopShelf().indexOf(lp) < 0) { const last = _cdEl("div", "cd-pack"); _cdPackLast(lp, last); body.appendChild(last); }   // (its company off the shelf by now)
        if (inSheet) { sec("REDEEM A CODE", "TYPE A CODE AND TAP REDEEM"); body.appendChild(_cdRedeemBox()); }   // (on the hexagon floor it is on the CARDS sheet's collection)
    }
}

// ── THE CARD SHOP IN GLASS (docs/CARD-SHOP.md §5; the owner, 2026-12-21: "update the card shop screen to reflect the new glass layout, and also make heavy edits to the card shop to where it's
// more streamlined and contemporary"; the picks "Storefront", "Merge into SINGLES" (BROWSE gone, everywhere), "Tap card, then BUY", the keeper "Small, with lines"; the drafts design/shop/glass/
// approved: "Build it", the row under the packs "Today's movers", YOUR CARDS "Keep it"). In the 3D game (glassOn) the counter's sheet is a storefront in clear glass:
//   PACKS     each pack a big glass tile (its foil pack, its cards, OPEN ◆n and its BOX, two taps each, as before), YOUR CARDS beside them, TODAY'S MOVERS under them (cardShopMovers: the cards
//             trading furthest from their usual price; a tap opens one in SINGLES), what the last pack dealt under that.
//   SINGLES   a toolbar (the search, the kinds, FILTER ▾ holding the rarities and FITS MY DECK) over a grid of cards, each with a small price tag; a tap on a card opens it in the pane beside the
//   and SELL  grid: what you hold, its price's move, its one BUY or SELL (two taps), ◀ ▶ through the list.
//   THE STOCKER  small in a corner, its picture the counter's own (the prop's sprite), a line that changes with the tab and each visit (_cdGsLine).
// ?glass=off and the 2D frame keep the sheet as it was. The rules are the same (js/cards.js shop*). The look, the lines, the pack tiles' colours and the movers' rule are the agent's, provisional.
let _cdGsFilter = false, _cdGsVisit = 0;   // (the FILTER drawer open; the visits, for the Stocker's line)
function _cdGlassShop() { return !!_cdOpts.shop && typeof glassOn === "function" && glassOn(); }
function _cdGsPane(cls, k) { const p = _cdEl("div", "gs-pane " + cls); if (k) p.style.setProperty("--k", k); return p; }
// TODAY'S MOVERS: the cards on sale trading furthest from their usual price (js/cards.js shopUsualValue; THE CARD MARKET: only the cards used in battles move), the furthest first; [{ key, v, b, d }]
function cardShopMovers(n) {
    const out = []; if (typeof shopSinglesKeys !== "function") return out;
    for (const k of shopSinglesKeys()) { const b = shopUsualValue(k), v = shopValue(k); if (b > 0 && v > 0 && v !== b) out.push({ key: k, v, b, d: (v - b) / b }); }
    out.sort((x, y) => Math.abs(y.d) - Math.abs(x.d) || (x.key < y.key ? -1 : 1)); return out.slice(0, n || 5);
}
// THE STOCKER'S LINE: by the tab, one after another with each visit (the agent's words, provisional; the numbers the game's)
function _cdGsLine() {
    const pct = Math.round(EQUIP_MARKET.sell * 100), B = EQUIP_MARKET.box;
    const L = { packs: ["NEW STOCK! MIND THE TOWER, MIND THE TOWER\u2014", "A BOX IS " + B.packs + " PACKS FOR THE PRICE OF " + B.pays + "! I'M PRACTICALLY GIVING THEM AWAY!", "FRESH PACKS! EVERY ONE SEALED. MOSTLY SEALED."],
        singles: ["ANY CARD YOU LIKE! I THINK IT'S HERE. SOMEWHERE.", "PRICES MOVE WHEN CARDS WIN! I CAN'T KEEP UP!", "GEAR? THE COMPANIES HAND THAT OUT NOW! FINISH THEIR CHALLENGES!"],
        sell: ["SELLING? " + pct + "% OF ITS PRICE. NO HAGGLING, I'M BUSY!", "CARDS IN A DECK STAY IN THE DECK! TAKE THEM OUT FIRST!", "I'LL TAKE IT! WHERE DO I PUT IT? I'LL FIND SOMEWHERE."] }[_cdShopTab] || [""];
    return L[_cdGsVisit % L.length];
}
function _cdGsKeeper() {
    const k = _cdGsPane("gs-keeper", "#ff7ab8"), pic = _cdEl("div", "gs-stocker"), A = typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.giftshop, c = A && A.cells.stocker;
    if (c && typeof imgSrc === "function") { const z = 1.4; pic.style.cssText = "width:" + Math.round(c.w * z) + "px;height:" + Math.round(c.h * z) + "px;background-image:url(" + imgSrc("img/props/giftshop.png") + ");background-size:" + Math.round(A.sheet[0] * z) + "px " + Math.round(A.sheet[1] * z) + "px;background-position:-" + Math.round(c.x * z) + "px -" + Math.round(c.y * z) + "px"; }
    k.appendChild(pic); const t = _cdEl("div", "gs-say"); t.appendChild(_cdEl("div", "gs-kicker", "THE STOCKER")); t.appendChild(_cdEl("div", "gs-line", _cdGsLine())); k.appendChild(t);
    return k;
}
function _cdGsBody(body) {
    body.classList.add("gs-body");
    if (_cdShopTab !== "singles" && _cdShopTab !== "sell") return _cdGsPacks(body);
    const sell = _cdShopTab === "sell", keys = sell ? shopSellKeys() : shopSinglesKeys(), mode = sell ? "sell" : "buy";
    const main = _cdEl("div", "gs-main"), side = _cdEl("div", "gs-side"); body.classList.add("gs-split"); body.appendChild(main); body.appendChild(side);
    if (!keys.length) main.appendChild(_cdEl("div", "cd-note", sell ? "NOTHING TO SELL · YOUR CARDS COME FROM PACKS AND SINGLES" : "NO CARDS ON SALE HERE"));
    else {
        const list = _cdGsTools(main, keys), grid = _cdEl("div", "cd-grid cd-shop gs-grid");
        list.forEach(k => grid.appendChild(_cdShopSlab(k, sell, list)));
        main.appendChild(list.length ? grid : _cdEl("div", "cd-note", sell ? "NOTHING OF THIS KIND TO SELL" : "NO CARDS ON SALE HERE"));
    }
    side.appendChild(_cdGsDetail(mode)); side.appendChild(_cdGsKeeper());
}
// the toolbar: the search, the kinds, FILTER ▾ (its drawer: the rarities and FITS MY DECK); returns the keys let through
function _cdGsTools(main, keys) {
    const S = _cdShopSort(keys), F = _cdShopFind(), bar = _cdEl("div", "gs-tools cd-shopbar"), fits = F.bar.querySelector(".cd-fits"); if (fits) fits.remove();
    bar.appendChild(F.bar);
    const seg = _cdEl("div", "gs-seg"); _CD_SHOP_KINDS.forEach(([k, t]) => seg.appendChild(_cdKindBtn(k, t, S.by[k].length))); bar.appendChild(seg);
    const nOn = (_cdShopRar !== "all" ? 1 : 0) + (_cdFits && F.D ? 1 : 0), f = _cdEl("button", "cd-view gs-filter" + (_cdGsFilter ? " open" : "") + (nOn ? " on" : ""), "FILTER" + (nOn ? " · " + nOn : "") + (_cdGsFilter ? " \u25b4" : " \u25be"));
    f.type = "button"; f.setAttribute("aria-expanded", _cdGsFilter ? "true" : "false"); _cdClick(f, () => { _cdGsFilter = !_cdGsFilter; cardsRender(true); }); bar.appendChild(f);
    main.appendChild(bar);
    if (_cdGsFilter) {
        const dr = _cdEl("div", "gs-drawer cd-shopbar");
        if (S.rs.length > 1) { dr.appendChild(_cdEl("span", "cd-dlab", "RARITY")); _cdRarBtns(dr, S.rs); }
        if (fits) { dr.appendChild(_cdEl("span", "cd-dlab sep", "DECK")); dr.appendChild(fits); }
        main.appendChild(dr);
    }
    if (_cdFits && F.D) main.appendChild(_cdFitLine(F.D, "YOUR DECK IN USE, " + F.D.name));
    if (_cdShopTab === "singles" && _cdShopKind === "equip" && gearEarned()) main.appendChild(_cdEl("div", "gs-gearsay", "THE REST OF THE GEAR COMES FROM YOUR SPONSOR'S CHALLENGES \u00b7 PICK A SPONSOR ON YOUR DECK"));   // (js/gear.js)
    return _cdShopPass(S.list, F.D);
}
// a card in the glass grid: the whole card a tap (it opens in the pane), a small price tag on it (▲ ▼: its price since your last visit), a word on what you hold
function _cdGsSlab(s, key, sell, list, mode) {
    const c = shopCard(key) || {}, kd = shopKind(key); s.classList.add("gs-slab"); s.setAttribute("role", "button"); s.setAttribute("aria-label", "SEE " + (c.name || "IT") + " BIG");
    if (_cdBig && _cdBig.keys[_cdBig.i] === key) s.classList.add("gs-on");
    if (list) _cdClick(s, () => { const keys = list.filter(k => cardSearchMatch(k, _cdFind)); _cdBig = { keys, i: Math.max(0, keys.indexOf(key)), mode }; _cdArm = null; cardsRender(true); });
    const v = sell ? shopSellPrice(key) : shopPrice(key), dir = !sell && typeof marketArrow === "function" ? marketArrow(key, shopValue(key)) : 0, off = sell ? 0 : shopOff(shopMaker(key));   // (off: what your standing with its company takes off, js/reputation.js; the arrow is the market's)
    s.appendChild(_cdEl("div", "gs-tag" + (sell ? " sell" : "") + (dir > 0 ? " up" : dir < 0 ? " down" : ""), (sell ? "SELL ◆" : "◆") + v + (dir > 0 ? " \u25b2" : dir < 0 ? " \u25bc" : ""))); if (off) s.lastChild.appendChild(_cdEl("small", "gs-off", "\u2212" + off + "%"));
    const own = shopOwned(key), spare = shopSellable(key);
    const note = sell ? (shopSellWhyNot(key) ? (spare < 1 && own > 0 ? "IN A DECK" : "KEPT") : spare < own ? spare + " TO SPARE" : "")
        : kd === "equip" ? (equipUsable(key) ? "YOURS" : "") : own ? (kd === "energy" ? "YOU HOLD " : "YOU OWN ") + own : "";
    if (note) s.appendChild(_cdEl("div", "gs-note", note));
    return s;
}
// the pane beside the grid: the card tapped, big, with what you hold, its price's move and its one button (two taps); ◀ ▶ through the list it was opened from; ✕ to close it
function _cdGsDetail(mode) {
    const pane = _cdGsPane("gs-detail", mode === "sell" ? "#6dffb0" : "#ffe95c"), B = _cdBig;
    if (B && mode === "sell") B.keys = B.keys.filter(k => shopOwned(k) > 0);   // (a card sold to the last goes from the list it steps through)
    if (!B || !B.keys.length) { _cdBig = null; pane.classList.add("empty"); pane.appendChild(_cdEl("div", "gs-hint", mode === "sell" ? "TAP ONE OF YOUR CARDS TO SEE IT BIG AND SELL IT" : "TAP A CARD TO SEE IT BIG AND BUY IT")); return pane; }
    const n = B.keys.length; B.i = ((B.i % n) + n) % n; const key = B.keys[B.i], c = shopCard(key) || {}, kd = shopKind(key);
    pane.setAttribute("data-key", key);
    const top = _cdEl("div", "gs-dtop"), step = d => { _cdBig.i += d; _cdArm = null; cardsRender(true); };
    const arrow = (d, t) => { const a = _cdEl("button", "gs-arrow " + (d < 0 ? "prev" : "next"), t); a.type = "button"; a.setAttribute("aria-label", d < 0 ? "THE CARD BEFORE" : "THE NEXT CARD"); if (n < 2) a.disabled = true; else _cdClick(a, () => step(d)); return a; };
    top.appendChild(arrow(-1, "\u25c0")); top.appendChild(_cdEl("span", "gs-dn", (B.i + 1) + " / " + n)); top.appendChild(arrow(1, "\u25b6"));
    const x = _cdEl("button", "gs-dx", "\u2715"); x.type = "button"; x.setAttribute("aria-label", "CLOSE THE CARD"); _cdClick(x, () => { _cdBig = null; _cdArm = null; cardsRender(true); }); top.appendChild(x);
    pane.appendChild(top);
    const cw = _cdEl("div", "gs-bigcard"); cw.appendChild(_cdCard(c, kd === "equip" && shopOwned(key) ? _cdStateOf(c) : ""));
    let x0 = null; cw.addEventListener("pointerdown", e => { x0 = e.clientX; }); cw.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (n > 1 && Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); });   // (a swipe: left for the next)
    const mid = _cdEl("div", "gs-mid"); mid.setAttribute("data-keep", "mid:" + key); pane.appendChild(mid); mid.appendChild(cw);   // (the card and its words scroll; the buttons under them stay in sight)
    { const w = typeof cardInfoEl2 === "function" ? cardInfoEl2(c) : null; if (w) mid.appendChild(w); }   // (THE CARD POP-OUT's words, js/cardinfo.js)
    mid.appendChild(_cdEl("div", "gs-hold", _cdShopHold(key, true)));
    const v = shopValue(key), b = shopUsualValue(key), dir = typeof marketArrow === "function" ? marketArrow(key, v) : 0;
    if (dir) mid.appendChild(_cdEl("div", "gs-move " + (dir > 0 ? "up" : "down"), (dir > 0 ? "\u25b2 UP ◆" : "\u25bc DOWN ◆") + Math.abs(v - marketSeenPrice(key)) + " SINCE YOUR LAST VISIT"));
    else if (b > 0 && v !== b) mid.appendChild(_cdEl("div", "gs-move " + (v > b ? "up" : "down"), "TRADING AT ◆" + v + " · USUALLY ◆" + b));
    { const m = shopMaker(key), off = mode === "buy" ? shopOff(m) : 0; if (off) mid.appendChild(_cdEl("div", "gs-move rep", off + "% OFF · YOU ARE LEVEL " + repLevel(m) + " WITH " + CARD_MAKERS[m].name.toUpperCase())); }
    const act = _cdShopAct(key, mode, true); act.classList.add("gs-buy"); if (mode === "sell") act.classList.add("sell"); { const foot = _cdEl("div", "nc-foot"), got = mode === "buy" ? newCardBoughtBox(key) : null; if (got) foot.appendChild(got); foot.appendChild(act); pane.appendChild(foot); }   // (kept in sight under the card's words; just bought: INSERT NOW or EQUIP NOW, EDIT DECK, js/newcards.js)
    return pane;
}
// PACKS: the pack tiles and YOUR CARDS, then TODAY'S MOVERS and the Stocker, then what the last pack dealt
function _cdGsPacks(body) {
    body.classList.add("gs-front");
    const top = _cdEl("div", "gs-top"); for (const pack of shopShelf()) top.appendChild(_cdGsPackTile(pack)); top.appendChild(_cdGsYours()); body.appendChild(top);
    const low = _cdEl("div", "gs-low"); low.appendChild(_cdGsMovers()); low.appendChild(_cdGsKeeper()); body.appendChild(low);
    if (equipPackLast) { const last = _cdGsPane("gs-last cd-pack"); _cdPackLast(equipPackById(equipPackLast.pack) || EQUIP_PACK, last); if (last.childNodes.length) body.appendChild(last); }   // (the last pack you opened, its company off the shelf by now or not)
}
const _CD_PACK_COL = { grudge: ["#ff6a24", "#2a1a14"], motherwall: ["#ffc861", "#46512c"], morewatt: ["#ff4fc0", "#3a1a78"], kelvin: ["#8fdcff", "#1a2836"], honeybane: ["#e8b84a", "#1f5a1c"], elsewhere: ["#a35bff", "#3a1a8a"], newpeak: ["#3fe0ae", "#006a4e"], glyph: ["#ffffff", "#17171b"], double8: ["#ffd21a", "#c8101a"] };   // (its light and its ground: its wrapper's)
function _cdGsPackTile(pack) {
    const col = _CD_PACK_COL[pack.id] || ["#20d8c8", "#0a6b78"], t = _cdGsPane("gs-pack", col[0]); t.style.setProperty("--k2", col[1]); t.setAttribute("data-pack", pack.id);
    const art = _cdEl("div", "gs-packart"); for (let i = 0; i < 2; i++) { const f = _cdEl("img", "gs-foilpic"); f.alt = ""; f.draggable = false; f.src = packSrc(pack.id); art.appendChild(f); } t.appendChild(art); packOpenWarm();   // (the foil pack itself, two of it: js/packopen.js; the owner, 2026-12-27: "put the foil packs in the shop")
    const info = _cdEl("div", "gs-packinfo");
    const off = shopShelfMakers()[0] === pack; info.appendChild(_cdEl("div", "gs-kicker" + (off ? " gs-off" : ""), off ? "GONE AFTER YOUR NEXT BATTLE" : pack.maker ? "BOOSTER PACK" : "ALWAYS ON SALE")); info.appendChild(_cdEl("div", "gs-packname", pack.name));
    info.appendChild(_cdEl("div", "gs-packline", pack.energyOnly ? pack.energy + " TWO IN ONE ENERGY CARDS" : pack.size * (pack.copies > 1 ? pack.copies : 1) + " CARDS" + (pack.energy ? " + " + pack.energy + " ENERGY" + (pack.maker && typeof cardMakerEls === "function" && cardMakerEls(pack.maker).length < 4 ? " · " + cardMakerEls(pack.maker).map(energyLabel).join(", ") : " CHIPS") : "")));   // (each line short enough for one line of a tile, four across)
    info.appendChild(_cdEl("div", "gs-packkinds", pack.energyOnly ? "EACH PAYS AS EITHER OF ITS TWO" : "ALWAYS " + _cdPackGuarantee(pack) + (_cdForGood() ? "" : " · FOUND FOR THIS RUN, ◆" + EQUIP.unlockCost + " KEEPS ONE FOR GOOD")));
    info.appendChild(_cdPackOpenBtn(pack, true)); info.appendChild(_cdPackBoxBtn(pack, true));
    t.appendChild(info); return t;
}
function _cdGsYours() {
    const p = _cdGsPane("gs-yours", "#7fd8ff"); let deck = 0, spare = 0, worth = 0;
    for (const k of shopSellKeys()) { deck += shopInDecks(k); if (!shopSellWhyNot(k)) { const n = shopSellable(k); spare += n; worth += n * shopSellPrice(k); } }
    p.appendChild(_cdEl("div", "gs-kicker", "YOUR CARDS"));
    [["CARDS IN YOUR DECKS", String(deck)], ["CARDS TO SPARE", String(spare)], ["WORTH IF SOLD", "◆" + worth], ["ON SALE IN SINGLES", String(shopSinglesKeys().length)]].forEach(([a, v]) => { const r = _cdEl("div", "gs-stat"); r.appendChild(_cdEl("span", null, a)); r.appendChild(_cdEl("b", null, v)); p.appendChild(r); });
    return p;
}
function _cdGsMovers() {
    const p = _cdGsPane("gs-movers", "#ffe95c"), head = _cdEl("div", "gs-mhead"), M = cardShopMovers(5);
    head.appendChild(_cdEl("div", "gs-title", "TODAY'S MOVERS")); head.appendChild(_cdEl("div", "gs-sub", "THE CARDS TRADING FURTHEST FROM THEIR USUAL PRICE · TAP ONE TO SEE IT"));
    const all = _cdEl("button", "cd-view gs-all", "ALL SINGLES \u25b8"); all.type = "button"; _cdClick(all, () => { _cdShopTab = "singles"; _cdArm = null; _cdBig = null; cardsRender(true); }); head.appendChild(all);
    p.appendChild(head);
    if (!M.length) { p.appendChild(_cdEl("div", "gs-hint", "NO PRICE HAS MOVED YET · A CARD'S PRICE RISES AS IT WINS IN CARD BATTLES AND FALLS AS IT LOSES")); return p; }
    const row = _cdEl("div", "gs-mrow");
    M.forEach(m => { const c = shopCard(m.key); if (!c) return; const w = _cdEl("div", "gs-mover"); w.setAttribute("data-key", m.key); w.setAttribute("role", "button"); w.setAttribute("aria-label", "SEE " + c.name);
        w.appendChild(_cdCard(c, "")); const t = _cdEl("div", "gs-mtag"); t.appendChild(_cdEl("span", "gs-tag", "◆" + shopPrice(m.key))); t.appendChild(_cdEl("span", "gs-dir " + (m.d > 0 ? "up" : "down"), (m.d > 0 ? "\u25b2 UP " : "\u25bc DOWN ") + Math.round(Math.abs(m.d) * 100) + "%")); w.appendChild(t);
        _cdClick(w, () => { const kd = shopKind(m.key), keys = shopSinglesKeys().filter(k => shopKind(k) === kd); _cdShopTab = "singles"; _cdShopKind = kd; _cdShopRar = "all"; _cdBig = { keys, i: Math.max(0, keys.indexOf(m.key)), mode: "buy" }; _cdArm = null; cardsRender(true); });
        row.appendChild(w); });
    p.appendChild(row); return p;
}

// ── THE COLLECTION: A FEATURED CARD OVER A RAIL OF MINI CARDS (ASKED 2026-11-01: "make it sortable by rarity or by the element ... the player can swipe through, and the card that is selected in the slider is
// revealed"; then, revised: "I want the cards at the bottom in the slider to be mini cards that the player can slide through, and the main card that would be in the middle of the slider is the card that is
// displayed at the top. When the card is selected, perhaps its description and card elements are labeled on the side of the card, and the card itself actually changes form and blows up the image and the
// rarity meters highlight").
//   THE RAIL     every card of the collection as a MINI CARD (its texture, its crystal or cube or item, its name, its rarity chip, a mark for in your hand or found), in a row the player slides through
//                (a native scroll, snapping each card to the middle); the one in the MIDDLE is the card selected. A tap on a mini card brings it to the middle; ◀ ▶, the wheel and the arrow keys step one.
//   THE STAGE    the selected card, at the top: the full card (js/cardsui.js _cdSlab), which CHANGES FORM as it arrives (it grows out of a mini card), its picture BLOWN UP (the crystal, cube or item scaled
//                up and kept so), its RARITY METER lighting up one segment after another and then glowing; beside it its parts LABELLED (name, kind, rarity with a large meter, effect, state) and its buttons.
//   SORT         by rarity (the rarest first) or by element (fire, toxic, electric, ice, flux, core, then the class cards, a Mage's auras by their element, the species cards, the Player cards), the lower rarity first within each.
//   SHOW         (build 2026-11-01l) OWNED, the player's own cards (kept for good, and found this run, marked ★), or ALL, every card in the game (the locked ones too, each unlockable from the stage as before).
//                With nothing owned, ALL is shown. A card taken into the run (kept for good and brought along) is LIT GOLD FROM BEHIND, on its mini card and on the stage: the gold of the buttons that buy.
// The view, the order and the card selected are kept while the sheet is open and between openings (_cdView, _cdSort, _cdSel). Sliding the rail redraws only the stage, never the rail under the finger.
let _cdSort = "rarity", _cdSel = null;
let _cdDetail = false, _cdCollFind = "";   // (THE COLLECTION GRID, glass, 2026-12-23: whether the side detail is up, and its search words; the grid opens with no card up front)
const CD_RAIL = { settle: 110, wheel: 60 };
const _CD_EL_ORDER = ["fire", "toxic", "electric", "ice", "flux", "core", "blossom", "water", "ground", "rock", "metal"], _CD_ROLE_ORDER = ["brawler", "sniper", "camper"];   // (BLOOM, the seventh, last: its cards since build 2026-11-09a)
const _CD_INFO_STATE = { hand: "IN YOUR HAND", found: "FOUND THIS RUN", locked: "LOCKED", "": "YOURS FOR GOOD" };
function _cdRarityIdx(c) { return EQUIP_RARITIES.findIndex(r => r.id === c.rarity); }
function _cdGroupIdx(c) { return c.kind === "element" ? _CD_EL_ORDER.indexOf(c.match) : c.kind === "class" ? 10 + _CD_ROLE_ORDER.indexOf(c.match) + (c.aura ? (1 + _CD_EL_ORDER.indexOf(c.aura.el)) / 10 : 0) : c.kind === "subclass" ? 20 + EQUIP_SUBCLASSES.findIndex(s => s.id === c.match) : c.kind === "ward" ? 8 + Math.max(0, _CD_EL_ORDER.indexOf(c.match)) / 10 : c.kind === "form" ? 30 : c.tacticId ? (c.el ? _CD_EL_ORDER.indexOf(c.el) : 35) : c.kind === "tactic" ? 35 : 40; }   // (a Mage's auras after its other cards, by their element; the Player cards last)
// the collection in the rail's order ("rarity" or "element")
function equipCollectionOrder(cards, by) {
    return cards.slice().sort((a, b) => by === "element" ? (_cdGroupIdx(a) - _cdGroupIdx(b) || _cdRarityIdx(a) - _cdRarityIdx(b) || a.name.localeCompare(b.name))
                                                         : (_cdRarityIdx(b) - _cdRarityIdx(a) || _cdGroupIdx(a) - _cdGroupIdx(b) || a.name.localeCompare(b.name)));
}
// a mini card on the rail (`tag` "span": a picture only, inside another button: EQUIP NOW's slots)
function _cdMini(c, tag) {
    const st = _cdStateOf(c), col = _cdKindCol(c), m = _cdEl(tag || "button", "cd-mini" + (st ? " " + st : "")); if (!tag) m.type = "button"; m._id = c.id; m.setAttribute("data-id", c.id); m.style.setProperty("--c", col);
    const tex = _cdEl("i", "cd-mtex"); if (typeof cardArtFaceClass === "function") cardArtMark(tex, cardArtFaceClass(c)); m.appendChild(tex);
    const gem = _cdEl("i", "cd-mgem"), item = typeof cardIconHas === "function" && cardIconHas(c.id) ? "" : typeof cardArtItemUrl === "function" ? cardArtItemUrl(c) : "";
    if (item) { gem.classList.add("item"); gem.style.backgroundImage = 'url("' + item + '")'; } else if (typeof cardArtObjectClass === "function") cardArtMark(gem, cardArtObjectClass(c, col), "gem");
    m.appendChild(gem); m.appendChild(_cdEl("span", "cd-mn", c.name)); m.appendChild(_cdChip(c, true));
    m.setAttribute("aria-label", c.name + " · " + equipKindLabel(c) + " · " + equipRarityLabel(c) + " · " + _CD_INFO_STATE[st]);
    return m;
}
// the stage's labels: what the card is, beside it
function _cdInfo(c) {
    const st = _cdStateOf(c), box = _cdEl("div", "cd-info"); box.style.setProperty("--c", _cdKindCol(c));
    const row = (k, v, cls) => { const r = _cdEl("div", "cd-irow" + (cls ? " " + cls : "")); r.appendChild(_cdEl("span", "cd-ik", k)); r.appendChild(typeof v === "string" ? _cdEl("span", "cd-iv", v) : v); box.appendChild(r); return r; };
    row("NAME", c.name, "nm");
    { const kd = row("KIND", equipKindLabel(c), "kd"), emb = typeof cardArtKindEmblemClass === "function" ? cardArtKindEmblemClass(c) : ""; if (emb) cardArtMark(kd.lastChild, emb, "emb"); }   // (a species card's emblem before its kind, as on its face)
    const n = equipRarityBars(c), meter = _cdEl("span", "cd-iv cd-imeter"); meter.setAttribute("role", "img"); meter.setAttribute("aria-label", "RARITY · " + equipRarityLabel(c) + " · " + n + " OF " + EQUIP_RARITIES.length);
    for (let i = 0; i < EQUIP_RARITIES.length; i++) { const seg = _cdEl("i", i < n ? "on" : ""); seg.style.setProperty("--i", String(i)); meter.appendChild(seg); }
    meter.appendChild(_cdEl("b", null, equipRarityLabel(c) + " · " + n + " OF " + EQUIP_RARITIES.length)); row("RARITY", meter, "rr");
    { const w = typeof cardInfoEl2 === "function" ? cardInfoEl2(c) : null; if (w) box.appendChild(w); else row("EFFECT", c.text || "NONE YET", "fx"); }   // (THE CARD POP-OUT's words, js/cardinfo.js; what the card does is on its face)
    const worn = st === "hand" || st === "found" || (st === "" && typeof equipAllForGood === "function" && equipAllForGood()) ? equipWearers(c.id) : 0; row("STATE", _CD_INFO_STATE[st] + (worn ? " · WORN BY " + _cdWornBy(c.id, worn) : ""), "sn");
    const acts = _cdEl("div", "cd-iacts"); _cdCollectionActions(c).forEach(b => acts.appendChild(b)); box.appendChild(acts);
    return box;
}
// the stage: the selected card in full, changing form as it arrives, and its labels
function _cdStageFill(stage, c) {
    if (!stage) return; stage.textContent = ""; if (!c) return;
    const card = _cdCard(c, _cdStateOf(c)); card.classList.add("feat"); stage.appendChild(card); stage.appendChild(_cdInfo(c));
}
function _cdRailIndex(rail) { return (rail && rail._minis || []).findIndex(m => m._id === _cdSel); }
// the rail's marks: the mini selected, where it is in the collection, the ends
function _cdRailMark(rail) {
    const minis = rail && rail._minis || [], i = _cdRailIndex(rail);
    minis.forEach((m, k) => { if (m.classList) m.classList.toggle("on", k === i); if (m.setAttribute) m.setAttribute("aria-selected", k === i ? "true" : "false"); });
    if (rail._pos) rail._pos.textContent = (i + 1) + " OF " + minis.length;
    if (rail._prev) rail._prev.disabled = i <= 0; if (rail._next) rail._next.disabled = i >= minis.length - 1;
}
// bring the selected mini to the rail's middle (smoothly, or at once)
function _cdRailCenter(rail, smooth) {
    const m = (rail && rail._minis || [])[_cdRailIndex(rail)]; if (!m || !Number.isFinite(m.offsetLeft) || !Number.isFinite(rail.clientWidth)) return;
    const x = m.offsetLeft + (m.offsetWidth || 0) / 2 - rail.clientWidth / 2;
    rail._seek = smooth ? _cdNow() : 0;
    if (smooth && typeof rail.scrollTo === "function") rail.scrollTo({ left: x, behavior: "smooth" }); else rail.scrollLeft = x;
}
// select a card of the rail: the stage shows it (only if it changed), the rail marks it and brings it to the middle
function _cdRailGo(rail, id, smooth) {
    if (!id) return false;
    const changed = _cdSel !== id; _cdSel = id;
    if (changed) _cdStageFill(rail._stage, equipCard(id));
    _cdRailMark(rail); _cdRailCenter(rail, smooth); return changed;
}
function _cdRailStep(rail, dir) { const minis = rail && rail._minis || [], i = _cdRailIndex(rail), j = Math.max(0, Math.min(minis.length - 1, i + dir)); return j !== i && minis[j] ? _cdRailGo(rail, minis[j]._id, true) : false; }
// the mini nearest the rail's middle
function _cdRailMiddle(rail) {
    const minis = rail && rail._minis || [], mid = (rail.scrollLeft || 0) + (rail.clientWidth || 0) / 2; let best = null, bd = Infinity;
    for (const m of minis) { const d = Math.abs((m.offsetLeft || 0) + (m.offsetWidth || 0) / 2 - mid); if (d < bd) { bd = d; best = m; } }
    return best;
}
// the rail's slide (the browser's own scroll: a finger, a trackpad), its settling on a card, the wheel and the keys
function _cdRailInput(rail) {
    let t = 0, acc = 0, raf = 0;
    rail.addEventListener("scroll", () => {
        if (!raf && typeof requestAnimationFrame === "function") raf = requestAnimationFrame(() => { raf = 0; const m = _cdRailMiddle(rail); (rail._minis || []).forEach(x => x.classList.toggle("mid", x === m)); });
        clearTimeout(t); t = setTimeout(() => {   // the slide has settled: the card in the middle is the one selected
            if (rail.isConnected === false) return;   // (a rail the sheet has drawn again since: its slide is over, and its middle is nobody's; build 2026-11-07rr)
            const m = _cdRailMiddle(rail); if (!m || m._id === _cdSel) return;
            if (rail._seek && _cdNow() - rail._seek < 900) return;   // (still on its way to a card it was sent to)
            _cdRailGo(rail, m._id, false);
        }, CD_RAIL.settle);
    }, { passive: true });
    rail.addEventListener("scrollend", () => { rail._seek = 0; });
    const takeOver = () => { rail._seek = 0; };   // (a finger on the rail takes over from a card it was sent to: its slide is followed at once)
    rail.addEventListener("pointerdown", takeOver, { passive: true }); rail.addEventListener("touchstart", takeOver, { passive: true });
    rail.addEventListener("wheel", ev => {
        if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;   // (a sideways swipe on a trackpad scrolls the rail itself)
        const dir = ev.deltaY > 0 ? 1 : -1, i = _cdRailIndex(rail), n = (rail._minis || []).length;
        if ((dir > 0 && i >= n - 1) || (dir < 0 && i <= 0)) { acc = 0; return; }   // (at an end the sheet scrolls on)
        ev.preventDefault(); acc += ev.deltaY;
        while (acc >= CD_RAIL.wheel) { acc -= CD_RAIL.wheel; _cdRailStep(rail, 1); } while (acc <= -CD_RAIL.wheel) { acc += CD_RAIL.wheel; _cdRailStep(rail, -1); }
    }, { passive: false });
    rail.addEventListener("keydown", ev => { if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { ev.preventDefault(); _cdRailStep(rail, ev.key === "ArrowRight" ? 1 : -1); } });
}
// THE COLLECTION: `list` the cards of the view shown ("owned" or "all"), with the counts of both for its buttons
function _cdDeckBox(list, view, nOwned, nAll, kinds) {
    const box = _cdEl("div", "cd-deckbox"), order = equipCollectionOrder(list, _cdSort), glass = _cdGlassCards();
    if (!glass && !order.some(c => c.id === _cdSel)) _cdSel = order.length ? order[0].id : null;
    if (glass && _cdDetail && !order.some(c => c.id === _cdSel)) _cdDetail = false;   // (the card up on the side left the view shown: back to the full grid)
    const bar = _cdEl("div", "cd-deckbar" + (kinds ? " kinds" : ""));
    if (kinds) [["tactic", "CARDS"], ["equip", "GEAR"]].forEach(([k, t]) => { const b = _cdEl("button", "cd-view cd-kindb" + (_cdCollKind === k ? " on" : ""), t); b.setAttribute("data-kind", k); b.setAttribute("aria-pressed", _cdCollKind === k ? "true" : "false"); _cdClick(b, () => { if (_cdCollKind !== k) { _cdCollKind = k; _cdDetail = false; cardsRender(true); } }); bar.appendChild(b); });
    bar.appendChild(_cdEl("span", "cd-dlab" + (kinds ? " sep" : ""), "SHOW"));
    [["owned", "OWNED " + nOwned, !nOwned], ["all", "ALL " + nAll, false]].forEach(([k, t, off]) => {
        const b = _cdEl("button", "cd-view" + (view === k ? " on" : ""), t); b.setAttribute("aria-pressed", view === k ? "true" : "false");
        if (off) b.disabled = true; else _cdClick(b, () => { if (view !== k) { _cdView = k; cardsRender(true); } }); bar.appendChild(b);
    });
    bar.appendChild(_cdEl("span", "cd-dlab sep", "SORT BY"));
    [["rarity", "RARITY"], ["element", "ELEMENT"]].forEach(([k, t]) => { const b = _cdEl("button", "cd-sort" + (_cdSort === k ? " on" : ""), t); b.setAttribute("aria-pressed", _cdSort === k ? "true" : "false"); _cdClick(b, () => { if (_cdSort !== k) { _cdSort = k; cardsRender(true); } }); bar.appendChild(b); });
    const pos = _cdEl("span", "cd-dpos"); bar.appendChild(pos); box.appendChild(bar);
    if (glass) return _cdCollGrid(box, order, pos, kinds);
    const stage = _cdEl("div", "cd-stage"); box.appendChild(stage);   // (nothing beside it: the hand's notch and the player's slots are gone from here, build 2026-11-01l)
    const rbox = _cdEl("div", "cd-railbox"), prev = _cdEl("button", "cd-rnav", "◀"), next = _cdEl("button", "cd-rnav", "▶"), rail = _cdEl("div", "cd-rail");
    prev.setAttribute("aria-label", "THE CARD BEFORE"); next.setAttribute("aria-label", "THE NEXT CARD"); rail.tabIndex = 0; rail.setAttribute("role", "listbox"); rail.setAttribute("aria-label", "THE COLLECTION · SLIDE THROUGH IT");
    rail._minis = []; rail._stage = stage; rail._pos = pos; rail._prev = prev; rail._next = next;
    order.forEach(c => { const m = _cdMini(c); _cdClick(m, () => _cdRailGo(rail, c.id, true)); rail.appendChild(m); rail._minis.push(m); });
    _cdClick(prev, () => _cdRailStep(rail, -1)); _cdClick(next, () => _cdRailStep(rail, 1));
    rbox.appendChild(prev); rbox.appendChild(rail); rbox.appendChild(next); box.appendChild(rbox);
    _cdRailInput(rail); _cdRailMark(rail); _cdStageFill(stage, equipCard(_cdSel));
    return box;
}

// THE COLLECTION GRID (the owner, 2026-12-23, correcting the polished stage: "I want it to where it's rich where you can see the cards whenever you open up that menu, see all your different
// cards, and it doesn't have a giant big card up front. Rather you click a card and it pulls it up on the side menu"): in glass the collection opens as a scrollable grid of every card of the
// view (its real face, small), SHOW / SORT BY / a search over it; no card is up front. A tap on a tile pulls that card up in a detail panel on the right (its face large, its labels and its
// buttons: _cdInfo, so UNLOCK / TAKE INTO THE RUN / EQUIP NOW are the same as the stage's were), the grid staying beside it, dimmed a little, the tile lit. Another tap swaps the panel,
// ◀ ▶ step through the view's order, ✕ puts it away and the grid takes the width back. The panel and the grid's place survive a redraw (an action's, the sheet's own), so a two-tap UNLOCK
// arms in place. There was no drag here to keep (the rail slid; the grid scrolls). ?glass=off and the 2D game keep the stage and rail above.
function _cdCollGrid(box, order, pos, kinds) {
    const wrap = _cdEl("div", "cd-collwrap" + (_cdDetail ? " has-detail" : "")), grid = _cdEl("div", "cd-collgrid"), side = _cdEl("aside", "cd-sidedetail");
    grid.setAttribute("data-keep", "collgrid"); grid.setAttribute("role", "listbox"); grid.setAttribute("aria-label", "THE COLLECTION · TAP A CARD TO SEE IT ON THE SIDE");
    side.setAttribute("aria-label", "THE CARD YOU TAPPED");
    const tiles = [];
    const say = () => { const shown = tiles.filter(t => t.style.display !== "none").length; pos.textContent = _cdCollFind.trim() ? shown + " OF " + order.length + " MATCH" : order.length + (order.length === 1 ? " CARD" : " CARDS") + (kinds ? "" : " · TAP ONE"); };
    const mark = () => tiles.forEach(t => { const on = _cdDetail && t._id === _cdSel; t.classList.toggle("on", on); t.setAttribute("aria-selected", on ? "true" : "false"); });
    const fill = () => {
        side.textContent = ""; const c = equipCard(_cdSel), i = order.findIndex(x => x.id === _cdSel); if (!c || i < 0) return;
        side.style.setProperty("--c", _cdKindCol(c));
        const top = _cdEl("div", "cd-sidetop"), prev = _cdEl("button", "cd-sidenav", "◀"), next = _cdEl("button", "cd-sidenav", "▶"), x = _cdEl("button", "cd-sidex", "✕ BACK");
        prev.type = next.type = x.type = "button"; prev.setAttribute("aria-label", "THE CARD BEFORE"); next.setAttribute("aria-label", "THE NEXT CARD");
        prev.disabled = i <= 0; next.disabled = i >= order.length - 1;
        _cdClick(prev, () => pick(order[i - 1].id)); _cdClick(next, () => pick(order[i + 1].id)); _cdClick(x, close);
        top.appendChild(prev); top.appendChild(_cdEl("span", "cd-siden", (i + 1) + " / " + order.length)); top.appendChild(next); top.appendChild(x); side.appendChild(top);
        const face = _cdEl("div", "cd-sideface"), card = _cdCard(c, _cdStateOf(c)); card.classList.add("feat"); face.appendChild(card); side.appendChild(face);
        const info = _cdInfo(c); side.appendChild(info);
        const acts = info.querySelector(".cd-iacts"); if (acts) side.appendChild(acts);   // (its buttons stick to the panel's foot, always in reach: game.html)
    };
    const pick = id => { if (!id) return; _cdSel = id; _cdDetail = true; _cdArm = null; wrap.classList.add("has-detail"); mark(); fill(); };
    const close = () => { _cdDetail = false; _cdArm = null; wrap.classList.remove("has-detail"); mark(); };
    order.forEach(c => {
        const st = _cdStateOf(c), worn = equipWearers(c.id), t = _cdEl("button", "cd-tile" + (st ? " " + st : ""));
        t.type = "button"; t._id = c.id; t.setAttribute("data-id", c.id); t.setAttribute("role", "option"); t.style.setProperty("--c", _cdKindCol(c));
        t.setAttribute("aria-label", c.name + " · " + equipKindLabel(c) + " · " + equipRarityLabel(c) + " · " + _CD_INFO_STATE[st]);
        t.appendChild(_cdCard(c, st));
        const ft = _cdEl("span", "cd-tilefoot"), ig = st === "locked" ? _cdGem("lock", "#b9c8e8", 12) : st === "found" ? _cdGem("star", "#ffd84a", 12) : "", fs = _cdEl("span", null, st === "hand" ? "IN HAND ✓" : st === "found" ? "FOUND" : c.tacticId ? (st === "locked" ? "NOT YOURS" : "\u00d7" + tacticOwned(c.tacticId)) : st === "locked" ? (_cdForGood() ? gearWhere(c.id) : "◆" + EQUIP.unlockCost) : worn ? "WORN BY " + worn : "YOURS");
        if (ig) fs.insertAdjacentHTML("afterbegin", ig); ft.appendChild(_cdEl("b", null, equipRarityLabel(c))); ft.appendChild(fs); t.appendChild(ft);   // (its rarity at the left, its state at the right with a lock: one line of both was cut)
        t._words = (c.name + " " + equipKindLabel(c) + " " + equipRarityLabel(c) + " " + (c.text || "") + (c.face && c.face.tag ? " " + c.face.tag : "")).toLowerCase();
        _cdClick(t, () => { if (c.tacticId) _cdLook(c.id, tiles.filter(x => x.style.display !== "none").map(x => x._id)); else pick(c.id); }); grid.appendChild(t); tiles.push(t);
    });
    grid.addEventListener("keydown", ev => {   // the arrow keys walk the grid (the tiles are buttons: Enter or Space taps the one focused)
        const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 0, ArrowUp: 0 }[ev.key]; if (d === undefined) return;
        const shown = tiles.filter(t => t.style.display !== "none"), i = shown.indexOf(document.activeElement); if (i < 0) return;
        let step = d;
        if (!step) { const cols = Math.max(1, Math.round(grid.clientWidth / 162)); step = (ev.key === "ArrowDown" ? cols : -cols); }
        const j = Math.max(0, Math.min(shown.length - 1, i + step)); if (shown[j]) { ev.preventDefault(); shown[j].focus(); }
    });
    // the search, in the bar beside SHOW / SORT BY: as you type, the tiles that do not match hide (the sheet is not redrawn, so the keyboard stays up)
    const bar = box.querySelector(".cd-deckbar"), inp = _cdEl("input", "cd-redeem-in cd-collfind");
    inp.type = "text"; inp.placeholder = "SEARCH YOUR CARDS"; inp.maxLength = 40; inp.value = _cdCollFind; inp.setAttribute("enterkeyhint", "search");
    inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocapitalize", "none"); inp.setAttribute("autocorrect", "off"); inp.spellcheck = false; inp.setAttribute("aria-label", "Search the collection");
    const apply = () => { const w = _cdCollFind.toLowerCase().split(/\s+/).filter(Boolean);
        tiles.forEach(t => { t.style.display = w.every(x => t._words.indexOf(x) >= 0) ? "" : "none"; }); say(); };
    inp.addEventListener("input", () => { _cdCollFind = inp.value; apply(); });
    for (const ty of ["keydown", "keyup", "keypress"]) inp.addEventListener(ty, ev => { if (ev.key === "Escape") return; ev.stopPropagation(); if (ty === "keydown" && ev.key === "Enter") { ev.preventDefault(); inp.blur(); } });
    inp.addEventListener("pointerdown", ev => ev.stopPropagation()); inp.addEventListener("click", ev => ev.stopPropagation());
    if (bar) bar.insertBefore(inp, pos);
    wrap.appendChild(grid); wrap.appendChild(side); box.appendChild(wrap);
    apply(); mark(); if (_cdDetail) fill();
    return box;
}

// ── THE TWO MENUS: CARDS (the collection) and SHOP (the packs, the market) ──
// THE GLASS GEMS on the card screens (js/icons.js; the owner, 2026-12-25: "Give me some juicier icons"), only where the sheet is in glass; which icon each has is the agent's, PROVISIONAL
const _CD_TAB_GEM = { cards: ["hand", "#5ff0ff"], shop: ["booster", "#ffb03a"], decks: ["deck", "#8fb4ff"], formations: ["squad", "#4dffa6"], options: ["core", "#19e6c1"], packs: ["booster", "#ffb03a"], singles: ["hand", "#5ff0ff"], sell: ["shard", "#ffcf3a"] };
function _cdInGlass() { return _cdGlassShop() || _cdGlassDeck() || _cdGlassCards(); }
function _cdGem(id, col, px) { return _cdInGlass() && typeof iconSVG === "function" ? iconSVG(id, col, px) : ""; }
function _cdTabWords(k, t) { const g = _CD_TAB_GEM[k], ig = g ? _cdGem(g[0], g[1], 20) : "", e = _cdEl("span", "cd-tl", t); if (ig) e.insertAdjacentHTML("afterbegin", ig); return e; }
// your shards at the head: the number, with the shard's gem in glass (a ◆ in the look before it)
function _cdShardsSay(el) { const n = typeof shardCount === "number" ? shardCount : 0, ig = _cdGem("shard", "#ffcf3a", 24), k = (ig ? "g" : "") + n; if (el._n === k) return; el._n = k; if (ig) el.innerHTML = ig + "<b>" + n + "</b>"; else el.textContent = "\u25c6 " + n; }
function _cdTabs(nOwned) {
    const bar = _cdEl("div", "cd-tabs"); bar.setAttribute("role", "tablist");
    if (_cdOpts.shop) {   // THE CARD SHOP's sheet (the counter): its three panels as its tabs
        _CD_SHOP_TABS.forEach(([k, t]) => { const b = _cdEl("button", "cd-tab" + (_cdShopTab === k ? " on" : "")); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", _cdShopTab === k ? "true" : "false"); b.setAttribute("data-shop", k);
            b.appendChild(_cdTabWords(k, t)); b.appendChild(_cdEl("small", null, _cdShopSub(k))); _cdClick(b, () => { if (_cdShopTab !== k) { _cdShopTab = k; _cdArm = null; _cdBig = null; cardsRender(true); } }); bar.appendChild(b); });
        return bar;
    }
    const tabs = [["cards", "CARDS", "THE COLLECTION · " + nOwned + " OWNED"]];
    if (!cardShopHere()) tabs.push(["shop", "SHOP", "PACKS · SINGLES · SELL"]);   // (on the hexagon floor the card shop's counter sells: docs/CARD-SHOP.md, stage 2)
    if (typeof decksInGame === "function" && decksInGame()) { const d = deckActive(); tabs.push(["decks", "DECKS", deckList().length + (deckList().length === 1 ? " DECK" : " DECKS") + " · IN USE: " + (d ? d.name : "NONE")]); }   // (THE DECK, js/decks.js: the decks a battle is dealt from)
    if (typeof formationsInGame === "function" && formationsInGame()) tabs.push(["formations", "FORMATIONS", "IN USE: " + FORMATIONS.names[formationInUse]]);   // (FORMATIONS, js/battleformations.js: who stands where when a fight begins)
    if (typeof cubeOptionsInGame === "function" && cubeOptionsInGame()) tabs.push(["options", typeof className === "function" ? className(playerClassKey) : "YOUR CLASS", "YOUR CUBE'S OPTIONS \u00b7 4 OF " + cubeOptionIds(playerClassKey).length + " BROUGHT"]);   // (THE CLASS SCREEN, js/cubeoptions.js: the four options the cube brings to a battle)
    tabs.forEach(([k, t, sub]) => {
        const b = _cdEl("button", "cd-tab" + (_cdTab === k ? " on" : "")); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", _cdTab === k ? "true" : "false");
        b.appendChild(_cdTabWords(k, t)); b.appendChild(_cdEl("small", null, sub));
        const open = () => { if (_cdTab !== k) { _cdTab = k; _cdArm = null; cardsRender(true); } };
        _cdClick(b, open); bar.appendChild(b);
        if (k === "shop" && typeof sqShopFace === "function" && sqShopFace()) bar.appendChild(_cdSqFace(open));   // (Side Quest's face beside SHOP, once he has given you his pack: below)
    });
    return bar;
}
// SIDE QUEST'S FACE BESIDE SHOP (build 2026-11-15f; the owner, 2026-11-15: "there's a little icon next to the shop button in the card screen that shows side quest"): once he has given you his pack in the
// Lounge (js/sidequest.js sqShopFace) he is the one who keeps you supplied with packs. A round button with his picture: the void walker facing you, the frame the dialogue box shows (js/sidequest.js
// sqPortrait), cut from his sheet by the page itself (the sheet's address from js/config.js imgSrc), centred on his core. A tap on it opens the SHOP, as the tab does.
function _cdSqFace(open) {
    const b = _cdEl("button", "cd-sqface"); b.type = "button"; b.title = "SIDE QUEST KEEPS YOU SUPPLIED WITH PACKS"; b.setAttribute("aria-label", b.title);
    if (typeof SQ_LOOK !== "undefined" && typeof imgSrc === "function") {
        const C = SQ_LOOK.cell, D = 46, k = 0.36, row = typeof _evoFacing === "function" && typeof _SQ_FRONT !== "undefined" ? _evoFacing(_SQ_FRONT) : 1, cx = SQ_LOOK.core[0], cy = SQ_LOOK.core[1];   // (D: the button's size in px; k: the sheet's scale in it)
        const pic = _cdEl("i"); pic.style.backgroundImage = "url(" + imgSrc(SQ_LOOK.sheet) + ")"; pic.style.backgroundSize = Math.round(16 * C * k) + "px " + Math.round(8 * C * k) + "px";   // (16 frames by 8 facings)
        pic.style.backgroundPosition = Math.round(D / 2 - cx * k) + "px " + Math.round(D / 2 - (row * C + cy) * k) + "px"; b.appendChild(pic);
    }
    _cdClick(b, open); return b;
}

// ── A PACK OPENED (build 2026-11-01l; the owner: "when a player opens a pack ... make a new transparent menu pop up where the cards come up out of the pack one by one to fill the screen in a straight row with
// the rarest card highlighted from the back, or illuminated from the back"): an overlay over the sheet (it shows through); the pack drops in, shakes and bursts, and its cards rise out of it one after another
// into a straight row across the screen (scaled to fill it), each tagged NEW or DUPLICATE with the shards it paid; the rarest (every card of the pack's highest rarity) is lit from behind once all are out.
// CONTINUE, a tap once they are all out, or Escape closes it. While it is up the sheet under it is not drawn again, so the reveal never starts over.
// THE PLAYERS' GAME OPENS A PACK BY HAND INSTEAD, since the owner's "Tear and flip" (2026-12-27): js/packopen.js, where packOpenCan. This row of cards is ?glass=off's, and a pack's that holds a card to EQUIP NOW.
const CD_REVEAL = { first: 0.85, gap: 0.5, rise: 0.75, slot: 250, space: 24 };   // seconds (the first card leaves the pack, the next one after, each card's rise) and the row's px (a card's place, the room between)
function _cdRevealBox(rv) {
    if (typeof packOpenCan === "function" && packOpenCan(rv)) return packOpenBox(rv);
    const pack = equipPackById(rv.pack) || EQUIP_PACK, cards = rv.ids.map(typeof equipPackCard === "function" ? equipPackCard : equipCard).filter(Boolean).concat((rv.energy || []).map(el => typeof energyCardOf === "function" ? energyCardOf(el, pack.maker || "") : null).filter(Boolean)), n = cards.length, step = CD_REVEAL.slot + CD_REVEAL.space;   // (its ENERGY CARDS after its own: js/energy.js; its TACTIC CARDS among its own, step 5: js/decks.js tacticCardOf)
    const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = Math.max.apply(null, cards.map(equipRarityBars).concat([0])), end = still ? 0 : CD_REVEAL.first + Math.max(0, n - 1) * CD_REVEAL.gap + CD_REVEAL.rise;
    const ov = _cdEl("div", "cr-overlay"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "A PACK OPENED");
    ov.style.setProperty("--n", String(n)); ov.style.setProperty("--end", end + "s"); ov.style.setProperty("--pc", pack === EQUIP_PACK ? "#ffe733" : pack.pool === "d8" ? "#ff5a3a" : "#b57bff");
    ov.appendChild(_cdEl("div", "cr-title", (rv.box ? "BOOSTER BOX · " + pack.name + " · PACK " + rv.box.i + " OF " + rv.box.n : pack === EQUIP_PACK ? "BOOSTER PACK" : "BOOSTER PACK · " + pack.name) + " · " + n + " CARDS"));
    const stage = _cdEl("div", "cr-stage"), row = _cdEl("div", "cr-row");
    cards.forEach((c, k) => {
        const rare = equipRarityBars(c) === top, at = (k - (n - 1) / 2) * step, fresh = rv.fresh.indexOf(c.id) >= 0;
        if (rare) { const b = _cdEl("i", "cr-back"); b.style.setProperty("--x", at + "px"); b.style.setProperty("--c", _cdKindCol(c)); stage.appendChild(b); }   // (the light behind the rarest, under the row)
        const slot = _cdEl("div", "cr-slot" + (rare ? " rarest" : "")); slot.style.setProperty("--k", String(k)); slot.style.setProperty("--fx", (-at) + "px"); slot.setAttribute("data-id", c.id);
        slot.appendChild(_cdCard(c, ""));
        // (an ENERGY CARD: nothing under it but EQUIP NOW since build 2026-11-13o, the owner: "the energy should just have an equip now and no need for the text below the icon. The toxic energy is enough. And
        // equip now goes below the card"; it was ENERGY CARD · YOU HOLD n. What it does is on EQUIP NOW's pop-out)
        if (c.kind === "tactic") { slot.appendChild(_cdEl("div", "cd-worn cr-tag new", "CARD · YOU OWN " + tacticOwned(c.tacticId))); slot.appendChild(_cdEl("div", "cd-worn cr-tag", "FOR YOUR DECKS · THE DECKS TAB")); row.appendChild(slot); return; }   // (a TACTIC CARD, step 5: owned for the run, built into a deck on the DECKS tab; nothing to wear)
        if (c.kind !== "energy") slot.appendChild(_cdEl("div", "cd-worn cr-tag" + (fresh ? " new" : ""), fresh ? _cdNewTag() : _cdDupTag(c)));
        if (_cdEnergyNoSlots(c)) { slot.appendChild(_cdEl("div", "cd-worn cr-tag new", "ENERGY CHIP · YOU HOLD " + energyCount(c.el))); slot.appendChild(_cdEl("div", "cd-worn cr-tag", "IN YOUR DECK FOR A BATTLE · OR GIVEN UP TO EVOLVE A FOLLOWER")); row.appendChild(slot); return; }   // (EVOLVING BY SACRIFICE: to your stock, no slot to put it in)
        {   // EQUIP NOW (build 2026-11-07rr), under each card: it opens over the reveal, which stays as it is (no redraw: the reveal never starts over). Under an ENERGY CARD too since build 2026-11-10d (the owner: "You also
            // need to be able to equip energy cards from the packs after you pull them"): the pop-out lists the followers with their energy slots (_ceEnergySlots)
            const why = _cdEquipNowWhy(c), eq = _cdEl("button", "cd-btn cr-eq"); eq.type = "button"; eq.style.setProperty("--c", "#19e6c1"); eq.appendChild(_cdEl("span", "cd-bl", "EQUIP NOW"));
            if (why) { eq.disabled = true; eq.appendChild(_cdEl("span", "cd-bs", why)); }
            if (c.kind === "energy") _cdClick(eq, () => { if (!_cdEquipNowWhy(c)) equipNowOpen(c.id); });   // (an energy card's button is brought up to date in place as cards go in: _cdRevealEnergyRefresh)
            else if (!why) _cdClick(eq, () => equipNowOpen(c.id));
            slot.appendChild(eq);
        }
        row.appendChild(slot);
    });
    stage.appendChild(row);
    const pk = _cdEl("div", "cr-pack"); pk.appendChild(_cdEl("i", "cr-flap")); pk.appendChild(_cdEl("span", "cr-pname", pack.name)); pk.appendChild(_cdEl("span", "cr-psub", n + " CARDS")); stage.appendChild(pk);
    ov.appendChild(stage);
    const go = _cdEl("button", "cr-go", _cdRevealQueue.length ? "NEXT PACK ▸ " + (_cdRevealQueue.length) + " MORE" : "CONTINUE ▸"); go.type = "button"; _cdClick(go, _cdRevealClose); ov.appendChild(go);
    const t0 = _cdNow(); _cdClick(ov, () => { if (_cdNow() - t0 >= end * 1000) _cdRevealClose(); });   // (a tap anywhere, once every card is out)
    try {   // fill the screen: the row scaled to the room it has, never past 1.25
        const W = (window.innerWidth || 1180) - 48, H = (window.innerHeight || 820) - 190, z = Math.max(0.4, Math.min(1.25, W / Math.max(1, n * CD_REVEAL.slot + (n - 1) * CD_REVEAL.space), H / 470));
        stage.style.zoom = String(Math.round(z * 100) / 100);
    } catch (e) { /* no window: the row at its own size */ }
    return ov;
}
function _cdRevealClose() { if (!_cdReveal) return; _cdReveal = null; if (typeof packOpenStop === "function") packOpenStop(); if (_cdRevealQueue.length) { _cdReveal = _cdRevealQueue.shift(); cardsRender(true); return; }   /* (a box: its next pack) */ if (_cdOpts && _cdOpts.found) { cardsClose(); return; } cardsRender(true); }   // (a pack found in a chest: back to the game)
// the reveal of the pack just opened (equipPackLast), shown from the world: a chest's (js/chests.js). The sheet opens with it, and CONTINUE closes both.
function cardsRevealFound() {
    if (typeof equipPackLast === "undefined" || !equipPackLast) return false;
    if (!cardsOpen({ found: true })) return false;
    _cdReveal = { pack: equipPackLast.pack, ids: equipPackLast.ids.slice(), fresh: equipPackLast.fresh.slice(), energy: (equipPackLast.energy || []).slice() }; cardsRender(true); return true;
}
function cardsRevealOpen() { return !!_cdReveal; }   // (is a pack's reveal up: the tests, and the Escape key)

function _cdSigNow() {
    const all = Object.keys(equipCards()), have = typeof shardCount === "number" ? shardCount : 0;
    const shopOn = !!_cdOpts.shop || (_cdTab === "shop" && !cardShopHere()), shopKeys = !shopOn || _cdShopTab === "packs" ? [] : _cdShopTab === "sell" ? shopSellKeys() : shopSinglesKeys();   // (THE CARD SHOP: what each card's button says can change with the shards)
    return [cardsPanelOpen, !!_cdOpts.start, !!_cdOpts.shop, _cdBig ? _cdBig.mode + _cdBig.i + "/" + _cdBig.keys.length : "", _cdShopTab, _cdShopKind, _cdShopRar, _cdRevealQueue.length, shopKeys.map(k => k + (_cdShopTab === "sell" ? shopSellable(k) + "/" + shopOwned(k) : (shopBuyWhyNot(k) ? 0 : 1) + "/" + shopOwned(k))).join(), shopOn ? equipPacksOnSale().map(p => shopBoxWhyNot(p) ? 0 : 1).join() : "", _cdTab, _cdView, !!_cdReveal, _cdDeckEdit, _cdDeckFull, typeof repPageOpen === "function" && repPageOpen(), typeof deckSig === "function" ? deckSig() : "", typeof formationSig === "function" ? formationSig() : "", typeof energyHeld === "function" ? energyHeld().map(el => el + energyCount(el)).join() : "", all.map(id => (equipOwns(id) ? "o" : have >= EQUIP.unlockCost ? "a" : "l") + (equipInHand(id) ? "h" : "") + (equipIsFound(id) ? "f" : "") + equipWearers(id)).join(), equipHand.join(), equipPlayer.join(),
        _cdArm && _cdNow() < _cdArm.until ? _cdArm.id : "", shopShelf().map(p => p.id + ":" + (equipPackWhyNot(p) || "")).join(";"), (_cdCodeSay ? _cdCodeSay.text : ""), equipPackLast ? (equipPackLast.pack || "") + ":" + equipPackLast.ids.join() + "/" + equipPackLast.fresh.join() : ""].join("|");
}
function cardsRender(force) {
    const root = document.getElementById("cardsRoot"); if (!root || !cardsPanelOpen) return;
    const sh = root.querySelector(".cd-sh-n"); if (sh) _cdShardsSay(sh);
    if (_cdReveal && !force && root.querySelector(".cr-overlay")) return;   // (a pack's cards are being revealed: the sheet under it waits, so the reveal never starts over)
    if (_cdGdDragging && !force) return;   // (a card is being dragged on the deck's sheet: never redrawn under the finger)
    const sg = _cdSigNow(); if (!force && sg === _cdSig && root.firstChild) return; _cdSig = sg;
    if (_cdTab === "shop" && cardShopHere()) _cdTab = "cards";   // (on the hexagon floor the CARDS sheet has no SHOP: the counter sells)
    const pane = _cdOpts.shop ? "shop:" + _cdShopTab : _cdTab === "shop" ? "shop:" + _cdShopTab : _cdTab;
    const keep = root._tab === pane && root.querySelector(".cd-body") ? root.querySelector(".cd-body").scrollTop : 0;   // (the place in the list, kept; a menu switched to starts at its top)
    const keepS = {}; if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll("[data-keep]"), e => { keepS[e.getAttribute("data-keep")] = e.scrollTop; });   // (the deck's sheet in glass: each pane's place in its list, kept)
    root.textContent = ""; if (root.classList) { root.classList.toggle("cd-gshop", _cdGlassShop()); root.classList.toggle("cd-gdeck", _cdGlassDeck()); root.classList.toggle("cd-gcards", _cdGlassCards()); root.classList.toggle("nc-marks", _ncMark.size > 0); }   // (THE CARD SHOP IN GLASS, THE DECK'S SHEET IN GLASS, THE CARD MENU IN GLASS: game.html)
    if (_cdOpts.vault && typeof bannedCavePage === "function") { root._tab = "vault"; root.appendChild(bannedCavePage()); return; }   // (THE BANNED CAVE's three cards, a page of their own: js/bannedcave.js)
    const owned = equipOwnedList().length, all = Object.values(equipCards()), start = !!_cdOpts.start, mine = _cdOwnedCards(), tac = _cdAllTactics(), tacMine = tac.filter(c => tacticOwned(c.tacticId) > 0);   // (tac: your decks' cards, counted on every tab: the DECKS tab said "0 OF 130 CARDS YOURS" with a deck full of them, 2027-01-01)
    const head = _cdEl("div", "cd-head"), tb = _cdEl("div", "cd-titlebox");
    { const t = _cdEl("div", "cd-title", _cdOpts.shop ? "THE CARD SHOP" : "CARDS"), ig = _cdGem("deck", "#8fb4ff", 30); if (ig) t.insertAdjacentHTML("afterbegin", ig); tb.appendChild(t); }
    tb.appendChild(_cdEl("div", "cd-summary", _cdOpts.shop ? "THE STOCKER'S COUNTER · BUY AND SELL"
        : (_cdForGood() ? (owned + tacMine.length) + " OF " + (all.length + tac.length) + " CARDS YOURS" : "HAND " + equipHand.length + (equipDev === "all" ? "" : " / " + EQUIP.startPick) + " · " + owned + " OF " + all.length + " UNLOCKED") + (equipFound.length ? " · " + equipFound.length + " FOUND" : "") + (equipDev ? " · TEST CARDS (?cards)" : ""))); head.appendChild(tb);
    const sb = _cdEl("div", "cd-shards"); { const n = _cdEl("div", "cd-sh-n"); _cdShardsSay(n); sb.appendChild(n); } sb.appendChild(_cdEl("div", "cd-sh-c", _cdOpts.shop ? "YOUR SHARDS · EVERYTHING HERE IS PAID IN SHARDS" : _cdForGood() ? "YOUR SHARDS" : "YOUR SHARDS · A CARD COSTS ◆" + EQUIP.unlockCost)); head.appendChild(sb);
    const x = _cdEl("button", "cd-close", start ? "START THE RUN ▸" : newCardBack() || "✕ CLOSE"); _cdClick(x, newCardLeave); head.appendChild(x); root.appendChild(head);
    root.appendChild(_cdTabs(mine.length + tacMine.length));
    const body = _cdEl("div", "cd-body " + (_cdOpts.shop ? "shop" : _cdTab));
    const sec = (t, sub) => { const h = _cdEl("div", "cd-sec", t); if (sub) h.appendChild(_cdEl("i", null, sub)); body.appendChild(h); };
    if (_cdOpts.shop) {
        _cdShopBody(body, sec, false);   // THE CARD SHOP (the counter): the panel its tab shows
    } else if (_cdTab === "shop") {
        _cdShopBody(body, sec, true);   // THE SHOP (no ?hexfloor): the same three panels, under their buttons
    } else if (_cdTab === "decks" && typeof deckList === "function") {
        _cdDecksBody(body, sec);
    } else if (_cdTab === "formations" && typeof formationsInGame === "function" && formationsInGame()) {
        formationsBody(body, sec, _cdEl, _cdBtn, _cdClick);
    } else if (_cdTab === "options" && typeof cubeOptionsInGame === "function" && cubeOptionsInGame()) {
        _cdOptionsBody(body, sec);
    } else {
        // THE CARDS: the collection (OWNED or ALL) on its stage and rail; a card taken into the run is lit gold
        if (start) body.appendChild(_cdEl("div", "cd-banner", "A NEW RUN · CHOOSE UP TO " + EQUIP.startPick + " CARDS TO TAKE WITH YOU, THEN START"));
        const kinds = tac.length > 0, deckers = kinds && _cdCollKind === "tactic", allK = deckers ? tac : all, mineK = deckers ? tacMine : mine;
        const view = _cdView === "owned" && mineK.length ? "owned" : "all";
        sec("THE COLLECTION", _cdGlassCards() ? (view === "owned" ? (_cdForGood() ? "YOUR CARDS, YOURS FOR GOOD" : "YOUR CARDS: KEPT FOR GOOD, AND FOUND THIS RUN (★) · LIT GOLD: TAKEN INTO THE RUN") : (_cdForGood() ? _cdAllSay(deckers) : "EVERY CARD IN THE GAME · UNLOCK ONE FOR GOOD FROM HERE · LIT GOLD: TAKEN INTO THE RUN")) + (deckers ? " · TAP A CARD TO SEE IT AS IN A BATTLE" : " · TAP A CARD AND IT COMES UP ON THE SIDE")
                                               : view === "owned" ? (_cdForGood() ? "YOUR CARDS, YOURS FOR GOOD" : "YOUR CARDS: KEPT FOR GOOD, AND FOUND THIS RUN (★) · LIT GOLD: TAKEN INTO THE RUN") + " · SLIDE THROUGH THEM: THE ONE IN THE MIDDLE IS SHOWN · ALL SHOWS EVERY CARD IN THE GAME"
                                               : (_cdForGood() ? _cdAllSay(deckers) : "EVERY CARD IN THE GAME · UNLOCK ONE FOR GOOD FROM HERE · LIT GOLD: TAKEN INTO THE RUN") + " · SLIDE THROUGH THEM: THE ONE IN THE MIDDLE IS SHOWN");
        if (allK.length) body.appendChild(_cdDeckBox(view === "owned" ? mineK : allK, view, mineK.length, allK.length, kinds));
        if (cardShopHere() && !start) { sec("REDEEM A CODE", _cdGlassCards() ? "" : "TYPE A CODE AND TAP REDEEM"); const h = body.lastChild, rb = _cdRedeemBox();
            if (_cdGlassCards()) { const bar = _cdEl("div", "cd-redeembar"); h.insertAdjacentHTML("afterbegin", _cdGem("star", "#ffd84a", 20)); if (h.firstChild !== h.lastChild) h.appendChild(h.firstChild); bar.appendChild(h); bar.appendChild(rb); body.appendChild(bar); } else body.appendChild(rb); }   // (on the hexagon floor it moved here from the SHOP, which is the counter's there: docs/CARD-SHOP.md, stage 2)
        if (all.length && typeof CARD_ICON_CREDIT !== "undefined") body.appendChild(_cdEl("i", "cd-credit", CARD_ICON_CREDIT));   // (the symbols' authors, as their licence asks: js/cardicons.js)
        else body.appendChild(_cdEl("div", "cd-note", "NO CARDS YET · THE FIRST ONES ARE STILL BEING DESIGNED"));
    }
    root.appendChild(body); body.scrollTop = keep; root._tab = pane;
    { const det = root.querySelector ? root.querySelector(".gs-detail") : null, b = root.querySelector ? root.querySelector(".cd-body") : null; if (det && b && b.clientHeight > 300) det.style.maxHeight = b.clientHeight + "px"; }   // (the shop's card beside the grid is never taller than the list: BUY in sight)
    if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll("[data-keep]"), e => { const k = e.getAttribute("data-keep"); if (k in keepS) e.scrollTop = keepS[k]; });
    _cdFindApply();   // (FIND AND FIT: what the search hides)
    const rl = root.querySelector && root.querySelector(".cd-rail"); if (rl && rl._minis) _cdRailCenter(rl, false);   // (now that it is on the page: the selected mini to the middle of the rail)
    if (_cdBig && (_cdOpts.shop || _cdTab === "shop") && _cdShopTab !== "packs") { if (!_cdGlassShop()) root.appendChild(_cdBigBox()); } else _cdBig = null;   // (in glass the card opened is in the pane beside the list)   // (THE BIG VIEW, over the shop's list)
    if (_cdInGlass() && typeof shardMarks === "function") shardMarks(root);   // (every ◆ of the sheet as the shard's own picture, js/icons.js)
    if (_cdReveal) root.appendChild(_cdRevealBox(_cdReveal)); root.classList.toggle("po-up", !!_cdReveal && packOpenUp());   // (a pack just opened: its cards come out of it, over the sheet)
}

// ── THE DECKS MENU (THE DECK, step 4 of the Instinct battles, build 2026-11-17fv; js/decks.js; docs/INSTINCT-BATTLES.md §9.5): the run's decks, the one a battle is dealt from, and a builder ──
// The list: each deck's name, its count of energy and tactic cards, USE THIS (the one in use says IN USE), EDIT, DELETE (never the last); NEW DECK while there is room. The builder: a row for each
// card the run owns (its energy by element from the stock, the tactic cards by name with their class and cost), IN DECK n · OWNED m, and − and + buttons; a deck naming more than is owned (energy
// spent since) says so, and a battle takes what is owned. The look: the sheet's own rows and buttons. The agent's, provisional.
// ── THE CLASS SCREEN (THE CUBE'S OPTIONS, js/cubeoptions.js; docs/INSTINCT-BATTLES.md §5d, §9.11; the owner, 2026-12-04: "the player gets to choose them [...] beforehand", "On the class screen",
// "Six, pick four"; build 2026-11-17gh): your class's six options as rows, by Instinct level: its name, its level and power cost, its words, and BRING or BROUGHT. A tap takes one out or puts one
// in; with four chosen a fifth is refused until one is taken out; with fewer, the places left are the lowest levels of the rest, shown as FILLS A PLACE. Not in a battle. The look is the DECKS
// menu's rows; the agent's, provisional.
let _cdOptSay = "";
function _cdOptionsBody(body, sec) {
    const cls = playerClassKey, all = cubeOptionIds(cls).slice().sort((a, b) => CUBE_OPTIONS[a].level - CUBE_OPTIONS[b].level), chosen = cubeOptionChosen(cls), brought = cubeLoadout(cls), busy = typeof cardBattleActive === "function" && cardBattleActive(), col = typeof classColour === "function" ? classColour(cls) : "#ffe733";
    { // THE CUBE IN ITS CLASS GEAR (the owner, 2026-12-05, of the class screen: "The cube in its class gear"): its 3D picture (js/cardfan.js _cfYouModel: its gear's sheet, turned to the side), the class's name and line
      const hd = _cdEl("div", "cd-dk on cd-cubehd"), cv = document.createElement("canvas"); cv.width = cv.height = 192; cv.className = "cd-cubepic"; hd.appendChild(cv);
      const draw = () => { try { return typeof _cfYouModel === "function" && _cfYouModel(cv); } catch (e) { return false; } }; if (!draw()) { let n = 0; const again = () => { if (cv.isConnected && !draw() && ++n < 40) setTimeout(again, 300); }; setTimeout(again, 300); }
      const C = typeof CLASSES !== "undefined" ? CLASSES[cls] : null, w = _cdEl("div", "cd-dkw"); w.appendChild(_cdEl("b", null, C ? C.name : String(cls).toUpperCase())); w.appendChild(_cdEl("small", null, C ? C.tagline : "")); hd.appendChild(w); hd.style.setProperty("--c", col); body.appendChild(hd); }
    sec("YOUR CUBE'S OPTIONS", "FOUR OF YOUR CLASS'S " + all.length + " COME TO A BATTLE \u00b7 EACH FROM ITS INSTINCT LEVEL \u00b7 " + CUBE_POWER + " POWER POINTS A BATTLE, ONE OPTION A ROUND" + (busy ? " \u00b7 NOT IN A BATTLE" : ""));
    all.forEach(id => {
        const O = CUBE_OPTIONS[id], inL = chosen.indexOf(id) >= 0, fills = !inL && brought.indexOf(id) >= 0, row = _cdEl("div", "cd-dk" + (inL || fills ? " on" : "")); row.setAttribute("data-option", id);
        const w = _cdEl("div", "cd-dkw"); const tk = typeof CUBE_TRICK !== "undefined" && O.cls === CUBE_TRICK.cls; w.appendChild(_cdEl("b", null, (tk ? "\u2620 TRICK \u00b7 " : "") + O.name)); w.appendChild(_cdEl("small", null, (O.level > (typeof INSTINCT !== "undefined" ? INSTINCT.start : 1) ? "INSTINCT " + O.level : "FROM THE START") + " \u00b7 " + (tk && O.instinct > 0 && !O.cost ? O.instinct + " INSTINCT" : "POWER " + O.cost) + " \u00b7 " + O.fx)); row.appendChild(w);   // (a TRICK CARD, any class's: js/cubeoptions.js)
        row.appendChild(_cdBtn(inL ? "BROUGHT" : fills ? "FILLS A PLACE" : "BRING", inL ? "TAP TO TAKE OUT" : null, inL || fills ? col : "#7f8db0", () => { _cdOptSay = cubeOptionToggle(cls, id); }, busy));
        body.appendChild(row);
    });
    body.appendChild(_cdEl("div", "cd-worn", _cdOptSay ? _cdOptSay : chosen.length + " CHOSEN \u00b7 " + brought.map(id => CUBE_OPTIONS[id].name).join(", ") + " COME TO YOUR NEXT BATTLE")); _cdOptSay = "";
}
function _cdDecksBody(body, sec) {
    deckEnsure(); if (_cdGlassDeck()) return _cdGdBody(body);   // (THE DECK'S SHEET IN GLASS, below)
    const list = deckList(), use = deckInUseIndex(), ed = deckAt(_cdDeckEdit);
    if (!ed) {
        _cdDeckEdit = -1;
        sec("YOUR DECKS", "A BATTLE DRAWS YOUR CARDS AND YOUR ENERGY FROM THE DECK IN USE · " + DECKS.least + " TO " + DECKS.size + " IN ALL · ENERGY CHIPS FROM YOUR STOCK, CARDS FROM THOSE YOU OWN");   /* (ENERGY CHIPS AND CARDS, 2026-12-20) */
        list.forEach((d, i) => {
            const row = _cdEl("div", "cd-dk" + (i === use ? " on" : "")), short = deckShort(d), n = deckCount(d);
            const w = _cdEl("div", "cd-dkw"); w.appendChild(_cdEl("b", null, d.name)); w.appendChild(_cdEl("small", null, n + " IN ALL · " + deckCount(d, "energy") + " ENERGY CHIPS · " + deckCount(d, "tactic") + (deckCount(d, "tactic") === 1 ? " CARD" : " CARDS") + (n < DECKS.least ? " · FEWER THAN " + DECKS.least : "") + (short.length ? " · " + short.length + " NOT OWNED NOW" : ""))); row.appendChild(w);
            row.appendChild(_cdBtn(i === use ? "IN USE" : "USE THIS", null, "#ffe733", () => deckUse(i), i === use));
            row.appendChild(_cdBtn("EDIT", null, "#19e6c1", () => { _cdDeckEdit = i; }));
            row.appendChild(_cdBtn("DELETE", null, "#ff5a5a", () => deckDelete(i), list.length <= 1));
            body.appendChild(row);
        });
        body.appendChild(_cdBtn("+ NEW DECK", list.length >= DECKS.most ? "AT MOST " + DECKS.most + " DECKS" : "AN EMPTY DECK TO BUILD", "#19e6c1", () => { const i = deckNew(); if (i >= 0) _cdDeckEdit = i; }, list.length >= DECKS.most));
        return;
    }
    const i = _cdDeckEdit, n = deckCount(ed), bar = _cdEl("div", "cd-dkbar");
    bar.appendChild(_cdBtn("\u25c2 YOUR DECKS", null, "#19e6c1", () => { _cdDeckEdit = -1; }));
    const t = _cdEl("div", "cd-dkw"); t.appendChild(_cdEl("b", null, ed.name)); t.appendChild(_cdEl("small", null, n + " / " + DECKS.size + " IN ALL · " + deckCount(ed, "energy") + " ENERGY CHIPS · " + deckCount(ed, "tactic") + (deckCount(ed, "tactic") === 1 ? " CARD" : " CARDS") + (i === deckInUseIndex() ? " · IN USE" : "") + (n < DECKS.least ? " · AT LEAST " + DECKS.least + " TO PLAY WELL" : ""))); bar.appendChild(t);
    body.appendChild(bar);
    body.appendChild(_cdFindBar({ q: _cdDeckFind, set: q => { _cdDeckFind = q; }, fits: _cdDeckFits, toggle: () => { _cdDeckFits = !_cdDeckFits; }, label: "FITS THIS DECK", off: "" }));   // (FIND AND FIT)
    if (_cdDeckFits) body.appendChild(_cdFitLine(ed, "THIS DECK"));
    const line = (key, name, sub, col) => {   // one card the run owns: its count in the deck and owned, − and +
        const inD = deckHas(ed, key); if (_cdDeckFits && !inD && !deckFits(ed, key)) return;   // (FITS THIS DECK: a card in it is always shown, to take out)
        const own = deckKeyOwned(key), why = deckWhyNot(i, key), row = _cdEl("div", "cd-dkrow cd-findable" + (inD ? " in" : "") + (inD > own ? " short" : "")); row.style.setProperty("--c", col || "#9fb0d0"); row.setAttribute("data-key", key);
        const w = _cdEl("div", "cd-dkw"); w.appendChild(_cdEl("b", null, name)); w.appendChild(_cdEl("small", null, sub)); row.appendChild(w);
        row.appendChild(_cdEl("span", "cd-dkn", "IN DECK " + inD + " · OWNED " + own + (inD > own ? " · " + (inD - own) + " NOT OWNED NOW" : "")));
        row.appendChild(_cdBtn("\u2212", null, "#ff5a5a", () => deckRemove(i, key), !inD)); row.appendChild(_cdBtn("+", why && own ? why : null, "#3dffb0", () => deckAdd(i, key), !!why));
        body.appendChild(row);
    };
    sec("ENERGY CHIPS", "FROM YOUR STOCK · ALL THE ENERGY A BATTLE GIVES YOU: EACH FOLLOWER IN TURN PULLS ONE OF ITS OWN ELEMENT, ELSE ANY · SPENT, IT IS GONE TILL THE BATTLE ENDS");   /* (ENERGY FROM INSTINCT, 2026-12-20; they were ENERGY CARDS, placed on a follower) */
    const els = _cdGdEnergyEls(ed);   // (NEUTRAL too, §9.31; the TWO IN ONES held)
    if (!els.length) body.appendChild(_cdEl("div", "cd-note", "NO ENERGY CHIPS IN YOUR STOCK · PACKS AND THE WORLD BRING THEM"));
    for (const el of els) line(deckKeyEnergy(el), energyLabel(el) + " ENERGY CHIP", energyParts(el) ? "TWO IN ONE · PAYS AS " + energyParts(el).map(energyLabel).join(" OR AS ") : el === "none" ? "NO ELEMENT'S · ITS ENERGY PAYS ANY COST BUT AN ELEMENT'S OWN CARD · KEPT ON A NEUTRAL FOLLOWER" : "ELEMENT · " + energyLabel(el), energyColor(el));
    sec("CARDS", "DRAWN AS YOUR TURN BEGINS, FIVE AT FIRST, THEN AS MANY AS YOUR INSTINCT LEVEL · PLAYED FROM THE HAND ON A FOLLOWER · A CLASS CARD FREE FOR ITS CLASS, ONE MORE ENERGY FOR ANY OTHER · PAID FROM YOUR HAND'S ENERGY AND ITS OWN, NEVER ITS ACTION · MORE COME IN THE PACKS");
    for (const id of tacticIds()) { const d = tacticDef(id); if (!d || (!tacticOwned(id) && !deckHas(ed, deckKeyTactic(id)))) continue; const el = tacticElement(id);
        line(deckKeyTactic(id), d.name, (typeof marketLine === "function" ? marketLine(deckKeyTactic(id)) + " · " : "") + (tacticClassCard(id) ? "" : (d.direct ? "NO FOLLOWER'S TURN" : d.team ? "PLAYED BY YOU" : d.role ? "FOR " + tacticRoleLabel(id) + "S" : "ANY FOLLOWER") + " · ") + tacticCostWords(id) + " · " + String(d.fx || "").replace(/\s+/g, " ").trim(), el ? energyColor(el) : "#9fb0d0"); }
}

// ── THE DECK'S SHEET IN GLASS (docs/UI-STYLE.md "The deck's sheet in glass"; the owner, 2026-12-21: "Glass + easier"; the builder: "You can view the cards in the collection on the left and then
// your deck is a short view of your deck with little tiles or tabs column on the right", "perhaps you can choose or toggle which of the two you'd rather see in full"; "Drag in and out"; the energy
// chips "Chips + share bar"; the list "Deck boxes"; of the drafts design/ui-glass/deck-*.jpg: "A: tiles", "Yes, build it") ──
// The DECKS tab in the 3D game (glassOn): the sheet in the glass the card shop's counter uses (#cardsRoot.cd-gdeck). YOUR DECKS: each deck a box in its main element's colour (its first three cards'
// symbols, its element's icon), its name, counts and share bar, IN USE, USE, DELETE (two taps); a tap opens it; NEW DECK an empty box. The builder: a bar (◂ DECKS, the name, IN USE or USE THIS,
// IN FULL: YOUR CARDS | YOUR DECK, the search and FITS THIS DECK); YOUR CARDS in full: your cards as their faces on the left (a pip for each copy owned, lit for each in the deck), the deck's column on
// the right (its count of 30, the mark at the fewest; ENERGY: the share bar and a chip for each element held, − and +; CARDS: a tile each, its cost, name, faded symbol and ×n); YOUR DECK in full:
// your cards as tiles in a column (n LEFT) and the deck's cards as faces in stacks. A card dragged onto the deck's column goes in (the column lit green, or red with why not), one dragged off it
// comes out. On a finger a sideways move, or a finger held still, starts the drag; an up or down move scrolls the list. ?glass=off keeps the rows. Sizes, colours and words the agent's, provisional.
let _cdDeckFull = "coll";   // the builder's IN FULL: "coll" (your cards as faces, the deck as tiles) or "deck" (the deck as faces, your cards as tiles)
let _cdGdSay = null, _cdGdDragging = null;   // the hint's word after a drop or a tap ({ text, bad, until }); the drag under way
const CD_GD = { start: 8, hold: 280, say: 2600, pips: 6 };   // px a finger moves before a drag; ms a still finger holds before one; ms a word stays; the most pips under a card
function _cdGlassDeck() { return !_cdOpts.shop && _cdTab === "decks" && typeof glassOn === "function" && glassOn() && typeof decksInGame === "function" && decksInGame(); }
// THE CARD MENU IN GLASS (the owner, 2026-12-23: the bottom-right CARDS menu "not yet transitioned to the new glass UI"): every tab the shop's counter and the DECKS tab do not already
// wear in glass (CARDS the collection, FORMATIONS, the class options, the in-sheet SHOP) wears it too, in the 3D game only; ?glass=off and the 2D game keep the old sheet.
function _cdGlassCards() { return !_cdGlassShop() && !_cdGlassDeck() && typeof glassOn === "function" && glassOn(); }
function _cdGdElIcon(el, size, col) { if (typeof energyParts === "function" && energyParts(el)) return energyIcon(el, size || 16); const id = (typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[el]) || "neutral"; return typeof iconSVG === "function" ? iconSVG(id, col || (el && el !== "none" && typeof energyColor === "function" ? energyColor(el) : "#dfe7f5"), size || 16) : ""; }   // (the element's gem, in its colour; NEUTRAL the hexagon)
function _cdGdTCol(id) { const el = tacticElement(id); return el ? energyColor(el) : "#9fb0d0"; }
function _cdGdEnergyEls(d) { return (typeof energyOrder === "function" ? energyOrder(Object.keys(d && d.cards || {}).filter(k => deckKeyKind(k) === "energy").map(deckKeyId)) : []).filter(el => typeof energyCardOk === "function" && energyCardOk(el) && (energyCount(el) > 0 || deckHas(d, deckKeyEnergy(el)))); }
function _cdGdTactics(d) { const cost = id => { const m = tacticFaceModel(id); return m && typeof m.cost === "number" ? m.cost : 0; }; return tacticIds().filter(id => tacticDef(id) && deckHas(d, deckKeyTactic(id))).sort((a, b) => cost(a) - cost(b) || tacticDef(a).name.localeCompare(tacticDef(b).name)); }
function _cdGdKick(t, lead) { const k = _cdEl("div", "gd-kick", t); if (lead) k.appendChild(_cdEl("b", null, lead)); return k; }
function _cdGdBody(body) {
    if (!deckAt(_cdDeckEdit)) { _cdDeckEdit = -1; _cdGdBoxes(body); } else _cdGdBuilder(body, _cdDeckEdit, deckAt(_cdDeckEdit));
}
// the share bar: the deck's energy chips by element, as one bar, and its words (FLUX 50% · NEUTRAL 50%)
function _cdGdShare(d) {
    const w = _cdEl("div", "gd-share"), bar = _cdEl("div", "gd-sbar"), words = _cdEl("div", "gd-swords"), n = deckCount(d, "energy"), els = _cdGdEnergyEls(d).filter(el => deckHas(d, deckKeyEnergy(el)));
    els.forEach(el => { const s = _cdEl("i"); s.style.flex = String(deckHas(d, deckKeyEnergy(el))); s.style.setProperty("--e", energyColor(el)); if (energyParts(el)) { s.className = "duo"; s.style.setProperty("--e2", energyColor(energyParts(el)[1])); } s.setAttribute("data-el", el); bar.appendChild(s); });
    if (!n) words.textContent = "NO ENERGY CHIPS YET";
    els.forEach((el, k) => { if (k) words.appendChild(document.createTextNode(" \u00b7 ")); const b = _cdEl("b", null, energyLabel(el)); b.style.color = energyColor(el); words.appendChild(b); words.appendChild(document.createTextNode(" " + Math.round(100 * deckHas(d, deckKeyEnergy(el)) / n) + "%")); });
    w.appendChild(bar); w.appendChild(words); return w;
}
function _cdGdChips(i, d) {   // a chip for each element held (or in the deck): − its count in the deck / held +
    const g = _cdEl("div", "gd-chips");
    for (const el of _cdGdEnergyEls(d)) {
        const key = deckKeyEnergy(el), k = deckHas(d, key), own = energyCount(el), why = deckWhyNot(i, key), lab = energyLabel(el), c = _cdEl("div", "gd-chip" + (k ? " in" : "") + (k > own ? " short" : ""));
        c.style.setProperty("--e", energyColor(el)); if (energyParts(el)) { c.classList.add("duo"); c.style.setProperty("--e2", energyColor(energyParts(el)[1])); } c.setAttribute("data-key", key); c.title = lab + " ENERGY CHIP" + (k > own ? " \u00b7 " + (k - own) + " NOT OWNED NOW" : "");
        const minus = _cdEl("button", "gd-pm", "\u2212"), plus = _cdEl("button", "gd-pm", "+"), mid = _cdEl("div", "gd-cm"); minus.type = plus.type = "button";
        minus.setAttribute("aria-label", "ONE " + lab + " ENERGY CHIP OUT"); plus.setAttribute("aria-label", "ONE " + lab + " ENERGY CHIP IN");
        if (!k) minus.disabled = true; else _cdClick(minus, () => { deckRemove(i, key); cardsRender(true); });
        if (why) { plus.disabled = true; plus.title = why; } else _cdClick(plus, () => { deckAdd(i, key); cardsRender(true); });
        mid.innerHTML = _cdGdElIcon(el, 18); mid.appendChild(_cdEl("b", null, String(k))); mid.appendChild(_cdEl("small", null, "/" + own));
        c.appendChild(minus); c.appendChild(mid); c.appendChild(plus); g.appendChild(newCardMark(key, c));
    }
    if (!g.children.length) g.appendChild(_cdEl("div", "gd-none", "NO ENERGY CHIPS IN YOUR STOCK \u00b7 PACKS AND THE WORLD BRING THEM"));
    return g;
}
function _cdGdCount(d) {   // its count of the most, a bar with a mark at the fewest a battle should be dealt from
    const n = deckCount(d), h = _cdEl("div", "gd-count" + (n < DECKS.least ? " few" : "")), top = _cdEl("div", "gd-cn"), bar = _cdEl("div", "gd-cbar"), fill = _cdEl("i"), mark = _cdEl("u");
    top.appendChild(_cdEl("b", null, String(n))); top.appendChild(_cdEl("span", null, "/ " + DECKS.size)); top.appendChild(_cdEl("em", null, n < DECKS.least ? "AT LEAST " + DECKS.least + " TO PLAY WELL" : "IN YOUR DECK"));
    fill.style.width = (100 * Math.min(n, DECKS.size) / DECKS.size) + "%"; mark.style.left = (100 * DECKS.least / DECKS.size) + "%"; bar.appendChild(fill); bar.appendChild(mark);
    h.appendChild(top); h.appendChild(bar); return h;
}
function _cdGdTile(key, count, cls) {   // a tile: its cost (FREE), its name, its symbol faded, its count
    const id = deckKeyId(key), d = tacticDef(id), m = tacticFaceModel(id) || {}, cost = m.cost === 0 ? "FREE" : typeof m.cost === "number" ? String(m.cost) : "";
    const t = _cdEl("div", "gd-tile" + (cls ? " " + cls : "")); t.setAttribute("data-key", key); t.style.setProperty("--e", _cdGdTCol(id));
    t.appendChild(_cdEl("i", "gd-gem" + (cost === "FREE" ? " free" : ""), cost)); t.appendChild(_cdEl("b", "gd-tn", d ? d.name : id));
    const sym = _cdEl("i", "gd-sym"); sym.setAttribute("aria-hidden", "true"); if (typeof cardIconSvg === "function") sym.innerHTML = cardIconSvg(id); t.appendChild(sym);
    t.appendChild(_cdEl("i", "gd-x", count)); return t;
}
function _cdGdCell(d, id) {   // a card of yours as its face, a pip under it for each copy owned (lit: in the deck; red: in it but not owned now)
    const key = deckKeyTactic(id), own = tacticOwned(id), k = deckHas(d, key), c = _cdEl("div", "gd-cell cd-findable" + (k >= own ? " all" : "")); c.setAttribute("data-key", key); c.setAttribute("data-drag", "coll"); c.style.setProperty("--e", _cdGdTCol(id));
    c.appendChild(_cdCard(tacticCardOf(id)));
    const pips = _cdEl("div", "gd-pips"), all = Math.max(own, k); if (all <= CD_GD.pips) for (let p = 0; p < all; p++) pips.appendChild(_cdEl("i", p >= own ? "short" : p < k ? "on" : ""));
    pips.appendChild(_cdEl("span", null, k > own ? (k - own) + " NOT OWNED NOW" : k >= own ? "ALL " + own + " IN" : k + " OF " + own + " IN")); c.appendChild(pips);
    return newCardMark(key, c);
}
function _cdGdStack(d, id) {   // a card of the deck as its face, its copies stacked behind it, ×n
    const key = deckKeyTactic(id), n = deckHas(d, key), own = tacticOwned(id), c = _cdEl("div", "gd-cell gd-stack" + (n > own ? " short" : "")); c.setAttribute("data-key", key); c.setAttribute("data-drag", "deck"); c.setAttribute("data-n", String(Math.min(n, 3))); c.style.setProperty("--e", _cdGdTCol(id));
    c.appendChild(_cdCard(tacticCardOf(id))); c.appendChild(_cdEl("i", "gd-x big", "\u00d7" + n)); if (n > own) c.appendChild(_cdEl("i", "gd-short", (n - own) + " NOT OWNED NOW"));
    return c;
}
function _cdGdTop(i, d) {
    const b = _cdEl("div", "gd-top"), back = _cdEl("button", "gd-back", "\u25c2 DECKS"), nm = _cdEl("div", "gd-name"), seg = _cdEl("div", "gd-seg"); back.type = "button"; back.setAttribute("aria-label", "BACK TO YOUR DECKS");
    _cdClick(back, () => { _cdDeckEdit = -1; repPageClose(); cardsRender(true); }); b.appendChild(back);
    nm.appendChild(_cdEl("b", null, d.name));
    if (i === deckInUseIndex()) nm.appendChild(_cdEl("i", null, "IN USE")); else { const u = _cdEl("button", "gd-usethis", "USE THIS"); u.type = "button"; _cdClick(u, () => { deckUse(i); cardsRender(true); }); nm.appendChild(u); }
    b.appendChild(nm);
    seg.appendChild(_cdEl("span", null, "IN FULL"));
    [["coll", "YOUR CARDS"], ["deck", "YOUR DECK"]].forEach(([k, t]) => { const x = _cdEl("button", _cdDeckFull === k ? "on" : "", t); x.type = "button"; x.setAttribute("data-full", k); x.setAttribute("aria-pressed", _cdDeckFull === k ? "true" : "false"); _cdClick(x, () => { if (repPageClose() || _cdDeckFull !== k) { _cdDeckFull = k; cardsRender(true); } }); seg.appendChild(x); });
    b.appendChild(seg);
    b.appendChild(_cdFindBar({ q: _cdDeckFind, set: q => { _cdDeckFind = q; }, fits: _cdDeckFits, toggle: () => { _cdDeckFits = !_cdDeckFits; }, label: "FITS THIS DECK", off: "" }));   // (FIND AND FIT: your cards only)
    return b;
}
function _cdGdBuilder(body, i, d) {
    const wrap = _cdEl("div", "gd-build full-" + _cdDeckFull), split = _cdEl("div", "gd-split"), coll = _cdEl("div", "gd-coll gs-pane"), deck = _cdEl("div", "gd-deck gs-pane"), full = _cdDeckFull;
    wrap.appendChild(_cdGdTop(i, d)); if (_cdDeckFits) wrap.appendChild(_cdFitLine(d, "THIS DECK"));
    const ids = tacticIds().filter(id => tacticDef(id) && (tacticOwned(id) > 0 || deckHas(d, deckKeyTactic(id))) && (!_cdDeckFits || deckHas(d, deckKeyTactic(id)) || deckFits(d, deckKeyTactic(id))));   // (FITS THIS DECK: a card in it always shown, to take out)
    const inDeck = _cdGdTactics(d), hint = _cdEl("div", "gd-hint"), empty = t => _cdEl("div", "gd-empty", t);
    if (full === "coll") {
        coll.appendChild(_cdGdKick("YOUR CARDS \u00b7 " + ids.length + " \u00b7 ", "DRAG ONE ONTO YOUR DECK"));
        const g = _cdEl("div", "gd-grid"); g.setAttribute("data-keep", "coll-grid"); ids.forEach(id => g.appendChild(_cdGdCell(d, id))); if (!ids.length) g.appendChild(empty("NO CARDS YET \u00b7 MORE COME IN THE PACKS")); coll.appendChild(g);
        deck.appendChild(_cdGdCount(d)); deck.appendChild(repStrip(d)); deck.appendChild(_cdGdKick("ENERGY \u00b7 " + deckCount(d, "energy") + " CHIPS")); deck.appendChild(_cdGdShare(d)); deck.appendChild(_cdGdChips(i, d));
        deck.appendChild(_cdGdKick("CARDS \u00b7 " + deckCount(d, "tactic")));
        const list = _cdEl("div", "gd-list"); list.setAttribute("data-keep", "deck-list");
        inDeck.forEach(id => { const key = deckKeyTactic(id), n = deckHas(d, key), own = tacticOwned(id), t = _cdGdTile(key, "\u00d7" + n, n > own ? "short" : ""); t.setAttribute("data-drag", "deck"); if (n > own) t.title = (n - own) + " NOT OWNED NOW"; list.appendChild(t); });
        if (!inDeck.length) list.appendChild(empty("NO CARDS IN IT YET \u00b7 DRAG YOURS HERE")); deck.appendChild(list);
        hint.setAttribute("data-def", "DRAG ONE OUT TO TAKE IT OUT"); deck.appendChild(hint);
    } else {
        coll.appendChild(_cdGdKick("YOUR CARDS \u00b7 " + ids.length));
        const list = _cdEl("div", "gd-list"); list.setAttribute("data-keep", "coll-list");
        ids.forEach(id => { const key = deckKeyTactic(id), left = Math.max(0, tacticOwned(id) - deckHas(d, key)), t = _cdGdTile(key, left + " LEFT", "cd-findable" + (left ? "" : " out")); t.setAttribute("data-drag", "coll"); list.appendChild(t); });
        if (!ids.length) list.appendChild(empty("NO CARDS YET")); coll.appendChild(list); coll.appendChild(_cdEl("div", "gd-hint gd-chint", "DRAG ONE ONTO YOUR DECK"));
        const hd = _cdEl("div", "gd-dhead"), en = _cdEl("div", "gd-den"); hd.appendChild(_cdGdCount(d)); en.appendChild(_cdGdKick("ENERGY \u00b7 " + deckCount(d, "energy") + " CHIPS")); en.appendChild(_cdGdShare(d)); hd.appendChild(en); deck.appendChild(hd); deck.appendChild(repStrip(d)); deck.appendChild(_cdGdChips(i, d));
        deck.appendChild(deckCount(d, "tactic") ? _cdGdKick("CARDS \u00b7 " + deckCount(d, "tactic") + " \u00b7 ", "DRAG ONE OUT TO TAKE IT OUT") : _cdGdKick("CARDS \u00b7 0"));
        const g = _cdEl("div", "gd-grid gd-dgrid"); g.setAttribute("data-keep", "deck-grid"); inDeck.forEach(id => g.appendChild(_cdGdStack(d, id))); if (!inDeck.length) g.appendChild(empty("NO CARDS IN IT YET \u00b7 DRAG YOURS HERE")); deck.appendChild(g);
        hint.setAttribute("data-def", "DRAG A CARD HERE TO PUT ONE IN"); deck.appendChild(hint);
    }
    hint.textContent = hint.getAttribute("data-def");
    const say = _cdGdSay && _cdNow() < _cdGdSay.until ? _cdGdSay : null;
    if (say) { hint.textContent = say.text; hint.classList.add(say.bad ? "bad" : "good"); setTimeout(() => { if (hint.isConnected && _cdGdSay === say) { hint.textContent = hint.getAttribute("data-def"); hint.classList.remove("bad", "good"); } }, Math.max(0, say.until - _cdNow())); }
    if (repPageOpen()) coll.appendChild(repPage(i, d));   // (THE SPONSOR'S PAGE, over your cards: js/reputation.js)
    split.appendChild(coll); split.appendChild(deck); wrap.appendChild(split); body.appendChild(wrap);
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-drag]"), el => { el.addEventListener("pointerdown", ev => _cdGdDown(ev, el, i, deck)); _cdClick(el, () => { if (el._dragged) return; _cdGdSayNow(el.getAttribute("data-drag") === "coll" ? "DRAG IT ONTO YOUR DECK TO PUT ONE IN" : "DRAG IT OFF YOUR DECK TO TAKE ONE OUT", false, hint); _cdLook(el.getAttribute("data-key"), Array.prototype.map.call(el.parentNode.querySelectorAll("[data-drag]"), e => e.style.display === "none" ? "" : e.getAttribute("data-key")).filter(Boolean)); }); });
}
// A CARD LOOKED AT, IN THE COLLECTION AND THE BUILDER (the owner, 2026-12-27: "it pulls up the information like it would in a battle"): a tap on a deck card brings it up large over the sheet, what a
// battle's pop-out says beside it. ◀ ▶ step through `keys`, the cards it was tapped among; a tap away, or ✕, puts it down. Gone with a redraw. (An EQUIP card keeps the panel at the side: its buttons)
function _cdLook(key, keys) {
    const root = document.getElementById("cardsRoot"), c = _cdCollCard(key); if (!root || !c || !c.tacticId) return false; _cdLookOff();
    const ov = _cdEl("div", "cd-look"), box = _cdEl("div", "cd-lookin"), fw = _cdEl("div", "cd-lookface"), pane = _cdEl("div", "cd-lookpane"), card = _cdCard(c, ""), x = _cdEl("button", "cd-sidex", "\u2715"); x.type = "button"; x.setAttribute("aria-label", "CLOSE THE CARD");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", c.name); card.classList.add("feat"); fw.appendChild(card); const top = _cdEl("div", "cd-looktop"); const at = keys ? keys.indexOf(key) : -1, nav = (d, t, say) => { const b = _cdEl("button", "cd-sidenav", t); b.type = "button"; b.setAttribute("aria-label", say); if (!keys[at + d]) b.disabled = true; else _cdClick(b, () => _cdLook(keys[at + d], keys)); return b; };
    if (at >= 0 && keys.length > 1) { top.appendChild(nav(-1, "\u25c0", "THE CARD BEFORE")); top.appendChild(_cdEl("span", "cd-siden", (at + 1) + " / " + keys.length)); top.appendChild(nav(1, "\u25b6", "THE NEXT CARD")); } top.appendChild(x); pane.appendChild(top); pane.appendChild(_cdEl("div", "cd-have", _cdTacticHave(c)));
    const w = cardInfoEl2(c, card); if (w) pane.appendChild(w); box.appendChild(fw); box.appendChild(pane); ov.appendChild(box); _cdClick(x, _cdLookOff);
    [card, pane].forEach(e => e.addEventListener("click", ev => ev.stopPropagation())); ov.addEventListener("click", ev => { ev.stopPropagation(); _cdLookOff(); }); root.appendChild(ov); return true;
}
function _cdLookOff() { const o = typeof document !== "undefined" ? document.querySelector("#cardsRoot .cd-look") : null; if (o) o.remove(); return !!o; }
function _cdGdSayNow(text, bad, hint) { _cdGdSay = { text, bad: !!bad, until: _cdNow() + CD_GD.say }; if (hint && hint.isConnected) { const say = _cdGdSay; hint.textContent = text; hint.classList.toggle("bad", !!bad); hint.classList.toggle("good", !bad); setTimeout(() => { if (hint.isConnected && _cdGdSay === say) { hint.textContent = hint.getAttribute("data-def"); hint.classList.remove("bad", "good"); } }, CD_GD.say); } }
// THE DRAG: a finger (or the mouse) on a card; a sideways move past CD_GD.start, or held still CD_GD.hold ms, picks it up (a mouse: any move); an up or down move first scrolls the list instead.
// The card follows the finger over the sheet; let go over the deck's column, a card of yours goes in (deckAdd: why not, if not, said in red); one of the deck's let go off the column comes out.
function _cdGdDown(ev, el, i, deck) {
    if ((ev.button | 0) > 0 || _cdGdDragging) return;
    const st = { el, i, deck, key: el.getAttribute("data-key"), from: el.getAttribute("data-drag"), pid: ev.pointerId, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, on: false, mouse: ev.pointerType === "mouse", timer: 0 };
    const off = () => { clearTimeout(st.timer); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel); document.removeEventListener("touchmove", block); };
    const start = () => { clearTimeout(st.timer); if (st.on || !el.isConnected) return; st.on = true; _cdGdDragging = st; el._dragged = true; _cdGdLift(st); };
    const move = e => {
        if (e.pointerId !== st.pid) return; st.x = e.clientX; st.y = e.clientY;
        if (!st.on) { const dx = st.x - st.x0, dy = st.y - st.y0, far = Math.hypot(dx, dy) > CD_GD.start; if (far && (st.mouse || Math.abs(dx) > Math.abs(dy))) start(); else if (far) { off(); return; } if (!st.on) return; }
        if (e.cancelable) e.preventDefault(); _cdGdFollow(st);
    };
    const up = e => { if (e.pointerId !== st.pid) return; off(); if (st.on) _cdGdLetGo(st, true); };
    const cancel = e => { if (e.pointerId !== st.pid) return; off(); if (st.on) _cdGdLetGo(st, false); };
    const block = e => { if (st.on && e.cancelable) e.preventDefault(); };   // (once picked up, a finger moving up or down drags; it never scrolls the list)
    window.addEventListener("pointermove", move, { passive: false }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cancel); document.addEventListener("touchmove", block, { passive: false });
    if (!st.mouse) st.timer = setTimeout(() => { if (!st.on && Math.hypot(st.x - st.x0, st.y - st.y0) <= CD_GD.start) start(); }, CD_GD.hold);
}
function _cdGdLift(st) {   // the card picked up: a copy of it follows the finger, the place it came from dimmed
    const src = st.el.querySelector(".cd-card") || st.el, r = src.getBoundingClientRect(), g = src.cloneNode(true), root = document.getElementById("cardsRoot");
    g.classList.add("gd-ghost"); g.style.width = r.width + "px"; st.gw = r.width; st.gh = r.height; st.ghost = g; st.el.classList.add("gd-lifted"); if (root) { root.appendChild(g); root.classList.add("gd-dragging"); }
    st.hint = st.deck.querySelector(".gd-hint"); if (typeof sfx === "function") sfx("lift"); _cdGdFollow(st);
}
function _cdGdOver(st) { const r = st.deck.getBoundingClientRect(); return st.x >= r.left && st.x <= r.right && st.y >= r.top && st.y <= r.bottom; }
function _cdGdFollow(st) {
    if (st.ghost) st.ghost.style.transform = "translate3d(" + Math.round(st.x - st.gw / 2) + "px," + Math.round(st.y - st.gh / 2) + "px,0) rotate(-5deg) scale(1.04)";
    const over = _cdGdOver(st), why = st.from === "coll" ? deckWhyNot(st.i, st.key) : "", into = st.from === "coll" && over, out = st.from === "deck" && !over;
    st.deck.classList.toggle("gd-hot", into && !why); st.deck.classList.toggle("gd-no", into && !!why); st.deck.classList.toggle("gd-out", out);
    if (st.hint) { st.hint.textContent = into ? (why || "LET GO TO PUT ONE IN") : out ? "LET GO TO TAKE ONE OUT" : st.from === "coll" ? "DRAG IT ONTO YOUR DECK" : "DRAG IT OFF YOUR DECK TO TAKE ONE OUT"; st.hint.classList.toggle("bad", (into && !!why) || out); st.hint.classList.toggle("good", into && !why); }
}
function _cdGdLetGo(st, drop) {
    const over = _cdGdOver(st), name = (tacticDef(deckKeyId(st.key)) || {}).name || "", root = document.getElementById("cardsRoot");
    if (st.ghost && st.ghost.parentNode) st.ghost.parentNode.removeChild(st.ghost); if (root) root.classList.remove("gd-dragging"); _cdGdDragging = null;
    if (typeof sfx === "function") sfx(drop && st.from === "coll" && over ? (deckWhyNot(st.i, st.key) ? "deny" : "modify") : drop && st.from === "deck" && !over ? "lower" : "back");
    if (drop && st.from === "coll" && over) { const why = deckWhyNot(st.i, st.key); if (why) _cdGdSay = { text: why, bad: true, until: _cdNow() + CD_GD.say }; else { deckAdd(st.i, st.key); _cdGdSay = { text: "+1 " + name, bad: false, until: _cdNow() + CD_GD.say }; } }
    else if (drop && st.from === "deck" && !over) { deckRemove(st.i, st.key); _cdGdSay = { text: "\u22121 " + name, bad: false, until: _cdNow() + CD_GD.say }; }
    cardsRender(true);
}
// YOUR DECKS: each a deck box; a tap opens it in the builder
function _cdGdBoxes(body) {
    const list = deckList(), use = deckInUseIndex(), top = _cdEl("div", "gd-btop"), row = _cdEl("div", "gd-boxes"); row.setAttribute("data-keep", "boxes");
    top.appendChild(_cdEl("div", "gd-kick big", "YOUR DECKS \u00b7 " + list.length + " OF " + DECKS.most)); top.appendChild(_cdGdKick("A BATTLE DRAWS FROM THE DECK IN USE \u00b7 " + DECKS.least + " TO " + DECKS.size + " IN A DECK \u00b7 ", "TAP A DECK TO BUILD IT"));
    list.forEach((d, i) => {
        const els = deckElements(d), b = _cdEl("div", "gd-box" + (i === use ? " use" : "")), bx = _cdEl("div", "gd-bx"), syms = _cdEl("div", "gd-bsyms"), be = _cdEl("div", "gd-bel"), inf = _cdEl("div", "gd-binfo"), act = _cdEl("div", "gd-bact"), n = deckCount(d), short = deckShort(d);
        b.setAttribute("data-deck", String(i)); b.setAttribute("role", "button"); b.setAttribute("aria-label", "BUILD " + d.name); b.style.setProperty("--e", els.length ? energyColor(els[0]) : "#9fb0d0");
        ["gd-lid", "gd-front", "gd-side"].forEach(c => bx.appendChild(_cdEl("i", c)));
        _cdGdTactics(d).slice(0, 3).forEach(id => { const s = _cdEl("i"); if (typeof cardIconSvg === "function") s.innerHTML = cardIconSvg(id); syms.appendChild(s); }); bx.appendChild(syms);
        if (els[0]) be.innerHTML = _cdGdElIcon(els[0], 34); bx.appendChild(be); b.appendChild(bx);
        if (i === use) inf.appendChild(_cdEl("em", null, "IN USE")); inf.appendChild(_cdEl("b", null, d.name));
        inf.appendChild(_cdEl("span", null, n + " IN ALL \u00b7 " + deckCount(d, "energy") + " ENERGY CHIPS \u00b7 " + deckCount(d, "tactic") + (deckCount(d, "tactic") === 1 ? " CARD" : " CARDS") + (n < DECKS.least ? " \u00b7 FEWER THAN " + DECKS.least : "") + (short.length ? " \u00b7 " + short.length + " NOT OWNED NOW" : "")));
        inf.appendChild(_cdGdShare(d)); b.appendChild(inf);
        const u = _cdEl("button", "gd-use", i === use ? "IN USE" : "USE"); u.type = "button"; if (i === use) u.disabled = true; else _cdClick(u, () => { deckUse(i); cardsRender(true); }); act.appendChild(u);
        const delKey = "deckdel:" + i, armed = _cdArmed(delKey), del = _cdEl("button", "gd-del" + (armed ? " armed" : ""), armed ? "SURE? TAP AGAIN" : "DELETE"); del.type = "button";
        if (list.length <= 1) { del.disabled = true; del.title = "YOUR LAST DECK"; } else _cdClick(del, () => { _cdTwoTaps(delKey, () => { deckDelete(i); })(); cardsRender(true); });
        act.appendChild(del); b.appendChild(act);
        _cdClick(b, () => { _cdDeckEdit = i; _cdArm = null; cardsRender(true); }); row.appendChild(b);
    });
    if (list.length < DECKS.most) { const nb = _cdEl("div", "gd-box new"), bx = _cdEl("div", "gd-bx"), inf = _cdEl("div", "gd-binfo"); nb.setAttribute("role", "button"); nb.setAttribute("data-deck", "new"); { const p = _cdEl("b", "gd-plus", "+"); bx.appendChild(p); if (typeof iconSVG === "function") bx.insertAdjacentHTML("afterbegin", iconSVG("deck", "#8fb4ff", 74)); } inf.appendChild(_cdEl("b", null, "NEW DECK")); inf.appendChild(_cdEl("span", null, "AN EMPTY DECK TO BUILD")); nb.appendChild(bx); nb.appendChild(inf);
        _cdClick(nb, () => { const k = deckNew(); if (k >= 0) _cdDeckEdit = k; cardsRender(true); }); row.appendChild(nb); }
    body.appendChild(top); body.appendChild(row);
}

// ── the roster (js/commandcenter.js _ccDrawSettings): the creature in view's subclass, and its two slots ──
function equipSig(f) {   // what the settings column must redraw for
    if (!f || f.isFollower !== true) return "";
    return [equipSubclassOf(f), equipSlots(f).join(","), f.special || "", equipHand.join(","), equipFound.join(",")].join("|");
}
// (its SUBCLASS row, under the settings column's buttons, is gone since 2026-12-12: the owner, "The subclass needs to be only depicted on the icon roster image", the tag on the
// creature's picture in the middle of the roster, js/commandcenter.js _ccFocusDraw)
function equipRosterDraw(side, f) {   // (drawn under the styles)
    if (!f || f.isFollower !== true || typeof _ccEl !== "function") return;
    if (typeof energyFor === "function" && energyFor(f)) energyRosterDraw(side, f);   // its ENERGY slots first (js/energy.js): 1 unevolved, 3 evolved
    const hand = equipUsableCards().filter(c => !c.attack);   // (the hand and what the packs found; the card attacks have their own slot, below)
    for (let slot = 0; slot < EQUIP.followerSlots; slot++) {
        const card = equipCard(equipSlots(f)[slot]), fits = hand.some(c => !equipWhyNot(f, c.id, slot));
        _ccDropdown(side, "card" + slot, "CARD " + (slot + 1), card ? card.name : "EMPTY", "#ffe733", () => equipFollowerPick(f, slot), _cpOff(card, fits, hand.length, typeof equipAllForGood === "function" && equipAllForGood() ? "NO CARDS YET" : "NO CARDS IN YOUR HAND"), card ? _cdChip(card, true) : null, card ? equipShortText(card) : null);
    }
    equipSpecialDraw(side, f);
}
// ITS ENERGY SLOTS (docs/ENERGY-CARDS.md; the owner, 2026-11-09): ONE ROW, ENERGY and a chip for each slot: 1 unevolved (its element) or 3 evolved (its own element's cards unlock its second attack, then its
// Ultimate; another's, a hybrid, not designed yet), and a line under it saying what they do now. A tap on a chip opens the card picker with the energy cards you hold (each with how many), EMPTY first (the card
// comes back to you). One row, so the roster's column keeps its height; the carousel draws it on the creature's card instead (js/commandcenter.js _ccFocusDraw), its column as it was.
function energyRosterDraw(side, f) {
    if (typeof ccCarousel === "function" && ccCarousel()) return;   // (on the creature's card in the carousel)
    side.appendChild(energyRow(f, "cc-en"));
}
function energyRow(f, cls) {
    if (typeof energySacrificeOn === "function" && energySacrificeOn()) return _energyEvolveRow(f, cls);   // (EVOLVING BY SACRIFICE: no slots; EVOLVE, js/energy.js)
    const s = energySlots(f), held = energyHeld().length > 0, row = _ccEl("div", cls);
    row.appendChild(_ccEl("span", "cc-en-k", "ENERGY"));
    s.forEach((el, slot) => {
        const b = _ccEl("button", "cc-en-s" + (el ? " on" : ""), el ? energyLabel(el) : "EMPTY");
        b.style.setProperty("--c", el ? energyColor(el) : "#cfd8e3"); b.setAttribute("aria-label", "ENERGY " + (slot + 1) + ": " + (el ? energyLabel(el) + " · " + energySlotRole(f, slot) : "EMPTY"));
        if (!el && !held) b.disabled = true; else _ccClick(b, () => energyFollowerPick(f, slot));
        row.appendChild(b);
    });
    row.appendChild(_ccEl("span", "cc-en-n", energyRowNote(f, held)));
    return row;
}
// EVOLVING BY SACRIFICE (INSTINCT's step 6, build 2026-11-17fx; js/energy.js energyEvolve): in place of the slots, EVOLVE: for an unevolved follower a chip for each element you hold cards of (FIRE ×2), each
// opening the picker (energyEvolvePick) at any level (since 2026-12-20), and a line saying where it stands; for an evolved one, ENERGY and a line: its attacks are paid in energy from your hand in a battle
function _energyEvolveRow(f, cls) {
    const row = _ccEl("div", cls), held = energyHeldElements(), ready = energyEvolveReady(f);   // (an element's cards: NEUTRAL never evolves one, §9.31)
    row.appendChild(_ccEl("span", "cc-en-k", f.evolved ? "ENERGY" : "EVOLVE"));
    if (!f.evolved) {
        const tint = (b, c) => { if (b.style && typeof b.style.setProperty === "function") b.style.setProperty("--c", c); };
        if (!held.length) { const b = _ccEl("button", "cc-en-s", "NO ENERGY CARDS"); tint(b, "#cfd8e3"); b.disabled = true; b.setAttribute("aria-label", "EVOLVE: NO ENERGY CARDS"); row.appendChild(b); }
        for (const el of held) {
            const why = energyEvolveWhyNot(f, el), b = _ccEl("button", "cc-en-s on", energyLabel(el) + " ×" + energyCount(el));
            tint(b, energyColor(el)); b.setAttribute("aria-label", "EVOLVE WITH " + energyLabel(el) + " ENERGY ×" + energyCount(el) + ": " + (why || "GIVE ONE UP · IT TAKES ITS " + energyLabel(el) + " FORM"));
            if (why) b.disabled = true; else _ccClick(b, () => energyEvolvePick(f, el));
            row.appendChild(b);
        }
    }
    row.appendChild(_ccEl("span", "cc-en-n", energyRowNote(f, held.length > 0, ready)));
    return row;
}
// the picker over the roster: one card for each element you hold, named with how many and the form it would take; a tap gives one up for good (js/energy.js energyEvolve)
function energyEvolvePick(f, el, noRoom) {
    if (!noRoom && typeof evolveRoomOpen === "function" && evolveRoomOpen(f)) return true;   // (the owner, 2026-12-21: "Evolve should bring up the new evolution room": THE EVOLVE ROOM, js/evolveroom.js, wherever it can open; this picker only where it cannot, or after the room failed: noRoom)
    const cards = energyHeldElements().map(x => { const c = energyCardOf(x), d = typeof evolutionForElement === "function" ? evolutionForElement(f, x) : null; c.name = c.name + " ×" + energyCount(x); c.text = d ? "GIVE ONE UP FOR GOOD · " + _cpWho(f) + " EVOLVES INTO THE " + d.name + (typeof passiveText === "function" ? " · " + passiveText(d.id) : "") : "NO " + energyLabel(x) + " FORM FOR ITS CLASS YET"; return c; });
    return cardPickOpen({ who: f, key: "evolve", title: "EVOLVE · " + _cpWho(f), sub: "GIVE UP ONE ENERGY CARD FOR GOOD · IT TAKES THAT ELEMENT AND ITS FORM", col: el && energyElementOk(el) ? energyColor(el) : "#ffe733", cur: null, noEmpty: true,
        note: "TAP A CARD TO GIVE IT UP · IT CANNOT BE UNDONE", cards, why: c => energyEvolveWhyNot(f, c.el), put: id => energyEvolve(f, energyCardEl(id)) });
}
// what its energy cards do now, in a line
function energyRowNote(f, held, ready) {
    if (typeof energySacrificeOn === "function" && energySacrificeOn()) {   // (EVOLVING BY SACRIFICE)
        if (f.evolved) return "ITS ATTACKS COST ENERGY FROM YOUR HAND · YOU HOLD " + energyTotal();
        if (!held) return ready ? "NEUTRAL · READY TO EVOLVE: IT NEEDS AN ENERGY CARD TO GIVE UP · THEY COME IN PACKS" : "NEUTRAL · NO ENERGY CHIPS: THEY COME IN PACKS · EVOLVES AT ANY LEVEL FOR ONE";
        return ready ? "NEUTRAL · READY: TAP A CARD TO GIVE IT UP · IT TAKES THAT ELEMENT'S FORM FOR GOOD" : "NEUTRAL · " + (energyEvolveWhyNot(f, null) || "") + " · THEN GIVE UP A CARD TO EVOLVE IT";
    }
    const s = energySlots(f);
    if (!s.some(Boolean) && !held) return f.evolved ? "NO ENERGY CARDS · THEY COME IN PACKS · " + energyLabel(f.element) + " ONES UNLOCK ITS ATTACKS" : "NEUTRAL · NO ENERGY CARDS: THEY COME IN PACKS";
    if (!f.evolved) return s[0] ? "ITS ELEMENT · USED UP WHEN IT EVOLVES" : "NEUTRAL · PUT AN ENERGY CARD IN";
    const hy = energyHybrids(f).length;
    return "SECOND ATTACK " + (energyAltOpen(f) ? "OPEN" : "LOCKED") + " · ULTIMATE " + (energyUltOpen(f) ? "OPEN" : "LOCKED") + " · " + energyLabel(f.element) + " POWER " + Math.round(energyPower(f) * 100) + "%" + (hy ? " · " + hy + " OF ANOTHER ELEMENT: NO POWER" : "");
}
function energyFollowerPick(f, slot) {
    const cur = energySlots(f)[slot], els = energyHeld().filter(el => el !== cur).concat(cur ? [cur] : []);
    const cards = els.map(el => { const c = energyCardOf(el); if (el !== cur) c.name = c.name + " ×" + energyCount(el); return c; });
    return cardPickOpen({ who: f, key: "energy" + slot, title: "ENERGY " + (slot + 1) + " · " + _cpWho(f), sub: f.evolved ? "ITS OWN ELEMENT: ITS NEXT ATTACK · ANOTHER: A HYBRID" : "ITS ELEMENT · USED UP WHEN IT EVOLVES", col: cur ? energyColor(cur) : "#cfd8e3",
        cur: cur ? "energy:" + cur : null, cards, why: c => energyWhyNot(f, slot, c.el), put: id => energyPut(f, slot, energyCardEl(id)) });
}
// ITS SPECIAL ATTACK (the owner, 2026-11-06: "You must change it in a separate menu inside of index/roster card system. Including access main hud"): a slot of its own under CARD 1 and CARD 2, its picker listing the card
// attacks in the hand for its form (js/cards.js equipSpecialCards); the one set is marked. Set, it is the follower's primary attack (js/combat.js cardAttackTry).
function equipSpecialDraw(side, f) {
    if (!f || f.isFollower !== true || typeof _ccDropdown !== "function" || !equipSpecialFor(f)) return;   // (only on a form some card attack is for)
    const hand = equipSpecialCards(), card = equipCard(f.special || null), fits = hand.some(c => !equipSpecialWhyNot(f, c.id));
    _ccDropdown(side, "special", "SPECIAL ATTACK", card ? card.name : "EMPTY", "#ff9a3a", () => equipSpecialPick(f), _cpOff(card, fits, hand.length, "NO CARD ATTACKS IN YOUR HAND"), card ? _cdChip(card, true) : null, card ? equipShortText(card) : null);
}
// a card slot is off (its words, or null) when it has no card on and none in the hand fits it (the picker would hold nothing to put on)
function _cpOff(card, fits, inHand, none) { return card || fits ? null : inHand ? "NO CARD FITS" : none; }
// ── THE CARD PICKER (the owner, 2026-11-07: "a separate pop-out menu could show up when the user is in the roster and they're hooking up cards, and then whenever they hit selected card slot or an empty card slot,
// a sliding list of card arts appears in the middle of the screen in a pop-out. You can scroll through and select which one you want to put on"). A tap on a card slot in the roster (a follower's CARD 1, CARD 2 and
// SPECIAL ATTACK; your YOUR SLOT 1 and 2, and your cards on your card in view) opens it over the roster, in the middle of the screen: whose slot it is, and a row of the cards that slot can take, each in full (the
// CARDS screen's card: its art, its name and kind, and its short text), sliding sideways. EMPTY comes first (it takes the card off); the card worn is marked WORN. A card the slot cannot take is not shown
// (the owner, 2026-11-07: "don't display cards that aren't available to the follower, and use shortened text"). A tap on a card puts it on and the pop-out closes; ✕, a tap outside the box or Escape closes it
// with nothing changed. (The HUD's pop-out keeps its list, the same cards with the same short text: js/squadfly.js.)
// WHAT YOUR OTHER CREATURES WEAR (the owner, 2026-12-25: "make sure that it shows you items that are equipped to other creatures that you can equip to the creature that you're adjusting"; "Move it over"):
// a card on another creature has under it that creature's picture and TAKE IT FROM (its name): a tap moves it (js/cards.js equipOneEach). The free cards first, then those; over the row, when
// there are any, ALL, FREE and ON OTHERS with how many of each. The cards' own type word, WORN (gear), is not shown on this screen: it read as worn by someone on every card.
let _cpOpen = null;   // { key, title, sub, col, cur, cards, why(c) -> reason or null, put(id or null), who (the follower, or "you": the glass look's column), wearer(c) -> who else wears it, or null }
function cardPickIsOpen() { return !!_cpOpen; }
function cardPickOpen(o) {
    if (!o || typeof document === "undefined" || !document.body) return false;
    _cpOpen = o; let root = document.getElementById("cardPick");
    if (!root) { root = _cdEl("div"); root.id = "cardPick"; root.setAttribute("role", "dialog"); document.body.appendChild(root); root.addEventListener("click", ev => { if (ev.target === root) cardPickClose(); }); }
    _cpRender(root); if (root.classList) root.classList.add("open");
    if (typeof root._cpGo === "function") root._cpGo();   // (shown: the row centred now, and again on the next frame)
    return true;
}
function cardPickClose() {
    _cpOpen = null; if (typeof _ccDD !== "undefined") _ccDD = null;
    const root = typeof document !== "undefined" ? document.getElementById("cardPick") : null; if (root) { if (root.classList) root.classList.remove("open"); root.textContent = ""; }
    if (typeof ccRender === "function") ccRender();
}
function _cpRender(root) {
    const o = _cpOpen; root.textContent = ""; if (!o) return;
    const box = _cdEl("div", "cp-box"); box.style.setProperty("--c", o.col || "#ffe733");
    const head = _cdEl("div", "cp-head"), hl = _cdEl("div", "cp-hl"); hl.appendChild(_cdEl("div", "cp-title", o.title)); if (o.sub) hl.appendChild(_cdEl("div", "cp-sub", o.sub)); head.appendChild(hl);
    const x = _cdEl("button", "cp-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "CLOSE"); _cdClick(x, () => cardPickClose()); head.appendChild(x); box.appendChild(head);
    const wrap = _cdEl("div", "cp-wrap"), rail = _cdEl("div", "cp-rail"), cur = o.cur || null;
    const onOf = new Map(); if (o.wearer) for (const c of o.cards) if (c.id !== cur) { const w = o.wearer(c); if (w && !o.why(c)) onOf.set(c.id, w); } if (onOf.size) rail.classList.add("has-on");   // (has-on: every card keeps the room of the line TAKE IT FROM, so the panel is one height all along the row)
    const fit = o.cards.filter(c => c.id === cur || !o.why(c)), shown = onOf.size ? fit.filter(c => !onOf.has(c.id)).concat(fit.filter(c => onOf.has(c.id))) : fit;   // (what the slot can take, and the card worn; the free ones first)
    const tile = (c) => {
        const id = c ? c.id : null, worn = id === cur, off = !id && !cur;   // (EMPTY with nothing on: nothing to take off)
        const t = _cdEl("button", "cp-tile" + (worn ? " worn" : "") + (off ? " off" : "") + (c ? "" : " empty")); t.type = "button"; t.setAttribute("data-card", id || "");
        t.appendChild(_cdEl("span", "cp-nm", c ? c.name : "EMPTY"));   // (first: the tile reads as the card's name)
        const st = c ? (worn ? "WORN" : "") : cur ? "TAKE IT OFF" : ""; if (st) t.appendChild(_cdEl("span", "cp-st", st));
        if (c) { t.appendChild(_cdChip(c, true)); t.appendChild(_cdCard(c, "")); } else { const e = _cdEl("div", "cp-blank"); e.appendChild(_cdEl("span", null, "EMPTY")); t.appendChild(e); }   // (WORN is the tile's own mark: the card's face keeps no state line)
        if (c) { t.style.setProperty("--e", _cpCol(c)); if (!worn && !o.noEmpty) t.appendChild(_cdEl("span", "cp-rep", curCard ? "REPLACES " + curCard.name : "INTO THE EMPTY SLOT")); }   // (IN GLASS: its glow, and what it replaces)
        const w = c ? onOf.get(id) : null;
        if (w) {   // (on another creature: whose, and that a tap takes it off it)
            const p = _cdEl("span", "cp-on"), cv = _cdEl("canvas"), tx = _cdEl("span", "cp-ont"); cv.width = cv.height = 72; p.appendChild(cv); try { if (typeof _ccThumb === "function") _ccThumb(cv, w); } catch (e) { /* its name alone */ }
            tx.appendChild(_cdEl("i", null, "TAKE IT FROM")); tx.appendChild(_cdEl("b", null, _cpWho(w))); p.appendChild(tx); if (typeof _ccColour === "function") p.style.setProperty("--w", _ccColour(w.element));
            t.classList.add("other"); t.appendChild(p);
        }
        if (off) t.disabled = true; else _cdClick(t, () => { o.put(id); cardPickClose(); });
        rail.appendChild(t);
    };
    const curCard = cur ? o.cards.find(c => c.id === cur) || null : null;
    if (!o.noEmpty) tile(null); for (const c of shown) tile(c);   // (noEmpty: nothing to take off, EVOLVE's picker)
    _cpSide(box, o, curCard);
    const others = shown.filter(c => onOf.has(c.id)).length; if (others) _cpTabs(box, rail, shown.filter(c => c.id !== cur).length, others, () => { rail.scrollLeft = 0; centre(); });
    const arrow = (cls, dir, label) => { const a = _cdEl("button", "cp-arrow " + cls, label); a.type = "button"; a.setAttribute("aria-label", dir < 0 ? "BACK" : "ON"); _cdClick(a, () => { const w = ((rail.children[1] || rail.firstChild || {}).offsetWidth || 240) + 18; if (typeof rail.scrollBy === "function") rail.scrollBy({ left: dir * w, behavior: "smooth" }); else rail.scrollLeft += dir * w; }); return a; };
    wrap.appendChild(arrow("prev", -1, "‹")); wrap.appendChild(rail); wrap.appendChild(arrow("next", 1, "›")); box.appendChild(wrap);
    box.appendChild(_cdEl("div", "cp-note", shown.some(c => c.id !== cur) ? o.note || "TAP A CARD TO PUT IT ON" : o.cards.length ? "NO OTHER CARD FITS" : o.noEmpty ? "NO ENERGY CARDS · THEY COME IN PACKS" : "NO CARDS IN YOUR HAND"));
    root.appendChild(box);
    const vis = t => !!t && !(t.offsetWidth === 0 && t.getClientRects && !t.getClientRects().length);   // (in glass the card worn is out of the row: the column's)
    const pick = () => { const worn0 = rail.querySelector ? rail.querySelector(".cp-tile.worn") : null; return vis(worn0) ? worn0 : [...rail.children].find(t => vis(t) && !(t.classList && (t.classList.contains("worn") || t.classList.contains("empty")))) || rail.children[1] || rail.firstChild || null; };   // (the card worn in the middle, else the first card: chosen once the screen is shown)
    const centre = () => { const sel = pick(); if (sel && Number.isFinite(sel.offsetLeft) && rail.clientWidth) { const sb = rail.style.scrollBehavior; rail.style.scrollBehavior = "auto"; rail.scrollLeft = sel.offsetLeft + sel.offsetWidth / 2 - rail.clientWidth / 2; rail.style.scrollBehavior = sb; } _cpCentre(rail); };   // (opened on it at once, not slid to)
    root._cpGo = centre; if (root.classList && root.classList.contains("open")) centre(); if (typeof requestAnimationFrame === "function") requestAnimationFrame(centre); else centre();
    let q = false; rail.addEventListener("scroll", () => { if (q) return; q = true; const go = () => { q = false; _cpCentre(rail); }; if (typeof requestAnimationFrame === "function") requestAnimationFrame(go); else go(); });
}
// ALL · FREE · ON OTHERS over the row: which cards it shows (every time it opens: ALL)
function _cpTabs(box, rail, all, others, moved) {
    const bar = _cdEl("div", "cp-tabs"); bar.setAttribute("role", "tablist");
    const show = k => { for (const b of bar.children) { const on = b.getAttribute("data-show") === k; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); }
        for (const t of rail.children) t.classList.toggle("hid", k === "others" ? !t.classList.contains("other") : k === "free" && t.classList.contains("other")); moved(); };
    for (const [k, label, n] of [["all", "ALL", all], ["free", "FREE", all - others], ["others", "ON OTHERS", others]]) {
        const b = _cdEl("button", "cp-tab" + (k === "all" ? " on" : "")); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("data-show", k); b.setAttribute("aria-selected", k === "all" ? "true" : "false");
        b.appendChild(_cdEl("span", null, label)); b.appendChild(_cdEl("b", null, String(n))); if (!n) b.disabled = true; else _cdClick(b, () => show(k)); bar.appendChild(b);
    }
    box.appendChild(bar);
}
// THE EQUIP LIBRARY IN GLASS (the owner, 2026-12-21: "Make it [glass], make it more appealing"; draft B, "I like B, but one of the cards, it looks like it's cut off a little bit. Just fix that";
// docs/UI-STYLE.md "The equip library in glass"): the glass look's own parts, shown only there (game.html THE EQUIP LIBRARY IN GLASS): a column at the left with the slot, the follower (its picture,
// name, level, element and class) and the card worn now, pinned while the others slide; each card glowing in its colour with a line, REPLACES (its name) or INTO THE EMPTY SLOT; the card nearest
// the row's middle bigger and lit (.ctr), the row three cards wide so none is cut when it stops. The card worn stays in the row for the old look (hidden in glass: it is the column's).
function _cpCol(c) { try { return typeof _cdKindCol === "function" ? _cdKindCol(c) : "#8fe3ff"; } catch (e) { return "#8fe3ff"; } }
function _cpCentre(rail) {
    const kids = rail.children; if (!kids || !kids.length || !rail.getBoundingClientRect) return;
    const r = rail.getBoundingClientRect(), mid = r.left + r.width / 2; let best = null, bd = Infinity;
    for (const t of kids) { if (t.offsetParent === null && t.getClientRects && !t.getClientRects().length) continue; const b = t.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = t; } }
    // (.near: the cards within CP_NEAR of the middle, the only ones drawn in glass: a card each for every card owned was more than an iPad's graphics could hold, the owner's crash of 2026-12-25)
    const row = []; for (const t of kids) if (t.classList && !(t.offsetParent === null && t.getClientRects && !t.getClientRects().length)) row.push(t); const at = row.indexOf(best);
    for (const t of kids) if (t.classList) { const i = row.indexOf(t); t.classList.toggle("ctr", t === best); t.classList.toggle("near", i >= 0 && Math.abs(i - at) <= CP_NEAR); }
}
const CP_NEAR = 3;
function _cpSide(box, o, cur) {
    const side = _cdEl("div", "cp-side"), [slot, ...rest] = String(o.title || "").split(" · ");
    side.appendChild(_cdEl("div", "cp-sslot", slot)); side.appendChild(_cdEl("div", "cp-ssub", o.side || (o.noEmpty ? "GIVE ONE UP FOR GOOD" : "CHOOSE A CARD")));
    const f = o.who && typeof o.who === "object" ? o.who : null;
    if (f) {
        const pic = _cdEl("div", "cp-spic"), cv = _cdEl("canvas"); cv.width = cv.height = 280; pic.appendChild(cv); side.appendChild(pic);
        try { if (typeof _ccThumb === "function") _ccThumb(cv, f); } catch (e) {}
        const el = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === f.element) : null; if (el) side.style.setProperty("--fc", el.color);
        const cls = ({ brawler: "BRAWLER", sniper: "MAGE", camper: "TECHNICIAN" })[f.role === "hybrid" ? "brawler" : f.role] || "BRAWLER";
        side.appendChild(_cdEl("div", "cp-snm", _cpWho(f)));
        const sub = _cdEl("div", "cp-ssb"); sub.appendChild(_cdEl("span", null, "LV " + (f.level || 1) + " · ")); sub.appendChild(_cdEl("b", null, el ? String(el.label || el.id).toUpperCase() : "NEUTRAL")); sub.appendChild(_cdEl("span", null, " · " + cls + (f.evolved ? " · EVOLVED" : ""))); side.appendChild(sub);
    } else side.appendChild(_cdEl("div", "cp-snm", rest.length ? rest.join(" · ") : o.who === "you" ? "YOU" : ""));
    if (!o.noEmpty) {
        side.appendChild(_cdEl("div", "cp-sk", "WORN NOW"));
        if (cur) {
            const chip = _cdEl("div", "cp-schip"), ic = _cdEl("span", "cp-sci"); chip.style.setProperty("--e", _cpCol(cur));
            ic.innerHTML = typeof cardIconHas === "function" && cardIconHas(cur.id) ? cardIconSvg(cur.id) : "◆"; chip.appendChild(ic);
            let kind = "", text = cur.text || ""; try { if (typeof equipKindLabel === "function") kind = equipKindLabel(cur) || ""; } catch (e) {} try { if (typeof equipShortText === "function" && cur.kind !== "energy") text = equipShortText(cur) || text; } catch (e) {}
            chip.appendChild(_cdEl("i", null, kind)); chip.appendChild(_cdEl("b", null, cur.name)); chip.appendChild(_cdEl("span", null, text)); side.appendChild(chip);
        } else side.appendChild(_cdEl("div", "cp-schip none", "EMPTY SLOT"));
    }
    box.appendChild(side);
}
// the pickers: a follower's CARD 1 or CARD 2, its SPECIAL ATTACK, your own slot
function _cpWho(f) { return typeof unitTypeLabel === "function" ? unitTypeLabel(f && f.isFollower === undefined && f.role ? Object.assign({}, f, { isFollower: true }) : f) : "FOLLOWER"; }   // (one on its way back, its waiting entry, is named as a follower)
function equipFollowerPick(f, slot) {
    return cardPickOpen({ who: f, key: "card" + slot, title: "CARD " + (slot + 1) + " · " + _cpWho(f), col: "#ffe733", cur: equipSlots(f)[slot] || null,
        cards: equipUsableCards().filter(c => !c.attack), why: c => equipWhyNot(f, c.id, slot), put: id => equipPut(f, slot, id), wearer: equipOneEach() ? c => equipWearer(c.id, f) : null });
}
function equipSpecialPick(f) {
    return cardPickOpen({ who: f, key: "special", title: "SPECIAL ATTACK · " + _cpWho(f), sub: "ITS PRIMARY ATTACK WHILE SET", col: "#ff9a3a", cur: f.special || null,
        cards: equipSpecialCards(), why: c => equipSpecialWhyNot(f, c.id), put: id => equipSpecialPut(f, id), wearer: equipOneEach() ? c => equipWearer(c.id, f) : null });
}
function equipPlayerPick(slot) {
    return cardPickOpen({ who: "you", key: "pslot" + slot, title: "YOUR SLOT " + (slot + 1), col: "#ffe733", cur: equipPlayer[slot] || null,
        cards: equipUsableCards(), why: c => equipPlayerWhyNot(c.id, slot), put: id => equipPlayerPut(slot, id) });
}
// ── EQUIP NOW (build 2026-11-07rr; the owner: "whenever you open up a new pack or whenever you're looking through your collection, you can select equip now and it pulls up a sliding roster menu where you can
// select the follower that you want to equip the card to, and it shows the creatures that have two cards that you are able to replace the card with, and it shows a new feature that allows you to switch the cards
// from that menu as well"). EQUIP NOW is under the card on the collection's stage and under each card a pack just dealt (_cdRevealBox). It opens a pop-out over the sheet, as the card picker is over the roster: the
// card, and a row of the followers it fits sliding sideways (the squad first, as the roster's strip; a Player card: YOU alone). A follower it does not fit is not shown. Each tile: its picture on its backdrop, its
// name, element and level, and its slots, CARD 1 and CARD 2 (a card attack: its SPECIAL ATTACK; YOU: YOUR SLOT 1 and 2), each with the card on it as a mini card and what a tap does: EQUIP HERE (empty), SWITCH
// (another card is on it: that card comes off and stays yours, this one goes on), WORN ✓ (this card is on it); a slot that cannot take it says why. The pop-out stays open after a card goes on, saying what
// changed (the same card can go on more followers); ✕, a tap outside its box or Escape closes it. The rules are js/cards.js equipNowPut's.
// AN ENERGY CARD (build 2026-11-10d, from a pack's reveal; id "energy:<element>", js/energy.js): every follower is listed (any can hold one), each with its energy slots, ENERGY (1, unevolved) or ENERGY 1 to 3
// (evolved): EQUIP HERE, SWITCH ⇄ (the card there comes back to you), IN IT ✓, or why not; under them, what its energy cards do now. The rules are js/energy.js energyWhyNot and energyPut's.
let _ceId = null, _ceSaid = "";
function equipNowIsOpen() { return !!_ceId; }
function _ceCard(id) { return equipCard(id) || (typeof energyCardEl === "function" && energyCardEl(id) ? energyCardOf(energyCardEl(id)) : null); }
function equipNowOpen(id) {
    if (!_ceCard(id) || _cdEnergyNoSlots(_ceCard(id)) || typeof document === "undefined" || !document.body) return false;   // (an energy card under EVOLVING BY SACRIFICE: no slots to list)
    _ceId = id; _ceSaid = ""; let root = document.getElementById("cardEquip");
    if (!root) { root = _cdEl("div"); root.id = "cardEquip"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); document.body.appendChild(root); root.addEventListener("click", ev => { if (ev.target === root) equipNowClose(); }); }
    _ceRender(root, true); if (root.classList) root.classList.add("open");
    return true;
}
function equipNowClose() {
    _ceId = null; _ceSaid = "";
    const root = typeof document !== "undefined" ? document.getElementById("cardEquip") : null; if (root) { if (root.classList) root.classList.remove("open"); root.textContent = ""; }
    newCardsFresh();   // (an EQUIP NOW of js/newcards.js says who wears it now)
}
// who it can go on: YOU for a Player card; else the followers it fits (yours, up, not clones), in the roster strip's order (js/commandcenter.js _ccStripSort: the squad first)
function _ceWho(c) {
    if (c.kind === "player") return ["you"];
    const list = (typeof followers !== "undefined" ? followers : []).filter(f => f && !f.dead && f.isFollower === true && f.team === "green" && (c.kind === "energy" || !equipFit(f, c)));   // (an energy card: any follower)
    return typeof _ccStripSort === "function" ? list.sort(_ccStripSort) : list;
}
function _ceNeed(c) { return String(equipFit({ isFollower: true }, c) || "").replace(" · EVOLVE FIRST", ""); }   // (what a follower must be for it: FOR FIRE FOLLOWERS)
// one follower's tile (or YOU's): its picture, name and slots
function _ceTile(c, who, root) {
    const you = who === "you", t = _cdEl("div", "ce-tile" + (you ? " you" : "")), col = you ? "#ffe733" : typeof _ccColour === "function" ? _ccColour(who.element) : "#8fe3ff"; t.style.setProperty("--c", col);
    if (!you && typeof cardArtUnitClass === "function") cardArtMark(t, cardArtUnitClass(who));   // (its backdrop, as on the roster: js/cardart.js)
    const cv = _cdEl("canvas", "ce-pic"); cv.width = 96; cv.height = 96;
    try { if (you) { if (typeof _ccYouThumb === "function") _ccYouThumb(cv); } else if (typeof _ccThumb === "function") _ccThumb(cv, who); } catch (e) { /* the tile without its picture */ }
    t.appendChild(cv);
    const name = you ? "YOU" : _cpWho(who), squad = !you && typeof partyIsMember === "function" && partyIsMember(who);
    t.appendChild(_cdEl("div", "ce-nm", name));
    t.appendChild(_cdEl("div", "ce-sub", you ? (typeof playerClassKey !== "undefined" && playerClassKey ? _equipClassLabel(playerClassKey) : "THE PLAYER") : (typeof _ccElLabel === "function" ? _ccElLabel(who.element) : String(who.element || "").toUpperCase()) + " · LV " + (who.level || 1) + (squad ? " · SQUAD" : "")));
    const box = _cdEl("div", "ce-slots");
    if (c.kind === "energy") { _ceEnergySlots(c, who, box, root); t.appendChild(box); t.appendChild(_cdEl("div", "ce-en-n", energyRowNote(who, energyHeld().length > 0))); return t; }
    const add = (slot, label, cur) => {
        const on = cur ? equipCard(cur) : null, worn = !!on && on.id === c.id, why = worn ? null : equipNowWhyNot(you ? "you" : who, slot, c.id);
        const b = _cdEl("button", "ce-slot " + (worn ? "worn" : why ? "off" : on ? "full" : "open")); b.type = "button"; b.setAttribute("data-slot", String(slot));
        b.appendChild(_cdEl("span", "ce-sk", label));
        if (on) b.appendChild(_cdMini(on, "span")); else { const e = _cdEl("span", "ce-empty"); e.appendChild(_cdEl("span", null, "EMPTY")); b.appendChild(e); }
        const say = worn ? "WORN ✓" : why || (on ? "SWITCH ⇄" : "EQUIP HERE"); b.appendChild(_cdEl("span", "ce-do", say));
        b.setAttribute("aria-label", name + " · " + label + " · " + (on ? on.name : "EMPTY") + " · " + say);
        if (worn || why) b.disabled = true;
        else _cdClick(b, () => {
            const from = !you && equipOneEach() ? equipWearer(c.id, who) : null, ok = equipNowPut(you ? "you" : who, slot, c.id);
            _ceSaid = ok ? (on ? on.name + " OFF · " : "") + c.name + " ON · " + (you ? label : name + " · " + label) + (from ? " · OFF " + _cpWho(from) : "") : "IT COULD NOT GO ON · " + (equipNowWhyNot(you ? "you" : who, slot, c.id) || "NOTHING CHANGED");
            _ceRender(root); cardsRender(); if (typeof ccRender === "function") ccRender();   // (the sheet under it says who wears it now; it waits while a pack's reveal is up)
        });
        box.appendChild(b);
    };
    if (you) for (let s = 0; s < EQUIP.playerSlots; s++) add(s, "YOUR SLOT " + (s + 1), equipPlayer[s] || null);
    else if (c.attack) add("special", "SPECIAL ATTACK", who.special || null);
    else { const cur = equipSlots(who); for (let s = 0; s < EQUIP.followerSlots; s++) add(s, "CARD " + (s + 1), cur[s]); }
    t.appendChild(box);
    return t;
}
// an ENERGY CARD's slots on a follower's tile (build 2026-11-10d): each slot's card as a chip in its element's colour (EMPTY dashed), and what a tap does
function _ceEnergySlots(c, who, box, root) {
    const s = energySlots(who), many = s.length > 1; box.classList.add("en");
    s.forEach((cur, slot) => {
        const label = many ? "ENERGY " + (slot + 1) : "ENERGY", worn = cur === c.el, why = worn ? null : energyWhyNot(who, slot, c.el);
        const b = _cdEl("button", "ce-slot " + (worn ? "worn" : why ? "off" : cur ? "full" : "open")); b.type = "button"; b.setAttribute("data-slot", "en" + slot);
        b.appendChild(_cdEl("span", "ce-sk", label));
        const chip = _cdEl("span", "ce-enc" + (cur ? " on" : ""), cur ? energyLabel(cur) : "EMPTY"); chip.style.setProperty("--c", cur ? energyColor(cur) : "#cfd8e3"); b.appendChild(chip);
        const say = worn ? "IN IT ✓" : why || (cur ? "SWITCH ⇄" : "EQUIP HERE"); b.appendChild(_cdEl("span", "ce-do", say));
        b.setAttribute("aria-label", _cpWho(who) + " · " + label + " · " + (cur ? energyLabel(cur) + " ENERGY" : "EMPTY") + " · " + say);
        if (worn || why) b.disabled = true;
        else _cdClick(b, () => {
            const ok = energyPut(who, slot, c.el);
            _ceSaid = ok ? (cur ? energyLabel(cur) + " ENERGY BACK TO YOU · " : "") + c.name + " IN · " + _cpWho(who) + " · " + label + " · " + (energySlotRole(who, slot) || "") : "IT COULD NOT GO IN · " + (energyWhyNot(who, slot, c.el) || "NOTHING CHANGED");
            _ceRender(root); _cdRevealEnergyRefresh(); cardsRender(); if (typeof ccRender === "function") ccRender();   // (the sheet waits while a pack's reveal is up; the reveal's own counts are brought up to date in place)
        });
        box.appendChild(b);
    });
}
// a pack's reveal is never drawn again while it is up: after an energy card goes in from it, its energy cards' counts and EQUIP NOW buttons are brought up to date where they are
function _cdRevealEnergyRefresh() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    for (const sl of document.querySelectorAll('.cr-overlay .cr-slot[data-id^="energy:"]')) {
        const c = _ceCard(sl.getAttribute("data-id")); if (!c) continue;
        const tag = sl.querySelector(".cr-tag"), eq = sl.querySelector(".cr-eq"), why = _cdEquipNowWhy(c); if (tag) tag.textContent = "ENERGY CHIP · YOU HOLD " + energyCount(c.el);
        if (!eq) continue; eq.disabled = !!why; const bs = eq.querySelector(".cd-bs");
        if (why) { if (bs) bs.textContent = why; else eq.appendChild(_cdEl("span", "cd-bs", why)); } else if (bs) bs.remove();
    }
}
function _ceRender(root, first) {
    const c = _ceCard(_ceId); if (!c) { equipNowClose(); return; }
    const old = root.querySelector ? root.querySelector(".cp-rail") : null, keep = !first && old ? old.scrollLeft : 0;   // (the place in the row, kept after a card goes on)
    root.textContent = "";
    const en = c.kind === "energy", box = _cdEl("div", "cp-box ce-box"); box.style.setProperty("--c", "#19e6c1");
    const head = _cdEl("div", "cp-head"), pic = _cdMini(c, "span"), hl = _cdEl("div", "cp-hl"); pic.classList.add("ce-card"); if (en) pic.classList.remove("locked"); { const big = typeof glassOn === "function" && glassOn() && !en ? _cdCard(c, "") : null, art = big && big.querySelector ? big.querySelector(".cd-art") : null; if (art) { const h = _cdEl("span", "ce-big"); h.appendChild(art); head.appendChild(h); } else head.appendChild(pic); }   // (in glass its real face, small)   // (an energy card is counted, not kept: never "locked")
    hl.appendChild(_cdEl("div", "cp-title", "EQUIP NOW · " + c.name)); hl.appendChild(_cdEl("div", "cp-sub", en ? "ENERGY CHIP · YOU HOLD " + energyCount(c.el) + " · " + c.text : equipKindLabel(c) + " · " + equipShortText(c)));
    const who = _ceWho(c), n = who.length;
    hl.appendChild(_cdEl("div", "cp-sub", c.kind === "player" ? "A PLAYER CARD · IT GOES IN ONE OF YOUR TWO SLOTS" : en ? n + (n === 1 ? " FOLLOWER" : " FOLLOWERS") + " · THEIR ENERGY SLOTS · YOUR SQUAD FIRST" : n ? (c.attack ? "A SPECIAL ATTACK · " : "") + n + (n === 1 ? " FOLLOWER IT FITS" : " FOLLOWERS IT FITS") + " · YOUR SQUAD FIRST" : ""));
    head.appendChild(hl);
    const x = _cdEl("button", "cp-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "CLOSE"); _cdClick(x, () => equipNowClose()); head.appendChild(x); box.appendChild(head);
    const wrap = _cdEl("div", "cp-wrap"), rail = _cdEl("div", "cp-rail");
    if (n) for (const w of who) rail.appendChild(_ceTile(c, w, root));
    else rail.appendChild(_cdEl("div", "ce-none", en ? "NO FOLLOWERS YET" : "NONE OF YOUR FOLLOWERS FITS IT · " + _ceNeed(c)));
    const arrow = (cls, dir, label) => { const a = _cdEl("button", "cp-arrow " + cls, label); a.type = "button"; a.setAttribute("aria-label", dir < 0 ? "BACK" : "ON"); _cdClick(a, () => { const w = ((rail.firstChild || {}).offsetWidth || 236) + 18; if (typeof rail.scrollBy === "function") rail.scrollBy({ left: dir * w, behavior: "smooth" }); else rail.scrollLeft += dir * w; }); return a; };
    wrap.appendChild(arrow("prev", -1, "‹")); wrap.appendChild(rail); wrap.appendChild(arrow("next", 1, "›")); box.appendChild(wrap);
    const takes = !en && equipNowTakes(c.id) ? " · IT GOES INTO YOUR HAND AS IT GOES ON (" + equipHand.length + " OF " + EQUIP.startPick + ")" : "";
    const from0 = !en && equipOneEach() ? equipWearer(c.id) : null;   // (on one creature at a time: who it would come off)
    box.appendChild(_cdEl("div", "cp-note" + (_ceSaid ? " said" : ""), _ceSaid || (n ? "TAP A SLOT · EQUIP HERE FILLS AN EMPTY ONE · SWITCH PUTS IT IN PLACE OF THE CARD THERE, WHICH " + (en ? "COMES BACK TO YOU" : "STAYS YOURS") + takes + (from0 ? " · IT COMES OFF " + _cpWho(from0) : "") : "")));
    root.appendChild(box);
    if (keep && rail.style) { rail.style.scrollBehavior = "auto"; rail.scrollLeft = keep; rail.style.scrollBehavior = ""; }   // (at once, not a slide back from the start)
}
// ── YOU, ON THE ROSTER (build 2026-11-01l; the owner: "a new player icon and player card in the roster that the player can equip their cards to their own player"): the player's card in view (js/commandcenter.js
// _ccFocusDraw) shows its two cards, each a mini card as the collection's (a tap opens its list); the settings column has YOUR SLOT 1 and YOUR SLOT 2, drop-downs as a follower's CARD 1 and CARD 2, listing the hand
// (Player cards only since Build B, the Universal kind retired; since build 2026-11-07pp the picker shows only the ones that fit, js/cards.js equipPlayerWhyNot)
// A ROLE ASLEEP (a Player card for a class you are not now: js/cards.js equipPlayerAwake; the owner, 2026-11-02: "greyed out and inactive, until the player switches back") is greyed in both, marked ASLEEP, and says whose it is.
function equipPlayerSig() { return [equipPlayer.join(","), equipHand.join(","), equipFound.join(","), equipUsableCards().length, typeof playerClassKey !== "undefined" ? playerClassKey : ""].join("|"); }   // (what the player's card and its column must redraw for: the class too, which wakes a role or puts it to sleep)
function _cdAsleep(c) { return !!c && typeof equipPlayerAwake === "function" && !equipPlayerAwake(c.id); }
function equipPlayerRosterDraw(side) {
    if (typeof _ccEl !== "function") return;
    const hand = equipUsableCards(), mine = hand.filter(c => c.kind === "player").length;
    side.appendChild(_ccEl("div", "cc-sec", "YOUR CARDS · " + EQUIP.playerSlots + " SLOTS · PLAYER CARDS ONLY"));
    let asleep = null;
    for (let slot = 0; slot < EQUIP.playerSlots; slot++) {
        const card = equipCard(equipPlayer[slot]), zz = _cdAsleep(card); if (zz) asleep = card;
        _ccDropdown(side, "pslot" + slot, "YOUR SLOT " + (slot + 1) + (zz ? " · ASLEEP" : ""), card ? card.name : "EMPTY", zz ? "#8a8f9e" : "#ffe733", () => equipPlayerPick(slot), _cpOff(card, hand.some(c => !equipPlayerWhyNot(c.id, slot)), hand.length, "NO CARDS IN YOUR HAND"), card ? _cdChip(card, true) : null, card ? equipShortText(card) : null);   // (ASLEEP in the slot's small label: the name keeps its place)
    }
    side.appendChild(_ccEl("div", "cc-note", asleep ? asleep.name + " IS ASLEEP: IT WAKES WHEN YOU ARE A " + _equipClassLabel(asleep.match) + " AGAIN" : !hand.length ? "TAKE CARDS INTO THE RUN FROM THE CARDS SCREEN: THEY ARE LISTED HERE" : !mine ? "NO PLAYER CARD IN YOUR HAND: ONLY THOSE FIT YOU" : "EACH FOLLOWER'S TWO CARDS ARE ON ITS OWN PAGE OF THE ROSTER"));
}
// the player's two cards on its card in view: a mini card for each (or an empty place); `onTap(slot)` opens that slot's list
function equipPlayerSlotsBox(onTap) {
    const box = _cdEl("div", "cf-pcards");
    for (let slot = 0; slot < EQUIP.playerSlots; slot++) {
        const c = equipCard(equipPlayer[slot]), cell = _cdEl("div", "cf-pslot"); cell.appendChild(_cdEl("span", "cf-pk", "SLOT " + (slot + 1)));
        let m; const zz = !!c && _cdAsleep(c);
        if (c) { m = _cdMini(c); m.classList.add("worn"); if (zz) { m.classList.add("asleep"); m.setAttribute("aria-label", (m.getAttribute("aria-label") || c.name) + " · ASLEEP"); } }
        else { m = _cdEl("button", "cd-mini cf-pempty"); m.type = "button"; m.appendChild(_cdEl("span", null, "EMPTY")); m.setAttribute("aria-label", "YOUR SLOT " + (slot + 1) + " · EMPTY"); }
        _cdClick(m, () => { if (typeof onTap === "function") onTap(slot); });
        cell.appendChild(m); if (zz) cell.appendChild(_cdEl("span", "cf-pzz", "ASLEEP"));   // (under the card, so the two slots' cards stay level)
        box.appendChild(cell);
    }
    return box;
}

function initCardsUi() {
    if (typeof document === "undefined" || !document.body || document.getElementById("cardsRoot")) return;
    const root = _cdEl("div"); root.id = "cardsRoot"; document.body.appendChild(root);
    window.addEventListener("keydown", e => { if (!e || e.key !== "Escape") return; if (_ceId) equipNowClose(); else if (cardsPanelOpen) { if (_cdReveal) _cdRevealClose(); else cardsClose(); } });   // (EQUIP NOW's pop-out first, then a pack's reveal, then the sheet)
}
try { initCardsUi(); } catch (e) { /* no page (the test sandbox): the rules in js/cards.js still work */ }
