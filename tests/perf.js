// PERFORMANCE: the draw cull, and a budget that notices if it comes undone.
//
// THE REPORTED CASE: "the game runs really slow". Profiled rather than guessed
// at — the whole page booted on a stub canvas, a busy mid-game scene, and
// Node's sampling profiler over 600 real frames. Two numbers came out of it:
//
//   25,398 canvas operations per frame
//    9.46ms of pure JS per frame, 25.6% of it in one block
//
// That block was the per-object draw pass, and the reason was the cull. The
// draw list was `world.filter(t => Math.abs(t.x - player.visualX) < RENDER_DIST)`
// — column distance. But the isometric projection is horizontal in (x - y), so
// a tile twenty columns away at the same y lands 1200px right of centre. On a
// 900x700 view that filter selected 304 tiles of which 150 were on screen.
// Actors were not culled at all, and one actor costs ~200 canvas operations.
//
// Culling in screen space instead: 14,327 ops and 5.89ms. Roughly 44% fewer
// operations and 38% less JS per frame, with nothing removed from the picture.
//
// WHAT THIS SUITE GUARDS. Timing is not asserted — it varies with the machine
// and would be flaky. Canvas operation counts are deterministic, so the budget
// is in operations. The rest is the safety property: a cull that is too tight
// makes things pop in and out at the edges, so every rejection is checked
// against a conservative idea of what is visible, across the whole map.
// The scene is the facility (js/init.js boots it): the camera in the arena among its creatures and a squad.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');

const SRC = {
    game:   fs.readFileSync(path.join(ROOT, 'js/game.js'),     'utf8'),
    config: fs.readFileSync(path.join(ROOT, 'js/config.js'),   'utf8'),
    elements: fs.readFileSync(path.join(ROOT, 'js/elements.js'), 'utf8'),
    save:   fs.readFileSync(path.join(ROOT, 'js/facilitysave.js'), 'utf8'),
};

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) {
    try { fn(); console.log('  ok   ' + name); }
    catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); }
}
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); }
function ok(c, m) { if (!c) throw new Error(m); }

const W = 900, H = 700;

// A canvas that counts operations instead of performing them. Deterministic,
// and it measures the thing that actually costs: how much we ask the
// rasteriser to do.
function boot(counts) {
    const cctx = new Proxy({}, {
        get(t, k) {
            if (k === 'canvas') return { width: W, height: H };
            if (k in t) return t[k];
            return () => {
                counts.n++;
                if (k === 'createRadialGradient' || k === 'createLinearGradient')
                    return { addColorStop() { counts.n++; } };
                if (k === 'createPattern') return {};
                if (k === 'measureText') return { width: 10 };
                if (k === 'createImageData') return { data: new Uint8ClampedArray(4 * 96 * 96) };
                if (k === 'getImageData') return { data: new Uint8ClampedArray(4) };
                return undefined;
            };
        },
        set(t, k, v) { counts.n++; t[k] = v; return true; },
    });
    const sandbox = makeBrowserSandbox({});
    const el = () => ({
        style: {}, classList: { add(){}, remove(){}, contains: () => false, toggle(){} },
        textContent: '', innerHTML: '', appendChild(){}, removeChild(){},
        addEventListener(){}, remove(){}, getContext: () => cctx, setAttribute(){},
        getBoundingClientRect: () => ({ left: 0, top: 0, width: W, height: H }),
        width: W, height: H, querySelector: () => el(), querySelectorAll: () => [],
    });
    const sd = sandbox.document;
    sandbox.document = Object.assign({}, sd, { getElementById: () => el(), createElement: () => el() });
    sandbox.window = sandbox; sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox); vm.runInContext(FOE, ctx);
    for (const rel of scriptOrder()) {
        try { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel }); }
        catch (e) { /* DOM-heavy init is noisy under stubs */ }
    }
    return { run: e => vm.runInContext(e, ctx), sandbox };
}

// A busy moment in the arena: the camera among a squad of ten and a dozen hunting creatures, the facility lit (the alarm up too, till the alarms went, 2026-12-11).
const SCENE = `(function(){
    gameState.running = true; facilityBlackoutSet(false);
    unlockedElements = new Set(ELEMENTS.map(e => e.id));
    shardCount = 500;
    const O = { x: 34, y: 50 };   // open arena floor: x 26..48 at y 49..52 (js/facilitymap.js)
    player.x = player.targetX = player.visualX = O.x; player.y = player.targetY = player.visualY = O.y; player.fpPath = null;
    actors = actors.filter(a => !(!!a && !!a.isRival)); followers.length = 0; ELEMENTS.forEach(e => { followerByElement[e.id] = []; });
    for (let k = 0; k < 10; k++) {
        spawnFollowerAtCrystal(ELEMENTS[k % ELEMENTS.length].id);
        const f = followers[followers.length - 1]; f.returningToCrystal = false; f.x = O.x - 4 + (k % 5) * 2; f.y = O.y - 1 + Math.floor(k / 5) * 2; if (f.post) f.post = 'arena';
    }
    for (let i = 0; i < 12; i++) __foe(O.x - 6 + i, O.y + 1, { exact: true, walk: true });   // (twelve enemies: robots' forms, the twelve creatures of six species they were gone since 2026-12-11)
    return { tiles: world.length, actors: actors.length };
})()`;

(async () => {
    const counts = { n: 0 };
    const E = boot(counts);
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const scene = E.run(SCENE);
    E.run('for (let i = 0; i < 40; i++) render();');   // settle the caches
    ok(scene.tiles > 400, 'fixture: the facility should have built, got ' + scene.tiles);
    ok(E.run('gameState.running'), 'fixture: the loop stopped itself');

    // ─────────────────────────────────────────────────────
    group('the cull keeps everything that is visible');

    check('THE SAFETY PROPERTY: nothing on screen is ever culled', () => {
        // Swept across the whole map rather than checked at one spot: a cull
        // that is a little too tight only shows up at particular positions, as
        // things popping in and out at the edges.
        const bad = E.run(`(function(){
            const cx = canvas.width / 2, cy = canvas.height / 2;
            const misses = [];
            const B = _fp.F.bounds;
            for (let px0 = Math.floor(B.minX) - 12; px0 <= Math.ceil(B.maxX) + 12; px0 += 3) {
                for (let py0 = Math.floor(B.minY) - 1; py0 <= Math.ceil(B.maxY) + 1; py0 += 4) {
                    player.visualX = px0; player.visualY = py0;
                    for (const t of world) {
                        const dx = t.x - px0, dy = t.y - py0;
                        const sx = (dx - dy) * TILE_W + cx;
                        const sy = (dx + dy) * TILE_H + cy;
                        // Conservatively visible: any part of a tile's own
                        // diamond, or a sprite standing on it, could show.
                        const couldShow = sx > -TILE_W && sx < canvas.width + TILE_W &&
                                          sy > -TILE_H * 2 && sy < canvas.height + TILE_H * 2;
                        if (couldShow && !visibleForDraw(t.x, t.y)) {
                            misses.push(t.x + ',' + t.y + ' from ' + px0 + ',' + py0 +
                                        ' screen ' + sx.toFixed(0) + ',' + sy.toFixed(0));
                        }
                    }
                }
            }
            player.visualX = player.x; player.visualY = player.y;
            return misses.slice(0, 5);
        })()`);
        same(bad.length, 0, 'culled something visible: ' + bad.join(' | '));
    });

    check('a sprite standing below the bottom edge is kept', () => {
        // Sprites draw UPWARD from their anchor, so a tile just off the bottom
        // still puts pixels on screen. This is the margin most easily got wrong.
        const keptAt = E.run(`(function(){
            player.visualX = 10; player.visualY = 2;
            const rows = [];
            for (let below = 0; below <= 8; below++) {
                // Straight down the screen is +1 in both x and y.
                const t = { x: 10 + below, y: 2 + below };
                const dy = (below * 2) * TILE_H;
                rows.push([dy, visibleForDraw(t.x, t.y)]);
            }
            player.visualX = player.x; player.visualY = player.y;
            return rows;
        })()`);
        // Everything within 150px below the edge must survive.
        for (const [dy, kept] of keptAt) {
            if (dy <= canvasBottomMargin()) ok(kept, `a tile ${dy}px down was culled`);
        }
        function canvasBottomMargin() { return H / 2 + 150; }
    });

    check('the margins are named constants, not numbers inline', () => {
        ok(/const DRAW_CULL_SIDE/.test(SRC.game), 'no named side margin');
        ok(/const DRAW_CULL_TOP/.test(SRC.game), 'no named top margin');
        ok(/const DRAW_CULL_BOTTOM/.test(SRC.game), 'no named bottom margin');
        // Asymmetric on purpose: sprites draw upward.
        const top = SRC.game.match(/DRAW_CULL_TOP\s*=\s*TILE_H \* ([\d.]+)/);
        const bot = SRC.game.match(/DRAW_CULL_BOTTOM\s*=\s*TILE_H \* ([\d.]+)/);
        ok(top && bot, 'the margins are not both defined in tiles');
        ok(Number(bot[1]) > Number(top[1]),
           'the bottom margin must be the generous one, since sprites draw upward');
    });

    check('the player and the crystal are never culled', () => {
        // The player is the camera; other code expects the crystal in the list.
        // Anchored on the draw-list build, whatever it is called. It was
        // `world.filter(...)` inline; it is now visibleTilesForDraw(), which
        // caches the scan — the properties below are unchanged either way.
        const at = SRC.game.indexOf('let drawList=');
        const body = SRC.game.slice(at, at + 1800);   // (900 until 2026-11-07: comments in the build pushed the crystal's line past it)
        ok(at > -1, 'the draw list build could not be located');
        ok(/drawList\.push\(\{type:'player'/.test(body), 'the player is not pushed unconditionally');
        ok(/drawList\.push\(\{type:'crystal'/.test(body), 'the crystal is not pushed unconditionally');
        ok(!/visibleForDraw\(player/.test(body), 'the player is being culled');
        ok(!/visibleForDraw\(crystal/.test(body), 'the crystal is being culled');
    });

    check('the old column-distance cull is gone', () => {
        ok(!/Math\.abs\(t\.x-player\.visualX\)<RENDER_DIST/.test(SRC.game.replace(/\s/g, '')),
           'the draw list is still filtered by column distance');
    });

    // ─────────────────────────────────────────────────────
    group('the cull actually removes work');

    check('it drops roughly half the tiles the old filter kept', () => {
        const r = E.run(`(function(){
            player.visualX = player.x; player.visualY = player.y;
            const old = world.filter(t => Math.abs(t.x - player.visualX) < RENDER_DIST).length;
            const now = world.filter(t => visibleForDraw(t.x, t.y)).length;
            return { old, now };
        })()`);
        ok(r.now < r.old * 0.7,
           `expected a real reduction, got ${r.now} of ${r.old}`);
    });

    check('it culls actors too, not only tiles', () => {
        const at = SRC.game.indexOf('let drawList=');
        const body = SRC.game.slice(at, at + 1800);   // (900 until 2026-11-07: comments in the build pushed the crystal's line past it)
        ok(at > -1, 'the draw list build could not be located');
        ok(/actors\.forEach\([a-z]=>\{ if\((![a-z]\._swallowedBy && )?visibleForDraw/.test(body), 'actors are not culled');   // (one swallowed by ABSOLUTE ZERO is skipped too, build 2026-11-06n)
    });

    // A SEPARATE facility for the group below: it moves the camera all over the
    // map for hundreds of frames, and the frame-budget check further down reads
    // the shared scene as it was settled.
    const P = boot({ n: 0 });
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    P.run(SCENE);
    P.run('for (let i = 0; i < 40; i++) render();');

    // ─────────────────────────────────────────────────────
    group('the scan does not grow with the map');

    // THE SECOND REPORT: "the game's going too slow now."
    //
    // Profiled again. The draw list was `world.filter(visibleForDraw)` — every
    // tile in the world, every frame. Measured: 1256 tiles scanned to find 158
    // on screen. The column-indexed version holds flat however big the map is.
    //
    // A cache keyed on the camera was tried first and was worthless: the camera
    // moves further in one frame than any lag small enough to be safe, so it
    // rebuilt every frame and hit 0% of the time. That is why this is an index
    // and not a cache.

    check('THE SET IS IDENTICAL to the old full-world filter', () => {
        // The whole safety argument. Every candidate still goes through
        // visibleForDraw; the index only decides which candidates to offer.
        const r = P.run(`(function(){
            let mismatches = 0, frames = 0, worldMax = 0;
            const check = () => {
                const want = world.filter(t => visibleForDraw(t.x, t.y));
                const got  = visibleTilesForDraw();
                frames++; worldMax = Math.max(worldMax, world.length);
                const a = new Set(want), b = new Set(got);
                if (a.size !== b.size || [...a].some(t => !b.has(t))) mismatches++;
            };
            // The camera carried all over the facility, its rows and its columns, and the
            // corners where the isometric skew is largest.
            const B = _fp.F.bounds, put = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
            for (let leg = 0; leg < 14; leg++) {
                for (let f = 0; f < 30; f++) { put(B.minX + ((leg * 11 + f * 2) % (B.maxX - B.minX)), B.minY + ((leg * 7 + f) % (B.maxY - B.minY))); gameState.running = true; render(); check(); }
            }
            for (const [x, y] of [[B.minX, B.minY], [B.maxX, B.minY], [B.minX, B.maxY], [B.maxX, B.maxY]]) {
                put(x, y);
                for (let f = 0; f < 20; f++) { gameState.running = true; render(); check(); }
            }
            return { frames, mismatches, worldMax };
        })()`);
        ok(r.frames > 300, 'fixture: too few frames to judge — ' + r.frames);
        ok(r.worldMax > 700, 'fixture: the facility is too small to judge — ' + r.worldMax);
        same(r.mismatches, 0,
             `the indexed list differed from the full filter on ${r.mismatches} of ${r.frames} frames`);
    });

    check('it touches far fewer tiles than the world holds', () => {
        const r = P.run(`(function(){
            visibleTilesForDraw();
            const cols = tileColumns();
            let indexed = 0;
            for (const c of cols.values()) indexed += c.length;
            return { world: world.length, cols: cols.size, indexed, scan: _lastDrawScan,
                     visible: visibleTilesForDraw().length };
        })()`);
        same(r.indexed, r.world, 'the index lost tiles: ' + r.indexed + ' of ' + r.world);
        ok(r.visible < r.world / 3,
           `${r.visible} visible of ${r.world} — the scene is too small to prove anything`);
        ok(r.scan < r.world / 2,
           `scanned ${r.scan} candidates of ${r.world} tiles — the window is not bounding anything`);
    });

    check('the index is DERIVED from world, so it cannot drift', () => {
        // Anything pushed into world by anybody must appear, whoever pushed it.
        const r = P.run(`(function(){
            visibleTilesForDraw();
            const before = visibleTilesForDraw().length;
            const t = { type: 'floor', x: Math.round(player.visualX), y: Math.round(player.visualY) };
            world.push(t);
            const after = visibleTilesForDraw();
            world.pop();
            return { before, has: after.includes(t) };
        })()`);
        same(r.has, true, 'a tile pushed straight into world never reached the draw list');
    });

    check('a restart rebuilds the index rather than keeping the old one', () => {
        const r = P.run(`(function(){
            visibleTilesForDraw();
            const old = world;
            world = [{ type: 'floor', x: Math.round(player.visualX), y: Math.round(player.visualY) }];
            const got = visibleTilesForDraw();
            const fromOld = got.some(t => old.includes(t));
            world = old;
            visibleTilesForDraw();
            return { n: got.length, fromOld };
        })()`);
        same(r.fromOld, false, 'the index still held tiles from the replaced world array');
        ok(r.n <= 1, 'the fresh world should contribute at most its one tile, got ' + r.n);
    });

    // ─────────────────────────────────────────────────────
    group('the frame budget');

    // Deterministic, unlike timing: this is how much we ask the rasteriser to
    // do. Measured at 14,327 for the old scene after the cull, down from 25,398.
    const OP_BUDGET = 22500;   // 22,000 until 2026-11-14 (build 2026-11-14s), when the same scene measured 21,744 to 22,194 across runs (alone and in the full run), the code before that build 21,811 to 21,939 (its noise straddled the budget again: one full run failed at 22,024 on a frame no change of the build made heavier); 21,500 until 2026-11-07, when the same code measured 21,460 to 21,645 across runs (the scene's noise straddled it); 19,000 until the combat readability layer (docs/COMBAT.md): a hit's number over every unit, the bar's pale segment, a bite's telegraph; measured 18,821 to 20,113 across runs since

    check(`one frame issues fewer than ${OP_BUDGET} canvas operations`, () => {
        E.run('player.visualX = player.x; player.visualY = player.y;');
        E.run('render();');            // settle after the sweep moved the camera
        counts.n = 0;
        E.run('render();');
        const ops = counts.n;
        console.log(`         (measured ${ops} operations this run)`);
        ok(ops > 1000, 'suspiciously few operations — is the frame drawing at all? ' + ops);
        ok(ops < OP_BUDGET, `${ops} operations, budget ${OP_BUDGET}`);
    });

    group('a big squad');

    // REPORTED: "we need a major optimization update for when there are a lot
    // of followers". Each follower was ~210 canvas operations a frame, drawn
    // stroke by stroke; the figure is now a sprite (_virusSprite), its
    // bubbles are dropped in a crowd, and its attack effects carry no blur.
    const PER_FOLLOWER_BUDGET = 160;   // was ~250 before the sprites; 120 until the status bar, ultimate bar and name plate became slanted slabs with a status chip (docs/UI-STYLE.md); 145 until the bar's pale segment and the numbers over your own units (docs/COMBAT.md)
    check(`each extra follower on screen costs fewer than ${PER_FOLLOWER_BUDGET} canvas operations`, () => {
        const frameOps = n => {
            E.run(`(function(){ followers.forEach(f => { f.dead = true; }); actors = actors.filter(a => !a.isFollower);
                followers.length = 0; ELEMENTS.forEach(e => { followerByElement[e.id] = []; });
                for (let i = 0; i < ${n}; i++) { spawnFollowerAtCrystal(ELEMENTS[i % 6].id, FOLLOWER_TYPE_ORDER[i % 3]);   // (each one's type fixed: a random draw made the cost swing by a fifth between runs)
                   
                    const f = followers[followers.length - 1]; f.x = player.x + (i % 8) - 3.5; f.y = player.y + (i % 4) - 1.5;
                    f.returningToCrystal = false; f.stance = 'hold'; f.job = null; if (f.post) f.post = 'arena'; }
                for (let i = 0; i < 3; i++) render(); })()`);
            counts.n = 0; E.run('render();'); return counts.n;
        };
        const none = frameOps(0), many = frameOps(40);
        const per = (many - none) / 40;
        console.log(`         (measured ${per.toFixed(1)} operations per follower)`);
        ok(per > 5, 'suspiciously cheap — are the followers being drawn? ' + per);
        ok(per < PER_FOLLOWER_BUDGET, per.toFixed(1) + ' operations per follower');
    });
    check('the floor tiles are stamped from sprites, not drawn path by path', () => {
        ok(/const _spr = _floorTileSprite\(/.test(SRC.game), 'the floor branch does not use the tile sprites');
        ok(/_virusSprite\(actor, flash, er, eg, eb, wc\)/.test(fs.readFileSync(path.join(ROOT, 'js/draw.js'), 'utf8')), 'followers are not drawn from sprites');
    });

    check('the loop has exactly one driver', () => {
        same((SRC.game.match(/requestAnimationFrame\(/g) || []).length, 1,
             'the frame should be scheduled from exactly one place');
        same((SRC.game.match(/requestAnimationFrame\(gameLoop\)/g) || []).length, 1,
             'and that place is the clock, gameLoop');
        for (const f of ['game', 'config']) {
            ok(!/setInterval\(/.test(SRC[f]), f + '.js drives work on a timer as well as the frame');
        }
    });

    check('the autosave is not on the frame path', () => {
        // The save is written a few seconds apart (js/facilitysave.js FS.every),
        // never every frame.
        const every = Number((SRC.save.match(/const FS = \{[^}]*every: (\d+)/) || [])[1]);
        ok(every >= 60, 'the autosave interval is not a few seconds: ' + every);
        ok(/_fp\.saveAt\) < FS\.every\) return;/.test(SRC.save), 'the autosave is no longer throttled');
    });

    // ─────────────────────────────────────────────────────
    group('a canvas colour that was never a colour');

    check('shadowColor is never set to "none"', () => {
        // "none" is not a colour. A browser ignores the assignment and leaves
        // whatever shadow was set before in place, so the line did not do what
        // it read as; a strict canvas implementation throws on it outright.
        ok(!/shadowColor\s*=\s*[^;]*["']none["']/.test(SRC.elements),
           'elements.js still assigns "none" to shadowColor');
    });

    // THE OPTIMIZATION CHECK (build 2026-11-09d): in the browser's frame a cell drawn straight out of a big sheet (the evolved forms' are 2304 x 1152 to 4608 x 1536) cost a few ms a draw;
    // the same cell from a small canvas of its own, cut once, a few hundredths (a squad's drawn frame went from about 40 ms to 9 in headless Chromium). The picture is the same, pixel for pixel.
    group('the sprite cells');
    check('a cell is cut once from its sheet and kept: the same cell gives the same canvas, another cell another, each its own size; a cell that is not whole pixels, or no sheet, gives none (the caller draws the sheet, as before)', () => {
        const r = JSON.parse(E.run(`(function(){ const img = { k: 'sheet' }; const a = spriteCell(img, 0, 0, 144, 144), b = spriteCell(img, 0, 0, 144, 144), c = spriteCell(img, 144, 0, 144, 144);
            return JSON.stringify({ same: !!a && a === b, other: !!c && c !== a, w: a && a.width, h: a && a.height, half: spriteCell(img, 0.5, 0, 144, 144), none: spriteCell(null, 0, 0, 144, 144) }); })()`));
        ok(r.same, 'the same cell was cut again'); ok(r.other, 'another cell gave the same canvas'); same(r.w + 'x' + r.h, '144x144', 'the cell\'s size');
        same(r.half, null, 'a cell that is not whole pixels'); same(r.none, null, 'no sheet');
    });
    check('they are bounded: past SPRITE_CELL_BUDGET pixels the cells drawn least recently are let go, and the one in use is kept', () => {
        const r = JSON.parse(E.run(`(function(){ const img = { k: 'big' }, n = Math.ceil(SPRITE_CELL_BUDGET / 1e6) + 4; const first = spriteCell(img, 0, 0, 1000, 1000);
            for (let i = 1; i < n; i++) { spriteCell(img, 0, 0, 1000, 1000); spriteCell(img, i * 1000, 0, 1000, 1000); }   // (the first drawn again each time: in use)
            const kept = _spriteCells.get(img); return JSON.stringify({ px: _spriteCellPx, budget: SPRITE_CELL_BUDGET, firstKept: kept && kept.get(0) && kept.get(0).cv === first, secondKept: !!(kept && kept.get(1000 * 65536)), n }); })()`));
        ok(r.px <= r.budget, 'the cells kept: ' + r.px + ' px, over the budget ' + r.budget); ok(r.firstKept, 'the cell in use was let go'); ok(!r.secondKept, 'the cell drawn longest ago was kept');
    });
    check('an evolved body and its pool are drawn from their cells (one drawImage of the cell), and from the sheet only when no cell can be made', () => {
        const ev = fs.readFileSync(path.join(ROOT, 'js/evolution.js'), 'utf8');
        ok(/evoCellDraw\(g, img, d\.sheet, d\.cell, fr\.col, fr\.row,/.test(ev) && /evoCellDraw\(g, img, d\.ground, C, fr\.col, fr\.row,/.test(ev) && /spriteCell\(img, R\[0\], R\[1\], R\[2\], R\[3\]\)/.test(ev), 'the body and the pool cut their cells (js/evolution.js evoCellDraw, since build 2026-11-09r)');
        const r = JSON.parse(E.run(`(function(){ const d = EVOLUTIONS.rimestar, keep = d._img; d._img = { complete: true, naturalWidth: 2304, naturalHeight: 1152 };
            spawnFollowerAtCrystal('ice'); const f = followers[followers.length - 1]; f.evolved = 'rimestar'; f._moltAt = -1e9; const calls = [];
            const g = { save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {}, drawImage() { calls.push(arguments.length + ':' + (arguments[0] === d._img ? 'sheet' : 'cell')); }, globalAlpha: 1 };
            const drew = _drawEvolvedBody(f, 300, 300, g); const keepSC = spriteCell; spriteCell = () => null; _drawEvolvedBody(f, 300, 300, g); spriteCell = keepSC;
            d._img = keep; followers.pop(); actors = actors.filter(a => a !== f); return JSON.stringify({ drew, calls }); })()`));
        ok(r.drew, 'not drawn'); same(r.calls.join(), '5:cell,9:sheet', 'what was drawn');
    });

    // THE FORMS' SHEETS, CROPPED (the owner, 2026-11-09: "Crop the form sheets"; the optimization audit's 4; build 2026-11-09r): each cell cut to its picture and packed (design/evolutions/crop_sheets.js,
    // js/evopack.js); the crop checked when it was made by putting every cell back together, pixel for pixel. Here: the sheets are as js/evopack.js says, and the game finds and places each cell right.
    group('the forms\' sheets, cropped');
    const pngSize = f => { const b = fs.readFileSync(path.join(ROOT, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
    check('every form\'s sheet (and its ground pool\'s) is cropped as js/evopack.js says, no wider than 4096 px, every cell inside it and in its full cell, on the 3 px grid (whole pixels at the forms\' 2/3 size); or left whole, a full grid; together a fraction of what they were', () => {
        const r = JSON.parse(E.run(`JSON.stringify((function(){ const out = []; for (const id in EVOLUTIONS) { const d = EVOLUTIONS[id]; for (const sh of [d.sheet, d.ground]) if (sh) out.push({ id, sheet: sh, cell: d.cell, legacy: !!(d.legacy || d.aside), pack: EVO_PACK[sh] || null }); } return out; })())`));
        ok(r.length >= 30, 'only ' + r.length + ' sheets'); let full = 0, cropped = 0, now = 0, was = 0, nowCur = 0, wasCur = 0;
        for (const q of r) {
            const [W, H] = pngSize(q.sheet), P = q.pack;
            if (!P) { same(H, 8 * q.cell, q.sheet + ': neither cropped nor a full grid'); same(W % q.cell, 0, q.sheet + ': not a full grid'); full++; now += W * H; was += W * H; if (!q.legacy) { nowCur += W * H; wasCur += W * H; } continue; }
            same(W + 'x' + H, P.w + 'x' + P.h, q.sheet + ': its size is not the one js/evopack.js gives (baked again? node design/evolutions/crop_sheets.js)'); ok(W <= 4096 && H <= 4096, q.sheet + ': ' + W + ' x ' + H + ', over 4096');
            same(P.cell, q.cell, q.sheet + ': cell'); same(P.cells.length, P.cols * P.rows * 6, q.sheet + ': cells');
            for (let k = 0; k < P.cells.length; k += 6) { const [x, y, w, h, ox, oy] = P.cells.slice(k, k + 6); if (!w) continue;
                ok([x, y, w, h, ox, oy].every(Number.isInteger) && x >= 0 && y >= 0 && x + w <= W && y + h <= H, q.sheet + ': cell ' + k / 6 + ' outside its sheet');
                ok(ox >= 0 && oy >= 0 && ox + w <= q.cell && oy + h <= q.cell, q.sheet + ': cell ' + k / 6 + ' outside its full cell'); ok(ox % 3 === 0 && oy % 3 === 0, q.sheet + ': cell ' + k / 6 + ' off the 3 px grid'); }
            cropped++; now += W * H; was += P.cols * q.cell * 8 * q.cell; if (!q.legacy) { nowCur += W * H; wasCur += P.cols * q.cell * 8 * q.cell; }
        }
        ok(cropped >= 30, 'only ' + cropped + ' cropped'); ok(now < was * 0.5, 'unpacked ' + Math.round(now * 4 / 1048576) + ' MB of ' + Math.round(was * 4 / 1048576));
        process.stdout.write('    (the sheets unpacked: ' + Math.round(was * 4 / 1048576) + ' MB as baked, ' + Math.round(now * 4 / 1048576) + ' MB now; today\'s forms\' ' + Math.round(wasCur * 4 / 1048576) + ' MB -> ' + Math.round(nowCur * 4 / 1048576) + ' MB; ' + cropped + ' cropped, ' + full + ' whole)\n');
    });
    check('a cell is found in either kind of sheet: a cropped one (the size js/evopack.js gives) by its place in the pack, a full one (a bake not cropped yet) on its grid; an empty cell draws nothing', () => {
        const r = JSON.parse(E.run(`JSON.stringify((function(){ const d = EVOLUTIONS.sundew, P = EVO_PACK[d.sheet], k = (5 * P.cols + 17) * 6;
            const cropped = evoCellRect({ naturalWidth: P.w, naturalHeight: P.h }, d.sheet, d.cell, 17, 5, [0,0,0,0,0,0]), whole = evoCellRect({ naturalWidth: P.cols * d.cell, naturalHeight: 8 * d.cell }, d.sheet, d.cell, 17, 5, [0,0,0,0,0,0]);
            const calls = []; const g = { drawImage() { calls.push(arguments.length); } }, P2 = Object.assign({}, P, { cells: P.cells.slice() }); P2.cells[k + 2] = 0; const keep = EVO_PACK[d.sheet]; EVO_PACK[d.sheet] = P2;
            evoCellDraw(g, { naturalWidth: P.w, naturalHeight: P.h }, d.sheet, d.cell, 17, 5, 0, 0, 1); EVO_PACK[d.sheet] = keep;
            return { cropped, want: P.cells.slice(k, k + 6), whole, C: d.cell, emptyDraws: calls.length }; })())`));
        same(r.cropped.join(), r.want.join(), 'the cropped sheet\'s cell'); same(r.whole.join(), [17 * r.C, 5 * r.C, r.C, r.C, 0, 0].join(), 'the full sheet\'s cell'); same(r.emptyDraws, 0, 'an empty cell drew');
    });
    check('a body from a cropped sheet is drawn where its full cell was: its picture at the anchor plus its place in the cell, at the form\'s size; a portrait\'s part is cut from the full cell put back together (js/commandcenter.js, js/radialmenu.js)', () => {
        const r = JSON.parse(E.run(`JSON.stringify((function(){ const d = EVOLUTIONS.rimestar, P = EVO_PACK[d.sheet], keep = d._img; d._img = { complete: true, naturalWidth: P.w, naturalHeight: P.h };
            spawnFollowerAtCrystal('ice'); const f = followers[followers.length - 1]; f.evolved = 'rimestar'; f._moltAt = -1e9; f.dirX = 1; f.dirY = 0; const calls = [];
            const g = { save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {}, drawImage() { calls.push(Array.prototype.slice.call(arguments, 1)); }, globalAlpha: 1 };
            const keepF = frame; frame = 0; _drawEvolvedBody(f, 300, 300, g); frame = keepF; const fr = { col: 0, row: _evoFacing(f) }, k = (fr.row * P.cols + fr.col) * 6, c = P.cells.slice(k, k + 6), s = EVO_SCALE;
            d._img = keep; followers.pop(); actors = actors.filter(a => a !== f);
            return { call: calls[0], want: [300 + (c[4] - d.anchor[0]) * s, 300 + (c[5] - d.anchor[1]) * s, c[2] * s, c[3] * s] }; })())`));
        same(r.call.map(v => +v.toFixed(6)).join(), r.want.map(v => +v.toFixed(6)).join(), 'where the body was drawn');
        for (const f of ['js/commandcenter.js', 'js/radialmenu.js']) ok(/evoCellPart\(g, im, d\.sheet, C, 0, 2, 8 \* k, 6 \* k, 128 \* k, 128 \* k,/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f + ': the portrait is not drawn through evoCellPart');
        ok(/cg\.drawImage\(img, R\[0\], R\[1\], R\[2\], R\[3\], R\[4\], R\[5\], R\[2\], R\[3\]\); g\.drawImage\(cv, rx, ry, rw, rh, dx, dy, dw, dh\);/.test(fs.readFileSync(path.join(ROOT, 'js/evolution.js'), 'utf8')), 'a portrait is not cut from the full cell put back together');
    });

    // ─────────────────────────────────────────────────────
    group('the readout\'s draw split (the owner, 2026-12-13, on a 2020 iPad Pro: "Measure first"; docs/VIEW-3D.md §9)');
    check('Settings → PERFORMANCE shows the draw in its parts: 3D (and its prep, shadows, scene, ink line and pass over the screen), the 2D canvas, the battle edges, the HUD, and the DOM work; each smoothed from what each drawn frame measured', () => {
        const r = JSON.parse(E.run(`(function(){ const keep = perfReadout, said = []; perfReadout = true; const ft = ctx.fillText; ctx.fillText = function (t) { said.push(String(t)); };
            const V = VIEW3D.showing, VV = VIEW3D.view, pn = performance.now; let clock = 0; performance.now = () => (clock += 0.25); _perf.parts = null; _perf.acc = null;   /* (the sandbox's clock stands still: one that moves a quarter of a ms each reading) */
            for (let i = 0; i < 5; i++) render();
            const o2d = perfParts().o2d;
            /* the 3D view's parts, as the view gives them (js/view3d.js view3dDraw reads them from VIEW3D.view.stats.t): a stand-in view that measured 1, 2, 3, 4 and 5 ms */
            VIEW3D.showing = true; VIEW3D.view = { draw() {}, stats: { t: { prep: 1, shadow: 2, scene: 3, ink: 4, comp: 5 } } }; _perf.parts = null; _perf.acc = null; perfFrameStart(); view3dDraw([]); perfFrameEnd();
            const one = perfParts(); VIEW3D.showing = V; VIEW3D.view = VV;
            /* a step with no picture adds nothing */
            _perf.parts = null; _perf.acc = null; _simGhost = true; perfPartAdd('v3', 9); _simGhost = false; const ghost = _perf.acc ? (_perf.acc.v3 || 0) : 0;
            said.length = 0; drawPerfReadout(); ctx.fillText = ft; perfReadout = keep; performance.now = pn;
            return JSON.stringify({ keys: Object.keys(perfParts()), o2d, one, ghost, said }); })()`));
        same(r.keys.join(), 'v3,v3prep,v3shadow,v3scene,v3ink,v3comp,o2d,edge,hud,dom', 'the parts');
        ok(r.o2d > 0, 'the 2D canvas measured: ' + r.o2d);
        same([r.one.v3prep, r.one.v3shadow, r.one.v3scene, r.one.v3ink, r.one.v3comp].map(v => +v.toFixed(4)).join(), '0.05,0.1,0.15,0.2,0.25', 'the view\'s five parts, smoothed (a twentieth of one frame\'s)');
        ok(r.one.v3 >= 0, 'the 3D part measured round the view\'s drawing: ' + r.one.v3); same(r.ghost, 0, 'a step with no picture adds nothing');
        const said = r.said.join('\n');
        ok(/frame \d+ ms = logic [\d.]+ \+ draw [\d.]+/.test(said), 'the frame\'s line: ' + said);
        ok(/draw: 3D [\d.]+ 2D [\d.]+ edge [\d.]+ HUD [\d.]+/.test(said), 'the draw\'s parts: ' + said);
        ok(/3D: prep [\d.]+ shad [\d.]+ scene [\d.]+/.test(said) && /ink [\d.]+ comp [\d.]+/.test(said), 'the 3D view\'s parts: ' + said);
        ok(/DOM [\d.]+ \(not in draw\)/.test(said), 'the DOM work: ' + said);
        const split = r.said.filter(l => /^(draw: |  3D: |      ink |DOM )/.test(l)); same(split.length, 4, 'the split\'s four lines');
        ok(split.every(l => l.length <= 42), 'each of the split\'s lines fits the readout\'s box (262 px of 10 px monospace) with three-figure times: ' + split.filter(l => l.length > 42).join(' | '));
    });

    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    process.exit(failures ? 1 : 0);
})();
