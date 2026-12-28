// THE MAKERS' PICTURES (docs/CARD-MAKERS.md; the owner, 2026-12-25: "make the cards look super cool now", "I say cook"): img/goods/, what a card of the seven makers is drawn from.
//   node tools/goods.js                    all of them (about two minutes, a real browser; never in the stamp or the test run)
//   node tools/goods.js frames             the seven frames, img/goods/frame-<maker>.webp (design/cards/makers/studio/frames.html, 720 x 1008)
//   node tools/goods.js layouts            each maker's frame in each card type's layout, img/goods/frame-<maker>-<layout>.webp (design/cards/makers/studio/layouts.html, 600 x 840; docs/CARD-MAKERS.md §4d)
//   node tools/goods.js <card | maker> ... those products, img/goods/<card id>.webp (design/cards/makers/studio/<maker>.js: a small three.js model each, kit.js's studio, 600 x 448, clear behind)
// Run it when a product or a frame changes, or a card comes; then node tools/images.js (or the stamp), which writes each picture's fingerprint into js/imgmap.js (IMG_GOODS), so its address changes with it.
// `--sheet=<file.png>` also lays what it made out on one sheet to look at (ImageMagick).
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), STUDIO = path.join(ROOT, 'design/cards/makers/studio'), OUT = path.join(ROOT, 'img/goods');
const load = () => { for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright']) try { return require(p); } catch (e) { /* the next */ } throw new Error('Playwright is not here'); };
async function frames(chromium) {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 380, height: 540 }, deviceScaleFactor: 2 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goods-')), ids = [];
    await p.goto('file://' + path.join(STUDIO, 'frames.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    for (const id of await p.evaluate(() => Object.keys(FRAMES))) { const f = path.join(tmp, id + '.png'); await p.locator('#' + id).screenshot({ path: f, omitBackground: true }); execFileSync('convert', [f, '-strip', '-quality', '86', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=92', path.join(OUT, 'frame-' + id + '.webp')]); ids.push('frame-' + id); }
    await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); return ids;
}
async function layouts(chromium) {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 380, height: 540 }, deviceScaleFactor: 2 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goods-')), ids = [];
    await p.goto('file://' + path.join(STUDIO, 'layouts.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    for (const id of await p.evaluate(() => Array.from(document.querySelectorAll('.f')).map(e => e.id))) { const f = path.join(tmp, id + '.png'); await p.locator('#' + id).screenshot({ path: f, omitBackground: true }); execFileSync('convert', [f, '-strip', '-resize', '600x840', '-quality', '86', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=92', path.join(OUT, 'frame-' + id + '.webp')]); ids.push('frame-' + id); }
    await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); return ids;
}
async function products(chromium, want) {
    const open = async () => {
        const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1220, height: 920 } });
        p.on('pageerror', e => console.log('  ' + e.message)); await p.goto('file://' + path.join(STUDIO, 'bake.html')); return { b, p };
    };
    const first = await open(), all = await first.p.evaluate(() => Object.keys(GOODS).map(k => [k, GOODS[k].m])), ids = all.filter(a => !want.length || want.includes(a[0]) || want.includes(a[1])).map(a => a[0]), q = ids.slice(), done = [];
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
    const w = want.filter(a => a !== 'frames' && a !== 'layouts'); if (!want.length || w.length) ids.push(...await products(chromium, w));
    const kb = ids.reduce((n, i) => n + fs.statSync(path.join(OUT, i + '.webp')).size, 0) / 1024;
    console.log(ids.length + ' pictures into img/goods, ' + Math.round(kb) + ' KB, ' + Math.round((Date.now() - t) / 1000) + ' s. Now node tools/images.js (or the stamp).');
    if (sheet) execFileSync('montage', [...ids.flatMap(i => ['-label', i, path.join(OUT, i + '.webp')]), '-tile', '6x', '-geometry', '300x224+4+4', '-background', '#3a3f4a', '-fill', 'white', '-pointsize', '14', sheet]);
})().catch(e => { console.error('goods: ' + e.message); process.exit(1); });
