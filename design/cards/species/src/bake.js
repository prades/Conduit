// THE FOLLOWERS' OWN CARDS, baked for the game (docs/CARD-MAKERS.md §4c; js/formcards.js draws the cards from these). node bake.js [frames,art,fx] [a form, a species-element or an effect to do alone]
//   img/formcards/frame-<species>-<element>.webp   the border and the words' panel, the picture's window clear; 416 x 560 design px round a 360 x 504 card (28 px margin), x1.5. An ELEMENTAL's also -plain: no glow, for an attack that is not an Elemental one
//   img/formcards/<form>-move.webp, -block.webp    the picture: x 12 to 348, y 12 to 288 of the card, x1.5
//   img/formcards/fx-<element>.webp                the element's effect round the card's edge, 500 x 644 design px (70 px margin); fx-<maker>-<element> shaped to a maker's card, for the cards with a condition
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const { card } = require('./frames.js'), B = require('./sheets.js'); const OUT = process.env.OUT || path.join(__dirname, 'baked'), K = 1.5, M = 28; fs.mkdirSync(OUT, { recursive: true });
const want = (process.argv[2] || 'frames,art,fx').split(','), only = process.argv[3];
const webp = (png, name, q, extra) => { fs.writeFileSync(OUT + '/_' + name + '.png', png); cp.execFileSync('convert', [OUT + '/_' + name + '.png', ...(extra || []), '-define', 'webp:method=6', '-define', 'webp:alpha-quality=92', '-quality', String(q), OUT + '/' + name + '.webp']); fs.unlinkSync(OUT + '/_' + name + '.png'); };
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), T = path.join(__dirname, '_bake' + process.pid + '.html');
  const forms = Object.keys(B.c.cards).filter(f => typeof B.c.cards[f] !== 'string'), SPX = f => B.c.cards[f].fam === 'mollusk' ? 'mollA' : B.c.cards[f].fam;
  const head = '<!doctype html><meta charset="utf8"><style>' + fs.readFileSync(__dirname + '/card.css', 'utf8') + '</style><style>html,body{background:transparent!important}.c{filter:none!important}#q{position:relative;width:' + (360 + 2 * M) + 'px;height:' + (504 + 2 * M) + 'px;overflow:hidden}#q .c{position:absolute!important;left:' + M + 'px;top:' + M + 'px}#w{position:relative;width:336px;height:276px;overflow:hidden}#w .c{position:absolute!important;left:-12px;top:-12px}</style>';
  const p = await b.newPage({ viewport: { width: 700, height: 800 }, deviceScaleFactor: K });
  const put = async h => { fs.writeFileSync(T, head + h); await p.goto('file://' + T); await p.waitForTimeout(120); };
  if (want.includes('frames')) { const seen = {}; for (const f of forms) { const c = B.c.cards[f], sp = SPX(f), key = c.fam + '-' + c.el; if (seen[key] || (only && only !== key)) continue; seen[key] = 1;
      for (const plain of c.fam === 'elemental' ? [0, 1] : [0]) { const h = card({ sp, col: B.c.col[c.el], icon: '', who: '', name: '', type: '', kind: '', fx: '', cost: '', art: '' });
        await put('<div id="q">' + (plain ? h.replace('class="c ', 'class="c phys ') : h) + '</div>'); await p.evaluate(() => { for (const n of document.querySelectorAll('.top,.nm,.ln,.fx,.mk2')) n.remove(); document.querySelector('.lay').remove(); });
        webp(await p.locator('#q').screenshot({ omitBackground: true }), 'frame-' + key + (plain ? '-plain' : ''), 84); } } console.log('frames', Object.keys(seen).length); }
  if (want.includes('art')) { let n = 0; for (const f of forms) { if (only && !only.split(',').includes(f)) continue; const parts = B.LINE(f).split(/(?=<div class="c )/).filter(x => /^<div class="c /.test(x)); if (parts.length !== 3) throw Error(f + ' has ' + parts.length);
      for (const [i, k] of [[1, 'move'], [2, 'block']]) { await put('<div id="w">' + parts[i] + '</div>'); await p.evaluate(async () => { const a = document.querySelector('.art'), c = document.querySelector('.c'); c.textContent = ''; c.appendChild(a); await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }); await p.waitForTimeout(150); webp(await p.locator('#w').screenshot(), f + '-' + k, 80); n++; } } console.log('art', n); }
  await b.close(); fs.rmSync(T, { force: true });
  if (want.includes('fx')) for (const f of fs.readdirSync(__dirname + '/el')) { const m = /^([a-z]+)(?:_([a-z]+))?\.png$/.exec(f); if (!m || f === 'power.png' || (only && only !== m[1])) continue;   // (power alone: only the card with no element has it, HONED EDGE, a KELVIN+CROSS card)
    webp(fs.readFileSync(__dirname + '/el/' + f), 'fx-' + (m[2] ? m[2] + '-' : '') + (m[1] === 'power' ? 'plain' : m[1]), 78, ['-resize', '600x773']); }
})().catch(e => { console.error(e); process.exit(1); });
