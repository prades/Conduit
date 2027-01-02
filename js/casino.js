// THE CASINO'S BLACKJACK (docs/FACILITY-CIRCUIT.md §0, The Underground, the casino's games; the owner, 2026-12-18: "Interview me. I want to fill out the underground and
// have playable games in the casino too", then "Roulette, Blackjack with jackpot", "ACE deals it", "Conduit-style deck", "Win credits, bet shards", "No limits",
// "21 plus elements", and of what to build first "Blackjack"). ACE's counter in The Casino (the Northwest Gallery, sd_nw_gallery) is a station: its use opens this table.
//   THE OWNER'S RULES  ACE deals; classic 21: hit or stand, closest to 21 without going over beats him, he hits to 17; a hand all of one element suit pays extra;
//                      the deck is a casino deck in the game's look (cards numbered 1 to 11 in element suits); the stake is shards (◆), a win pays CASINO CREDITS; no limits.
//   THE AGENT'S, PROVISIONAL (OPEN-QUESTIONS.md §2-casino): the suits are the six elements found (elementsFound: 6 × 11 = 66 cards, shuffled fresh each hand); a card counts
//                      its number (no ace counted two ways); the bets (◆10, 25, 50, 100); a win gives the shards back and pays credits equal to the bet, a two-card 21 pays half
//                      as much again, a winning hand all of one suit pays double; a tie gives the shards back; ACE's reel lands on a mood at each turn of the hand (no words
//                      of his: his lines wait on the owner). What credits buy (banned cards, the owner's) is not built: they are only kept, with the save.
let casinoCredits = 0;   // (set by facilityResetState: js/facilityplay.js; put back by the save: js/facilitysave.js `credits`)
const BJ = { bets: [10, 25, 50, 100], dealerStands: 17, target: 21, high: 11, natural: 1.5, oneSuit: 2 };
const BJ_MOODS = { happy: "HAPPY", angry: "ANGRY", money: "DOLLAR SIGNS", laughing: "LAUGHING" };   // ACE's four moods at the table (FACILITY-CIRCUIT.md §0), each a face of ACE_MOODS
let bjOpen = false, _bj = null, _bjShelf = false, _bjShelfSay = "";

// ── the rules (no page: the tests run them) ──
function bjSuits() { return (typeof elementsFound === "function" ? elementsFound() : ["fire", "electric", "ice", "flux", "core", "toxic"]); }
function bjDeck(rnd) {
    rnd = rnd || Math.random; const d = [];
    for (const s of bjSuits()) for (let n = 1; n <= BJ.high; n++) d.push({ n, s });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = d[i]; d[i] = d[j]; d[j] = t; }
    return d;
}
function bjValue(hand) { let v = 0; for (const c of hand) v += c.n; return v; }
function bjOneSuit(hand) { return hand.length > 1 && hand.every(c => c.s === hand[0].s); }
function bjNatural(hand) { return hand.length === 2 && bjValue(hand) === BJ.target; }
// the hand's end: { result: "win" | "lose" | "push", shards back, credits paid, why }
function bjSettle(you, him, bet) {
    const y = bjValue(you), h = bjValue(him);
    if (y > BJ.target) return { result: "lose", shards: 0, credits: 0, why: "BUST" };
    if (h > BJ.target || y > h) {
        let c = bet; const tags = [];
        if (bjNatural(you)) { c = Math.ceil(c * BJ.natural); tags.push("BLACKJACK"); }
        if (bjOneSuit(you)) { c = c * BJ.oneSuit; tags.push("ONE SUIT ×" + BJ.oneSuit); }
        return { result: "win", shards: bet, credits: c, why: (h > BJ.target ? "ACE BUSTS" : "YOU WIN") + (tags.length ? " · " + tags.join(" · ") : "") };
    }
    if (y === h) return { result: "push", shards: bet, credits: 0, why: "A TIE: YOUR SHARDS BACK" };
    return { result: "lose", shards: 0, credits: 0, why: "ACE WINS" };
}
// a hand from the bet to its end, by the caller's hits and stand (the page and the tests both play through these)
function bjDeal(bet, rnd) {
    const have = typeof shardCount === "number" ? shardCount : 0;
    if (!BJ.bets.includes(bet)) return { ok: false, why: "NO SUCH BET" };
    if (have < bet) return { ok: false, why: "NEED ◆" + bet };
    shardCount = have - bet;
    const deck = bjDeck(rnd); _bj = { bet, deck, you: [deck.pop(), deck.pop()], him: [deck.pop(), deck.pop()], over: false, end: null, mood: "money" };
    if (bjNatural(_bj.you)) bjStand();   // (a two-card 21 stands by itself)
    return { ok: true };
}
function bjHit() {
    if (!_bj || _bj.over) return false;
    _bj.you.push(_bj.deck.pop());
    const v = bjValue(_bj.you);
    if (v > BJ.target) _bjEnd(); else if (v === BJ.target) bjStand(); else _bj.mood = v >= 17 ? "laughing" : "money";
    return true;
}
function bjStand() {
    if (!_bj || _bj.over) return false;
    while (bjValue(_bj.him) < BJ.dealerStands) _bj.him.push(_bj.deck.pop());
    _bjEnd(); return true;
}
function _bjEnd() {
    const r = bjSettle(_bj.you, _bj.him, _bj.bet);
    _bj.over = true; _bj.end = r;
    if (typeof shardCount === "number") shardCount += r.shards;
    casinoCredits += r.credits;
    _bj.mood = r.result === "win" ? "angry" : r.result === "push" ? "happy" : r.why === "BUST" ? "laughing" : "money";
    aceFeel(_bj.mood);
}
function bjState() { return _bj; }
function casinoSnapshot() { return { credits: casinoCredits }; }
function casinoApply(d) { casinoCredits = d && Number.isFinite(d.credits) ? Math.max(0, d.credits | 0) : 0; }

// ── THE ROULETTE WHEEL (the owner, 2026-12-18: "Elements", "Nobody", "Bet one element"): the wheel's slots are the elements; it spins by itself; you bet shards on one
// element, and when the ball lands on it you win many times your shards in credits. THE AGENT'S, PROVISIONAL: the slots are the six elements found and one HOUSE slot (nobody's:
// every bet loses), seven alike; the bets are blackjack's; a win gives the shards back and pays credits five times the bet (fair odds would be six: the house's edge).
const RL = { pay: 5, house: "house" };
let rlOpen = false, _rl = null;
function rlSlots() { return bjSuits().concat([RL.house]); }
function rlSpin(el, bet, rnd) {
    rnd = rnd || Math.random; const have = typeof shardCount === "number" ? shardCount : 0, slots = rlSlots();
    if (!BJ.bets.includes(bet)) return { ok: false, why: "NO SUCH BET" };
    if (el === RL.house || !slots.includes(el)) return { ok: false, why: "NO SUCH ELEMENT" };
    if (have < bet) return { ok: false, why: "NEED ◆" + bet };
    const land = slots[Math.floor(rnd() * slots.length) % slots.length], win = land === el, credits = win ? bet * RL.pay : 0;
    shardCount = have - bet + (win ? bet : 0); casinoCredits += credits;
    _rl = { el, bet, land, win, credits, at: Date.now() };
    return { ok: true, land, win, credits };
}

// ── THE BANNED SHELF (the owner, 2026-12-19: "Pick any, fixed price", "~100 credits", "As many as you buy", "100 like the rest"): ACE's counter sells every banned card (js/decks.js
// tacticBanned: the casino's four; the card market's own bans when they are built) for credits, one at a time, as many as you can pay for; each goes into your collection to put in a deck
const CASINO_SHELF = { price: 100 };
function casinoShelf() { return typeof tacticIds === "function" && typeof tacticBanned === "function" ? tacticIds().filter(id => tacticBanned(id) && !(typeof tacticVault === "function" && tacticVault(id))) : []; }   // (not the cave's three: js/vaultcards.js)
function casinoBuy(id) {
    if (casinoShelf().indexOf(id) < 0) return { ok: false, why: "NOT ON THE SHELF" };
    if (casinoCredits < CASINO_SHELF.price) return { ok: false, why: "NEED " + CASINO_SHELF.price + " CREDITS" };
    if (typeof tacticAdd !== "function" || !tacticAdd(id, 1)) return { ok: false, why: "NOT ON THE SHELF" };
    casinoCredits -= CASINO_SHELF.price; return { ok: true };
}

// ── ACE'S FACE (the owner, 2026-12-29: "Old score board ascii", then "A", three big characters, eye, mouth, eye; "Polish first"; he was called JACKPOT until the same day: "His name isn't Jackpot", then ACE): an old high school
// gym's scoreboard hung over his counter (view3d/ace.js), his mood typed out in its bulbs, each character a reel that spins and lands. A reel is ACE_NX bulbs by ACE_NY; a character is [the row it starts on, its rows], the eyes
// high and the mouth low. Four moods are the table's (BJ_MOODS); the rest he shows when nobody plays ──
const ACE_NX = 7, ACE_NY = 17, ACE_CH = {"^": [4, ["...#...", "..###..", ".##.##.", "##...##", "#.....#"]], "u": [9, ["##...##", "##...##", "##...##", "###.###", ".#####.", "..###.."]], "L": [2, ["##.....", "####...", ".#####.", "...####", "......#", ".......", "..####.", "..####.", "..####."]], "R": [2, [".....##", "...####", ".#####.", "####...", "#......", ".......", ".####..", ".####..", ".####.."]], "m": [10, ["..###..", ".#####.", "###.###", "##...##", "##...##"]], "$": [2, ["...#...", ".#####.", "##.#.##", "##.#...", ".#####.", "...#.##", "##.#.##", ".#####.", "...#..."]], ">": [3, ["##.....", ".###...", "...###.", "....###", "...###.", ".###...", "##....."]], "<": [3, [".....##", "...###.", ".###...", "###....", ".###...", "...###.", ".....##"]], "D": [8, ["#######", "#######", "##...##", "##...##", "###.###", ".#####.", "..###.."]], "0": [7, [".#####.", "#######", "##...##", "##...##", "##...##", "##...##", "##...##", "#######", ".#####."]], "O": [2, [".#####.", "#######", "##...##", "##...##", "##...##", "##...##", "#######", ".#####."]], "o": [4, [".#####.", "##...##", "##...##", "##...##", ".#####."]], "c": [10, ["..###..", ".##.##.", ".##.##.", ".##.##.", "..###.."]], "-": [6, ["#######", "#######"]], "~": [11, [".###...", "#######", "#...###"]], "=": [4, ["#######", ".......", ".......", "#######"]], "_": [13, ["#######", "#######"]], "T": [3, ["#######", "#######", "..###..", "..###..", "...#...", ".......", "...#...", "..###..", "..###.."]], "x": [4, ["##...##", ".##.##.", "..###..", "...#...", "..###..", ".##.##.", "##...##"]], "1": [9, ["......#", "#######", "....##.", "...##..", "..##...", "#######"]], "2": [6, ["#######", "#######", "....##.", "...##..", "..##...", ".##....", "#######", "#######"]], "3": [2, ["#######", "#######", "....###", "....##.", "...##..", "..##...", ".##....", "###....", "#######", "#######"]], "7": [3, ["#######", "#######", "....###", "....##.", "...###.", "...##..", "..###..", "..##...", "..##...", "..##..."]]};
const ACE_MOODS = {"HAPPY": "^u^", "ANGRY": "LmR", "DOLLAR SIGNS": "$u$", "LAUGHING": ">D<", "FURIOUS": "L0R", "SMUG": "-~^", "SUSPICIOUS": "=_o", "SHOCKED": "OcO", "BORED": "-_-", "CLEANED OUT": "TmT", "THE WINK": "ou-", "CLOSED": "123", "YOU WON": "x_x", "JACKPOT!": "777"};
const _aceH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// bulbs: nx by ny in the box x, y, w, h; on(i, j) which burn; each a glass bulb in a tin cup, a few of them tired
function aceBulbs(g, x, y, w, h, nx, ny, on, seed) {
  const px = w / nx, py = h / ny, R = Math.min(px, py) * 0.43, C = (X, Y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = x + (i + 0.5) * px, Y = y + (j + 0.5) * py; C(X, Y, R * 1.08, '#050506'); C(X, Y + R * 0.12, R * 0.98, '#2b2a2b'); C(X, Y, R * 0.84, '#1b1213'); C(X, Y, R * 0.62, '#2a1718'); C(X - R * 0.26, Y - R * 0.3, R * 0.17, 'rgba(255,235,225,0.22)'); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (on(i, j)) { const X = x + (i + 0.5) * px, Y = y + (j + 0.5) * py, q = g.createRadialGradient(X, Y, R * 0.3, X, Y, R * 3.1); q.addColorStop(0, 'rgba(255,48,30,0.50)'); q.addColorStop(0.4, 'rgba(255,40,24,0.16)'); q.addColorStop(1, 'rgba(255,40,24,0)'); g.fillStyle = q; g.fillRect(X - R * 3.1, Y - R * 3.1, R * 6.2, R * 6.2); } g.restore();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (on(i, j)) { const X = x + (i + 0.5) * px, Y = y + (j + 0.5) * py, k = _aceH(i * 3.1 + seed, j * 1.7) > 0.93 ? 0.62 : 1, q = g.createRadialGradient(X - R * 0.1, Y - R * 0.14, 0, X, Y, R * 0.92); g.globalAlpha = k; q.addColorStop(0, '#fff3ea'); q.addColorStop(0.32, '#ffc0a6'); q.addColorStop(0.62, '#ff5136'); q.addColorStop(1, '#c81f12'); C(X, Y, R * 0.92, q); g.globalAlpha = 1; }
}
// one reel's face: a black tin strip, its seams, its bulbs
function aceReel(ch, w, h, seed) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), q = ACE_CH[ch], on = (i, j) => !!(q && q[1][j - q[0]] && q[1][j - q[0]][i] === '#'); g.fillStyle = '#131314'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = _aceH(i, seed + 3) > 0.5 ? 'rgba(120,112,100,0.10)' : 'rgba(0,0,0,0.35)'; g.fillRect(_aceH(i, seed) * w, _aceH(i, seed + 1) * h, 1 + _aceH(i, 5) * w * 0.05, 1 + _aceH(i, 6) * w * 0.02); }
  const m = w * 0.055; aceBulbs(g, m, m, w - 2 * m, h - 2 * m, ACE_NX, ACE_NY, on, seed); return c;
}
// the three together, flat, for a page (the blackjack table): w by h
function aceFace(name, w, h) { if (typeof document === "undefined") return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext && c.getContext('2d'); if (!g || !g.createRadialGradient) return null; const gp = w * 0.022, rw = (w - gp * 4) / 3, rh = h - gp * 2; g.fillStyle = '#030304'; g.fillRect(0, 0, w, h); [...ACE_MOODS[name]].forEach((ch, i) => { const X = gp + i * (rw + gp); g.drawImage(aceReel(ch, Math.round(rw), Math.round(rh), i + 1), X, gp); const v = g.createLinearGradient(0, gp, 0, h - gp); v.addColorStop(0, 'rgba(0,0,0,0.70)'); v.addColorStop(0.14, 'rgba(0,0,0,0.05)'); v.addColorStop(0.86, 'rgba(0,0,0,0.05)'); v.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = v; g.fillRect(X, gp, rw, rh); }); return c; }
let _aceN = 0, _aceMood = "";   // (how many hands he has seen end, and how the last one left him: the 3D view's board spins to it when you leave the table)
function aceFeel(mood) { _aceMood = BJ_MOODS[mood] || ""; _aceN++; }
const _aceV = { n: 0, mood: "", credits: 0 }; function aceView() { _aceV.n = _aceN; _aceV.mood = _aceMood; _aceV.credits = casinoCredits; return _aceV; }   // (one object, read each frame)

// ── the station: ACE's counter ──
if (typeof STATION_KINDS !== "undefined") STATION_KINDS.blackjack = { name: "ACE'S TABLE", verb: "PLAY BLACKJACK", classes: null,
    use: () => bjOpenTable() ? { ok: true, msg: "", quiet: true } : { ok: false, why: "THE TABLE IS SHUT" } };

if (typeof STATION_KINDS !== "undefined") STATION_KINDS.roulette = { name: "THE ROULETTE WHEEL", verb: "PLAY ROULETTE", classes: null,
    use: () => rlOpenTable() ? { ok: true, msg: "", quiet: true } : { ok: false, why: "THE WHEEL IS SHUT" } };

// ── the table: a sheet over the game ──
function bjOpenTable() {
    if (typeof document === "undefined" || !document.body) return false;
    let root = document.getElementById("bjRoot");
    if (!root) { _bjStyle(); root = document.createElement("div"); root.id = "bjRoot"; document.body.appendChild(root); }
    rlOpen = false; clearTimeout(_rlTimer); _bj = null; _bjShelf = false; _bjShelfSay = ""; bjOpen = true; root.classList.add("open"); bjRender(); return true;
}
function bjClose() {
    if (_bj && !_bj.over) { bjStand(); }   // (walking away mid-hand stands: the hand is played out, nothing lost by the closing)
    bjOpen = false; _bj = null; const root = typeof document !== "undefined" && document.getElementById("bjRoot"); if (root) { root.classList.remove("open"); root.textContent = ""; }
}
function _bjEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function _bjCard(c, hidden) {
    const e = _bjEl("div", "bj-card" + (hidden ? " back" : ""));
    if (hidden) { e.appendChild(_bjEl("b", "", "?")); return e; }
    const el = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === c.s) : null;
    e.style.setProperty("--c", el ? el.color : "#ccc");
    e.appendChild(_bjEl("b", "", String(c.n))); e.appendChild(_bjEl("i", "", el ? el.label : c.s.toUpperCase()));
    return e;
}
function _bjBtn(text, fn, off, after) { const b = _bjEl("button", "bj-btn", text); b.disabled = !!off; b.addEventListener("click", () => { fn(); (after || bjRender)(); }); return b; }
function bjRender() {
    const root = typeof document !== "undefined" && document.getElementById("bjRoot"); if (!root || !bjOpen) return;
    root.textContent = "";
    const head = _bjEl("div", "bj-head");
    const reel = _bjEl("div", "bj-reel"); reel.title = "ACE'S REELS"; { const fc = aceFace(BJ_MOODS[_bj ? _bj.mood : "happy"], 216, 188); if (fc) reel.appendChild(fc); } head.appendChild(reel);
    const tb = _bjEl("div", "bj-titlebox"); tb.appendChild(_bjEl("div", "bj-title", "ACE'S BLACKJACK")); tb.appendChild(_bjEl("div", "bj-sub", "CLOSEST TO 21 WITHOUT GOING OVER · HE HITS TO 17 · ONE SUIT PAYS DOUBLE")); head.appendChild(tb);
    const purse = _bjEl("div", "bj-purse"); purse.appendChild(_bjEl("div", "", "◆ " + (typeof shardCount === "number" ? shardCount : 0))); purse.appendChild(_bjEl("div", "bj-cr", "CREDITS " + casinoCredits)); head.appendChild(purse);
    if (!_bj || _bj.over) head.appendChild(_bjBtn(_bjShelf ? "THE TABLE" : "BANNED SHELF", () => { _bjShelf = !_bjShelf; _bjShelfSay = ""; }));
    head.appendChild(_bjBtn("LEAVE", bjClose));
    root.appendChild(head);
    if (_bjShelf) { root.appendChild(_bjShelfBody()); return; }
    const felt = _bjEl("div", "bj-felt");
    if (_bj) {
        const row = (label, hand, hide) => { const r = _bjEl("div", "bj-row"); r.appendChild(_bjEl("div", "bj-lab", label + (hide ? "" : " · " + bjValue(hand)))); const cs = _bjEl("div", "bj-cards"); hand.forEach((c, i) => cs.appendChild(_bjCard(c, hide && i === 1))); r.appendChild(cs); return r; };
        felt.appendChild(row("ACE", _bj.him, !_bj.over));
        felt.appendChild(row("YOU", _bj.you, false));
        const act = _bjEl("div", "bj-act");
        if (!_bj.over) { act.appendChild(_bjBtn("HIT", bjHit)); act.appendChild(_bjBtn("STAND", bjStand)); act.appendChild(_bjEl("div", "bj-note", "BET ◆" + _bj.bet)); }
        else { const e = _bj.end; act.appendChild(_bjEl("div", "bj-end " + e.result, e.why + (e.credits ? " · +" + e.credits + " CREDITS" : ""))); }
        felt.appendChild(act);
    } else felt.appendChild(_bjEl("div", "bj-note big", "PLACE A BET TO DEAL"));
    if (!_bj || _bj.over) {
        const bets = _bjEl("div", "bj-bets"); bets.appendChild(_bjEl("div", "bj-note", _bj ? "AGAIN?" : "BET"));
        const have = typeof shardCount === "number" ? shardCount : 0;
        for (const b of BJ.bets) bets.appendChild(_bjBtn("◆" + b, () => bjDeal(b), have < b));
        felt.appendChild(bets);
    }
    root.appendChild(felt);
}
function _bjPlain(s) { return String(s || "").replace(/<<|>>|\{\{|\}\}|\[\[|\]\]/g, "").replace(/<[^>]*>/g, ""); }
function _bjShelfBody() {
    const box = _bjEl("div", "bj-shelf");
    box.appendChild(_bjEl("div", "bj-note big", "BANNED CARDS · " + CASINO_SHELF.price + " CREDITS EACH · PLAYED ONLY IN THE UNDERGROUND"));
    if (_bjShelfSay) box.appendChild(_bjEl("div", "bj-note", _bjShelfSay));
    const row = _bjEl("div", "bj-shelfrow");
    for (const id of casinoShelf()) {
        const d = tacticDef(id), c = _bjEl("div", "bj-sc"), cost = typeof tacticCost === "function" ? tacticCost(id) : d.cost || 0;
        c.appendChild(_bjEl("div", "bj-sct", d.team ? "TEAM · BANNED" : "TACTIC · BANNED"));
        c.appendChild(_bjEl("div", "bj-scn", d.name));
        c.appendChild(_bjEl("div", "bj-scf", _bjPlain(d.face)));
        c.appendChild(_bjEl("div", "bj-scc", (d.team ? cost + " ENERGY FROM YOUR HAND" : cost + " ENERGY") + " · YOU OWN " + (typeof tacticOwned === "function" ? tacticOwned(id) : 0)));
        c.appendChild(_bjBtn("BUY · " + CASINO_SHELF.price, () => { const r = casinoBuy(id); _bjShelfSay = r.ok ? d.name + " IS YOURS · PUT IT IN A DECK" : r.why; if (r.ok) newCardsShow([{ key: deckKeyTactic(id) }], "YOURS"); }, casinoCredits < CASINO_SHELF.price));
        row.appendChild(c);
    }
    box.appendChild(row); return box;
}
function _bjStyle() {
    if (document.getElementById("bjStyle")) return;
    const st = document.createElement("style"); st.id = "bjStyle";
    st.textContent = `
#bjRoot { display: none; position: fixed; inset: 0; z-index: 60; flex-direction: column; box-sizing: border-box; padding: 14px 18px; font-family: var(--neo-font, sans-serif); color: #fff; background: radial-gradient(ellipse at 50% 45%, rgba(20,70,40,0.97), rgba(6,14,10,0.99)); }
#bjRoot.open { display: flex; }
#bjRoot .bj-head { display: flex; align-items: center; gap: 16px; padding-bottom: 10px; }
#bjRoot .bj-reel canvas { width: 100%; height: 100%; display: block; }
#bjRoot .bj-reel { width: 86px; height: 75px; overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center; font-size: 40px; border-radius: 10px; border: 3px solid #3c4342; background: #050506; box-shadow: 0 0 16px rgba(255,58,42,0.55); animation: bjSpin 0.35s ease-out; }
@keyframes bjSpin { from { transform: rotateX(360deg); } to { transform: rotateX(0); } }
#bjRoot .bj-titlebox { flex: 1 1 auto; min-width: 0; } #bjRoot .bj-title { font-size: 28px; font-style: italic; font-weight: 900; color: #ffcf3a; text-shadow: 0 0 12px #ff9a00; } #bjRoot .bj-sub { font-size: 12px; color: #b9e6c8; letter-spacing: 0.06em; }
#bjRoot .bj-purse { text-align: right; font-weight: 900; font-size: 20px; } #bjRoot .bj-cr { font-size: 14px; color: #ffcf3a; }
#bjRoot .bj-felt { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; }
#bjRoot .bj-row { display: flex; flex-direction: column; align-items: center; gap: 8px; } #bjRoot .bj-lab { font-weight: 900; font-style: italic; font-size: 18px; letter-spacing: 0.08em; color: #d8f5e0; }
#bjRoot .bj-cards { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
#bjRoot .bj-card { --c: #ccc; width: 72px; height: 104px; border-radius: 8px; border: 3px solid var(--c); background: linear-gradient(160deg, color-mix(in srgb, var(--c) 35%, #0b1124), #05070f); box-shadow: 0 0 12px color-mix(in srgb, var(--c) 55%, transparent), 3px 3px 0 rgba(0,0,0,0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
#bjRoot .bj-card b { font-size: 36px; font-weight: 900; font-style: italic; } #bjRoot .bj-card i { font-style: normal; font-size: 10px; font-weight: 900; letter-spacing: 0.06em; color: var(--c); }
#bjRoot .bj-card.back { border-color: #ffcf3a; background: repeating-linear-gradient(45deg, #5a0c0c 0 8px, #7a1414 8px 16px); } #bjRoot .bj-card.back b { color: #ffcf3a; }
#bjRoot .bj-act, #bjRoot .bj-bets { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; justify-content: center; }
#bjRoot .bj-btn { min-width: 96px; min-height: 52px; font: italic 900 20px var(--neo-font, sans-serif); color: #05070f; background: #ffcf3a; border: 0; border-radius: 6px; box-shadow: 3px 3px 0 rgba(0,0,0,0.55); cursor: pointer; touch-action: manipulation; }
#bjRoot .bj-btn:disabled { opacity: 0.35; cursor: default; } #bjRoot .bj-head .bj-btn { background: #26324f; color: #fff; min-width: 84px; }
#bjRoot .bj-note { font-weight: 900; color: #b9e6c8; letter-spacing: 0.06em; } #bjRoot .bj-note.big { font-size: 22px; }
#bjRoot .rl-wrap { position: relative; width: 280px; height: 280px; }
#bjRoot .rl-wheel { position: absolute; inset: 0; border-radius: 50%; border: 6px solid #ffcf3a; box-shadow: 0 0 24px rgba(255,207,58,0.5), inset 0 0 0 60px rgba(0,0,0,0.25); transition: none; }
#bjRoot .rl-wheel.spin { animation: rlSpin 1.8s cubic-bezier(0.15, 0.6, 0.2, 1); }
@keyframes rlSpin { from { transform: rotate(0deg); } }
#bjRoot .rl-wheel::after { content: ""; position: absolute; left: 50%; top: 50%; width: 70px; height: 70px; margin: -35px; border-radius: 50%; background: radial-gradient(circle, #3a2a0a, #120c02); border: 4px solid #ffcf3a; }
#bjRoot .rl-lab { position: absolute; left: 50%; top: 50%; width: 80px; margin-left: -40px; margin-top: -7px; text-align: center; font: 900 12px var(--neo-font, sans-serif); color: #05070f; text-shadow: 0 0 3px rgba(255,255,255,0.7); transform-origin: 50% 50%; }
#bjRoot .rl-pointer { position: absolute; left: 50%; top: -14px; margin-left: -12px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 26px solid #fff; filter: drop-shadow(0 2px 3px #000); }
#bjRoot .bj-btn.rl-el { min-width: 0; padding: 0 14px; font-size: 16px; background: #0d1630; color: var(--c); border: 3px solid var(--c); } #bjRoot .bj-btn.rl-el.on { background: var(--c); color: #05070f; }
#bjRoot .bj-shelf { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
#bjRoot .bj-shelfrow { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
#bjRoot .bj-sc { width: 210px; min-height: 250px; box-sizing: border-box; padding: 12px; display: flex; flex-direction: column; gap: 8px; border-radius: 10px; border: 3px solid #ff4a4a; background: linear-gradient(160deg, #3a0a0a, #0b0505); box-shadow: 0 0 16px rgba(255,74,74,0.45), 3px 3px 0 rgba(0,0,0,0.5); }
#bjRoot .bj-sct { font-size: 11px; font-weight: 900; letter-spacing: 0.08em; color: #ff8a8a; } #bjRoot .bj-scn { font-size: 22px; font-weight: 900; font-style: italic; color: #ffcf3a; }
#bjRoot .bj-scf { flex: 1 1 auto; font-size: 14px; line-height: 1.3; color: #f2e6e6; } #bjRoot .bj-scc { font-size: 11px; font-weight: 900; color: #c9a9a9; letter-spacing: 0.05em; }
#bjRoot .bj-sc .bj-btn { min-height: 44px; font-size: 16px; }
#bjRoot .bj-end { font-size: 24px; font-weight: 900; font-style: italic; } #bjRoot .bj-end.win { color: #ffcf3a; } #bjRoot .bj-end.lose { color: #ff6b6b; } #bjRoot .bj-end.push { color: #d8f5e0; }`;
    document.head.appendChild(st);
}
// ── the wheel: a sheet over the game (the same sheet as the blackjack table's) ──
const RL_SPIN_MS = 1800;
let _rlPick = null, _rlTimer = 0;
function _rlInfo(id) { if (id === RL.house) return { label: "HOUSE", color: "#ffcf3a" }; const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === id) : null; return e ? { label: e.label, color: e.color } : { label: String(id).toUpperCase(), color: "#ccc" }; }
function rlOpenTable() {
    if (typeof document === "undefined" || !document.body) return false;
    let root = document.getElementById("bjRoot");
    if (!root) { _bjStyle(); root = document.createElement("div"); root.id = "bjRoot"; document.body.appendChild(root); }
    bjOpen = false; _bj = null; _rl = null; _rlPick = null; rlOpen = true; root.classList.add("open"); rlRender(); return true;
}
function rlClose() { rlOpen = false; _rl = null; clearTimeout(_rlTimer); const root = typeof document !== "undefined" && document.getElementById("bjRoot"); if (root) { root.classList.remove("open"); root.textContent = ""; } }
function rlRender() {
    const root = typeof document !== "undefined" && document.getElementById("bjRoot"); if (!root || !rlOpen) return;
    root.textContent = "";
    const slots = rlSlots(), spinning = !!_rl && Date.now() - _rl.at < RL_SPIN_MS;
    const head = _bjEl("div", "bj-head");
    const tb = _bjEl("div", "bj-titlebox"); tb.appendChild(_bjEl("div", "bj-title", "THE ROULETTE WHEEL")); tb.appendChild(_bjEl("div", "bj-sub", "PICK AN ELEMENT · BET · THE BALL PAYS " + RL.pay + "× YOUR BET IN CREDITS · HOUSE TAKES ALL")); head.appendChild(tb);
    const purse = _bjEl("div", "bj-purse"); purse.appendChild(_bjEl("div", "", "◆ " + (typeof shardCount === "number" ? shardCount - (spinning && _rl.win ? _rl.bet : 0) : 0))); purse.appendChild(_bjEl("div", "bj-cr", "CREDITS " + (casinoCredits - (spinning ? _rl.credits : 0)))); head.appendChild(purse);
    head.appendChild(_bjBtn("LEAVE", rlClose, false, rlRender));
    root.appendChild(head);
    const felt = _bjEl("div", "bj-felt");
    // the wheel: a disc of the slots' colours, turning while it spins, its pointer at the top; it stops with the landed slot under the pointer
    const n = slots.length, seg = 360 / n, grad = slots.map((s, i) => _rlInfo(s).color + " " + (i * seg) + "deg " + ((i + 1) * seg) + "deg").join(", ");
    const wrap = _bjEl("div", "rl-wrap"), wheel = _bjEl("div", "rl-wheel"); wheel.style.background = "conic-gradient(" + grad + ")";
    slots.forEach((s, i) => { const l = _bjEl("div", "rl-lab", _rlInfo(s).label); l.style.transform = "rotate(" + (i * seg + seg / 2) + "deg) translateY(-104px)"; wheel.appendChild(l); });
    if (_rl) { const i = slots.indexOf(_rl.land), stop = 360 * 4 - (i * seg + seg / 2); wheel.style.transform = "rotate(" + stop + "deg)"; if (spinning) wheel.classList.add("spin"); }
    wrap.appendChild(wheel); wrap.appendChild(_bjEl("div", "rl-pointer")); felt.appendChild(wrap);
    if (_rl && !spinning) { const L = _rlInfo(_rl.land); felt.appendChild(_bjEl("div", "bj-end " + (_rl.win ? "win" : "lose"), "THE BALL LANDS ON " + L.label + (_rl.win ? " · +" + _rl.credits + " CREDITS" : " · YOUR ◆" + _rl.bet + " IS THE HOUSE'S"))); }
    if (!spinning) {
        const picks = _bjEl("div", "bj-bets"); picks.appendChild(_bjEl("div", "bj-note", "ELEMENT"));
        for (const s of slots) { if (s === RL.house) continue; const I = _rlInfo(s), b = _bjBtn(I.label, () => { _rlPick = s; }, false, rlRender); b.classList.add("rl-el"); if (_rlPick === s) b.classList.add("on"); if (b.style && b.style.setProperty) b.style.setProperty("--c", I.color); picks.appendChild(b); }
        felt.appendChild(picks);
        const bets = _bjEl("div", "bj-bets"); bets.appendChild(_bjEl("div", "bj-note", _rlPick ? "BET ON " + _rlInfo(_rlPick).label : "PICK AN ELEMENT, THEN BET"));
        const have = typeof shardCount === "number" ? shardCount : 0;
        for (const b of BJ.bets) bets.appendChild(_bjBtn("◆" + b, () => { if (rlSpin(_rlPick, b).ok) { clearTimeout(_rlTimer); _rlTimer = setTimeout(rlRender, RL_SPIN_MS + 30); } }, !_rlPick || have < b, rlRender));
        felt.appendChild(bets);
    } else felt.appendChild(_bjEl("div", "bj-note big", "◆" + _rl.bet + " ON " + _rlInfo(_rl.el).label + " · SPINNING…"));
    root.appendChild(felt);
}
try { if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", e => { if (e && e.key === "Escape" && rlOpen) rlClose(); }); } catch (e) { /* no page */ }
try { if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", e => { if (e && e.key === "Escape" && bjOpen) bjClose(); }); } catch (e) { /* no page */ }
