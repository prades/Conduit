// ROUND 4 (the owner, 2026-12-28, of round 3, sounds.js's CONSOLE, TELEMETRY and HOLO: "Damn, no, not it either. Let's tone it back a little bit."): no sets, no themes: twenty plain little sounds to pick one from by its number, and the whole set grows from the one picked.
// Each has two forms from the same stuff: tap (a button) and card (a card put on an attack). Quiet, one event, under a tenth of a second or so, nothing ringing. All made by this code.
// TWENTY.make(i, 'tap' | 'card', sampleRate) -> Float32Array (mono). Read by twenty.html; `node design/sfx/twenty.js` measures them. In the game: nothing yet.
const TWENTY = (() => {
    const TAU = Math.PI * 2; let sr, B, seed;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    const hump = x => 0.5 - 0.5 * Math.cos(TAU * x);                                   // in and out, evenly: a tone that never rings
    // tone: a smooth pulse of a pitch, f to f1; also: [ratio, loudness] of others with it
    const tone = (t, f, ms, a, f1, also) => { const n = Math.round(ms * sr / 1000), o = Math.round(t * sr / 1000), all = [[1, 1]].concat(also || []); let p = 0; for (let i = 0; i < n; i++) { p += f * Math.pow((f1 || f) / f, i / n) / sr; let v = 0; for (const [r, g] of all) v += g * Math.sin(TAU * p * r); B[o + i] += v * a * hump(i / n); } };
    // hiss: noise between two edges (Hz), its top at `at` of its length
    const hiss = (t, lo, hi, ms, a, at, lo1, hi1, hold) => { const n = Math.round(ms * sr / 1000), o = Math.round(t * sr / 1000), k = at === undefined ? 0.15 : at; let x = 0, y = 0, z = 0, h = 0, w = 0; for (let i = 0; i < n; i++) { const u = i / n; if (hold) { if (--w <= 0) { h = rnd(); w = Math.round(sr / hold); } } else h = rnd(); const l = lo * Math.pow((lo1 || lo) / lo, u), g = hi * Math.pow((hi1 || hi) / hi, u), kh = 1 - Math.exp(-TAU * g / sr), kl = 1 - Math.exp(-TAU * l / sr); x += (h - x) * kh; y += (x - y) * kh; z += (y - z) * kl; const e = u < k ? Math.sin(u / k * Math.PI / 2) : Math.pow(Math.cos((u - k) / (1 - k) * Math.PI / 2), 2); B[o + i] += (y - z) * a * e; } };
    const LIST = [
        ['Clicks', 'Soft click', () => hiss(0, 700, 2600, 7, 1), () => { hiss(0, 700, 2600, 8, 0.7); hiss(32, 350, 1700, 13, 1.1); }],
        ['Clicks', 'Deeper click', () => hiss(0, 280, 1100, 11, 1), () => { hiss(0, 280, 1100, 12, 1); hiss(28, 160, 700, 22, 1.3); }],
        ['Clicks', 'Bright click', () => hiss(0, 2600, 7500, 4, 1), () => { hiss(0, 2600, 7500, 4, 0.7); hiss(26, 1500, 5200, 8, 1.1); }],
        ['Clicks', 'Mouse click', () => { hiss(0, 1100, 4200, 4, 1); hiss(42, 1500, 5200, 3, 0.5); }, () => { hiss(0, 800, 3600, 6, 1); hiss(52, 1300, 5000, 4, 0.6); }],
        ['Clicks', 'Keyboard key', () => { hiss(0, 1700, 4600, 3, 0.6); hiss(4, 240, 1300, 16, 1); }, () => { hiss(0, 1700, 4600, 3, 0.6); hiss(4, 170, 900, 28, 1.2); }],
        ['Tones', 'Low pip', () => tone(0, 520, 20, 1), () => tone(0, 440, 38, 1)],
        ['Tones', 'Middle pip', () => tone(0, 1050, 14, 1), () => tone(0, 880, 30, 1)],
        ['Tones', 'High pip', () => tone(0, 2300, 9, 1), () => { tone(0, 2300, 9, 0.7); tone(26, 1950, 16, 1); }],
        ['Tones', 'Pip with breath', () => { tone(0, 900, 16, 0.6); hiss(0, 1500, 5200, 16, 0.6, 0.4); }, () => { tone(0, 760, 34, 0.6); hiss(0, 1100, 4600, 42, 0.6, 0.35); }],
        ['Tones', 'Two pips', () => { tone(0, 1150, 10, 0.7); tone(24, 1150, 10, 1); }, () => { tone(0, 940, 16, 0.7); tone(36, 1250, 22, 1); }],
        ['Quick slides', 'Down tick', () => tone(0, 4200, 9, 1, 700), () => tone(0, 3600, 22, 1, 340)],
        ['Quick slides', 'Up tick', () => tone(0, 900, 11, 1, 3200), () => tone(0, 520, 30, 1, 2100)],
        ['Quick slides', 'Droplet', () => tone(0, 480, 24, 1, 1250), () => tone(0, 330, 44, 1, 980)],
        ['Air and paper', 'Puff of air', () => hiss(0, 900, 3600, 34, 1, 0.45), () => hiss(0, 600, 3000, 76, 1, 0.4)],
        ['Air and paper', 'Swish', () => hiss(0, 1600, 3600, 38, 1, 0.6, 3000, 8500), () => hiss(0, 900, 2600, 84, 1, 0.6, 2600, 8000)],
        ['Air and paper', 'Card on a table', () => { hiss(0, 1900, 6500, 10, 0.4, 0.8); hiss(11, 450, 2600, 8, 1); }, () => { hiss(0, 1700, 6500, 42, 0.35, 0.75); hiss(42, 300, 2000, 15, 1.2); }],
        ['Heavier', 'Muted thump', () => { tone(0, 230, 24, 1, 150, [[2, 0.35]]); hiss(0, 700, 2200, 4, 0.35); }, () => { tone(0, 210, 48, 1, 110, [[2, 0.4], [3, 0.15]]); hiss(0, 700, 2200, 5, 0.35); }],
        ['Heavier', 'Latch', () => { hiss(0, 900, 3000, 4, 0.6); hiss(17, 380, 1900, 9, 1); }, () => { hiss(0, 900, 3000, 5, 0.6); hiss(24, 900, 3000, 5, 0.5); hiss(56, 220, 1300, 20, 1.3); }],
        ['Electronic', 'Fleck of static', () => hiss(0, 900, 9000, 9, 1, 0.1, 0, 0, 7000), () => { hiss(0, 900, 9000, 11, 0.7, 0.1, 0, 0, 7000); hiss(30, 500, 6000, 24, 1, 0.1, 0, 0, 4200); }],
        ['Electronic', 'Soft hum', () => tone(0, 165, 46, 1, 0, [[2, 0.7], [3, 0.4], [5, 0.2]]), () => tone(0, 124, 120, 1, 165, [[2, 0.7], [3, 0.45], [5, 0.25]])],
    ];
    const loud = (b) => { const w = Math.round(sr * 0.05); let m = 0; for (let i = 0; i < b.length; i += Math.round(w / 8)) { let e = 0; for (let j = i; j < Math.min(b.length, i + w); j++) e += b[j] * b[j]; m = Math.max(m, Math.sqrt(e / w)); } return m; };
    function make(i, form, rate) { sr = rate || 44100; seed = 91 + i * 977; B = new Float32Array(Math.round(sr * 0.2)); const [g, , tap, card] = LIST[i]; (form === 'card' ? card : tap)(); let p = 0; for (const v of B) p = Math.max(p, Math.abs(v)); const lo = g === 'Heavier' || i === 19 || i === 5 ? 1.5 : 1, k = Math.min((form === 'card' ? 0.022 : 0.015) * lo / loud(B), (form === 'card' ? 0.17 : 0.13) / p); for (let j = 0; j < B.length; j++) B[j] *= k; return B; }
    return { make, list: LIST.map(l => [l[0], l[1]]), loud: b => loud(b) };
})();
if (typeof module !== 'undefined') { module.exports = TWENTY; if (require.main === module) TWENTY.list.forEach(([g, n], i) => console.log(String(i + 1).padStart(2), n.padEnd(17), ['tap', 'card'].map(f => { const b = TWENTY.make(i, f, 44100); let p = 0, last = 0; b.forEach((v, j) => { if (!(Math.abs(v) >= 0)) throw Error('bad ' + n); p = Math.max(p, Math.abs(v)); if (Math.abs(v) > 0.002) last = j; }); return f + ' ' + Math.round(last / 44.1) + ' ms, peak ' + p.toFixed(2) + ', ' + (20 * Math.log10(TWENTY.loud(b))).toFixed(0) + ' dB'; }).join('   '))); }
