// plays js/music.js itself, faster than real time, through the browser's own audio engine: a script of what the game is doing, second by second -> a wav
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
//   node capture.js <audio folder> <out, no ending> '<[[second, {battle, turn, playing, won, title, room, rival}], ...]>' <seconds>      writes out.f32: 44100 a second, two channels, 32-bit floats
const ROOT = path.join(__dirname, '../..'), AUD = path.resolve(process.argv[2]), OUT = process.argv[3], SCRIPT = JSON.parse(process.argv[4]), LEN = +process.argv[5];
(async () => {
    const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => console.log(m.text()));
    await p.route('http://x.test/**', r => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<body></body>' }); const f = path.join(AUD, path.basename(u.pathname)); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: 'audio/mpeg' }) : r.fulfill({ status: 404, body: '' }); });
    await p.goto('http://x.test/'); await p.evaluate(LEN => {
        window._cb = { turn: null, playing: false }; window.__s = {}; window.titleOn = () => !!__s.title; window.cardBattleActive = () => !!__s.battle; window.cardBattlePhase = () => __s.battle; const real = window.setInterval; window.setInterval = () => 1; window.__pend = 0;
        const Off = window.OfflineAudioContext; window.AudioContext = function () { const c = new Off(2, Math.round(LEN * 44100), 44100); Object.defineProperty(c, 'state', { get: () => 'running' }); const res = c.resume.bind(c); c.__go = res; c.resume = () => Promise.resolve(); const d = c.decodeAudioData.bind(c); c.decodeAudioData = (a, ok, bad) => { __pend++; return d(a).then(x => { ok(x); __pend--; }, e => { __pend--; bad(e); }); }; window.__c = c; return c; };
        const S = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.send = function () { __pend++; this.addEventListener('loadend', () => setTimeout(() => __pend--, 0)); return S.apply(this, arguments); };
    }, LEN);
    await p.addScriptTag({ content: fs.readFileSync(ROOT + '/js/music.js', 'utf8') + '\n;window._mu=_mu;window.MUSIC=MUSIC;' });
    const r = await p.evaluate(async ({ SCRIPT, LEN }) => {
        musicWake(); const c = window.__c; let i = 0, most = 0; const wait = () => new Promise(f => { const g = () => __pend > 0 ? setTimeout(g, 4) : f(); setTimeout(g, 0); });
        const step = async () => { const t = c.currentTime; while (i < SCRIPT.length && SCRIPT[i][0] <= t) { const a = SCRIPT[i++][1]; if ('won' in a) musicBattleEnd(a.won); if ('title' in a) __s.title = a.title; if ('room' in a) { window.player = { x: 0, y: 0 }; window.facilityRoomIdAt = () => a.room; } if ('rival' in a) window._ci = { active: a.rival ? { r: { id: a.rival } } : null }; if ('battle' in a) { __s.battle = a.battle; } if ('turn' in a) _cb.turn = a.turn; if ('playing' in a) _cb.playing = a.playing; } musicTick(); await wait(); musicTick(); await wait(); most = Math.max(most, _mu.buf.size); };
        for (let t = 0.128; t < LEN - 0.3; t += 0.128) c.suspend(t).then(async () => { await step(); c.__go(); });
        await step(); const y = await c.startRendering(), a = y.getChannelData(0), b = y.getChannelData(1), o = new Int16Array(a.length * 2); let top = 0; const f = new Float32Array(a.length * 2); for (let k = 0; k < a.length; k++) { f[2 * k] = a[k]; f[2 * k + 1] = b[k]; top = Math.max(top, Math.abs(a[k]), Math.abs(b[k])); }
        let s = ''; const u = new Uint8Array(f.buffer); for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return { log: _mu.log, top, most, b64: btoa(s) }; }, { SCRIPT, LEN });
    fs.writeFileSync(OUT + '.f32', Buffer.from(r.b64, 'base64')); console.log('loudest point', r.top.toFixed(3), '| most pieces decoded', r.most, '|', r.log.map(l => l.join('@')).join('  ')); await b.close();
})();
