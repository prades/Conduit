// The card shop in glass, draft 1 (the agent's, 2026-12-21; the owner's picks: "Storefront", "Merge into SINGLES", "Tap card, then BUY", the Stocker "Small, with lines").
// A still picture made over the running game: the game's own cards, the glass tokens of game.html. Run with the game served at 127.0.0.1:8765: node design/shop/glass/draft.js
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = __dirname + '/';
const stocker = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'stocker-crop.png')).toString('base64');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8765/game.html?dev&tutorial=skip&engine=3d&battles=cards&instinct');
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && STARTUP.state === 'done' && typeof VIEW3D !== 'undefined' && VIEW3D.state === 'ready', null, { timeout: 180000 });
  await p.evaluate(() => { gameState.running = true; dialogueClear(); shardCount = 1200; const V = VIEW3D.view; V.dry(true); for (let i = 0; i < 3; i++) render(); V.dry(false); render(); cardShopOpen(); });
  await p.waitForTimeout(800);
  for (const view of ['packs', 'singles', 'sell']) {
    await p.evaluate(({ view, stocker }) => {
      const tabs = [...document.querySelectorAll('.cd-tabs button, .cd-tab')]; const sg = tabs.find(t => /^SINGLES/.test(t.textContent.trim())); if (sg) sg.click();
      const take = (n, sel) => [...document.querySelectorAll('.cd-findable')].slice(0, 40).filter((e, i) => sel(i)).slice(0, n).map(e => { const c = e.cloneNode(true); c.querySelectorAll('.cd-tagrow, .cd-mkt').forEach(x => x.remove()); return c; });
      const cards = take(18, i => true), sheet = document.querySelector('#cardsSheet, .cd-sheet, #cdSheet') || document.body;
      let D = document.getElementById('shopDraft'); if (D) D.remove(); D = document.createElement('div'); D.id = 'shopDraft'; document.body.appendChild(D);
      [...document.body.children].forEach(e => { if (e !== D && e.id !== 'gameCanvas' && e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'; });
      const css = `#shopDraft{position:fixed;inset:0;z-index:99999;font-family:'Inter',system-ui,sans-serif;color:#eef4ff;background:radial-gradient(ellipse at 50% 30%,rgba(10,20,44,.35),rgba(4,8,20,.78));backdrop-filter:blur(10px) saturate(1.2);-webkit-backdrop-filter:blur(10px) saturate(1.2);}
      #shopDraft *{box-sizing:border-box} #shopDraft .pane{position:absolute;background:var(--gl-tint);box-shadow:var(--gl-lip);backdrop-filter:blur(16px) saturate(1.4);clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px);}
      #shopDraft .pane::before{content:"";position:absolute;inset:0;background:var(--gl-gloss);pointer-events:none;opacity:.7}
      #shopDraft .pane::after{content:"";position:absolute;inset:0;padding:1.5px;background:linear-gradient(160deg,rgba(255,255,255,.9),var(--k,#7fd8ff) 40%,rgba(255,255,255,.15));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;clip-path:inherit;pointer-events:none}
      #shopDraft .t{font-weight:900;font-style:italic;letter-spacing:.04em;text-shadow:var(--gl-txt)} #shopDraft .s{font-size:11px;letter-spacing:.14em;font-weight:700;color:#bcd0ee;text-shadow:var(--gl-txt)}
      #shopDraft .chip{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;background:var(--gl-chip);box-shadow:var(--gl-rcs);clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%);font-weight:900;font-style:italic;letter-spacing:.06em;text-shadow:var(--gl-txt)}
      #shopDraft .well{background:var(--gl-rc);box-shadow:var(--gl-rcs)}
      #shopDraft .pack{position:absolute;width:118px;height:172px;border-radius:6px;transform:rotate(-6deg);box-shadow:0 14px 30px rgba(0,0,0,.5);overflow:hidden}
      #shopDraft .pack::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 42%,transparent 54%),repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 3px,transparent 3px 7px)}
      #shopDraft .pack i{position:absolute;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 4px,transparent 4px 8px);opacity:.6}
      #shopDraft .pack b{position:absolute;left:10px;right:10px;bottom:16px;font-size:15px;font-weight:900;font-style:italic;line-height:1;text-shadow:0 1px 3px rgba(0,0,0,.6)}
      #shopDraft .btn{position:absolute;display:flex;align-items:center;justify-content:center;font-weight:900;font-style:italic;letter-spacing:.06em;text-shadow:var(--gl-txt);clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}
      #shopDraft .mini{position:absolute;width:225px;height:315px;transform-origin:0 0}
      #shopDraft .mini > *{margin:0!important}
      #shopDraft .tag{position:absolute;font-size:12px;font-weight:900;font-style:italic;padding:3px 10px;background:linear-gradient(180deg,#ffe95c,#e9b800);color:#1a1200;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
      #shopDraft .tag.sell{background:linear-gradient(180deg,#8affc8,#2fd08a)} #shopDraft .up{color:#6dffb0} #shopDraft .dn{color:#ff7d8a}`;
      const st = document.createElement('style'); st.textContent = css; D.appendChild(st);
      const add = (html) => { D.insertAdjacentHTML('beforeend', html); return D.lastElementChild; };
      // the top bar and the tabs
      add('<div class="pane" style="left:16px;top:14px;right:16px;height:64px;--k:#ffe95c"></div>');
      add('<div class="t" style="position:absolute;left:40px;top:22px;font-size:30px;color:#ffe95c">THE CARD SHOP</div>');
      add('<div class="s" style="position:absolute;left:42px;top:56px">THE STOCKER\'S COUNTER</div>');
      const tabList = [["PACKS", "packs"], ['SINGLES', 'singles'], ['SELL', 'sell']]; let tx = 330;
      for (const [w, k] of tabList) { const on = k === view; add('<div class="chip" style="position:absolute;left:' + tx + 'px;top:28px;font-size:17px;padding:8px 26px;' + (on ? 'background:linear-gradient(180deg,#fff7a8,#ffd400);color:#1a1200;text-shadow:none' : '') + '">' + w + '</div>'); tx += 150; }
      add('<div class="chip" style="position:absolute;right:150px;top:27px;font-size:22px;color:#ffe95c">◆ 1200</div>');
      add('<div class="chip" style="position:absolute;right:36px;top:28px;font-size:16px;padding:8px 18px;color:#ff8a8a">✕ CLOSE</div>');
      // the Stocker, small, its line
      const lines = { packs: 'NEW SERIES 2 STOCK! MIND THE TOWER, MIND THE TOWER—', singles: 'ANY CARD YOU LIKE! I THINK IT\'S HERE. SOMEWHERE.', sell: 'SELLING? I\'LL TAKE IT. TEN PERCENT. NO HAGGLING, I\'M BUSY!' };
      add('<div class="pane" style="right:16px;bottom:16px;width:300px;height:118px;--k:#ff7ab8"></div>');
      add('<img src="' + stocker + '" style="position:absolute;right:222px;bottom:14px;width:92px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))">');
      add('<div class="s" style="position:absolute;right:34px;bottom:96px;color:#ff9fd0">THE STOCKER</div>');
      add('<div class="t" style="position:absolute;right:30px;bottom:30px;width:180px;font-size:14px;line-height:1.25;font-style:italic">' + lines[view] + '</div>');
      const mini = (c, x, y, k) => { const w = add('<div class="mini" style="left:' + x + 'px;top:' + y + 'px;transform:scale(' + k + ')"></div>'); w.appendChild(c); return w; };
      if (view === 'packs') {
        const pk = [['PACK 1', '#20d8c8', '#0a6b78', '◆100', '◆500', '8 CARDS · ONE PRECISION SURE', 'ELEMENT, WARD AND DECK CARDS'], ['SERIES 2', '#b06bff', '#4a1d8a', '◆150', '◆750', '8 CARDS · PRECISION OR BETTER SURE', 'SPECIES, CLASS, PLAYER AND FORM CARDS']];
        pk.forEach(([n, c1, c2, pr, bx, l1, l2], i) => { const x = 16 + i * 410;
          add('<div class="pane" style="left:' + x + 'px;top:94px;width:398px;height:300px;--k:' + c1 + '"></div>');
          add('<div style="position:absolute;left:' + (x + 20) + 'px;top:110px;width:180px;height:270px;background:radial-gradient(circle at 50% 60%,' + c1 + '55,transparent 65%)"></div>');
          add('<div class="pack" style="left:' + (x + 44) + 'px;top:142px;background:linear-gradient(160deg,' + c1 + ',' + c2 + ');transform:rotate(-12deg)"><i style="top:0"></i><i style="bottom:0"></i><b>CONDUIT<br>' + n + '</b></div>');
          add('<div class="pack" style="left:' + (x + 74) + 'px;top:130px;background:linear-gradient(160deg,' + c1 + ',' + c2 + ');transform:rotate(4deg)"><i style="top:0"></i><i style="bottom:0"></i><b>CONDUIT<br>' + n + '</b></div>');
          add('<div class="s" style="position:absolute;left:' + (x + 220) + 'px;top:118px;color:' + c1 + '">BOOSTER PACK</div>');
          add('<div class="t" style="position:absolute;left:' + (x + 218) + 'px;top:134px;font-size:30px">' + n + '</div>');
          add('<div class="s" style="position:absolute;left:' + (x + 220) + 'px;top:178px;width:160px;line-height:1.5">' + l1 + '<br><span style="color:#8ea4c8">' + l2 + '</span></div>');
          add('<div class="btn" style="left:' + (x + 214) + 'px;top:262px;width:168px;height:46px;font-size:19px;background:linear-gradient(180deg,#fff7a8,#ffd400);color:#1a1200;text-shadow:none">OPEN ' + pr + '</div>');
          add('<div class="btn well" style="left:' + (x + 214) + 'px;top:318px;width:168px;height:38px;font-size:13px;color:#ffe95c">BOX · 6 FOR 5 · ' + bx + '</div>'); });
        add('<div class="pane" style="left:836px;top:94px;width:328px;height:300px;--k:#7fd8ff"></div>');
        add('<div class="s" style="position:absolute;left:858px;top:112px;color:#7fd8ff">YOUR CARDS</div>');
        [['CARDS IN YOUR DECKS', '25'], ['CARDS TO SPARE', '14'], ['WORTH IF SOLD', '◆ 132'], ['SEEN IN THE SHOP', '210']].forEach(([a, v], i) => { add('<div class="well" style="position:absolute;left:858px;top:' + (140 + i * 58) + 'px;width:284px;height:48px;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)"></div>'); add('<div class="s" style="position:absolute;left:878px;top:' + (157 + i * 58) + 'px">' + a + '</div>'); add('<div class="t" style="position:absolute;left:1030px;top:' + (150 + i * 58) + 'px;width:94px;white-space:nowrap;text-align:right;font-size:20px">' + v + '</div>'); });
        add('<div class="pane" style="left:16px;top:408px;width:828px;height:396px;--k:#ffe95c"></div>');
        add('<div class="t" style="position:absolute;left:38px;top:424px;font-size:18px;color:#ffe95c">TODAY\'S MOVERS</div>');
        add('<div class="s" style="position:absolute;left:230px;top:430px">THE BIGGEST PRICE CHANGES · TAP ONE TO SEE IT BIG</div>');
        add('<div class="chip" style="position:absolute;right:376px;top:420px;font-size:13px">ALL SINGLES ▸</div>');
        const mv = [['▲ ◆112', 'up'], ['▲ ◆96', 'up'], ['▼ ◆70', 'dn'], ['▲ ◆260', 'up'], ['▼ ◆132', 'dn']];
        take(5, i => i % 3 === 0).forEach((c, i) => { const x = 38 + i * 160; mini(c, x, 462, 0.62); add('<div class="tag" style="left:' + (x + 4) + 'px;top:666px">' + mv[i][0].replace(/[▲▼] /, '') + '</div>'); add('<div class="s ' + mv[i][1] + '" style="position:absolute;left:' + (x + 74) + 'px;top:670px;font-size:11px">' + (mv[i][1] === 'up' ? '▲ UP' : '▼ DOWN') + '</div>'); });
        add('<div class="s" style="position:absolute;left:38px;top:720px;width:780px;line-height:1.6;color:#8ea4c8">EVERY CARD IN THE GAME IS ON SALE IN SINGLES · PACKS AND BOXES ARE YOURS FOR GOOD · EVERYTHING IS PAID IN SHARDS</div>');
      } else {
        const sell = view === 'sell';
        add('<div class="pane" style="left:16px;top:92px;width:780px;height:712px;--k:' + (sell ? '#6dffb0' : '#ffe95c') + '"></div>');
        add('<div class="well" style="position:absolute;left:36px;top:110px;width:330px;height:42px;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)"></div>');
        add('<div class="s" style="position:absolute;left:56px;top:125px;color:#7f93b8">⌕ SEARCH A NAME OR A WORD</div>');
        let x = 380; for (const [w, on] of (sell ? [['ALL 14', 1], ['EQUIP 6', 0], ['CARDS 5', 0], ['CHIPS 3', 0]] : [['EQUIP', 1], ['CARDS', 0], ['ENERGY', 0]])) { add('<div class="chip" style="position:absolute;left:' + x + 'px;top:112px;font-size:13px;' + (on ? 'background:linear-gradient(180deg,#fff7a8,#ffd400);color:#1a1200;text-shadow:none' : '') + '">' + w + '</div>'); x += (sell ? 82 : 100); }
        add('<div class="chip" style="position:absolute;left:' + (sell ? 690 : 690) + 'px;top:112px;font-size:13px">FILTER ▾</div>');
        const grid = take(15, i => true); grid.forEach((c, i) => { const col = i % 5, row = Math.floor(i / 5), gx = 36 + col * 150, gy = 168 + row * 212; mini(c, gx, gy, 0.6); add('<div class="tag' + (sell ? ' sell' : '') + '" style="left:' + (gx + 4) + 'px;top:' + (gy + 160) + 'px">' + (sell ? 'SELL ◆9' : '◆' + [90, 90, 150, 250, 90][i % 5]) + '</div>'); if (sell && i % 4 === 1) add('<div class="s" style="position:absolute;left:' + (gx + 8) + 'px;top:' + (gy + 142) + 'px;font-size:10px;color:#ffb347">IN A DECK</div>'); });
        // the card opened: its pane on the right
        add('<div class="pane" style="left:808px;top:92px;width:356px;height:560px;--k:' + (sell ? '#6dffb0' : '#ffe95c') + '"></div>');
        const big = take(1, i => i === (sell ? 2 : 3))[0]; mini(big, 866, 112, 1.07);
        add('<div class="s" style="position:absolute;left:832px;top:460px">' + (sell ? 'YOU HAVE 3 · 1 IN A DECK · 2 TO SELL' : 'YOU HAVE 0 · NOT IN A DECK') + '</div>');
        add('<div class="s" style="position:absolute;left:832px;top:482px;color:#6dffb0">▲ UP ◆12 SINCE YOUR LAST VISIT</div>');
        add('<div class="btn" style="left:830px;top:512px;width:312px;height:54px;font-size:22px;background:linear-gradient(180deg,' + (sell ? '#b6ffdc,#2fd08a' : '#fff7a8,#ffd400') + ');color:#1a1200;text-shadow:none">' + (sell ? 'SELL ONE · ◆9' : 'BUY · ◆250') + '</div>');
        add('<div class="s" style="position:absolute;left:832px;top:580px;width:312px;text-align:center;color:#8ea4c8">TAP AGAIN TO CONFIRM</div>');
      }
    }, { view, stocker });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: OUT + 'shop-glass-draft1-' + view + '.png' });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
