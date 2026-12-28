// ── A CARD PICKED UP IS A SPARK BALL (docs/UI-STYLE.md §8; the owner, 2026-12-26, of the picture of a card being dragged: "This part should not be a card because it ends up being two big and covers up a
// lot so what I'd like is to have like it turned into a kind of translucent digital ball spark Sparky, maybe and it'll say what it is on the side of it"; of four ways to say it: "I like D here though
// wrapped around style") ──
// On the uniform battle screen (js/battleui.js) a card dragged (an attack, MOVE, BLOCK, a tactic card, an energy card or one of the bank's) is, under the finger, a see-through ball in its colour: a
// wire globe with what it is in the middle, sparks running round its skin, squares let go of its edge, and its name on a band wrapped round its side, small ticks round the rest. It was the whole card,
// a floor tile wide. Nothing else of the drag changes (js/cardbattle.js _cbDragStart, _cbDragMove: where it may go, what letting go does). In 200 units: the ball's radius 50, the band's 63 to 94.
// The ball's size, the pace of its sparks and what stands in its middle are the agent's, PROVISIONAL. The letters' widths: js/formcards.js FORM_CARDS.
const CARD_ORB = { size: 0.64, in: 63, out: 94, text: 69, letters: 28, most: 4.5, mid: -0.12, pad: 0.17 };   // the ball's width in floor tiles; its band; its name's size, the most of the round it may take (radians) and its middle (0: the right, a little up)
let _coSeed = 7; function _coRnd() { _coSeed = (_coSeed * 16807) % 2147483647; return _coSeed / 2147483647; }
function _coAt(a, d) { return (Math.cos(a) * d).toFixed(1) + " " + (Math.sin(a) * d).toFixed(1); }
function _coBolt(a0, len, out, e, lt) {
    let p = ""; for (let i = 0; i <= 8; i++) p += (i ? "L" : "M") + _coAt(a0 + len * i / 8, 50 + (i === 0 || i === 8 ? 0 : out * (0.25 + _coRnd() * 0.9)));
    return [[e, 6, 0.4], [lt, 2.6, 1], ["#fff", 1.2, 1]].map(s => '<path d="' + p + '" fill="none" stroke="' + s[0] + '" stroke-width="' + s[1] + '" stroke-opacity="' + s[2] + '" stroke-linejoin="round"/>').join("");
}
// the ball: name, col (its colour), icon (an <svg> or <image> string made s units wide by the caller), s
function cardOrbSVG(o) {
    const e = o.col, lt = _cfMix("#ffffff", e, 0.45), O = CARD_ORB, name = String(o.name || "").toUpperCase(), wide = _fcWide(name) + name.length * 0.045;
    const sz = Math.min(O.letters, O.most * (O.text - 3) / Math.max(0.5, wide)), ang = wide * sz / (O.text - 3), a0 = O.mid - ang / 2, a1 = O.mid + ang / 2, big = a => a > Math.PI ? 1 : 0;
    const arc = (r, a, b, back) => "A" + r + " " + r + " 0 " + big(Math.abs(b - a)) + " " + (back ? 0 : 1) + " " + _coAt(b, r);
    let bits = "", ticks = ""; for (let i = 0; i < 14; i++) { const z = (1.6 + _coRnd() * 3.4).toFixed(1); bits += '<rect transform="translate(' + _coAt(_coRnd() * 6.283, i < 9 ? 53 + _coRnd() * 9 : 37 + _coRnd() * 11).replace(" ", ",") + ')" width="' + z + '" height="' + z + '" fill="' + (i % 3 ? lt : "#fff") + '" fill-opacity="' + (0.4 + _coRnd() * 0.5).toFixed(2) + '"/>'; }
    for (let a = a1 + O.pad + 0.14; a < a0 - O.pad + 6.283 - 0.08; a += 0.17) ticks += "M" + _coAt(a, O.text + 2) + "L" + _coAt(a, O.text + 11);
    const p0 = a0 - O.pad, p1 = a1 + O.pad, globe = [14, 30, 43].map(x => '<ellipse rx="' + x + '" ry="50"/>').join("") + [-32, -14, 6, 26].map(y => { const w = Math.sqrt(2500 - y * y); return '<ellipse cy="' + y + '" rx="' + w.toFixed(1) + '" ry="' + (w * 0.2).toFixed(1) + '"/>'; }).join("");
    return '<svg class="co-ball" viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="coB"><stop offset="0" stop-color="#060914" stop-opacity=".46"/><stop offset=".6" stop-color="' + _cfMix(e, "#060914", 0.35) + '" stop-opacity=".3"/><stop offset=".86" stop-color="' + e + '" stop-opacity=".5"/><stop offset="1" stop-color="' + lt + '" stop-opacity=".92"/></radialGradient>'
        + '<radialGradient id="coH"><stop offset=".6" stop-color="' + e + '" stop-opacity=".36"/><stop offset="1" stop-color="' + e + '" stop-opacity="0"/></radialGradient><linearGradient id="coS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
        + '<path id="coT" d="M' + _coAt(a0 - 0.2, O.text) + arc(O.text, a0 - 0.2, a1 + 0.2) + '"/></defs>'
        + '<path class="co-tick" d="' + ticks + '" stroke="' + lt + '" stroke-width="3" stroke-opacity=".8" fill="none"/><path d="M' + _coAt(p0, O.out) + arc(O.out, p0, p1) + "L" + _coAt(p1, O.in) + arc(O.in, p1, p0, true) + 'Z" fill="#060914" fill-opacity=".74" stroke="' + lt + '" stroke-width="2.2" stroke-linejoin="round"/>'
        + '<circle r="76" fill="url(#coH)"/><circle r="50" fill="url(#coB)"/><g fill="none" stroke="' + lt + '" stroke-width="1.1" stroke-opacity=".55" transform="rotate(-18)">' + globe + "</g>" + bits
        + '<g transform="translate(' + -o.s / 2 + " " + -o.s / 2 + ')">' + o.icon + '</g><ellipse cx="-14" cy="-31" rx="22" ry="11" transform="rotate(-26 -14 -31)" fill="url(#coS)" fill-opacity=".75"/><circle r="49.200" fill="none" stroke="#fff" stroke-width="1.6" stroke-opacity=".85"/>'
        + [0, 1, 2].map(k => '<g class="co-z co-z' + k + '">' + [-2.5, 0.1, 2].map(a => _coBolt(a + k * 0.55 + _coRnd() * 0.6, 0.75 + _coRnd() * 0.25, 12, e, lt)).join("") + "</g>").join("")
        + '<text font-family="GL Saira" font-style="italic" font-weight="900" font-size="' + sz.toFixed(1) + '" fill="#fff" letter-spacing="' + (sz * 0.045).toFixed(2) + '"><textPath href="#coT" startOffset="50%" text-anchor="middle">' + _cfaceEsc(name) + "</textPath></text></svg>";
}
// what a card dragged is: its name as its face has it, its colour, and what stands in the ball: an energy card's gem, a tactic card's product (js/cardmakers.js), the arrow of MOVE, the shield of BLOCK, and of an
// attack its element, or its kind of damage where it has no element in it
function cardOrbOf(f, kind, id, card) {
    const n = card && card.querySelector ? card.querySelector(".fc-card .fc-name") : null, svg = (h, s) => String(h).replace("<svg", '<svg width="' + s + '" height="' + s + '"'), pic = (u, s) => ({ s, icon: '<image href="' + _cfaceEsc(u) + '" width="' + s + '" height="' + s + '"/>' });
    if (kind === "energy" && typeof energyParts === "function" && energyParts(id)) return { name: energyLabel(id), col: energyColor(id), s: 74, icon: '<defs><clipPath id="coGa"><path d="M0 0H42L30 78H0Z"/></clipPath><clipPath id="coGb"><path d="M45 0H78V78H33Z"/></clipPath></defs>' + energyParts(id).map((e, i) => '<image clip-path="url(#coG' + "ab"[i] + ')" href="' + _cfaceEsc(imgSrc("img/cards/energy_" + e + ".png")) + '" width="78" height="78"/>').join("") };   // (TWO IN ONE: half of one gem and half of the other, as on its card)
    if (kind === "energy") return Object.assign({ name: (typeof energyLabel === "function" ? energyLabel(id) : id) + " ENERGY", col: _cfElCol(id) || "#c3cee6" }, pic(imgSrc("img/cards/energy_" + id + ".png"), 78));
    const name = n ? n.textContent : kind === "walk" ? "MOVE" : kind === "block" ? "BLOCK" : String(kind), k = card && card.style && card.style.getPropertyValue ? card.style.getPropertyValue("--k") : "";
    if (kind === "chance") { const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, el = C && C.el; return Object.assign({ name, col: _cfElCol(el) || (/^#[0-9a-f]{6}$/i.test(k) ? k : "#ffd84a") }, typeof cardMakerOf === "function" && cardMakerOf(id) ? CARD_MAKERS[cardMakerOf(id)].flat ? { s: 56, icon: svg(cardMakerLogo(cardMakerOf(id), "#fff"), 56) } /* (NEWPEAK: its pyramid and nothing else) */ : pic(goodsSrc(id), 76) : { s: 58, icon: svg(iconSVG("burst", "#fff", 58), 58) }); }
    const el = f && f.element && f.element !== "none" ? f.element : f && f.evolved && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[f.evolved] ? EVOLUTIONS[f.evolved].element : null, col = _cfElCol(el) || "#c3cee6";
    if (kind === "walk" || kind === "block") return { name, col, s: 54, icon: svg(FORM_CARD_ICON[kind], 54) };
    const w = f && f.evolved ? kind === "ult" ? dmgUltTypes(f.evolved) || [] : [dmgFormType(f, kind === "basic" ? "main" : "alt")] : [], t = w.indexOf("elemental") >= 0 || !w[0] ? null : w[0], ic = t && typeof cardIconSvg === "function" ? cardIconSvg("type:" + t).replace("currentColor", "#fff") : "";
    return { name, col, s: 58, icon: svg(ic || _cfElIcon(el || "none", "#fff", 58), 58) };
}
// (js/cardbattle.js _cbDragStart: g the lifted copy, made the ball; false: not on this screen, the card itself as before)
function cardOrbGhost(g, f, kind, id, card, t) {
    if (typeof uniformOn !== "function" || !uniformOn()) return false; const o = cardOrbOf(f, kind, id, card), b = Math.round(t * CARD_ORB.size) * 2;
    g.className = "co-ghost"; g.innerHTML = cardOrbSVG(o); const s = g.firstChild; if (s && s.style) { s.style.width = s.style.height = b + "px"; s.style.margin = -b / 2 + "px 0 0 " + -b / 2 + "px"; } g.setAttribute("data-name", o.name); return true;
}
