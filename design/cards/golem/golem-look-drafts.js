// (THE OWNER PICKED B, 2026-12-25: "GOLEM: B, basalt"; then, of its columns once built: "kind of looks like dragon scales [...] Make it look more like brick". A plain brick wall (brick.jpg) was turned
// down too: "make it look like ancient brick, like big giant bricks put together irregularly, like Machu Picchu". The game has B's emblem and colour on ancient fitted stonework, first drawn (ancient.jpg: "it looks like a
// cartoon"), now baked as real stone: bake_stone.js, stone.jpg, ingame.jpg. sheet.jpg is the sheet as the owner saw it; run again now, its NOW column shows the stonework.)
// GOLEM'S LOOK ON THE CARDS: three drafts for the owner (2026-12-25, of the placeholder look of 2026-12-24, a sandstone colour, a block texture and a block-figure emblem:
// "GOLEM: show me drafts"; of the emblem, "GOLEM: cracked boulder" and "GOLEM: rune stone"). Nothing here is in the game until one is picked.
// In the approved emblems' manner (js/cardart.js CARD_ART_EMBLEMS: one solid shape on a 32-unit square, its details cut out) and the approved textures' (_CA_TEX: a 300 x 420
// drawing in currentColor, laid at CARD_ART.speciesAlpha over a follower's element and class), drawn with that file's own helpers inside the game page:
//   A  CRACKED BOULDER, SANDSTONE: the emblem a lumpy boulder split by a crack, a chip of it at its foot; the texture a field of boulders, cracked; today's colour
//   B  CRACKED BOULDER, BASALT: the same emblem; the texture the tops of basalt columns, six-sided as the battle floor's hexes, cracked; a warm basalt grey
//   C  RUNE STONE, MOSS STONE: the emblem a standing stone with a carved mark, rubble at its foot; the texture standing stones with carved marks; a lichen grey-green
//   node design/cards/golem/golem-look-drafts.js <out-dir>     writes sheet.png (each draft: its emblem large and at the card's sizes beside the other five species', its texture as a
//   species card's face, and the species layer on QUILLSTONE's and IGLOO SKATER's backdrops beside today's)
const DRAFT_SRC = String.raw`window.__golemDrafts = function () {
  const rnd = (s => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const lumpy = (cx, cy, rx, ry, n, jit, r) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, k = 1 + (r() - .5) * jit; p.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]); } return p; };
  const crackCut = (pts, w0, w1) => { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); } return _caPoly(L.concat(R.reverse()), false); };
  // THE EMBLEMS
  const boulder = () => {   // a lumpy boulder sat on the ground, a crack from its crown down two thirds of it with one branch, a chip off its side
    const body = [[4.6, 28.4], [2.6, 23.6], [3.2, 17.4], [5.4, 12.6], [9.2, 8.2], [14.2, 5.6], [19.4, 5], [24.2, 7.4], [27.6, 11.8], [29.4, 17.6], [28.6, 23.4], [26.4, 28.4]];
    return _caPoly(body, true) + _caPoly([[27.6, 31], [28.4, 28.9], [30.6, 28.4], [31.4, 30.4], [30.4, 31.4]], true)
      + crackCut([[17.2, 5.4], [15.4, 9.4], [17.6, 12.6], [14.8, 17.2], [16.4, 21.4]], 1.9, 0.5) + crackCut([[16.6, 12.9], [20.6, 15.4], [22.2, 19.4]], 1.3, 0.4); };
  const rune = () => {   // a standing stone (a menhir, tapering to an off-centre top, leaning a little), a carved mark down it (a stave forked at the top, a diamond under it), a rubble stone at its foot
    const stone = [[8.6, 30.4], [8.4, 20.6], [9.6, 11.4], [12.2, 5], [15.6, 1.6], [18.4, 2.8], [21.4, 8.6], [23.2, 17.4], [24.2, 30.4]];
    const toCut = d => d.replace(/M([^Z]+)Z/g, (m, body) => _caPoly(body.split('L').map(t => t.trim().split(/\s+/).map(Number)), false));
    const mark = _caBar([[16.4, 17.4], [16.4, 8.6]], 1.8) + _caBar([[16.4, 11.6], [13.2, 7.2]], 1.6) + _caBar([[16.4, 11.6], [19.6, 7.2]], 1.6);
    const diamond = _caPoly([[16.4, 19.2], [19.4, 22.6], [16.4, 26], [13.4, 22.6]], false) + _caPoly([[16.4, 21.3], [17.6, 22.6], [16.4, 23.9], [15.2, 22.6]], true);
    return _caPoly(stone, true) + toCut(mark) + diamond + _caPoly([[3, 30.4], [3.6, 27.8], [6.2, 27.2], [7.6, 29], [7.4, 30.4]], true) + _caPoly([[25, 30.4], [25.6, 28.6], [28, 28.2], [29.2, 30.4]], true); };
  // THE TEXTURES (300 x 420, currentColor)
  const texBoulders = () => { const r = rnd(41); let rocks = '', cracks = '', grit = '';
    for (let row = 0, y = -10; y < 450; row++, y += 64) for (let x = (row % 2 ? -40 : 0); x < 340; x += 72 + r() * 26) {
      const rx = 30 + r() * 12, ry = 24 + r() * 8, cx = x + r() * 10, cy = y + r() * 12; rocks += '<path d="' + _caPoly(lumpy(cx, cy, rx, ry, 9, .28, r), true) + '"/>';
      if (r() < .7) { let px = cx - rx * .2 + r() * rx * .4, py = cy - ry * .9, d = 'M' + px.toFixed(0) + ' ' + py.toFixed(0); for (let i = 0; i < 3; i++) { px += (r() - .5) * 16; py += ry * .5; d += 'L' + px.toFixed(0) + ' ' + py.toFixed(0); } cracks += '<path d="' + d + '"/>'; } }
    for (let k = 0; k < 220; k++) grit += '<circle cx="' + (r() * 300).toFixed(0) + '" cy="' + (r() * 420).toFixed(0) + '" r="' + (.7 + r() * 1.4).toFixed(1) + '"/>';
    return '<g id="goAll"><rect width="300" height="420" fill="currentColor" fill-opacity=".04"/><g fill="currentColor" fill-opacity=".11" stroke="#000" stroke-opacity=".3" stroke-width="2">' + rocks + '</g>'
      + '<g fill="none" stroke="#000" stroke-opacity=".38" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + cracks + '</g><g fill="currentColor" fill-opacity=".2">' + grit + '</g></g>'; };
  const texColumns = () => { const r = rnd(73); let tops = '', rims = '', cracks = ''; const R = 30, W = R * Math.sqrt(3);
    for (let row = 0; row * R * 1.5 < 460; row++) for (let col = -1; col * W < 330; col++) {
      const cx = col * W + (row % 2 ? W / 2 : 0), cy = row * R * 1.5 - 10, p = []; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180, k = R - 3 - r() * 3; p.push([cx + k * Math.cos(a), cy + k * Math.sin(a)]); }
      const op = (.06 + r() * .1).toFixed(2); tops += '<path fill-opacity="' + op + '" d="' + _caPoly(p, true) + '"/>'; rims += '<path d="' + _caPoly(p, true) + '"/>';
      if (r() < .35) { const a = r() * 6.28; cracks += '<path d="M' + (cx + 4 * Math.cos(a)).toFixed(0) + ' ' + (cy + 4 * Math.sin(a)).toFixed(0) + 'L' + (cx + (R - 6) * Math.cos(a + .5)).toFixed(0) + ' ' + (cy + (R - 6) * Math.sin(a + .5)).toFixed(0) + '"/>'; } }
    return '<g id="goAll"><rect width="300" height="420" fill="#000" fill-opacity=".12"/><g fill="currentColor">' + tops + '</g>'
      + '<g fill="none" stroke="#000" stroke-opacity=".45" stroke-width="3">' + rims + '</g><g fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="1" transform="translate(0 -1.6)">' + rims + '</g>'
      + '<g fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round">' + cracks + '</g></g>'; };
  const texRunes = () => { const r = rnd(29); let slabs = '', marks = '', grit = '';
    const glyphs = [ (x, y, s) => 'M' + x + ' ' + (y + s) + 'V' + (y - s) + 'M' + x + ' ' + (y - s * .3) + 'L' + (x - s * .6) + ' ' + (y - s) + 'M' + x + ' ' + (y - s * .3) + 'L' + (x + s * .6) + ' ' + (y - s),
                     (x, y, s) => 'M' + (x - s * .5) + ' ' + (y + s) + 'V' + (y - s) + 'L' + (x + s * .5) + ' ' + (y - s * .3) + 'L' + (x - s * .5) + ' ' + (y + s * .3),
                     (x, y, s) => 'M' + x + ' ' + (y - s) + 'L' + (x + s * .6) + ' ' + y + 'L' + x + ' ' + (y + s) + 'L' + (x - s * .6) + ' ' + y + 'Z',
                     (x, y, s) => 'M' + (x - s * .6) + ' ' + (y + s) + 'L' + x + ' ' + (y - s) + 'L' + (x + s * .6) + ' ' + (y + s) + 'M' + (x - s * .35) + ' ' + (y + s * .2) + 'H' + (x + s * .35) ];
    for (let row = 0, y = 0; y < 440; row++, y += 104) for (let x = (row % 2 ? -26 : 8); x < 320; x += 62 + r() * 18) {
      const w = 40 + r() * 10, h = 86 + r() * 10, pk = .3 + r() * .4; slabs += '<path d="' + _caPoly([[x, y + h], [x + 1 + r() * 3, y + h * .45], [x + w * pk * .5, y + h * .14], [x + w * pk, y + r() * 4], [x + w * (pk + 1) / 2, y + h * .2], [x + w - 1 - r() * 3, y + h * .5], [x + w, y + h]], true) + '"/>';
      marks += '<path d="' + glyphs[Math.floor(r() * glyphs.length)](+(x + w / 2).toFixed(0), +(y + h * .52).toFixed(0), 13) + '"/>'; }
    for (let k = 0; k < 200; k++) grit += '<circle cx="' + (r() * 300).toFixed(0) + '" cy="' + (r() * 420).toFixed(0) + '" r="' + (.7 + r() * 1.3).toFixed(1) + '"/>';
    return '<g id="goAll"><rect width="300" height="420" fill="currentColor" fill-opacity=".04"/><g fill="currentColor" fill-opacity=".12" stroke="#000" stroke-opacity=".32" stroke-width="2.2">' + slabs + '</g>'
      + '<g fill="none" stroke="#000" stroke-opacity=".5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + marks + '</g>'
      + '<g fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1.6)">' + marks + '</g><g fill="currentColor" fill-opacity=".18">' + grit + '</g></g>'; };
  return { A: { name: 'A · CRACKED BOULDER · SANDSTONE', col: '#c9b18c', emb: boulder(), tex: texBoulders },
           B: { name: 'B · CRACKED BOULDER · BASALT', col: '#aaa39b', emb: boulder(), tex: texColumns },
           C: { name: 'C · RUNE STONE · MOSS STONE', col: '#a9b98e', emb: rune(), tex: texRunes } };
};`;
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node22/lib/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname), PAGE = 'file://' + path.join(__dirname, '..', '..', '..', 'game.html') + '?dev';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(PAGE); await p.waitForTimeout(3000);
  await p.addScriptTag({ content: DRAFT_SRC });
  const D = await p.evaluate(() => {
    const url = s => 'data:image/svg+xml,' + encodeURIComponent(s), o = { now: {}, drafts: {}, others: {} };
    const grab = () => ({ face: url(cardArtFaceSvg('golem')), quill: url(cardArtMixSvg('fire', 'brawler', 'golem')), igloo: url(cardArtMixSvg('ice', 'technician', 'golem')), emb: cardArtEmblemPath('golem'), col: CARD_ART.species.golem });
    const clear = () => { delete _caTexMemo.golem; delete _caEmbMemo.golem; };
    o.now = grab(); o.now.name = 'NOW · the placeholder (2026-12-24)';
    for (const s of CARD_ART_SPECIES) if (s !== 'golem') o.others[s] = { d: cardArtEmblemPath(s), col: CARD_ART_EMBLEMS[s].col };
    const G = window.__golemDrafts(), tex0 = _CA_TEX.golem, emb0 = CARD_ART_EMBLEMS.golem, col0 = CARD_ART.species.golem;
    for (const k of ['A', 'B', 'C']) { const g = G[k]; _CA_TEX.golem = g.tex; CARD_ART_EMBLEMS.golem = { col: g.col, d: () => g.emb }; CARD_ART.species.golem = g.col; clear(); o.drafts[k] = grab(); o.drafts[k].name = g.name; }
    _CA_TEX.golem = tex0; CARD_ART_EMBLEMS.golem = emb0; CARD_ART.species.golem = col0; clear();
    return o;
  });
  const svg = (d, s, c) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}"><path d="${d}" fill="${c}"/></svg>`;
  const col = (g, label) => `<div style="background:#0d1119;border:1px solid #2a3344;border-radius:14px;padding:14px;width:250px">
      <div style="font:800 14px system-ui;color:#fff;margin-bottom:8px;min-height:34px">${label}</div>
      <div style="display:flex;align-items:center;gap:12px">${svg(g.emb, 110, g.col)}<div><div style="display:flex;align-items:center;gap:8px">${svg(g.emb, 32, g.col)}${svg(g.emb, 22, g.col)}${svg(g.emb, 15, g.col)}</div>
        <div style="margin-top:8px;font:600 12px system-ui;color:#93a1b8">${g.col}</div></div></div>
      <div style="display:flex;align-items:center;gap:6px;margin:10px 0 12px;flex-wrap:wrap">${Object.values(D.others).map(e => svg(e.d, 20, e.col)).join('')}${svg(g.emb, 20, g.col)}</div>
      <div style="font:600 11px system-ui;color:#93a1b8;margin-bottom:4px">A SPECIES CARD'S FACE (none exists yet)</div>
      <div style="width:150px;height:210px;border-radius:10px;border:2px solid ${g.col};background:#0f141d url('${g.face}') center/cover"></div>
      <div style="font:600 11px system-ui;color:#93a1b8;margin:10px 0 4px">ITS LAYER ON QUILLSTONE (fire Brawler)</div>
      <div style="width:225px;height:131px;border-radius:8px;background:#0f141d url('${g.quill}') center/cover"></div>
      <div style="font:600 11px system-ui;color:#93a1b8;margin:10px 0 4px">ON IGLOO SKATER (ice Technician)</div>
      <div style="width:225px;height:131px;border-radius:8px;background:#0f141d url('${g.igloo}') center/cover"></div></div>`;
  const html = `<html><body style="margin:0;background:#151a24;font:600 15px system-ui;color:#cfd8e6"><div style="padding:20px 24px">
    <div style="font:800 22px system-ui;color:#fff;letter-spacing:.5px">GOLEM'S LOOK ON THE CARDS · three drafts</div>
    <div style="margin:4px 0 16px;color:#93a1b8">Each: its emblem large, at the card's sizes and beside the other five species' emblems; its texture as a species card's face; and the species layer on two followers' backdrops.</div>
    <div style="display:flex;gap:18px">${col(D.now, D.now.name)}${['A', 'B', 'C'].map(k => col(D.drafts[k], D.drafts[k].name)).join('')}</div></div></body></html>`;
  const q = await b.newPage({ viewport: { width: 1140, height: 820 }, deviceScaleFactor: 2 }); await q.setContent(html); await q.waitForTimeout(500);
  await q.screenshot({ path: path.join(OUT, 'sheet.png'), fullPage: true });
  console.log(JSON.stringify({ errors: errs.slice(0, 5), out: path.join(OUT, 'sheet.png') }));
  await b.close();
})();
