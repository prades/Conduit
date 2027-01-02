// ── NO REFUNDS' COMMERCIAL: HIS INTRODUCTION TO THE SPONSORS (docs/FACILITY-CIRCUIT.md §0; the owner, 2027-01-02: "The plan is to make him have an introduction video to the different sponsors and the
// equipment cards and in the different place styles of each brand"; "He's got like a rich guy with a lot of money type of sleaze"; "Car sales man vibes"; "You can go with the first voice
// you sent me I'd like narration in these videos") ──
//   WHEN     the first time you use him, and again from his screen's SPONSORS button; a tap goes on to the next part, SKIP ends it
//   WHAT     an opening, a part for each company that sponsors decks (js/reputation.js REP_LADDER), and how a sponsor works. Each company's own mark, letters and colour, and three of its own GEAR cards
//            acting out how it plays: GRUDGE HEAVY's slam down, motherwall's lock into a wall, MOREWATT!'s switch on, KELVIN+CROSS's are aimed at, HONEYBANE's turn from poison to honey, ELSEWHERE's vanish
//   MADE OF  the page's own elements, moved by CSS only (transform and opacity): nothing is drawn a frame, nothing of it exists until it plays, and it is gone with its last part
// HIS VOICE  THE CLOSER, a clip a part (voice/), through the game's sounds: SOUNDS off, he is silent and his line is on the screen all the same; the music is turned down under him
// THE AGENT'S, PROVISIONAL: every line he says, every timing. What a company does and its elements are the game's own (js/cardmakers.js).
const NR_VOICE = { dir: "voice/norefunds-", v: "fef0c28b", from: 350, under: 0.3 };   // (his clips, their fingerprint; when each starts in its part, ms; how loud the music is under him)
const NR_FILM = [   // part: how long (ms), when each thing he says begins in his clip (ms: design/robots/norefunds/studio/narrate.py), his pose, his line on the screen; a company's: its ground, its ink (its mark's colour, when not the ink)
    { k: "open", ms: 5461, at: [50, 1286, 2661], pose: "cash", say: "You look like someone who loses." },
    { k: "grudge", ms: 6344, at: [50, 1161, 2391], pose: "hyped", say: "Runs on anger. One previous owner. Don't ask.", bg: "#ff5a1c", ink: "#16100c", mark: "#fff1df" },
    { k: "motherwall", ms: 5512, at: [50, 1054, 2178], pose: "easy2", say: "She takes the hit so you don't have to.", bg: "#55651f", ink: "#fff3d6" },
    { k: "morewatt", ms: 5768, at: [50, 1075, 2285], pose: "rain", say: "More power than you'll ever need. You'll need it.", bg: "#ffdf12", ink: "#15130a" },
    { k: "kelvin", ms: 5576, at: [50, 1331, 2370], pose: "wink", say: "Never misses. Neither does the bill.", bg: "#0d2438", ink: "#d8f1ff" },
    { k: "honeybane", ms: 6513, at: [50, 1118, 2861, 4246], pose: "easy", say: "Read the small print.|Actually, don't.", bg: "#f7e6b8", ink: "#3a2506" },
    { k: "elsewhere", ms: 5704, at: [50, 1011, 2327, 3522], pose: "cash", say: "Now you see it.|Now you don't.", bg: "#25104e", ink: "#eadcff" },
    { k: "end", ms: 0, at: [50, 1378, 3113, 4335, 5689], pose: "rain", say: "No refunds." },
];
const NR_FILM_HOW = ["PICK A SPONSOR on your deck's screen", "PUT 8 OF ITS CARDS in that deck", "DO ITS CHALLENGES as you battle", "TAKE ITS GEAR one of three, each level"];
let _nrf = null;   // { el, at, timer, done }
function nrFilmGear(m) { const out = []; if (typeof CARD_MAKERS !== "undefined" && CARD_MAKERS[m]) for (const id of CARD_MAKERS[m].gear.split(" ")) { const c = typeof equipCard === "function" ? equipCard(id) : null; if (c && out.length < 3) out.push(c); } return out; }
function _nrfWords(cls, text, at, step) {   // words that come in one by one from `at` (ms: one for each part of it, split by |)
    const w = _nrE("div", cls); String(text).split("|").forEach((p, j) => p.split(" ").forEach((t, i) => { const s = _nrE("span", null, t); s.style.animationDelay = NR_VOICE.from + (at[j] || 0) + i * step + "ms"; w.appendChild(s); w.appendChild(document.createTextNode(" ")); })); return w;
}
// HIS VOICE: every clip fetched as it begins, each played with its part
function _nrfVoiceLoad() {
    const ac = typeof _sfxWake === "function" ? _sfxWake() : null, P = _nrf; if (!ac || !P || typeof XMLHttpRequest === "undefined") return; P.ac = ac; P.clip = {};
    for (const F of NR_FILM) { const x = new XMLHttpRequest(); x.open("GET", NR_VOICE.dir + F.k + ".mp3?v=" + NR_VOICE.v); x.responseType = "arraybuffer"; x.onload = () => { if (_nrf !== P || !x.response || (x.status && x.status !== 200)) return; try { const p = ac.decodeAudioData(x.response, b => { P.clip[F.k] = b; if (P.want === F.k) _nrfVoice(F.k); }, () => {}); if (p && p.catch) p.catch(() => {}); } catch (e) { /* silent */ } }; try { x.send(); } catch (e) { /* silent */ } }
}
function _nrfVoiceStop() { const P = _nrf; if (!P) return; P.want = null; if (P.src) { try { P.src.stop(); } catch (e) { /* over */ } P.src = null; } }
function _nrfVoice(k) {   // (its clip not here yet: said from where it should be by now, as it comes)
    const P = _nrf; if (!P || !P.ac || sfxQuiet()) return; if (P.want !== k) { _nrfVoiceStop(); P.want = k; P.t0 = P.ac.currentTime + NR_VOICE.from / 1000; } const b = P.clip[k]; if (!b) return;
    const late = Math.max(0, P.ac.currentTime - P.t0); if (late >= b.duration) return; try { const s = P.ac.createBufferSource(); s.buffer = b; s.connect(P.ac.destination); s.start(Math.max(P.ac.currentTime, P.t0), late); P.src = s; } catch (e) { /* silent */ }
}
function _nrfUnder(on) { try { const m = typeof _mu !== "undefined" && _mu.ctx && _mu.out && _mu.out.master; if (m) { m.gain.cancelScheduledValues(0); m.gain.setTargetAtTime(MUSIC.vol * (on ? NR_VOICE.under : 1), _mu.ctx.currentTime, 0.25); } } catch (e) { /* no music */ } }
function _nrfPart(F) {
    const sec = i => NR_VOICE.from + (F.at[i] || 0) + "ms", s = _nrE("div", "nf-part nf-" + F.k), st = _nrE("div", "nf-stage"), M = typeof CARD_MAKERS !== "undefined" && CARD_MAKERS[F.k]; if (F.bg) { s.style.setProperty("--bg", F.bg); s.style.setProperty("--ink", F.ink); }
    s.appendChild(_nrE("i", "nf-back")); s.appendChild(_nrE("i", "nf-back two"));
    if (M) {
        const font = "'" + (F.font || REP_LADDER[F.k].font) + "', sans-serif", top = _nrE("div", "nf-top"), lg = _nrE("i", "nf-logo"), nm = _nrE("b", "nf-name", M.name); lg.innerHTML = cardMakerLogo(F.k, F.mark || F.ink); nm.style.fontFamily = font; top.appendChild(lg); top.appendChild(nm); st.appendChild(top);
        const row = _nrE("div", "nf-cards"); nrFilmGear(F.k).forEach((c, i) => { const h = _nrE("div", "nf-card n" + i), x = _nrE("div", "nf-act"); h.style.setProperty("--n", i); x.appendChild(_cdCard(c)); if (F.k === "kelvin") x.appendChild(_nrE("i", "nf-aim")); h.appendChild(x); row.appendChild(h); }); st.appendChild(row);
        if (F.k === "motherwall") st.appendChild(_nrE("i", "nf-blow"));
        const d = _nrE("div", "nf-does", M.does); d.style.fontFamily = font; d.style.fontSize = Math.min(64, Math.floor(1000 / M.does.length)) + "px"; d.style.animationDelay = sec(1); st.appendChild(d); st.appendChild(_nrE("div", "nf-els", M.els.toUpperCase().split(" ").join("  \u00b7  ")));
    } else if (F.k === "open") { st.appendChild(_nrfWords("nf-big", "SICK OF LOSING!", F.at, 220)); st.appendChild(_nrfWords("nf-big two", "GET A SPONSOR!", F.at.slice(1), 170)); }
    else { const b = _nrE("div", "nf-how"); NR_FILM_HOW.forEach((t, i) => { const r = _nrE("div", "nf-step"); r.style.animationDelay = sec(i); r.appendChild(_nrE("b", null, String(i + 1))); const q = t.match(/^([A-Z0-9 ]+?)(?= [a-z]|,|$)(.*)$/), w = _nrE("span"); w.appendChild(_nrE("strong", null, q ? q[1] : t)); w.appendChild(document.createTextNode(q ? q[2] : "")); r.appendChild(w); b.appendChild(r); }); st.appendChild(b); }
    const him = _nrE("img", "nf-him"); him.alt = ""; him.draggable = false; him.src = nrSrc("sales_" + F.pose); st.appendChild(him); st.appendChild(_nrfWords("nf-say", F.say.toUpperCase(), F.at.slice(F.k === "end" ? 4 : 2), 110)); s.appendChild(st); return s;
}
function _nrfFit() { if (!_nrf) return; const k = Math.min(innerWidth / 1180, innerHeight / 800); _nrf.el.style.setProperty("--k", k.toFixed(4)); }
function _nrfGo(i) {
    const P = _nrf; if (!P) return; clearTimeout(P.timer); if (i >= NR_FILM.length) return norefundsFilmEnd(); P.at = i; const F = NR_FILM[i], old = P.part; P.part = _nrfPart(F); P.el.insertBefore(P.part, P.skip); if (old) P.timer2 = setTimeout(() => old.remove(), 360);
    P.skip.textContent = F.ms ? "SKIP" : "GO SHOPPING"; P.el.classList.toggle("last", !F.ms); P.bar.forEach((b, n) => b.classList.toggle("on", n <= i)); if (typeof sfx === "function") sfx("open"); _nrfVoice(F.k); if (F.ms) P.timer = setTimeout(() => _nrfGo(i + 1), F.ms);
}
function norefundsFilm() {   // (over his screen, in his own sheet: the cards' looks are the sheet's)
    if (!nrOpen || !_nrs || _nrf || typeof REP_LADDER === "undefined") return false; _nrfStyle(); const el = _nrE("div", "nr-film"); el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "NO REFUNDS' COMMERCIAL: THE SPONSORS"); _nrf = { el, at: -1, timer: 0, part: null, bar: [] };
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) el.classList.add("calm"); el.addEventListener("click", () => { if (_nrf && NR_FILM[_nrf.at].ms) _nrfGo(_nrf.at + 1); });
    _nrf.skip = _nrB("nf-skip", "SKIP", () => norefundsFilmEnd()); el.appendChild(_nrf.skip); const bar = _nrE("div", "nf-bar"); NR_FILM.forEach(() => { const b = _nrE("i"); bar.appendChild(b); _nrf.bar.push(b); }); el.appendChild(bar);
    for (const F of NR_FILM) { const im = new Image(); im.src = nrSrc("sales_" + F.pose); } _nrs.root.appendChild(el); _nrfFit(); window.addEventListener("resize", _nrfFit); _nrfVoiceLoad(); _nrfUnder(true); _nrfGo(0); return true;
}
function norefundsFilmEnd(shut) {   // (shut: his screen closed under it, a save loaded: not counted as seen)
    const P = _nrf; if (!P) return false; clearTimeout(P.timer); clearTimeout(P.timer2); _nrfVoiceStop(); _nrfUnder(false); window.removeEventListener("resize", _nrfFit); P.el.remove(); _nrf = null; if (shut) return true; _nr.film = true; if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return true;
}
function _nrfStyle() {
    if (document.getElementById("nrfStyle")) return; const st = document.createElement("style"); st.id = "nrfStyle"; const F = "#nrRoot .nr-film", pop = "cubic-bezier(.2,1.5,.4,1)";
    st.textContent = `
${F} { position: absolute; inset: 0; z-index: 9; overflow: hidden; background: #0c0816; cursor: pointer; } ${F} * { box-sizing: border-box; }
${F} .nf-part, ${F} .nf-back { position: absolute; inset: 0; overflow: hidden; } ${F} .nf-part { background: var(--bg, #2a0f45); color: var(--ink, #fff); animation: nfIn .34s cubic-bezier(.2,.8,.2,1) both; }
@keyframes nfIn { from { transform: translateX(100%); } to { transform: none; } }
${F} .nf-stage { position: absolute; left: 50%; top: 50%; width: 1180px; height: 800px; margin: -400px 0 0 -590px; transform: scale(var(--k, 1)); }
${F} .nf-skip { position: absolute; right: 18px; top: 18px; z-index: 5; min-width: 92px; height: 48px; padding: 0 18px; border-radius: 24px; background: rgba(0,0,0,.72); color: #fff; font: 800 17px/1 var(--gl-ff, sans-serif); letter-spacing: .05em; }
${F}.last .nf-skip { background: #ffd21f; color: #1a1004; }
${F} .nf-bar { position: absolute; left: 18px; top: 38px; z-index: 5; display: flex; gap: 6px; } ${F} .nf-bar i { width: 26px; height: 6px; border-radius: 3px; background: rgba(0,0,0,.35); box-shadow: 0 0 0 1px rgba(255,255,255,.25); } ${F} .nf-bar i.on { background: #fff; box-shadow: 0 0 0 1.5px rgba(0,0,0,.45); }
${F} .nf-top { position: absolute; left: 60px; top: 82px; height: 96px; display: flex; align-items: center; gap: 22px; animation: nfTop .5s ${pop} .1s both; } ${F} .nf-logo { width: 96px; height: 96px; flex: none; } ${F} .nf-logo svg { width: 100%; height: 100%; display: block; } ${F} .nf-name { font-size: 62px; font-weight: 400; line-height: 1; white-space: nowrap; }
@keyframes nfTop { from { transform: scale(2.2); opacity: 0; } to { transform: none; opacity: 1; } }
${F} .nf-does { position: absolute; left: 60px; top: 572px; line-height: 1; white-space: nowrap; animation: nfUp .4s ${pop} both; } ${F} .nf-els { position: absolute; left: 62px; top: 648px; font: 800 22px/1 var(--gl-ff, sans-serif); letter-spacing: .06em; animation: nfUp .4s ease-out 2s both; }
@keyframes nfUp { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
${F} .nf-cards { position: absolute; left: 60px; top: 218px; } ${F} .nf-card { position: absolute; left: calc(var(--n) * 234px); top: 0; width: 236px; } ${F} .nf-card .cd-card { transform: scale(.92); transform-origin: 0 0; } ${F} .nf-act { position: relative; width: 218px; }
${F} .nf-him { position: absolute; right: 6px; bottom: 82px; width: 430px; height: 430px; animation: nfHim .5s ${pop} .5s both, nfSway 1.6s ease-in-out 1s infinite alternate; transform-origin: 50% 100%; } @keyframes nfHim { from { transform: translateY(520px); } to { transform: none; } } @keyframes nfSway { from { transform: rotate(-1.6deg); } to { transform: rotate(1.6deg) translateY(-6px); } }
${F} .nf-say { position: absolute; left: 0; right: 0; bottom: 20px; padding: 0 40px; text-align: center; font: 400 35px/1.1 'BV Titan', var(--gl-ff, sans-serif); color: #fff; -webkit-text-stroke: 9px #120a04; paint-order: stroke fill; }
${F} .nf-say span, ${F} .nf-big span { display: inline-block; animation: nfWord .26s ${pop} both; } @keyframes nfWord { from { transform: scale(.2) translateY(20px); opacity: 0; } to { transform: none; opacity: 1; } }
/* the opening, the end: rays behind him */
${F} :is(.nf-open, .nf-end) .nf-back { inset: -60%; background: repeating-conic-gradient(#5b1e8f 0 10deg, #3d1268 10deg 20deg); animation: nfSpin 40s linear infinite; } ${F} :is(.nf-open, .nf-end) .nf-back.two { inset: 0; background: radial-gradient(circle at 50% 50%, transparent 30%, rgba(12,4,26,.75)); animation: none; } @keyframes nfSpin { to { transform: rotate(360deg); } }
${F} .nf-big { position: absolute; left: 60px; top: 190px; width: 690px; font: 400 104px/1 'BV Titan', sans-serif; color: #fff; -webkit-text-stroke: 14px #1a0630; paint-order: stroke fill; } ${F} .nf-big.two { top: 424px; color: #ffd21f; } ${F} .nf-open .nf-him { width: 560px; height: 560px; bottom: 84px; } 
${F} .nf-how { position: absolute; left: 60px; top: 130px; width: 690px; display: grid; gap: 20px; } ${F} .nf-step { display: flex; align-items: center; gap: 22px; height: 112px; padding: 0 24px 0 16px; border-radius: 18px; background: #fff; color: #1d0b33; animation: nfSlide .4s ${pop} both; } @keyframes nfSlide { from { transform: translateX(-900px); } to { transform: none; } }
${F} .nf-step b { flex: none; width: 80px; height: 80px; border-radius: 50%; display: grid; place-items: center; background: #ffd21f; font: 400 46px/1 'BV Titan', sans-serif; } ${F} .nf-step span { font: 700 25px/1.15 var(--gl-ff, sans-serif); } ${F} .nf-step strong { display: block; font: 400 33px/1.1 'BV Titan', sans-serif; } ${F} .nf-end .nf-say { font-size: 58px; color: #ffd21f; }
/* GRUDGE HEAVY: hazard stripes; each card falls from above and the ground jumps */
${F} .nf-grudge .nf-back { background: repeating-linear-gradient(-45deg, transparent 0 70px, rgba(0,0,0,.13) 70px 140px); } ${F} .nf-grudge .nf-stage { animation: nfShake .28s linear 1.12s 1, nfShake2 .28s linear 1.52s 1, nfShake3 .34s linear 1.92s 1; } ${F} .nf-grudge .nf-act { animation: nfSlam .32s cubic-bezier(.7,0,1,.6) calc(.8s + var(--n) * .4s) both; } ${F} .nf-grudge .n0 { rotate: -4deg; } ${F} .nf-grudge .n1 { rotate: 3deg; } ${F} .nf-grudge .n2 { rotate: -2deg; }
@keyframes nfSlam { from { transform: translateY(-760px) scale(1.5) rotate(14deg); } to { transform: none; } }
@keyframes nfShake { 0%, 100% { transform: scale(var(--k)); } 25% { transform: scale(var(--k)) translate(0, 20px); } 60% { transform: scale(var(--k)) translate(-9px, -10px); } } @keyframes nfShake2 { 0%, 100% { transform: scale(var(--k)); } 25% { transform: scale(var(--k)) translate(0, 24px); } 60% { transform: scale(var(--k)) translate(10px, -12px); } } @keyframes nfShake3 { 0%, 100% { transform: scale(var(--k)); } 20% { transform: scale(var(--k)) translate(0, 36px); } 55% { transform: scale(var(--k)) translate(-12px, -18px); } 80% { transform: scale(var(--k)) translate(6px, 8px); } }
/* motherwall: three panels close into a wall; something comes at it and bounces off */
${F} .nf-motherwall .nf-back { background: linear-gradient(90deg, rgba(0,0,0,.28) 3px, transparent 3px) 0 0 / 196px 100%, linear-gradient(180deg, rgba(255,255,255,.14), rgba(0,0,0,.22)); } ${F} .nf-motherwall .nf-card { left: calc(var(--n) * 218px); } ${F} .nf-motherwall .nf-act { animation: nfWall .42s cubic-bezier(.3,0,.1,1) calc(.8s + var(--n) * .26s) both, nfHold .3s ease-out 2.5s 1; } @keyframes nfWall { from { transform: translateY(700px); } to { transform: none; } } @keyframes nfHold { 0%, 100% { transform: none; } 30% { transform: translateX(-7px); } }
${F} .nf-blow { position: absolute; left: 714px; top: 330px; width: 84px; height: 84px; border-radius: 50%; background: radial-gradient(circle at 36% 34%, #ffd9b0, #ff4d2e 46%, #a3120a); animation: nfBlow 1.5s linear 1.9s both; } @keyframes nfBlow { 0% { transform: translate(560px, -120px); animation-timing-function: cubic-bezier(.5,0,1,1); } 40% { transform: none; animation-timing-function: cubic-bezier(0,.4,.6,1); } 46% { transform: scaleX(.6); } 100% { transform: translate(620px, -520px) scale(.7); } }
/* MOREWATT!: everything switches on at once, one after the other, brighter each time */
${F} .nf-morewatt .nf-back { background: radial-gradient(circle at 36% 48%, #fffbd0, transparent 46%); animation: nfPulse .5s steps(2) .8s 3 both; } @keyframes nfPulse { from { opacity: 0; } to { opacity: 1; } } ${F} .nf-morewatt .nf-act { animation: nfOn .55s steps(1) calc(.8s + var(--n) * .45s) both, nfBig .3s ${pop} 2.3s both; } @keyframes nfOn { 0% { opacity: 0; } 12% { opacity: 1; } 24% { opacity: .15; } 40% { opacity: 1; } 52% { opacity: .3; } 64%, 100% { opacity: 1; } } @keyframes nfBig { from { transform: none; } 50% { transform: scale(1.1); } to { transform: none; } }
/* KELVIN+CROSS: a fine grid, a cross that finds each card, and locks */
${F} .nf-kelvin .nf-back { background: linear-gradient(rgba(143,212,255,.13) 1px, transparent 1px) 0 0 / 100% 46px, linear-gradient(90deg, rgba(143,212,255,.13) 1px, transparent 1px) 0 0 / 46px 100%; } ${F} .nf-kelvin .nf-act { animation: nfFade .3s ease-out calc(.6s + var(--n) * .12s) both; } @keyframes nfFade { from { opacity: 0; transform: translateX(60px); } to { opacity: 1; transform: none; } }
${F} .nf-aim { position: absolute; left: 62px; top: 118px; width: 104px; height: 104px; margin: -52px 0 0 -52px; border: 5px solid #ff3b4e; border-radius: 50%; background: linear-gradient(#ff3b4e, #ff3b4e) 50% 0 / 5px 24px no-repeat, linear-gradient(#ff3b4e, #ff3b4e) 50% 100% / 5px 24px no-repeat, linear-gradient(#ff3b4e, #ff3b4e) 0 50% / 24px 5px no-repeat, linear-gradient(#ff3b4e, #ff3b4e) 100% 50% / 24px 5px no-repeat; animation: nfAim .7s cubic-bezier(.6,0,.1,1) calc(1.2s + var(--n) * .42s) both; } @keyframes nfAim { from { transform: translate(260px, -240px) scale(2.6); opacity: 0; } 30% { opacity: 1; } 78% { transform: scale(.82); } to { transform: none; opacity: 1; } }
/* HONEYBANE: poison green, then honey comes down over it */
${F} .nf-honeybane .nf-back { background: linear-gradient(180deg, #b9e08a, #6fb02a); } ${F} .nf-honeybane .nf-back.two { top: -74px; background: radial-gradient(60px 72px at 50% 0, #ffc83a 97%, transparent) 0 100% / 130px 74px repeat-x, linear-gradient(#ffc83a, #ffc83a) 0 0 / 100% calc(100% - 73px) no-repeat; animation: nfPour 1.3s cubic-bezier(.5,0,.3,1) 1.5s both; } @keyframes nfPour { from { transform: translateY(-101%); } to { transform: translateY(74px); } }
${F} .nf-honeybane .nf-act { animation: nfBreath .5s ease-out calc(.6s + var(--n) * .14s) both, nfBeat .5s ease-in-out 2.5s 3; } @keyframes nfBreath { from { opacity: 0; transform: scale(.7); } to { opacity: 1; transform: none; } } @keyframes nfBeat { 0%, 100% { transform: none; } 35% { transform: scale(1.06); } }
/* ELSEWHERE: there, then not, then somewhere else */
${F} .nf-elsewhere .nf-back { background: radial-gradient(circle at 20% 30%, rgba(160,110,255,.5), transparent 40%), radial-gradient(circle at 78% 70%, rgba(60,200,255,.28), transparent 42%); } ${F} .nf-elsewhere .nf-act { animation: nfGone 2s linear calc(.5s + var(--n) * .2s) both; } ${F} .nf-elsewhere .n0 { --a: 468px; --b: 234px; } ${F} .nf-elsewhere .n1 { --a: -234px; --b: 234px; } ${F} .nf-elsewhere .n2 { --a: -234px; --b: -468px; }
@keyframes nfGone { 0% { transform: translateX(var(--a)) scaleX(0); } 8%, 26% { transform: translateX(var(--a)); } 33% { transform: translateX(var(--a)) scaleX(0); } 33.1% { transform: translateX(var(--b)) scaleX(0); } 41%, 58% { transform: translateX(var(--b)); } 66% { transform: translateX(var(--b)) scaleX(0); } 66.1% { transform: scaleX(0); } 76%, 100% { transform: none; } }
${F}.calm * { animation-duration: 1ms !important; animation-delay: 0ms !important; animation-iteration-count: 1 !important; }`;
    document.head.appendChild(st);
}
