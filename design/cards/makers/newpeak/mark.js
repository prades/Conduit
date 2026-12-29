// Newpeak's mark: a flat triangle in horizontal stripes, thinner toward its base (a canvas painter; design/shop/packs/packs.js draws the pack with it)
const npBars = (hs, g) => { const k = 1 / (hs.reduce((a, b) => a + b) + g.reduce((a, b) => a + b)), o = []; let y = 0; hs.forEach((h, i) => { o.push([y, y + h * k]); y += (h + (g[i] || 0)) * k; }); return o; };
const NP_BIG = npBars([12, 7, 5.4, 4, 2.8, 1.8], [1.7, 1.9, 2.1, 2.3, 2.5]);
const npTri = (x, cx, y0, w, h, c, bars) => { x.fillStyle = c; for (const [a, b] of bars || NP_BIG) { x.beginPath(); x.moveTo(cx - w / 2 * a, y0 + h * a); x.lineTo(cx + w / 2 * a, y0 + h * a); x.lineTo(cx + w / 2 * b, y0 + h * b); x.lineTo(cx - w / 2 * b, y0 + h * b); x.fill(); } };
