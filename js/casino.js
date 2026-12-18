// THE CASINO'S BLACKJACK (docs/FACILITY-CIRCUIT.md §0, The Underground, the casino's games; the owner, 2026-12-18: "Interview me. I want to fill out the underground and
// have playable games in the casino too", then "Roulette, Blackjack with jackpot", "JACKPOT deals it", "Conduit-style deck", "Win credits, bet shards", "No limits",
// "21 plus elements", and of what to build first "Blackjack"). JACKPOT's counter in The Casino (the Northwest Gallery, sd_nw_gallery) is a station: its use opens this table.
//   THE OWNER'S RULES  JACKPOT deals; classic 21: hit or stand, closest to 21 without going over beats him, he hits to 17; a hand all of one element suit pays extra;
//                      the deck is a casino deck in the game's look (cards numbered 1 to 11 in element suits); the stake is shards (◆), a win pays CASINO CREDITS; no limits.
//   THE AGENT'S, PROVISIONAL (OPEN-QUESTIONS.md §2-casino): the suits are the six elements found (elementsFound: 6 × 11 = 66 cards, shuffled fresh each hand); a card counts
//                      its number (no ace counted two ways); the bets (◆10, 25, 50, 100); a win gives the shards back and pays credits equal to the bet, a two-card 21 pays half
//                      as much again, a winning hand all of one suit pays double; a tie gives the shards back; JACKPOT's reel lands on a mood at each turn of the hand (no words
//                      of his: his lines wait on the owner). What credits buy (banned cards, the owner's) is not built: they are only kept, with the save.
let casinoCredits = 0;   // (set by facilityResetState: js/facilityplay.js; put back by the save: js/facilitysave.js `credits`)
const BJ = { bets: [10, 25, 50, 100], dealerStands: 17, target: 21, high: 11, natural: 1.5, oneSuit: 2 };
const BJ_MOODS = { happy: "😀", angry: "😡", money: "🤑", laughing: "😂" };   // JACKPOT's four moods (FACILITY-CIRCUIT.md §0)
let bjOpen = false, _bj = null;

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
        return { result: "win", shards: bet, credits: c, why: (h > BJ.target ? "JACKPOT BUSTS" : "YOU WIN") + (tags.length ? " · " + tags.join(" · ") : "") };
    }
    if (y === h) return { result: "push", shards: bet, credits: 0, why: "A TIE: YOUR SHARDS BACK" };
    return { result: "lose", shards: 0, credits: 0, why: "JACKPOT WINS" };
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
}
function bjState() { return _bj; }
function casinoSnapshot() { return { credits: casinoCredits }; }
function casinoApply(d) { casinoCredits = d && Number.isFinite(d.credits) ? Math.max(0, d.credits | 0) : 0; }

// ── the station: JACKPOT's counter ──
if (typeof STATION_KINDS !== "undefined") STATION_KINDS.blackjack = { name: "JACKPOT'S TABLE", verb: "PLAY BLACKJACK", classes: null,
    use: () => bjOpenTable() ? { ok: true, msg: "", quiet: true } : { ok: false, why: "THE TABLE IS SHUT" } };

// ── the table: a sheet over the game ──
function bjOpenTable() {
    if (typeof document === "undefined" || !document.body) return false;
    let root = document.getElementById("bjRoot");
    if (!root) { _bjStyle(); root = document.createElement("div"); root.id = "bjRoot"; document.body.appendChild(root); }
    _bj = null; bjOpen = true; root.classList.add("open"); bjRender(); return true;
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
function _bjBtn(text, fn, off) { const b = _bjEl("button", "bj-btn", text); b.disabled = !!off; b.addEventListener("click", () => { fn(); bjRender(); }); return b; }
function bjRender() {
    const root = typeof document !== "undefined" && document.getElementById("bjRoot"); if (!root || !bjOpen) return;
    root.textContent = "";
    const head = _bjEl("div", "bj-head");
    const reel = _bjEl("div", "bj-reel", BJ_MOODS[_bj ? _bj.mood : "happy"]); reel.title = "JACKPOT'S REEL"; head.appendChild(reel);
    const tb = _bjEl("div", "bj-titlebox"); tb.appendChild(_bjEl("div", "bj-title", "JACKPOT'S BLACKJACK")); tb.appendChild(_bjEl("div", "bj-sub", "CLOSEST TO 21 WITHOUT GOING OVER · HE HITS TO 17 · ONE SUIT PAYS DOUBLE")); head.appendChild(tb);
    const purse = _bjEl("div", "bj-purse"); purse.appendChild(_bjEl("div", "", "◆ " + (typeof shardCount === "number" ? shardCount : 0))); purse.appendChild(_bjEl("div", "bj-cr", "CREDITS " + casinoCredits)); head.appendChild(purse);
    head.appendChild(_bjBtn("LEAVE", bjClose));
    root.appendChild(head);
    const felt = _bjEl("div", "bj-felt");
    if (_bj) {
        const row = (label, hand, hide) => { const r = _bjEl("div", "bj-row"); r.appendChild(_bjEl("div", "bj-lab", label + (hide ? "" : " · " + bjValue(hand)))); const cs = _bjEl("div", "bj-cards"); hand.forEach((c, i) => cs.appendChild(_bjCard(c, hide && i === 1))); r.appendChild(cs); return r; };
        felt.appendChild(row("JACKPOT", _bj.him, !_bj.over));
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
function _bjStyle() {
    if (document.getElementById("bjStyle")) return;
    const st = document.createElement("style"); st.id = "bjStyle";
    st.textContent = `
#bjRoot { display: none; position: fixed; inset: 0; z-index: 60; flex-direction: column; box-sizing: border-box; padding: 14px 18px; font-family: var(--neo-font, sans-serif); color: #fff; background: radial-gradient(ellipse at 50% 45%, rgba(20,70,40,0.97), rgba(6,14,10,0.99)); }
#bjRoot.open { display: flex; }
#bjRoot .bj-head { display: flex; align-items: center; gap: 16px; padding-bottom: 10px; }
#bjRoot .bj-reel { width: 64px; height: 64px; flex: none; display: flex; align-items: center; justify-content: center; font-size: 40px; border-radius: 10px; border: 3px solid #ffcf3a; background: #1a0606; box-shadow: 0 0 16px rgba(255,207,58,0.6), inset 0 0 12px #000; animation: bjSpin 0.35s ease-out; }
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
#bjRoot .bj-end { font-size: 24px; font-weight: 900; font-style: italic; } #bjRoot .bj-end.win { color: #ffcf3a; } #bjRoot .bj-end.lose { color: #ff6b6b; } #bjRoot .bj-end.push { color: #d8f5e0; }`;
    document.head.appendChild(st);
}
try { if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", e => { if (e && e.key === "Escape" && bjOpen) bjClose(); }); } catch (e) { /* no page */ }
