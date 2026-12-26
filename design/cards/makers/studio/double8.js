// DOUBLE EIGHT: the bargain bin, in twos. "Buy two, lucky you." (the owner, 2026-12-26: "Cheap brand, newer Chinese"; "DOUBLE EIGHT"; "Loud bargain packaging"). THE STARTER PACK's three cards
MK.double8 = { env: { rim: '#ffd84a', left: '#ffffff', right: '#ffe9c8' }, key: '#fff4dc', rim: '#ffcf3a', kk: 1.7, ex: 1.04, sat: 1.3 };
{ const F = '$px dela', red = () => S('#e3141c', 0.1, 0.32, { clearcoat: 1, clearcoatRoughness: 0.12 }), yel = () => S('#ffd21a', 0.1, 0.3, { clearcoat: 1, clearcoatRoughness: 0.1 }), wht = () => S('#f7f4ec', 0, 0.4, { clearcoat: 0.6 }), blk = () => S('#1b1b20', 0.3, 0.5), chr = () => S('#e9edf2', 1, 0.16);
const A = (id, r, f, o) => GOODS[id] = Object.assign({ m: 'double8', r, f }, o || {}), st = (cx, cy0, r, a, b) => ({ d2: x => burst(x, cx, cy0, r, a, b, '#ffe11f', '#d3101a') });
A('jab', [0.1, -0.5, 0.06], () => {   // a boxing glove, one size fits nobody
    Q(1.2, red(), [0.5, 0.1, 0], [1.2, 1.0, 0.95]); Q(0.56, red(), [0.02, -0.52, 0.72], [1.25, 0.8, 0.8]);
    C(0.84, 0.94, 1.2, yel(), [-1.3, 0.05, 0], [0, 0, hp]); O(0.87, 0.08, wht(), [-0.74, 0.05, 0], [0, hp, 0]); O(0.95, 0.08, wht(), [-1.88, 0.05, 0], [0, hp, 0]);
    Y('88', F, '#d3101a', 0.95, 0.6, [-1.3, 0.08, 0.93]);
    for (const y of [0.55, 0.2]) H([[0.2, y, 1.02], [0.7, y + 0.06, 1.1], [1.25, y - 0.04, 0.98]], 0.022, blk());   // its stitching
}, st(498, 332, 76, 'NEW!'));
A('hunker', [0.08, 0.42, -0.06], () => {   // a toy shield, rated for one hit
    RB(3.0, 3.6, 0.18, 0.7, 0.06, yel(), [0, 0, -0.1]); RB(2.62, 3.22, 0.3, 0.56, 0.1, red()); Q(0.5, yel(), [0, 0.25, 0.2], [1, 1, 0.5]);
    for (const [x, y] of [[-1.0, 1.25], [1.0, 1.25], [-1.0, -1.25], [1.0, -1.25]]) C(0.1, 0.1, 0.08, chr(), [x, y, 0.2], [hp, 0, 0]);
    Y('88', F, '#ffe11f', 1.3, 0.8, [0, -0.85, 0.17]);
}, st(500, 330, 76, '2-PACK!'));
A('steady', [0.34, -0.42, 0.1], () => {   // a spirit level, nearly level
    RB(4.6, 1.0, 0.55, 0.12, 0.06, yel()); for (const x of [-2.2, 2.2]) RB(0.5, 1.08, 0.63, 0.1, 0.04, red(), [x, 0, 0]);
    RB(1.3, 0.56, 0.08, 0.1, 0.02, blk(), [0, 0, 0.28]); C(0.17, 0.17, 1.0, GL('#b6ff5a', 0.6), [0, 0, 0.34], [0, 0, hp]); Q(0.12, E('#ffffff', 1.3), [0.07, 0.03, 0.4]);
    for (const x of [-0.22, 0.22]) RB(0.035, 0.44, 0.03, 0.01, 0.005, blk(), [x, 0, 0.42]);
    for (let i = 0; i < 15; i++) { if (Math.abs(-1.75 + i * 0.25) < 0.75) continue; RB(0.03, i % 2 ? 0.16 : 0.26, 0.02, 0.01, 0.004, blk(), [-1.75 + i * 0.25, -0.36, 0.28]); }
    Y('88', F, '#d3101a', 0.62, 0.4, [-1.35, 0.14, 0.29]);
}, st(500, 338, 74, 'HOT', 'DEAL'));
}
