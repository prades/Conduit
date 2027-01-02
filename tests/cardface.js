// ONE CARD FACE (js/cardface.js cardFaceHTML; docs/CARD-READABILITY.md §4, build plan step 1; the owner, 2026-12-06: "making the cards really easy to read and understand"; of the boards: "I like
// that mock-up version of the cards that involve the easy-to-read language"): every card drawn from one plain model, top to bottom: the type band, the cost gem, the picture, kind and rarity,
// the name, who plays it, the target, the effect (three lines at most), the foot. Nothing in the game draws it yet (step 1); its later steps put the shop's, the hand's and the battle's cards through it.
// The model's words here are samples (in the wording rules of §4.3, as the cards would say them today), not the cards' own: those are step 2's.
// Real browser for the fit (no Chromium: it says so and passes): every sample at 225 x 315, nothing spilling out of its zone.
const fs = require('fs');
const vm = require('vm');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

// one of each kind of card (the readability boards' set, in today's rules: MODIFY on the attack it is put on, an ACTION the follower's one thing, ACT TWICE, a spread Secondary, a 15% chance)
const SAMPLES = {
    heavy_blow: { type: 'modify', cost: 0, name: 'HEAVY BLOW', kind: 'TACTIC · FIRE', el: 'fire', sym: 'heavy_blow', rarity: 2, role: 'brawler', who: 'Brawler class card', target: '1 enemy in reach', shape: 'one',
        fx: '<<The attack it is on:>> {{×1.5}} damage, all physical. [[PUSH]] the enemy {{1 hex}}.', footL: 'Other classes pay <b>3 energy</b>' },
    seep: { type: 'modify', cost: 1, name: 'SEEP', kind: 'TACTIC · TOXIC', el: 'toxic', sym: 'seep', rarity: 1, who: 'Any follower', target: '1 enemy in reach', shape: 'one',
        fx: '<<The attack it is on:>> the enemy is [[POISONED]] {{2 turns}}.' },
    tidal_surge: { type: 'action', cost: 2, own: 'water', name: 'TIDAL SURGE', kind: 'TACTIC · WATER', el: 'water', sym: 'tidal_surge', rarity: 2, who: 'Any follower', target: 'Line of 4 hexes from it', shape: 'line',
        fx: 'Every enemy in the line: [[PUSH]] {{2 hexes}}, [[SOAKED]] {{2 turns}}.', footL: '1 of the 2 must be <b>water</b>' },
    quick_step: { type: 'twice', cost: 0, name: 'QUICK STEP', kind: 'TACTIC · FIRE', el: 'fire', sym: 'quick_step', rarity: 1, role: 'brawler', who: 'Brawler class card', target: 'Itself', shape: 'self',
        fx: 'It acts twice this round: a second order.', footL: 'Other classes pay <b>2 energy</b>' },
    perfect_block: { type: 'action', cost: 0, name: 'PERFECT BLOCK', kind: 'TACTIC · CORE', el: 'core', sym: 'perfect_block', rarity: 1, role: 'camper', who: 'Technician class card', target: 'Itself', shape: 'self',
        fx: '[[BLOCK]] until its next turn. The first hit does {{nothing}}; the rest {{half}}.', footL: 'Other classes pay <b>2 energy</b>' },
    fire_energy: { type: 'attach', cost: null, name: 'FIRE ENERGY', kind: 'ENERGY · FIRE', el: 'fire', elsym: 'fire', who: 'Any follower · no action',
        fx: 'Pays {{1 energy}}. On a [[FIRE]] follower it stays; on others, this turn only.', footL: 'Out of battle: evolves a LV 8+' },
    chain_lightning: { type: 'action', cost: 0, name: 'CHAIN LIGHTNING', kind: 'BASIC · THUNDERHEAD', el: 'electric', sym: 'basic', typ: 'elemental', who: 'Its own · always in hand', target: 'Chain · 2.5 hexes a hop', shape: 'chain',
        fx: 'Hits each one in the chain. {{15%}} chance: [[STUNNED]] {{1 turn}}.' },
    chomp: { type: 'action', cost: 2, name: 'CHOMP', kind: 'SECONDARY · FROST MAW', el: 'ice', pic: 'img/cards/attack/maw_chomp.png', typ: 'piercing', who: 'Its own · always in hand', target: '1 enemy + those by it', shape: 'all',
        fx: '{{60%}} of its basic hit to each. [[PULL]] each {{1 hex}}.', footL: 'Recharge <b>1 turn</b>' },
    contamination: { type: 'action', cost: 8, gem: '#ffcc44', name: 'CONTAMINATION NETWORK', kind: 'ULTIMATE · ROTSHARD', el: 'toxic', col: '#ffcc44', sym: 'type:elemental', who: 'Its own · always in hand', target: 'A web of pods', shape: 'area',
        fx: 'Each pod bites every enemy by it. {{25%}} chance each: [[POISONED]] {{2 turns}}.' },
    cinderbrand: { type: 'worn', cost: null, name: 'CINDERBRAND', kind: 'EQUIP · FIRE', el: 'fire', sym: 'cinderbrand', rarity: 3, who: 'Any fire follower',
        fx: '<<Each hit:>> {{15%}} chance the enemy is [[BURNING]] {{2 turns}}.', footL: 'Precision' },
};

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));

    group('ONE CARD FACE (js/cardface.js; docs/CARD-READABILITY.md §4, step 1)');
    check('loaded by the page, after the symbols it draws (js/cardicons.js) and before the screens that will use it (js/decks.js, js/cardsui.js)', () => {
        const order = scriptOrder(), at = f => order.indexOf(f);
        ok(at('js/cardface.js') > at('js/cardicons.js') && at('js/cardface.js') > at('js/icons.js') && at('js/cardface.js') < at('js/decks.js') && at('js/cardface.js') < at('js/cardsui.js'), 'its place: ' + at('js/cardface.js'));
        same(run('typeof cardFaceHTML'), 'function', 'cardFaceHTML');
    });
    check('a card says its zones in order (band, cost, name, who, target, effect, foot), each once; the type band\'s word for each type', () => {
        const h = run(`cardFaceHTML(${JSON.stringify(SAMPLES.heavy_blow)})`), at = c => h.indexOf('class="' + c);
        ok(at('fc-band') > 0 && at('fc-band') < at('fc-cost') && at('fc-cost') < at('fc-name') && at('fc-name') < at('fc-who') && at('fc-who') < at('fc-tgt') && at('fc-tgt') < at('fc-fx') && at('fc-fx') < at('fc-foot'), 'the order: ' + h.slice(0, 200));
        for (const c of ['fc-band', 'fc-cost', 'fc-name', 'fc-who', 'fc-tgt', 'fc-fx', 'fc-foot']) same(h.split('class="' + c).length - 1, 1, c + ' once');
        same(JSON.stringify(J(`['modify', 'action', 'twice', 'attach', 'worn'].map(t => (cardFaceHTML({ type: t, name: 'X' }).match(/fc-band [a-z]+">(?:<svg[\\s\\S]*?<\\/svg>)?([A-Z ?]+)/) || [])[1])`)),
            '["MODIFY","ACTION","ACT TWICE","ATTACH","WORN"]', 'the band\'s words');
        ok(!/fc-band/.test(run(`cardFaceHTML({ name: 'X' })`)), 'a card of no type has no band');
        ok(!/undefined/.test(run(`cardFaceHTML({ name: 'X' })`)), 'a card with no foot, target or who says nothing there, with every script loaded (js/cardfan.js had a helper of the same name: build 2026-11-17ix)');
    });
    check('the cost: a number in the gem, FREE for 0, no gem for a card not paid for (energy, equip); a coin in the element\'s colour when one of it must be that element', () => {
        const g = c => run(`(cardFaceHTML(${JSON.stringify(c)}).match(/fc-cost[^"]*"[\\s\\S]*?<b>([^<]*)<\\/b>/) || [])[1] || null`);
        same(g(SAMPLES.seep), '1', 'SEEP costs 1'); same(g(SAMPLES.heavy_blow), 'FREE', 'HEAVY BLOW is free'); same(g(SAMPLES.fire_energy), null, 'an energy card has no gem');
        ok(/class="fc-card no-cost"/.test(run(`cardFaceHTML(${JSON.stringify(SAMPLES.cinderbrand)})`)), 'an equip card is marked no-cost (its band starts at the left)');
        const w = run(`cardFaceHTML(${JSON.stringify(SAMPLES.tidal_surge)})`); ok(/class="fc-own" style="border-color:#[0-9a-f]{6}"/i.test(w) && w.indexOf(run(`ELEMENTS.find(e => e.id === 'water').color`)) > 0, 'TIDAL SURGE\'s water coin');
    });
    check('the effect\'s words: [[WORD]] a keyword in its colour (a status, an element), {{n}} a number, <<lead:>> when; everything else is text, never markup (a name with < and & is escaped)', () => {
        const f = run(`cardFaceFx('<<Each hit:>> {{15%}} chance: [[BURNING]] {{2 turns}}; a [[FIRE]] follower; [[PUSH]] 1')`);
        ok(/<span class="fc-lead">Each hit:<\/span>/.test(f), 'the lead: ' + f); ok(/<n>15%<\/n>/.test(f) && /<n>2 turns<\/n>/.test(f), 'the numbers');
        ok(f.indexOf('<k style="color:' + run('CARD_FACE_STATUS.BURNING') + '">BURNING</k>') >= 0, 'BURNING in its colour'); ok(f.indexOf('<k style="color:' + run(`ELEMENTS.find(e => e.id === 'fire').color`) + '">FIRE</k>') >= 0, 'FIRE in its colour');
        ok(/<k style="color:#fff">PUSH<\/k>/.test(f), 'PUSH white');
        const h = run(`cardFaceHTML({ name: '<b>X & Y</b>', who: '<i>', fx: '<script>', footL: 'pay <b>2</b> <i>x</i>' })`);
        ok(h.indexOf('&lt;b&gt;X &amp; Y&lt;/b&gt;') > 0 && h.indexOf('<script>') < 0 && h.indexOf('<i>') < 0, 'escaped'); ok(/pay <b>2<\/b> &lt;i&gt;x&lt;\/i&gt;/.test(h), 'the foot keeps <b> and nothing else');
    });
    check('rarity as six bars, as many lit as its rarity; a long name (over 14 letters) drawn smaller; a picture card shows its art, a symbol card its symbol in a hex', () => {
        same(run(`(cardFaceHTML(${JSON.stringify(SAMPLES.cinderbrand)}).match(/<i class="on">/g) || []).length`), 3, 'three of six lit'); same(run(`(cardFaceHTML(${JSON.stringify(SAMPLES.cinderbrand)}).match(/<i class="(on)?">/g) || []).length`), 6, 'six bars');
        ok(/fc-name long/.test(run(`cardFaceHTML(${JSON.stringify(SAMPLES.contamination)})`)) && !/fc-name long/.test(run(`cardFaceHTML(${JSON.stringify(SAMPLES.seep)})`)), 'the long name');
        ok(/fc-art pic" style="background-image:url\('img\/cards\/attack\/maw_chomp.png'\)/.test(run(`cardFaceHTML(${JSON.stringify(SAMPLES.chomp)})`)), 'CHOMP\'s art');
        ok(/fc-plate[\s\S]*fc-sym"><svg/.test(run(`cardFaceHTML(${JSON.stringify(SAMPLES.seep)})`)), 'SEEP\'s symbol');
    });
    check('no color-mix (old iPads\' Safari lacks it): the shades come in as colours worked out by the script', () => {
        const css = rd('game.html').split('\n').filter(l => /\.fc-/.test(l)).join('\n'); ok(css.length > 1000, 'no .fc- styles'); ok(!/color-mix/.test(css), 'color-mix in the face\'s styles');
        same(run(`_cfMix('#ff0000', '#000000', 0.5)`), '#800000', 'a half mix'); ok(/--c-bg:#[0-9a-f]{6};--c-tgt:#[0-9a-f]{6};--c-who:#[0-9a-f]{6}/.test(run(`cardFaceHTML(${JSON.stringify(SAMPLES.seep)})`)), 'the shades');
    });

    group('THE TACTIC CARDS ON THE FACE (docs/CARD-READABILITY.md §9 step 2, build 2026-11-17iu)');
    const REAL = {}; for (const [id, m] of J(`tacticIds().map(id => [id, tacticFaceModel(id)])`)) REAL['t-' + id] = m;
    const SHOP = {}; for (const [k, m] of J(`shopSinglesKeys().filter(k => shopKind(k) !== 'tactic').map(k => [k, _cdFaceModel(shopCard(k), '')])`)) SHOP['s-' + k.replace(/[^a-z0-9_]/gi, '_')] = m;
    for (const sac of [true, false]) for (const [k, m] of J(`(function(){ const was = ENERGY.sacrifice; ENERGY.sacrifice = ${sac}; try { return ELEMENTS.map(e => e.id).filter(energyCardOk).map(el => [el, _cdFaceModel(energyCardOf(el), 'found')]); } finally { ENERGY.sacrifice = was; } })()`)) SHOP['e-' + sac + '-' + k] = m;   // (an energy card under either rule, js/energy.js energySacrificeOn)
    // THE ATTACK CARDS (step 5, build 2026-11-17jd): every form's BASIC, Secondaries and Ultimate as the battle's fan draws them (js/cardfan.js _cfOwnModel: js/cardshapes.js cardShapeFace),
    // with a long name, a recharge and a MODIFY card in the foot, so the fit is the worst a card of its words meets
    const ATK = {}; for (const [k, m] of J(`(function () { const out = []; Object.keys(EVOLUTIONS).forEach(id => { const E = EVOLUTIONS[id], f = { evolved: id, role: E.role, element: E.element || null, level: 20, stats: { attack: 10, specialAttack: 10 } };
        const md = followerMoveDef(f), cards = [['basic', null]].concat((md ? evoMoveIds(md) : []).map(m => ['move', m])).concat([['ult', null]]);
        cards.forEach(([kind, mid]) => { const F = cardShapeFace(f, kind, mid); if (!F) return; out.push([id + '_' + kind + (mid ? '_' + mid : ''), { type: 'action', cost: kind === 'basic' ? 0 : kind === 'ult' ? 8 : 2, name: kind === 'ult' ? 'CONTAMINATION NETWORK' : String(mid || 'CHAIN LIGHTNING').replace(/_/g, ' ').toUpperCase(),
            kind: { basic: 'BASIC ATTACK', move: 'SECONDARY', ult: 'ULTIMATE' }[kind] + ' \u00b7 ELECTRIC', el: 'electric', sym: 'basic', who: 'Its own', target: F.target, shape: F.shape, fx: F.fx || 'Its everyday hit.',
            footL: kind === 'move' ? 'Recharge <b>1</b> turn' : '', footR: '+ HEAVY BLOW' }]); }); }); return out; })()`)) ATK['a-' + k] = m;
    check('every form\'s attack cards (step 5) have their words in the face\'s markup: a target, a shape the face draws, an effect with no "undefined" or NaN; the statuses as keywords, never the old words (weakened, armour eaten, staggered)', () => {
        const shapes = J('Object.keys(CARD_FACE_SHAPES)'), ks = Object.keys(ATK); ok(ks.length > 80, 'how many: ' + ks.length);
        const bad = ks.filter(k => { const m = ATK[k], t = m.target + ' ' + m.fx; return !m.target || shapes.indexOf(m.shape) < 0 || /undefined|NaN/.test(t) || /weakened|armour eaten|staggered|\bstunned\b|\bslowed\b|\bburning\b|\bglitched\b/.test(m.fx.replace(/\[\[[^\]]*\]\]/g, '')); });
        same(bad.join(', '), '', 'attack cards with a missing part or an old word');
        same(run(`cardShapeSays({ evolved: 'quillstone', role: 'sniper', element: 'fire' }, 'move', 'quill_burst')`), '5 shots in a fan \u00b7 Each enemy hit: 60% of its basic hit. PUSH 1 hex back.', 'the pop-up\'s line, the same words plain');
        same(run(`cardShapeSays({ evolved: 'quillstone', role: 'sniper', element: 'fire' }, 'move', 'ember_slash')`), 'Each enemy hit: 60% of its basic hit. PUSH 1 hex aside. It ends past them.', 'past the pop-up card\'s 82 letters, its effect alone');
    });
    check('every tactic card a run can own (67: 68 with BLOCK till it was no card, 2026-12-11; the seven RESONANCE cards and the two TEAM cards, 2026-12-07; BACKLASH, 2026-12-11) has its face: a type, the words in the face\'s markup, a target and a shape the face draws; WHO said once; its symbol', () => {
        const ids = Object.keys(REAL); same(ids.length, 188, 'how many (the banned cave\'s three and the thirteen of 2027-01-02 in; ENERGY AT A PRICE\'s four in, 2026-12-29; SMOKE BOMB in, 2026-12-29; NEWPEAK\'s five in, 2026-12-29; CONDUIT out, 2026-12-28; the company plan\'s eight in, 2026-12-28; ROCK\'s eight in, 2026-12-27; GROUND\'s seven in, 2026-12-27; PERMAFROST, SNOWBALL, FLASH FREEZE and LONG WINTER in, 2026-12-27; COLD STORAGE, SECOND SPRING and PERENNIAL in, 2026-12-27; LOST AND FOUND and DEJA VU in, 2026-12-27; PUSHBACK and NEST EGG in, 2026-12-27; DOUBLE EIGHT\'s eight budget cards, 2026-12-26; COLD CASE and DEEP FREEZE in, 2026-12-26; LIVE FEED and CHAIN REACTION in, AFFINITY out, 2026-12-26; the three STARTER cards, JAB, HUNKER and STEADY, 2026-12-26; SPRING TIDE and HIGH WATER in, 2026-12-26; EXPIRATION DATE and BAD BATCH in, 2026-12-26; FEED THE FIRE and NOTHING LEFT TO LOSE in, ADRENALINE out, 2026-12-26; TEMPER the dice card, 2026-12-24; the pros/cons set\'s 19, 2026-12-22; DEAD MAN\'S SWITCH a trick card, 2026-12-20; REFRESH, 2026-12-13; the Dec 9-10 set\'s ten more, 2026-12-11; the casino\'s four banned cards, 2026-12-19)');
        const shapes = J('Object.keys(CARD_FACE_SHAPES)'), bad = [];
        for (const k of ids) { const m = REAL[k]; if (!m.type || !m.fx || !m.target || shapes.indexOf(m.shape) < 0 || !m.who || !m.sym || !(m.rarity >= 1)) bad.push(k); }
        same(bad.join(), '', 'cards missing a part of the face');
        same(J(`tacticIds().filter(id => !run_has(id))`.replace('run_has(id)', 'cardIconHas(id)')).join(), '', 'each has its symbol');
    });
    check('the words: every [[KEYWORD]] one the face colours (a status, an element, PUSH, PULL, BLOCK, DUMP, RECYCLE, DRAW, BURN, ON ICE, SAVED, TRADE), the markup closed; a MODIFY card leads with the attack it is on (or the enemy it pays off on), a block card with the block (2026-12-11); the plain words (`fx`) the same without the markup (and a foot of its own after them)', () => {
        const known = J('Object.keys(CARD_FACE_STATUS)').concat(['PUSH', 'PULL', 'BLOCK', 'DUMP', 'RECYCLE', 'DRAW', 'BURN', 'BURNED', 'ON ICE', 'SAVED', 'TRADE', 'DIG', 'DUG', 'FORGE', 'FORGES', 'PLATE', 'PLATES']).concat(J('ELEMENTS.map(e => e.id.toUpperCase())')), bad = [];
        for (const k in REAL) { const t = REAL[k].fx; for (const w of (t.match(/\[\[([^\]]+)\]\]/g) || [])) if (known.indexOf(w.slice(2, -2)) < 0) bad.push(k + ' ' + w);
            const left = t.replace(/\[\[[^\]]+\]\]/g, '').replace(/\{\{[^}]+\}\}/g, '').replace(/<<.+?>>/g, ''); if (/[\[\]{}<>]/.test(left)) bad.push(k + ' unclosed'); }
        same(bad.join(' / '), '', 'words the face would not colour, or markup left open');
        const mods = Object.keys(REAL).filter(k => REAL[k].type === 'modify'); ok(mods.length >= 20, 'the MODIFY cards: ' + mods.length);
        same(mods.filter(k => /^<<This block:>>/.test(REAL[k].fx) ? REAL[k].target !== 'Its block'
            : ['t-field_rig', 't-sightline', 't-late_bloom', 't-hair_trigger', 't-temper']   /* (TEMPER, 2026-12-24: on the follower's showing dice face, not an attack card) */.indexOf(k) >= 0 ? false   /* (the pros/cons set's markers, 2026-12-22: on the follower or its attack order, not an attack card) */
            : (!/^(<<(This (attack|Secondary|Ultimate|round):|Next attack:|On an? \[\[[A-Z]+\]\] enemy:)|.*<<But:>>)/.test(REAL[k].fx) || ['One of its attacks', 'Its Secondary', 'Its Ultimate', 'Its Secondary or Ultimate', 'Secondary/Ultimate'].indexOf(REAL[k].target) < 0 || REAL[k].shape !== 'attack')).join(), '', 'MODIFY cards that do not say the attack (or the block) they are on');
        same(mods.filter(k => /^<<This block:>>/.test(REAL[k].fx)).sort().join(), 't-bastion,t-brace,t-breaker_box,t-breakwater,t-catchwire,t-cold_sweat,t-counter,t-detour,t-elem_block,t-firewall,t-gabion,t-ground_wire,t-hazmat,t-heat_sink,t-hunker,t-layered_steel,t-open_stance,t-perfect_block,t-permafrost,t-pushback', 'the ones that modify the block (COLD SWEAT, 2026-12-29; FIREWALL, HAZMAT and BREAKWATER, 2026-12-28; GABION, 2026-12-27; PERMAFROST, 2026-12-27; PUSHBACK, 2026-12-27; HUNKER, the starter pack\'s, 2026-12-26; they were seven (2026-12-11; OPEN STANCE and CATCHWIRE, 2026-12-22)');
        same(J(`tacticIds().filter(id => /[\[\]{}<>]/.test(tacticDef(id).fx) || tacticDef(id).fx !== cardFacePlain(tacticDef(id).face) + (tacticDef(id).foot ? ' ' + tacticDef(id).foot.replace(/<\\/?b>/g, '') + '.' : ''))`).join(), '', 'plain words with markup, or not the face\'s');
        same(run(`tacticDef('seep').fx`), 'This attack: each enemy hit is POISONED 2 turns. DUMP 1 card of their deck.', 'SEEP plain');
    });
    check('a class card: FREE in the gem, "<class> class card", another class\'s price in the foot; a card that asks its own element: the coin and the foot; a class\'s own card and an element\'s say who', () => {
        const h = REAL['t-heavy_blow'], t = REAL['t-tidal_surge'], r = REAL['t-riptide'], n = REAL['t-noxious_cloud'], s = REAL['t-seep'];
        same([h.cost, h.who, h.footL, h.role].join('|'), '0|BRAWLER class card|Other classes pay <b>3 energy</b>|brawler', 'HEAVY BLOW');
        same([t.cost, t.own, t.footL, t.type, t.target, t.shape].join('|'), '2|water|1 of the 2 must be <b>WATER</b>|action|Line of 4 hexes|line', 'TIDAL SURGE');
        same([r.who, r.footL].join('|'), 'BRAWLERs only|', 'RIPTIDE'); same(n.who, 'TOXIC followers only', 'NOXIOUS CLOUD'); same([s.who, s.cost, s.kind, s.rarity].join('|'), 'Any follower|1|TACTIC \u00b7 TOXIC|1', 'SEEP');
        same(run('TACTIC_BLOCK.face'), '<<Until its next turn:>> every hit on it does {{half}} its physical damage. <<If it stops a hit:>> {{+1}} card next round.', 'BLOCK, each follower\'s own (no card since 2026-12-11)');
    });
    check('in the battle\'s hand a tactic card is a TACTIC card (never the old CHANCE tag)', () => {
        ok(!/tag: "CHANCE"|\|\| "CHANCE"/.test(rd('js/cardbattle.js')), 'a CHANCE tag left');
    });

    check('no card symbol starts with a filled square plate behind it (the socket MISWIRE, CONDUIT and CHARGED WIRING share had one, spilling out of the hexagon; the owner, 2026-12-25)', () => {
        const src = rd('js/cardicons.js'), PLATE = /"(\w+)": "<path d=\\"M\d+[ ,]\d+[vh]-?4\d\d[hv]-?4\d\d[VvHh][-\d.]+[zH]/g, bad = [...src.matchAll(PLATE)].map(m => m[1]);
        ok(/"charged_wiring": "<path d=\\"M256 87c93\.2/.test(src), 'the socket alone'); ok(!bad.length, 'a plate behind: ' + bad.join()); ok([...'"x": "<path d=\\"M23 23v466h466V23z'.matchAll(PLATE)].length === 1, 'the look-out sees the old plate');
    });

    group('THE FIT (real browser, 225 x 315)');
    const bin = (() => {
        const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
        const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
        try { dirs = fs.readdirSync(base); } catch (e) { return null; }
        for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
        for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
        return null;
    })();
    if (!bin) { console.log('  (no Chromium: the fit is not checked)'); }
    else {
        // a page of the game's styles and the scripts the face needs, every sample on it; each zone measured. A card of the game (a tactic card, a piece of gear) is its maker's card since 2026-12-25
        // (js/cardmakers.js, tests/cardmakers.js): its words flow in one box, its who and target on one line or two, its font sizes its own; a sample here names no card, so it is the plain face
        const styles = (rd('game.html').match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []).join('\n');
        const page = '<!doctype html><html><head><meta charset="utf-8"><base href="file://' + ROOT + '/">' + styles + '</head><body style="background:#000;margin:0"><div id="cards" style="display:flex;flex-wrap:wrap;gap:8px"></div>'
            + ['js/config.js', 'js/imgmap.js', 'js/icons.js', 'js/cardicons.js', 'js/cardface.js', 'js/cardmakers.js'].map(s => '<script src="' + s + '"></script>').join('') + '<script>'
            + 'var S = ' + JSON.stringify(Object.assign({}, SAMPLES, REAL, SHOP, ATK)) + ', out = {}; var box = document.getElementById("cards");'
            + 'for (var k in S) { var d = document.createElement("div"); d.innerHTML = cardFaceHTML(S[k]); var c = d.firstChild; c.id = "c-" + k; box.appendChild(c); }'
            + 'Promise.all(["Stencil", "Unbounded", "Dela", "Michroma", "Bodoni", "Syncopate", "Marker", "Archivo"].map(function (f) { return document.fonts.load("16px \'MK " + f + "\'"); })).then(function () { return document.fonts.ready; }).then(function () { for (var k in S) { var c = document.getElementById("c-" + k), r = c.getBoundingClientRect(), bad = [];'
            + '  if (Math.round(r.width) !== 225 || Math.round(r.height) !== 315) bad.push("size " + r.width + "x" + r.height);'
            + '  [].forEach.call(c.children, function (z) { var b = z.getBoundingClientRect(); if (b.width && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1)) bad.push(z.className + " outside"); });'
            + '  ["fc-name", "fc-who", "fc-tgt", "fc-band", "fc-foot"].forEach(function (n) { var z = c.querySelector("." + n); if (z && z.scrollWidth > z.clientWidth + 1) bad.push(n + " cut (" + z.scrollWidth + " > " + z.clientWidth + ")"); });'
            + '  var fx = c.querySelector(".fc-fx"); if (fx.scrollHeight > fx.clientHeight + 1) bad.push("effect cut (" + fx.scrollHeight + " > " + fx.clientHeight + ")");'
            + '  var lh = parseFloat(getComputedStyle(fx).lineHeight), b0 = fx.style.bottom; fx.style.bottom = "auto"; var lines = Math.round(fx.offsetHeight / lh); fx.style.bottom = b0; if (lines > (/ly-direct/.test(c.className) ? 6 : 3)) bad.push("effect " + lines + " lines");'   // (a DIRECT card's words stand in a narrow column beside its picture: docs/CARD-MAKERS.md §4d)
            + '  var low = c.querySelector(".fc-low"); if (low && low.scrollHeight > low.clientHeight + 1) bad.push("its words cut (" + low.scrollHeight + " > " + low.clientHeight + ")"); if (/^[ts]-(?!energy_)/.test(k) && !low) bad.push("no maker");'
            + '  var hit = function (a, b, d) { if (!a || !b) return false; var x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return !!x.width && !!y.width && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > d; }; var nm = c.querySelector(".fc-name"), nt = nm.firstChild ? (function () { var g = document.createRange(); g.selectNodeContents(nm); return { getBoundingClientRect: function () { return g.getBoundingClientRect(); } }; })() : null, bd = c.querySelector(".fc-band"), el = c.querySelector(".fc-kind.el"), own = c.querySelector(".fc-own");'
            + '  if (/ mk /.test(c.className)) { if (hit(el, bd, 2)) bad.push("its element on its type"); if (hit(own, bd, 2)) bad.push("its coin on its type"); if (hit(el, nt, 6)) bad.push("its element on its name"); if (hit(own, nt, 8)) bad.push("its coin on its name"); if (hit(el, low, 2)) bad.push("its element on its words"); var sp = c.querySelector(".fc-spec"); if (sp && sp.scrollWidth > sp.clientWidth + 1) bad.push("who wears it cut"); if (hit(sp, low, 1)) bad.push("who wears it on its words"); }'
            + '  out[k] = { bad: bad, body: parseFloat(getComputedStyle(fx).fontSize), font: getComputedStyle(fx).fontFamily }; }'
            + '  var p = document.createElement("pre"); p.id = "__cf"; p.textContent = JSON.stringify(out); document.body.appendChild(p); });</script></body></html>';
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-')), file = path.join(dir, 'face.html'); fs.writeFileSync(file, page);
        let dom = '';
        try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1200,1400', '--virtual-time-budget=8000', '--dump-dom', 'file://' + file], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e && e.stdout) || ''; }
        try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
        const m = dom.match(/<pre id="__cf">([\s\S]*?)<\/pre>/), R = m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : null;
        check('every sample (MODIFY, ACTION, ACT TWICE, energy, a basic, a spread Secondary with its art, an Ultimate with a long name, an equip card) is 225 x 315 with nothing outside it, its name, who, target and band whole, its effect whole in three lines at most', () => {
            ok(R, 'the page did not report'); const bad = Object.keys(SAMPLES).filter(k => !R[k] || R[k].bad.length).map(k => k + ': ' + (R[k] ? R[k].bad.join(', ') : 'missing'));
            same(bad.join(' / '), '', 'cards that do not fit');
        });
        check('every tactic card a run can own (67; the seven RESONANCE cards and the two TEAM cards, 2026-12-07; BACKLASH, 2026-12-11; BLOCK no card, 2026-12-11), drawn from its own model (tacticFaceModel): 225 x 315, nothing outside it, its name, who, target and band whole, its effect whole in three lines at most (a DIRECT card\'s in six short ones), no badge on its type, name or words', () => {
            ok(R, 'the page did not report'); const bad = Object.keys(REAL).filter(k => !R[k] || R[k].bad.length).map(k => k + ': ' + (R[k] ? R[k].bad.join(', ') : 'missing'));
            same(bad.join(' / '), '', 'tactic cards that do not fit');
        });
        check('every other card of the shop (the equip cards with their short words, the energy cards), drawn from the cards screens\' own model (js/cardsui.js _cdFaceModel, step 3; an energy card under either rule): 225 x 315, nothing outside it, nothing cut, its effect in three lines at most', () => {
            ok(R, 'the page did not report'); ok(Object.keys(SHOP).length > 100, 'how many: ' + Object.keys(SHOP).length); const bad = Object.keys(SHOP).filter(k => !R[k] || R[k].bad.length).map(k => k + ': ' + (R[k] ? R[k].bad.join(', ') : 'missing'));
            same(bad.join(' / '), '', 'shop cards that do not fit');
            same(Object.keys(SHOP).filter(k => /^e-/.test(k)).length, 2 * J('ELEMENTS.filter(e => energyCardOk(e.id)).length'), 'every energy card under each rule (NEUTRAL too, 2026-12-07)');
        });
        check('every form\'s attack cards (step 5: its BASIC, Secondaries and Ultimate, with a long name, a recharge and a MODIFY card in the foot): 225 x 315, nothing outside it, its target whole, its effect whole in three lines at most', () => {
            ok(R, 'the page did not report'); const bad = Object.keys(ATK).filter(k => !R[k] || R[k].bad.length).map(k => k + ': ' + (R[k] ? R[k].bad.join(', ') : 'missing'));
            same(bad.join(' / '), '', 'attack cards that do not fit');
        });
        check('the effect in an upright sans of 15 px (about 11 points in the fan, docs/CARD-READABILITY.md §4.3), not the old 9.5 px monospace', () => {
            ok(R, 'the page did not report'); const r = R.seep; same(r.body, 15, 'its size'); ok(!/monospace/.test(r.font), 'its font: ' + r.font);
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
