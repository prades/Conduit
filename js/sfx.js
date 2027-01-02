// THE SOUNDS OF THE MENUS, THE CARDS, ATTACKS LANDING AND ULTIMATES (the owner, 2026-12-28: "can you make some cool sound effects for the menu and selecting and modifying cards?"; docs/UI-STYLE.md "Sounds"). The game's first sounds.
// Picked by ear in five rounds (design/sfx/): "Down click and the pips", "a coin going in a slot machine", "a track being selected out of a disk player", "Disc booting sound"; then "Very good".
// The down tick is for buttons and menus, the pips for a card in hand, the coin for energy, the disc player for a card locked on, the slot's reels for END TURN, the disc booting for a battle beginning.
// Which coin, disc and boot of the six each (1, 7, 14), and their places, are the agent's: PROVISIONAL.
// Every sound is made by this code: no files, no downloads. Each is worked out once, after the first touch, and kept; nothing runs each frame. Quiet by design (about -36 to -31 dB in its loudest 50 ms).
// SETTINGS has SOUNDS: ON / OFF (MUSIC, js/music.js, has its own), kept on the device. Silent: the website's background, the catalog's stage, the tests, and where the browser has no Web Audio. On an iPad the page may only sound after a
// touch, plays along with the player's own music and is quiet in silent mode.
// sfx(id): play one now. sfxTap(): a press of a thing that is no button (the card sheet's and the command center's). A press plays the tick only when nothing else spoke for it, and says whether a menu
// came up or went.
const SFX_KEY = "conduit_fp_sound";
let sfxOn = true, _sfxAc = null, _sfxOut = null, _sfxN = 0, _sfxPre = 0, _sfxWait = false, _sfxAt = {};
const _sfxBank = {};
try { sfxOn = localStorage.getItem(SFX_KEY) !== "off"; } catch (e) {}
const SFX_MAKE = (() => {
    const TAU = Math.PI * 2; let sr = 44100, B = null, seed = 1;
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
    // [how loud its loudest 50 ms is, dB; what is played; its name on the board it was picked from, design/sfx/set.js: its grain is the same; its highest peak]
    // thud: a weight landing: a pitch that drops at once, f to f1, no ring. snap: a hard edge, all of it in a few ms. grit: n grains of broken noise, spread over ms, thinning out
    const thud = (t, f, f1, ms, a) => { const n = at(ms), o = at(t), e = at(1.5); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (f1 + (f - f1) * Math.pow(1 - u, 5)) / sr; const s = Math.sin(TAU * p); add(o + i, (s + 0.25 * s * s * s) * a * Math.min(1, i / e) * (1 - u) * (1 - u)); } };
    const snap = (t, a, hi) => { hiss(t, 1800, hi || 8200, 6, a, 0.08); hiss(t + 2, 700, 3200, 14, a * 0.6, 0.06); };
    const grit = (t, n, ms, a, lo, hi) => { for (let i = 0; i < n; i++) { const u = (i + 0.4 * Math.abs(rnd())) / n; hiss(t + ms * u * u, lo || 700, hi || 4200, 5 + 5 * Math.abs(rnd()), a * (1 - 0.7 * u), 0.1); } };
    const slam = (t, a) => { a *= 0.5; thud(t, 360, 88, 170, a); clunk(t + 1, a * 0.9, 300); snap(t, a, 6400); hiss(t, 260, 1500, 120, a * 0.8, 0.05, 180, 600); };   // the blow every one of the twelve opens with
    // fall: a machine losing its power: its whole buzz dropping, f to f1, duller and quieter as it slows (c: how late it gives out). hum: a transformer's: a low pitch and the four above it, beating, dying away
    const fall = (t, f, f1, ms, a, c) => { const n = at(ms), o = at(t), e = at(10); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += f * Math.pow(f1 / f, Math.pow(u, c || 1.5)) / sr; let v = 0; for (let k = 1; k < 10; k++) v += Math.sin(TAU * p * k + k) / Math.pow(k, 1 + 1.3 * u); add(o + i, v * 0.5 * a * Math.min(1, i / e) * Math.pow(1 - u, 0.8) * (1 - 0.3 * u * (0.5 + 0.5 * Math.sin(TAU * p / 4)))); } };
    const hum = (t, f, f1, ms, a) => { const n = at(ms), o = at(t), e = at(60); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += f * Math.pow(f1 / f, u) / sr; let v = 0; for (let k = 1; k < 6; k++) v += Math.sin(TAU * p * k * (1 + 0.0035 * (k % 2)) + k) * [0.5, 1, 0.55, 0.5, 0.2][k - 1]; add(o + i, v * 0.5 * a * Math.min(1, i / e) * Math.pow(1 - u, 1.6)); } };
    const S = {
        tap: [-36, () => tone(0, 4200, 9, 1, 700)],   // a button
        tab: [-36, () => tone(0, 5200, 8, 1, 1100)],   // another tab
        open: [-34, () => { tone(0, 4200, 9, 1, 700); tone(28, 1050, 14, 0.55); }],   // a menu up
        close: [-35, () => { tone(0, 3200, 9, 1, 520); tone(26, 520, 18, 0.55); }],   // a menu shut
        deny: [-33, () => { tone(0, 300, 26, 1); tone(62, 300, 26, 1); }],   // not allowed
        select: [-35, () => tone(0, 1050, 14, 1)],   // a card risen
        lower: [-36, () => tone(0, 520, 20, 1)],   // a card put down
        lift: [-35, () => { tone(0, 1050, 12, 0.8); tone(22, 2300, 9, 1); }],   // a card picked up
        over: [-38, () => tone(0, 2300, 9, 1)],   // held over what it can go on
        back: [-36, () => { tone(0, 1050, 12, 0.8); tone(24, 520, 18, 1); }],   // let go over nothing
        undo: [-34, () => { tone(0, 1250, 14, 0.8); tone(30, 880, 20, 1); }],   // taken back
        energy: [-32, () => { clink(0, 0.9); hiss(14, 2600, 7500, 34, 0.22, 0.5); clunk(66, 0.8, 330); }, 'coin1'],   // a coin into a slot: energy put on, or into the bank
        modify: [-32, () => { motor(0, 640, 1180, 46, 0.4); hiss(70, 1500, 5200, 4, 1); tone(72, 1050, 16, 0.55); }, 'disc1'],   // a disc player finding its track: a card locked on
        // THE BANNED CAVE (js/bannedcave.js; the owner, 2027-01-02, of the dark crystal's voice: "Static only"): static1 to 3, a radio between stations, one a word; what opens the old scrap: a ball rolling, the heap bursting, sliding apart, a snip; the lights going out (the agent's: PROVISIONAL)
        static1: [-33, () => { for (let i = 0; i < 5; i++) hiss(i * 21, 500 + 260 * Math.abs(rnd()), 1900 + 900 * Math.abs(rnd()), 17, 0.5 + 0.5 * Math.abs(rnd()), 0.5); grit(0, 7, 110, 0.5, 1800, 7000); }],
        static2: [-33, () => { hiss(0, 380, 1300, 70, 0.7, 0.3, 900, 3200); for (let i = 0; i < 3; i++) hiss(78 + i * 17, 1200, 4800, 11, 0.6 * Math.abs(rnd()) + 0.3, 0.3); grit(20, 6, 100, 0.45, 2200, 8000); }],
        static3: [-33, () => { hiss(0, 900, 3600, 46, 0.6, 0.5, 420, 1500); hiss(58, 340, 1100, 62, 0.8, 0.35, 620, 2100); grit(0, 9, 128, 0.5, 1500, 6500); }],
        caveroll: [-31, () => { for (let i = 0; i < 9; i++) { const t = 400 * Math.pow(i / 9, 0.7); thud(t, 120, 62, 60, 0.35 + i * 0.06); rattle(t + 6, 0.12 + i * 0.02, 0.6); } hiss(0, 120, 520, 400, 0.4, 0.8, 200, 900); }],
        scrapfall: [-27, () => { slam(0, 1); for (let i = 0; i < 11; i++) { const t = 40 + 620 * Math.pow(i / 11, 1.3) + 20 * Math.abs(rnd()); clunk(t, 0.55 * (1 - i / 14), 240 + 260 * Math.abs(rnd())); clink(t + 3, 0.3 * (1 - i / 13), 0.45 + 0.3 * Math.abs(rnd()), 24); } grit(30, 22, 700, 0.35, 500, 3600); }],
        scrapslide: [-31, () => { hiss(0, 260, 1700, 640, 0.5, 0.3, 190, 900); for (let i = 0; i < 9; i++) { const t = 30 + i * 68 + 20 * Math.abs(rnd()); clunk(t, 0.3, 300 + 200 * Math.abs(rnd())); clink(t + 4, 0.16, 0.5, 20); } thud(640, 190, 70, 130, 0.7); }],
        snip: [-29, () => { hiss(0, 3000, 9000, 22, 0.45, 0.8); snap(22, 1, 9000); clink(24, 0.6, 0.7, 18); clunk(70, 0.5, 330); clink(150, 0.25, 0.5, 20); }],
        caveout: [-29, () => { clunk(0, 1, 190); thud(2, 220, 60, 150, 0.8); fall(20, 180, 32, 620, 0.5, 1.1); hiss(0, 900, 4200, 50, 0.4, 0.1); }],
        freeze: [-33, () => { hiss(0, 3200, 9500, 120, 0.2, 0.4, 6000, 12000); clink(70, 0.5, 1.25, 12); clink(118, 0.8, 0.9, 22); clunk(122, 0.35, 620); }],   // a card frosting over, then set in the ice (js/freeze.js; the agent's: PROVISIONAL)
        flaps: [-34, () => { for (let i = 0; i < 46; i++) { const u = i / 46, t = 780 * (1 - Math.pow(1 - u, 0.8)) + 9 * Math.abs(rnd()); hiss(t, 1300, 5200, 5, 0.4 + 0.4 * Math.abs(rnd())); tone(t, 620 + 160 * rnd(), 7, 0.22); } clunk(806, 0.55, 420); }],   // an old station's flip board: its flaps falling over, slower to the last (js/flipboard.js; the agent's: PROVISIONAL)
        end: [-31, () => { for (let i = 0; i < 9; i++) hiss(i * 17, 1500, 5200, 4, 0.34); for (const [t, f] of [[160, 380], [232, 340], [312, 280]]) { hiss(t, 1300, 4600, 4, 0.7); clunk(t + 2, 0.8, f); } }, 'coin6'],   // slot reels stopping: END TURN
        boot: [-31, () => { motor(0, 200, 250, 170, 0.26); clunk(176, 1, 240); spin(230, 420, 0.22); seek(690, 2, 38, 0.42); seek(820, 4, 30, 0.42, 230); tone(1010, 880, 20, 0.6); tone(1050, 1250, 22, 0.7); }, 'boot2'],   // a disc booting: a battle begins
        // an attack landing, one sound a damage type (the owner's eight of twenty-four, design/sfx/hits.js: "1691013172123", so 1, 6, 9, 10, 13, 17, 21, 23)
        slashing: [-28, () => { hiss(0, 2200, 6000, 46, 0.7, 0.7, 4200, 11000); snap(44, 1); clunk(50, 0.5, 420); }, 'slash1', 0.32],   // a paper cutter
        piercing: [-28, () => { hiss(0, 1000, 4200, 22, 0.4, 0.8); thud(22, 420, 130, 40, 1); clink(22, 0.35, 0.62, 9); snap(22, 0.6); }, 'pierce3', 0.32],   // a rivet
        projectile: [-28, () => { snap(0, 0.7, 5600); thud(0, 330, 130, 44, 1); rattle(74, 0.6, 0.7); rattle(108, 0.4, 0.7); rattle(131, 0.25, 0.7); }, 'shot3', 0.32],   // a ball in the pocket
        crushing: [-26, () => { hiss(0, 700, 2600, 30, 0.25, 0.9); thud(30, 340, 105, 96, 1); clunk(31, 1, 300); snap(30, 1, 4600); hiss(84, 1400, 5600, 60, 0.13, 0.15, 900, 3600); }, 'crush1', 0.32],   // a stamping press
        earthquake: [-26, () => { thud(0, 270, 84, 170, 1); hiss(0, 240, 1100, 260, 1.1, 0.08, 160, 420); snap(0, 0.6, 2600); }, 'quake1', 0.32],   // the floor drops
        elemental: [-28, () => { snap(0, 0.9, 10500); thud(0, 330, 120, 52, 0.7); for (const t of [14, 31, 40, 63, 88, 97, 128]) motor(t, 118, 118, 8, 0.75); grit(10, 9, 140, 0.45, 3000, 10500); }, 'elem2', 0.32],   // a short circuit
        blocked: [-28, () => { clunk(0, 0.9, 460); clink(1, 0.55, 0.7, 15); clink(78, 0.25, 0.75, 10); clink(124, 0.12, 0.78, 8); }, 'block3', 0.32],   // a coin bounces off
        ko: [-27, () => { hiss(0, 2200, 7200, 380, 0.42, 0.03, 700, 1800); motor(0, 420, 64, 380, 0.3); seek(384, 2, 44, 0.45, 130); clunk(486, 1, 210); }, 'ko2', 0.32],   // a disc stops: knocked out
        // Ultimates (the owner's of eighteen, design/sfx/ults.js: "14, 17 three"; "14 yours, 17 enemy's")
        ready: [-32, () => { motor(0, 170, 760, 170, 0.36); hiss(176, 1800, 6000, 4, 0.8); tone(178, 1250, 26, 0.7); }, 'ready3', 0.42],   // fully charged: a follower has the energy for its Ultimate
        ult: [-24, () => { slam(0, 1.1); hiss(10, 360, 5200, 900, 0.95, 0.1, 160, 900); motor(10, 84, 62, 820, 0.26); }, 'ult8', 0.42],   // a launch: an Ultimate of yours
        ultfoe: [-24, () => { slam(0, 1.2); motor(110, 150, 420, 210, 0.36); rattle(326, 0.6, 0.6); motor(360, 420, 230, 150, 0.36); clunk(520, 1.1, 260); motor(570, 230, 90, 240, 0.34); clunk(816, 0.9, 200); }, 'ult11', 0.42],   // a robot arm: the enemy's
        // A BATTLE LOST (the owner, 2027-01-01, by question box: "Power going out", "A machine shutting down with a low hum. Fits the lab and the robots."): the breaker, everything winding down together, three banks of lights going out, the hum, and the last of it, a screen's picture closing to a dot. The take is the agent's of three (design/sfx/lost.js): PROVISIONAL
        lost: [-25, () => { snap(0, 0.6, 5200); clunk(2, 1.3, 280); fall(20, 196, 41, 1500, 0.5, 1.5); hiss(20, 420, 3600, 1300, 0.2, 0.02, 130, 380); for (const [t, f, a] of [[420, 330, 0.9], [760, 270, 0.8], [1120, 215, 0.75]]) { snap(t, a * 0.3, 4200); clunk(t + 2, a, f); } hum(900, 60, 50, 1300, 0.32); tone(1700, 1500, 120, 0.16, 110); clunk(1812, 0.55, 170); }, 'lost1', 0.42],
        // a pack opened (the owner's of eighteen, design/sfx/packs.js: "2 7 18")
        tear: [-32, () => { for (let i = 0; i < 7; i++) snap(i * 21 + 14 * Math.abs(rnd()), 0.35 + 0.4 * Math.abs(rnd()), 7600); hiss(150, 900, 5200, 180, 0.7, 0.75, 2200, 9500); snap(334, 1, 8200); }, 'tear2', 0.2],   // the foil: crinkle and pull
        flip: [-35, () => { hiss(0, 700, 3600, 120, 0.3, 0.8, 1300, 6400); snap(150, 1, 6200); }, 'flip1', 0.2],   // a card turned over: a card's snap, its face up 0.17 s in
        rare: [-28, () => { clink(0, 0.5, 0.6, 12); hiss(30, 1600, 5200, 230, 0.16, 0.7); for (let i = 0; i < 5; i++) rattle(70 + i * 44, 0.35, 0.6); clunk(300, 1.6, 240); clink(300 + 2, 0.7, 0.5, 14); tone(300 + 120, 1250, 20, 0.6); tone(300 + 186, 1250, 20, 0.6); tone(300 + 252, 1650, 26, 0.7); }, 'rare6', 0.34],   // the last card, PRECISION or better: a coin of its own, landing 0.3 s in with its light
    };
    const loud = b => { const w = Math.round(sr * 0.05); let m = 0; for (let i = 0; i < b.length; i += w >> 3) { let e = 0; for (let j = i; j < Math.min(b.length, i + w); j++) e += b[j] * b[j]; m = Math.max(m, Math.sqrt(e / w)); } return m; };
    const make = (id, rate) => { sr = rate || 44100; seed = 91; for (const c of S[id][2] || id) seed = seed * 31 % 99991 + c.charCodeAt(0); B = new Float32Array(Math.round(sr * (id === "boot" ? 1.3 : id === "lost" ? 2.4 : 1))); S[id][1](); let p = 0, last = 0; for (const v of B) p = Math.max(p, Math.abs(v)); const k = Math.min(Math.pow(10, S[id][0] / 20) / loud(B), (S[id][3] || 0.16) / p); for (let i = 0; i < B.length; i++) { B[i] *= k; if (Math.abs(B[i]) > 0.0004) last = i; } const out = B.slice(0, last + 64); B = null; return out; };
    return { make, ids: Object.keys(S), loud: b => loud(b) };
})();
function sfxQuiet() { return !sfxOn || (typeof attractOn === "function" && attractOn()) || (typeof showcaseOn === "function" && showcaseOn()); }
function _sfxWake() {   // from a touch: the sound woken (or woken again: an iPad stops it when the page is left)
    if (sfxQuiet() || typeof window === "undefined") return null; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    try {
        if (!_sfxAc) { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) {}   // (the player's own music plays on)
            _sfxAc = new A(); _sfxOut = _sfxAc.createGain(); _sfxOut.connect(_sfxAc.destination); let i = 0; const next = () => { if (i < SFX_MAKE.ids.length) { _sfxBuf(SFX_MAKE.ids[i++]); setTimeout(next, 30); } }; setTimeout(next, 200); }   // (made one at a time, out of the way)
        if (_sfxAc.state !== "running") { const r = _sfxAc.resume(); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { _sfxAc = null; } return _sfxAc;
}
function _sfxBuf(id) { if (_sfxBank[id]) return _sfxBank[id]; try { const d = SFX_MAKE.make(id, _sfxAc.sampleRate), b = _sfxAc.createBuffer(1, d.length, _sfxAc.sampleRate); b.getChannelData(0).set(d); return _sfxBank[id] = b; } catch (e) { return null; } }
function sfx(id, k, wait) {   // true when it sounded. k: how loud, 1 whole; wait: ms from now (a blow's: a press's own tick is not kept back by them)
    if (!id || !SFX_MAKE.ids.includes(id)) return false; if (k === undefined) _sfxN++; if (sfxQuiet() || !_sfxAc || _sfxAc.state !== "running") return false;
    const now = _sfxAc.currentTime; if (now - (_sfxAt[id] || -1) < 0.045) return false; _sfxAt[id] = now;   // (never the same one twice at once)
    const b = _sfxBuf(id); if (!b) return false; try { _sfxOut.gain.value = _sfxOverMusic() ? SFX_OVER : 1; const s = _sfxAc.createBufferSource(); s.buffer = b; if (k > 0 && k < 1) { const g = _sfxAc.createGain(); g.gain.value = k; g.connect(_sfxOut); s.connect(g); } else s.connect(_sfxOut); s.start(wait > 0 ? now + wait / 1000 : 0); return true; } catch (e) { return false; }
}
// over the music they are a little louder, to be heard through it: measured, the walking music has about -31 dB above 800 Hz and a battle's -27 to -34, where these sounds are (the agent's: PROVISIONAL)
const SFX_OVER = 1.8;
function _sfxOverMusic() { return typeof _mu !== "undefined" && !!_mu.on && !!_mu.ctx && _mu.ctx.state === "running" && _mu.mode !== "off"; }
function sfxToggle() { sfxOn = !sfxOn; try { localStorage.setItem(SFX_KEY, sfxOn ? "on" : "off"); } catch (e) {} if (sfxOn) _sfxWake(); return sfxOn; }
function _sfxMenus() {   // how many menus are up
    let n = 0; const y = v => { if (v) n++; };
    y(typeof cardsPanelOpen !== "undefined" && cardsPanelOpen); y(typeof ccOpenTab !== "undefined" && ccOpenTab); y(typeof settingsPanelOpen !== "undefined" && settingsPanelOpen); y(typeof invPanelOpen !== "undefined" && invPanelOpen); y(typeof infoPanelOpen !== "undefined" && infoPanelOpen);
    y(typeof armoryPanelOpen !== "undefined" && armoryPanelOpen); y(typeof crystalMenuOpen !== "undefined" && crystalMenuOpen); y(typeof _uniPop !== "undefined" && _uniPop); y(typeof _uniFoePop !== "undefined" && _uniFoePop); return n;
}
function _sfxAfter(plain) {   // once the press has been dealt with: what it did, unless something spoke for it
    if (_sfxWait) { if (plain) _sfxWait = plain; return; } _sfxWait = plain || "none"; const n = _sfxN, pre = _sfxPre;
    setTimeout(() => { const p = _sfxWait; _sfxWait = false; if (_sfxN !== n) return; const m = _sfxMenus(); sfx(m > pre ? "open" : m < pre ? "close" : p === "none" ? null : p); }, 0);
}
// AN ATTACK LANDS (js/helpers.js applyDamage; the owner, 2026-12-28: "Do the sounds for attacks landing next"), in a card battle, either side's: its damage type's sound; one a block or a shield stopped, the
// coin bouncing off, whatever its type; and one that is knocked out, the disc stopping a moment after the blow. What has no attacker (burning, poison, bleeding, a pool) is silent, its knock out is not.
// Many at once are one: the same sound again within `gap` ms is not made, and within `run` ms (a flurry's blows, a beam's) it is softer. THE AGENT'S, PROVISIONAL.
const SFX_HIT = { gap: 120, run: 300, soft: 0.6, ko: 210 };
const _sfxHitAt = {}, SFX_WHOLE = { ko: 1, ready: 1, ult: 1, ultfoe: 1 };   // (never the softer of a flurry)
function _sfxBlow(id, wait) {
    if (sfxQuiet() || !_sfxAc || typeof cardBattleActive !== "function" || !cardBattleActive()) return false; const now = _sfxAc.currentTime * 1000, d = now - (_sfxHitAt[id] === undefined ? -1e9 : _sfxHitAt[id]);
    if (d < SFX_HIT.gap) return false; _sfxHitAt[id] = now; return sfx(id, d < SFX_HIT.run && !SFX_WHOLE[id] ? SFX_HIT.soft : 1, wait);
}
function sfxHit(source, element, hit) { let t = hit && hit.type ? hit.type : null; if (!t && hit && hit.which && source && source.isFollower && typeof dmgFormType === "function") t = dmgFormType(source, hit.which); return _sfxBlow(SFX_MAKE.ids.includes(t) ? t : element && element !== "none" ? "elemental" : "crushing"); }
function sfxStopped() { return _sfxBlow("blocked"); }
function sfxKo() { return _sfxBlow("ko", SFX_HIT.ko); }
// ULTIMATES (the owner, 2026-12-28: "Do the sounds for Ultimates next"): one strikes, yours the launch, the enemy's the robot arm (js/cardbattle.js, as it goes off: its first blow lands on the same frame for
// most forms); and a follower that now holds the energy for its own, while you plan, however it came (looked for whenever the battle's screen is due again, js/cardbattle.js _cbRefresh): once, till it has
// been spent or taken off it again. One ordered is still held ready, so taking the order back says nothing new. `ready`: ms after the energy's coin. THE AGENT'S, PROVISIONAL.
function sfxUlt(foe) { return _sfxBlow(foe ? "ultfoe" : "ult"); }
function sfxUltWatch() {
    if (_cb.playing || !_cb.turn || _cb.turn.who !== "you" || typeof cardBattleEnergyOn !== "function" || !cardBattleEnergyOn()) return; const was = _cb.ultHeard || (_cb.ultHeard = new Set());
    for (const f of _cbSquad()) { if (!f) continue; const n = f.dead ? 0 : cardBattleCost(f, "ult"), on = n > 0 && (_cbEnCount(f) >= n || _cb.orders.some(o => o.f === f && o.kind === "ult")); if (on === was.has(f)) continue; if (on) { was.add(f); _sfxBlow("ready", 220); } else was.delete(f); }
}
// A BATTLE LOST (js/cardbattle.js cardBattleEnd; the owner, 2027-01-01: "Power going out"): your last one down, or the battle given up. A little after, so a knock out is heard first; the battle's music fades out under it (js/music.js). `wait`: THE AGENT'S, PROVISIONAL.
function sfxLost() { return sfx("lost", 1, 260); }
// A PACK OPENED (js/packopen.js; the owner, 2026-12-28: "Do the sounds for opening packs next"): torn, once a pack, as the cut begins; each of its energy landing, the coin; a card turned; the last one, when
// it is PRECISION or better, its own in place of the turn's. SKIP, and a box's packs all at once, say none of it.
function sfxPack(id) { return sfx(id); }
function sfxTap() { _sfxAfter("tap"); }
if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("pointerdown", () => { _sfxPre = _sfxMenus(); _sfxWake(); }, true);
    window.addEventListener("pointerup", e => { _sfxWake(); if (e.target && e.target.tagName === "CANVAS") _sfxAfter(null); }, true);   // (the panels drawn on the canvas come and go on a finger's lift)
    window.addEventListener("click", e => { _sfxWake(); const t = e.target; if (!t || !t.closest || t.tagName === "CANVAS") return; const b = t.closest("button, [role=button], [role=tab], summary"); _sfxAfter(b && !b.disabled ? (b.getAttribute("role") === "tab" || /(^|[ -])tab( |$)/.test(typeof b.className === "string" ? b.className : "") ? "tab" : "tap") : null); }, true);
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", () => { try { if (_sfxAc && document.hidden && _sfxAc.state === "running") _sfxAc.suspend(); else if (_sfxAc && !document.hidden) _sfxAc.resume().catch(() => {}); } catch (e) {} });
}
