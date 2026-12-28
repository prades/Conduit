// THE MENU AND CARD SOUNDS, DRAFTS (the owner, 2026-12-28: "can you make some cool sound effects for the menu and selecting and modifying cards?"): every sound made by this code, no recordings.
// ROUND 3 (the owner, 2026-12-28, of round 2: "It doesn't sound digital, it sounds like marimbas"; then "Think sci-fi Star Wars", "look into their ui noises"). Round 1 (GLASS, MACHINE, TERMINAL) was "Too loud" and too chiptune, round 2 (CLEAN, DRY, DATA) fading taps of a pure note: both in this file's history. What they asked for stands: digital, crisp, subtle.
// Three styles, each the same twenty-one moments, original sounds in that spirit, none of the films' or games' own: CONSOLE (a battle station's panel: switches, flat tones cut dead), TELEMETRY (a ship's computer chattering), HOLO (a hologram's static and whine).
// SFX.make(style, moment, sampleRate) -> { L, R } (Float32Array). Nothing here is random from one run to the next.
// Read by design/sfx/soundboard.html (published for the owner as a private page with design/sfx/pics/ beside it) and design/sfx/check.js. In the game: nothing yet.
const SFX = (() => {
    const TAU = Math.PI * 2;
    let sr = 44100, L, R, seed = 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    const put = (i, v, pan) => { if (i < 0 || i >= L.length) return; L[i] += v * Math.cos((pan + 1) * Math.PI / 4) * 1.2; R[i] += v * Math.sin((pan + 1) * Math.PI / 4) * 1.2; };
    // noise through a sweeping filter
    const air = (t, f, f1, len, a, o = {}) => { const n0 = Math.round(t * sr), n = Math.round(len * sr), q = 1 / (o.q || 1.4), at = o.at || 0.3; let lo = 0, bd = 0; for (let i = 0; i < n; i++) { const x = i / n, fr = Math.min(sr * 0.22, f * Math.pow(f1 / f, x)), k = 2 * Math.sin(Math.PI * fr / sr); let v = 0; for (let j = 0; j < 2; j++) { const hi = rnd() - lo - q * bd; bd += k * hi; lo += k * bd; v = o.hp ? hi : bd; } const e = x < at ? Math.sin(x / at * Math.PI / 2) : Math.pow(1 - (x - at) / (1 - at), o.pw || 2); put(n0 + i, v * a * e, (o.pan || 0) + (o.pan1 === undefined ? 0 : (o.pan1 - (o.pan || 0)) * x)); } };
    // ROUND 3's pieces. Nothing rings: every tone is held flat and cut dead.
    // blip: two close tones (or one, bent by another) through a flat gate, from f to f1
    const blip = (t, f, len, a, o = {}) => { const n0 = Math.round(t * sr), n = Math.round(len * sr), e = Math.max(2, Math.round((o.edge || 0.0014) * sr)), f1 = o.f1 || f, two = o.two === undefined ? 1.047 : o.two; let p = 0, q = 0, m = 0; for (let i = 0; i < n; i++) { const fr = f * Math.pow(f1 / f, i / n); p += fr / sr; q += fr * two / sr; m += fr * (o.r || 0.37) / sr; let v = 0.6 * Math.sin(TAU * p + (o.k || 0) * Math.sin(TAU * m)) + 0.4 * Math.sin(TAU * q); if (o.ring) v *= Math.sin(TAU * o.ring * i / sr); if (o.flut) v *= 0.55 + 0.45 * (Math.sin(TAU * o.flut * i / sr) > 0 ? 1 : -1) * Math.min(1, 3 * Math.abs(Math.sin(TAU * o.flut * i / sr))); put(n0 + i, v * a * Math.min(1, i / e, (n - i) / e), (o.pan || 0) + ((o.pan1 === undefined ? (o.pan || 0) : o.pan1) - (o.pan || 0)) * i / n); } };
    // chatter: a computer thinking: the pitch jumps to a new place every step
    const chat = (t, n, st, lo, hi, a, o = {}) => { for (let i = 0; i < n; i++) { const x = (rnd() + 1) / 2, lean = o.up ? i / n : o.dn ? 1 - i / n : x, y = o.up || o.dn ? 0.55 * lean + 0.45 * x : x; blip(t + i * st, lo * Math.pow(hi / lo, y), st * (o.duty || 0.8), a * (o.fade ? 1 - 0.7 * i / n : 1), { edge: 0.0011, two: 1.03, k: 0.5, r: 1.37, pan: rnd() * 0.35 }); } };
    // relay: a real switch going over: two clacks of noise, no note
    const clack = (t, a, f, p) => { air(t, f || 1900, (f || 1900) * 0.7, 0.006, a, { at: 0.03, q: 2.2, pw: 2.5, pan: p || 0 }); air(t, 5200, 4200, 0.003, a * 0.5, { at: 0.05, hp: 1, pan: p || 0 }); };
    const relay = (t, a, gap) => { clack(t, a * 0.6, 2500, -0.1); clack(t + (gap || 0.018), a, 1500, 0.1); };
    // still: a breath of hologram static, fluttering
    const still = (t, len, a, f, f1, o = {}) => { const n0 = Math.round(t * sr), n = Math.round(len * sr), fl = o.flut || 62; let h = 0, w = 0, lo = 0, bd = 0; for (let i = 0; i < n; i++) { const x = i / n; if (--w <= 0) { h = rnd(); w = Math.round(sr / 11000); } const fr = f * Math.pow(f1 / f, x), k = 2 * Math.sin(Math.PI * Math.min(fr, sr * 0.2) / sr); const hi = h - lo - 0.8 * bd; bd += k * hi; lo += k * bd; const g = Math.min(1, x / 0.12, (1 - x) / 0.2) * (0.5 + 0.5 * Math.sin(TAU * fl * i / sr)); put(n0 + i, bd * a * g * 0.4, 0.3 * Math.sin(TAU * 3 * x)); } };
    // the panel's own little speaker, and the hard wall behind it
    const panel = (lo, hi, drive, slap) => { for (const b of [L, R]) { const kl = 1 - Math.exp(-TAU * lo / sr), kh = 1 - Math.exp(-TAU * hi / sr); let x = 0, y = 0, z = 0; for (let i = 0; i < b.length; i++) { const v = Math.tanh(b[i] * drive) / drive; x += (v - x) * kl; y += (v - x - y) * kh; z += (y - z) * kh; b[i] = z; } } const d1 = Math.round(0.019 * sr), d2 = Math.round(0.031 * sr); for (let i = L.length - 1; i >= 0; i--) { L[i] += slap * (i >= d1 ? R[i - d1] : 0) + slap * 0.5 * (i >= d2 ? L[i - d2] : 0); R[i] += slap * (i >= d2 ? L[i - d2] : 0) * 0.8; } };

    // [how long it is, how loud its peak, what is played]
    // CONSOLE: a battle station's control panel: real switches, and flat tones that stop dead
    const CONSOLE = {
        tap: [0.09, 0.1, () => { clack(0, 0.8, 1900); blip(0.004, 1870, 0.022, 0.35); }],
        tab: [0.12, 0.1, () => { clack(0, 0.7, 2200); blip(0.004, 1610, 0.02, 0.35); blip(0.03, 1990, 0.022, 0.35); }],
        open: [0.26, 0.11, () => { relay(0, 0.7); blip(0.03, 1130, 0.05, 0.35, { two: 1.41 }); blip(0.09, 1720, 0.08, 0.35, { two: 1.41, flut: 48 }); }],
        close: [0.2, 0.1, () => { blip(0, 1720, 0.035, 0.32, { two: 1.41 }); blip(0.042, 1090, 0.05, 0.35, { two: 1.41 }); clack(0.1, 0.8, 1400); }],
        on: [0.13, 0.11, () => { relay(0, 0.9, 0.02); blip(0.028, 2140, 0.045, 0.35); }],
        off: [0.13, 0.1, () => { relay(0, 0.9, 0.02); blip(0.028, 1180, 0.045, 0.38); }],
        scroll: [0.04, 0.05, () => clack(0, 0.8, 2700)],
        confirm: [0.32, 0.12, () => { relay(0, 0.7); for (let i = 0; i < 3; i++) blip(0.03 + i * 0.052, 2060, 0.03, 0.34); blip(0.19, 2060, 0.085, 0.36, { two: 1.26 }); }],
        deny: [0.24, 0.11, () => { for (const t of [0, 0.085]) blip(t, 430, 0.058, 0.5, { two: 1.06, k: 1.6, r: 0.5 }); clack(0, 0.4, 1200); }],
        select: [0.11, 0.1, () => { clack(0, 0.5, 2600); blip(0.003, 1480, 0.018, 0.34); blip(0.021, 2210, 0.028, 0.36); }],
        lower: [0.1, 0.08, () => { blip(0, 2010, 0.016, 0.32); blip(0.016, 1390, 0.026, 0.34); clack(0.042, 0.4, 1500); }],
        lift: [0.16, 0.1, () => { relay(0, 0.6, 0.014); blip(0.018, 1240, 0.085, 0.32, { f1: 2480, flut: 70 }); }],
        over: [0.11, 0.085, () => { blip(0, 2660, 0.016, 0.35); blip(0.03, 2660, 0.016, 0.35); }],
        play: [0.28, 0.15, () => { relay(0, 1.1, 0.012); blip(0.012, 260, 0.05, 0.55, { f1: 150, k: 1.2, r: 1.5 }); blip(0.05, 1530, 0.04, 0.3, { two: 1.41 }); blip(0.1, 2290, 0.075, 0.28, { two: 1.41 }); }],
        back: [0.14, 0.085, () => { blip(0, 2300, 0.07, 0.3, { f1: 1150, flut: 70 }); clack(0.076, 0.6, 1500); }],
        energy: [0.24, 0.13, () => { clack(0, 0.7, 1700); blip(0.01, 390, 0.12, 0.36, { f1: 1560, k: 1.1, r: 0.5, flut: 55 }); blip(0.135, 1960, 0.05, 0.36, { two: 1.26 }); }],
        modify: [0.27, 0.14, () => { relay(0, 0.9, 0.03); blip(0.034, 1310, 0.024, 0.32); blip(0.064, 1310, 0.024, 0.32); clack(0.1, 1.1, 1300); blip(0.102, 1970, 0.085, 0.36, { two: 1.41 }); blip(0.1, 210, 0.035, 0.45, { k: 1 }); }],
        undo: [0.16, 0.095, () => { blip(0, 1970, 0.026, 0.33); blip(0.032, 1620, 0.026, 0.33); blip(0.064, 1180, 0.036, 0.35); clack(0.104, 0.5, 1500); }],
        discard: [0.18, 0.1, () => { clack(0, 0.6, 1500); blip(0.006, 1350, 0.1, 0.34, { f1: 310, k: 1.3, r: 0.5, flut: 60 }); }],
        add: [0.14, 0.11, () => { clack(0, 1, 1600); blip(0.01, 1500, 0.022, 0.32); blip(0.036, 1500, 0.036, 0.34); }],
        remove: [0.12, 0.1, () => { blip(0, 1240, 0.034, 0.34); clack(0.04, 0.9, 1500); }],
        end: [0.46, 0.14, () => { relay(0, 1.2, 0.03); blip(0.03, 190, 0.09, 0.6, { f1: 120, k: 1.4, r: 1.5 }); blip(0.05, 980, 0.07, 0.3, { two: 1.41 }); blip(0.13, 1470, 0.07, 0.3, { two: 1.41 }); blip(0.21, 1470, 0.14, 0.28, { two: 1.41, flut: 34 }); }],
    };
    // TELEMETRY: a scanner reading: the chatter of a ship's computer
    const TELEMETRY = {
        tap: [0.08, 0.095, () => { chat(0, 2, 0.017, 1500, 3000, 0.4); }],
        tab: [0.1, 0.095, () => { chat(0, 3, 0.017, 1200, 3000, 0.4, { up: 1 }); }],
        open: [0.28, 0.1, () => { chat(0, 9, 0.021, 700, 3300, 0.36, { up: 1 }); }],
        close: [0.21, 0.09, () => { chat(0, 7, 0.019, 600, 3000, 0.36, { dn: 1 }); }],
        on: [0.13, 0.1, () => { chat(0, 2, 0.016, 1100, 1700, 0.36); blip(0.036, 2430, 0.045, 0.36, { two: 1.03 }); }],
        off: [0.13, 0.095, () => { chat(0, 2, 0.016, 1900, 2700, 0.36); blip(0.036, 1010, 0.045, 0.38, { two: 1.03 }); }],
        scroll: [0.07, 0.05, () => chat(0, 1, 0.011, 1700, 3000, 0.4)],
        confirm: [0.34, 0.115, () => { chat(0, 7, 0.02, 900, 3000, 0.34, { up: 1 }); blip(0.15, 2140, 0.04, 0.36, { two: 1.03 }); blip(0.205, 2140, 0.075, 0.36, { two: 1.03 }); }],
        deny: [0.24, 0.1, () => { blip(0, 610, 0.05, 0.42, { k: 1.8, r: 0.61 }); blip(0.072, 480, 0.085, 0.45, { k: 1.8, r: 0.61 }); }],
        select: [0.12, 0.095, () => { chat(0, 4, 0.016, 1200, 3200, 0.37, { up: 1 }); }],
        lower: [0.1, 0.08, () => { chat(0, 3, 0.017, 900, 2300, 0.36, { dn: 1 }); }],
        lift: [0.17, 0.095, () => { chat(0, 7, 0.014, 1000, 3900, 0.35, { up: 1 }); }],
        over: [0.09, 0.085, () => { for (const t of [0, 0.026]) blip(t, 2870, 0.013, 0.36, { two: 1.03 }); }],
        play: [0.26, 0.13, () => { clack(0, 0.8, 1500); blip(0, 330, 0.04, 0.5, { f1: 180, k: 1.2, r: 1.5 }); chat(0.03, 8, 0.017, 900, 3300, 0.32, { dn: 1, fade: 1 }); }],
        back: [0.15, 0.085, () => { chat(0, 6, 0.016, 700, 3200, 0.34, { dn: 1 }); }],
        energy: [0.25, 0.115, () => { chat(0, 8, 0.016, 600, 2700, 0.33, { up: 1 }); blip(0.134, 2520, 0.06, 0.36, { two: 1.03, flut: 60 }); }],
        modify: [0.28, 0.125, () => { chat(0, 6, 0.014, 1000, 2700, 0.33); clack(0.092, 0.9, 1500); blip(0.094, 1480, 0.03, 0.34, { two: 1.03 }); blip(0.13, 2390, 0.07, 0.36, { two: 1.03 }); }],
        undo: [0.17, 0.09, () => { chat(0, 7, 0.016, 600, 2900, 0.35, { dn: 1 }); }],
        discard: [0.2, 0.09, () => { chat(0, 9, 0.016, 320, 2100, 0.35, { dn: 1, fade: 1 }); }],
        add: [0.14, 0.1, () => { chat(0, 3, 0.015, 1100, 2100, 0.34, { up: 1 }); clack(0.046, 0.8, 1600); blip(0.048, 1750, 0.034, 0.34, { two: 1.03 }); }],
        remove: [0.12, 0.09, () => { chat(0, 4, 0.016, 700, 1900, 0.35, { dn: 1 }); }],
        end: [0.46, 0.12, () => { clack(0, 0.9, 1300); blip(0, 260, 0.07, 0.5, { f1: 150, k: 1.4, r: 1.5 }); chat(0.05, 11, 0.021, 700, 3300, 0.3, { up: 1 }); blip(0.3, 1830, 0.1, 0.32, { two: 1.03, flut: 40 }); }],
    };
    // HOLO: a hologram flickering up: static and a thin projector whine
    const HOLO = {
        tap: [0.08, 0.09, () => { still(0, 0.03, 0.7, 3000, 4200); blip(0, 3050, 0.014, 0.16, { ring: 310 }); }],
        tab: [0.11, 0.09, () => { still(0, 0.05, 0.7, 2200, 4600); blip(0.01, 2600, 0.03, 0.16, { ring: 310, f1: 3300 }); }],
        open: [0.34, 0.1, () => { still(0, 0.27, 0.7, 900, 4800, { flut: 44 }); blip(0.03, 640, 0.22, 0.2, { f1: 2350, ring: 170, flut: 44 }); }],
        close: [0.25, 0.09, () => { still(0, 0.17, 0.7, 4600, 700, { flut: 52 }); blip(0, 2350, 0.14, 0.2, { f1: 420, ring: 170, flut: 52 }); }],
        on: [0.16, 0.095, () => { clack(0, 0.6, 1900); still(0.01, 0.1, 0.6, 1400, 4600); blip(0.02, 1450, 0.07, 0.2, { f1: 2500, ring: 230 }); }],
        off: [0.15, 0.09, () => { still(0, 0.08, 0.6, 4200, 1100); blip(0, 2400, 0.06, 0.2, { f1: 900, ring: 230 }); clack(0.07, 0.6, 1500); }],
        scroll: [0.04, 0.05, () => still(0, 0.018, 0.8, 3400, 4400, { flut: 110 })],
        confirm: [0.38, 0.115, () => { still(0, 0.12, 0.6, 1200, 5000, { flut: 58 }); blip(0.02, 900, 0.09, 0.24, { f1: 2200, ring: 170 }); blip(0.13, 2200, 0.15, 0.24, { two: 1.26, flut: 58 }); still(0.13, 0.17, 0.35, 4800, 3000, { flut: 58 }); }],
        deny: [0.24, 0.1, () => { for (const t of [0, 0.085]) { blip(t, 380, 0.055, 0.42, { k: 2.4, r: 0.31, ring: 74 }); still(t, 0.055, 0.5, 1300, 900, { flut: 74 }); } }],
        select: [0.14, 0.095, () => { still(0, 0.08, 0.75, 1900, 5200); blip(0, 1500, 0.055, 0.2, { f1: 2700, ring: 260 }); }],
        lower: [0.12, 0.08, () => { still(0, 0.065, 0.7, 4400, 1500); blip(0, 2400, 0.045, 0.18, { f1: 1200, ring: 260 }); }],
        lift: [0.22, 0.095, () => { still(0, 0.15, 0.7, 1300, 5600, { flut: 74 }); blip(0.01, 820, 0.12, 0.2, { f1: 3100, ring: 190, flut: 74 }); }],
        over: [0.1, 0.08, () => { still(0, 0.05, 0.6, 3800, 4400, { flut: 96 }); blip(0, 2750, 0.028, 0.2, { ring: 260 }); }],
        play: [0.32, 0.135, () => { clack(0, 1, 1500); blip(0, 300, 0.06, 0.5, { f1: 130, k: 1.6, r: 1.5 }); still(0, 0.22, 0.8, 5400, 900, { flut: 50 }); blip(0.01, 2900, 0.09, 0.22, { f1: 700, ring: 170 }); }],
        back: [0.2, 0.085, () => { still(0, 0.12, 0.7, 5200, 1300, { flut: 70 }); blip(0, 2700, 0.09, 0.18, { f1: 900, ring: 190 }); }],
        energy: [0.3, 0.115, () => { blip(0, 170, 0.17, 0.34, { f1: 510, k: 2.2, r: 1.01, flut: 60 }); still(0.02, 0.18, 0.65, 900, 5200, { flut: 60 }); blip(0.15, 2350, 0.075, 0.22, { two: 1.26, flut: 60 }); }],
        modify: [0.33, 0.125, () => { still(0, 0.09, 0.7, 5000, 1500, { flut: 80 }); clack(0.09, 1, 1500); blip(0.09, 240, 0.05, 0.45, { k: 1.8, r: 1.01 }); blip(0.095, 1300, 0.13, 0.24, { f1: 2350, two: 1.26, flut: 56 }); still(0.095, 0.17, 0.5, 1500, 5000, { flut: 56 }); }],
        undo: [0.21, 0.09, () => { still(0, 0.14, 0.7, 1200, 4600, { flut: 88 }); blip(0, 2500, 0.11, 0.2, { f1: 800, ring: 190, flut: 88 }); }],
        discard: [0.26, 0.095, () => { still(0, 0.2, 0.8, 4800, 480, { flut: 66 }); blip(0, 1500, 0.13, 0.22, { f1: 190, k: 1.5, r: 0.5, flut: 66 }); }],
        add: [0.18, 0.105, () => { still(0, 0.05, 0.7, 4600, 2000); clack(0.045, 1, 1600); blip(0.047, 1900, 0.055, 0.22, { ring: 230 }); }],
        remove: [0.15, 0.09, () => { clack(0, 0.8, 1500); still(0.005, 0.09, 0.7, 3600, 900); blip(0.005, 1500, 0.05, 0.18, { f1: 700, ring: 230 }); }],
        end: [0.58, 0.125, () => { clack(0, 1.1, 1300); blip(0, 95, 0.42, 0.4, { f1: 190, k: 2.8, r: 1.01, flut: 26 }); still(0.02, 0.42, 0.65, 800, 5000, { flut: 38 }); blip(0.1, 740, 0.28, 0.18, { f1: 2350, ring: 170, flut: 38 }); }],
    };
    const STYLES = { console: { name: 'CONSOLE', set: CONSOLE, after: () => panel(170, 6500, 1.2, 0.16) }, telemetry: { name: 'TELEMETRY', set: TELEMETRY, after: () => panel(240, 5600, 1.2, 0.14) }, holo: { name: 'HOLO', set: HOLO, gain: 1.15, after: () => panel(130, 8500, 1.1, 0.12) } };
    function make(style, id, rate) {
        sr = rate || 44100; const St = STYLES[style], [len, peak, f] = St.set[id], n = Math.ceil(len * sr); L = new Float32Array(n); R = new Float32Array(n); seed = 7 + id.length * 131 + id.charCodeAt(0) * 17; f(); St.after();
        let m = 0, dl = 0, dr = 0, pl = 0, pr = 0; for (let i = 0; i < n; i++) { const a = L[i], b = R[i]; dl = a - pl + 0.997 * dl; dr = b - pr + 0.997 * dr; pl = a; pr = b; L[i] = Math.tanh(dl * 1.15); R[i] = Math.tanh(dr * 1.15); m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); }
        const g = peak * (St.gain || 1) / (m || 1), out = Math.min(n, Math.round(0.012 * sr)); for (let i = 0; i < n; i++) { const e = i > n - out ? (n - i) / out : 1; L[i] *= g * e; R[i] *= g * e; } return { L, R };
    }
    return { make, styles: Object.keys(STYLES), name: s => STYLES[s].name, ids: Object.keys(CONSOLE), sets: STYLES };
})();
if (typeof module !== 'undefined') module.exports = SFX;
