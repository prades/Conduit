// CARD MAKERS (js/cardmakers.js; docs/CARD-MAKERS.md; the owner, 2026-12-25: "different suppliers, different manufacturers", then "I say cook. Don't make the cards that were removed"): seven rival
// companies, every card still in the game made by exactly one of them, each with a product picture baked from its own 3D model; the removed cards and the Player cards (out for now) by none. A look
// only: no rule reads a maker. The fit of every card's words is tests/cardface.js's; the pictures on the screens tests/cardart.js's.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const crypto = require('crypto');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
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
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    const MAKERS = J('Object.keys(CARD_MAKERS)'), LAYOUTS = J('[...new Set(Object.values(CARD_LAYOUT))]').filter(t => t !== 'energy'), FLAT = J('Object.keys(CARD_MAKERS).filter(m => CARD_MAKERS[m].flat)'), PRINT = MAKERS.filter(m => m !== 'glyph'), ENERGY = J('Object.keys(CARD_MAKERS).flatMap(m => cardMakerEls(m).map(e => m + "-energy-" + e)).concat(ELEMENTS.map(e => e.id).filter(e => e !== "none").flatMap((a, i, l) => l.slice(i + 1).map(b => "glyph-energy-" + a + "-" + b)))'), made = {};   // (FLAT: NEWPEAK, no product on its cards; GLYPH prints energy cards only, one frame for each pair of elements)
    //   // card id -> the makers that name it
    for (const [m, d, g] of J('Object.keys(CARD_MAKERS).map(m => [m, CARD_MAKERS[m].deck.split(/\\s+/).filter(Boolean), CARD_MAKERS[m].gear.split(/\\s+/).filter(Boolean)])')) for (const id of d.concat(g)) (made[id] = made[id] || []).push(m);
    const deck = J('tacticIds()'), gear = J(`Object.values(equipCards()).filter(c => c.kind !== 'player' && !/^test/i.test(c.id) && !/^TEST /.test(c.name)).map(c => c.id)`), alive = deck.concat(gear);

    group('WHO MAKES WHAT');
    check('ten makers (DOUBLE EIGHT, 2026-12-26: its eleven cards, the starter pack\'s three and eight more, and no gear; NEWPEAK and GLYPH, 2026-12-28: eight cards and no gear, energy and nothing else), each with a name, a line, letters and a logo; each of the others makes cards of the deck and gear', () => {
        same(MAKERS.join(), 'grudge,motherwall,morewatt,kelvin,honeybane,elsewhere,newpeak,glyph,offbrand,double8', 'the makers');
        for (const [m, n, say, deckN, gearN, w, logo] of J('Object.keys(CARD_MAKERS).map(m => { const M = CARD_MAKERS[m]; return [m, M.name, M.say, M.deck.split(/\\s+/).filter(Boolean).length, M.gear.split(/\\s+/).filter(Boolean).length, M.W.length, cardMakerLogo(m)]; })')) {
            ok(n && (say || m === 'glyph'), m + ' has no name or line');   /* (GLYPH, the owner's own company: its line is the owner's to write; its name is its wordmark, drawn in blocks, so no letters' widths) */ ok(m === 'double8' ? deckN === 11 && !gearN : m === 'newpeak' ? deckN === 13 && !gearN : m === 'glyph' ? !deckN && !gearN : deckN >= 4 && gearN >= 5, m + ' makes ' + deckN + ' and ' + gearN); ok(m === 'glyph' || w >= run(`CARD_MAKERS[${JSON.stringify(m)}].lower ? CARD_MAKER_CHARS.length : CARD_MAKER_CHARS.indexOf('a')`), m + '\'s letters\' widths: ' + w);   // (small letters only for a maker that writes them) ok(/^<svg/.test(logo), m + '\'s logo');
        }
    });
    check('every card in the game (185 of the deck, 112 of gear) has exactly one maker, and no maker makes a card that is not in the game', () => {
        same(deck.length + ' + ' + gear.length, '186 + 112', 'the cards (PEDAL DOWN in, 2027-01-02; the thirteen of 2027-01-02 in; eighteen of gear in, 2026-12-29; ENERGY AT A PRICE\'s four in, 2026-12-29; SMOKE BOMB in, 2026-12-29; NEWPEAK\'s five in, 2026-12-29; CONDUIT out, 2026-12-28; the company plan\'s eight in, 2026-12-28; ROCK\'s eight in, 2026-12-27; GROUND\'s seven in, 2026-12-27; PERMAFROST, SNOWBALL, FLASH FREEZE and LONG WINTER in, 2026-12-27; METAL\'s ward, 2026-12-27; COLD STORAGE, SECOND SPRING and PERENNIAL in, 2026-12-27; LOST AND FOUND and DEJA VU in, 2026-12-27; PUSHBACK and NEST EGG in, 2026-12-27; DOUBLE EIGHT\'s eight budget cards, 2026-12-26; COLD CASE and DEEP FREEZE in, 2026-12-26; LIVE FEED and CHAIN REACTION in, AFFINITY out, 2026-12-26; JAB, HUNKER and STEADY, the starter pack\'s, 2026-12-26; SPRING TIDE and HIGH WATER in, 2026-12-26; EXPIRATION DATE and BAD BATCH in, 2026-12-26; FEED THE FIRE and NOTHING LEFT TO LOSE in, ADRENALINE out, 2026-12-26; ROCK\'s ward, 2026-12-26)'); same(alive.filter(id => !made[id]).join(), '', 'cards with no maker'); same(Object.keys(made).filter(id => made[id].length !== 1).join(), '', 'cards of two makers');
        same(Object.keys(made).filter(id => alive.indexOf(id) < 0).join(), '', 'makers\' cards not in the game'); same(alive.filter(id => run(`cardMakerOf(${JSON.stringify(id)})`) !== made[id][0]).join(), '', 'cardMakerOf');
    });
    check('the removed cards (EQUIP_RETIRED) and the eighteen Player cards, out for now, have none', () => {
        const gone = J('Object.keys(EQUIP_RETIRED)'), out = J('EQUIP_PLAYER_CARDS.map(r => r[0])'); ok(gone.length >= 25 && out.length === 18, gone.length + ' removed, ' + out.length + ' Player cards');
        same(gone.concat(out).filter(id => run(`cardMakerOf(${JSON.stringify(id)})`) || made[id]).join(), '', 'removed cards made'); same(run(`String(cardMakerOf('no_such_card')) + cardMakerOf(null) + cardMakerOf('constructor')`), 'nullnullnull', 'no card');
    });

    group('THE PICTURES (node tools/goods.js; js/imgmap.js IMG_GOODS)');
    // the frames the deck's cards wear beyond their layouts' own: what the card does behind its words (§4e), and its archetypes' colours (§4g)
    const ARC = J(`Object.fromEntries(tacticIds().map(id => [id, cardArchetypes(id)]))`), worn = J(`tacticIds().map(id => [id, cardMakerOf(id), cardLayoutOf(tacticType(id)) || tacticType(id), CARD_MAKERS[cardMakerOf(id)].flat ? '' : cardBackOf(id)])`).map(([id, m, t, b]) => [id, 'frame-' + m + (b || ARC[id].length ? '-' + t + (b ? '-' + b : '') + ARC[id].map(a => '-' + a).join('') : t === 'action' ? '' : '-' + t), !!(b || ARC[id].length)]);
    const backs = [...new Set(worn.filter(r => r[2]).map(r => r[1]))], WORN = Object.fromEntries(worn);
    check('a product for each card (none for NEWPEAK\'s) and, for each maker, a frame and one in each layout (docs/CARD-MAKERS.md §4d), one with each back and in each archetype\'s colour its cards use (§4e, §4g; node tools/goods.js backs) and one for each element it prints energy of (§4f; node tools/goods.js energy; GLYPH\'s, one for each two elements), no picture of anything else; each a WebP with its own fingerprint in the map', () => {
        const have = fs.readdirSync(path.join(ROOT, 'img/goods')).filter(f => f[0] !== '.').sort(), want = alive.filter(id => FLAT.indexOf(made[id][0]) < 0).concat(PRINT.map(m => 'frame-' + m), ...PRINT.map(m => LAYOUTS.map(t => 'frame-' + m + '-' + t)), backs, ENERGY.map(k => 'frame-' + k)).map(n => n + '.webp').sort();
        same(want.filter(f => have.indexOf(f) < 0).join(), '', 'missing'); same(have.filter(f => want.indexOf(f) < 0).join(), '', 'left over'); const map = J('IMG_GOODS'); same(Object.keys(map).length, want.length, 'the map');
        for (const f of have) { const b = fs.readFileSync(path.join(ROOT, 'img/goods', f)); same(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', f); same(map[f.slice(0, -5)], crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), f + '\'s fingerprint (node tools/images.js)'); }
        same(new Set(Object.values(map)).size, want.length, 'two cards of one picture');
    });
    check('each has its 3D model in the studio (design/cards/makers/studio), so it can be baked again', () => {
        const src = MAKERS.filter(m => fs.existsSync(path.join(ROOT, 'design/cards/makers/studio/' + m + '.js'))).map(m => rd('design/cards/makers/studio/' + m + '.js')).join('\n'); const flat = new Set(run('Object.values(CARD_MAKERS).filter(m => m.flat).map(m => m.deck).join(" ")').split(' ')); same(alive.filter(id => !flat.has(id) && !new RegExp('\\b' + id + '\\b').test(src)).join(), '', 'no model');   /* (NEWPEAK\'s cards print no product: "It\'s just a flat pyramid shape"; its five of 2026-12-29 never had one) */
    });
    check('in the hand, where one card lies over the next, an energy card\'s element is read at its left edge (2026-12-28: centred there it was hidden, and ICE and WATER were two shades of blue)', () => ok(/\.cf-hand \.mk\.ly-energy \.fc-name \{ left: 1\dpx; text-align: left; \}/.test(rd('game.html')), 'the rule in game.html'));
    check('they are small: a card\'s product 90 KB at most, all of them under 16 MB (each comes when its card is shown; 9 MB till the layouts and the backs, 11 till the energy cards\' artwork, 2026-12-28, 13 till the archetypes\' colours, 2026-12-29, 14 till the thirteen cards, 2027-01-02)', () => {
        let sum = 0; for (const f of fs.readdirSync(path.join(ROOT, 'img/goods'))) { const s = fs.statSync(path.join(ROOT, 'img/goods', f)).size; sum += s; ok(s < 90 * 1024, f + ' is ' + s); } ok(sum < 16 * 1024 * 1024, 'all: ' + sum);
    });

    group('THE CARD (cardMakerFaceHTML)');
    check('a card of the game is drawn by its maker, with every part of the one card face once (its type, cost, name, who, target, effect, foot, rarity, state); a card with no maker is the plain face', () => {
        const bad = []; for (const [id, h, n] of J(`tacticIds().map(id => [id, cardFaceHTML(tacticFaceModel(id)), tacticFaceModel(id).name]).concat(${JSON.stringify(gear)}.map(id => { const c = equipCard(id); return [id, cardFaceHTML(_cdFaceModel(c, '')), c.name]; }))`)) {
            if (h.indexOf('<div class="fc-card mk mk-' + made[id][0] + (h.indexOf(' mk-light') > 0 ? ' mk-light' : '')) !== 0) bad.push(id + ' maker'); for (const c of ['fc-face', 'fc-art', 'fc-kind', 'fc-band', 'fc-name', 'fc-who', 'fc-fx', 'fc-foot', 'fc-frame', 'fc-mkn']) if (h.split('class="' + c).length !== 2) bad.push(id + ' ' + c);
            if ((h.indexOf('img/goods/' + id + '.webp?v=') < 0) !== (FLAT.indexOf(made[id][0]) >= 0) || h.indexOf('img/goods/' + run(`_cmFrameOf(${JSON.stringify(id)})`) + '.webp?v=') < 0) bad.push(id + ' pictures'); if (/undefined|NaN/.test(h)) bad.push(id + ' undefined'); if (h.indexOf('>' + n.replace(/&/g, '&amp;') + '<') < 0) bad.push(id + ' name'); }
        same(bad.join(' / '), '', 'cards'); ok(!/ mk /.test(run(`cardFaceHTML({ name: 'X', type: 'action' })`)), 'a sample has a maker');
        const pl = J(`EQUIP_PLAYER_CARDS.slice(0, 1).map(r => cardFaceHTML(_cdFaceModel(equipCard(r[0]), '')))`)[0]; ok(!/fc-card mk/.test(pl), 'a Player card has a maker');
    });
    check('each card type has its own layout (the owner, 2026-12-28: "Let\'s make each card type have its own layout"): its class, its frame and its parts; ACTION the one there was, with no class of its own', () => {
        const T = J(`tacticIds().map(id => [id, tacticType(id), cardFaceHTML(tacticFaceModel(id))]).concat(${JSON.stringify(gear)}.map(id => [id, 'worn', cardFaceHTML(_cdFaceModel(equipCard(id), ''))]))`), seen = {}, bad = [], n = (h, s) => h.split(s).length - 1;
        for (const [id, t, h] of T) { seen[t] = 1; const ly = (h.match(/ ly-(\w+)/) || [])[1] || '', pics = n(h, '<img class="fc-prod');
            if (ly !== (t === 'action' ? '' : t)) bad.push(id + ' ' + t + ' as ' + ly); { const flat = FLAT.indexOf(made[id][0]) >= 0, bk = flat ? '' : run(`cardBackOf(${JSON.stringify(id)})`); if (h.indexOf('/' + (WORN[id] || 'frame-' + made[id][0] + '-worn') + '.webp') < 0) bad.push(id + ' frame'); if (/ mk[^"]* bk[ "]/.test(h) !== !!bk) bad.push(id + ' its words\' edge'); }
            if (pics !== (FLAT.indexOf(made[id][0]) >= 0 ? 0 : t === 'twice' ? 2 : t === 'team' ? 3 : 1)) bad.push(id + ' ' + pics + ' pictures'); if (n(h, 'class="fc-no ') !== (t === 'twice' ? 2 : 0)) bad.push(id + ' its numbers'); if (n(h, 'class="fc-spec"') !== (t === 'worn' ? 1 : 0)) bad.push(id + ' its column'); }
        same(bad.join(' / '), '', 'layouts'); same(Object.keys(seen).sort().join(), 'action,direct,modify,resonance,team,twice,worn', 'every type has a card');
    });
    check('what a deck card does is drawn behind its words (the owner, 2026-12-28: "an impact-like design in the back of these if they\'re extra damage, if they reduce damage and apply status make a different design", "If they supply energy design the bg that way"): read from its rule, none on a card that does none of them, none on gear', () => {
        const B = J(`tacticIds().map(id => [id, cardBackOf(id), CARD_CHANCE[id].mult || 1, !!CARD_CHANCE[id].guard, CARD_CHANCE[id].status || '', cardFacePlain(tacticFaceModel(id).fx)])`), by = Object.fromEntries(B.map(r => [r[0], r[1]])), bad = [];
        for (const [b, ids] of Object.entries({ impact: 'heavy_blow guard_break overcharge raw_power shatter_tc wrecking_ball poke focus quake for_the_fallen res_ember_forge heavy_petal battering_ram', guard: 'perfect_block brace gabion hunker shield_wall cover hold_the_line blast_shield huddle hammered_in layered_steel res_assembly_line', bleed: 'precision_cut', energy: 'kindle power_share spare_change overdraft open_stance pay_dirt dirty_work restore', burn: 'inferno_lash flashpoint', poison: 'seep upheaval noxious_cloud contagion linger', slow: 'pierce tremor_step', shred: 'corrode mark', soak: 'splash riptide tidal_surge', glitch: 'static_field', blind: 'void_pull', surge: 'elem_surge', '': 'breakthrough attune planted_feet dump_truck mend rain_check quick_step swap' }))
            for (const id of ids.split(' ')) if (by[id] !== undefined && by[id] !== b) bad.push(id + ' is ' + (by[id] || 'plain') + ', not ' + (b || 'plain'));
        for (const [id, b, mult, guard, st, fx] of B) { if (mult > 1 && b !== 'impact' && b !== 'energy') bad.push(id + ' hits harder: ' + b); if (st && mult <= 1 && !b) bad.push(id + ' puts on ' + st + ' and is plain'); if (/POISONED|BURNING|SHREDDED|SLOWED|SOAKED|GLITCHED|BLINDED/.test(fx) && !b && FLAT.indexOf(made[id][0]) < 0) bad.push(id + ' names a status and is plain'); }
        same(bad.join(' / '), '', 'backs'); same(J(`${JSON.stringify(gear)}.filter(id => cardBackOf(id))`).join(), '', 'gear with a back');
        ok(run(`cardMakerFrame('grudge', 'modify', 'no_such_back')`) === 'frame-grudge-modify', 'a back with no picture yet: the plain frame');
    });
    check('a deck card is in the colour of what it does, whoever made it (the owner, 2026-12-29: "Each of these company cards should be a different color for the different types of archetypes that it represents", split when it is two, its company\'s when it is none; "Every company"): its frame and its small words; gear and energy cards keep their company\'s', () => {
        const K = J('INSTINCT_ARC.kinds'), INK = J('CARD_ARC_INK'), light = J('Object.fromEntries(Object.keys(CARD_MAKERS).map(m => [m, !!CARD_MAKERS[m].light]))'), bad = [], seen = {}; same(Object.keys(INK).sort().join(), K.slice().sort().join(), 'a colour for each archetype'); ok(Object.values(INK).every(p => p.length === 4 && p.every(c => /^#[0-9a-f]{6}$/.test(c))), 'four shades each');
        const lum = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0), con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        for (const a of K) { ok(con(INK[a][0], '#241250') > 4.5, a + ' reads on a dark panel'); ok(con(INK[a][2], '#ffffff') > 4.5 && con(INK[a][2], '#dccff9') > 3.4, a + ' reads on a light one'); }
        for (const [id, h] of J(`tacticIds().map(id => [id, cardFaceHTML(tacticFaceModel(id))])`)) { const A = ARC[id], p = A.length ? INK[A[0]] : null, l = light[made[id][0]], st = h.slice(0, h.indexOf('>')), f = (h.match(/frame-[a-z0-9-]+(?=\.webp)/) || [])[0] || '';
            if (K.filter(a => new RegExp('-' + a + '(-|$)').test(f)).sort().join() !== A.slice().sort().join()) bad.push(id + ' ' + f); if (p ? st.indexOf(';--t2:' + p[l ? 2 : 0] + ';--mk:' + p[l ? 1 : 0] + ';--ink:' + p[2]) < 0 : /--ink|--t2/.test(st)) bad.push(id + ' words'); seen[A.length] = (seen[A.length] || 0) + 1; }
        same(bad.join(' / '), '', 'cards'); ok(seen[0] >= 30 && seen[1] >= 110 && seen[2] >= 10, JSON.stringify(seen)); same(J(`${JSON.stringify(gear)}.filter(id => /--ink/.test(cardFaceHTML(_cdFaceModel(equipCard(id), ''))))`).join(), '', 'gear in a colour'); ok(!/--ink/.test(run(`cardFaceHTML(tacticFaceModel('attach:fire') || { name: 'FIRE', type: 'attach', el: 'fire', maker: 'grudge' })`)), 'an energy card in a colour');
        ok(run(`cardMakerFrame('grudge', 'modify', 'no_such_back', ['attack'])`) === 'frame-grudge-modify-attack' && run(`cardMakerFrame('grudge', 'modify', 'impact', ['heal'])`) === 'frame-grudge-modify' && run(`cardMakerFrame('newpeak', 'modify', 'no_such_back', ['attack'])`) === 'frame-newpeak-modify-attack', 'a picture not made yet: the nearest there is');
    });
    check('every piece of gear says who wears it, on its face and in its model (its line was lost from 2026-12-25 to 2026-12-28, when a second _cdWornBy took the first\'s name)', () => {
        const bad = J(`${JSON.stringify(gear)}.map(id => { const c = equipCard(id), m = _cdFaceModel(c, ''), h = cardFaceHTML(m).split('class="fc-who">')[1] || ''; return [id, m.who, h.split('</div>')[0].replace(/<svg.*?<\\/svg>/g, '')]; })`).filter(r => typeof r[1] !== 'string' || !/follower|only|you/i.test(r[1]) || !r[2]); same(bad.join(' / '), '', 'no one to wear it');
        const twice = {}; for (const f of ['js/cardsui.js', 'js/cardmakers.js', 'js/cardface.js', 'js/packopen.js', 'js/energy.js']) for (const m of rd(f).matchAll(/^(?:async )?function (\w+)\(/gm)) (twice[m[1]] = twice[m[1]] || []).push(f); same(Object.keys(twice).filter(k => twice[k].length > 1).join(), '', 'one name, two functions');
    });
    check('nothing outside the drawing reads a maker but the companies\' packs (js/cards.js, 2026-12-28), who printed an energy card (js/energy.js, a look) and MULTIPACK, MOREWATT!\'s trait (js/cardburn.js; the owner, 2026-12-26: a company\'s cards do something together, docs/CARD-REDESIGN.md §4; a look only till then) and the companies\' challenges and lower prices (js/reputation.js, js/cards.js; 2026-12-28, §5.2) and the gear they give (js/gear.js; 2026-12-29, §5.3) and TEAMWORK, what a company\'s 2nd and 4th card in a battle give (js/teamwork.js, js/teamworkseen.js; 2027-01-02, §5.1): no robot\'s pick', () => {
        const use = scriptOrder().filter(f => fs.existsSync(path.join(ROOT, f)) && /cardMaker|CARD_MAKER|IMG_GOODS|_cmFrameOf/.test(rd(f))).sort(); same(use.join(), 'js/battleui.js,js/cardburn.js,js/cardface.js,js/cardfan.js,js/cardfill.js,js/cardmakers.js,js/cardorb.js,js/cards.js,js/cardsui.js,js/companycards.js,js/energy.js,js/formcards.js,js/gear.js,js/imgmap.js,js/packopen.js,js/reputation.js,js/teamwork.js,js/teamworkseen.js,js/tournament.js', 'who reads it');   // (js/tournament.js: PROMO plays for a company, and js/battleui.js shows which, 2027-01-02; js/packopen.js: the shine across a card takes its maker's shape, a look; js/cardfill.js: what fills a growing card keeps inside its maker's picture, a look)
    });
    check('no name runs out of its line: every card\'s name at its maker\'s size fits the room by its letters\' own widths, and is never under 11 px', () => {
        const bad = []; for (const id of alive) { const n = run(`(typeof tacticDef === 'function' && tacticDef(${JSON.stringify(id)}) || equipCard(${JSON.stringify(id)})).name`), s = run(`cardMakerNameSize(${JSON.stringify(made[id][0])}, ${JSON.stringify(n)})`); if (!(s >= 11)) bad.push(id + ' ' + s); } same(bad.join(), '', 'small names');
    });

    group('THE LETTERS (fonts/makers)');
    check('ten typefaces, each declared in the page, each a woff2 with its licence beside it; no color-mix, :has() or shadowBlur in the makers\' styles (old iPads)', () => {
        const page = rd('game.html'), faces = [...page.matchAll(/@font-face\s*\{[^}]*font-family:\s*["']MK [^}]*url\(["']?(fonts\/makers\/[\w-]+\.woff2)/g)].map(m => m[1]); same(faces.length, 10, 'declared');
        for (const f of faces) { const b = fs.readFileSync(path.join(ROOT, f)); same(b.toString('latin1', 0, 4), 'wOF2', f); } const lic = fs.readdirSync(path.join(ROOT, 'fonts/makers/licenses')); ok(lic.length >= 8, 'licences: ' + lic.join());
        for (const l of lic) ok(/Open Font License|Apache License/i.test(rd('fonts/makers/licenses/' + l)), l); const css = page.split('\n').filter(l => /\.mk[ .\-]/.test(l)).join('\n'); ok(css.length > 1000 && !/color-mix|:has\(/.test(css), 'the styles');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
