// ─────────────────────────────────────────────────────────
//  MUSIC: the owner's two tracks, following the game
// ─────────────────────────────────────────────────────────
// THE OWNER, 2026-12-28: "Build the music into the game with the solo"; "Here's for the battles" (the battle track); of the first track, "No I like the 3rd version of my first song", then: "It's too
// loud for just a troweling around song [...] so maybe make a lighter version for just like browsing in the shop and in the hallway and then like the main main lobby in general and then you wanna have
// like a title screen that has that epic first remix song". docs/MUSIC.md.
//   THE TITLE       the first track's third version, from its big part on, from the first tap (js/title.js).
//   WALKING ABOUT   its light version, going round: the lobby, the hallways, the shop, the menus; after a battle it goes on from the next part of it.
//   THREE PLACES' OWN  the owner, 2026-12-28, of three more recordings: "thoughts will be the song for the shop menu"; "For the arena"; and "Lair" for the Underground, "make it match the games vibe" (in place of a first one, tried and dropped); after
//                   hearing them: the Underground's "needs to be like kind of in the background", the arena's "more subtle walking around background music". While you walk about there, or the shop's
//                   sheet is up; the lobby, the hallways and the rest keep the light version; a battle is the battle track wherever it is. musicPlace, _muGo.
//   THE ROSTER      the owner's "Rising star" (2026-12-29: "For the roster music"; "For card/deck menus too"; "Tone it down and push it"), while the roster, or the cards' sheet with your cards and decks, is up; the shop's counter keeps its own.
//   INTO A BATTLE   mixed in, not cut to, and it builds (the owner, 2026-12-28: "can you make it to where it mixes when you get into a battle?"; of the first way, one bar's fill into the big part:
//                   "kind of thrusted into the action of the music too fast. It needs to build up."). On the walking music's beat it begins to melt away, dulling, into its own echo; the battle track
//                   begins under it, low and dark, its drums faint ticks; each of its first eight bars opens it a little more, the last two under a lift; then its big part, open for sixteen beats, before
//                   it goes under the planning's muffling. A round played before that opens it at once. _muMix.
//   THE BIG ROBOTS  every robot above the Carriers has a song of its own (the owner, 2026-12-29: "next level robot encounters, the ones above carriers"; of design/music/duel.py's: "PEEERRRFEECTTTT"): MUSIC.boss, played by
//                   the battle track's rules. It builds by itself: six seconds of the hat's ticks alone (the owner: "It starts fluttering in with that lead too fast [...] have that tick for a few seconds"), then the piano, never muffled, and at eighteen its drop; its Ultimate and its win are its own, in its own key. musicFight.
//   THEIR STAGES    the owner, 2027-01-01, of their recordings "Puzzling" and "Unstoppable": "Both are great, save unstoppable for epic boss fight later and add puzzling to the fights with named robots in the underground lvl 2-3 the original
//                   song is stage 4": MUSIC.big. Stage 1 was not said: the battle track, the agent's, so the music climbs with them. MUSIC.puzzle ("Puzzling") goes by MUSIC.boss's rules; the plucked clock in it is never muffled. Unstoppable: design/music/saved/.
//   YOU PLAN        the battle track muffled, its drums light; the arpeggio and the solo are not muffled with it, so they are always heard. (The track: the owner's, remixed, its second mix: "The second one is great", 2026-12-28.)
//   A ROUND PLAYS   the whole track, on the next beat, with a hit.      AN ULTIMATE (either side's)   the first track's tune and a choir over it, four bars; the solo and the synth step back.
//   WON             one last E, the tune on bells, then the walking music comes back up. A battle lost or given up: the music fades out into it, under the power going out (js/sfx.js sfxLost).
// HOW: Web Audio. The tracks are pieces of four bars (audio/*.mp3, baked by design/music/bake.py), fetched as they come up, two of each layer decoded at a time: whole, they would be about 160 MB
// decoded, too much for an old iPad. Each piece starts with a click, never played, that tells where its first beat is (_muTrim): decoders put different lengths of silence in front of an MP3.
// The pieces overlap by 12 ms, one fading out as the same sound fades in. Nothing runs in the game's own loop: a timer looks at the battle every MUSIC.tick ms, and only reads.
// A browser lets sound start only from a tap (Apple's rule for every page): nothing is made or fetched before the first one. A hidden page is silent. MUSIC: ON / OFF is in SETTINGS and
// the speaker on the battle screen; off, nothing is fetched. Not on the website's background (?attract), nor the catalog's stage (?showcase), nor where there is no Web Audio (the tests).
const MUSIC = { v: "70d28a20", dir: "audio/", key: "conduit_fp_music", tick: 120, vol: 0.75, ahead: 4, lead: 0.2, cross: 0.006, from: 0.24,
    title: { bpm: 104, n: 12, from: 7, gain: 1, out: 1.6 }, walk: { bpm: 104, n: 10, gain: 1, back: 2.5 }, under: { bpm: 86, n: 8, gain: 1 }, shop: { bpm: 96, n: 10, gain: 1 }, arena: { bpm: 100, n: 12, gain: 1 }, roster: { bpm: 110, n: 12, gain: 1 }, vend: { bpm: 80, n: 15, from: 1, gain: 1 }, stay: 1.5, swap: 1.4,      // (the places' songs, under their decks' names; stay: seconds in another place before its song comes; swap: how long the one fades into the other)
    battle: { bpm: 87, n: 8, from: 0, solo: [4, 5, 6, 7], 
        mix: { bars: 8, open: 16, close: 2.4, melt: 3, breath: 0.2, dull: 420, echo: 0.4, back: 0.55, grow: { muf: [0.66, 0.78, 0.82, 0.84, 0.86, 0.88, 0.9, 0.92], low: [230, 310, 400, 540, 780, 1150, 1800, 3200], drl: [0, 0.10, 0.20, 0.32, 0.44, 0.56, 0.68, 0.78], thin: [1800, 1300, 800, 450, 280, 170, 110, 70] } },
        muffle: 520, thin: 180, plan: { mu: 0, muf: 0.82, dr: 0, drl: 0.24, so: 0.62 }, fight: { mu: 1, muf: 0, dr: 1, drl: 0, so: 1 } },
    boss: { bpm: 159, n: 17, from: 0, so: 1, ult: { name: "boss-ult", gain: 0.95, bars: 8, under: 0.6, synth: 1 }, won: "boss-won",
        mix: { bars: 12, open: 32, close: 2.4, melt: 3, breath: 0, dull: 420, echo: 0.4, sway: 1.5, own: true, grow: { muf: [0.7, 0.76, 0.81, 0.86, 0.9, 0.94, 0.97, 1], low: [700, 1000, 1500, 2200, 3200, 4800, 7500, 12000], drl: [0.8, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98, 1], thin: [900, 700, 520, 380, 260, 170, 100, 50], so: [0.55, 0.65, 0.74, 0.82, 0.88, 0.93, 0.97, 1] } },      // (own: its lift and its breath are in the song; so: the piano's first piece)
        muffle: 520, thin: 180, plan: { mu: 0, muf: 0.82, dr: 0, drl: 0.24, so: 0.62 }, fight: { mu: 1, muf: 0, dr: 1, drl: 0, so: 1 } },
    puzzle: { bpm: 109, n: 16, from: 0, so: 0, ult: { name: "puzzle-ult", gain: 0.95, bars: 4, under: 0.5, synth: 1 }, won: "puzzle-won",
        mix: { bars: 8, open: 24, close: 2.4, melt: 3, breath: 0, dull: 420, echo: 0.4, own: true, grow: { muf: [0.7, 0.76, 0.81, 0.86, 0.9, 0.94, 0.97, 1], low: [700, 1000, 1500, 2200, 3200, 4800, 7500, 12000], drl: [0.8, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98, 1], thin: [900, 700, 520, 380, 260, 170, 100, 50], so: [0.55, 0.65, 0.74, 0.82, 0.88, 0.93, 0.97, 1] } },
        muffle: 520, thin: 180, plan: { mu: 0, muf: 0.82, dr: 0, drl: 0.24, so: 0.62 }, fight: { mu: 1, muf: 0, dr: 1, drl: 0, so: 1 } },
    big: ["battle", "puzzle", "puzzle", "boss"],      // the big robots' song at their stage 1, 2, 3 and 4 (stage 1's the agent's, PROVISIONAL)
    ult: { gain: 0.95, bars: 4, under: 0.15, synth: 0.4 }, hit: 0.9, won: { gain: 1, back: 5.5 } };
const _mu = { ctx: null, on: true, raw: new Map(), buf: new Map(), decks: {}, mode: "off", place: "walk", room: "walk", fight: "battle", next: null, nextAt: 0, ultTurn: null, ultTill: 0, timer: 0, out: null, log: [] };
try { _mu.on = localStorage.getItem(MUSIC.key) !== "0"; } catch (e) {}

function musicCan() { return typeof window !== "undefined" && !_mu.broken && !!(window.AudioContext || window.webkitAudioContext) && !(typeof attractOn === "function" && attractOn()) && !(typeof showcaseOn === "function" && showcaseOn()); }
function musicOn() { return _mu.on; }
function musicSet(on) {
    _mu.on = !!on; try { localStorage.setItem(MUSIC.key, _mu.on ? "1" : "0"); } catch (e) {}
    if (_mu.on) musicWake(); else if (_mu.ctx) { _muClear(); try { _mu.ctx.suspend(); } catch (e) {} }
    musicButton(); return _mu.on;
}
function musicToggle() { return musicSet(!_mu.on); }

// what the game asks for: "title", "walk", "plan" or "fight" (the 2D view's fights in real time have no rounds: the walking music goes on)
function musicWants() {
    if (typeof titleOn === "function" && titleOn()) return "title";
    if (typeof cardBattleActive !== "function" || !cardBattleActive() || cardBattlePhase() === "walk") return "walk";
    const T = _cb.turn; return _cb.playing || (T && T.who && T.who !== "you") ? "fight" : "plan";
}
// whose song walking about has now: the shop's while its sheet is up, the roster's while the roster or your cards and decks are, else the room's you are in (a doorway, and a battle's stage, keep the last): the Underground's rooms, the arena, or all the rest
function musicPlace() {
    const id = typeof facilityRoomIdAt === "function" && typeof player !== "undefined" && player ? facilityRoomIdAt(player.x, player.y) : null;
    if (id && id !== "battle_stage") _mu.room = id === "arena" ? "arena" : id.slice(0, 3) === "sd_" ? "under" : "walk";
    if (typeof cardShopIsOpen === "function" && cardShopIsOpen()) return "shop";
    if (typeof nrOpen !== "undefined" && nrOpen) return "vend";
    return (typeof ccOpenTab !== "undefined" && ccOpenTab) || (typeof cardsPanelOpen !== "undefined" && cardsPanelOpen) ? "roster" : _mu.room === "under" && typeof norefundsAwake === "function" && norefundsAwake() ? "vend" : _mu.room;      // (NO REFUNDS, the vending machine: the owner's "Waterfall" while his lights are on and at his sheet, from its fifth bar, where the drums come in; its quiet beginning comes when it goes round)
}
// which song a battle has: a big robot's (any challenger that is not a Carrier) by the stage it is on, else the battle track; chosen as the battle begins
function _muBig(r) { const t = r && ((r.def && r.def.tourney) || r.tourney); return MUSIC.big[(t ? t + 1 : circuitStageOf(r)) - 1] || "boss"; }
function musicFight() { const A = typeof _ci !== "undefined" && _ci ? _ci.active : null; return A && A.r && !/^carrier_/.test(A.r.id) ? _muBig(A.r) : "battle"; }
function _muUltNow() { const T = typeof _cb !== "undefined" ? _cb.turn : null; return T && ((T.who === "act" && T.kind === "ult") || (T.who === "foe" && T.cast && T.cast.kind === "ult")) ? T : null; }
// how the battle ended (js/cardbattle.js cardBattleEnd, before anything of it is let go)
function musicBattleEnd(won) { _mu.won = !!won; }

// A TAP: the sound may start, or start again after a call or another app took it
function musicWake() {
    if (!_mu.on || !musicCan() || (typeof document !== "undefined" && document.hidden)) return false;
    if (!_mu.ctx) {
        try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) {}   // (beside another app's sound, not in place of it)
        let ctx = null; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); _muMake(ctx); } catch (e) { _mu.broken = true; try { if (ctx && ctx.close) ctx.close(); } catch (x) {} return false; }      // (a browser whose sound does not do all of this: no music, and nothing else is troubled)
        _mu.ctx = ctx; if (!_mu.timer) _mu.timer = setInterval(musicTick, MUSIC.tick);
    }
    if (_mu.ctx.state !== "running") { try { const p = _mu.ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    return true;
}
function _muGain(ctx, v, to) { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }
function _muMake(ctx) {      // the mixer: each layer to its open way and its muffled one, both to the battle's fader
    const M = MUSIC.battle, out = _muGain(ctx, MUSIC.vol, ctx.destination), title = _muGain(ctx, 0, out), walk = _muGain(ctx, 0, out), battle = _muGain(ctx, 0, out), F = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const g = { mu: _muGain(ctx, 0, battle), muf: _muGain(ctx, 0, battle), dr: _muGain(ctx, 0, battle), drl: _muGain(ctx, 0, battle), so: _muGain(ctx, 0, battle) }, duck = _muGain(ctx, 1, g.so);
    const E = 60 / M.bpm, ew = F("highpass", 380, 0.7, out), eb = ctx.createDelay(2), ef = _muGain(ctx, M.mix.back, eb), echo = _muGain(ctx, 0, eb); eb.delayTime.value = E * 0.75; eb.connect(ew); eb.connect(ef); const dull = F("lowpass", 18000, 0.5, walk); dull.connect(echo);      // (THE ECHO the walking music is let go into, in the battle track's own time: three sixteenths; `dull`: the filter it fades under)
    const mu = _muGain(ctx, 1, g.mu), dr = _muGain(ctx, 1, g.dr); const low = F("lowpass", M.muffle, 0.9, g.muf), thin = F("highpass", M.thin, 0.7, g.drl); mu.connect(low); dr.connect(thin); const sy = _muGain(ctx, 1, mu);      // (the synth goes the riffs' way, muffled with them; its own fader, for an Ultimate)
    const ult = _muGain(ctx, 0, battle), hit = _muGain(ctx, MUSIC.hit, battle);
    _mu.out = { master: out, title, walk, battle, g, duck, sy, echo, dull, low, thin, ult, hit, eb };
    const two = k => (k < 10 ? "0" : "") + k;
    _mu.decks = { title: { id: "title", len: 16 * 60 / MUSIC.title.bpm, n: MUSIC.title.n, k: MUSIC.title.from, at: 0, live: [], on: false, names: k => [["title-" + two(k), title]] },
        battle: { id: "battle", fight: true, len: 16 * 60 / M.bpm, n: M.n, k: 0, at: 0, live: [], on: false, names: k => [["battle-mu-" + k, mu], ["battle-dr-" + k, dr], ["battle-sy-" + k, sy]].concat(M.solo.indexOf(k) >= 0 ? [["battle-so-" + k, duck]] : []) },
    };
    for (const id of ["boss", "puzzle"]) _mu.decks[id] = { id, fight: true, len: 16 * 60 / MUSIC[id].bpm, n: MUSIC[id].n, k: 0, at: 0, live: [], on: false, names: k => [[id + "-mu-" + two(k), mu], [id + "-dr-" + two(k), dr]].concat(k >= MUSIC[id].so ? [[id + "-so-" + two(k), duck]] : []) };
    for (const id of ["walk", "under", "shop", "arena", "roster", "vend"]) { const D = _mu.decks[id] = { id, len: 16 * 60 / MUSIC[id].bpm, n: MUSIC[id].n, k: MUSIC[id].from || 0, at: 0, live: [], on: false, bus: null, to: dull, names: k => [[id + "-" + two(k), D.bus]] }; }      // (walking about: a song a place, each on a fader of its own, new each time it starts, so one coming back is not mixed with its own end)
    _mu.mode = "off";
}
function _muTo(p, v, t, dur) { try { p.cancelScheduledValues(t); } catch (e) {} p.setTargetAtTime(v, t, Math.max(0.004, dur / 3)); }

// THE FILES: fetched once and kept as they came (32 MB for all of it, most of it only where it is played); decoded when their turn is near, let go after it
function _muLoad(name, need) {
    const have = _mu.buf.get(name); if (have) return have.b || null;
    const raw = _mu.raw.get(name);
    if (!raw) {
        _mu.raw.set(name, { wait: true });
        const x = new XMLHttpRequest(); x.open("GET", MUSIC.dir + name + ".mp3?v=" + MUSIC.v); x.responseType = "arraybuffer";
        x.onload = () => { if (x.response && x.response.byteLength > 1000 && (x.status === 200 || x.status === 0)) { _mu.raw.set(name, { a: x.response }); if (need) _muLoad(name, true); } else x.onerror(); };
        x.onerror = () => { _mu.raw.set(name, { wait: true }); setTimeout(() => _mu.raw.delete(name), 5000); };   // (no network: asked for again in a while; the music waits)
        x.send(); return null;
    }
    if (!raw.a || !need || !_mu.ctx) return null;
    const slot = { b: null }, bad = () => { _mu.buf.delete(name); _mu.raw.set(name, { wait: true }); };   // (a file this browser cannot read is not tried again)
    _mu.buf.set(name, slot); const done = b => { if (_mu.buf.get(name) === slot) { slot.b = b; slot.at = _muTrim(b); } };
    try { const p = _mu.ctx.decodeAudioData(raw.a.slice(0), done, bad); if (p && p.catch) p.catch(() => {}); } catch (e) { bad(); }
    return null;
}
function _muTrim(b) { const d = b.getChannelData(0), n = Math.min(d.length, Math.round(MUSIC.from * b.sampleRate)); let at = 0, top = 0; for (let i = 0; i < n; i++) { const a = Math.abs(d[i]); if (a > top) { top = a; at = i; } } return at / b.sampleRate + MUSIC.lead; }   // the click, and the first beat after it
function _muPlay(name, to, t, len) {      // a piece at time t; len: how long it is (a loop's piece), none for a one-shot
    const h = _mu.buf.get(name); if (!h || !h.b) return null;
    const c = _mu.ctx, x = MUSIC.cross, s = c.createBufferSource(), g = c.createGain(); s.buffer = h.b; s.connect(g); g.connect(to);
    if (len) { g.gain.setValueAtTime(0, t - x); g.gain.linearRampToValueAtTime(1, t + x); g.gain.setValueAtTime(1, t + len - x); g.gain.linearRampToValueAtTime(0, t + len + x); s.start(t - x, h.at - x, len + 2 * x); } else s.start(t, h.at);
    s.onended = () => { try { s.disconnect(); g.disconnect(); } catch (e) {} };
    return s;
}
// a deck: a loop of pieces, the next one set down MUSIC.ahead seconds before its time, and the one after it made ready
function _muDeck(D, now) {
    D.live = D.live.filter(l => l.end > now);
    if (!D.on) return;
    if (D.at - now < MUSIC.ahead) {
        const L = D.names(D.k); let ready = true; for (const [n] of L) if (!_muLoad(n, true)) ready = false;
        if (ready) {
            if (D.at < now + 0.05) { D.at = now + 0.08; D.t0 = D.at - D.k * D.len; if (!D.t1) D.t1 = D.at; }      // (it was late, or it is the first)
            for (const [n, to] of L) { const s = _muPlay(n, to, D.at, D.len); if (s) D.live.push({ s, end: D.at + D.len + 0.1 }); }
            D.at += D.len; D.k = (D.k + 1) % D.n; _muKeep();
        }
    }
    for (const [n] of D.names(D.k)) _muLoad(n, D.at - now < MUSIC.ahead * 2);
}
function _muStart(D, k) { if (D.to) D.bus = _muGain(_mu.ctx, MUSIC[D.id].gain, D.to); D.on = true; D.k = k; D.at = 0; D.t0 = 0; D.t1 = 0; }
function _muStop(D, t) {      // off at t. Pieces are set down only MUSIC.ahead before their time, so one that ends before t is followed by the next: a fade out is never cut short at a piece's end
    if (D.on && D.live.length && D.at > _mu.ctx.currentTime + 0.05 && D.at < t) { for (const [n, to] of D.names(D.k)) { const s = _muPlay(n, to, D.at, D.len); if (s) D.live.push({ s, end: D.at + D.len + 0.1 }); } D.k = (D.k + 1) % D.n; }
    D.on = false; for (const l of D.live) try { l.s.stop(t); } catch (e) {} D.live = [];
}
function _muBeat(D, t, step) { const b = 60 / MUSIC[D.id].bpm * (step || 1); return D.t0 ? Math.max(D.fight ? D.t1 : 0, D.t0 + Math.ceil((t - D.t0) / b - 1e-4) * b) : t; }      // the next beat of a deck's track at or after t (of the battle's: none before its first)
// INTO A BATTLE: from the walking music's next half beat it dulls and fades into its echo; the battle track from its first bar under it, opened a step a bar (`grow`) up to its big part. Each step is a
// glide begun at its bar, so a round played, or the battle over, takes over from wherever it has come to. False: its files are not here yet (the battle track then starts as it is)
function _muMix(now) {
    const O = _mu.out, W = _mu.decks[_mu.place], B = _mu.decks[_mu.fight], R = MUSIC[_mu.fight], X = R.mix, bar = 240 / R.bpm; for (const n of _muFirst(_mu.fight)) if (!_muLoad(n, true)) return false;
    const heard = W.on && W.t0 && W.live.length > 0, t = heard ? _muBeat(W, now + 0.1, 0.5) : now + 0.05, drop = t + X.bars * bar;
    O.eb.delayTime.value = 60 / R.bpm * (X.sway || 0.75); if (heard) { _muTo(O.echo.gain, X.echo, t, 0.3); O.echo.gain.setTargetAtTime(0, t + X.melt, 0.15); _muTo(O.dull.frequency, X.dull, t, X.melt); }
    _muTo(O.walk.gain, 0, t, X.melt * 1.4); _muStop(W, t + X.melt * 2); _muStart(B, R.from); B.at = B.t0 = B.t1 = t;
    for (const k in O.g) { const p = O.g[k].gain; p.cancelScheduledValues(0); p.value = 0; } _muTo(O.battle.gain, 1, now, 0.01);
    for (const [p, v] of [[O.low.frequency, X.grow.low[0] * 0.6], [O.thin.frequency, X.grow.thin[0]]]) { p.cancelScheduledValues(0); p.value = v; }
    for (let i = 0; i < X.bars; i++) { const j = Math.round((i + 1) * X.grow.muf.length / X.bars) - 1, at = t + i * bar; O.g.muf.gain.setTargetAtTime(X.grow.muf[j], at, bar / 3); O.g.drl.gain.setTargetAtTime(X.grow.drl[j], at, bar / 3); O.low.frequency.setTargetAtTime(X.grow.low[j], at, bar / 3); O.thin.frequency.setTargetAtTime(X.grow.thin[j], at, bar / 3); if (X.grow.so) O.g.so.gain.setTargetAtTime(X.grow.so[j], at, bar / 3); }
    if (X.breath) for (const k of ["muf", "drl"]) O.g[k].gain.setTargetAtTime(X.grow[k][X.grow[k].length - 1] * 0.2, drop - X.breath, 0.02);      // (a breath before the drop)
    for (const k in R.fight) O.g[k].gain.setTargetAtTime(R.fight[k], drop, 0.004); _muFilters(drop + 0.1, true);
    _muMixOff(0); _mu.shotM = [X.own ? null : _muPlay("mix", O.battle, drop - 2 * bar), _muPlay("hit", O.hit, drop)]; _mu.drop = drop; _mu.open = drop + X.open * 60 / R.bpm; _muNote("mix", t); _muNote("drop", drop); return true;
}
function _muMixOff(t) { for (const q of _mu.shotM || []) if (q) try { q.stop(t); } catch (e) {} _mu.shotM = null; }      // the lift and the drop's hit not played, or not on: taken back
function _muFilters(t, keep) { const O = _mu.out, M = MUSIC[_mu.fight]; for (const [p, v] of [[O.low.frequency, M.muffle], [O.thin.frequency, M.thin]]) { if (!keep) try { p.cancelScheduledValues(t); } catch (e) {} p.setTargetAtTime(v, t, 0.02); } }      // the planning's muffling and thinning as they are
function _muClear() { for (const k in _mu.decks) _muStop(_mu.decks[k], 0); if (_mu.out) for (const p of [_mu.out.title.gain, _mu.out.walk.gain, _mu.out.battle.gain, _mu.out.ult.gain, _mu.out.echo.gain]) { p.cancelScheduledValues(0); p.value = 0; } _muMixOff(0); _mu.open = _mu.drop = 0; if (_mu.shot) { try { _mu.shot.stop(); } catch (e) {} _mu.shot = null; } _mu.mode = "off"; _mu.ultTill = 0; _mu.ultTurn = null; _muKeep(); }
function _muKeep() {      // let the decoded pieces go that are not near their turn
    const on = _mu.decks[_mu.fight], keep = new Set(on && on.on ? ["hit", _muShot("ult"), _muShot("won"), "walk-00"] : ["walk-00"].concat(_muNear()));      // (a battle's first bars and the mix into it: kept ready while you walk, not through the battle)
    for (const k in _mu.decks) { const D = _mu.decks[k]; if (D.on || k === _mu.place) for (const [n] of D.names(D.k)) keep.add(n); }
    for (const n of _mu.buf.keys()) if (!keep.has(n) && _mu.buf.get(n).b) _mu.buf.delete(n);      // (one still playing keeps its own sound)
}
function _muShot(k) { const R = MUSIC[_mu.fight]; return k === "ult" ? (R.ult ? R.ult.name : "ult") : R.won || "won"; }      // the fight's own Ultimate and win
function _muFirst(id) { const D = _mu.decks[id]; return (MUSIC[id].mix.own ? ["hit"] : ["mix", "hit"]).concat(D ? D.names(MUSIC[id].from).map(n => n[0]).filter(n => n.indexOf("-so-") < 0 || MUSIC[id].mix.own) : []); }      // what the mix into a battle needs, ready before it
function _muNear() {      // what to have ready while you walk (the big robots stand in The Underground: only there, the first bars of the songs their stages call for)
    const L = _muFirst("battle").concat(["ult", "won"]); if (_mu.room !== "under" || typeof CIRCUIT === "undefined") return L;
    for (const R of CIRCUIT.robots) { if (/^carrier_/.test(R.id)) continue; const s = _muBig(R); if (s !== "battle" && L.indexOf(s + "-mu-00") < 0) L.unshift(..._muFirst(s)); } return L;
}
function _muNote(what, t) { _mu.log.push([what, Math.round(t * 1000) / 1000]); if (_mu.log.length > 60) _mu.log.shift(); }

// ANOTHER PLACE, still walking about: its song comes up as the last one's goes down, once its first piece is here (till then the last plays on) and you have been there a moment (a menu's: at once)
function _muGo(now) {
    const p = musicPlace(), was = _mu.place; if (p === was) { _mu.next = null; return; }
    if (_mu.next !== p) { _mu.next = p; _mu.nextAt = now; }
    const D = _mu.decks[p], L = _mu.decks[was]; const menu = k => k === "shop" || k === "roster" || (k === "vend" && typeof nrOpen !== "undefined" && nrOpen); if (!menu(p) && !menu(was) && now - _mu.nextAt < MUSIC.stay) return;
    if (!_muLoad(D.names(D.k)[0][0], true)) return;
    if (L.bus) _muTo(L.bus.gain, 0, now, MUSIC.swap); _muStop(L, now + MUSIC.swap * 2); _mu.place = p; _mu.next = null; _muStart(D, D.k); D.bus.gain.value = 0; _muTo(D.bus.gain, MUSIC[p].gain, now, MUSIC.swap); _muNote(p, now);
}
function musicTick() {
    const c = _mu.ctx; if (!c || !_mu.on || (typeof document !== "undefined" && document.hidden) || c.state !== "running") return;
    const now = c.currentTime + 0.03, want = musicWants(), was = _mu.mode; if (want === "walk") { if (was === want) _muGo(now); else { _mu.place = musicPlace(); _mu.next = null; } }
    const O = _mu.out, W = _mu.decks[_mu.place], S = _mu.decks.title; if (want !== was && (want === "plan" || want === "fight") && was !== "plan" && was !== "fight") _mu.fight = musicFight(); const B = _mu.decks[_mu.fight], R = MUSIC[_mu.fight], Y = R.ult || MUSIC.ult, WON = _muShot("won");
    if (want !== was) {
        const mix = (P, t, d) => { for (const k in P) _muTo(O.g[k].gain, P[k], t, d); };
        if (want === "title") { _muStart(S, S.k); _muTo(O.title.gain, MUSIC.title.gain, now, 0.02); }
        else if (want === "walk") {
            if (was === "title") { _muTo(O.title.gain, 0, now, MUSIC.title.out); _muStop(S, now + MUSIC.title.out + 1); S.k = MUSIC.title.from; }
            const first = was === "off" || was === "title", won = !first && !!_mu.won && !!_mu.buf.get(WON) && !!_mu.buf.get(WON).b, t = first ? now : won ? _muBeat(B, now) : now, wait = first ? 0 : won ? MUSIC.won.back : 0.8;
            if (!first) { _muTo(O.battle.gain, 0, t, won ? 0.05 : 1.4); _muStop(B, t + (won ? 0.2 : 2.4)); _muMixOff(t); _mu.ultTill = 0; _mu.open = _mu.drop = 0; if (won) { _mu.shot = _muPlay(WON, O.master, t); _muNote("won", t); } else _muNote("lost", t); }
            _mu.won = false; { const d = O.dull.frequency; d.cancelScheduledValues(0); d.value = 18000; O.echo.gain.cancelScheduledValues(0); O.echo.gain.value = 0; } if (!W.on) { _muStart(W, W.k); W.at = first ? 0 : t + wait; W.t0 = 0; } _muTo(O.walk.gain, MUSIC.walk.gain, t + wait, first ? 1.2 : MUSIC.walk.back);
        } else if (was === "walk" || was === "off" || was === "title") {
            if (was === "title") { _muTo(O.title.gain, 0, now, 0.7); _muStop(S, now + 1.4); S.k = MUSIC.title.from; }
            if (_mu.shot) { try { _mu.shot.stop(now + 0.3); } catch (e) {} _mu.shot = null; }
            for (const p of [O.duck.gain, O.sy.gain]) { p.cancelScheduledValues(0); p.value = 1; } _mu.won = false; _mu.open = _mu.drop = 0;
            if (_muMix(now)) { if (want === "plan") mix(R.plan, _mu.open, R.mix.close); }
            else { _muFilters(now); _muTo(O.walk.gain, 0, now, 0.7); _muStop(W, now + 1.4); _muStart(B, R.from); mix(R[want], now, 0.01); _muTo(O.battle.gain, 1, now, 0.05); }
        } else {
            const t = _muBeat(B, now), in_ = _mu.open > t; mix(R[want], want === "plan" && in_ ? _mu.open : t, want === "fight" ? 0.04 : in_ ? R.mix.close : 0.5);      // (the first bars after the drop stay open)
            if (want === "fight") { if (t < _mu.drop) { _muMixOff(t); _muFilters(t + 0.15); _mu.open = _mu.drop = 0; } if (Math.abs(t - _mu.drop) > 0.3) _muPlay("hit", O.hit, t); }      // (a round played while it still builds: opened there, and the lift taken back)
            if (want === "plan" && _mu.ultTill > now) { _muTo(O.ult.gain, 0, t, 1.2); _muTo(O.duck.gain, 1, t, 1.2); _muTo(O.sy.gain, 1, t, 1.2); _mu.ultTill = 0; }
        }
        _muNote(want, now); _mu.mode = want; _muKeep();
    }
    const U = want === "fight" ? _muUltNow() : null;      // (an Ultimate's turn: its own object, so each is played once)
    if (U && U !== _mu.ultTurn && _muLoad(_muShot("ult"), true)) {
        const t = _muBeat(B, now), end = t + Y.bars * 4 * 60 / R.bpm; if (_mu.shotU) try { _mu.shotU.stop(t + 0.05); } catch (e) {}
        O.ult.gain.cancelScheduledValues(0); O.ult.gain.setValueAtTime(Y.gain, t); _mu.shotU = _muPlay(_muShot("ult"), O.ult, t); _muTo(O.duck.gain, Y.under, t, 0.2); O.duck.gain.setTargetAtTime(1, end, 0.4); _muTo(O.sy.gain, Y.synth, t, 0.2); O.sy.gain.setTargetAtTime(1, end, 0.4); _mu.ultTill = end; _muNote("ult", t);
    }
    if (U) _mu.ultTurn = U; else if (want !== "fight") _mu.ultTurn = null;
    _muDeck(S, now); _muDeck(W, now); _muDeck(_mu.decks.battle, now); _muDeck(_mu.decks.boss, now); _muDeck(_mu.decks.puzzle, now);
    if (B.on && B.live.length) for (const k of ["ult", "won"]) _muLoad(_muShot(k), true);
    if (S.on && S.live.length) _muLoad("walk-00", true);      // (what comes when play begins, ready before it)
    if (W.on && W.live.length) for (const n of _muNear()) if (!_muLoad(n, true) && _mu.raw.get(n) && _mu.raw.get(n).wait) break;      // (a battle's first bars, ready before it; one after another)
}

// THE TITLE's: its first pieces fetched before the first tap (only the sound itself must wait for one), and the song's beats gone by since it began (null: it is not playing yet)
function musicTitleReady() { if (!_mu.on || !musicCan()) return; _muLoad("title-0" + MUSIC.title.from, false); }
function musicTitleBeat() { const D = _mu.decks.title, c = _mu.ctx; if (!D || !D.on || !D.t0 || !c || c.state !== "running") return null; const b = (c.currentTime - D.t1) * MUSIC.title.bpm / 60; return b >= 0 ? b : null; }

// THE SPEAKER on the title and the battle screen, where SETTINGS is not (docs/MUSIC.md)
function musicButtonSvg() { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z" fill="currentColor"/>' + (_mu.on ? '<path d="M15.4 9a4.4 4.4 0 0 1 0 6M18 6.6a8 8 0 0 1 0 10.8"/>' : '<path d="M16 9.6l4.8 4.8M20.8 9.6L16 14.4"/>') + '</svg>'; }
function musicButton() { if (typeof document === "undefined" || !document.querySelectorAll) return; for (const b of document.querySelectorAll("[data-music]")) { b.innerHTML = musicButtonSvg(); b.setAttribute("aria-label", _mu.on ? "Music on: turn it off" : "Music off: turn it on"); b.setAttribute("aria-pressed", _mu.on ? "true" : "false"); } }
if (typeof window !== "undefined" && window.addEventListener) {
    for (const e of ["touchend", "pointerup", "click", "keydown"]) window.addEventListener(e, () => { if (_mu.on && (!_mu.ctx || _mu.ctx.state !== "running")) musicWake(); }, { capture: true, passive: true });
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", () => { if (!_mu.ctx) return; if (document.hidden) { try { _mu.ctx.suspend(); } catch (e) {} } else musicWake(); });
}
