// THE DECK'S SHEET IN GLASS, the drafts (docs/UI-STYLE.md "The deck's sheet in glass: the interview", the owner, 2026-12-21). Loaded into the live game by design/ui-glass/deck-shoot.js;
// not part of the game. It draws, from the game's own decks and cards, the CARDS sheet's DECKS tab as the drafts: the deck boxes (YOUR DECKS) and the builder, the collection's cards on the
// left and the deck as a column of tiles (A) or tabs (B) on the right, a toggle for which of the two is shown in full, the energy chips with their share bar. Static pictures: the drag is shown,
// not wired. The sizes, colours and words are the agent's.
/* global deckAt, deckList, deckInUseIndex, deckCount, deckHas, deckKeyEnergy, deckKeyTactic, deckKeyOwned, deckElements, tacticIds, tacticDef, tacticOwned, tacticCardOf, tacticCost,
   tacticClassCard, tacticElement, tacticType, energyColor, energyLabel, energyCount, energyCardOk, ELEMENTS, ELEMENT_ICON, iconSVG, cardIconSvg, _cdCard, DECKS */
(function () {
    const E = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const elIcon = (el, size) => el && el !== "none" && ELEMENT_ICON[el] ? iconSVG(ELEMENT_ICON[el], "#fff", size || 16) : '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="none" stroke="#fff" stroke-width="2.2"/></svg>';
    const deckCol = d => { const els = deckElements(d); return els.length ? energyColor(els[0]) : "#9fb0d0"; };
    const tCol = id => { const el = tacticElement(id); return el ? energyColor(el) : "#9fb0d0"; };
    const TYPE = { modify: "MODIFY", action: "ACTION", twice: "ACT TWICE", resonance: "RESONANCE", team: "TEAM" };
    const TYPE_COL = { modify: "#ff9a3c", action: "#ffe23a", twice: "#c58bff", resonance: "#5ff0ff", team: "#6dffb0" };   // (the card face's bands, game.html .fc-band)
    const costOf = id => tacticClassCard(id) ? "FREE" : String(tacticCost(id));
    function energyEls(d) { return ELEMENTS.map(e => e.id).filter(el => energyCardOk(el) && (energyCount(el) > 0 || deckHas(d, deckKeyEnergy(el)))); }
    function deckTactics(d) { const out = []; for (const id of tacticIds()) { const n = deckHas(d, deckKeyTactic(id)); if (n) out.push([id, n]); } return out.sort((a, b) => (tacticClassCard(a[0]) ? 0 : tacticCost(a[0])) - (tacticClassCard(b[0]) ? 0 : tacticCost(b[0])) || tacticDef(a[0]).name.localeCompare(tacticDef(b[0]).name)); }
    function owned() { return tacticIds().filter(id => tacticOwned(id) > 0); }

    // THE SHARE BAR: the deck's energy chips by element, as one bar, and the words under it
    function shareBar(d) {
        const w = E("div", "dk-share"), bar = E("div", "dk-sbar"), els = energyEls(d).filter(el => deckHas(d, deckKeyEnergy(el))), n = deckCount(d, "energy");
        for (const el of els) { const k = deckHas(d, deckKeyEnergy(el)), s = E("i"); s.style.flex = k; s.style.setProperty("--e", energyColor(el)); bar.appendChild(s); }
        if (!n) bar.appendChild(E("i", "none"));
        w.appendChild(bar);
        w.appendChild(E("div", "dk-slab", els.map(el => '<b style="color:' + energyColor(el) + '">' + energyLabel(el) + "</b> " + Math.round(100 * deckHas(d, deckKeyEnergy(el)) / n) + "%").join(" · ") || "NO ENERGY CHIPS YET"));
        return w;
    }
    function chips(d) {
        const g = E("div", "dk-chips");
        for (const el of energyEls(d)) {
            const k = deckHas(d, deckKeyEnergy(el)), own = energyCount(el), c = E("div", "dk-chip" + (k ? " in" : "")); c.style.setProperty("--e", energyColor(el));
            c.appendChild(E("button", "dk-pm", "\u2212")); const mid = E("div", "dk-cm", elIcon(el, 15) + "<b>" + k + "</b><small>/" + own + "</small>"); c.appendChild(mid); c.appendChild(E("button", "dk-pm", "+"));
            if (!k) c.firstChild.disabled = true; if (k >= own) c.lastChild.disabled = true; g.appendChild(c);
        }
        return g;
    }
    function countHead(d) {
        const n = deckCount(d), h = E("div", "dk-count");
        h.innerHTML = '<div class="dk-cn"><b>' + n + '</b><span>/ ' + DECKS.size + '</span><em>IN YOUR DECK</em></div><div class="dk-cbar"><i style="width:' + (100 * n / DECKS.size) + '%"></i><u style="left:' + (100 * DECKS.least / DECKS.size) + '%"></u></div>';
        return h;
    }
    // A TILE (A): the cost gem, the name, the symbol faded at the right, ×n
    function tile(id, n, extra) {
        const d = tacticDef(id), t = E("div", "dk-tile" + (extra ? " " + extra : "")); t.style.setProperty("--e", tCol(id));
        t.innerHTML = '<i class="dk-gem' + (costOf(id) === "FREE" ? " free" : "") + '">' + costOf(id) + '</i><b class="dk-tn">' + d.name + '</b><i class="dk-sym">' + cardIconSvg(id) + '</i><i class="dk-x">\u00d7' + n + "</i>";
        return t;
    }
    // A TAB (B): the top of the card's own face, stacked, the copies as edges behind it
    function tab(id, n) {
        const t = E("div", "dk-tab"); t.style.setProperty("--e", tCol(id)); t.style.setProperty("--t", TYPE_COL[tacticType(id)] || "#9fb0d0");
        for (let i = 1; i < Math.min(n, 3); i++) t.appendChild(E("i", "dk-edge e" + i));
        t.appendChild(E("div", "dk-tface", '<i class="dk-band">' + (TYPE[tacticType(id)] || "") + '</i><i class="dk-gem' + (costOf(id) === "FREE" ? " free" : "") + '">' + costOf(id) + '</i><b class="dk-tn">' + tacticDef(id).name + '</b><i class="dk-sym">' + cardIconSvg(id) + '</i><i class="dk-x">\u00d7' + n + "</i>"));
        return t;
    }
    function cell(id, d) {
        const own = tacticOwned(id), k = deckHas(d, deckKeyTactic(id)), c = E("div", "dk-cell" + (k >= own ? " all" : "")); c.style.setProperty("--e", tCol(id));
        c.appendChild(_cdCard(tacticCardOf(id)));
        const pips = E("div", "dk-pips"); for (let i = 0; i < own; i++) pips.appendChild(E("i", i < k ? "on" : "")); pips.appendChild(E("span", null, k >= own ? "ALL " + own + " IN" : k + " OF " + own + " IN"));
        c.appendChild(pips); return c;
    }
    function topBar(d, full) {
        const b = E("div", "dk-top");
        b.innerHTML = '<button class="dk-back">\u25c2 DECKS</button><div class="dk-name"><b>' + d.name + '</b><i>IN USE</i></div>'
            + '<div class="dk-seg"><span>IN FULL</span><button class="' + (full === "coll" ? "on" : "") + '">YOUR CARDS</button><button class="' + (full === "deck" ? "on" : "") + '">YOUR DECK</button></div>'
            + '<div class="dk-find">SEARCH \u00b7 A NAME OR A WORD</div><button class="dk-fit">FITS THIS DECK</button>';
        return b;
    }

    window.deckDraftBuilder = function (opts) {   // opts: { look: "A" | "B", full: "coll" | "deck", drag: a tactic id dragged over the deck }
        const o = opts || {}, d = deckAt(deckInUseIndex()), body = document.querySelector("#cardsRoot .cd-body"); body.textContent = ""; body.className = "cd-body decks dkd";
        const wrap = E("div", "dk-build " + (o.look || "A") + " full-" + (o.full || "coll")); wrap.appendChild(topBar(d, o.full || "coll"));
        const split = E("div", "dk-split"), coll = E("div", "dk-coll dk-pane gs-pane"), deck = E("div", "dk-deck dk-pane gs-pane" + (o.drag ? " drop" : ""));
        const mine = owned();
        if ((o.full || "coll") === "coll") {
            coll.appendChild(E("div", "dk-kick", "YOUR CARDS \u00b7 " + mine.length + " \u00b7 <b>DRAG ONE ONTO YOUR DECK</b>"));
            const g = E("div", "dk-grid"); mine.forEach(id => g.appendChild(cell(id, d))); coll.appendChild(g);
            deck.appendChild(countHead(d));
            deck.appendChild(E("div", "dk-kick", "ENERGY \u00b7 " + deckCount(d, "energy") + " CHIPS")); deck.appendChild(shareBar(d)); deck.appendChild(chips(d));
            deck.appendChild(E("div", "dk-kick", "CARDS \u00b7 " + deckCount(d, "tactic")));
            const list = E("div", "dk-list " + (o.look === "B" ? "tabs" : "tiles"));
            if (o.drag) { list.appendChild(tile(o.drag, "", "ghost")); list.lastChild.querySelector(".dk-x").textContent = "+1"; }
            deckTactics(d).forEach(([id, n]) => list.appendChild(o.look === "B" ? tab(id, n) : tile(id, n))); deck.appendChild(list);
            deck.appendChild(E("div", "dk-hint", o.drag ? "LET GO TO PUT ONE IN" : "DRAG ONE OUT TO TAKE IT OUT"));
        } else {
            coll.appendChild(E("div", "dk-kick", "YOUR CARDS \u00b7 " + mine.length));
            const list = E("div", "dk-list tiles"); mine.forEach(id => { const k = deckHas(d, deckKeyTactic(id)), own = tacticOwned(id); list.appendChild(tile(id, "", k >= own ? "out" : "")); list.lastChild.querySelector(".dk-x").textContent = (own - k) + " LEFT"; }); coll.appendChild(list);
            coll.appendChild(E("div", "dk-hint", "DRAG ONE ONTO YOUR DECK"));
            const hd = E("div", "dk-dhead"); hd.appendChild(countHead(d)); const en = E("div", "dk-den"); en.appendChild(E("div", "dk-kick", "ENERGY \u00b7 " + deckCount(d, "energy") + " CHIPS")); en.appendChild(shareBar(d)); hd.appendChild(en); deck.appendChild(hd); deck.appendChild(chips(d));
            deck.appendChild(E("div", "dk-kick", "CARDS \u00b7 " + deckCount(d, "tactic") + " \u00b7 <b>DRAG ONE OUT TO TAKE IT OUT</b>"));
            const g = E("div", "dk-grid dk-dgrid"); deckTactics(d).forEach(([id, n]) => { const c = E("div", "dk-cell stack"); c.style.setProperty("--e", tCol(id)); c.setAttribute("data-n", Math.min(n, 3)); for (let i = 1; i < Math.min(n, 3); i++) c.appendChild(E("i", "dk-edge e" + i)); c.appendChild(_cdCard(tacticCardOf(id))); c.appendChild(E("i", "dk-x big", "\u00d7" + n)); g.appendChild(c); }); deck.appendChild(g);
        }
        split.appendChild(coll); split.appendChild(deck); wrap.appendChild(split); body.appendChild(wrap);
        if (o.drag) { const gh = _cdCard(tacticCardOf(o.drag)); gh.classList.add("dk-drag"); document.getElementById("cardsRoot").appendChild(gh); }
    };

    // YOUR DECKS: each a deck box, its colour its main element's; NEW DECK an empty box
    window.deckDraftBoxes = function () {
        const body = document.querySelector("#cardsRoot .cd-body"); body.textContent = ""; body.className = "cd-body decks dkd";
        const use = deckInUseIndex(), top = E("div", "dk-btop"); top.innerHTML = '<div class="dk-kick big">YOUR DECKS \u00b7 ' + deckList().length + " OF " + DECKS.most + '</div><div class="dk-kick">A BATTLE DRAWS FROM THE DECK IN USE \u00b7 TAP A DECK TO BUILD IT</div>'; body.appendChild(top);
        const row = E("div", "dk-boxes");
        deckList().forEach((d, i) => {
            const col = deckCol(d), b = E("div", "dk-box" + (i === use ? " use" : "")); b.style.setProperty("--e", col);
            const syms = deckTactics(d).slice(0, 3).map(([id]) => '<i style="--e:' + tCol(id) + '">' + cardIconSvg(id) + "</i>").join("");
            const els = deckElements(d);
            b.innerHTML = '<div class="dk-bx"><i class="dk-lid"></i><i class="dk-front"></i><i class="dk-side"></i><div class="dk-bsyms">' + syms + '</div><div class="dk-bel">' + (els[0] ? elIcon(els[0], 22) : "") + "</div></div>"
                + '<div class="dk-binfo">' + (i === use ? '<em>IN USE</em>' : "") + "<b>" + d.name + "</b><span>" + deckCount(d) + " CARDS \u00b7 " + deckCount(d, "energy") + " ENERGY CHIPS \u00b7 " + deckCount(d, "tactic") + " CARDS</span></div>";
            b.querySelector(".dk-binfo").appendChild(shareBar(d));
            const act = E("div", "dk-bact"); act.innerHTML = '<button class="dk-use"' + (i === use ? " disabled" : "") + ">" + (i === use ? "IN USE" : "USE") + '</button><button class="dk-del">DELETE</button>'; b.appendChild(act);
            row.appendChild(b);
        });
        if (deckList().length < DECKS.most) { const n = E("div", "dk-box new"); n.innerHTML = '<div class="dk-bx"><b>+</b></div><div class="dk-binfo"><b>NEW DECK</b><span>AN EMPTY DECK TO BUILD</span></div>'; row.appendChild(n); }
        body.appendChild(row);
    };
})();
