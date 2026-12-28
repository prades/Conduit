// THE MENU AND CARD SOUNDS, DRAFTS (the owner, 2026-12-28: "can you make some cool sound effects for the menu and selecting and modifying cards?"): every sound made by this code, no recordings.
// ROUND 2 (the owner, 2026-12-28, of GLASS, MACHINE and TERMINAL, round 1, in this file's history: "Too loud", too chiptune, "digital", "crisp", "subtle"): no tunes, no chimes, no square waves, no glides; most under a quarter of a second, about 15 dB quieter.
// Three styles, each the same twenty-one moments: CLEAN (a soft pure tone behind a crisp press), DRY (small sharp ticks, hardly a note), DATA (tiny packets of grains).
// SFX.make(style, moment, sampleRate) -> { L, R } (Float32Array). Nothing here is random from one run to the next.
// Read by design/sfx/soundboard.html (published for the owner as a private page with design/sfx/pics/ beside it) and design/sfx/check.js. In the game: nothing yet.
const SFX = (() => {
    const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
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
    // ROUND 2's three pieces. dot: a clean sine, eased in, gone at once. edge: the crisp front of a press, a few thousandths of a second. dust: a grain of high noise.
    const dot = (t, f, d, a, o) => osc(t, f, d, a, Object.assign({ at: 0.004 }, o || {}));
    const edge = (t, f, a, p) => { osc(t, f, 0.0016, a, { at: 0.0005, pan: p || 0 }); osc(t, f * 2.7, 0.0008, a * 0.4, { at: 0.0003, pan: p || 0 }); };
    const dust = (t, a, p, len) => air(t, 7200, 6000, len || 0.006, a, { hp: 1, at: 0.05, pw: 3, pan: p || 0 });
    const low = (t, f, a, d) => osc(t, f, d || 0.022, a, { at: 0.003 });
    const sweep = (t, f, f1, len, a, p, p1) => air(t, f, f1, len, a, { at: 0.5, pw: 1.6, q: 0.9, pan: p || 0, pan1: p1 || 0 });

    // [how long it is, how loud its peak, what is played]
    // CLEAN: one soft pure tone behind a crisp press
    const CLEAN = {
        tap: [0.1, 0.1, () => { edge(0, 2600, 0.5); dot(0, 1150, 0.012, 0.5); }],
        tab: [0.12, 0.1, () => { edge(0, 2900, 0.5); dot(0, 1320, 0.014, 0.5); }],
        open: [0.28, 0.12, () => { sweep(0, 2200, 6000, 0.13, 0.12, -0.2, 0.2); dot(0.005, 660, 0.03, 0.5); dot(0.05, 990, 0.04, 0.4); }],
        close: [0.22, 0.1, () => { sweep(0, 5600, 2200, 0.1, 0.1, 0.2, -0.2); dot(0, 880, 0.02, 0.4); dot(0.04, 620, 0.028, 0.45); }],
        on: [0.16, 0.11, () => { edge(0, 2600, 0.4); dot(0, 990, 0.012, 0.4); dot(0.045, 1320, 0.022, 0.5); }],
        off: [0.16, 0.1, () => { edge(0, 2300, 0.4); dot(0, 990, 0.012, 0.4); dot(0.045, 740, 0.022, 0.5); }],
        scroll: [0.05, 0.055, () => { edge(0, 2400, 0.5); }],
        confirm: [0.36, 0.14, () => { edge(0, 2600, 0.35); dot(0, 880, 0.05, 0.45); dot(0.06, 1320, 0.065, 0.45); low(0, 220, 0.25, 0.03); }],
        deny: [0.2, 0.12, () => { low(0, 270, 0.6, 0.018); low(0.075, 250, 0.6, 0.022); edge(0, 1300, 0.25); edge(0.075, 1300, 0.25); }],
        select: [0.15, 0.11, () => { dust(0, 0.2); edge(0, 2800, 0.4); dot(0.002, 1180, 0.024, 0.5); }],
        lower: [0.13, 0.085, () => { edge(0, 2200, 0.35); dot(0, 880, 0.02, 0.5); }],
        lift: [0.2, 0.11, () => { sweep(0, 3000, 7000, 0.1, 0.16, -0.1, 0.2); dot(0, 990, 0.022, 0.4); edge(0, 2800, 0.3); }],
        over: [0.09, 0.09, () => { edge(0, 3000, 0.4); dot(0, 1560, 0.011, 0.45); }],
        play: [0.26, 0.17, () => { edge(0, 2200, 0.5); dust(0, 0.35, 0, 0.012); low(0, 200, 0.6, 0.032); dot(0.004, 1100, 0.035, 0.35); }],
        back: [0.17, 0.09, () => { sweep(0, 6000, 2600, 0.1, 0.14, 0.2, -0.1); dot(0.08, 780, 0.02, 0.4); }],
        energy: [0.26, 0.14, () => { sweep(0, 2800, 7200, 0.07, 0.12); edge(0.055, 2900, 0.4); dot(0.055, 1240, 0.045, 0.5); dot(0.055, 620, 0.03, 0.25); }],
        modify: [0.28, 0.16, () => { edge(0, 2500, 0.45, -0.25); dot(0, 830, 0.014, 0.3); edge(0.065, 2900, 0.6, 0.2); dot(0.065, 1240, 0.04, 0.45); low(0.065, 210, 0.45, 0.028); }],
        undo: [0.17, 0.1, () => { dot(0, 1240, 0.012, 0.4, { at: 0.018 }); dot(0.045, 930, 0.022, 0.5); edge(0.045, 2300, 0.3); }],
        discard: [0.17, 0.1, () => { sweep(0, 5400, 1800, 0.12, 0.3, 0, 0.35); low(0.06, 240, 0.3, 0.02); }],
        add: [0.16, 0.12, () => { dust(0, 0.25); edge(0.012, 2500, 0.5); dot(0.012, 1050, 0.02, 0.45); low(0.012, 230, 0.35, 0.018); }],
        remove: [0.14, 0.1, () => { edge(0, 2200, 0.45); dot(0, 790, 0.018, 0.45); }],
        end: [0.42, 0.15, () => { edge(0, 2000, 0.45); low(0, 185, 0.7, 0.055); dot(0.004, 740, 0.05, 0.3); dot(0.07, 1110, 0.075, 0.3); sweep(0.02, 2400, 5600, 0.2, 0.1, -0.3, 0.3); }],
    };
    // DRY: hardly any note at all, only small sharp ticks
    const DRY = {
        tap: [0.05, 0.12, () => { edge(0, 2100, 0.7); dust(0, 0.2, 0, 0.004); }],
        tab: [0.07, 0.12, () => { edge(0, 1900, 0.5, -0.2); edge(0.022, 2500, 0.6, 0.2); }],
        open: [0.18, 0.11, () => { edge(0, 1700, 0.6); sweep(0.004, 3200, 7000, 0.11, 0.25, -0.2, 0.2); }],
        close: [0.16, 0.1, () => { sweep(0, 6200, 2800, 0.09, 0.22, 0.2, -0.2); edge(0.08, 1500, 0.6); }],
        on: [0.08, 0.12, () => { edge(0, 1700, 0.4); edge(0.032, 2700, 0.7); }],
        off: [0.08, 0.11, () => { edge(0, 2600, 0.4); edge(0.032, 1500, 0.7); }],
        scroll: [0.05, 0.06, () => { dust(0, 0.6, 0, 0.003); edge(0, 2600, 0.3); }],
        confirm: [0.16, 0.15, () => { edge(0, 1800, 0.5); low(0.045, 260, 0.45, 0.02); edge(0.045, 2600, 0.8); dust(0.045, 0.3, 0, 0.01); }],
        deny: [0.14, 0.13, () => { low(0, 240, 0.6, 0.01); low(0.06, 240, 0.6, 0.012); edge(0, 1100, 0.4); edge(0.06, 1100, 0.4); }],
        select: [0.07, 0.12, () => { dust(0, 0.35, 0, 0.012); edge(0.008, 2300, 0.7); }],
        lower: [0.06, 0.09, () => { edge(0, 1600, 0.6); }],
        lift: [0.14, 0.11, () => { edge(0, 2400, 0.5); sweep(0, 3600, 8000, 0.09, 0.34, 0, 0.2); }],
        over: [0.05, 0.1, () => { edge(0, 3100, 0.7); }],
        play: [0.17, 0.18, () => { edge(0, 1800, 0.8); dust(0, 0.5, 0, 0.018); low(0, 210, 0.7, 0.022); }],
        back: [0.14, 0.09, () => { sweep(0, 6600, 3000, 0.09, 0.3, 0.2, -0.1); edge(0.078, 1700, 0.45); }],
        energy: [0.13, 0.14, () => { dust(0, 0.2, -0.2, 0.004); dust(0.02, 0.3, 0.1, 0.004); edge(0.042, 2700, 0.8); low(0.042, 300, 0.3, 0.014); }],
        modify: [0.16, 0.17, () => { edge(0, 1900, 0.5, -0.25); edge(0.028, 2300, 0.5, 0); edge(0.07, 2900, 0.9, 0.2); low(0.07, 220, 0.55, 0.018); dust(0.07, 0.3, 0.2, 0.01); }],
        undo: [0.1, 0.1, () => { edge(0, 2700, 0.4, 0.2); edge(0.026, 2100, 0.45); edge(0.052, 1600, 0.55, -0.2); }],
        discard: [0.15, 0.11, () => { sweep(0, 6200, 2200, 0.11, 0.4, 0, 0.35); }],
        add: [0.1, 0.13, () => { dust(0, 0.3, 0, 0.01); edge(0.014, 2000, 0.8); low(0.014, 240, 0.4, 0.012); }],
        remove: [0.08, 0.1, () => { edge(0, 1700, 0.7); dust(0.004, 0.25, 0, 0.012); }],
        end: [0.24, 0.13, () => { edge(0, 1500, 0.8); low(0, 175, 0.8, 0.035); edge(0.055, 2500, 0.45, 0.2); sweep(0.02, 2800, 6400, 0.14, 0.2, -0.3, 0.3); }],
    };
    // DATA: a tiny packet of grains, as if something were read or written
    const packet = (t, n, st, f, f1, a) => { for (let i = 0; i < n; i++) { const x = n > 1 ? i / (n - 1) : 0; osc(t + i * st + rnd() * st * 0.2, f + (f1 - f) * x + rnd() * 260, 0.0028, a * (0.55 + 0.45 * x), { at: 0.0007, pan: rnd() * 0.45 }); if (i % 2) dust(t + i * st, a * 0.3, rnd() * 0.5, 0.003); } };
    const DATA = {
        tap: [0.06, 0.11, () => packet(0, 2, 0.009, 2300, 2700, 0.6)],
        tab: [0.08, 0.11, () => packet(0, 3, 0.01, 2100, 3000, 0.6)],
        open: [0.22, 0.11, () => { packet(0, 9, 0.013, 1700, 3700, 0.5); dot(0.09, 760, 0.03, 0.22); }],
        close: [0.18, 0.1, () => { packet(0, 7, 0.013, 3500, 1600, 0.5); }],
        on: [0.12, 0.11, () => { packet(0, 3, 0.009, 2000, 2500, 0.45); dot(0.035, 1250, 0.018, 0.4); }],
        off: [0.12, 0.1, () => { packet(0, 3, 0.009, 2700, 2000, 0.45); dot(0.035, 700, 0.018, 0.4); }],
        scroll: [0.05, 0.055, () => packet(0, 1, 0.01, 2600, 2600, 0.6)],
        confirm: [0.26, 0.14, () => { packet(0, 6, 0.011, 1900, 3300, 0.5); dot(0.07, 1100, 0.045, 0.45); low(0.07, 230, 0.35, 0.025); }],
        deny: [0.16, 0.12, () => { low(0, 260, 0.6, 0.012); low(0.07, 245, 0.6, 0.014); packet(0, 2, 0.008, 1300, 1200, 0.3); packet(0.07, 2, 0.008, 1300, 1200, 0.3); }],
        select: [0.1, 0.11, () => { packet(0, 3, 0.008, 2300, 3100, 0.5); dot(0.022, 1180, 0.014, 0.35); }],
        lower: [0.08, 0.085, () => packet(0, 3, 0.009, 2700, 1800, 0.5)],
        lift: [0.14, 0.11, () => packet(0, 7, 0.01, 1900, 4200, 0.5)],
        over: [0.06, 0.09, () => packet(0, 2, 0.007, 3300, 3600, 0.6)],
        play: [0.2, 0.17, () => { edge(0, 1900, 0.6); low(0, 205, 0.6, 0.026); packet(0.012, 7, 0.011, 3600, 2200, 0.32); }],
        back: [0.14, 0.09, () => packet(0, 7, 0.01, 3900, 1900, 0.5)],
        energy: [0.2, 0.14, () => { packet(0, 7, 0.009, 1800, 3400, 0.42); dot(0.062, 1240, 0.032, 0.45); }],
        modify: [0.22, 0.16, () => { packet(0, 8, 0.0085, 2000, 3500, 0.45); edge(0.075, 2700, 0.7); low(0.075, 215, 0.5, 0.022); dot(0.077, 990, 0.024, 0.25); }],
        undo: [0.14, 0.1, () => packet(0, 6, 0.012, 3200, 1500, 0.5)],
        discard: [0.16, 0.1, () => { packet(0, 9, 0.0095, 3000, 1300, 0.45); sweep(0, 5000, 2200, 0.1, 0.12, 0, 0.3); }],
        add: [0.13, 0.12, () => { packet(0, 4, 0.008, 2000, 2700, 0.45); low(0.032, 235, 0.45, 0.014); edge(0.032, 2300, 0.5); }],
        remove: [0.1, 0.1, () => packet(0, 4, 0.01, 2500, 1500, 0.5)],
        end: [0.32, 0.14, () => { low(0, 180, 0.7, 0.045); edge(0, 1700, 0.55); packet(0.02, 14, 0.012, 1700, 3900, 0.28); dot(0.19, 990, 0.035, 0.22); }],
    };
    const STYLES = { clean: { name: 'CLEAN', set: CLEAN }, dry: { name: 'DRY', set: DRY, gain: 1.5 }, data: { name: 'DATA', set: DATA, gain: 1.2 } };
    function make(style, id, rate) {
        sr = rate || 44100; const St = STYLES[style], [len, peak, f] = St.set[id], n = Math.ceil(len * sr); L = new Float32Array(n); R = new Float32Array(n); seed = 7 + id.length * 131 + id.charCodeAt(0) * 17; f();
        let m = 0, dl = 0, dr = 0, pl = 0, pr = 0; for (let i = 0; i < n; i++) { const a = L[i], b = R[i]; dl = a - pl + 0.997 * dl; dr = b - pr + 0.997 * dr; pl = a; pr = b; L[i] = Math.tanh(dl * 1.15); R[i] = Math.tanh(dr * 1.15); m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); }
        const g = peak * (St.gain || 1) / (m || 1), out = Math.min(n, Math.round(0.012 * sr)); for (let i = 0; i < n; i++) { const e = i > n - out ? (n - i) / out : 1; L[i] *= g * e; R[i] *= g * e; } return { L, R };
    }
    return { make, styles: Object.keys(STYLES), name: s => STYLES[s].name, ids: Object.keys(CLEAN), sets: STYLES };
})();
if (typeof module !== 'undefined') module.exports = SFX;
