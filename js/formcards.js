// ── A FOLLOWER'S OWN CARDS, BY ITS SPECIES AND ITS ELEMENT (docs/CARD-MAKERS.md §4c; the owner, 2026-12-26: "we need to begin working on changing the look of the energy cards and the attack cards and
// the movement cards and the block cards for each follower", asked how: "Base the follower cards on their element and species"; of the drafts "Yes to both, draw the rest of the creatures", then "Build
// them into the game once water and ground are done") ──
// On the uniform battle screen (js/battleui.js) an evolved follower's BASIC ATTACK, SECONDARY, ULTIMATE, MOVE and BLOCK are drawn here, not on the one card face (js/cardface.js asks: o.form): THE SPECIES
// IS THE BORDER, made of what its die is made of (js/dicecore.js): cracked stone (GOLEM), dark volcanic rock (MOLLUSK), black armour with legs (SPINE-LEG), the raw element (ELEMENTAL), gel (JELLY),
// machined metal (DRONE); THE ELEMENT IS THE COLOUR. Its attack keeps its own picture; its MOVE and BLOCK have the creature's own 3D model on them. A LOOK ONLY: the price, the words, the hexes are
// the card's own, as before (js/cardfan.js _cfOwnModel). A follower not evolved has no species yet, and keeps the one card face; so does a form with no border or picture here.
// AN ELEMENT'S EFFECT (the owner, the same day: "I want a card cards that hit with an elemental effect to have like an effect that's representative of their element. But not when a creature's attack has
// no element"): flames, arcs, frost, slime... round the edge of an attack the game types Elemental (js/damage.js DMG_FORM, DMG_ULT) and of no other; a physical attack's type is said in silver, and an
// ELEMENTAL's border does not glow on one. "also want the same effect on cards that get stronger if you meet the conditions" (cardCondSync): a card of your hand with a condition (js/cardbattle.js
// _CB_COND, and FESTER's) wears its element's effect while one of yours could use it with its condition met, and only then; one with no element, a plain gold light.
//   THE PICTURES  img/formcards/*.webp, baked by design/cards/species/src/bake.js: frame-<species>-<element>, <form>-move, <form>-block, fx-<element>; their addresses formCardSrc (js/imgmap.js)
//   THE STYLES    game.html's ".fk" rules
// Which attacks "have no element", the basic attack and the Ultimate wearing the look too, when a condition counts as met, the words of the kind line and every size are the agent's, PROVISIONAL.
const FORM_CARDS = {
    pic: { rotshard: -66, deadweight: -98 },   // how far up an attack's picture (360 x 504, the card's own size) sits in the window: -34, but these
    W: [264, 381, 314, 540, 381, 658, 406, 614, 611, 656, 629, 665, 578, 678, 665, 697, 645, 550, 666, 593, 552, 649, 693, 332, 427, 693, 521, 899, 701, 695, 626, 695, 654, 609, 577, 675, 663, 985, 702, 662, 620],   // its letters' widths (GL Saira, thousandths of their size, in CHARS' order), so a name is as big as fits and never cut
    CHARS: " !'+-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    name: 24, room: 164, foot: 10, footRoom: 172,   // a name's biggest letters and the width it has (px of 225); the bottom line's
    friends: { acceleratorbug: 1 },   // an Ultimate that hits only by its friends' hits (LAUNCH THE TEAM): it has no damage type of its own, and is not without damage
    fx: [[44, 18], [60, 16], [72, 14.4], [94, 12.4], [999, 11.9]],   // the words' size by how many there are
    TYPE: { basic: "BASIC ATTACK", move: "SECONDARY", ult: "" }, BAND: { basic: "ATTACK", move: "ATTACK", ult: "ULTIMATE", walk: "MOVE", block: "BLOCK" }
};
const FORM_CARD_ICON = {
    walk: '<svg viewBox="0 0 24 24"><path d="M7 15.5l3.5 2v4L7 23.5l-3.500-2v-4z" transform="translate(-1 -1.500)" fill="#fff" fill-opacity=".45"/><path d="M6 13.5c1-6 5-8.500 10-8.500" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M14.5 1L21 5l-6 4.500z" fill="#fff"/></svg>',
    block: '<svg viewBox="0 0 24 24"><path d="M12 1.5L20.5 4.600V11.5C20.5 17.3 17 21 12 22.800C7 21 3.500 17.3 3.500 11.5V4.600Z" fill="#fff"/><path d="M12 4.300V20C15.800 18.4 18 15.600 18 11.4V6.400Z" fill="#0b0d16" fill-opacity=".28"/></svg>'
};
function _fcPics() { return typeof IMG_FORMCARDS !== "undefined" ? IMG_FORMCARDS : {}; }
function formCardSrc(n) { const v = _fcPics()[n]; return "img/formcards/" + n + ".webp" + (v ? "?v=" + v : ""); }
// what makes a follower's card its own, or null: not the uniform screen, not evolved, or no border or picture baked for it. tag: the card's own tag (a CARD ATTACK, an equip card's, is no attack of its species')
function formCardOf(f, kind, tag) {
    if (typeof uniformOn !== "function" || !uniformOn() || !f || !f.evolved || !FORM_CARDS.BAND[kind] || typeof DICE_FORM_FAMILY === "undefined") return null;
    const form = f.evolved, fam = DICE_FORM_FAMILY[form], el = f.element && f.element !== "none" ? f.element : typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[form] ? EVOLUTIONS[form].element : null, P = _fcPics(); if (!fam || !P["frame-" + fam + "-" + el]) return null;
    if ((kind === "walk" || kind === "block") && !P[form + "-" + (kind === "walk" ? "move" : "block")]) return null;
    const equip = tag === "CARD ATTACK", atk = kind === "basic" || kind === "move" || kind === "ult";
    const types = !atk || equip ? [] : kind === "ult" ? (typeof dmgUltTypes === "function" ? dmgUltTypes(form) : null) || [] : typeof dmgFormType === "function" ? [dmgFormType(f, kind === "basic" ? "main" : "alt")].filter(Boolean) : [];
    return { form, fam, el, kind, equip, atk, types, elemental: types.indexOf("elemental") >= 0, who: typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "", sp: typeof DICE_FAMILIES !== "undefined" && DICE_FAMILIES[fam] ? DICE_FAMILIES[fam].label : "" };
}
function _fcWide(text) { let w = 0; for (const ch of String(text || "").toUpperCase()) { const i = FORM_CARDS.CHARS.indexOf(ch); w += (i >= 0 ? FORM_CARDS.W[i] : 700) / 1000; } return w; }   // (in times its letters' size)
function formCardNameSize(name) { return Math.floor(Math.min(FORM_CARDS.name, FORM_CARDS.room / Math.max(0.5, _fcWide(name))) * 10) / 10; }
function _fcKind(o, w) {   // the line under its name: what attack it is and the kind of its damage; how far it moves; what its block does
    if (w.kind === "walk") return String(o.footL || "").replace(/<\/?b>/g, "").toUpperCase(); if (w.kind === "block") return "HALF PHYSICAL DAMAGE \u00b7 DRAW 1"; if (w.equip) return "CARD ATTACK";
    const L = t => t === "elemental" ? (typeof energyLabel === "function" ? energyLabel(w.el) : w.el).toUpperCase() : (typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : t).toUpperCase();
    const none = w.kind === "move" && w.types.indexOf("elemental") < 0 && /\bno damage\b/i.test(cardFacePlain(o.fx));   // (its own words say it hurts no one: the ACCELERATOR BUG's FAST LANE, 2026-12-27; an Elemental one keeps its element's name, the BLIGHT SPIDER's TOXIC THREAD)
    return [FORM_CARDS.TYPE[w.kind], !none && w.types.length ? w.types.map(L).join(" + ") : w.kind === "ult" && FORM_CARDS.friends[w.form] ? "EACH FRIEND'S OWN HIT" : none || w.kind === "ult" ? "NO DAMAGE" : ""].filter(Boolean).join(" \u00b7 ");
}
// a follower's own card (js/cardface.js cardFaceHTML's model, o.form the above)
function formCardFaceHTML(o) {
    const w = o.form, e = _cfElCol(w.el) || "#8fe3ff", lt = _cfMix("#ffffff", e, 0.45), phys = w.atk && !w.elemental, icon = !phys || w.equip ? _cfElIcon(w.el, lt, 13) : "";
    const pic = w.atk ? o.pic : formCardSrc(w.form + "-" + (w.kind === "walk" ? "move" : "block")), up = FORM_CARDS.pic[w.form] || -34;
    const n = o.cost === null || o.cost === undefined ? 0 : +o.cost || 0, gem = !w.atk && !n ? FORM_CARD_ICON[w.kind] : "", free = w.atk && !n;
    const tgt = w.atk ? o.target : "", plain = (tgt ? tgt + " \u00b7 " : "") + cardFacePlain(o.fx), fz = FORM_CARDS.fx.find(r => plain.length <= r[0])[1], foot = w.atk ? _cfFoot(o.footL) : "";
    const mod = _cfFoot(o.footR), long = (foot || mod) && _fcWide(w.who + " " + cardFacePlain(foot) + " " + cardFacePlain(mod)) * FORM_CARDS.foot > FORM_CARDS.footRoom;   // (no room for whose it is beside its recharge or its MODIFY card: those are said, its creature is in its picture)
    const shape = tgt ? (CARD_FACE_SHAPES[o.shape] || CARD_FACE_SHAPES.one)("currentColor") : "";
    return '<div class="fc-card fk fk-' + w.fam + (phys ? " phys" : "") + (w.elemental ? " fk-elem" : "") + '" style="--c:' + e + ";--lt:" + lt + '"><div class="fc-art"><i class="fk-pic' + (w.atk ? "" : " whole") + '" style="background-image:url(\'' + _cfaceEsc(pic || "") + "')" + (w.atk ? ";background-position:-7.5px " + ((up - 12) / 1.6).toFixed(2) + "px" : "") + '"></i></div>'
        + '<div class="fc-face" style="background-image:url(\'' + formCardSrc("frame-" + w.fam + "-" + w.el + (phys && w.fam === "elemental" ? "-plain" : "")) + '\')"></div>' + (w.elemental ? formCardFx("fx-" + w.el) : "")
        + '<div class="fc-kind">' + icon + "<span>" + _cfaceEsc(_fcKind(o, w)) + '</span></div><div class="fc-band">' + FORM_CARDS.BAND[w.kind] + "</div>"
        + '<div class="fc-cost' + (free ? " free" : "") + (gem ? " fk-ic" : "") + '"><i class="fk-hex"></i>' + (gem || "<b>" + (free ? "FREE" : _cfaceEsc(o.cost)) + "</b>") + "</div>"
        + '<div class="fc-name" style="font-size:' + formCardNameSize(o.name) + 'px">' + _cfaceEsc(o.name) + "</div>"
        + '<div class="fc-fx" style="font-size:' + fz + 'px">' + (tgt ? '<span class="fc-tgt">' + shape + _cfaceEsc(tgt) + "</span> \u00b7 " : "") + cardFaceFx(o.fx, c => !c || c === "#fff" ? lt : c) + "</div>"
        + '<div class="fc-foot"><span class="fc-who">' + _cfaceEsc(long ? "" : w.who) + " <s>" + _cfaceEsc(foot || mod ? "" : w.sp) + "</s>" + (foot ? "<em>" + foot + "</em>" : "") + "</span><span>" + mod + '</span></div><div class="fc-frame"></div></div>';
}
function formCardFx(n) { return '<img class="fk-fx" alt="" draggable="false" src="' + formCardSrc(n) + '">'; }

// THE CARDS WITH A CONDITION (js/cardbattle.js CARD_CHANCE's `cond`). Is it met, for one of yours, now? The follower picked, or in your own column any of yours still to act: it moved or has a MOVE ordered
// (CHARGE), was hit (BACKLASH); an attack of its own is Slashing (HONED EDGE); an enemy it can hit from where it stands is burning, slowed, low or carries a status (FLASHPOINT, SHATTER, FINISH, FESTER)
function _fcCondMet(f, cond) {
    const T = _CB_COND[cond], K = ["basic", "move", "ult"];
    if (cond === "moved") return T(f) || (typeof cardBattleOrderOf === "function" && cardBattleOrderOf(f, "walk") > 0); if (cond === "hit") return T(f);
    if (cond === "slash") return K.some(k => { const w = k === "ult" ? dmgUltTypes(f.evolved) || [] : [dmgFormType(f, k === "basic" ? "main" : "alt")]; return w.indexOf("slashing") >= 0; });
    const is = cond === "status" ? (s, t) => _cbHasStatus(t) : T; if (!is) return false;
    const foes = (_cb.foes || []).filter(t => _cbFoeOk(t) && is(f, t, null)); if (!foes.length) return false;
    const md = typeof followerMoveDef === "function" ? followerMoveDef(f) : null, ids = md && typeof evoMoveIds === "function" ? evoMoveIds(md).map(id => typeof techSecondId === "function" ? techSecondId(f, id) : id) : [];
    return foes.some(t => _cbCanHit(f, t, "basic", null) || ids.some(id => _cbCanHit(f, t, "move", id)) || _cbCanHit(f, t, "ult", null));
}
function cardCondLit(id) {
    const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null; if (!C || !C.cond || typeof _cb === "undefined" || _cb.phase !== "on" || _cb.playing) return false;
    const shown = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF : null, you = typeof player !== "undefined" ? player : null, L = shown && shown !== you ? [shown] : _cbSquad().filter(g => g && g !== you && !_cbSpent(g));
    return L.some(f => { try { return _cbAlive(f) && _fcCondMet(f, C.cond); } catch (e) { return false; } });
}
function _fcCondFx(id) { const C = CARD_CHANCE[id], m = typeof cardMakerOf === "function" ? cardMakerOf(id) : null, el = C.el || "plain", P = _fcPics(); return P["fx-" + m + "-" + el] ? "fx-" + m + "-" + el : "fx-" + el; }
// (js/cardfan.js cardFanSync, each time the screen is brought up to date: every card of the hand with a condition lit or let go dark where it stands; the hand is not made anew. Asked twice a second)
let _fcCondAt = 0;
function cardCondSync(force) {
    if (typeof uniformOn !== "function" || !uniformOn() || typeof _cf === "undefined" || !_cf || !_cf.el || typeof CARD_CHANCE === "undefined") return 0;
    const now = typeof performance !== "undefined" ? performance.now() : 0; if (!force && now - _fcCondAt < 500) return -1; _fcCondAt = now; let n = 0; const met = {};
    for (const c of _cf.el.querySelectorAll('.cf-card.cf-hand[data-kind="chance"]')) {
        const id = c.dataset.id, C = CARD_CHANCE[id]; if (!C || !C.cond) continue; if (met[id] === undefined) met[id] = cardCondLit(id);
        const on = met[id] && !c.classList.contains("cf-dulled"), face = c.querySelector(".fc-card"), was = face && face.querySelector(".fk-fx"); if (on) n++; if (!face || !!was === on) continue;
        c.classList.toggle("cf-met", on); if (was) was.remove(); else { const t = document.createElement("template"); t.innerHTML = formCardFx(_fcCondFx(id)); const top = face.querySelector(".fc-kind"); face.insertBefore(t.content.firstChild, top || null); }
    }
    return n;
}
// THE PICTURES BEFORE THEY ARE ASKED FOR, as js/cardmakers.js cardMakersWarm: a squad's own borders, MOVE and BLOCK and its elements' effects, and those of the deck's cards with a condition, each once
const _fcWarm = {};
function formCardsWarm(squad, ids) {
    if (typeof Image !== "function" || typeof uniformOn !== "function" || !uniformOn()) return 0; let n = 0; const P = _fcPics();
    const get = k => { if (!P[k] || _fcWarm[k]) return; const im = new Image(); im.src = formCardSrc(k); _fcWarm[k] = im; n++; };
    for (const f of squad || []) { const w = formCardOf(f, "walk"); if (!w) continue; get("frame-" + w.fam + "-" + w.el); get("frame-" + w.fam + "-" + w.el + "-plain"); get(w.form + "-move"); get(w.form + "-block"); if (["basic", "move", "ult"].some(k => formCardOf(f, k).elemental)) get("fx-" + w.el); }
    for (const id of ids || []) if (typeof CARD_CHANCE !== "undefined" && CARD_CHANCE[id] && CARD_CHANCE[id].cond) get(_fcCondFx(id));
    return n;
}
