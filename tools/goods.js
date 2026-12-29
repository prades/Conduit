// THE MAKERS' PICTURES (docs/CARD-MAKERS.md; the owner, 2026-12-25: "make the cards look super cool now", "I say cook"): img/goods/, what a card of the makers is drawn from.
//   node tools/goods.js                    all of them (about two minutes, a real browser; never in the stamp or the test run)
//   node tools/goods.js frames             the companies' frames, img/goods/frame-<maker>.webp (design/cards/makers/studio/frames.html; motherwall's and NEWPEAK's layouts.html; 720 x 1008)
//   node tools/goods.js layouts            each maker's frame in each card type's layout, img/goods/frame-<maker>-<layout>.webp (design/cards/makers/studio/layouts.html, 600 x 840; docs/CARD-MAKERS.md §4d)
//   node tools/goods.js backs              the same frames as the deck's cards wear them: with what a card does behind its words (backs.js; docs/CARD-MAKERS.md §4e) and in the colours of its archetypes (arcs.js; §4g),
//                                          img/goods/frame-<maker>-<layout>[-<back>][-<archetype>[-<archetype>]].webp, one for each a card uses; one no card uses any more is taken out
//   node tools/goods.js energy             the energy cards, img/goods/frame-<maker>-energy-<element>.webp: each company's picture of each of its elements (design/cards/makers/energy/art), in its frame, with its
//                                          strip and its little logo; energy=<maker>: that company's alone; GLYPH's, one a pair of elements (docs/CARD-MAKERS.md §4f)
//   node tools/goods.js <card | maker> ... those products, img/goods/<card id>.webp (design/cards/makers/studio/<maker>.js: a small three.js model each, kit.js's studio, 600 x 448, clear behind)
// Run it when a product or a frame changes, or a card comes; then node tools/images.js (or the stamp), which writes each picture's fingerprint into js/imgmap.js (IMG_GOODS), so its address changes with it.
// `--sheet=<file.png>` also lays what it made out on one sheet to look at (ImageMagick).
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), STUDIO = path.join(ROOT, 'design/cards/makers/studio'), OUT = path.join(ROOT, 'img/goods');
const load = () => { for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright']) try { return require(p); } catch (e) { /* the next */ } throw new Error('Playwright is not here'); };
async function frames(chromium) {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 380, height: 540 }, deviceScaleFactor: 2 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goods-')), ids = [];
    await p.goto('file://' + path.join(STUDIO, 'frames.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    for (const id of await p.evaluate(() => Object.keys(FRAMES))) { const f = path.join(tmp, id + '.png'); await p.locator('#' + id).screenshot({ path: f, omitBackground: true }); execFileSync('convert', [f, '-channel', 'A', '-fx', 'a<0.06?0:a', '+channel', '-strip', '-quality', '86', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=92', path.join(OUT, 'frame-' + id + '.webp')]); ids.push('frame-' + id); }
    ids.push(...await layouts(chromium, null, 'plain', '720x1008'));   // (motherwall's and NEWPEAK's: layouts.html)
    await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); return ids;
}
// the frames the deck's cards wear beyond their layouts' own, "<maker>-<layout>[-<back>][-<archetypes>]": read from the game's own code (js/cardmakers.js cardMakerFrameWant), so a new card's is made without being listed
function backsUsed() {
    const vm = require('vm'), { ROOT: R, scriptOrder, makeBrowserSandbox } = require('../tests/domstub.js'), c = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) try { vm.runInContext(fs.readFileSync(path.join(R, rel), 'utf8'), c, { filename: rel }); } catch (e) { /* no page here */ }
    const all = vm.runInContext("[...new Set(tacticIds().filter(id => cardMakerOf(id)).map(id => cardMakerFrameWant(id, cardMakerOf(id), tacticType(id)).slice(6)))].sort().join(',')", c).split(',');
    return all.filter(k => k.split('-').length > 2);   // (a layout's own frame, "<maker>" or "<maker>-<layout>", is baked by `layouts` and `frames`)
}
const ARC_KEYS = () => Object.keys(new Function(fs.readFileSync(path.join(ROOT, 'js/cardmakers.js'), 'utf8') + '\n;return CARD_ARC_INK')());
// the frames of the deck's cards. An ACTION card's is its company's own frame (frames.html) painted in its archetype's colours first, then worked on in layouts.html like the others
async function deckFrames(chromium) {
    const used = backsUsed(), arcs = ARC_KEYS(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goods-')), ACT = {};
    { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 380, height: 540 }, deviceScaleFactor: 2 }); await p.goto('file://' + path.join(STUDIO, 'frames.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); const own = await p.evaluate(() => Object.keys(FRAMES));
      for (const k of used) { const [m, t, ...r] = k.split('-'); if (t !== 'action' || !own.includes(m)) continue; for (const a of r.filter(x => arcs.includes(x))) { if (ACT[m + '-' + a]) continue; const f = path.join(tmp, m + '-' + a + '.png'); await p.evaluate(([m, a]) => frameInArc(m, a), [m, a]); await p.locator('#' + m).screenshot({ path: f, omitBackground: true }); ACT[m + '-' + a] = 'file://' + f; } }
      await b.close(); }
    const ids = [].concat(...await Promise.all([0, 1, 2].map(n => layouts(chromium, used.filter((k, i) => i % 3 === n), null, null, ACT)))); fs.rmSync(tmp, { recursive: true, force: true });   // (three at a time)
    const kinds = new RegExp('^frame-[a-z0-9]+-(action|modify|twice|team|direct|resonance|worn)-[a-z-]+\\.webp$'); for (const f of fs.readdirSync(OUT)) if (kinds.test(f) && !used.includes(f.slice(6, -5))) fs.unlinkSync(path.join(OUT, f));   // (no card wears it now)
    return ids;
}
// the energy cards there are: each company's elements (js/cardmakers.js cardMakerEls), "<maker>-<element>"
function energyUsed() { const cm = fs.readFileSync(path.join(ROOT, 'js/cardmakers.js'), 'utf8'), M = new Function(cm + '\n;return CARD_MAKERS')(); const E = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8'), all = Array.from(E.slice(E.indexOf('const ELEMENTS'), E.indexOf('];', E.indexOf('const ELEMENTS'))).matchAll(/\bid:\s*"(\w+)"/g), x => x[1]).filter(e => e !== 'none');
    return Object.keys(M).flatMap(m => M[m].pair ? all.flatMap((a, i) => all.slice(i + 1).map(b => m + '-' + a + '-' + b)) : (M[m].els || '').split(' ').filter(Boolean).map(e => m + '-' + e)); }   // (GLYPH: every pair of elements, in the elements' order, js/energy.js energyPairId)
// a card of a company that prints no product on its cards (NEWPEAK: "It's just a flat pyramid shape", the owner, 2026-12-28): its model stays in the studio, its picture is not baked
function flatCards() { const cm = fs.readFileSync(path.join(ROOT, 'js/cardmakers.js'), 'utf8'), M = new Function(cm + '\n;return CARD_MAKERS')(); return Object.values(M).filter(m => m.flat).flatMap(m => (m.deck + ' ' + m.gear).split(' ').filter(Boolean)); }
// (GLYPH's, photographs behind them, are held to about 30 KB each, so that all the pictures keep in tests/cardmakers.js's measure; this ImageMagick does not heed -quality for a WebP)
async function layouts(chromium, backs, q, size, act) {   // (act: the ACTION frames in their archetypes' colours, deckFrames)
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 380, height: 540 }, deviceScaleFactor: 2 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goods-')), ids = []; if (act) await p.addInitScript(a => { window.ACT = a; }, act);
    await p.goto('file://' + path.join(STUDIO, 'layouts.html') + (backs ? '?backs=' + backs.join(',') : q ? '?' + q : '')); await p.evaluate(() => document.fonts.ready); await p.waitForFunction(() => Array.from(document.images).every(i => i.complete && i.naturalWidth)); await p.waitForTimeout(300);
    for (const id of await p.evaluate(() => Array.from(document.querySelectorAll('.f')).map(e => e.id))) { const f = path.join(tmp, id + '.png'); await p.locator('#' + id).screenshot({ path: f, omitBackground: true }); execFileSync('convert', [f, '-channel', 'A', '-fx', 'a<0.06?0:a', '+channel', '-strip', '-resize', size || '600x840', '-quality', '86', ...(/^glyph-/.test(id) ? ['-define', 'webp:target-size=30000'] : []), '-define', 'webp:method=6', '-define', 'webp:alpha-quality=92', path.join(OUT, 'frame-' + id + '.webp')]); ids.push('frame-' + id); }
    await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); return ids;
}
async function products(chromium, want) {
    const open = async () => {
        const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1220, height: 920 } });
        p.on('pageerror', e => console.log('  ' + e.message)); await p.goto('file://' + path.join(STUDIO, 'bake.html')); return { b, p };
    };
    const first = await open(), all = await first.p.evaluate(() => Object.keys(GOODS).map(k => [k, GOODS[k].m])), flat = flatCards(), ids = all.filter(a => !flat.includes(a[0])).filter(a => !want.length || want.includes(a[0]) || want.includes(a[1])).map(a => a[0]), q = ids.slice(), done = [];
    const pages = [first].concat(await Promise.all(Array.from({ length: Math.max(0, Math.min(4, ids.length) - 1) }, open)));
    await Promise.all(pages.map(async ({ b, p }) => {
        await p.evaluate(i => ready(i), ids);
        while (q.length) { const id = q.shift(), d = await p.evaluate(i => shoot(i), id); fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(d.split(',')[1], 'base64')); done.push(id); }
        await b.close();
    }));
    return ids.filter(i => done.includes(i));
}
if (require.main === module) (async () => {
    const args = process.argv.slice(2), sheet = (args.find(a => /^--sheet=/.test(a)) || '').slice(8), want = args.filter(a => !/^--/.test(a)), { chromium } = load(); fs.mkdirSync(OUT, { recursive: true });
    const ids = [], t = Date.now(); if (!want.length || want.includes('frames')) ids.push(...await frames(chromium));
    if (!want.length || want.includes('layouts')) ids.push(...await layouts(chromium));
    if (!want.length || want.includes('backs')) ids.push(...await deckFrames(chromium));
    const en = want.find(a => /^energy(=|$)/.test(a)), whose = (en || '').slice(7); if (!want.length || en) ids.push(...await layouts(chromium, null, 'energy=' + energyUsed().filter(k => (!whose || k.split('-')[0] === whose) && fs.existsSync(path.join(STUDIO, '../energy/art', k + '.webp'))).join(',')));
    const w = want.filter(a => a !== 'frames' && a !== 'layouts' && a !== 'backs' && a !== en); if (!want.length || w.length) ids.push(...await products(chromium, w));
    const kb = ids.reduce((n, i) => n + fs.statSync(path.join(OUT, i + '.webp')).size, 0) / 1024;
    console.log(ids.length + ' pictures into img/goods, ' + Math.round(kb) + ' KB, ' + Math.round((Date.now() - t) / 1000) + ' s. Now node tools/images.js (or the stamp).');
    if (sheet) execFileSync('montage', [...ids.flatMap(i => ['-label', i, path.join(OUT, i + '.webp')]), '-tile', '6x', '-geometry', '300x224+4+4', '-background', '#3a3f4a', '-fill', 'white', '-pointsize', '14', sheet]);
})().catch(e => { console.error('goods: ' + e.message); process.exit(1); });
