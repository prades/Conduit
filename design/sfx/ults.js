// ROUND 7, ULTIMATES (the owner, 2026-12-28: "Do the sounds for Ultimates next"): six for the moment a follower has the energy for its Ultimate, twelve for the Ultimate itself, yours or the enemy's.
// Measured in the game (nine Ultimates cast): its first blow lands on the very frame its turn begins for most forms, and the turn lasts at least 1.5 s. So each of the twelve strikes first and then has a
// tail; its damage type's own sound (hits.js) plays with it. On set.js's and hits.js's parts, after both on the page. The loudest of the set, about -24 dB: the first track's tune comes in over the same moment.
// `node design/sfx/ults.js` measures them. In the game: nothing yet.
const ULTSET = (() => {
    const K = typeof SOUNDSET !== 'undefined' ? SOUNDSET : require('./set.js'); if (typeof HITSET === 'undefined') require('./hits.js');
    const { tone, hiss, clink, clunk, rattle, motor, seek, spin, rnd, thud, snap, grit } = K.parts;
    const slam = (t, a) => { a *= 0.5; thud(t, 360, 88, 170, a); clunk(t + 1, a * 0.9, 300); snap(t, a, 6400); hiss(t, 260, 1500, 120, a * 0.8, 0.05, 180, 600); };   // the blow every one of the twelve opens with
    const S = {
        ready1: ['Reels line up', -31, () => { clunk(0, 0.7, 340); clunk(78, 0.8, 340); clunk(156, 1.1, 300); clink(158, 0.35, 0.7, 12); }],
        ready2: ['Latch opens', -32, () => { rattle(0, 0.7, 0.7); hiss(10, 1400, 5200, 60, 0.2, 0.8); clunk(72, 1.1, 260); }],
        ready3: ['Fully charged', -32, () => { motor(0, 170, 760, 170, 0.36); hiss(176, 1800, 6000, 4, 0.8); tone(178, 1250, 26, 0.7); }],
        ready4: ['Disc locks in', -32, () => { motor(0, 420, 1180, 80, 0.36); clunk(92, 1, 300); tone(128, 1700, 14, 0.5); }],
        ready5: ['Heavy switch', -31, () => { hiss(0, 1500, 5200, 4, 0.5); clunk(34, 1.2, 230); motor(50, 116, 122, 150, 0.3); }],
        ready6: ['Three pips', -33, () => { for (const t of [0, 74, 148]) tone(t, 1250, 20, 1); }],
        ult1: ['Jackpot', -24, () => { slam(0, 1.2); for (let i = 0, t = 170; i < 17; i++) { rattle(t, 1.7 * (1 - i / 30), 0.6 + 0.35 * Math.abs(rnd())); if (i % 2) clunk(t + 4, 0.6 * (1 - i / 28), 380); t += 34 + i * 3.4 + 16 * Math.abs(rnd()); } }],
        ult2: ['Main breaker', -24, () => { slam(0, 1.2); clunk(62, 1, 240); motor(80, 58, 236, 560, 0.42); hiss(80, 500, 1600, 570, 0.3, 0.92, 1800, 6400); clunk(652, 1.1, 260); snap(652, 0.5); }],
        ult3: ['Disc overdrive', -24, () => { slam(0, 1.2); spin(70, 560, 0.42, 90, 980); snap(640, 0.7); motor(646, 980, 120, 420, 0.32); clunk(1070, 0.7, 240); }],
        ult4: ['Every cabinet wakes', -24, () => { slam(0, 1.2); for (let i = 0; i < 12; i++) seek(130 + i * 54, 1, 44, 0.6, 130 + i * 24); clunk(796, 0.9, 300); tone(850, 1050, 22, 0.55); tone(890, 1050, 22, 0.55); }],
        ult5: ['Vault door', -24, () => { slam(0, 1.25); for (let i = 0; i < 7; i++) { rattle(190 + i * 62, 0.75, 0.55); clunk(192 + i * 62, 0.35, 420); } thud(680, 260, 84, 150, 0.8); clunk(681, 0.9, 210); hiss(690, 700, 3200, 260, 0.2, 0.1, 400, 1400); }],
        ult6: ['Grid overload', -24, () => { slam(0, 1.15); for (let i = 0, t = 60; i < 20; i++) { motor(t, 118, 118, 9 + 8 * Math.abs(rnd()), 1.1 * (1 - i / 28)); t += 24 + 34 * Math.abs(rnd()); } grit(50, 26, 760, 0.6, 2600, 9500); clunk(900, 0.6, 230); }],
        ult7: ['Two slams', -24, () => { slam(0, 0.9); motor(120, 210, 640, 200, 0.26); slam(330, 1.3); hiss(340, 240, 1300, 520, 0.6, 0.04, 160, 420); }],
        ult8: ['Launch', -24, () => { slam(0, 1.1); hiss(10, 360, 5200, 900, 0.95, 0.1, 160, 900); motor(10, 84, 62, 820, 0.26); }],
        ult9: ['Coins pour in', -24, () => { slam(0, 1.15); for (let i = 0, t = 170; i < 10; i++) { clink(t, 0.6, 0.62 + 0.04 * (i % 3), 10); clunk(t + 34, 1, 340 - i * 9); t += Math.max(52, 118 - i * 9); } clunk(1040, 1.2, 230); snap(1040, 0.5); }],
        ult10: ['Fast forward', -24, () => { slam(0, 1.15); for (let i = 0; i < 9; i++) motor(90 + i * 66, 420 + i * 95, 620 + i * 110, 58, 0.36); hiss(90, 1200, 4200, 600, 0.22, 0.9, 2600, 8200); clunk(696, 1.1, 280); snap(696, 0.6); }],
        ult11: ['Robot arm', -24, () => { slam(0, 1.2); motor(110, 150, 420, 210, 0.36); rattle(326, 0.6, 0.6); motor(360, 420, 230, 150, 0.36); clunk(520, 1.1, 260); motor(570, 230, 90, 240, 0.34); clunk(816, 0.9, 200); }],
        ult12: ['Building shakes', -24, () => { slam(0, 1.25); for (let i = 0, t = 130; i < 8; i++) { thud(t, 280 - i * 8, 92, 96, 0.8 * (1 - i / 10)); hiss(t, 240, 1200, 80, 0.75 * (1 - i / 10), 0.08); rattle(t + 22, 0.5 * (1 - i / 9), 0.55); t += 96 + 5 * i; } }],
    };
    for (const id in S) K.more(id, S[id].concat(0.42)); return { ids: Object.keys(S) };
})();
if (typeof module !== 'undefined') { const K = require('./set.js'); module.exports = ULTSET; if (require.main === module) for (const id of ULTSET.ids) { const b = K.make(id, 44100); let p = 0, e = 0, lo = 0, y = 0, tail = 0; b.forEach((v, i) => { if (!(Math.abs(v) >= 0)) throw Error('bad ' + id); p = Math.max(p, Math.abs(v)); y += (v - y) * 0.033; e += v * v; lo += y * y; }); const w = 2205; for (let i = 8820; i + w < b.length; i += w) { let q = 0; for (let j = i; j < i + w; j++) q += b[j] * b[j]; tail = Math.max(tail, Math.sqrt(q / w)); } console.log(id.padEnd(7), K.name(id).padEnd(20), (Math.round(b.length / 44.1) + ' ms').padStart(7), 'peak ' + p.toFixed(2), (20 * Math.log10(K.loud(b))).toFixed(0) + ' dB', 'tail ' + (tail ? (20 * Math.log10(tail)).toFixed(0) : '-'), 'under 230 Hz ' + Math.round(100 * lo / e) + '%'); } }
