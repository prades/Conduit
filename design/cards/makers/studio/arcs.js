// A CARD IN THE COLOUR OF WHAT IT DOES (docs/CARD-MAKERS.md §4g; the owner, 2026-12-29: "Each of these company cards should be a different color for the different types of archetypes that it represents and if
// [...] it doesn't specifically represent one individually, make it split colors or make it the company color"; of the pictures, "Every company"): a company's frame, painted again with its signature colours
// changed for its archetype's (js/cardmakers.js CARD_ARC_INK: light, strong, deep, dark). Everything else of it, its shape, its steel, its paper, its stickers, stays its own. A card of two archetypes has both,
// cut on a slant. Used by layouts.html and frames.html; baked by node tools/goods.js backs.
const ARC_SIGN = {   // a company's signature colours -> which of the archetype's four (0.45: between the light and the strong)
    grudge: { '#ff6a2c': 0, '#ff4a12': 1, '#d93200': 2 },
    motherwall: {},   // (its shelter's wall is a picture: tinted, arcTint)
    morewatt: { '#ffe11f': 0, '#ffe52a': 0, '#fff36a': 0, '#5ff6ff': 0, '#ffc400': 0.45, '#ff2fae': 2, '#7a4bff': 2 },
    kelvin: { '#8fdcff': 0, '#36495d': 2, '#2b3b4c': 2, '#14202c': 3, '#101822': 3 },
    honeybane: { '#568c27': 1, '#4d7f22': 1, '#22481a': 2, '#0b1d0a': 3 },
    elsewhere: { '#8a5bff': 0, '#7440d2': 1, '#6a38c4': 1, '#2b1562': 2, '#0f0729': 3 },
    newpeak: { '#00936e': 1 },
    offbrand: { '#ff4a12': 1 },
    double8: { '#ff5a3a': 0, '#ff3d2e': 0.45, '#d3101a': 1, '#ff3a2a': 1, '#e3141c': 1, '#b60c14': 2, '#9c0a12': 2 },
};
const arcMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// html (or a style sheet) with maker m's signature colours changed for archetype a's
function arcPaint(html, m, a) { const S = ARC_SIGN[m], P = CARD_ARC_INK[a]; return html.replace(/#[0-9a-f]{6}/gi, c => { const v = S[c.toLowerCase()]; return v === undefined ? c : Number.isInteger(v) ? P[v] : arcMix(P[0], P[1], v); }); }
const arcTint = a => `<div class="l" style="background:${CARD_ARC_INK[a][1]};mix-blend-mode:color"></div><div class="l" style="background:${CARD_ARC_INK[a][0]};mix-blend-mode:soft-light;opacity:.5"></div>`;
// two frames as one card, the first archetype's at its left
const arcSplit = (h, k) => `<div class="l">${h}</div><div class="l" style="clip-path:polygon(59% 0,100% 0,100% 100%,41% 100%)">${k}</div>`;
