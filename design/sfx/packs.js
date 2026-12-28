// ROUND 8, OPENING A PACK (the owner, 2026-12-28: "Do the sounds for opening packs next"): six for the foil tearing, six for a card turned over, six for the last card when it is PRECISION or better (every
// pack holds one). Fitted to js/packopen.js: a tear by a tap is about 0.3 s; a card's face is up 0.17 s into its turn; the last card's turn is slower and its light bursts 0.3 s in, so each of the last six
// builds for 0.3 s and lands there. The flips are the quietest: three or four a pack, twenty-four a box. On set.js's and hits.js's parts, after both on the page.
// `node design/sfx/packs.js` measures them. In the game (js/sfx.js): 2, 7, 18 (the owner, 2026-12-28: "2 7 18").
const PACKSET = (() => {
    const K = typeof SOUNDSET !== 'undefined' ? SOUNDSET : require('./set.js'); if (typeof HITSET === 'undefined') require('./hits.js');
    const { tone, hiss, clink, clunk, rattle, motor, seek, spin, rnd, thud, snap, grit } = K.parts, R = () => Math.abs(rnd()), L = 300;
    const S = {
        tear1: ['Foil rip', -31, () => { for (let i = 0, t = 0; t < 290; i++) { hiss(t, 1500 + 6 * t, 6200 + 9 * t, 9 + 9 * R(), 0.5 + 0.5 * R(), 0.15); t += 7 + 8 * R(); } hiss(292, 1200, 7800, 60, 0.7, 0.05, 2600, 9000); }],
        tear2: ['Crinkle and pull', -32, () => { for (let i = 0; i < 7; i++) snap(i * 21 + 14 * R(), 0.35 + 0.4 * R(), 7600); hiss(150, 900, 5200, 180, 0.7, 0.75, 2200, 9500); snap(334, 1, 8200); }],
        tear3: ['Zipper', -33, () => { for (let i = 0, t = 0; t < 300; i++) { hiss(t, 1900 + 5 * t, 6800, 4, 0.9, 0.1); tone(t, 900 + 2.6 * t, 7, 0.4); t += Math.max(7, 19 - i * 0.55); } clunk(306, 0.7, 420); }],
        tear4: ['Seal pops', -32, () => { hiss(0, 2200, 7600, 210, 0.35, 0.9, 3200, 9800); thud(214, 420, 150, 46, 0.9); snap(214, 0.9, 7000); hiss(222, 700, 4200, 150, 0.4, 0.05, 300, 1500); }],
        tear5: ['Perforated edge', -33, () => { for (let i = 0; i < 15; i++) { hiss(i * 19.5, 1300, 5600, 5, 0.7 + 0.3 * R(), 0.1); tone(i * 19.5, 640 + i * 12, 6, 0.35); } snap(300, 1.1, 7600); }],
        tear6: ['Disc case cracks open', -32, () => { rattle(0, 0.7, 0.8); motor(16, 150, 210, 190, 0.2); hiss(40, 1100, 4200, 190, 0.22, 0.8); clunk(222, 1.1, 330); clunk(278, 0.6, 250); }],
        flip1: ['Card snap', -35, () => { hiss(0, 700, 3600, 120, 0.3, 0.8, 1300, 6400); snap(150, 1, 6200); }],
        flip2: ['Flap board', -36, () => { for (const [t, a] of [[0, 0.5], [46, 0.6], [92, 0.75], [142, 1.1]]) { clunk(t, a, 520); hiss(t, 1500, 5200, 4, a * 0.6); } }],
        flip3: ['One reel stops', -35, () => { for (let i = 0; i < 6; i++) rattle(i * 21, 0.4, 0.7); clunk(148, 1.1, 320); }],
        flip4: ['Down tick, late pip', -36, () => { tone(0, 4200, 9, 0.7, 700); tone(148, 1250, 18, 1); }],
        flip5: ['Disc drops in', -35, () => { motor(0, 260, 520, 100, 0.2); clunk(138, 0.7, 380); clunk(168, 1, 270); }],
        flip6: ['Relay', -35, () => { hiss(0, 2000, 6800, 4, 0.7); clunk(150, 1, 460); tone(152, 180, 40, 0.5, 120); }],
        rare1: ['Reels line up, coins drop', -28, () => { for (let i = 0; i < 9; i++) rattle(i * 25, 0.35, 0.7); clunk(100, 0.9, 340); clunk(200, 1, 340); clunk(L, 1.5, 260); snap(L, 0.8, 6400); for (let i = 0, t = L + 95; i < 7; i++) { clink(t, 0.5, 0.64 + 0.05 * (i % 3), 9); clunk(t + 20, 0.55, 370); t += 62 + 26 * R(); } }],
        rare2: ['Charge and burst', -28, () => { motor(0, 150, 940, L - 8, 0.34); hiss(0, 700, 2600, L - 8, 0.25, 0.95, 2200, 8600); thud(L, 330, 96, 150, 1); snap(L, 1, 7600); hiss(L + 4, 1200, 7000, 420, 0.45, 0.04, 400, 1600); }],
        rare3: ['Disc boots up', -28, () => { spin(0, L - 10, 0.36, 90, 560); clunk(L, 1.4, 300); snap(L, 0.6); seek(L + 70, 4, 48, 0.55, 200); tone(L + 300, 1050, 24, 0.55); tone(L + 352, 1400, 30, 0.6); }],
        rare4: ['Vault unlocks', -28, () => { for (let i = 0; i < 5; i++) { rattle(i * 54, 0.55, 0.55); clunk(i * 54 + 2, 0.35, 430); } thud(L, 300, 88, 150, 1.1); clunk(L, 1.1, 220); hiss(L + 26, 800, 3600, 420, 0.32, 0.12, 380, 1500); }],
        rare5: ['Floodlights on', -28, () => { hiss(0, 260, 900, L - 20, 0.3, 0.95, 500, 1800); for (const [t, a] of [[L, 1.4], [L + 130, 1], [L + 240, 0.7]]) { clunk(t, a, 240); snap(t, a * 0.55); motor(t + 8, 118, 118, 110, 0.2 * a); } }],
        rare6: ['Coin of its own', -28, () => { clink(0, 0.5, 0.6, 12); hiss(30, 1600, 5200, 230, 0.16, 0.7); for (let i = 0; i < 5; i++) rattle(70 + i * 44, 0.35, 0.6); clunk(L, 1.6, 240); clink(L + 2, 0.7, 0.5, 14); tone(L + 120, 1250, 20, 0.6); tone(L + 186, 1250, 20, 0.6); tone(L + 252, 1650, 26, 0.7); }],
    };
    for (const id in S) K.more(id, S[id].concat(/^rare/.test(id) ? 0.34 : 0.2)); return { ids: Object.keys(S) };
})();
if (typeof module !== 'undefined') { const K = require('./set.js'); module.exports = PACKSET; if (require.main === module) for (const id of PACKSET.ids) { const b = K.make(id, 44100), w = 1102; let p = 0, e = 0, lo = 0, y = 0, best = 0, at = 0; b.forEach((v, i) => { if (!(Math.abs(v) >= 0)) throw Error('bad ' + id); p = Math.max(p, Math.abs(v)); y += (v - y) * 0.033; e += v * v; lo += y * y; }); for (let i = 0; i + w < b.length; i += 220) { let q = 0; for (let j = i; j < i + w; j++) q += b[j] * b[j]; if (q > best) { best = q; at = i; } } console.log(id.padEnd(6), K.name(id).padEnd(26), (Math.round(b.length / 44.1) + ' ms').padStart(7), 'peak ' + p.toFixed(2), (20 * Math.log10(K.loud(b))).toFixed(0) + ' dB', 'loudest at ' + Math.round(at / 44.1) + ' ms', 'under 230 Hz ' + Math.round(100 * lo / e) + '%'); } }
