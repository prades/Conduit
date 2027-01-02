// NO REFUNDS, THE SALESMAN (the owner, 2027-01-02: "He's got like a rich guy with a lot of money type of sleaze", "Car sales man vibes"): his own polished self (polish.js) in gold and cash, cut out on
// clear ground for his introduction to the sponsors.   node sales.js <out dir> [pose]   -> <pose>.png, 900 wide, alpha
const M = require('./polish.js'), Q = require('./more.js'), { chromium, B, F, L, G, P, el, hold, backHair, knot, head, quiff, legs, torso, sleeve, svg, thing, canArm, thumbArm, K, YEL, YEL2, WHITE } = M, fs = require('fs'), path = require('path'), OUT = process.argv[2], ONLY = process.argv[3];
const GEM = (x, y, r, w = 6) => { P(`M${x} ${y - r} L${x + r * 0.76} ${y} L${x} ${y + r} L${x - r * 0.76} ${y}Z`, '#2fe0a0', () => { F(`M${x} ${y - r} L${x + r} ${y} L${x} ${y + r}Z`, '#0e9f74'); F(`M${x - r * 0.76} ${y} L${x} ${y - r} L${x} ${y - r * 0.3}Z`, '#b6ffe0'); }, w); };
// the chain: fat links round the neck, a medallion with a shard in it
const chain = () => { const pt = t => { const a = Math.PI * t; return [511 - Math.cos(a) * 118, 668 + Math.sin(a) * 92]; }; for (let i = 0; i <= 12; i++) { const [x, y] = pt(i / 12), a = 90 - (i / 12) * 180; G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-a).toFixed(0)})`, () => { P(el(0, 0, 19, 14), YEL, () => F(el(4, 7, 18, 8), YEL2), 6); F(el(-5, -5, 6, 3), WHITE); }); }
  P(el(511, 800, 50, 50), YEL, () => F('M511 740 H580 V860 H511Z', YEL2), 8); L(el(511, 800, 38, 38), 4, '#b8720a'); GEM(511, 800, 27, 5); };
// a fan of notes, a shard on each
const cash = at => G(at + ' translate(0 -26)', () => { for (const a of [-44, -22, 0, 22, 44]) G(`rotate(${a}) translate(0 -96)`, () => { P('M-38 -92 H38 V92 H-38Z', '#8fe89a', () => { F('M6 -92 H38 V92 H6Z', '#5cc476'); L('M-27 -80 H27 V80 H-27Z', 4, '#2c8a4c'); }, 7); P(el(0, -36, 20, 24), '#e9ffe6', null, 4); GEM(0, -36, 13, 4); }); });
const keys = at => G(at, () => { L(el(0, -60, 34, 34), 20); L(el(0, -60, 34, 34), 10, YEL); for (const [a, c] of [[150, '#c9d2e2'], [185, YEL]]) G(`translate(0 -32) rotate(${a})`, () => { P('M-9 0 L9 0 L9 -66 L22 -66 L22 -80 L9 -80 L9 -92 L24 -92 L24 -106 L-9 -106Z', c, null, 6); }); });
const upArm = () => { sleeve('M622 684 C680 690 734 676 760 640 C788 598 812 560 836 520 L930 552 C922 630 880 706 820 748 C760 786 690 788 630 774Z', 700, 726, 1, 'M620 742 C720 760 830 720 900 560 L960 600 L880 800 L620 820Z'); P('M824 540 C826 510 838 486 858 470 L940 474 C956 502 954 536 940 566 C900 582 850 572 824 540Z', YEL, () => F('M820 536 C860 560 910 550 950 500 L960 620 L820 620Z', YEL2)); };
const body = face => { head(); quiff(); Q.FACE[face](); }, flip = f => G('translate(1022 0) scale(-1 1)', f);
// gold on his fingers, over a fist held at x, y
const rings = (x, y, m) => { for (const d of [-20, 14]) G(`translate(${x} ${y}) scale(${m || 1} 1)`, () => { P(`M-34 ${d + 4} h26 v16 h-26Z`, YEL, () => F(`M-20 ${d + 4} h12 v16 h-12Z`, YEL2), 5); }); };
const POSE = {
  cash: () => { backHair(); knot(); legs(); torso(); chain(); flip(upArm); canArm(); body('COOL'); thing(cash); hold(202, 372, -12, 1); thing(keys); hold(778, 606, 10); thing(null); },
  rain: () => { backHair(); knot(); legs(); torso(); chain(); flip(upArm); upArm(); body('KA-CHING'); thing(cash); hold(202, 372, -10, 1); hold(818, 372, 10); thing(null); },
  easy2: () => { backHair(); knot(); legs(); torso(); chain(); thumbArm(); canArm(); body('EASY'); thing(cash); hold(794, 560, 8); thing(null); },
  wink: () => { backHair(); knot(); legs(); torso(); chain(); thumbArm(); canArm(); body('HOST'); thing(keys); hold(778, 606, 10); thing(null); },
  easy: () => { backHair(); knot(); legs(); torso(); chain(); flip(upArm); canArm(); body('EASY'); thing(cash); hold(202, 372, -12, 1); thing(null); hold(778, 606, -7); },
  hyped: () => { backHair(); knot(); legs(); torso(); chain(); thumbArm(); upArm(); body('HYPED'); thing(cash); hold(818, 372, 10); thing(null); } };
if (require.main === module) (async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 1040 } }); fs.mkdirSync(OUT, { recursive: true });
  for (const n of Object.keys(POSE)) if (!ONLY || ONLY === n) { const s = svg(POSE[n], '0 64 1037.5 1037.5', 900, 900).replace('FONT', Q.fonts[Q.fonts.length - 1]); await p.setContent(`<body style="margin:0;background:transparent">${s}</body>`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true, clip: { x: 0, y: 0, width: 900, height: 900 } }); } await b.close(); })();
