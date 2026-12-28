// THE CATALOG'S PICTURES (docs/CATALOG.md): `node tools/catalogshots.js [id ...]` takes each entry's picture from the stage itself (js/showcase.js, in a real browser: Chromium, software
// WebGL), the subject alone and close up (showcasePortrait), and writes img/catalog/<id>.jpg (SHOTS.size px square), then makes the page again (tools/catalog.js). Minutes, not in the
// test run, not in the stamp: run it when a form's or a creature's look changes, or a new entry comes. Needs Playwright (the environment's) and ImageMagick's convert.
// Its numbers (how near the camera is for each kind of body, the turn, the size) are the agent's, provisional.
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), CAT = require('./catalog.js');
const SHOTS = {
    size: 240, quality: 82, view: 520, crop: 0.6,                // the picture's px; its JPEG quality; the browser's square window; the middle share of it kept
    yaw: -0.7,                                                   // the camera turned towards its face (radians from the side-on view)
    zoom: { form: 2.7, young: 3.2, nymph: 4.4, worker: 3.4, scout: 3.2, striker: 3.0, tank: 2.6, sewer_cistern: 3.0, nest: 1.25 },   // how near, by kind (a boss by its encounter)
    of: { grindstone: [2.0, -1.4], adobe: [2.0, -1.3], capstone: [2.1, -1.3], amberlash: [2.0, -0.7], hydrastone: [2.1, -0.9], tidestrider: [2.3, -1.3] },   // a form's own [how near, the turn]: the big ones whole in the picture, their faces to it (WATER, GROUND and ROCK, 2026-12-28)
};
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
function serve() { return new Promise(res => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); s.listen(0, '127.0.0.1', () => res(s)); }); }
function zoomOf(e) { const Z = SHOTS.zoom; if (SHOTS.of[e.form]) return SHOTS.of[e.form][0]; return e.kind === 'form' ? Z.form : e.kind === 'young' ? Z.young : e.kind === 'boss' ? (Z[e.id.split(':')[1]] || 1.5) : (Z[e.id.split(':')[2]] || 2.8); }
(async () => {
    const { chromium } = require('playwright');
    const D = await CAT.collect(), want = process.argv.slice(2), list = D.entries.filter(e => !want.length || want.includes(e.id));
    fs.mkdirSync(path.join(ROOT, 'img/catalog'), { recursive: true });
    const srv = await serve(), port = srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: SHOTS.view, height: SHOTS.view }, deviceScaleFactor: 1 });
    pg.setDefaultTimeout(300000); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://127.0.0.1:' + port + '/game.html?dev&testchamber&showcase&engine=3d&battles=cards');
    await pg.waitForFunction(() => typeof showcaseState === 'function' && showcaseState().ready, null, { timeout: 180000 });
    const tmp = path.join(require('os').tmpdir(), 'catshot.png');
    for (const e of list) {
        await pg.evaluate(([id, z, y]) => { showcasePick(id); showcasePortrait(true, z, y); }, [e.id, zoomOf(e), SHOTS.of[e.form] ? SHOTS.of[e.form][1] : SHOTS.yaw]);
        await pg.waitForFunction(id => showcaseState().id === id && showcaseState().idle, e.id, { timeout: 60000 }).catch(() => {});
        await pg.waitForTimeout(2600);   // (the battle's camera eases in, the picture settles)
        await pg.screenshot({ path: tmp });
        const out = path.join(ROOT, CAT.picOf(e.id));
        execFileSync('convert', [tmp, '-gravity', 'center', '-crop', Math.round(SHOTS.crop * 100) + '%x' + Math.round(SHOTS.crop * 100) + '%+0+0', '+repage', '-resize', SHOTS.size + 'x' + SHOTS.size + '^', '-gravity', 'center', '-extent', SHOTS.size + 'x' + SHOTS.size, '-strip', '-quality', String(SHOTS.quality), out]);
        console.log(e.id + ' -> ' + path.relative(ROOT, out) + ' (' + Math.round(fs.statSync(out).size / 1024) + ' KB)');
    }
    await b.close(); srv.close();
    if (errs.length) console.log('page errors: ' + errs.slice(0, 4).join(' | '));
    const { html } = await CAT.make(); fs.writeFileSync(path.join(ROOT, CAT.OUT), html); console.log(CAT.OUT + ' made again');
    process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
