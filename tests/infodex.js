// THE INFO PANEL (js/infodex.js): the long-press ring's INFO, an index of everything in the facility with a description of each, in the layout style.
// ASKED: "make the info tab work again with the new menu. Make it an actual index of everything and give it a description. And get rid of the long hold press options that don't make sense, like switch."
// The panel opens on the READOUT of what was pressed (a follower, a clone or a creature: its live numbers, then a way into its entry), its INDEX has four tabs (ALLIES, ENEMIES, ELEMENTS, RULES), and
// every entry's numbers are read off the game's own constants. The ring offers only what means something: POSITION, INFO and CALL BACK on the ground, INFO, ROSTER CARD and CALL BACK on a follower, INFO on a
// creature, with ATTACK (or STOW) above it only while a weapon is in hand: the Gunslinger's machine gun, the one personal weapon since build 2026-11-17at (the entry is THE LOCK & THE GUN).
// (The strip game's pages — pylons, power, nests, the work crew, the pylon codex — and its ring options went with it.)
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    ok(run('facilityPlay === true'), 'fixture: the page did not boot the facility');
    run(`gameState.running = true; facilityBlackoutSet(false); canvas.width = 390; canvas.height = 760;`);
    ok(run('followers.length') >= 1, 'fixture: the facility started with no followers');
    const open = (sub) => { run('globalThis.__sub = ' + (sub || 'null')); run(`openInfoPanel(null, __sub)`); };
    const openIndex = () => run('openInfoPanel(null, null); _ipGo("codex")');
    const tap = (x, y) => run(`_handleInfoPanelTap(${x}, ${y})`);
    const mid = r => [Math.round(r.x + r.w / 2), Math.round(r.y + r.h / 2)];
    const ENEMY = '{ x: 5, y: 2, health: 40, maxHealth: 60, dead: false, power: 18, moveSpeed: 0.02, isFollower: true, isRival: true, team: "red", role: "brawler", element: "fire", level: 3 }';   // (a robot\'s form: the ant scout it was went with the creatures, 2026-12-11)

    group('THE INDEX: everything, each with a description');
    check('every entry has a name, a category, a one-line summary and a description; ids are unique', () => {
        const E = J('infoEntries()'), cats = J('INFO_CATS.map(c => c.id)');
        ok(E.length >= 15, 'only ' + E.length + ' entries');
        same(new Set(E.map(e => e.id)).size, E.length, 'duplicate ids');
        for (const e of E) { ok(e.name && e.sub && e.text.length && e.text.every(t => t.length > 20), e.id + ' is thin'); ok(cats.includes(e.cat), e.id + ' has category ' + e.cat); }
    });
    check('three tabs — ALLIES, ELEMENTS, RULES (ENEMIES went with the creatures, 2026-12-11) — and every one has something in it; the elements tab lists the chart and the nine (the six, BLOOM, build 2026-11-08i, WATER, docs/WATER-LINE.md stage 1, and GROUND, docs/GROUND-LINE.md stage 1)', () => {
        same(J('INFO_CATS.map(c => c.id)').join(), 'allies,elements,rules', 'the tabs');
        const E = J('infoEntries()');
        for (const c of ['allies', 'elements', 'rules']) ok(E.some(e => e.cat === c), c + ' is empty');
        openIndex(); run(`_infoCat = 'elements'`);
        let navs = 0; for (let n = 0; n < 8; n++) { run(`_infoPageNo = ${n}`); const L = J('_ipLayout()'); if (n >= L.pages) break; navs += L.placed.filter(p => p.it.k === 'nav').length; }   // (the list may run to a second page on a phone)
        same(navs, 12, 'the chart and the eleven elements (METAL, 2026-12-27: docs/METAL-LINE.md §6; ROCK, 2026-12-26: docs/ROCK-LINE.md)');
        for (const id of J('ELEMENTS.filter(e => !e.none).map(e => e.id)')) ok(E.some(e => e.id === 'el_' + id && e.cat === 'elements'), 'no entry for ' + id);   // (NO ELEMENT is no element: the ENERGY CARDS entry says what it is, build 2026-11-09s)
        run('closeInfoPanel(); _infoPageNo = 0');
    });
    check('the numbers in the descriptions are the game\'s own constants', () => {
        const rows = id => J(`infoEntry('${id}').rows`).map(r => r.join(' '));
        ok(rows('recruit').some(r => r.includes(run('RECRUIT_COST') + ' ◆')), 'the recruit price');
        ok(rows('squad').some(r => r.includes(run('PARTY.max') + ' at once')), 'the squad\'s size');
        ok(rows('evolution').some(r => r.includes('level ' + run('EVOLVE_LEVEL'))), 'the evolution level');
        ok(rows('gun').some(r => r.includes('within ' + run('TARGET.range') + ' tiles')), 'the lock\'s reach'); ok(rows('gun').some(r => r === 'THE GUN HOLDS ' + run('PLAYER_AMMO_MAX') + ' rounds'), 'what the gun holds');
        same(run(`infoEntry('gun').name`), 'THE LOCK & THE GUN', 'the entry (everyone locks on; only the Gambler shoots, build 2026-11-17at)'); ok(rows('gun').some(r => r === 'THE GUN the Gambler\'s machine gun'), 'whose the gun is: ' + rows('gun').join(' | '));
        ok(rows('relays').some(r => r === 'RELAY NODES ' + run('_fp.F.relays.length')), 'the relay count');   // (relays are small wall nodes since build 2026-11-07qq: the junction turns them all on)
        ok(rows('crystal').some(r => r.includes(run('crystal.maxHealth') + ' HP')), 'the Crystal\'s health');
    });
    check('the element entries say what each beats and is beaten by, as the game plays it; BLOOM\'s says its place on the element chart (beats WATER, ROCK and GROUND), never found, and that its hits mend', () => {
        { const rows = J(`infoEntry('el_blossom').rows`).map(r => r.join(' ')), text = J(`infoEntry('el_blossom').text`).join(' ');
          for (const w of ['BEATS WATER', 'BEATS ROCK', 'BEATS GROUND', 'WEAK TO FIRE', 'WEAK TO ICE', 'WEAK TO TOXIC', 'WEAK TO METAL']) ok(rows.some(r => r.indexOf(w) === 0), 'BLOOM\'s match-ups lack ' + w + ': ' + rows.join(' | ')); ok(!rows.some(r => /^BEATS ELECTRIC|^WEAK TO FLUX/.test(r)), 'BLOOM still has the wheel\'s match-ups'); ok(rows.some(r => /^MEND 2% · 4 tiles/.test(r)), 'its MEND'); ok(/never found/.test(text) && /purification module/.test(text), 'how it is made'); }
        for (const id of J('ELEMENTS.filter(e => !e.converted && !e.none).map(e => e.id)')) {
            const idOf = n => n.toLowerCase() === 'bloom' ? 'blossom' : n.toLowerCase(), rows = J(`infoEntry('el_${id}').rows`), beats = rows.filter(r => r[0] === 'BEATS'), weak = rows.filter(r => r[0] === 'WEAK TO');
            same(beats.length + ':' + weak.length, '3:' + J(`ELEMENT_BEATEN_BY[${JSON.stringify(id)}].length`), id + '\'s match-ups (the element chart: the three it beats, and every one that beats it)'); ok(weak.length >= 1, id + ' is beaten by nothing');
            for (const b of beats) ok(run(`getElementMultiplier(${JSON.stringify(id)}, ${JSON.stringify(idOf(b[1]))})`) > 1, id + ' does not beat ' + b[1]);
            for (const w of weak) ok(run(`getElementMultiplier(${JSON.stringify(idOf(w[1]))}, ${JSON.stringify(id)})`) > 1, w[1] + ' does not beat ' + id);
        }
    });
    check('nothing of the strip game is described: no pylons, zones, waves, nests or work crew in any entry', () => {
        const all = J('infoEntries()').map(e => e.name + ' ' + e.sub + ' ' + e.text.join(' ') + ' ' + e.rows.map(r => r.join(' ')).join(' ')).join(' ');
        for (const w of [/\bpylons?\b/i, /\bzones?\b/i, /\bwaves?\b/i, /\bnests?\b/i, /work crew/i, /BUILD (A|THE) (GENERATOR|CONNECTOR)/i]) ok(!w.test(all), 'an entry still mentions ' + w);
        same(run('typeof openPylonCodex'), 'undefined', 'the pylon codex is back');
    });

    group('THE PANEL: tabs, entries, back, close');
    check('the index opens on three tabs; a tab changes the list; an entry opens its page; BACK returns to the index', () => {
        openIndex();
        let L = J('_ipLayout()'); same(L.tabs.length, 3, 'tabs'); same(L.title, 'INDEX', 'title');
        const rules = L.tabs.find(t => t.id === 'rules'); tap(...mid(rules));
        same(run('_infoCat'), 'rules', 'tab');
        L = J('_ipLayout()'); const nav = L.placed.find(p => p.it.k === 'nav'); ok(nav && nav.it.page === 'e:crystal', 'first rules entry is ' + (nav && nav.it.page));
        tap(L.ix + 20, nav.y + 20);
        same(run('infoPanelPage'), 'e:crystal', 'page'); L = J('_ipLayout()');
        same(L.title, 'RULES', 'title is the category'); ok(L.placed.some(p => p.it.k === 'head' && p.it.t === 'THE CRYSTAL'), 'no name');
        const back = L.buttons.find(b => b.id === 'back'); tap(...mid(back)); same(run('infoPanelPage'), 'codex', 'back to the index');
        const close = J('_ipLayout()').buttons.find(b => b.id === 'close'); tap(...mid(close)); same(run('infoPanelOpen'), false, 'closed');
    });
    check('tapping outside the panel closes it', () => { openIndex(); tap(1, 1); same(run('infoPanelOpen'), false, 'closed'); });
    check('opened on nothing there is no readout to go back to, so the index has no BACK button', () => {
        openIndex(); ok(!J('_ipLayout()').buttons.some(b => b.id === 'back'), 'a back button with nowhere to go'); run('closeInfoPanel()');
    });
    check('a panel opened on the ground reads NOTHING HERE and its INDEX button turns to the index', () => {
        open('null'); let L = J('_ipLayout()'); same(L.title, 'NOTHING HERE', 'title'); ok(L.placed.some(p => p.it.k === 'text' && /open the INDEX/.test(p.it.t)), 'no hint');
        const idx = L.buttons.find(b => b.id === 'back'); ok(idx && /INDEX/.test(idx.label), 'no INDEX button: ' + JSON.stringify(L.buttons.map(b => b.label)));
        tap(...mid(idx)); same(run('infoPanelPage'), 'codex', 'the index'); run('closeInfoPanel()');
    });

    group('THE READOUT: what you pressed, then a way into its entry');
    check('a follower that has not evolved says how far it is from evolving (EVOLVES: the level, the levels and the XP to go) under its LEVEL, and an evolved one says EVOLVED', () => {
        run('(function(){ const f = followers[0]; f.evolved = undefined; f.level = 7; f.xp = xpForLevel(7) + 85; })()'); open('{ follower: followers[0] }');
        let L = J('_ipLayout()'), pair = k => (L.placed.find(p => p.it.k === 'pair' && p.it.a === k) || { it: {} }).it.b; same(pair('LEVEL'), '7  ·  84 XP TO NEXT', 'level'); same(pair('EVOLVES'), 'AT LV 8 · 1 LEVEL · 84 XP TO GO', 'evolves');   // (level 8 with an energy card since build 2026-11-09s)
        run('(function(){ const f = followers[0]; f.evolved = "seeper"; })()'); L = J('_ipLayout()'); same(pair('EVOLVES'), undefined, 'an evolved one has no EVOLVES'); same(pair('EVOLVED'), 'YES', 'it says it has');
        run('(function(){ const f = followers[0]; f.evolved = undefined; })()'); run('closeInfoPanel()');
    });
    check('a follower: its live numbers (level, element, personality, HP, stats, traits), ABOUT its kind and its element', () => {
        open('{ follower: followers[0] }');
        const L = J('_ipLayout()'); same(L.title, run('unitTypeLabel(followers[0])'), 'title');
        const keys = L.placed.filter(p => p.it.k === 'pair').map(p => p.it.a); for (const k of ['LEVEL', 'ELEMENT', 'PERSONALITY', 'HP', 'SPEED', 'ATK / DEF', 'COMBAT', 'NATURAL', 'PERK']) ok(keys.includes(k), k + ' missing');
        const navs = L.placed.filter(p => p.it.k === 'nav').map(p => p.it.page); ok(navs.includes('e:squad') && navs.includes('e:el_' + run('followers[0].element')), JSON.stringify(navs));
        same(run('infoEntryForSubject({ follower: followers[0] })'), 'squad', 'the entry of its kind');
        const about = L.placed.find(p => p.it.page === 'e:squad'); tap(L.ix + 20, about.y + 20); same(run('infoPanelPage'), 'e:squad', 'opened the entry');
        tap(...mid(J('_ipLayout()').buttons.find(b => b.id === 'back'))); same(run('infoPanelPage'), 'codex', 'back goes to the index');
        tap(...mid(J('_ipLayout()').buttons.find(b => b.id === 'back'))); same(run('infoPanelPage'), null, 'and back again to the readout');
        run('closeInfoPanel()');
    });
    check('a follower holding a room says which (HOLDS)', () => {
        run(`globalThis.__h = followers[0]; partyPost(__h, partyRoomOf(__h), true);`);
        open('{ follower: __h }'); const L = J('_ipLayout()'); const holds = L.placed.find(p => p.it.k === 'pair' && p.it.a === 'HOLDS'); ok(holds, 'no HOLDS row');
        same(holds.it.b, run('partyRoomName(__h.post).toUpperCase()'), 'the room'); run('closeInfoPanel(); partyCall(__h, true);');
    });
    check('an enemy (a robot\'s form): its level, element, HP, power and speed, and its element (ABOUT the creatures went with them, 2026-12-11)', () => {
        open('{ enemy: ' + ENEMY + ' }');
        const L = J('_ipLayout()'); ok(/FIRE BRAWLER/.test(L.title), 'enemy title ' + L.title);
        ok(L.placed.some(p => p.it.k === 'pair' && p.it.a === 'HP' && p.it.b === '40 / 60'), 'enemy HP'); ok(L.placed.some(p => p.it.k === 'pair' && p.it.a === 'LEVEL' && p.it.b === '3'), 'enemy level');
        ok(L.placed.some(p => p.it.page === 'e:el_fire'), 'no way into its element');
        same(run('infoEntryForSubject({ enemy: __sub.enemy })'), null, 'the entry'); run('closeInfoPanel()');
    });
    check('INFO in the ring opens the info page (js/unitinfo.js) of the follower or the robot\'s creature that was pressed (2026-12-27: the owner, "Make sure that brings up a proper info page about the creature"), and this panel stays shut; on the bare floor it is the INDEX', () => {
        run(`globalThis.__uio = unitInfoOpen; globalThis.__pages = []; unitInfoOpen = u => { __pages.push(u); };`);
        try {
            run(`commandMode = true; commandTarget = null; commandFollowerTarget = null; commandEnemyTarget = ${ENEMY}; selectedRadialAction = 'info'; executeCommand();`);
            same(run('__pages.length === 1 && __pages[0].isRival === true && !infoPanelOpen'), true, 'the enemy\'s page');
            run(`commandMode = true; commandTarget = null; commandFollowerTarget = followers[0]; commandEnemyTarget = null; selectedRadialAction = 'info'; executeCommand();`);
            same(run('__pages.length === 2 && __pages[1] === followers[0] && !infoPanelOpen'), true, 'the follower\'s page');
            run(`commandMode = true; commandTarget = { x: 1, y: 1 }; commandFollowerTarget = null; commandEnemyTarget = null; selectedRadialAction = 'info'; executeCommand();`);
            same(run('__pages.length === 2 && infoPanelOpen && infoPanelPage'), 'codex', 'the floor\'s');
        } finally { run('unitInfoOpen = __uio; closeInfoPanel(); commandTarget = null; commandEnemyTarget = null; commandFollowerTarget = null;'); }
        same(run('infoPanelSubject'), null, 'closing forgets the subject');
    });

    group('IT FITS: every page inside the panel, long ones in pages');
    for (const [w, h] of [[390, 700], [900, 700], [360, 480]]) {
        check(`at ${w}x${h} every page keeps its rows and buttons inside the panel`, () => {
            run(`canvas.width = ${w}; canvas.height = ${h}`);
            const pages = ['codex', ...J('infoEntries().map(e => "e:" + e.id)')];
            for (const p of pages) {
                run(`openInfoPanel(null, null); _ipGo(${JSON.stringify(p)});`);
                for (let n = 0; n < 8; n++) {
                    run(`_infoPageNo = ${n}`);
                    const L2 = J('_ipLayout()'); if (n >= L2.pages) break;
                    ok(L2.px >= 0 && L2.px + L2.pw <= w, p + ' wider than the screen');
                    for (const q of L2.placed) ok(q.y >= L2.py + 50 && q.y + q.h <= L2.py + L2.ph - 60, `${p} p${n}: a row at ${q.y}+${q.h} outside ${L2.py}..${L2.py + L2.ph}`);
                    for (const b of L2.buttons) ok(b.x >= L2.px && b.x + b.w <= L2.px + L2.pw && b.y + b.h <= L2.py + L2.ph, p + ' button outside');
                    // the paragraphs are wrapped to the panel's width (an entry's one-line SUB under its name is not wrapped: it is fitted, below)
                    for (const q of L2.placed) if (q.it.k === 'text' && !(n === 0 && q === L2.placed[1] && p !== 'codex')) ok(q.it.t.length <= L2.chars + 1, `${p}: a line of ${q.it.t.length} chars over ${L2.chars}`);
                }
            }
            run('closeInfoPanel(); _infoPageNo = 0');
        });
    }
    check('an entry\'s one-line SUB is drawn fitted to the panel\'s width (uiCaptionFit), never clipped, however narrow the phone', () => {
        const src = rd('js/infodex.js');
        ok(/\{ k: "text", t: e\.sub\.toUpperCase\(\), c: "#7f93bd" \}/.test(src), 'the sub is not the second item of an entry page');
        ok(/else if \(it\.k === "text"\) uiCaptionFit\(it\.t, L\.ix, cy, it\.c \|\| "#c8d4f0", "left", 14, L\.iw\);/.test(src), 'a text line is not fitted to the panel');
    });
    check('a page that is too tall is split, and the middle button turns the pages round', () => {
        run('canvas.width = 360; canvas.height = 480; openInfoPanel(null, null); _ipGo("e:squad")');
        let L = J('_ipLayout()'); ok(L.pages > 1, 'one page of ' + L.placed.length + ' rows'); const pg = L.buttons.find(b => b.id === 'page'); ok(pg, 'no page button');
        tap(...mid(pg)); same(J('_ipLayout()').page, 1, 'page 2'); for (let i = 1; i < L.pages; i++) tap(...mid(J('_ipLayout()').buttons.find(b => b.id === 'page'))); same(J('_ipLayout()').page, 0, 'wraps to page 1');
        run('closeInfoPanel(); canvas.width = 390; canvas.height = 760');
    });
    check('it draws without throwing (the readout, the index, an entry), in the layout style', () => {
        run('openInfoPanel(null, { follower: followers[0] }); drawInfoPanel(); _ipGo("codex"); drawInfoPanel(); _ipGo("e:relays"); drawInfoPanel(); _ipGo(null); closeInfoPanel();');
        ok(/function drawInfoPanel/.test(rd('js/infodex.js')), 'no info panel');
        ok(!/font = "\d+px monospace"/.test(rd('js/infodex.js')), 'small monospace type');
    });

    group('THE RING: only options that mean something');
    const ringPick = (dx, dy) => { run(`commandMode = true; commandX = 200; commandY = 300; dragDX = ${dx}; dragDY = ${dy}; drawRadialMenu();`); const a = run('selectedRadialAction'); run('commandMode = false'); return a; };
    check('no SWITCH, no generator or pylon options: the catch-alls are gone from the ring, the tap path and the commands', () => {
        const src = rd('js/draw.js') + rd('js/input.js') + rd('js/commands.js');
        ok(!/switch_context|convert_pylon|"mk2"|"demolish"|"reconstruct"/.test(src), 'a strip-game option is still wired up');
        ok(!/"SWITCH"|TURN O(N|FF)|(OPEN|CLOSE) CIRCUIT|"RECLAIM"|"DESTROY"/.test(rd('js/draw.js')), 'a strip-game label is still drawn');
    });
    check('on the ground: POSITION below, INFO on the right, nothing above or on the left', () => {
        run(`commandTarget = { x: 1, y: 1 }; commandFollowerTarget = null; commandEnemyTarget = null;`);
        same(ringPick(0, 60), 'position', 'down'); same(ringPick(60, 0), 'info', 'right'); same(ringPick(0, -60), null, 'up'); same(ringPick(-60, 0), null, 'left');
        run('commandTarget = null');
    });
    check('a tap on the open ring takes what the ring drew there: one list for both (js/draw.js ringOptions), no second copy in js/input.js; a side with nothing on it does nothing', () => {
        const I = rd('js/input.js'); ok(/selectedRadialAction = ringPick\(relX, relY\);/.test(I), 'the tap does not ask the ring\'s own list'); ok(!/selectedRadialAction = "/.test(I), 'js/input.js has a copy of the ring of its own');
        run(`commandTarget = { x: 1, y: 1 }; commandFollowerTarget = null; commandEnemyTarget = null;`);
        same(run('[ringPick(0, 60), ringPick(60, 0), ringPick(0, -60), ringPick(-60, 0)].join()'), 'position,info,,', 'the floor\'s'); run('commandTarget = null');
    });
    check('your follower: INFO on the right, ROSTER CARD above, which opens the roster on its card; nothing on the left (RE-ROLL went on 2026-12-27: the owner, "get rid of that re-roll option"), nothing below while it follows you', () => {
        run(`ccOpen = function () { globalThis.__ccOpened = (globalThis.__ccOpened || 0) + 1; }; ccClose = function () {}; commandTarget = null; commandEnemyTarget = null; commandFollowerTarget = followers[0]; __ccOpened = 0; ccClearSelection();`);
        same(ringPick(60, 0), 'info', 'right'); same(ringPick(0, -60), 'roster_card', 'up'); same(ringPick(-60, 0), null, 'left'); ok(!/reroll|RE-ROLL"/.test(rd('js/draw.js') + rd('js/commands.js') + rd('js/input.js')), 'RE-ROLL is still wired to the ring'); same(ringPick(0, 60), null, 'down');
        run(`commandMode = true; selectedRadialAction = 'roster_card'; executeCommand();`);
        same(run('__ccOpened'), 1, 'the roster did not open'); same(run('ccSelectionList().length'), 1, 'not picked'); same(run(`ccSelectionList()[0] === followers[0]`), true, 'wrong unit picked');
        same(run(`ccFocusUnit() === followers[0]`), true, 'the carousel is not on its card'); run('ccClose(); ccClearSelection(); commandFollowerTarget = null;');
    });
    check('CALL BACK (the owner, 2026-12-27: "whenever a follower is positioned, you can call them back"): while one holds the spot it was sent to, its ring has it below and the floor\'s ring above; the one pressed comes, or from the floor all of them, and it is gone again', () => {
        const st = () => J('followers.slice(0, 3).map(f => unitStatus(f).text)').join(), exec = (who, act) => run(`commandMode = true; commandTarget = { x: 1, y: 1 }; commandEnemyTarget = null; commandFollowerTarget = ${who}; selectedRadialAction = '${act}'; executeCommand();`), n = run('Math.min(3, followers.length)'), all = w => Array(n).fill(w).join();
        run('followers.slice(0, 3).forEach(f => { f.post = null; f.job = null; f.stance = "follow"; }); squadMode = "all";');
        try {
            exec('null', 'position'); same(st(), all('HOLDING'), 'POSITION'); run('commandFollowerTarget = followers[0]'); same(ringPick(0, 60), 'call_back', 'its ring, below'); run('commandFollowerTarget = null; commandTarget = { x: 1, y: 1 }'); same(ringPick(0, -60), 'call_back', 'the floor\'s, above');
            exec('followers[0]', 'call_back'); same(run('unitStatus(followers[0]).text'), 'FOLLOWING', 'the one pressed'); same(run('followersPlaced().length'), n - 1, 'the others still hold'); same(run('followers[0].stance + (followers[0].job === null)'), 'followtrue', 'its order');
            exec('null', 'position'); exec('null', 'call_back'); same(st(), all('FOLLOWING'), 'all of them'); run('commandTarget = { x: 1, y: 1 }; commandFollowerTarget = null'); same(ringPick(0, -60), null, 'the floor\'s ring after');
        } finally { run('followersCallBack(followersPlaced()); commandTarget = null; commandFollowerTarget = null;'); }
    });
    check('IN A CARD BATTLE (the owner, the same day: "I shouldn\'t be able to position my creatures inside of a creature battle"): nothing on the floor, INFO alone on a creature of either side, and no way round it: POSITION\'s order and MOVE TO\'s are refused', () => {
        run('globalThis.__cba = cardBattleActive; cardBattleActive = () => true;');
        try {
            run('commandTarget = { x: 1, y: 1 }; commandFollowerTarget = null; commandEnemyTarget = null;'); same(run('ringOptions().opts.length'), 0, 'the floor'); run('handleLongHold(5, 5)'); same(run('commandMode'), false, 'a long press on the floor');
            for (const [k, w] of [['commandFollowerTarget', 'followers[0]'], ['commandEnemyTarget', ENEMY]]) { run(`commandFollowerTarget = null; commandEnemyTarget = null; ${k} = ${w};`); same(run('ringOptions().opts.map(o => o.label).join()'), 'INFO', k); }
            run('commandFollowerTarget = null; commandEnemyTarget = null; issueMoveCommand({ x: 1, y: 1 });'); same(run('followersPlaced().length'), 0, 'POSITION\'s order');
            run('_sfMoveTo = followers[0]; partyFlyMoveTap({ x: 1, y: 1 });'); same(run('followersPlaced().length'), 0, 'MOVE TO');
        } finally { run('cardBattleActive = __cba; commandFollowerTarget = null; commandEnemyTarget = null; commandTarget = null; commandMode = false; _sfMoveTo = null;'); }
    });
    check('a creature, with no weapon in hand (everyone but a Gambler with the locker\'s machine gun, build 2026-11-17at): INFO on the right and nothing else, no ATTACK drawn, no ammunition under the ring; with the machine gun in hand: ATTACK (or STOW) above and INFO on the right, nothing below or on the left, the rounds under the ring', () => {
        run(`commandFollowerTarget = null; commandTarget = null; commandEnemyTarget = ${ENEMY}; playerAttackMode = false;
            globalThis.__ring = { b: drawRadialButton, c: _radialCaption, cls: playerClassKey, perks: new Set(classPerks), inv: JSON.stringify(playerInv), seen: new Set(classSeen), drawn: [], said: [] };
            drawRadialButton = function (x, y, label) { __ring.drawn.push(label); return __ring.b.apply(this, arguments); }; _radialCaption = function (text) { __ring.said.push(text); return __ring.c.apply(this, arguments); };`);
        const drawn = () => { const d = J('[__ring.drawn.join(), __ring.said.join()]'); run('__ring.drawn = []; __ring.said = []'); return d.join(' | '); };
        try {
            same(run('playerWeapon'), null, 'fixture: a weapon in hand before any class'); same(run('weaponInHand()'), false, 'fixture: a weapon in hand');
            same(ringPick(0, -60), null, 'up, with no weapon'); same(drawn(), 'INFO | ', 'what the ring draws with no weapon (its options | its caption)');
            same(ringPick(60, 0), 'info', 'right, with no weapon'); same(ringPick(0, 60), null, 'down, with no weapon'); same(ringPick(-60, 0), null, 'left, with no weapon');
            run(`playerAttackMode = true`); same(ringPick(0, -60), null, 'up, with no weapon and the mode forced on (no STOW either)'); run(`playerAttackMode = false; __ring.drawn = []; __ring.said = [];`);
            run(`classSet('gunslinger'); classGrant('machinegun'); weaponEquip('machinegun');`); same(run('weaponInHand()'), true, 'fixture: the machine gun is not in hand');
            same(ringPick(0, -60), 'attack_mode', 'up'); same(drawn(), 'ATTACK,INFO | ' + run('weaponHud().short'), 'what the ring draws with the machine gun in hand');
            same(ringPick(60, 0), 'info', 'right'); same(ringPick(0, 60), null, 'down'); same(ringPick(-60, 0), null, 'left');
            run('playerAttackMode = true; __ring.drawn = []; __ring.said = [];'); same(ringPick(0, -60), 'stow_weapon', 'up, with the gun out'); ok(/^STOW,INFO \| /.test(drawn()), 'STOW is not drawn with the gun out');
        } finally { run(`playerAttackMode = false; commandEnemyTarget = null; drawRadialButton = __ring.b; _radialCaption = __ring.c; weaponEquip(null); playerClassKey = __ring.cls; classPerks = __ring.perks; classSeen = __ring.seen; classWeapon = {}; playerInv = JSON.parse(__ring.inv);`); }
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
