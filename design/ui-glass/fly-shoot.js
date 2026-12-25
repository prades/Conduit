// THE MEMBER CARD ON THE FLY IN GLASS (docs/UI-STYLE.md "The member card on the fly in glass: the interview", the owner, 2026-12-21): a bay of the bottom roster tapped opens the follower's card
// (js/squadfly.js). Drafts of it in the glass look over the live game, in its place at the bottom left: node design/ui-glass/fly-shoot.js [dsf] → design/ui-glass/fly-*.jpg (crop them to the card with ImageMagick: convert fly-B.jpg -crop 1480x720+0+920 +repage -resize 1100x fly-B-crop.jpg).
// A draft only: what it shows (the picture, the words, the stats, the stance, the equip cards, the map utilities) is read from the game's own card; the pane is drawn with the game's glass tokens
// (game.html body:not(.noglass) --gl-*). The owner's answers: bottom left as now; stance, equip cards, MOVE TO and DISMISS kept, the attack choice off; a framed picture; all the stats; the map
// utilities listed, info only; four glass stance buttons; each equip card its picture, name and words; an ✕ in the corner; EVOLVE in capitals, an icon button under the picture.
const { chromium } = require('playwright');
const path = require('path');
const OUT = __dirname, DSF = Number(process.argv[2]) || 2;

const CSS = `
#flyDraft { --c: #bfe6ff; --c2: #5a7cff; position: fixed; left: 14px; bottom: 14px; width: 700px; height: 336px; z-index: 9000; isolation: isolate; font-family: var(--gl-ff); color: #fff; text-shadow: var(--gl-txt); box-sizing: border-box; }
#flyDraft::before { content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(var(--gl-sk)); border-radius: 10px; background: var(--gl-gloss), var(--gl-tint); box-shadow: var(--gl-lip); -webkit-backdrop-filter: blur(7px) saturate(1.8) brightness(0.9); backdrop-filter: blur(7px) saturate(1.8) brightness(0.9); }
#flyDraft::after { content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(var(--gl-sk)); border-radius: 10px; padding: 2px; background: linear-gradient(155deg, #fff 0%, var(--c) 22%, var(--c) 62%, var(--c2) 100%); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
#flyDraft .fd-x { position: absolute; right: -6px; top: -12px; width: 34px; height: 34px; border-radius: 50%; border: 0; display: grid; place-items: center; color: #fff; font: 700 17px/1 var(--gl-ff); text-shadow: var(--gl-txt); background: var(--gl-gloss), var(--gl-tint); box-shadow: var(--gl-lip), 0 0 0 1.5px rgba(255,255,255,0.7); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
#flyDraft .fd-rc { border-radius: 7px; background: var(--gl-rc); box-shadow: var(--gl-rcs); }
#flyDraft .fd-k { font: 700 9.5px/1 var(--gl-ff); letter-spacing: 0.14em; color: rgba(255,255,255,0.78); text-transform: uppercase; }
#flyDraft .fd-pic { position: absolute; left: 26px; top: 18px; width: 150px; height: 216px; overflow: hidden; }
#flyDraft .fd-pic::before { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 55% at 50% 58%, color-mix(in srgb, var(--c) 42%, transparent), transparent 72%); }
#flyDraft .fd-pic img { position: absolute; left: 50%; top: 46%; width: 196px; height: 196px; transform: translate(-50%, -50%); image-rendering: auto; }
#flyDraft .fd-pic .fd-ft { position: absolute; left: 8px; right: 8px; bottom: 7px; display: flex; justify-content: space-between; align-items: flex-end; font: 700 10px/1.15 var(--gl-ff); letter-spacing: 0.08em; }
#flyDraft .fd-pic .fd-ft b { font: italic 800 13px/1 var(--gl-ff); } #flyDraft .fd-pic .fd-ft i { font-style: normal; text-align: right; color: var(--c); }
#flyDraft .fd-evo { position: absolute; left: 22px; top: 244px; width: 156px; height: 40px; border: 0; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 9px; font: italic 800 16px/1 var(--gl-ff); letter-spacing: 0.12em; color: #fff; text-shadow: 0 1px 0 rgba(70,40,0,0.85), 0 0 6px rgba(90,50,0,0.6);
  background: linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.1) 46%, rgba(120,70,0,0.25)), linear-gradient(90deg, #ffcf3a, #ff9d1f); box-shadow: inset 0 1px 0 #fff, 0 0 0 1.5px #ffe7a0, 0 0 16px -2px #ffb21f, 0 5px 12px rgba(4,10,26,0.4); transform: skewX(var(--gl-sk)); }
#flyDraft .fd-evo svg { width: 24px; height: 24px; flex: none; filter: drop-shadow(0 1px 0 rgba(70,40,0,0.8)); }
#flyDraft .fd-evo.done { background: var(--gl-rc); box-shadow: var(--gl-rcs); color: rgba(255,255,255,0.6); font-size: 12px; text-shadow: var(--gl-txt); }
#flyDraft .fd-btn { border: 0; border-radius: 7px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: #fff; font: italic 800 13px/1 var(--gl-ff); letter-spacing: 0.1em; text-shadow: var(--gl-txt); background: var(--gl-chip, rgba(255,255,255,0.12)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 0 0 1.5px var(--bc, rgba(191,230,255,0.85)), 0 3px 8px rgba(4,10,26,0.3); transform: skewX(var(--gl-sk)); }
#flyDraft .fd-btn small { font: 600 8.5px/1 var(--gl-ff); font-style: normal; letter-spacing: 0.08em; opacity: 0.82; }
#flyDraft .fd-btn.red { --bc: #ff5a6a; } #flyDraft .fd-btn.on { background: linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0.08) 50%), color-mix(in srgb, var(--c) 55%, transparent); box-shadow: inset 0 1px 0 #fff, 0 0 0 1.5px var(--c), 0 0 14px -3px var(--c); }
#flyDraft .fd-head { position: absolute; left: 200px; right: 22px; top: 14px; height: 40px; display: flex; align-items: flex-start; gap: 10px; }
#flyDraft .fd-name { font: italic 800 22px/1 var(--gl-ff); letter-spacing: 0.04em; text-transform: uppercase; } #flyDraft .fd-sub { display: block; margin-top: 4px; font: 600 10px/1 var(--gl-ff); letter-spacing: 0.12em; opacity: 0.85; }
#flyDraft .fd-index { margin-left: auto; margin-right: 26px; height: 28px; padding: 0 12px; flex-direction: row; font-size: 12px; }
#flyDraft .fd-tags { display: flex; gap: 5px; margin-bottom: 8px; } #flyDraft .fd-tag { padding: 2px 7px; border-radius: 4px; font: 700 9px/12px var(--gl-ff); letter-spacing: 0.1em; background: var(--gl-rc); box-shadow: var(--gl-rcs); transform: skewX(var(--gl-sk)); } #flyDraft .fd-tag.lit { background: color-mix(in srgb, var(--c) 60%, transparent); box-shadow: inset 0 1px 0 rgba(255,255,255,0.7); }
#flyDraft .fd-bar { display: grid; grid-template-columns: 30px 1fr auto; align-items: center; gap: 8px; margin: 0 0 6px; font: 700 10px/1 var(--gl-ff); letter-spacing: 0.1em; }
#flyDraft .fd-tube { height: 9px; border-radius: 5px; background: var(--gl-rc); box-shadow: var(--gl-rcs); overflow: hidden; transform: skewX(var(--gl-sk)); } #flyDraft .fd-tube u { display: block; height: 100%; border-radius: 5px; background: linear-gradient(180deg, #b8ffcf, #3fe07a 60%, #1fae55); box-shadow: inset 0 1px 0 rgba(255,255,255,0.8); } #flyDraft .fd-tube.xp u { background: linear-gradient(180deg, #e6dcff, #a58bff 60%, #6f52e8); }
#flyDraft .fd-kv { display: flex; gap: 18px; margin: 8px 0 0; font: 700 10px/1 var(--gl-ff); letter-spacing: 0.12em; } #flyDraft .fd-kv b { font: italic 800 15px/1 var(--gl-ff); margin-left: 6px; }
#flyDraft .fd-ut { display: flex; flex-direction: column; gap: 5px; } #flyDraft .fd-u { display: grid; grid-template-columns: auto 1fr; gap: 3px 8px; align-items: center; padding: 5px 8px; }
#flyDraft .fd-u i { grid-row: span 2; width: 24px; height: 24px; border-radius: 6px; display: grid; place-items: center; font-style: normal; font-size: 14px; background: color-mix(in srgb, var(--uc) 45%, transparent); box-shadow: inset 0 1px 0 rgba(255,255,255,0.7), 0 0 0 1.5px var(--uc); }
#flyDraft .fd-u b { font: italic 800 11.5px/1 var(--gl-ff); letter-spacing: 0.06em; color: #fff; } #flyDraft .fd-u span { font: 500 9.5px/1.25 var(--gl-ff); letter-spacing: 0.02em; opacity: 0.9; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
#flyDraft .fd-u.none { grid-template-columns: 1fr; text-align: center; font: 700 9.5px/1 var(--gl-ff); letter-spacing: 0.12em; opacity: 0.7; padding: 9px; }
#flyDraft .fd-st { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } #flyDraft .fd-st .fd-btn { height: 26px; font-size: 12px; }
#flyDraft .fd-eq { position: relative; height: 50px; box-sizing: border-box; display: flex; align-items: center; gap: 9px; padding: 5px 10px 5px 6px; border-radius: 7px; --e: #bfe6ff;
  background: linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0.05) 46%, rgba(10,20,40,0.2)), rgba(8,14,30,0.74); box-shadow: inset 0 1px 0 rgba(255,255,255,0.85), 0 0 0 1.5px var(--e), 0 6px 14px rgba(4,10,26,0.35); }
#flyDraft .fd-eq .fd-ep { flex: none; width: 40px; height: 40px; border-radius: 6px; overflow: hidden; display: grid; place-items: center; background: color-mix(in srgb, var(--e) 30%, rgba(8,14,30,0.9)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.5); color: #fff; font: 700 20px/1 var(--gl-ff); }
#flyDraft .fd-eq .fd-ep svg { width: 30px; height: 30px; } #flyDraft .fd-eq .fd-et { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
#flyDraft .fd-eq .fd-et i { font: 700 8px/1 var(--gl-ff); font-style: normal; letter-spacing: 0.14em; color: var(--e); } #flyDraft .fd-eq .fd-et b { font: italic 800 12.5px/1.05 var(--gl-ff); letter-spacing: 0.04em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#flyDraft .fd-eq .fd-et span { font: 500 9.5px/1.2 var(--gl-ff); opacity: 0.9; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
#flyDraft .fd-eq.empty { --e: rgba(191,230,255,0.8); background: linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 50%, rgba(10,20,40,0.24)), rgba(14,24,48,0.62); box-shadow: inset 0 1px 0 rgba(255,255,255,0.6), 0 6px 14px rgba(4,10,26,0.35); outline: 1.5px dashed rgba(191,230,255,0.75); outline-offset: -1.5px; }
#flyDraft .fd-pic .fd-ft.top { top: 8px; bottom: auto; align-items: flex-start; }
#flyDraft .fd-tube.pw u { background: linear-gradient(180deg, #ffd9c4, #ff7a45 60%, #e0451f); } #flyDraft .fd-tube.spd u { background: linear-gradient(180deg, #d4f6ff, #3fd2ff 60%, #1a9ee0); }
#flyDraft .fd-st2 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; } #flyDraft .fd-st2 .fd-btn { height: 50px; min-width: 0; padding: 0; font-size: 9px; gap: 4px; letter-spacing: 0.06em; } #flyDraft .fd-st2 .fd-btn svg { width: 20px; height: 20px; transform: skewX(calc(var(--gl-sk) * -1)); }
#flyDraft.short { height: 282px; } #flyDraft.short .fd-pic { height: 192px; } #flyDraft.short .fd-evo { top: 222px; height: 38px; }
#flyDraft .fd-dis { margin-left: auto; height: 26px; padding: 0 10px; flex-direction: row; font-size: 10.5px; } #flyDraft .fd-dis + .fd-index { margin-left: 8px; }
#flyDraft .fd-col { position: absolute; display: flex; flex-direction: column; gap: 6px; }
#flyDraft .fd-row { display: flex; gap: 8px; } #flyDraft .fd-row .fd-btn { flex: 1; height: 40px; }
`;

const EVO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4Z" fill="rgba(255,255,255,0.18)"/><path d="M12 16.5V8.2"/><path d="M8.4 11.6 12 8l3.6 3.6"/></svg>';

async function main() {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: DSF });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.text().startsWith('top')) console.log(m.text()); });
  await p.goto('file:///home/user/Conduit/game.html?dev&tutorial=skip&engine=3d&battles=cards&instinct');
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && STARTUP.state === 'done' && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 180000 });
  await p.evaluate(() => {
    gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    for (const el of ['fire', 'ice', 'flux']) unlockedElements.add(el);
    for (const f of followers.filter(f => f && f.isFollower)) followers.splice(followers.indexOf(f), 1);
    [{ element: 'fire', role: 'camper', evolved: true, level: 12 }, { element: 'ice', role: 'brawler', evolved: true, level: 10 }, { element: 'flux', role: 'sniper', evolved: false, level: 9 }]
      .forEach(s => { const f = testChamberMember(s, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; } });
    partySync(false); equipDevSet('all'); partyTick();
    const top = { pw: 1, sp: 1 }, n0 = followers.length;
    for (const e of ELEMENTS) for (const r of TEST_CHAMBER.roles) for (const ev of [false, true]) { const f = testChamberMember({ element: e.id, role: r, evolved: ev, level: LEVEL_CAP }, [2, 2]); if (!f) continue;
      top.pw = Math.max(top.pw, Math.round(f.power || 0)); top.sp = Math.max(top.sp, Math.round((f.moveSpeed || 0) * 1000)); }
    followers.splice(n0); partySync(false); window.__top = top; console.log('top', JSON.stringify(top));
    const m = followers.filter(f => f.isFollower), hand = equipUsableCards().filter(c => !c.attack);
    const put = (f, slot) => { const c = hand.find(c => !equipWhyNot(f, c.id, slot) && !(equipSlots(f) || []).includes(c.id)); if (c) equipPut(f, slot, c.id); };
    put(m[0], 0); put(m[0], 1); put(m[1], 0);   // (the burrower two cards, the maw one and an empty slot, the mage none)
  });
  for (let i = 0; i < 30; i++) await p.evaluate(() => { const V = VIEW3D.view; if (V && V.dry) V.dry(false); render(); });
  await p.waitForTimeout(1500);
  const shots = (process.argv[3] === 'v1' ? [['A', 0], ['B', 0], ['A-evolve', 2], ['B-maw', 1]] : (process.argv[3] === 'v2' ? [['A2', 0], ['A2-evolve', 2], ['A2-maw', 1]] : [['A3', 0], ['A3-evolve', 2], ['A3-maw', 1]]));
  for (const [name, k] of shots) {
    await p.evaluate(({ k, layout, CSS, EVO_ICON }) => {
      const m = followers.filter(f => f.isFollower)[k]; selectedUnits.clear(); selectedUnits.add(m); _sfLast = m; _sfAway = false; partyTick(); partyFlyRender(true);
      const F = document.getElementById('squadFly'), q = s => F.querySelector(s), txt = s => (q(s) || {}).textContent || '';
      const col = (ELEMENTS.find(e => e.id === m.element) || {}).color || '#bfe6ff';
      const D = {
        name: txt('.sf-name'), sub: txt('.sf-sub'), tags: [...F.querySelectorAll('.sf-tags > *')].map(t => t.textContent).filter(Boolean),
        hp: txt('.sf-hpn'), xp: txt('.sf-xpn'), hpw: (q('.sf-hp .sb-hp u') || { style: {} }).style.width || '100%', xpw: (q('.sf-xp .sb-xp u') || { style: {} }).style.width || '0%',
        kv: ['POWER', txt('.sf-pw'), 'SPEED', txt('.sf-sp')], stance: [...F.querySelectorAll('.sf-st')].map(b => [b.textContent, b.classList.contains('on')]),
        pic: (() => { try { return _cfThumb(m, false, col, 0).toDataURL(); } catch (e) { try { return q('.sf-thumb').toDataURL(); } catch (e2) { return ''; } } })(),
        evolved: !!m.evolved, lv: m.level, el: (ELEMENTS.find(e => e.id === m.element) || {}).name || m.element, sp: typeof equipSubclassOf === 'function' && equipSubclassOf(m) ? (EQUIP_SUBCLASSES || []).map(s => s).find(s => s.id === equipSubclassOf(m)) : null,
      };
      const eqHTML = [0, 1].map(slot => { const c = equipCard((equipSlots(m) || [])[slot]); if (!c) return '<div class="fd-eq empty"><span class="fd-ep">+</span><span class="fd-et"><i>CARD ' + (slot + 1) + '</i><b>EMPTY</b><span>TAP TO PUT A CARD ON</span></span></div>';
        const e = typeof _cdKindCol === 'function' ? _cdKindCol(c) : '#8fe3ff', ic = typeof cardIconHas === 'function' && cardIconHas(c.id) ? cardIconSvg(c.id) : '◆';
        return '<div class="fd-eq" style="--e:' + e + '"><span class="fd-ep">' + ic + '</span><span class="fd-et"><i>CARD ' + (slot + 1) + (typeof equipKindLabel === 'function' ? ' · ' + equipKindLabel(c) : '') + '</i><b>' + c.name + '</b><span>' + (typeof equipShortText === 'function' ? equipShortText(c) : c.text || '') + '</span></span></div>'; }).join('');
      const uts = []; const a1 = techAbilityOf(m), a2 = techAbility2Of(m);
      const first = s => String(s || '').split(/(?<=\.)\s/)[0];
      if (a1) { const I = techAbilityInfo(m); uts.push([a1, first(I && I.note)]); } if (a2 && layout[0] !== 'A' || a2 && layout === 'A') { const I = typeof techAbility2Info === 'function' ? techAbility2Info(m) : null; uts.push([a2, first(I && I.note)]); }
      const utHTML = '<div class="fd-k">MAP UTILITIES</div>' + (uts.length ? uts.map(([a, line]) => '<div class="fd-u fd-rc" style="--uc:' + a.col + '"><i>' + a.icon + '</i><b>' + a.name + '</b><span>' + line + '</span></div>').join('') : '<div class="fd-u fd-rc none">NO MAP UTILITY YET</div>');
      const stHTML = '<div class="fd-k">STANCE</div><div class="fd-st">' + D.stance.map(([t, on]) => '<button class="fd-btn' + (on ? ' on' : '') + '">' + t + '</button>').join('') + '</div>';
      const kv = []; for (let i = 0; i + 1 < D.kv.length; i += 2) kv.push('<span>' + D.kv[i] + '<b>' + D.kv[i + 1] + '</b></span>');
      const statsHTML = '<div class="fd-tags">' + D.tags.map((t, i) => '<span class="fd-tag' + (i === 0 ? ' lit' : '') + '">' + t + '</span>').join('') + '</div>'
        + '<div class="fd-bar"><span>HP</span><span class="fd-tube"><u style="width:' + D.hpw + '"></u></span><span>' + D.hp + '</span></div>'
        + '<div class="fd-bar"><span>XP</span><span class="fd-tube xp"><u style="width:' + D.xpw + '"></u></span><span>' + D.xp + '</span></div>'
        + '<div class="fd-kv">' + kv.join('') + '</div>';
      const btnHTML = '<div class="fd-row"><button class="fd-btn">MOVE TO ▸<small>TAP A SPOT: IT HOLDS THERE</small></button><button class="fd-btn red">DISMISS<small>HOLDS THE ROOM IT IS IN</small></button></div>';
      const sp = D.sp ? D.sp.label : '';
      let html = '<button class="fd-x">✕</button><div class="fd-pic fd-rc">' + (D.pic ? '<img src="' + D.pic + '">' : '') + '<div class="fd-ft"><b>LV ' + D.lv + '</b><i>' + (sp ? sp + '<br>' : '') + String(D.el).toUpperCase() + '</i></div></div>'
        + (D.evolved ? '<div class="fd-evo done">EVOLVED</div>' : '<button class="fd-evo">' + EVO_ICON + 'EVOLVE</button>')
        + '<div class="fd-head"><span><b class="fd-name">' + D.name + '</b><i class="fd-sub">' + D.sub + '</i></span><button class="fd-btn fd-index">INDEX ▸</button></div>';
      if (layout === 'A') html += '<div class="fd-col" style="left:200px;top:62px;width:226px">' + statsHTML + '<div style="height:4px"></div>' + utHTML + '</div>'
        + '<div class="fd-col" style="left:442px;top:62px;width:234px">' + stHTML + '<div style="height:2px"></div><div class="fd-k">EQUIP CARDS</div>' + eqHTML + '</div>'
        + '<div class="fd-col" style="left:436px;top:282px;width:240px">' + btnHTML + '</div>';
      else html += '<div class="fd-col" style="left:200px;top:62px;width:236px"><div class="fd-k">EQUIP CARDS</div>' + eqHTML + '<div style="height:2px"></div>' + utHTML + '</div>'
        + '<div class="fd-col" style="left:452px;top:62px;width:222px">' + statsHTML + '<div style="height:2px"></div>' + stHTML + '</div>'
        + '<div class="fd-col" style="left:446px;top:282px;width:226px">' + btnHTML + '</div>';
      if (layout === 'A2' || layout === 'A3') {   // the owner's markup, 2026-12-21: the tags off; LV and its kind and element at the top of the picture; POWER and SPEED as bars (full: the best in the game at the level cap);
        // the stance four icon buttons with a word; FAULTLINE not a map utility; nothing under the picture once it has evolved
        const T = window.__top || { pw: 1, sp: 1 }, pwv = +D.kv[1] || 0, spv = +D.kv[3] || 0, pc = v => Math.max(4, Math.min(100, v * 100)) + '%';
        const bar = (k, cls, w, n) => '<div class="fd-bar"><span>' + k + '</span><span class="fd-tube ' + cls + '"><u style="width:' + w + '"></u></span><span>' + n + '</span></div>';
        const bars = bar('HP', '', D.hpw, D.hp) + bar('XP', 'xp', D.xpw, D.xp) + bar('PWR', 'pw', pc(pwv / T.pw), pwv) + bar('SPD', 'spd', pc(spv / T.sp), spv);
        const ICON = { CAUTIOUS: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', BALANCED: '<path d="M12 3v18M7 21h10M4 7h16"/><path d="M4 7l-3 6h6ZM20 7l-3 6h6Z"/>',
          RECKLESS: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>', TANK: '<path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5Z"/>' };
        const st2 = '<div class="fd-k">STANCE</div><div class="fd-st2">' + D.stance.map(([t, on]) => '<button class="fd-btn' + (on ? ' on' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (ICON[t.trim()] || '') + '</svg>' + t + '</button>').join('') + '</div>';
        html = '<button class="fd-x">✕</button><div class="fd-pic fd-rc">' + (D.pic ? '<img src="' + D.pic + '">' : '') + '<div class="fd-ft top"><b>LV ' + D.lv + '</b><i>' + (sp ? sp + '<br>' : '') + String(D.el).toUpperCase() + '</i></div></div>'
          + (D.evolved ? '' : '<button class="fd-evo">' + EVO_ICON + 'EVOLVE</button>')
          + '<div class="fd-head"><span><b class="fd-name">' + D.name + '</b><i class="fd-sub">' + D.sub + '</i></span><button class="fd-btn fd-index">INDEX ▸</button></div>'
          + '<div class="fd-col" style="left:200px;top:64px;width:226px">' + bars + '<div style="height:6px"></div>' + utHTML + '</div>'
          + '<div class="fd-col" style="left:442px;top:62px;width:234px">' + st2 + '<div style="height:2px"></div><div class="fd-k">EQUIP CARDS</div>' + eqHTML + '</div>'
          + (layout === 'A2' ? '<div class="fd-col" style="left:436px;top:282px;width:240px">' + btnHTML + '</div>' : '');
        if (layout === 'A3') html = html.replace('<button class="fd-btn fd-index">', '<button class="fd-btn fd-dis red">DISMISS</button><button class="fd-btn fd-index">');   // (the owner's second markup, 2026-12-21: MOVE TO off, DISMISS one small button; the card shorter)
      }
      let st = document.getElementById('flyDraftCss'); if (!st) { st = document.createElement('style'); st.id = 'flyDraftCss'; st.textContent = CSS; document.head.appendChild(st); }
      let d = document.getElementById('flyDraft'); if (!d) { d = document.createElement('div'); d.id = 'flyDraft'; document.body.appendChild(d); }
      d.style.setProperty('--c', col); d.classList.toggle('short', layout === 'A3'); d.innerHTML = html; F.style.visibility = 'hidden';
    }, { k, layout: /^A[23]/.test(name) ? name.slice(0, 2) : name[0], CSS, EVO_ICON });
    for (let i = 0; i < 4; i++) await p.evaluate(() => { const V = VIEW3D.view; if (V && V.dry) V.dry(false); render(); });
    await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(OUT, 'fly-' + name + (name === 'A' ? '-full' : '') + '.jpg'), type: 'jpeg', quality: 88 });
  }
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 3).join(' | ') : 'ok');
  await b.close();
}
main();
