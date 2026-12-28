// THE MUSIC (js/music.js; docs/MUSIC.md; the owner, 2026-12-28: "Build the music into the game with the solo"; "maybe make a lighter version for just like browsing in the shop and in the hallway [...]
// and then you wanna have like a title screen that has that epic first remix song"): the pieces on the disk are the ones the table names, at the fingerprint it gives; what plays when (the title, walking
// about, mixed into a battle, planning, a round, an Ultimate, a win, a loss), against a stand-in for the browser's sound whose clock the test turns; nothing made before a tap; off, nothing fetched; few pieces kept decoded.
// What it cannot tell: how any of it sounds.
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const { ROOT } = require('./domstub.js');
const { failLoud } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

// ── a page with a sound card made of numbers ──
function page(store) {
    const P = { t: 0, asked: [], played: [], ctxs: 0, L: {}, ticks: [], hidden: false, decoded: 0 }, rate = 8000;
    const buf = () => { const d = new Float32Array(rate); d[Math.round(0.1 * rate)] = 0.9; return { sampleRate: rate, getChannelData: () => d }; };
    const param = v => ({ value: v, cancelScheduledValues() {}, setTargetAtTime(x) { this.value = x; }, setValueAtTime(x) { this.value = x; }, linearRampToValueAtTime(x) { this.value = x; } });
    class Ctx { constructor() { P.ctxs++; this.state = 'running'; this.destination = {}; } get currentTime() { return P.t; } resume() { this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); }
        createGain() { return { gain: param(1), connect() {}, disconnect() {} }; } createDelay() { return { delayTime: param(0), connect() {}, disconnect() {} }; } createBiquadFilter() { return { frequency: param(0), Q: param(0), connect() {}, disconnect() {} }; }
        createBufferSource() { return { buffer: null, playbackRate: param(1), connect() {}, disconnect() {}, start(at, off, len) { P.played.push([this.buffer.name, at, len]); }, stop() {} }; }
        decodeAudioData(a, done) { const b = buf(); b.name = a.name; P.decoded++; done(b); } }
    class XHR { open(m, u) { this.u = u; } send() { P.asked.push(this.u); const n = this.u.replace(/^audio\//, '').replace(/\.mp3.*$/, ''); this.status = 200; this.response = { byteLength: 5000, name: n, slice() { return { name: n }; } }; this.onload(); } }
    const doc = { get hidden() { return P.hidden; }, addEventListener(k, f) { P.L['doc ' + k] = f; }, querySelectorAll: () => [] };
    const sb = { console, Math, JSON, Map, Set, Float32Array, Promise, document: doc, navigator: {}, XMLHttpRequest: XHR, localStorage: { getItem: k => (store || {})[k] === undefined ? null : store[k], setItem: (k, v) => { (store || {})[k] = v; } }, setInterval: f => { P.ticks.push(f); return 1; }, setTimeout: () => 0,
        _cb: { turn: null, playing: false }, title: false, battle: null, addEventListener(k, f) { (P.L[k] = P.L[k] || []).push(f); }, AudioContext: Ctx }; sb.window = sb; sb.titleOn = () => sb.title; sb.cardBattleActive = () => !!sb.battle; sb.cardBattlePhase = () => sb.battle;
    vm.createContext(sb); vm.runInContext(rd('js/music.js') + '\n;globalThis.X = { MUSIC, _mu };', sb, { filename: 'js/music.js' });
    P.sb = sb; P.tap = () => { for (const f of P.L.pointerup) f(); }; P.go = s => { for (let e = P.t + s; P.t < e; P.t += 0.12) for (const f of P.ticks) f(); }; P.names = () => P.played.map(p => p[0]); P.mode = () => sb.X._mu.mode; P.log = () => sb.X._mu.log.map(l => l[0]);
    return P;
}
const T = page().sb.X.MUSIC, F = T.battle.from, two = k => (k < 10 ? '0' : '') + k, seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));

console.log('\nthe files');
check('every piece the table names is on the disk, and nothing else is', () => {
    const want = [].concat(seq(T.title.n, k => 'title-' + two(k)), seq(T.walk.n, k => 'walk-' + two(k)), seq(T.battle.n, k => 'battle-mu-' + k), seq(T.battle.n, k => 'battle-dr-' + k), seq(T.battle.n, k => 'battle-sy-' + k), T.battle.solo.map(k => 'battle-so-' + k), ['ult', 'hit', 'won', 'mix']).sort();
    same(fs.readdirSync(path.join(ROOT, 'audio')).map(f => f.replace(/\.mp3$/, '')).sort(), want, 'audio/');
    const h = crypto.createHash('md5'); for (const n of want) h.update(fs.readFileSync(path.join(ROOT, 'audio', n + '.mp3'))); same(T.v, h.digest('hex').slice(0, 8), 'MUSIC.v, their fingerprint (a player with the old ones kept would mix them)');
    const mb = want.reduce((s, n) => s + fs.statSync(path.join(ROOT, 'audio', n + '.mp3')).size, 0) / 1e6; ok(mb < 10, 'they weigh ' + mb.toFixed(1) + ' MB'); });

console.log('\nwhat plays when');
check('before a tap: no sound is made, and only the title\'s first piece is fetched', () => { const P = page(); same(P.ctxs, 0, 'sound made'); same(P.asked.length, 0, 'fetched'); P.sb.musicTitleReady(); same(P.asked, ['audio/title-07.mp3?v=' + T.v], 'fetched for the title'); same(P.ctxs, 0, 'sound made for the title'); });
check('the title: the first track from its big part, piece after piece, its beats told; then play begins and the light version comes in', () => {
    const P = page(); P.sb.title = true; P.sb.musicTitleReady(); same(P.sb.musicTitleBeat(), null, 'no beat before a tap'); P.tap(); P.go(1); same(P.mode(), 'title', 'mode'); same(P.names()[0], 'title-07', 'first'); const b = P.sb.musicTitleBeat(); ok(b > 0.8 && b < 1.8, 'about a second in, the beat is ' + b);
    P.go(19); same(P.names().slice(0, 3), ['title-07', 'title-08', 'title-09'], 'in order'); const at = P.played.map(p => p[1]); ok(Math.abs(at[1] - at[0] - 16 * 60 / 104) < 1e-6, 'four bars apart: ' + (at[1] - at[0]));
    P.sb.title = false; P.go(1); same(P.mode(), 'walk', 'mode in the game'); ok(P.names().indexOf('walk-00') > 0, 'the light version from its start'); same(P.sb.musicTitleBeat(), null, 'the title\'s beat over'); });
check('a battle: planning, the round on a beat with a hit, an Ultimate once each, a win its own ending, then walking again', () => {
    const P = page(); P.tap(); P.go(2); same(P.mode(), 'walk', 'walking'); P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; P.go(36); same(P.mode(), 'plan', 'your turn'); const g = P.sb.X._mu.out.g; ok(g.mu.gain.value === 0 && g.muf.gain.value > 0.5 && g.dr.gain.value === 0 && g.so.gain.value > 0.4, 'planning: the music muffled, the solo not');
    P.sb._cb.playing = true; P.go(1); same(P.mode(), 'fight', 'the round'); ok(g.mu.gain.value === 1 && g.dr.gain.value === 1 && g.muf.gain.value === 0, 'the round: all of it open'); const hit = P.played.filter(p => p[0] === 'hit')[1], first = P.played.find(p => p[0] === 'battle-mu-' + F); ok(hit, 'a hit'); const beats = (hit[1] - first[1] - 0) * 87 / 60; ok(Math.abs(beats - Math.round(beats)) < 0.02, 'the hit is on a beat: ' + beats);
    P.sb._cb.turn = { who: 'act', kind: 'ult' }; P.go(2); same(P.names().filter(n => n === 'ult').length, 1, 'one Ultimate, once'); P.sb._cb.turn = { who: 'foe', cast: { kind: 'ult' } }; P.go(2); same(P.names().filter(n => n === 'ult').length, 2, 'an enemy\'s too');
    P.sb.musicBattleEnd(true); P.sb.battle = null; P.sb._cb = { turn: null, playing: false }; P.go(9); same(P.mode(), 'walk', 'after it'); ok(P.names().indexOf('won') > 0, 'the win\'s ending'); });
check('INTO A BATTLE it builds: from the walking music\'s half beat, the battle track\'s first bar under it, eight bars opening a step each, the lift over the last two, the drop to the sample; then open for sixteen beats, then under the muffling', () => {
    const P = page(); P.tap(); P.go(5); const w0 = P.played.find(p => p[0] === 'walk-00')[1], from = P.t; P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; P.go(0.3); const at = n => (P.played.find(p => p[0] === n) || [n, NaN])[1], bar = 240 / T.battle.bpm, c = T.cross, X = T.battle.mix, G = X.grow;
    const m = at('battle-mu-' + F) + c, half = (m - w0 - c) * T.walk.bpm / 60 * 2; ok(m >= from && m < from + 0.5, 'it begins ' + (m - from) + ' s after the battle began'); ok(Math.abs(half - Math.round(half)) < 0.02, 'on a half beat of the walking music: ' + half);
    for (const n of ['battle-dr-' + F, 'battle-sy-' + F]) ok(Math.abs(at(n) + c - m) < 1e-6, n + ' not with the riffs'); ok(X.bars === 8 && F === 0, 'eight bars, from the first'); ok(Math.abs(at('mix') - m - 6 * bar) < 1e-6, 'the lift over the last two bars: ' + (at('mix') - m)); ok(Math.abs(at('hit') - m - 8 * bar) < 1e-6, 'the drop on bar 9'); ok(Math.abs(P.sb.X._mu.open - m - 12 * bar) < 1e-6, 'open for four bars');
    for (const k in G) { same(G[k].length, 8, k + ', a step a bar'); ok(G[k].every((v, i) => !i || (k === 'thin' ? v < G[k][i - 1] : v > G[k][i - 1])), k + ' does not grow all the way: ' + G[k]); }
    P.go(5); ok(!P.sb.X._mu.decks.walk.on && P.names().filter(n => n === 'hit').length === 1, 'the walking music still going, or a second hit'); });
check('a fade out is never cut short where a piece ends: the walking music under a battle\'s build, begun at forty places in a piece, and a lost battle\'s', () => {
    const lasts = (P, id) => Math.max(...P.played.filter(p => p[0].indexOf(id) === 0).map(p => p[1] + p[2])), step = T.walk.n && 16 * 60 / T.walk.bpm / 40; let walk = 99, lost = 99;
    for (let i = 0; i < 40; i++) { const P = page(); P.tap(); P.go(10 + i * step); P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; P.go(1); const D = P.sb.X._mu.log.filter(l => l[0] === 'mix').pop(); walk = Math.min(walk, lasts(P, 'walk-') - D[1]);
        P.go(9 + i * step); P.sb.musicBattleEnd(false); P.sb.battle = null; const t = P.t; P.go(0.3); lost = Math.min(lost, lasts(P, 'battle-mu-') - t); }
    ok(walk >= T.battle.mix.melt * 2 - 0.01, 'the walking music ran out ' + walk.toFixed(2) + ' s into its melting, of ' + T.battle.mix.melt * 2); ok(lost >= 2.3, 'the battle track ran out ' + lost.toFixed(2) + ' s into its fade'); });
check('INTO A BATTLE, a round played while it still builds: opened on the next beat, with its hit; the lift and the drop taken back', () => { const P = page(); P.tap(); P.go(3); P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; P.go(6); const M = P.sb.X._mu; ok(M.drop > P.t && M.shotM, 'it is not building'); P.sb._cb.playing = true; const t = P.t; P.go(0.3); const g = M.out.g; ok(g.mu.gain.value === 1 && g.dr.gain.value === 1 && g.muf.gain.value === 0 && g.drl.gain.value === 0, 'not open'); same([M.shotM, M.drop, M.open], [null, 0, 0], 'the lift still to come'); const h = P.played.filter(p => p[0] === 'hit').pop(); ok(h[1] >= t && h[1] < t + 0.8, 'its hit ' + (h[1] - t) + ' s after'); same([M.out.low.frequency.value, M.out.thin.frequency.value], [T.battle.muffle, T.battle.thin], 'the planning\'s filters'); });
check('INTO A BATTLE with its files not here yet (a slow connection): no mix, the walking music fades, and the battle track starts when it comes', () => { const P = page(); P.tap(); P.go(0.3); for (const n of ['mix', 'battle-sy-' + F]) { P.sb.X._mu.buf.delete(n); P.sb.X._mu.raw.set(n, { wait: true }); } P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; P.go(2); same(P.mode(), 'plan', 'mode'); ok(P.names().indexOf('mix') < 0 && P.names().indexOf('battle-mu-' + F) < 0, 'played ' + P.names()); P.sb.X._mu.raw.delete('battle-sy-' + F); P.go(1); ok(P.names().indexOf('battle-mu-' + F) > 0 && P.names().indexOf('battle-sy-' + F) > 0, 'then ' + P.names()); });
check('a battle lost or given up: no ending for a win', () => { const P = page(); P.tap(); P.go(1); P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; P.go(2); P.sb.musicBattleEnd(false); P.sb.battle = null; P.go(4); ok(P.names().indexOf('won') < 0, 'it played the win\'s'); ok(P.log().indexOf('lost') >= 0 && P.mode() === 'walk', 'walking again'); });
check('few pieces are kept decoded through a long battle (whole, the tracks are about 200 MB)', () => { const P = page(); P.tap(); P.go(1); P.sb.battle = 'turns'; P.sb._cb.turn = { who: 'you' }; let most = 0; for (let i = 0; i < 20; i++) { P.go(10); most = Math.max(most, P.sb.X._mu.buf.size); } ok(most <= 13, most + ' pieces decoded at once'); ok(P.names().filter(n => n === 'battle-mu-' + F).length >= 2, 'it went round'); });

console.log('\noff, and away');
check('MUSIC: OFF is kept, and then nothing is made or fetched; ON again plays', () => { const S = {}, P = page(S); same(P.sb.musicSet(false), false, 'off'); same(S.conduit_fp_music, '0', 'kept'); const Q = page(S); same(Q.sb.musicOn(), false, 'off the next time'); Q.sb.musicTitleReady(); Q.tap(); Q.go(1); same([Q.ctxs, Q.asked.length], [0, 0], 'made, fetched'); Q.sb.musicToggle(); Q.go(1); ok(Q.names().length > 0, 'on again'); });
check('a browser whose sound does less than the music needs: no music, no error', () => { const P = page(); vm.runInContext('AudioContext = window.AudioContext = function () { this.createGain = function () { return { gain: {}, connect: function () {} }; }; };', P.sb); P.tap(); P.go(1); same([P.sb.musicCan(), P.asked.length], [false, 0], 'can, fetched'); P.tap(); });
check('a hidden page is silent, and shown again it goes on', () => { const P = page(); P.tap(); P.go(1); P.hidden = true; P.L['doc visibilitychange'](); same(P.sb.X._mu.ctx.state, 'suspended', 'hidden'); P.hidden = false; P.L['doc visibilitychange'](); same(P.sb.X._mu.ctx.state, 'running', 'shown'); });
check('the game tells it when a battle ends, before anything is let go; SETTINGS has its row', () => { const s = rd('js/cardbattle.js').match(/function cardBattleEnd\(\) \{[^\n]*/)[0]; ok(/musicBattleEnd\(!_cb\.mkRan &&/.test(s), 'cardBattleEnd'); const q = rd('js/settings.js'); ok(/id: "music"/.test(q) && /case "music":/.test(q), 'SETTINGS'); });

console.log(failures ? `\n${failures} failure(s)` : '\nall ok'); process.exit(failures ? 1 : 0);
