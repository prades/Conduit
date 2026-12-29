// THE GAME INDEX AND THE ICONS (game.html #controlsMenu; js/icons.js) — "rewrite the information to be
// as relevant as possible, giving rough information on the different systems. Make the information more
// intuitive [...] Make more icons for all the elements." The index is the facility's: five tabs (START,
// CONTROLS, ELEMENTS, SQUAD; ENEMIES went with the creatures, 2026-12-11), each opening with a short overview and folding the full reference
// under "In detail", with an icon on every tab and card. (The strip game's PYLONS / POWER / WORLD tabs,
// its drawn pictures (js/indexart.js) and the pylon icons went with it.)
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const HTML = rd('game.html');

let failures = 0;
function group(n) { console.log('\n' + n); }
async function check(name, fn) {
    try { await fn(); console.log('  ok   ' + name); }
    catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); }
}
function ok(c, m) { if (!c) throw new Error(m); }

const menu = HTML.slice(HTML.indexOf('<div id="controlsMenu">'), HTML.indexOf('<!-- OVERLAY'));

(async () => {
    const ctx = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = e => vm.runInContext(e, ctx);
    ok(run('typeof facilityPlay !== "undefined" && facilityPlay === true'), 'fixture: the page did not boot the facility');

    group('ICONS');

    await check('THE ASK: an icon for every element', () => {
        const missing = run('ELEMENTS.filter(e => !e.none && !ICONS[ELEMENT_ICON[e.id]]).map(e => e.id)');   // (NO ELEMENT is no element: no icon, build 2026-11-09s)
        ok(missing.length === 0, 'no icon for ' + missing.join(', '));
    });
    await check('and for the systems the index explains (the pylon and formation icons went with the strip game)', () => {
        for (const id of ['crystal', 'shard', 'power', 'follower', 'clone', 'predator', 'night', 'wheel', 'shield', 'controls'])
            ok(run(`!!ICONS[${JSON.stringify(id)}]`), 'no ' + id + ' icon');
        ok(run('typeof PYLON_KIND_ICON === "undefined" && typeof FORMATION_ICON === "undefined"'), 'the pylon / formation icon tables are back');
        for (const id of ['pylon', 'ultra', 'mk2', 'battery', 'generator', 'connector', 'nest', 'zone', 'worker', 'thief', 'machine']) ok(!run(`!!ICONS[${JSON.stringify(id)}]`), 'a ' + id + ' icon is still in the set');
    });
    await check('an icon is an SVG in the colour it is given; an unknown one is nothing', () => {
        const s = run('iconSVG("fire", "#123456", 20)');
        ok(/^<svg[^>]*viewBox="0 0 24 24"/.test(s) && /#123456/.test(s) && /width="20"/.test(s), s.slice(0, 120));
        ok(run('iconSVG("no-such-icon", "#fff")') === '', 'an unknown id drew something');
    });
    await check('every icon is well-formed: balanced tags, nothing but drawing', () => {
        const ids = run('ICON_IDS');
        for (const id of ids) {
            const s = run(`iconSVG(${JSON.stringify(id)}, "#0f8", 16)`);
            ok(!/<script|on\w+=/i.test(s), id + ' carries script');
            const opens = (s.match(/<(path|g|rect|circle|ellipse|svg)\b[^>]*[^/]>/g) || []).length;
            const closes = (s.match(/<\/(path|g|rect|circle|ellipse|svg)>/g) || []).length;
            ok(opens === closes, id + ': ' + opens + ' open tags, ' + closes + ' closed');
        }
    });
    await check('THE ROSTER BUTTON\'S ICON (the owner, 2026-12-29: "Make it 4 squares close to the windows logo but couduit legal"): four panes of glass, each a leaning parallelogram with round corners; three in their places and one lit and lifted out of its slot, the one you picked ("how you\'re selecting one out of the roster"), with no dotted line ("No dotted line"); it is what the ROSTER button shows, in its violet', () => {
        const s = run('iconSVG("roster", "#c9a8ff", 34)'), seats = (s.match(/fill="#070b18" stroke="#070b18"/g) || []).length;
        ok(seats === 4, 'panes: ' + seats); ok((s.match(/fill="#ffffff" opacity="0\.62"/g) || []).length === 1, 'one pane lit'); ok(!/<circle|<ellipse/.test(s), 'nothing round in it: no head, no eyes'); ok(!/stroke-dasharray/.test(s), 'a dotted line');
        const tops = (s.match(/opacity="0\.62"\/><path d="M[\d.]+ [\d.]+ H/g) || []).map(d => d.match(/M([\d.]+) ([\d.]+)/).slice(1).map(Number)), ys = [...new Set(tops.map(t => t[1]))].sort((a, b) => a - b), up = tops.filter(t => t[1] < 6).map(t => t[0]), down = tops.filter(t => t[1] > 6).map(t => t[0]);
        ok(ys.length === 3 && ys[0] < ys[1] - 3, 'one pane stands higher than its row, lifted out: ' + ys.join());
        ok(up.length && down.length && Math.min(...up) > Math.min(...down), 'the upper panes stand to the right of the lower ones: they lean (a level grid of squares would be the other logo)');
        ok(/\["--ix-roster", "roster", "#c9a8ff"\]/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'icons.js'), 'utf8')), 'the button\'s picture');
    });
    await check('THE ULTIMATES AND THE DICE\'S FIVE KINDS OF FACE (the owner, 2026-12-26: "We need to redo the ultimates icons to the new look [...] the same sort of free library"): every Ultimate has a symbol of its own from game-icons.net, used by no card and no other, credited; in the glass look a gem in its element\'s colour, without it the old line drawing', () => {
        const r = run(`(function(){ const on = GLASS.on, o = {}, U = Object.keys(FORM_ULTIMATES), K = ['aggression', 'escape', 'movement', 'brace', 'core']; const ids = U.map(k => 'ult:' + k).concat(K.map(k => 'dice:' + k)), src = ids.map(i => CARD_ICON_SOURCE[i]);
            o.n = U.length; o.none = ids.filter(i => !cardIconHas(i) || !CARD_ICON_SOURCE[i]).join(); o.twice = src.filter((s, i) => src.indexOf(s) !== i).join(); const other = Object.keys(CARD_ICON_SOURCE).filter(i => ids.indexOf(i) < 0).map(i => CARD_ICON_SOURCE[i]); o.shared = src.filter(s => other.indexOf(s) >= 0).join();
            o.odd = ids.filter(i => !/^(<path [^<>]*\\/>|<g>|<\\/g>)+$/.test(CARD_ICONS[i])).join(); o.cats = Object.keys(DICE_CAT_GEM).map(k => DICE_CAT_GEM[k][0]).join();
            GLASS.on = true; o.on = glassOn(); o.noGem = U.filter(k => ultGem(k, 50).indexOf('data-c="' + ELEMENTS.find(e => e.id === EVOLUTIONS[k].element).color + '"') < 0).join(); o.ink = ultIconSvg('maw').indexOf(CARD_ICONS['ult:maw']) > 0; o.dice = K.filter(k => _diceGem(DICE_CAT_GEM[k], 30).indexOf(CARD_ICONS['dice:' + k]) < 0).join(); o.nobody = ultGem(null, 50) + ultGem('no_form', 50);
            GLASS.on = false; o.off = [ultGem('maw', 50), ultIconSvg('maw').indexOf(ULT_ICONS.maw) > 0].join(); GLASS.on = on; return JSON.stringify(o); })()`), o = JSON.parse(r);
        ok(o.n >= 31, 'the forms: ' + o.n); ok(o.none === '', 'no symbol for ' + o.none); ok(o.twice === '', 'one symbol for two: ' + o.twice); ok(o.shared === '', 'a symbol a card has too: ' + o.shared); ok(o.odd === '', 'not plain shapes: ' + o.odd);
        ok(o.cats === 'dice:aggression,dice:escape,dice:movement,dice:brace,dice:core', 'the dice\'s five: ' + o.cats); ok(o.on === true && o.noGem === '', 'no gem in its element\'s colour: ' + o.noGem); ok(o.ink, 'the tab\'s symbol in ink'); ok(o.dice === '', 'the dice\'s gems: ' + o.dice); ok(o.nobody === '', 'a gem for no form');
        ok(o.off === ',true', 'without the glass look: ' + o.off);
        ok(/ultGem\(unit\.evolved, 34\)/.test(rd('js/unitinfo.js')) && /_uiRenderSections\(body, pages\[cur\], info\.color, info\.unit\)/.test(rd('js/unitinfo.js')), 'the INFO page\'s ULTIMATE heading has its own symbol'); ok(/ultGem\(form, 50\)/.test(rd('js/evolveroom.js')) && /img\.isConnected/.test(rd('js/evolveroom.js')), 'the evolve room\'s Ultimate box has it, and a passed form\'s missing picture hides no other\'s');
    });
    await check('on the canvas an icon is rasterised once and stamped; until then the caller keeps its fallback', () => {
        // No Image in the test page: iconCanvas answers null and drawIcon false,
        // so every caller keeps its fallback.
        ok(run('iconCanvas("fire", "#ff3300", 16)') === null && run('drawIcon(ctx, "fire", "#ff3300", 0, 0, 16)') === false, 'no fallback');
    });
    await check('the page fills its icon slots from the same set (fillIconSlots), so the index and the canvas cannot disagree', () => {
        ok(/function fillIconSlots\(root\)/.test(rd('js/icons.js')) && /fillIconSlots\(\);/.test(rd('js/icons.js')), 'the slots are not filled at load');
        ok(/class="ix-i" data-icon="/.test(menu), 'the index has no icon slots');
    });

    group('THE INDEX');

    const tabs = [...menu.matchAll(/<button class="cm-tab[^"]*" data-tab="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)].map(m => ({ id: m[1], label: m[2].replace(/<[^>]+>/g, '').trim() }));
    const section = id => { const i = menu.indexOf('id="' + id + '" class="cm-section'); ok(i > -1, 'no section ' + id); const j = menu.indexOf('class="cm-section', i + 40); return menu.slice(i, j > -1 ? j : menu.indexOf('<!-- .cm-body -->')); };
    await check('THE ASK: one tab per system, each with its icon: START, CONTROLS, ELEMENTS, SQUAD (no PYLONS, POWER or WORLD: the facility has none; no ENEMIES since the creatures went, 2026-12-11)', () => {
        ok(JSON.stringify(tabs.map(t => t.label)) === JSON.stringify(['START', 'CONTROLS', 'ELEMENTS', 'SQUAD']), JSON.stringify(tabs));
        for (const t of tabs) ok(new RegExp('id="' + t.id + '" class="cm-section').test(menu), 'no section for ' + t.id);
        const btns = [...menu.matchAll(/<button class="cm-tab[\s\S]*?<\/button>/g)].map(m => m[0]);
        ok(btns.every(b => /class="ix-i" data-icon=/.test(b)), 'a tab has no icon');
    });
    await check('it opens on a START page that says how a game goes: six steps, from the blackout to the Crystal', () => {
        ok(/id="cmStart" class="cm-section active"/.test(menu), 'it does not open on START');
        const st = section('cmStart');
        ok((st.match(/class="ix-step"/g) || []).length === 6, 'not six steps');
        for (const w of ['Find supplies in the dark', 'Repair the junction', 'Gather a squad', 'Hunt the arena', 'Level, evolve, clone', 'Defend the Crystal']) ok(st.includes(w), 'no step: ' + w);
        for (const w of ['Build pylons', 'Power them', 'Take the next zone', 'Survive the night']) ok(!st.includes(w), 'a step of the strip game is still listed: ' + w);
    });
    await check('every tab leads with a short overview; the full reference is folded underneath', () => {
        for (const t of tabs) ok(/class="ix-lede"/.test(section(t.id)), t.label + ' has no overview');
        for (const t of tabs) ok(/<details class="cm-more">/.test(section(t.id)), t.label + ' folds nothing');
        ok((menu.match(/<details class="cm-more">/g) || []).length >= 10, 'the reference is not folded');
    });
    await check('every icon slot names an icon that exists', () => {
        const ids = [...new Set([...menu.matchAll(/data-icon="([^"]+)"/g)].map(m => m[1]))];
        const bad = ids.filter(id => !run(`!!ICONS[${JSON.stringify(id)}]`));
        ok(bad.length === 0, 'no such icon: ' + bad.join(', '));
    });
    await check('stale entries are gone: nothing of the strip game is described (pylons, zones, waves, nests, build mode, the work crew)', () => {
        ok(!/Ghostphage/.test(menu), 'the Ghostphage build is still listed');
        ok(!/Elite Vanguard|Apex Unit|Strike Force/.test(menu), 'the zone-control armaments are still listed');
        const text = menu.replace(/<[^>]+>/g, ' ').replace(/\bAnt Nest\b/g, ' ');   // (the Ant Nest, the place under the arena since build 2026-11-07ll, is not the strip game's nests)
        for (const w of [/\bpylons?\b/i, /\bzones?\b/i, /\bwaves?\b/i, /\bnests?\b/i, /build mode/i, /work crew/i, /\bsieges?\b/i, /shield cells?/i, /\bMK II\b/]) ok(!w.test(text), 'the index still mentions ' + w);
    });
    await check('the element cards give each element\'s matchups (as the game plays them) and its squad\'s attacks', () => {
        const el = section('cmElements');
        ok((el.match(/class="ix-el"/g) || []).length === 6, 'not six element cards');
        for (const w of ['Beats', 'weak to', 'Squad', 'THE CHART']) ok(el.includes(w), 'no "' + w + '"');
        // The chart as the game has it (js/elements.js ELEMENT_BEATS; docs/COMBAT.md §11): each card lists every element it beats and every one that beats it; one in the list of elements has its icon, one not built yet says so.
        for (const e of ['fire', 'electric', 'ice', 'flux', 'core', 'toxic']) {
            const i = el.indexOf('<div class="ix-card-h"><i class="ix-i" data-icon="' + e + '"'), card = el.slice(i, el.indexOf('</div></div>', i));
            ok(i > -1, 'no card for ' + e);
            const idOf = n => n === 'bloom' ? 'blossom' : n, seg = card.match(/<b>Beats<\/b> (.*?) &middot; <b>weak to<\/b> (.*?)<\/div>/) || [], nameOf = h => idOf(h.replace(/<[^>]+>/g, '').replace('(not yet)', '').trim());
            const ids = h => (h || '').split(', ').map(nameOf).filter(Boolean).sort().join();
            ok(ids(seg[1]) === run(`ELEMENT_BEATS[${JSON.stringify(e)}].slice().sort().join()`), e + ' beats ' + ids(seg[1]) + ' on its card, not what the game plays');
            ok(ids(seg[2]) === run(`ELEMENT_BEATEN_BY[${JSON.stringify(e)}].slice().sort().join()`), e + ' is weak to ' + ids(seg[2]) + ' on its card, not what the game plays');
            for (const part of [seg[1], seg[2]]) for (const it of (part || '').split(', ')) { const inList = run(`ELEMENTS.some(x => x.id === ${JSON.stringify(nameOf(it))} && x.id !== 'ground' && x.id !== 'rock' && x.id !== 'metal')`);   // (GROUND, ROCK and METAL: in the list since docs/GROUND-LINE.md stage 1, but nothing of it can be got yet, stage 5: the page still says (not yet))
                ok(/data-icon=/.test(it) === inList && /\(not yet\)/.test(it) === !inList, e + ': ' + nameOf(it) + ' is marked wrongly'); }
            ok(/<b>Squad<\/b>/.test(card), e + ' has no squad line');
        }
        // and the detail's twelve lines, each "X beats A, B and C."
        const lines = [...el.matchAll(/<strong>(\w+)<\/strong> beats (\w+), (\w+) and (\w+)\./g)], lid = n => n.toLowerCase() === 'bloom' ? 'blossom' : n.toLowerCase();
        ok(lines.length === 12, 'the detail has ' + lines.length + ' lines of the chart, not twelve');
        for (const l of lines) ok(l.slice(2).map(lid).sort().join() === run(`(ELEMENT_BEATS[${JSON.stringify(lid(l[1]))}] || []).slice().sort().join()`), 'the detail: what ' + l[1] + ' beats is not what the game plays');
    });
    await check('the CONTROLS tab describes the HUD the player is looking at: the crystals, the health and ultimate, the room tag, the network panel, the squad bar and the dial (the alarm triangle went with the alarms, 2026-12-11)', () => {
        const c = section('cmControls');
        ok(/THE HUD/.test(c), 'no HUD section');
        for (const w of ['room tag', 'network panel', 'ULTIMATE', 'squad bar', 'enemy card', 'round dial']) ok(c.includes(w), 'the HUD section does not mention the ' + w);
        for (const b of ['ROSTER', 'SETTINGS', 'PACK', 'MAP', '?']) ok(new RegExp('<span class="cm-build-label">' + b.replace('?', '\\?') + '</span>').test(c), 'the dock description has no ' + b);
        for (const kind of ['PROXIMITY ALARM', 'FACILITY BREACH', 'alarm triangle']) ok(!menu.includes(kind), kind + ': the index still names it (the alarms went, 2026-12-11)');
    });
    await check('reference rows flow as text (they were flex rows that broke sentences into columns)', () => {
        ok(/#controlsMenu \.ctrl-row, #controlsMenu \.cm-build-row \{ display: flow-root;/.test(HTML), 'rows are still flex');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
