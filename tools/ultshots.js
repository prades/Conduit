// THE ULTIMATES' PICTURES (docs/UI-STYLE.md "The evolve room as built"; the owner, 2026-12-20, of the evolve room: "the new row allows for a large ultimate bracket thats shows a
// picture of its use in battle"): `node tools/ultshots.js [formId ...]` plays each evolved form's Ultimate on the catalog's stage (js/showcase.js: a card battle of the form and the
// practice dummy, the game's own play and 3D look, in a real browser with software WebGL), takes the picture at a few moments after it is let go, keeps the busiest (the largest file:
// the moment most is on the screen) and writes img/ult/<form>.jpg (ULT.w × ULT.h). The evolve room shows it (js/evolveroom.js _erUltPic). Minutes; not in the test run or the stamp:
// run it when an Ultimate's look changes or a form comes. Needs Playwright (the environment's) and ImageMagick's convert.
// Its numbers (the window, the moments, the camera's turn and distance, the size) are the agent's, provisional.
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const ULT = {
    view: [768, 432], w: 512, h: 288, quality: 80,               // the browser's window (16:9); the picture's px; its JPEG quality
    yaw: -0.55, zoom: 1.15,                                      // the stage's camera turned a little towards the form's face, and nearer (× the stage's own zoom)
    settle: 1800,                                                // ms for the camera to ease in before the Ultimate is let go
    for: 6500,                                                   // ms after it is let go that pictures are taken, one after another (in software WebGL about one a second)
};
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
function serve() { return new Promise(res => { const s = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); s.listen(0, '127.0.0.1', () => res(s)); }); }
(async () => {
    const { chromium } = require('playwright'), want = process.argv.slice(2);
    fs.mkdirSync(path.join(ROOT, 'img/ult'), { recursive: true });
    const srv = await serve(), port = srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: ULT.view[0], height: ULT.view[1] }, deviceScaleFactor: 1 });
    pg.setDefaultTimeout(300000); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://127.0.0.1:' + port + '/game.html?dev&testchamber&showcase&engine=3d&battles=cards');
    await pg.waitForFunction(() => typeof showcaseState === 'function' && showcaseState().ready, null, { timeout: 180000 });
    // every element's forms, found or not (the wheel shows them all): the stage lists only the found
    const list = await pg.evaluate(() => { _scElements = () => ELEMENTS.map(e => e.id); return showcaseSubjects().filter(e => e.kind === 'form').map(e => ({ id: e.id, form: e.form })); });
    const todo = list.filter(e => !want.length || want.includes(e.form)), tmp = i => path.join(os.tmpdir(), 'ultshot' + i);
    for (const e of todo) {
        await pg.evaluate(([id, yaw, zoom]) => { showcasePick(id); showcasePortrait(false); showcaseTurn(yaw); showcaseZoom(zoom); }, [e.id, ULT.yaw, ULT.zoom]);
        const ready = await pg.waitForFunction(id => showcaseState().id === id && showcaseState().idle, e.id, { timeout: 60000 }).then(() => true, () => false);
        if (!ready) { console.log(e.form + ': the stage did not make it'); continue; }
        await pg.waitForTimeout(ULT.settle);
        // (the stage tries the dummy only where the Ultimate reaches as a hit does, next to it for a Technician: REEF PILLAR's wall needs a hex between them, so it is tried 2 and 3 hexes off too)
        await pg.evaluate(() => { CARD_BATTLE.dice = false; if (typeof _dkSay === 'function') _dkSay = () => {}; if (typeof diceBattleEnd === 'function') diceBattleEnd(); });   // (no dice in the picture: their words, CALM FIRST and the like, came over it)
        const played = await pg.evaluate(() => (showcaseSelect('ult') && showcasePlay('ult')) || (function () {
            const u = _sc.subj; if (!u || !showcaseIdle() || typeof cardShapeFor !== 'function') return false;
            _cb.acted.clear(); _cb.cd.clear(); if (_cb.charge) _cb.charge.clear(); u.health = u.maxHealth; u.ultimateCharge = 100;
            for (const n of [2, 3]) { _scLay(n); const S = cardShapeFor(u, 'ult', null, _sc.dummy); if (S && S.ok && cardBattlePlay(u, 'ult', null, _sc.dummy, true)) { _sc.busy = true; _sc.playing = 'ult'; _sc.t0 = _scF(); return true; } }
            // (LAUNCH THE TEAM, the ACCELERATOR BUG's, throws its friends: two of its own element stand beside it for the picture)
            if (typeof METAL_MOVES !== 'undefined' && METAL_MOVES.ult[u.evolved] === 'launch') { _scLay(3); const at = _cb.slots.get(u), nb = cardHexNb(at.x, at.y).filter(c => c[0] <= at.x + 0.1 && Math.abs(c[1] - at.y) > 0.3).slice(0, 2);
                [['brawler', nb[0]], ['sniper', nb[1]]].forEach(([role, c]) => { const f = c && _scFollower({ element: u.element, role, evolved: true, level: u.level, cards: 0 }, c); if (!f) return; _sc.extra.push(f); if (_cb.squad.indexOf(f) < 0) _cb.squad.push(f); _cb.slots.set(f, { x: c[0], y: c[1] }); f.x = f.visualX = c[0]; f.y = f.visualY = c[1]; });
                const S = cardShapeFor(u, 'ult', null, _sc.dummy); if (S && S.ok && cardBattlePlay(u, 'ult', null, _sc.dummy, true)) { _sc.busy = true; _sc.playing = 'ult'; _sc.t0 = _scF(); return true; } window.__why = S && S.why; }
            _scLay(SHOWCASE.far[0]); return false; })());
        if (!played) { console.log(e.form + ': no Ultimate played ' + await pg.evaluate(() => window.__why || '')); continue; }
        const t0 = Date.now(), shots = [];
        for (let i = 0; Date.now() - t0 < ULT.for; i++) {
            await pg.screenshot({ path: tmp(i) + '.png' });
            execFileSync('convert', [tmp(i) + '.png', '-resize', ULT.w + 'x' + ULT.h + '^', '-gravity', 'center', '-extent', ULT.w + 'x' + ULT.h, '-strip', '-quality', String(ULT.quality), tmp(i) + '.jpg']);
            shots.push({ i, kb: fs.statSync(tmp(i) + '.jpg').size, ms: Date.now() - t0 });
        }
        const best = shots.reduce((a, s) => s.kb > a.kb ? s : a, shots[0]), out = path.join(ROOT, 'img/ult', e.form + '.jpg');
        fs.copyFileSync(tmp(best.i) + '.jpg', out);
        console.log(e.form + ' -> img/ult/' + e.form + '.jpg (' + Math.round(best.kb / 1024) + ' KB, ' + best.ms + ' ms after, of ' + shots.length + ')');
        await pg.waitForFunction(() => showcaseState().idle, null, { timeout: 30000 }).catch(() => {});
    }
    await b.close(); srv.close();
    if (errs.length) console.log('page errors: ' + errs.slice(0, 4).join(' | '));
    process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
