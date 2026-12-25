// THE DECK'S SHEET IN GLASS (docs/UI-STYLE.md "The deck's sheet in glass: the interview", the owner, 2026-12-21): drafts over the live game.
// node design/ui-glass/deck-shoot.js → design/ui-glass/deck-*.jpg. The CARDS sheet is opened on its DECKS tab in the glass sheet the card shop uses, and its body is drawn by
// design/ui-glass/deck-draft.js with design/ui-glass/deck-draft.css, from the game's own decks and cards. For the pictures the run is given more cards (the SHELL and SHIFT starters' cards,
// a few more of others) and two more decks (the SHELL and SHIFT starters), so the collection and the deck boxes have something to show.
const { chromium } = require('playwright');
const path = require('path');
const OUT = __dirname;
const SIZES = (process.argv[2] || '1133x690,820x1180').split(',').map(s => s.split('x').map(Number));

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.resolve(OUT, '../../game.html') + '?dev&engine=3d&battles=cards&instinct&tutorial=skip');
    await p.waitForFunction(() => typeof STARTUP !== 'undefined' && STARTUP.state === 'done' && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 180000 });
    await p.addStyleTag({ path: path.join(OUT, 'deck-draft.css') }); await p.addScriptTag({ path: path.join(OUT, 'deck-draft.js') });
    await p.evaluate(() => {
      gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear();
      for (const id of ['perfect_block', 'counter', 'brace', 'backlash', 'undertow', 'swap', 'void_pull', 'quake']) tacticAdd(id, 3);
      tacticAdd('res_frosted_ground', 1); tacticAdd('res_riptide_current', 1); tacticAdd('focus', 2); tacticAdd('rally', 2); tacticAdd('overcharge', 1);
      ['ice', 'water'].forEach(el => energyAdd(el, 6));
      for (const s of ['shell', 'shift']) { const i = deckNew(starterDef(s).name); const d = deckAt(i); d.cards = Object.assign({}, starterCards(s)); }
      cardsOpen(); _cdTab = 'decks'; _cdDeckEdit = -1; cardsRender(true);
      document.getElementById('cardsRoot').classList.add('cd-gshop');
    });
    const shot = async (tag, fn, arg) => {
      await p.evaluate(([f, a]) => { document.querySelectorAll('.dk-drag').forEach(e => e.remove()); window[f](a); }, [fn, arg || null]);
      await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, 'deck-' + tag + (w < h ? '-upright' : '') + '.jpg'), type: 'jpeg', quality: 86 });
    };
    await shot('boxes', 'deckDraftBoxes');
    await shot('A', 'deckDraftBuilder', { look: 'A', full: 'coll' });
    await shot('A-deckfull', 'deckDraftBuilder', { look: 'A', full: 'deck' });
    if (w > h) await shot('A-drag', 'deckDraftBuilder', { look: 'A', full: 'coll', drag: 'counter' });
    await shot('B', 'deckDraftBuilder', { look: 'B', full: 'coll' });
    console.log(w + 'x' + h, 'errors', errs.length, errs.slice(0, 3).join(' | ')); await p.close();
  }
  await b.close();
})();
