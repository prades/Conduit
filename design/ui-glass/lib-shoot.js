// THE EQUIP LIBRARY IN GLASS (docs/UI-STYLE.md "The equip library in glass: the interview", the owner, 2026-12-21): the screen an equip slot opens (js/cardsui.js cardPickOpen, #cardPick).
// Drafts of it in the glass look over the live game: node design/ui-glass/lib-shoot.js → design/ui-glass/lib-*.jpg. A draft only: the real library is opened and dressed (CSS and a few
// added parts); the cards are the game's own card faces. The owner's answers: glass like the member card; the slide row kept (a tap puts a card on); the card worn compared, pinned at the
// left while the others slide, each saying what it replaces; cards it cannot wear stay hidden; the centre card bigger; the follower at the top; each card glowing in its colour; every
// picker on this screen (energy, EVOLVE, your slots, the Command Center's) in the same look.
const { chromium } = require('playwright');
const path = require('path');
const OUT = __dirname;

const CSS = `
#cardPick.gld { background: radial-gradient(120% 90% at 50% 40%, rgba(6,12,30,0.35), rgba(2,5,14,0.72)); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); }
#cardPick.gld .cp-box { position: relative; isolation: isolate; width: min(1040px, calc(100vw - 110px)); max-height: calc(100vh - 40px); padding: 20px 34px 16px 30px; gap: 0; border: 0; background: none; box-shadow: none; font-family: var(--gl-ff); color: #fff; text-shadow: var(--gl-txt); }
#cardPick.gld .cp-box::before { content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(var(--gl-sk)); border-radius: 12px; background: var(--gl-gloss), var(--gl-tint); box-shadow: var(--gl-lip), 0 18px 50px rgba(0,0,0,0.5); -webkit-backdrop-filter: blur(9px) saturate(1.8); backdrop-filter: blur(9px) saturate(1.8); }
#cardPick.gld .cp-box::after { content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(var(--gl-sk)); border-radius: 12px; padding: 2px; background: linear-gradient(155deg, #fff 0%, var(--c) 22%, var(--c) 62%, var(--c2) 100%); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; }
#cardPick.gld .cp-head { display: none; }
#cardPick.gld .cp-x { position: absolute; right: -8px; top: -14px; z-index: 3; width: 40px; height: 40px; border-radius: 50%; border: 0; display: grid; place-items: center; color: #fff; font: 700 19px/1 var(--gl-ff); text-shadow: var(--gl-txt); background: var(--gl-gloss), rgba(30,50,90,0.55); box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), 0 0 0 1.5px rgba(255,255,255,0.7), 0 4px 10px rgba(0,0,0,0.45); }
#cardPick.gld .gl-rc { border-radius: 8px; background: var(--gl-rc); box-shadow: var(--gl-rcs); }
#cardPick.gld .gl-k { font: 700 10px/1 var(--gl-ff); letter-spacing: 0.16em; color: rgba(255,255,255,0.78); }
#cardPick.gld .gl-who { display: flex; align-items: center; gap: 14px; margin: 0 0 12px 40px; }
#cardPick.gld .gl-pic { position: relative; flex: none; width: 74px; height: 74px; overflow: hidden; }
#cardPick.gld .gl-pic::before { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 60% at 50% 60%, color-mix(in srgb, var(--fc) 45%, transparent), transparent 72%); }
#cardPick.gld .gl-pic canvas { position: absolute; left: 50%; top: 50%; width: 96px; height: 96px; transform: translate(-50%, -50%); }
#cardPick.gld .gl-nm { font: italic 800 24px/1 var(--gl-ff); letter-spacing: 0.04em; }
#cardPick.gld .gl-sub { display: block; margin-top: 5px; font: 600 10.5px/1 var(--gl-ff); letter-spacing: 0.13em; opacity: 0.88; }
#cardPick.gld .gl-sub b { color: var(--fc); font-weight: 700; }
#cardPick.gld .gl-slot { margin-left: auto; margin-right: 44px; text-align: right; }
#cardPick.gld .gl-slot b { display: block; font: italic 800 26px/1 var(--gl-ff); letter-spacing: 0.06em; color: var(--c); text-shadow: 0 0 14px color-mix(in srgb, var(--c) 60%, transparent), var(--gl-txt); }
#cardPick.gld .gl-slot span { display: block; margin-top: 5px; font: 600 10px/1 var(--gl-ff); letter-spacing: 0.14em; opacity: 0.85; }
#cardPick.gld .gl-body { display: flex; align-items: stretch; gap: 14px; min-height: 0; }
#cardPick.gld .gl-worn { flex: none; width: 236px; display: flex; flex-direction: column; align-items: center; padding: 10px 6px 8px; }
#cardPick.gld .gl-worn .gl-k { align-self: stretch; text-align: center; margin-bottom: 2px; }
#cardPick.gld .gl-worn .cd-card { transform: scale(0.86); transform-origin: 50% 0; margin-bottom: -52px; }
#cardPick.gld .gl-worn { justify-content: flex-start; }
#cardPick.gld .gl-worn .gl-wn { font: italic 800 15px/1 var(--gl-ff); letter-spacing: 0.04em; text-align: center; }
#cardPick.gld .gl-worn .gl-none { width: 170px; height: 238px; margin: 14px 0 10px; border-radius: 10px; border: 2px dashed rgba(255,255,255,0.35); display: grid; place-items: center; font: 700 11px/1.4 var(--gl-ff); letter-spacing: 0.14em; color: rgba(255,255,255,0.6); text-align: center; }
#cardPick.gld .cp-wrap { flex: 1; min-width: 0; gap: 4px; }
#cardPick.gld .cp-rail { gap: 0; padding: 4px 0 2px; align-items: flex-start; }
#cardPick.gld .cp-tile { width: 232px; padding: 0 0 4px; gap: 3px; border: 0; background: none; transition: transform 0.2s, opacity 0.2s; transform-origin: 50% 40%; }
#cardPick.gld .cp-tile:hover { background: none; }
#cardPick.gld .cp-tile:not(.ctr) { transform: scale(0.8); opacity: 0.62; }
#cardPick.gld .cp-tile.ctr { z-index: 1; }
#cardPick.gld .cp-tile .cd-art { filter: drop-shadow(0 0 10px color-mix(in srgb, var(--e) 55%, transparent)); }
#cardPick.gld .cp-tile.ctr .cd-art { filter: drop-shadow(0 0 16px var(--e)) drop-shadow(0 0 3px #fff); }
#cardPick.gld .cp-tile > .cd-chip.mini { display: none; }
#cardPick.gld .cp-tile > .cp-nm { order: 2; font: italic 800 16px/1 var(--gl-ff); letter-spacing: 0.04em; text-shadow: var(--gl-txt); }
#cardPick.gld .cp-tile > .cp-rep { order: 3; padding: 3px 9px; border-radius: 5px; font: 700 9.5px/1.2 var(--gl-ff); letter-spacing: 0.12em; text-align: center; background: var(--gl-rc); box-shadow: var(--gl-rcs); transform: skewX(var(--gl-sk)); }
#cardPick.gld .cp-tile > .cp-rep b { color: var(--e); font-weight: 800; }
#cardPick.gld .cp-tile > .cp-st { order: 3; font: 700 10px/1 var(--gl-ff); letter-spacing: 0.12em; color: #fff; }
#cardPick.gld .cp-tile.empty .cp-blank { width: 190px; height: 266px; margin-top: 12px; border-radius: 10px; border: 2px dashed rgba(255,255,255,0.4); background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.75); font: 700 12px/1.4 var(--gl-ff); letter-spacing: 0.14em; }
#cardPick.gld .cp-arrow { width: 42px; height: 42px; border: 0; border-radius: 50%; display: grid; place-items: center; color: #fff; font: 700 26px/1 var(--gl-ff); background: var(--gl-gloss), rgba(30,50,90,0.5); box-shadow: inset 0 1px 0 rgba(255,255,255,0.85), 0 0 0 1.5px rgba(255,255,255,0.55); }
#cardPick.gld .cp-note { padding-top: 8px; font: 700 10px/1 var(--gl-ff); letter-spacing: 0.16em; color: rgba(255,255,255,0.8); }
/* B: the follower and the card worn together in a tall column at the left */
#cardPick.gld.B .gl-who { display: none; }
#cardPick.gld.B .gl-worn { width: 214px; padding: 12px 10px 10px; margin-left: 18px; align-items: stretch; }
#cardPick.gld.B .gl-worn .gl-pic { width: 100%; height: 150px; }
#cardPick.gld.B .gl-worn .gl-pic canvas { width: 190px; height: 190px; }
#cardPick.gld.B .gl-worn .gl-nm { margin-top: 9px; font-size: 18px; text-align: left; }
#cardPick.gld.B .gl-worn .gl-sub { margin: 4px 0 12px; font-size: 9.5px; text-align: left; }
#cardPick.gld.B .gl-chip { display: grid; grid-template-columns: auto 1fr; gap: 3px 9px; align-items: center; padding: 8px 9px; margin-top: 6px; border-radius: 8px; background: color-mix(in srgb, var(--e) 22%, var(--gl-rc)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 0 0 1.5px color-mix(in srgb, var(--e) 70%, #fff), 0 0 12px -3px var(--e); }
#cardPick.gld.B .gl-chip .gl-ci { grid-row: span 3; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 7px; background: rgba(0,0,0,0.25); }
#cardPick.gld.B .gl-chip .gl-ci svg { width: 32px; height: 32px; }
#cardPick.gld.B .gl-chip i { font: 700 8.5px/1 var(--gl-ff); font-style: normal; letter-spacing: 0.12em; color: var(--e); }
#cardPick.gld.B .gl-chip b { font: italic 800 13px/1 var(--gl-ff); letter-spacing: 0.04em; }
#cardPick.gld.B .gl-chip span { font: 500 9.5px/1.2 var(--gl-ff); opacity: 0.9; }
#cardPick.gld.B .gl-chip.none { grid-template-columns: 1fr; text-align: center; background: var(--gl-rc); box-shadow: var(--gl-rcs); font: 700 10px/1 var(--gl-ff); letter-spacing: 0.14em; opacity: 0.75; padding: 14px; }
#cardPick.gld.B .gl-bslot { margin-bottom: 10px; }
#cardPick.gld.B .gl-bslot b { display: block; font: italic 800 22px/1 var(--gl-ff); letter-spacing: 0.06em; color: var(--c); text-shadow: 0 0 14px color-mix(in srgb, var(--c) 60%, transparent), var(--gl-txt); }
#cardPick.gld.B .gl-bslot span { display: block; margin-top: 4px; font: 600 10px/1 var(--gl-ff); letter-spacing: 0.14em; opacity: 0.85; }
`;

async function main() {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve(__dirname, '../../game.html') + '?dev&tutorial=skip&engine=3d&battles=cards&instinct');
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && STARTUP.state === 'done' && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 180000 });
  await p.evaluate(() => {
    gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    for (const el of ['fire', 'ice', 'flux']) unlockedElements.add(el);
    for (const f of followers.filter(f => f && f.isFollower)) followers.splice(followers.indexOf(f), 1);
    [{ element: 'fire', role: 'camper', evolved: true, level: 10 }, { element: 'ice', role: 'brawler', evolved: true, level: 10 }]
      .forEach(s => { const f = testChamberMember(s, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; } });
    partySync(false); equipDevSet('all'); partyTick();
    const m = followers.filter(f => f.isFollower), hand = equipUsableCards().filter(c => !c.attack);
    const put = (f, slot) => { const c = hand.find(c => !equipWhyNot(f, c.id, slot) && !(equipSlots(f) || []).includes(c.id)); if (c) equipPut(f, slot, c.id); };
    put(m[0], 0); put(m[0], 1); put(m[1], 0);
  });
  for (let i = 0; i < 12; i++) await p.evaluate(() => { const V = VIEW3D.view; if (V && V.dry) V.dry(false); render(); });
  for (const [name, who, slot, layout] of [['A', 0, 0, 'A'], ['B', 0, 0, 'B'], ['A-empty', 1, 1, 'A'], ['B-empty', 1, 1, 'B']]) {
    await p.evaluate(({ who, slot, layout, CSS }) => {
      cardPickClose(); const f = followers.filter(f => f.isFollower)[who]; equipFollowerPick(f, slot);
      let st = document.getElementById('libDraftCss'); if (!st) { st = document.createElement('style'); st.id = 'libDraftCss'; st.textContent = CSS; document.head.appendChild(st); }
      const root = document.getElementById('cardPick'), box = root.querySelector('.cp-box'), wrap = box.querySelector('.cp-wrap'), rail = wrap.querySelector('.cp-rail');
      root.classList.add('gld'); root.classList.toggle('B', layout === 'B');
      const el = ELEMENTS.find(e => e.id === f.element) || { color: '#8fe3ff', label: f.element }, fc = el.color;
      box.style.setProperty('--c', '#ffe733'); box.style.setProperty('--c2', fc); box.style.setProperty('--fc', fc);
      const cur = equipCard((equipSlots(f) || [])[slot]), mk = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
      const pic = mk('div', 'gl-pic gl-rc'), cv = document.createElement('canvas'); cv.width = cv.height = 280; pic.appendChild(cv); try { _ccThumb(cv, f); } catch (e) {}
      const cls = ({ brawler: 'BRAWLER', sniper: 'MAGE', camper: 'TECHNICIAN' })[f.role === 'hybrid' ? 'brawler' : f.role] || 'BRAWLER';
      const sub = 'LV ' + (f.level || 1) + ' · <b>' + String(el.label || f.element).toUpperCase() + '</b> · ' + String(cls).toUpperCase() + (f.evolved ? ' · EVOLVED' : '');
      const nm = typeof unitTypeLabel === 'function' ? unitTypeLabel(f) : 'FOLLOWER';
      // the follower at the top (A) — the slot on the right
      const who_ = mk('div', 'gl-who'); who_.appendChild(pic); who_.appendChild(mk('div', null, '<b class="gl-nm">' + nm + '</b><i class="gl-sub">' + sub + '</i>'));
      who_.appendChild(mk('div', 'gl-slot', '<b>CARD ' + (slot + 1) + '</b><span>TAP A CARD TO PUT IT ON</span>'));
      box.insertBefore(who_, wrap);
      // the card worn, pinned at the left
      const worn = mk('div', 'gl-worn gl-rc');
      if (layout === 'A') {
        worn.appendChild(mk('div', 'gl-k', 'WORN NOW'));
        if (cur) { worn.appendChild(_cdCard(cur, '')); worn.appendChild(mk('div', 'gl-wn', cur.name)); } else worn.appendChild(mk('div', 'gl-none', 'EMPTY<br>SLOT'));
      } else {
        worn.appendChild(mk('div', 'gl-bslot', '<b>CARD ' + (slot + 1) + '</b><span>CHOOSE A CARD</span>'));
        worn.appendChild(pic.cloneNode(true)); try { _ccThumb(worn.querySelector('canvas'), f); } catch (e) {}
        worn.appendChild(mk('div', 'gl-nm', nm)); worn.appendChild(mk('div', 'gl-sub', sub)); worn.appendChild(mk('div', 'gl-k', 'WORN NOW'));
        if (cur) { const e = _cdKindCol(cur), ic = cardIconHas(cur.id) ? cardIconSvg(cur.id) : '◆'; const c = mk('div', 'gl-chip', '<span class="gl-ci">' + ic + '</span><i>' + equipKindLabel(cur) + '</i><b>' + cur.name + '</b><span>' + equipShortText(cur) + '</span>'); c.style.setProperty('--e', e); worn.appendChild(c); }
        else worn.appendChild(mk('div', 'gl-chip none', 'EMPTY SLOT'));
      }
      const body = mk('div', 'gl-body'); box.insertBefore(body, wrap); body.appendChild(worn); body.appendChild(wrap);
      // the row: the card worn out of it (pinned instead), each card glowing in its colour and saying what it replaces
      for (const t of [...rail.children]) {
        const id = t.getAttribute('data-card'); if (cur && id === cur.id) { t.remove(); continue; }
        const c = id ? equipCard(id) : null; t.style.setProperty('--e', c ? _cdKindCol(c) : '#fff');
        if (c) { const r = mk('span', 'cp-rep', cur ? 'REPLACES <b>' + cur.name + '</b>' : 'INTO THE EMPTY SLOT'); t.appendChild(r); }
        else { const s = t.querySelector('.cp-st'); if (s) s.textContent = cur ? 'TAKE ' + cur.name + ' OFF' : ''; const bl = t.querySelector('.cp-blank span'); if (bl) bl.textContent = 'EMPTY'; }
        const nmEl = t.querySelector('.cp-nm'); if (nmEl) t.appendChild(nmEl);
      }
      const x = box.querySelector('.cp-x'); if (x) box.appendChild(x);
      // the centre card bigger: the one nearest the row's middle
      const tiles = [...rail.children], k = Math.min(tiles.length - 1, cur ? 1 : 2);
      tiles.forEach((t, i) => t.classList.toggle('ctr', i === k));
      requestAnimationFrame(() => { const s = tiles[k]; if (s) rail.scrollLeft = s.offsetLeft + s.offsetWidth / 2 - rail.clientWidth / 2; });
    }, { who, slot, layout, CSS });
    for (let i = 0; i < 3; i++) await p.evaluate(() => { const V = VIEW3D.view; if (V && V.dry) V.dry(false); render(); });
    await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(OUT, 'lib-' + name + '.jpg'), type: 'jpeg', quality: 86 });
  }
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 3).join(' | ') : 'ok');
  await b.close();
}
main();
