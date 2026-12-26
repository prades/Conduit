// GOLEM'S CARD TEXTURE, BAKED AS REAL STONE (the owner, 2026-12-25, of the drawn stonework before it: "give it more real texture. Dude, it looks like a cartoon"; what it is of, the owner's too:
// "ancient brick, like big giant bricks put together irregularly, like Machu Picchu [...] ancient relics"). Not a photograph: a relief made here and lit. Giant blocks notched into each other with
// no mortar (each its own height, tilt and stone), their edges swollen and chipped; hammer pits, grain, cracks and three worn carvings cut into the relief; then one low sun from the upper left with
// cast shadows, the dark of the joints, weather stains, lichen and moss.
//   node design/cards/golem/bake_stone.js [out-dir]     writes stone.jpg (450 x 630) here and js/golemstone.js (the same as text: js/cardart.js lays it).
// With an out-dir it is a draft: stone.jpg and stone.png (900 x 1260) there, the game's file left alone. ImageMagick's convert makes the pictures.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = process.argv[2] || __dirname, S = 3, W = 300, H = 420, PW = W * S, PH = H * S, N = PW * PH;
let seed = 23; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, R = (a, b) => a + rnd() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ── the wall: the courses' joints, the stepped lines between them, a block's corners ──
const ROWS = 7, rows = [], lines = [];
for (let k = 0; k < ROWS; k++) { const J = []; let x = R(-60, -20); while (x < 440) { let q = x; if (k) for (const o of rows[k - 1]) if (Math.abs(o[1] - q) < 16) q = o[1] + (q < o[1] ? -18 : 18); J.push([q, q + R(-11, 11)]); x = q + (rnd() < .24 ? R(40, 56) : R(74, 124)); } rows.push(J); }
for (let k = 0, y = -26; k <= ROWS; k++) {
    const P = []; let lv = 0, x = -90; while (x < 560) { const e = x + R(52, 104), n = R(-15, 15); P.push([x, y + lv]); P.push([e - 2.5, y + lv + R(-3, 3)]); lv = Math.abs(n - lv) < 7 ? lv + (n < lv ? -10 : 10) : n; x = e + 2.5; }
    const at = q => { for (let i = 1; i < P.length; i++) if (P[i][0] >= q) { const a = P[i - 1], b = P[i], t = (q - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * t; } return y; };
    const add = q => { P.push([q, at(q)]); P.sort((a, b) => a[0] - b[0]); }; if (k < ROWS) rows[k].forEach(o => add(o[0])); if (k) rows[k - 1].forEach(o => add(o[1]));
    lines.push(P); y += R(60, 84);
}
const blocks = [];
for (let k = 0; k < ROWS; k++) for (let i = 0; i + 1 < rows[k].length; i++) {
    const a = rows[k][i], b = rows[k][i + 1], top = lines[k].filter(v => v[0] >= a[0] - .01 && v[0] <= b[0] + .01), bot = lines[k + 1].filter(v => v[0] >= a[1] - .01 && v[0] <= b[1] + .01).reverse(), p = top.concat(bot);
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), it = Math.max(...top.map(v => v[1])), ib = Math.min(...bot.map(v => v[1]));
    if (x1 < -8 || x0 > W + 8 || y1 < -8 || y0 > H + 8) continue;
    blocks.push({ p, x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (it + ib) / 2, ih: ib - it, up: R(-1.6, 1.6), tx: R(-.022, .022), ty: R(-.03, .018), tone: R(.7, 1.12), hue: rnd(), swell: R(6.5, 10.5) });
}

// ── noise ──
const PERM = new Uint8Array(512); { const q = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } for (let i = 0; i < 512; i++) PERM[i] = q[i & 255]; }
const GX = new Float32Array(256), GY = new Float32Array(256); for (let i = 0; i < 256; i++) { const a = rnd() * 6.28318; GX[i] = Math.cos(a); GY[i] = Math.sin(a); }
function noise(x, y) { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), h = (a, b) => PERM[PERM[a & 255] + (b & 255)];
    const g = (i, dx, dy) => GX[i] * dx + GY[i] * dy, a = g(h(X, Y), fx, fy), b = g(h(X + 1, Y), fx - 1, fy), c = g(h(X, Y + 1), fx, fy - 1), d = g(h(X + 1, Y + 1), fx - 1, fy - 1); return 1.45 * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v); }
const fbm = (x, y, o) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 5.7; a *= .5; } return s / t; };
// pits: a round dent in some of a grid's cells, each its own size; what is left of its depth at a point
const pits = (x, y, sc, share, r0, r1, salt) => { const gx = Math.floor(x / sc), gy = Math.floor(y / sc); let d = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, h = PERM[PERM[(cx + salt) & 255] + (cy & 255)], h2 = PERM[(h + 71) & 255], h3 = PERM[(h2 + 13) & 255], h4 = PERM[(h3 + 29) & 255]; if (h / 255 > share) continue; const r = r0 + (r1 - r0) * h4 / 255, q = Math.hypot(x - (cx + h2 / 255) * sc, (y - (cy + h3 / 255) * sc) * 1.15) / r; if (q < 1) d = Math.max(d, (1 - q * q) * r / r1); } return d; };

// ── the cracks and the carvings, as lines ──
const segD = (x, y, L) => { let m = 1e9; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); if (d < m) m = d; } return m; };
const carve = [(x, y, r) => { const L = []; for (let t = 0; t <= 15; t += .3) { const q = r * (.1 + t / 16.6); L.push([x + q * Math.cos(t), y + q * Math.sin(t)]); } return [L]; },
    (x, y, r) => { const u = r * .42, L = [[-2.5, 2], [-2.5, 1], [-1.5, 1], [-1.5, 0], [-.5, 0], [-.5, -1], [2.1, -1], [2.1, 1.6], [.5, 1.6], [.5, .3], [1.2, .3]]; return [L.map(v => [x + v[0] * u, y + v[1] * u - .3 * u])]; },
    (x, y, r) => { const w = r * .52, h = r * .36, X = x - r * 1.45, L = [[X, y + h]]; for (let n = 1; n <= 5; n++) L.push([X + n * w, y + (n % 2 ? -h : h)]); const e = X + 5 * w, f = y - h, k = r * .3; return [L, [[e, f], [e + k, f - k], [e + 2 * k, f], [e + k, f + k], [e, f]]]; }];
[[80, 105], [225, 185], [110, 330]].forEach((w, n) => { const b = blocks.filter(b => !b.carved && b.x1 - b.x0 > 60 && b.ih > 32 && b.cx > 36 && b.cx < 264).sort((p, q) => Math.hypot(p.cx - w[0], p.cy - w[1]) - Math.hypot(q.cx - w[0], q.cy - w[1]))[0]; b.carved = carve[n](b.cx, b.cy, Math.min(21, b.ih * .4)); });
for (const b of blocks) if (!b.carved && rnd() < .3) { let x = R(b.x0 + 14, b.x1 - 14), y = b.y0; const L = [[x, y]], n = 5 + Math.floor(rnd() * 5), lean = R(-3, 3); for (let i = 0; i < n; i++) { x += lean + R(-6, 6); y += (b.y1 - b.y0) * R(.07, .16); L.push([x, y]); } b.crack = L; }

// ── the relief (in the wall's own units), and which block each point is ──
const h = new Float32Array(N), id = new Int16Array(N).fill(-1), edge = new Float32Array(N), cr = new Float32Array(N);
for (let i = 0; i < N; i++) h[i] = -5;
blocks.forEach((b, n) => {
    const p = b.p, m = p.length, X0 = clamp(Math.floor((b.x0 - 3) * S), 0, PW), X1 = clamp(Math.ceil((b.x1 + 3) * S), 0, PW), Y0 = clamp(Math.floor((b.y0 - 3) * S), 0, PH), Y1 = clamp(Math.ceil((b.y1 + 3) * S), 0, PH);
    for (let py = Y0; py < Y1; py++) for (let px = X0; px < X1; px++) {
        const x = px / S, y = py / S, wx = x + 1.5 * noise(x / 13, y / 13) + .5 * noise(x / 3.4 + 9, y / 3.4), wy = y + 1.5 * noise(x / 13 + 40, y / 13) + .5 * noise(x / 3.4, y / 3.4 + 31);   // (the joints wander: no line is ruled)
        let ins = false, s = 0; for (let i = 0, j = m - 1; i < m; j = i++) { const a = p[j], c = p[i]; if ((c[1] > wy) !== (a[1] > wy) && wx < (a[0] - c[0]) * (wy - c[1]) / (a[1] - c[1]) + c[0]) ins = !ins; const dx = c[0] - a[0], dy = c[1] - a[1], t = clamp(((wx - a[0]) * dx + (wy - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(wx - a[0] - dx * t, wy - a[1] - dy * t); s += Math.exp(-d / 1.7); }
        if (!ins) continue; const k = py * PW + px; let d = Math.max(0, -1.7 * Math.log(s)) - .35;   // (every side's distance melted together, so a corner is round)
        d -= 2.6 * Math.max(0, fbm(x / 8 + n * 7, y / 8, 3) - .12); if (d <= 0) continue;                                                     // (its edge chipped here and there)
        let z = b.up + b.tx * (x - b.cx) + b.ty * (y - b.cy) + b.swell * (1 - Math.exp(-d / 6.8));
        z += 5 * fbm(x / 36 + n * 3.1, y / 36, 2) + 2.1 * fbm(x / 13 + n, y / 13, 2) - 1.1 * Math.max(0, .35 - 2 * Math.abs(noise(x / 17 + n * 5, y / 12))) + (.5 + .5 * sm(-.2, .3, noise(x / 30 + 60, y / 30))) * (.5 * fbm(x / 4.6, y / 4.6 + n, 2) + .15 * noise(x / 1.5, y / 1.5) + .12 * noise(x / .72, y / .72));   // (some of a face worn smooth, some left rough)
        z -= .6 * pits(x, y, 7, .3, .7, 2.2, 3) + 2.4 * pits(x, y, 26, .4, 3, 8.5, 90) + .35 * pits(x, y, 2.6, .3, .35, .9, 40);
        if (b.crack) { const q = segD(x + 1.4 * noise(x / 4, y / 4), y + 1.4 * noise(x / 4 + 7, y / 4), b.crack), w = .45 + .3 * noise(x / 9, y / 9 + 3); z -= 2 * Math.exp(-(q * q) / (w * w)); cr[k] = Math.exp(-q / .7); }
        if (b.carved) { let q = 1e9; for (const L of b.carved) q = Math.min(q, segD(x + .35 * noise(x / 3, y / 3), y + .35 * noise(x / 3 + 5, y / 3), L)); const worn = clamp(.8 + .75 * fbm(x / 10 + 50, y / 10, 2), .3, 1); z -= 2 * worn * (1 - sm(.5, 1.9, q)); cr[k] = Math.max(cr[k], .5 * worn * (1 - sm(.4, 1.5, q))); }
        h[k] = z; id[k] = n; edge[k] = d;
    }
});

// ── the light ──
const blur = (src, r) => { let a = src, b = new Float32Array(N); for (let pass = 0; pass < 2; pass++) { const c = new Float32Array(N), w = 2 * r + 1;
    for (let y = 0; y < PH; y++) { let s = 0; const o = y * PW; for (let i = -r; i <= r; i++) s += a[o + clamp(i, 0, PW - 1)]; for (let x = 0; x < PW; x++) { b[o + x] = s / w; s += a[o + Math.min(PW - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < PW; x++) { let s = 0; for (let i = -r; i <= r; i++) s += b[clamp(i, 0, PH - 1) * PW + x]; for (let y = 0; y < PH; y++) { c[y * PW + x] = s / w; s += b[Math.min(PH - 1, y + r + 1) * PW + x] - b[Math.max(0, y - r) * PW + x]; } } a = c; } return a; };
const near = blur(h, 5), wide = blur(h, 20), LX = -.58, LY = -.66, LZ = .44, LL = Math.hypot(LX, LY), TAN = LZ / LL, out = Buffer.alloc(N * 3), mix = (a, b, t) => a + (b - a) * t;
const STONE = [[.33, .315, .285], [.35, .315, .265], [.295, .295, .28], [.34, .325, .30]];
for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
    const k = py * PW + px, x = px / S, y = py / S, z = h[k], gx = (h[py * PW + Math.min(PW - 1, px + 1)] - h[py * PW + Math.max(0, px - 1)]) * S / 2, gy = (h[Math.min(PH - 1, py + 1) * PW + px] - h[Math.max(0, py - 1) * PW + px]) * S / 2, nl = Math.hypot(gx, gy, 1);
    const dif = Math.max(0, (-gx * LX - gy * LY + LZ) / nl / Math.hypot(LX, LY, LZ)); let sh = 1; for (let t = .7; t < 13; t *= 1.28) { const qx = Math.round((x + LX / LL * t) * S), qy = Math.round((y + LY / LL * t) * S); if (qx < 0 || qy < 0 || qx >= PW || qy >= PH) break; sh = Math.min(sh, 1 - clamp((h[qy * PW + qx] - z - t * TAN) / (.25 + t * .16), 0, 1)); }
    const ao = clamp(1 + .2 * (z - near[k]), .25, 1.18) * clamp(1 + .1 * (z - wide[k]), .22, 1.2), b = blocks[id[k]];
    let c = b ? STONE[Math.floor(b.hue * 3.999)].map(v => v * b.tone) : [.06, .055, .05];
    if (b) {
        const spk = noise(x / .55, y / .55), big = fbm(x / 26 + 3, y / 26, 4), stain = clamp(fbm(x / 9, y / 55 + 20, 4) * 2.4 + .05, 0, 1) * sm(-.25, .3, noise(x / 60 + 8, y / 60)), damp = sm(12, 0, edge[k]) * .42; let f = 1 + .5 * big + .13 * spk + (spk > .55 ? .2 : 0); f *= Math.max(.12, 1 - .55 * stain - damp - .5 * cr[k]); c = c.map(v => v * f);
        const li = sm(.1, .2, fbm(x / 17 + 70, y / 17 + 12, 5)) * (.6 + .5 * noise(x / 1.3, y / 1.3)) * .72, lc = noise(x / 40 + 4, y / 40) > .05 ? [.43, .40, .25] : [.40, .43, .36]; c = c.map((v, i) => mix(v, lc[i], clamp(li, 0, .62)));   // (lichen, in crusts)
        const mo = sm(5, .5, edge[k]) * sm(.02, .3, fbm(x / 24 + 90, y / 24 + 7, 3) + .12) * .8; c = c.map((v, i) => mix(v, [.15, .185, .08][i], clamp(mo, 0, .8)));                                                                              // (moss, creeping from the joints)
    } else if (fbm(x / 24 + 90, y / 24 + 7, 3) > -.05) c = [.07, .085, .035];
    const sun = 2 * dif * sh, sky = .3 * ao;
    for (let i = 0; i < 3; i++) { let v = c[i] * (sun * [1.07, 1, .87][i] * (.55 + .45 * ao) + sky * [.88, .96, 1.1][i]); v = v / (1 + .35 * v) * 1.12; out[k * 3 + i] = clamp(Math.round(255 * Math.pow(clamp(v, 0, 1), 1 / 2.2)), 0, 255); }
}
fs.mkdirSync(OUT, { recursive: true }); const ppm = path.join(OUT, 'stone.ppm'), jpg = path.join(OUT, 'stone.jpg'), draft = !!process.argv[2]; fs.writeFileSync(ppm, Buffer.concat([Buffer.from('P6\n' + PW + ' ' + PH + '\n255\n'), out]));
if (draft) execFileSync('convert', [ppm, path.join(OUT, 'stone.png')]);
execFileSync('convert', [ppm, '-filter', 'Lanczos', '-resize', '450x630!', '-unsharp', '0x0.7+0.6+0', '-strip', '-interlace', 'Plane', '-sampling-factor', '4:2:0', '-quality', '66', jpg]); fs.unlinkSync(ppm);
if (!draft) fs.writeFileSync(path.join(__dirname, '..', '..', '..', 'js', 'golemstone.js'), '// GOLEM\'S STONE: the species\' card texture as a baked picture (450 x 630, JPEG as text, so js/cardart.js can lay it inside a card\'s one drawing). Written by design/cards/golem/bake_stone.js; do not edit by hand.\n'
    + 'const GOLEM_STONE = "data:image/jpeg;base64,' + fs.readFileSync(jpg).toString('base64') + '";\n');
console.log('stone.jpg', Math.round(fs.statSync(jpg).size / 1024) + ' KB', blocks.length + ' blocks', draft ? '(a draft)' : '-> js/golemstone.js');
