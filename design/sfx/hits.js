// ROUND 6, ATTACKS LANDING (the owner, 2026-12-28: "Do the sounds for attacks landing next"): twenty-four to pick from, three for each of the game's six damage types, for a blocked attack and for a
// creature knocked out. On set.js's own parts (after it on the page), so they are of a family with the coin, the disc and the boot: small machines, no chimes, no tunes, nothing left ringing.
// Louder than the menus (about -28 to -25 dB in the loudest 50 ms): they are heard over the battle track, and still under it. `node design/sfx/hits.js` measures them. In the game: nothing yet.
const HITSET = (() => {
    const K = typeof SOUNDSET !== 'undefined' ? SOUNDSET : require('./set.js'), { tone, hiss, clink, clunk, rattle, motor, seek, spin, rnd, at, add } = K.parts, TAU = Math.PI * 2;
    // thud: a weight landing: a pitch that drops at once, f to f1, no ring. snap: a hard edge, all of it in a few ms. grit: n grains of broken noise, spread over ms, thinning out
    const thud = (t, f, f1, ms, a) => { const n = at(ms), o = at(t), e = at(1.5); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (f1 + (f - f1) * Math.pow(1 - u, 5)) / K.parts.rate(); const s = Math.sin(TAU * p); add(o + i, (s + 0.25 * s * s * s) * a * Math.min(1, i / e) * (1 - u) * (1 - u)); } };
    const snap = (t, a, hi) => { hiss(t, 1800, hi || 8200, 6, a, 0.08); hiss(t + 2, 700, 3200, 14, a * 0.6, 0.06); };
    const grit = (t, n, ms, a, lo, hi) => { for (let i = 0; i < n; i++) { const u = (i + 0.4 * Math.abs(rnd())) / n; hiss(t + ms * u * u, lo || 700, hi || 4200, 5 + 5 * Math.abs(rnd()), a * (1 - 0.7 * u), 0.1); } };
    Object.assign(K.parts, { thud, snap, grit });   // (for ults.js)
    const P = 0.32, S = {
        slash1: ['Paper cutter', -28, () => { hiss(0, 2200, 6000, 46, 0.7, 0.7, 4200, 11000); snap(44, 1); clunk(50, 0.5, 420); }],
        slash2: ['Two quick cuts', -28, () => { hiss(0, 2600, 6400, 30, 0.7, 0.75, 4600, 11500); snap(28, 0.8); hiss(66, 4400, 11000, 30, 0.8, 0.3, 2000, 5600); snap(92, 0.9, 6400); thud(92, 260, 120, 46, 0.5); }],
        slash3: ['Laser cut', -28, () => { tone(0, 5200, 34, 0.4, 1300); hiss(4, 5200, 12000, 52, 0.8, 0.25, 1600, 5200); thud(30, 240, 110, 54, 0.8); }],
        pierce1: ['Staple gun', -28, () => { hiss(0, 1500, 5200, 4, 0.5); snap(20, 1.2); clunk(23, 1, 380); }],
        pierce2: ['Needle drop', -29, () => { tone(0, 5200, 9, 0.7, 2600); snap(14, 0.9, 10500); tone(16, 1700, 20, 0.6, 420); thud(18, 210, 105, 44, 0.7); }],
        pierce3: ['Rivet', -28, () => { hiss(0, 1000, 4200, 22, 0.4, 0.8); thud(22, 420, 130, 40, 1); clink(22, 0.35, 0.62, 9); snap(22, 0.6); }],
        shot1: ['Pinball bumper', -28, () => { snap(0, 0.9); thud(1, 520, 150, 48, 1); tone(4, 880, 26, 0.35, 700); }],
        shot2: ['Pop', -28, () => { tone(0, 1500, 26, 1, 260); hiss(6, 900, 4600, 20, 0.6, 0.1); thud(8, 240, 95, 52, 0.7); }],
        shot3: ['Ball in the pocket', -28, () => { snap(0, 0.7, 5600); thud(0, 330, 130, 44, 1); rattle(74, 0.6, 0.7); rattle(108, 0.4, 0.7); rattle(131, 0.25, 0.7); }],
        crush1: ['Stamping press', -26, () => { hiss(0, 700, 2600, 30, 0.25, 0.9); thud(30, 340, 105, 96, 1); clunk(31, 1, 300); snap(30, 1, 4600); hiss(84, 1400, 5600, 60, 0.13, 0.15, 900, 3600); }],
        crush2: ['Bumped machine', -26, () => { thud(0, 300, 110, 84, 1); hiss(0, 260, 1300, 46, 0.9, 0.06); snap(0, 0.6, 3600); rattle(48, 0.6, 0.6); rattle(78, 0.45, 0.8); rattle(100, 0.3, 0.7); }],
        crush3: ['Crunch', -26, () => { thud(0, 320, 115, 76, 0.9); snap(0, 0.9, 5200); grit(10, 10, 130, 1.3, 500, 3400); }],
        quake1: ['Floor drops', -26, () => { thud(0, 270, 84, 170, 1); hiss(0, 240, 1100, 260, 1.1, 0.08, 160, 420); snap(0, 0.6, 2600); }],
        quake2: ['Rolling thunder', -26, () => { for (const [t, a] of [[0, 1.2], [92, 0.95], [168, 0.7], [232, 0.45], [286, 0.28]]) { thud(t, 280, 100, 84, a * 0.8); hiss(t, 260, 1200, 64, a, 0.08); } }],
        quake3: ['Cabinet shakes', -26, () => { thud(0, 280, 95, 110, 0.9); hiss(0, 260, 1200, 60, 0.7, 0.08); motor(20, 96, 72, 230, 0.4); for (let i = 0; i < 8; i++) rattle(26 + i * 27, 0.7 * (1 - i / 9), 0.55); }],
        elem1: ['Charge and snap', -28, () => { motor(0, 210, 1500, 62, 0.42); snap(62, 1.1); thud(63, 420, 120, 60, 0.8); }],
        elem2: ['Short circuit', -28, () => { snap(0, 0.9, 10500); thud(0, 330, 120, 52, 0.7); for (const t of [14, 31, 40, 63, 88, 97, 128]) motor(t, 118, 118, 8, 0.75); grit(10, 9, 140, 0.45, 3000, 10500); }],
        elem3: ['Power surge', -27, () => { motor(0, 90, 620, 90, 0.4); hiss(0, 500, 1500, 96, 0.5, 0.95, 2600, 9500); thud(94, 300, 80, 90, 1); hiss(96, 2600, 9500, 70, 0.4, 0.05, 700, 2400); }],
        block1: ['Dull clack', -28, () => { clunk(0, 1.2, 520); clunk(26, 0.5, 430); }],
        block2: ['Shutter drops', -28, () => { hiss(0, 1100, 4200, 26, 0.4, 0.8); clunk(26, 1.3, 330); rattle(56, 0.45, 0.8); }],
        block3: ['Coin bounces off', -28, () => { clunk(0, 0.9, 460); clink(1, 0.55, 0.7, 15); clink(78, 0.25, 0.75, 10); clink(124, 0.12, 0.78, 8); }],
        ko1: ['Power down', -27, () => { snap(0, 0.6, 5200); motor(6, 620, 58, 400, 0.4); clunk(410, 1, 220); }],
        ko2: ['Disc stops', -27, () => { hiss(0, 2200, 7200, 380, 0.42, 0.03, 700, 1800); motor(0, 420, 64, 380, 0.3); seek(384, 2, 44, 0.45, 130); clunk(486, 1, 210); }],
        ko3: ['Eject', -27, () => { clunk(0, 1.1, 280); motor(44, 250, 195, 190, 0.32); clunk(240, 0.9, 210); tone(300, 780, 22, 0.5); tone(344, 440, 34, 0.7); }],
    };
    for (const id in S) K.more(id, S[id].concat(P));
    return { ids: Object.keys(S) };
})();
if (typeof module !== 'undefined') { const K = require('./set.js'); module.exports = HITSET; if (require.main === module) for (const id of HITSET.ids) { const b = K.make(id, 44100); let p = 0, e = 0, lo = 0, y = 0; for (const v of b) { if (!(Math.abs(v) >= 0)) throw Error('bad ' + id); p = Math.max(p, Math.abs(v)); y += (v - y) * 0.033; e += v * v; lo += y * y; } console.log(id.padEnd(8), K.name(id).padEnd(20), (Math.round(b.length / 44.1) + ' ms').padStart(7), 'peak ' + p.toFixed(2), (20 * Math.log10(K.loud(b))).toFixed(0) + ' dB', 'under 230 Hz ' + Math.round(100 * lo / e) + '%'); } }
