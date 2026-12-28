// ROUND 5, THE SET GROWING (the owner, 2026-12-28, of twenty.js: "Down click and the pips"; then: "like a coin going in a slot machine [...] or a track being selected out of a disk player"):
// the down tick for buttons and menus, the pips for a card in hand, and eighteen to pick from: a coin into a slot (for energy put on), a disc player finding its track (for a card locked onto an attack), a disc booting (for a battle, or the game, starting).
// Made by this code, no recordings. SOUNDSET.make(id, sampleRate) -> Float32Array (mono), quiet, the same every time. Read by set.html; `node design/sfx/set.js` measures them. In the game: nothing yet.
const SOUNDSET = (() => {
    const TAU = Math.PI * 2; let sr, B, seed;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; }, at = t => Math.round(t * sr / 1000);
    const add = (i, v) => { if (i >= 0 && i < B.length) B[i] += v; };
    // tone: a smooth pulse of a pitch, f to f1: the pips and the ticks, as twenty.js's
    const tone = (t, f, ms, a, f1) => { const n = at(ms), o = at(t); let p = 0; for (let i = 0; i < n; i++) { p += f * Math.pow((f1 || f) / f, i / n) / sr; add(o + i, Math.sin(TAU * p) * a * (0.5 - 0.5 * Math.cos(TAU * i / n))); } };
    // hiss: noise between two edges (Hz) that may move, its top at k of its length
    const hiss = (t, lo, hi, ms, a, k, lo1, hi1) => { const n = at(ms), o = at(t); k = k === undefined ? 0.12 : k; let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { const u = i / n, l = lo * Math.pow((lo1 || lo) / lo, u), g = hi * Math.pow((hi1 || hi) / hi, u), kh = 1 - Math.exp(-TAU * g / sr), kl = 1 - Math.exp(-TAU * l / sr); x += (rnd() - x) * kh; y += (x - y) * kh; z += (y - z) * kl; add(o + i, (y - z) * a * (u < k ? Math.sin(u / k * Math.PI / 2) : Math.pow(Math.cos((u - k) / (1 - k) * Math.PI / 2), 2))); } };
    // clink: a small coin's edge struck: high, uneven partials, gone in a blink (size: 1 a penny, lower a heavy token)
    const clink = (t, a, size, ms) => { const o = at(t), s = size || 1, d = (ms || 16) / 1000; for (const [f, g, k] of [[4180, 1, 1], [4231, 0.6, 1.1], [6730, 0.8, 0.7], [8870, 0.55, 0.5], [11300, 0.35, 0.35]]) { const fr = f * s * (1 + 0.012 * rnd()); if (fr > sr * 0.45) continue; const n = Math.round(d * k * 6 * sr); for (let i = 0; i < n; i++) add(o + i, Math.sin(TAU * fr * i / sr) * a * 0.32 * g * Math.min(1, i / 12) * Math.exp(-i / sr / (d * k))); } hiss(t, 3000 * s, 9000 * s, 2.5, a * 0.5); };
    const clunk = (t, a, f) => { hiss(t, (f || 260) * 0.8, (f || 260) * 4, 18, a * 1.7); tone(t, (f || 260) * 0.95, 24, a * 0.5, (f || 260) * 0.6); };
    const rattle = (t, a, s) => { hiss(t, 900, 4200, 5, a); clink(t, a * 0.35, s || 1, 7); };
    // motor: a small sled or tray motor: a thin buzz, f to f1, held flat and stopped dead
    const motor = (t, f, f1, ms, a) => { const n = at(ms), o = at(t), e = at(5); let p = 0, y = 0; for (let i = 0; i < n; i++) { p += f * Math.pow(f1 / f, i / n) * (1 + 0.02 * Math.sin(TAU * 47 * i / sr)) / sr; let v = 0; for (let k = 1; k < 8; k++) v += Math.sin(TAU * p * k + k) / k; y += (rnd() - y) * 0.35; add(o + i, (v * 0.5 + y * 0.5) * a * Math.min(1, i / e, (n - i) / e)); } };
    // seek: a drive's reading head stepping: n small buzzes, gap ms apart. spin: a disc coming up to speed: its hum rising and its air with it
    const seek = (t, n, gap, a, f) => { for (let i = 0; i < n; i++) { motor(t + i * gap, (f || 190) * (1 + 0.12 * rnd()), (f || 190) * 1.1, gap * 0.55, a); hiss(t + i * gap, 900, 3400, 4, a * 1.3); } };
    const spin = (t, ms, a, f, f1) => { motor(t, f || 80, f1 || 420, ms, a); hiss(t, 900, 2600, ms * 1.12, a * 0.9, 0.86, 2200, 7200); };
    const S = {
        // [name, how loud (its loudest 50 ms, dB), what is played]: the down tick's
        tap: ['Tap a button', -36, () => tone(0, 4200, 9, 1, 700)],
        tab: ['Change tab', -36, () => tone(0, 5200, 8, 1, 1100)],
        open: ['A menu opens', -34, () => { tone(0, 4200, 9, 1, 700); tone(28, 1050, 14, 0.55); }],
        close: ['A menu closes', -35, () => { tone(0, 3200, 9, 1, 520); tone(26, 520, 18, 0.55); }],
        deny: ['Not allowed', -33, () => { tone(0, 300, 26, 1); tone(62, 300, 26, 1); }],
        // the pips'
        select: ['Card rises', -35, () => tone(0, 1050, 14, 1)],
        lower: ['Card put back down', -36, () => tone(0, 520, 20, 1)],
        lift: ['Card picked up', -35, () => { tone(0, 1050, 12, 0.8); tone(22, 2300, 9, 1); }],
        over: ['Held over a target', -38, () => tone(0, 2300, 9, 1)],
        back: ['Card goes back', -36, () => { tone(0, 1050, 12, 0.8); tone(24, 520, 18, 1); }],
        undo: ['Undo', -34, () => { tone(0, 1250, 14, 0.8); tone(30, 880, 20, 1); }],
        // a coin into a slot
        coin1: ['Coin in the slot', -32, () => { clink(0, 0.9); hiss(14, 2600, 7500, 34, 0.22, 0.5); clunk(66, 0.8, 330); }],
        coin2: ['Down the chute', -32, () => { clink(0, 0.9); hiss(12, 2600, 7500, 30, 0.2, 0.5); rattle(74, 0.7); rattle(124, 0.55); rattle(158, 0.45); rattle(182, 0.35); clunk(226, 0.9, 300); }],
        coin3: ['Heavy token', -31, () => { clink(0, 0.9, 0.52, 13); hiss(12, 1500, 4600, 44, 0.24, 0.5); clunk(78, 1.1, 210); clink(84, 0.2, 0.52, 9); }],
        coin4: ['Coin and a pip', -32, () => { clink(0, 0.8); hiss(12, 2600, 7500, 30, 0.2, 0.5); clunk(62, 0.7, 330); tone(126, 1050, 18, 0.55); }],
        coin5: ['Digital coin', -33, () => { tone(0, 5200, 9, 0.8, 3300); tone(30, 4200, 9, 0.7, 900); tone(56, 3100, 9, 0.6, 700); tone(92, 440, 30, 0.9); }],
        coin6: ['Slot reels stopping', -31, () => { for (let i = 0; i < 9; i++) hiss(i * 17, 1500, 5200, 4, 0.34); for (const [t, f] of [[160, 380], [232, 340], [312, 280]]) { hiss(t, 1300, 4600, 4, 0.7); clunk(t + 2, 0.8, f); } }],
        // a disc player finding its track
        disc1: ['Track found', -32, () => { motor(0, 640, 1180, 46, 0.4); hiss(70, 1500, 5200, 4, 1); tone(72, 1050, 16, 0.55); }],
        disc2: ['Two quick seeks', -32, () => { motor(0, 900, 760, 24, 0.4); motor(46, 760, 1240, 32, 0.4); tone(100, 4200, 9, 1, 700); }],
        disc3: ['Disc spins up', -32, () => { motor(0, 90, 390, 230, 0.32); hiss(0, 1200, 3200, 240, 0.3, 0.85, 2400, 7600); hiss(246, 900, 3600, 6, 0.9); }],
        disc4: ['Track skips', -33, () => { for (let i = 0; i < 5; i++) tone(i * 15, 1500 + 420 * ((i * 3) % 5), 9, 0.7); tone(94, 1050, 18, 1); }],
        disc5: ['Tray slides shut', -31, () => { motor(0, 210, 260, 120, 0.3); hiss(0, 700, 2600, 125, 0.22, 0.4); clunk(128, 1, 240); hiss(150, 1600, 5200, 4, 0.6); }],
        disc6: ['Disc changer', -31, () => { for (let i = 0; i < 4; i++) hiss(i * 24, 1100, 4200, 5, 0.6); motor(100, 330, 540, 60, 0.3); clunk(172, 0.9, 290); tone(210, 2300, 9, 0.4); }],
        // a disc booting (the owner: "a startup sequence of like whenever like a computer program", "Disc booting sound"): in, up to speed, read, ready
        boot1: ['Quick boot', -31, () => { clunk(0, 0.9, 260); spin(40, 330, 0.24); seek(400, 3, 34, 0.42); tone(540, 1050, 20, 0.7); }],
        boot2: ['Tray, spin, read', -31, () => { motor(0, 200, 250, 170, 0.26); clunk(176, 1, 240); spin(230, 420, 0.22); seek(690, 2, 38, 0.42); seek(820, 4, 30, 0.42, 230); tone(1010, 880, 20, 0.6); tone(1050, 1250, 22, 0.7); }],
        boot3: ['Old floppy', -31, () => { clunk(0, 1, 300); hiss(20, 1500, 5000, 4, 0.7); seek(90, 9, 27, 0.4, 150); seek(400, 2, 62, 0.5, 118); seek(580, 5, 27, 0.4, 170); tone(780, 1050, 34, 0.6); }],
        boot4: ['Game disc', -31, () => { spin(0, 620, 0.2, 60, 520); seek(300, 1, 40, 0.4, 260); seek(470, 1, 40, 0.4, 230); motor(660, 700, 1240, 44, 0.34); motor(730, 1240, 860, 34, 0.34); motor(800, 860, 1500, 52, 0.34); hiss(900, 1500, 5200, 4, 0.8); tone(904, 520, 60, 0.6); tone(904, 1050, 44, 0.35); }],
        boot5: ['Reading data', -32, () => { clunk(0, 0.7, 280); spin(30, 260, 0.2, 90, 360); for (let i = 0, t = 310; i < 16; i++) { hiss(t, 1600, 5600, 4, 0.5 + 0.2 * rnd()); if (i % 5 === 3) seek(t + 8, 1, 30, 0.3, 240); t += 24 + 16 * Math.abs(rnd()); } tone(880, 2300, 9, 0.6); tone(914, 1050, 20, 0.8); }],
        boot6: ['The whole thing', -31, () => { hiss(0, 900, 3000, 5, 0.8); motor(30, 200, 250, 190, 0.24); clunk(226, 1, 240); spin(290, 640, 0.2, 60, 480); seek(640, 2, 40, 0.38, 240); motor(900, 640, 1180, 46, 0.32); motor(980, 1180, 800, 34, 0.32); seek(1060, 6, 28, 0.36, 210); hiss(1262, 1500, 5200, 4, 0.8); tone(1266, 880, 20, 0.6); tone(1306, 1250, 26, 0.75); }],
    };
    const loud = b => { const w = Math.round(sr * 0.05); let m = 0; for (let i = 0; i < b.length; i += w >> 3) { let e = 0; for (let j = i; j < Math.min(b.length, i + w); j++) e += b[j] * b[j]; m = Math.max(m, Math.sqrt(e / w)); } return m; };
    function make(id, rate) { sr = rate || 44100; seed = 91; for (const c of id) seed = seed * 31 % 99991 + c.charCodeAt(0); B = new Float32Array(Math.round(sr * 1.8)); S[id][2](); let p = 0, last = 0; for (const v of B) p = Math.max(p, Math.abs(v)); const k = Math.min(Math.pow(10, S[id][1] / 20) / loud(B), (S[id][3] || 0.16) / p); for (let i = 0; i < B.length; i++) { B[i] *= k; if (Math.abs(B[i]) > 0.0004) last = i; } return B.slice(0, last + 64); }
    // more(id, [name, dB, played, peak]): another board's sound on the same parts (hits.js)
    const more = (id, d) => { S[id] = d; };
    return { make, more, parts: { tone, hiss, clink, clunk, rattle, motor, seek, spin, rnd, at, add, rate: () => sr }, get ids() { return Object.keys(S); }, name: id => S[id][0], loud: b => loud(b) };
})();
if (typeof module !== 'undefined') { module.exports = SOUNDSET; if (require.main === module) for (const id of SOUNDSET.ids) { const b = SOUNDSET.make(id, 44100); let p = 0; for (const v of b) { if (!(Math.abs(v) >= 0)) throw Error('bad ' + id); p = Math.max(p, Math.abs(v)); } console.log(id.padEnd(7), SOUNDSET.name(id).padEnd(20), Math.round(b.length / 44.1) + ' ms', 'peak ' + p.toFixed(2), (20 * Math.log10(SOUNDSET.loud(b))).toFixed(0) + ' dB'); } }
