// THE MENU AND CARD SOUNDS, DRAFTS (the owner, 2026-12-28: "can you make some cool sound effects for the menu and selecting and modifying cards?"): every sound made by this code, no recordings.
// Three styles, each the same twenty-one moments: GLASS (struck crystal), MACHINE (switches, latches, little motors), TERMINAL (an old computer's blips, as the player's screen).
// sfxMake(style, moment, sampleRate) -> { L, R } (Float32Array). Nothing here is random from one run to the next. Tuned to one scale (D major pentatonic), so any two that overlap agree.
// Read by design/sfx/soundboard.html (published for the owner as a private page with design/sfx/pics/ beside it) and design/sfx/check.js. In the game: nothing yet.
const SFX = (() => {
    const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const N = { D3: 146.83, A3: 220, D4: 293.66, E4: 329.63, Fs4: 369.99, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, Fs5: 739.99, A5: 880, B5: 987.77, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, A6: 1760, B6: 1975.53, D7: 2349.32 };
    let sr = 44100, L, R, seed = 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    const put = (i, v, pan) => { if (i < 0 || i >= L.length) return; L[i] += v * Math.cos((pan + 1) * Math.PI / 4) * 1.2; R[i] += v * Math.sin((pan + 1) * Math.PI / 4) * 1.2; };
    // an oscillator: f to f1 over `gl` seconds, its rise `at`, its fall `d` (seconds to a third), an FM partner that dies away faster
    const osc = (t, f, d, a, o = {}) => { const n0 = Math.round(t * sr), at = o.at || 0.002, len = Math.round((o.hold || 0) * sr + (at + d * 6) * sr), f1 = o.f1 || f, gl = o.gl || d; let ph = o.ph || 0, pm = 0, lp = 0;
        for (let i = 0; i < len; i++) { const s = i / sr, g = clamp(s / gl, 0, 1), fr = f * Math.pow(f1 / f, 1 - (1 - g) * (1 - g)) * (1 + (o.vib || 0) * Math.sin(TAU * (o.vr || 6) * s)); ph += fr / sr; let m = 0; if (o.fm) { pm += fr * o.fm[0] / sr; m = o.fm[1] * Math.exp(-s / o.fm[2]) * Math.sin(TAU * pm); }
            let v; const p = ph - Math.floor(ph); if (o.w === 'sq') { v = 0; const top = Math.min(o.h || 15, Math.floor(sr * 0.42 / fr)), du = o.du || 0.5; for (let k = 1; k <= top; k++) v += Math.sin(Math.PI * k * du) / k * Math.cos(TAU * k * p); v *= 0.8; } else if (o.w === 'tri') v = 1 - 4 * Math.abs(p - 0.5); else if (o.w === 'saw') { v = 0; const top = Math.min(o.h || 14, Math.floor(sr * 0.42 / fr)); for (let k = 1; k <= top; k++) v += Math.sin(TAU * k * p) / k; v *= 0.6; } else v = Math.sin(TAU * ph + m);
            if (o.lp) { lp += (v - lp) * clamp(TAU * o.lp / sr, 0, 1); v = lp; }
            const h = o.hold || 0, e = (s < at ? s / at : 1) * (s > at + h ? Math.exp(-(s - at - h) / d) : 1); put(n0 + i, v * a * e, o.pan || 0); } };
    // noise through a sweeping filter
    const air = (t, f, f1, len, a, o = {}) => { const n0 = Math.round(t * sr), n = Math.round(len * sr), q = 1 / (o.q || 1.4), at = o.at || 0.3; let lo = 0, bd = 0; for (let i = 0; i < n; i++) { const x = i / n, fr = Math.min(sr * 0.22, f * Math.pow(f1 / f, x)), k = 2 * Math.sin(Math.PI * fr / sr); let v = 0; for (let j = 0; j < 2; j++) { const hi = rnd() - lo - q * bd; bd += k * hi; lo += k * bd; v = o.hp ? hi : bd; } const e = x < at ? Math.sin(x / at * Math.PI / 2) : Math.pow(1 - (x - at) / (1 - at), o.pw || 2); put(n0 + i, v * a * e, (o.pan || 0) + (o.pan1 === undefined ? 0 : (o.pan1 - (o.pan || 0)) * x)); } };
    const tick = (t, f, a, d, o) => air(t, f, f * 0.8, d || 0.012, a, Object.assign({ at: 0.04, q: 1.2, pw: 3 }, o || {}));
    // a struck thing: its partials, higher ones dying first
    const BARS = { glass: [[1, 1, 1], [2.32, 0.42, 0.62], [4.25, 0.3, 0.4], [6.63, 0.16, 0.24], [9.38, 0.08, 0.15]], bell: [[1, 1, 1], [2, 0.5, 0.7], [3.01, 0.25, 0.45], [4.17, 0.18, 0.32], [5.43, 0.1, 0.2]], steel: [[1, 1, 1], [1.52, 0.6, 0.8], [2.76, 0.65, 0.55], [3.9, 0.32, 0.42], [5.4, 0.35, 0.3], [8.93, 0.18, 0.18]], case: [[1, 1, 1], [1.71, 0.7, 0.7], [2.63, 0.5, 0.45], [3.77, 0.3, 0.3]] };
    const hit = (t, f, d, a, kind, o = {}) => { for (const [r, g, k] of BARS[kind || 'glass']) if (f * r < sr * 0.42) { osc(t, f * r, d * k, a * g, { at: 0.0012, pan: (o.pan || 0) + (r > 1 ? 0.12 * (r % 2 > 1 ? 1 : -1) : 0), ph: r * 0.13 }); if (kind !== 'steel' && kind !== 'case' && r < 3) osc(t, f * r * 1.0035, d * k * 0.9, a * g * 0.35, { at: 0.003, pan: -(o.pan || 0) }); } };
    // a small bright room round it
    const room = (mix, size, damp) => { const n = L.length, out = [new Float32Array(n), new Float32Array(n)], src = [L, R]; for (let c = 0; c < 2; c++) { const x = src[c], y = out[c]; for (const ms of c ? [29.3, 34.1, 38.9, 43.7] : [27.1, 31.9, 36.7, 42.1]) { const m = Math.round(ms * size * sr / 1000), b = new Float32Array(m), fb = 0.72; let p = 0, z = 0; for (let i = 0; i < n; i++) { const v = b[p]; z += (v - z) * (1 - damp); b[p] = x[i] + z * fb; y[i] += v * 0.25; p = (p + 1) % m; } } for (const ms of c ? [5.3, 1.9] : [4.9, 1.7]) { const m = Math.round(ms * sr / 1000), b = new Float32Array(m); let p = 0; for (let i = 0; i < n; i++) { const v = b[p], w = y[i] + v * 0.6; b[p] = w; y[i] = v - w * 0.6; p = (p + 1) % m; } } } for (let i = 0; i < n; i++) { L[i] += out[0][i] * mix; R[i] += out[1][i] * mix; } };
    const crush = (bits, hold) => { const q = Math.pow(2, bits - 1); for (const b of [L, R]) { let v = 0; for (let i = 0; i < b.length; i++) { if (i % hold === 0) v = Math.round(b[i] * q) / q; b[i] = v; } } };

    // [how long it is, how loud its peak, what is played]
    const GLASS = {
        tap: [0.32, 0.42, () => { hit(0, N.D6, 0.05, 0.5); tick(0, 6500, 0.25, 0.006); }],
        tab: [0.45, 0.42, () => { hit(0, N.A5, 0.05, 0.4, 'glass', { pan: -0.3 }); hit(0.055, N.D6, 0.07, 0.45, 'glass', { pan: 0.3 }); }],
        open: [0.95, 0.5, () => { air(0, 700, 5200, 0.3, 0.16, { at: 0.6, pan: -0.4, pan1: 0.4 }); [N.D5, N.A5, N.D6, N.Fs6].forEach((f, i) => hit(0.008 + i * 0.05, f, 0.13, 0.32, 'glass', { pan: -0.45 + i * 0.3 })); }],
        close: [0.7, 0.42, () => { air(0, 4600, 600, 0.24, 0.13, { at: 0.15, pan: 0.4, pan1: -0.4 }); [N.Fs6, N.D6, N.A5].forEach((f, i) => hit(i * 0.045, f, 0.07, 0.3, 'glass', { pan: 0.4 - i * 0.4 })); }],
        on: [0.6, 0.45, () => { hit(0, N.A5, 0.05, 0.35); hit(0.07, N.E6, 0.13, 0.45); }],
        off: [0.5, 0.4, () => { hit(0, N.E6, 0.04, 0.35); hit(0.07, N.A5, 0.08, 0.42); }],
        scroll: [0.14, 0.3, () => { hit(0, N.B6, 0.014, 0.4); }],
        confirm: [1.1, 0.55, () => { [N.D5, N.Fs5, N.A5].forEach((f, i) => hit(0, f, 0.16, 0.24, 'bell', { pan: i * 0.3 - 0.3 })); hit(0.1, N.D6, 0.26, 0.5); hit(0.15, N.A6, 0.2, 0.2, 'glass', { pan: 0.4 }); }],
        deny: [0.42, 0.45, () => { for (const t of [0, 0.1]) { osc(t, 207, 0.045, 0.6, { fm: [1.41, 1.6, 0.03] }); osc(t, 311, 0.03, 0.3, { fm: [2.3, 1, 0.02] }); tick(t, 1800, 0.2, 0.01); } }],
        select: [0.7, 0.5, () => { air(0, 1400, 5200, 0.1, 0.14, { at: 0.5 }); hit(0.02, N.Fs5, 0.09, 0.4, 'glass', { pan: -0.2 }); hit(0.065, N.B5, 0.15, 0.42, 'glass', { pan: 0.2 }); }],
        lower: [0.4, 0.36, () => { hit(0, N.B5, 0.05, 0.36); hit(0.05, N.Fs5, 0.07, 0.36); }],
        lift: [0.65, 0.48, () => { air(0, 500, 6800, 0.24, 0.28, { at: 0.55, q: 2, pan: -0.2, pan1: 0.3 }); osc(0, N.D5, 0.07, 0.16, { f1: N.D6, gl: 0.16, at: 0.03 }); hit(0.15, N.E6, 0.1, 0.24); }],
        over: [0.32, 0.4, () => { hit(0, N.A6, 0.045, 0.4); osc(0, N.A5, 0.05, 0.16); }],
        play: [1.1, 0.68, () => { osc(0, 320, 0.09, 0.62, { f1: 150, gl: 0.1 }); tick(0, 3400, 0.6, 0.02); [N.D5, N.A5, N.D6, N.E6].forEach((f, i) => hit(0.012 + i * 0.02, f, 0.22 - i * 0.02, 0.32, 'glass', { pan: i * 0.3 - 0.45 })); air(0.02, 7800, 3000, 0.34, 0.12, { at: 0.05, hp: 1 }); }],
        back: [0.55, 0.4, () => { air(0, 5200, 700, 0.22, 0.2, { at: 0.2, pan: 0.3, pan1: -0.2 }); hit(0.16, N.A4, 0.06, 0.34); tick(0.16, 2200, 0.2, 0.01); }],
        energy: [0.95, 0.58, () => { osc(0, N.D4, 0.05, 0.34, { f1: N.D6, gl: 0.16, at: 0.04, fm: [2, 1.4, 0.2] }); air(0, 900, 7600, 0.18, 0.15, { at: 0.85 }); hit(0.16, N.D6, 0.18, 0.5); hit(0.16, N.A5, 0.16, 0.3, 'bell'); osc(0.16, N.D5, 0.13, 0.3, { vib: 0.004, vr: 18 }); }],
        modify: [1.15, 0.64, () => { tick(0, 4200, 0.55, 0.014); hit(0, N.B5, 0.06, 0.4, 'glass', { pan: -0.4 }); tick(0.085, 3000, 0.6, 0.018); osc(0.085, 260, 0.06, 0.4, { f1: 170, gl: 0.06 }); [N.E5, N.B5, N.E6, N.Fs6].forEach((f, i) => hit(0.085, f, 0.24 - i * 0.02, 0.3, i % 2 ? 'glass' : 'bell', { pan: i * 0.3 - 0.45 })); hit(0.2, N.B6, 0.16, 0.16, 'glass', { pan: 0.5 }); }],
        undo: [0.7, 0.45, () => { for (const [i, f] of [N.E6, N.B5, N.Fs5].entries()) osc(i * 0.06, f, 0.02, 0.4, { at: 0.055, fm: [2.32, 0.7, 0.1], pan: 0.3 - i * 0.3 }); air(0, 5600, 900, 0.24, 0.12, { at: 0.7 }); hit(0.2, N.Fs5, 0.05, 0.2); }],
        discard: [0.6, 0.45, () => { air(0, 6200, 1100, 0.2, 0.36, { at: 0.1, pan: -0.2, pan1: 0.5 }); osc(0.03, N.B4, 0.07, 0.24, { f1: N.D4, gl: 0.14 }); hit(0.13, N.D5, 0.05, 0.2, 'glass', { pan: 0.4 }); }],
        add: [0.55, 0.5, () => { air(0, 2600, 4200, 0.06, 0.24, { at: 0.3 }); tick(0.05, 2600, 0.5, 0.016); osc(0.05, 290, 0.045, 0.4, { f1: 200, gl: 0.05 }); hit(0.055, N.A5, 0.09, 0.34); hit(0.1, N.Fs6, 0.1, 0.26); }],
        remove: [0.45, 0.42, () => { tick(0, 2600, 0.34, 0.014); hit(0, N.Fs6, 0.04, 0.24); hit(0.05, N.A5, 0.06, 0.34); air(0.03, 3800, 1500, 0.1, 0.17, { at: 0.3 }); }],
        end: [1.9, 0.75, () => { osc(0, 220, 0.2, 0.62, { f1: 110, gl: 0.18 }); osc(0, N.D3, 0.36, 0.34, { fm: [2, 1.5, 0.12] }); [N.D5, N.A5, N.E6].forEach((f, i) => hit(0, f, 0.42, 0.26, 'bell', { pan: i * 0.4 - 0.4 })); [N.D6, N.Fs6, N.A6, N.D7].forEach((f, i) => hit(0.1 + i * 0.06, f, 0.24, 0.2, 'glass', { pan: -0.5 + i * 0.33 })); air(0, 500, 6200, 0.55, 0.16, { at: 0.5, pan: -0.5, pan1: 0.5 }); }],
    };
    const thud = (t, f, a, d) => { osc(t, f * 1.7, d || 0.035, a, { f1: f, gl: 0.03 }); osc(t, f * 2.6, 0.018, a * 0.4); };
    const click = (t, f, a, p) => { tick(t, f * 2.4, a, 0.006, { pan: p || 0 }); hit(t, f, 0.012, a * 0.7, 'case', { pan: p || 0 }); };
    const servo = (t, f, f1, len, a, o = {}) => { osc(t, f, 0.012, a, Object.assign({ w: 'saw', f1, gl: len, hold: len, at: 0.015, lp: 2600, vib: 0.012, vr: 55 }, o)); air(t, f * 6, f1 * 6, len, a * 0.5, { at: 0.3, q: 4 }); };
    const MACHINE = {
        tap: [0.14, 0.5, () => { click(0, 1250, 0.7); thud(0, 230, 0.28, 0.014); }],
        tab: [0.24, 0.48, () => { click(0, 1050, 0.55, -0.3); click(0.06, 1480, 0.65, 0.3); }],
        open: [0.75, 0.55, () => { click(0, 900, 0.5); servo(0.02, 170, 420, 0.2, 0.32); air(0.05, 1200, 5200, 0.26, 0.2, { at: 0.5 }); thud(0.25, 190, 0.6, 0.04); hit(0.25, 760, 0.06, 0.28, 'steel'); }],
        close: [0.6, 0.5, () => { servo(0, 400, 150, 0.16, 0.28); air(0, 4200, 1000, 0.18, 0.18, { at: 0.1 }); thud(0.18, 165, 0.75, 0.045); click(0.18, 700, 0.5); }],
        on: [0.3, 0.5, () => { click(0, 820, 0.5); click(0.045, 1700, 0.7); osc(0.05, 880, 0.03, 0.12, { w: 'tri' }); }],
        off: [0.28, 0.46, () => { click(0, 1500, 0.5); click(0.045, 720, 0.7); thud(0.045, 200, 0.24, 0.02); }],
        scroll: [0.07, 0.36, () => { click(0, 1900, 0.5); }],
        confirm: [0.75, 0.6, () => { click(0, 900, 0.6); thud(0.05, 180, 0.8, 0.055); hit(0.05, 587, 0.12, 0.35, 'steel'); osc(0.13, N.D5, 0.05, 0.2, { w: 'tri', hold: 0.03 }); osc(0.2, N.A5, 0.09, 0.24, { w: 'tri', hold: 0.04 }); }],
        deny: [0.4, 0.52, () => { for (const t of [0, 0.12]) { osc(t, 124, 0.015, 0.5, { w: 'saw', hold: 0.06, lp: 1500 }); thud(t, 150, 0.4, 0.02); } }],
        select: [0.34, 0.52, () => { air(0, 1700, 3800, 0.07, 0.34, { at: 0.5 }); click(0.055, 1150, 0.7); hit(0.055, 1480, 0.05, 0.22, 'steel'); }],
        lower: [0.26, 0.42, () => { air(0, 3400, 1300, 0.07, 0.28, { at: 0.2 }); click(0.055, 780, 0.6); }],
        lift: [0.5, 0.5, () => { click(0, 1300, 0.5); servo(0.02, 200, 640, 0.17, 0.3); air(0, 1200, 6000, 0.22, 0.24, { at: 0.5 }); }],
        over: [0.2, 0.46, () => { click(0, 1600, 0.6); osc(0.005, 660, 0.03, 0.24, { w: 'tri' }); hit(0, 990, 0.03, 0.2, 'steel'); }],
        play: [0.85, 0.75, () => { tick(0, 2600, 0.9, 0.02); thud(0, 130, 1.0, 0.09); thud(0.012, 240, 0.5, 0.04); hit(0, 440, 0.13, 0.5, 'steel'); air(0.07, 5200, 1500, 0.32, 0.24, { at: 0.08, hp: 1, pw: 2.5 }); click(0.1, 1100, 0.4, 0.3); }],
        back: [0.42, 0.45, () => { servo(0, 520, 190, 0.13, 0.24); air(0, 4200, 1000, 0.15, 0.2, { at: 0.2 }); click(0.14, 780, 0.6); thud(0.14, 190, 0.3, 0.02); }],
        energy: [0.75, 0.64, () => { click(0, 900, 0.6); osc(0.02, 110, 0.04, 0.34, { w: 'saw', f1: 440, gl: 0.2, hold: 0.18, at: 0.05, lp: 2200 }); for (let i = 0; i < 5; i++) tick(0.05 + i * 0.03, 5200 + i * 500, 0.16 + i * 0.04, 0.008, { pan: rnd() * 0.5 }); thud(0.22, 170, 0.8, 0.05); hit(0.22, 880, 0.12, 0.36, 'steel'); osc(0.22, N.D5, 0.1, 0.2, { w: 'tri' }); }],
        modify: [0.85, 0.72, () => { click(0, 1500, 0.7, -0.4); for (let i = 0; i < 4; i++) click(0.05 + i * 0.03, 1250 + i * 160, 0.42, -0.3 + i * 0.2); thud(0.19, 140, 1.0, 0.07); tick(0.19, 2300, 0.7, 0.02); hit(0.19, 523, 0.15, 0.5, 'steel'); osc(0.24, N.E5, 0.06, 0.16, { w: 'tri', hold: 0.03 }); osc(0.3, N.B5, 0.1, 0.2, { w: 'tri', hold: 0.03 }); }],
        undo: [0.42, 0.5, () => { for (let i = 0; i < 4; i++) click(i * 0.032, 1700 - i * 230, 0.45, 0.3 - i * 0.2); servo(0, 480, 170, 0.12, 0.2); thud(0.14, 180, 0.5, 0.025); }],
        discard: [0.42, 0.52, () => { air(0, 5200, 900, 0.16, 0.42, { at: 0.08 }); thud(0.13, 150, 0.6, 0.035); click(0.14, 620, 0.4, 0.3); }],
        add: [0.32, 0.55, () => { air(0, 2200, 3600, 0.06, 0.34, { at: 0.4 }); thud(0.06, 200, 0.7, 0.03); click(0.06, 1300, 0.7); }],
        remove: [0.28, 0.46, () => { click(0, 1000, 0.6); air(0.01, 3400, 1500, 0.1, 0.26, { at: 0.2 }); }],
        end: [1.4, 0.82, () => { click(0, 700, 0.7); thud(0.03, 105, 1.1, 0.16); thud(0.03, 210, 0.6, 0.07); hit(0.03, 294, 0.3, 0.5, 'steel'); tick(0.03, 1900, 0.9, 0.03); osc(0.08, 90, 0.16, 0.36, { w: 'saw', f1: 360, gl: 0.5, hold: 0.42, at: 0.12, lp: 1800 }); air(0.1, 500, 4400, 0.6, 0.18, { at: 0.75, pan: -0.4, pan1: 0.4 }); osc(0.5, N.D5, 0.14, 0.16, { w: 'tri', hold: 0.04 }); osc(0.5, N.A5, 0.16, 0.14, { w: 'tri', hold: 0.04 }); }],
    };
    const bp = (t, f, len, a, o) => osc(t, f, 0.012, a, Object.assign({ w: 'sq', hold: len, at: 0.002, du: 0.5, h: 13 }, o || {}));
    const seq = (fs, st, len, a, o) => fs.forEach((f, i) => bp(i * st, f, len, a, o));
    const TERMINAL = {
        tap: [0.12, 0.36, () => bp(0, N.D6, 0.016, 0.4, { du: 0.25 })],
        tab: [0.2, 0.36, () => seq([N.A5, N.D6], 0.045, 0.026, 0.4, { du: 0.25 })],
        open: [0.55, 0.44, () => { seq([N.D5, N.Fs5, N.A5, N.D6, N.Fs6], 0.034, 0.022, 0.36, { du: 0.25 }); osc(0, 70, 0.08, 0.3, { w: 'saw', hold: 0.2, at: 0.06, lp: 900 }); bp(0.17, N.D6, 0.09, 0.2, { vib: 0.01, vr: 14 }); }],
        close: [0.4, 0.4, () => { seq([N.Fs6, N.D6, N.A5, N.D5], 0.034, 0.022, 0.36, { du: 0.25 }); osc(0.1, 1600, 0.03, 0.12, { f1: 90, gl: 0.12 }); }],
        on: [0.24, 0.4, () => { bp(0, N.D5, 0.03, 0.4); bp(0.05, N.D6, 0.06, 0.4, { du: 0.25 }); }],
        off: [0.24, 0.4, () => { bp(0, N.D6, 0.03, 0.4, { du: 0.25 }); bp(0.05, N.D5, 0.06, 0.4); }],
        scroll: [0.05, 0.26, () => bp(0, N.A6, 0.006, 0.4, { du: 0.125 })],
        confirm: [0.7, 0.48, () => { seq([N.D5, N.A5, N.D6], 0.07, 0.05, 0.36, { du: 0.25 }); bp(0.21, N.Fs6, 0.12, 0.34, { du: 0.25, vib: 0.012, vr: 12 }); bp(0.21, N.D5, 0.12, 0.2); }],
        deny: [0.34, 0.44, () => { bp(0, 155, 0.07, 0.5); bp(0.1, 116, 0.11, 0.5); }],
        select: [0.26, 0.42, () => { bp(0, N.Fs5, 0.03, 0.36, { du: 0.25 }); bp(0.04, N.B5, 0.07, 0.38, { du: 0.25 }); }],
        lower: [0.2, 0.36, () => { bp(0, N.B5, 0.025, 0.34, { du: 0.25 }); bp(0.035, N.Fs5, 0.04, 0.34, { du: 0.25 }); }],
        lift: [0.32, 0.42, () => bp(0, N.D5, 0.15, 0.4, { f1: N.D6 * 1.5, gl: 0.17, du: 0.25 })],
        over: [0.16, 0.38, () => { bp(0, N.A6, 0.014, 0.36, { du: 0.125 }); bp(0.03, N.A6, 0.02, 0.36, { du: 0.125 }); }],
        play: [0.7, 0.62, () => { osc(0, 420, 0.06, 0.7, { w: 'tri', f1: 90, gl: 0.12, hold: 0.05 }); air(0, 5000, 900, 0.16, 0.5, { at: 0.02, hp: 1 }); [N.D5, N.A5, N.D6, N.E6, N.A6].forEach((f, i) => bp(0.03 + i * 0.03, f, 0.024, 0.32, { du: 0.25 })); bp(0.18, N.A6, 0.07, 0.18, { du: 0.125, vib: 0.02, vr: 20 }); }],
        back: [0.3, 0.4, () => bp(0, N.D6, 0.13, 0.38, { f1: N.A4, gl: 0.15, du: 0.25 })],
        energy: [0.6, 0.52, () => { for (let i = 0; i < 8; i++) bp(i * 0.022, N.D5 * Math.pow(2, i / 7), 0.015, 0.2 + i * 0.025, { du: 0.125 + (i % 2) * 0.125 }); bp(0.18, N.D6, 0.11, 0.36, { du: 0.25, vib: 0.02, vr: 22 }); bp(0.18, N.A6, 0.06, 0.16, { du: 0.125 }); }],
        modify: [0.75, 0.56, () => { bp(0, N.E5, 0.03, 0.4); bp(0.045, N.E5, 0.03, 0.4); osc(0.09, 300, 0.05, 0.5, { w: 'tri', f1: 120, gl: 0.06 }); seq2([N.E5, N.B5, N.E6, N.Fs6, N.B6], 0.09, 0.032, 0.026, 0.34); bp(0.25, N.E6, 0.12, 0.26, { du: 0.25, vib: 0.012, vr: 16 }); }],
        undo: [0.36, 0.42, () => { seq([N.E6, N.B5, N.Fs5, N.B4], 0.042, 0.028, 0.36); }],
        discard: [0.36, 0.46, () => { air(0, 4200, 600, 0.16, 0.55, { at: 0.02, hp: 1 }); bp(0, N.B4, 0.12, 0.3, { f1: N.D3, gl: 0.16 }); }],
        add: [0.26, 0.44, () => { bp(0, N.A4, 0.02, 0.38); bp(0.035, N.A5, 0.05, 0.38, { du: 0.25 }); air(0, 4000, 2000, 0.03, 0.4, { at: 0.02 }); }],
        remove: [0.24, 0.4, () => { bp(0, N.A5, 0.02, 0.36, { du: 0.25 }); bp(0.035, N.A4, 0.05, 0.38); }],
        end: [1.15, 0.66, () => { osc(0, 330, 0.16, 0.7, { w: 'tri', f1: 73, gl: 0.3, hold: 0.12 }); [N.D5, N.D5, N.A5, N.D6].forEach((f, i) => bp([0, 0.08, 0.14, 0.22][i], f, i === 3 ? 0.24 : 0.05, 0.34, { du: 0.25, vib: i === 3 ? 0.012 : 0, vr: 11 })); bp(0.22, N.Fs6, 0.22, 0.2, { du: 0.125 }); bp(0.22, N.D4, 0.26, 0.22); air(0.2, 1200, 6000, 0.3, 0.2, { at: 0.1, hp: 1 }); }],
    };
    function seq2(fs, t0, st, len, a) { fs.forEach((f, i) => bp(t0 + i * st, f, len, a, { du: 0.25 })); }
    const STYLES = { glass: { name: 'GLASS', set: GLASS, after: () => room(0.55, 0.9, 0.25) }, machine: { name: 'MACHINE', set: MACHINE, after: () => room(0.22, 0.45, 0.5) }, terminal: { name: 'TERMINAL', set: TERMINAL, after: () => { crush(7, 2); room(0.14, 0.5, 0.45); } } };
    function make(style, id, rate) {
        sr = rate || 44100; const St = STYLES[style], [len, peak, f] = St.set[id], n = Math.ceil(len * sr); L = new Float32Array(n); R = new Float32Array(n); seed = 7 + id.length * 131 + id.charCodeAt(0) * 17; f(); St.after();
        let m = 0, dl = 0, dr = 0, pl = 0, pr = 0; for (let i = 0; i < n; i++) { const a = L[i], b = R[i]; dl = a - pl + 0.997 * dl; dr = b - pr + 0.997 * dr; pl = a; pr = b; L[i] = Math.tanh(dl * 1.15); R[i] = Math.tanh(dr * 1.15); m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); }
        const g = peak / (m || 1), out = Math.min(n, Math.round(0.04 * sr)); for (let i = 0; i < n; i++) { const e = i > n - out ? (n - i) / out : 1; L[i] *= g * e; R[i] *= g * e; } return { L, R };
    }
    return { make, styles: Object.keys(STYLES), name: s => STYLES[s].name, ids: Object.keys(GLASS), sets: STYLES };
})();
if (typeof module !== 'undefined') module.exports = SFX;
