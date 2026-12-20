// The glass look off a battle (docs/UI-STYLE.md "The glass look: the interview"): the top strip, the squad's bays with ROSTER, PACK and CARDS, laid over the live game with its own hidden.
// node design/ui-glass/hud-shoot.js [dsf] [looks] → design/ui-glass/hud-*.jpg (looks for the bottom left: A the battle's shelf standing in the corner, B the bays in a row along the bottom, U (the default) B with
// each follower's map utilities where its cubbies were, hud-B-utility.jpg). A draft only.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const OUT = __dirname, CSS = fs.readFileSync(path.join(OUT, 'glass.css'), 'utf8'), FONTS = fs.readFileSync(path.join(OUT, 'fonts.css'), 'utf8').replace(/url\('fonts\//g, "url('file://" + OUT + "/fonts/");

const SQUAD_PLAIN = [{ element: 'fire', role: 'sniper', evolved: true, level: 12 }, { element: 'flux', role: 'brawler', evolved: true, level: 12 }, { element: 'electric', role: 'camper', evolved: true, level: 12 }];
// THE UTILITY LOOK's squad: two Technicians with map abilities built (GOO PROXY's FLUX MOVE; THERMITE BURROWER's THERMITE DRILL and FAULTLINE, its drill waiting) and the Rift Mimic, whose GELATINOUS SLIP is not built
const SQUAD_UTIL = [{ element: 'flux', role: 'camper', evolved: true, level: 12 }, { element: 'fire', role: 'camper', evolved: true, level: 12, wait: 42 }, { element: 'flux', role: 'brawler', evolved: true, level: 12 }];
async function start(DSF, squad) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1366, height: 886 }, deviceScaleFactor: DSF });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///home/user/Conduit/game.html?dev&tutorial=skip&engine=3d&battles=cards&instinct');
  await p.waitForFunction(() => gameState.running && typeof VIEW3D !== 'undefined' && VIEW3D.showing && typeof circuitRobots === 'function' && circuitRobots().length, null, { timeout: 120000 });
  await p.evaluate((squad) => { facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    for (const f of followers.filter(f => f && f.isFollower)) followers.splice(followers.indexOf(f), 1);   // (the save's own followers out, the draft's three in)
    const r = typeof circuitRobots === 'function' ? circuitRobots().find(q => q.id === 'carrier_ice') : null; if (r) { player.x = player.targetX = player.visualX = r.x - 3; player.y = player.targetY = player.visualY = r.y + 1; }   // (away from where the save's three stood)
    for (const s of squad) { const f = testChamberMember(s, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; if (s.wait) f._abReadyAt = frame + s.wait * 60; } }
    if (typeof partySync === 'function') partySync(false); }, squad || SQUAD_PLAIN);
  await p.waitForTimeout(5000);
  console.log('followers', await p.evaluate(() => followers.filter(f => f && f.isFollower).map(f => [f.role, f.level, f.evolved || '-', partyMembers().indexOf(f) >= 0].join(':')).join(' | ')));
  await p.evaluate(() => { const P = partyMembers(); for (const f of followers.filter(f => f && f.isFollower && P.indexOf(f) < 0)) followers.splice(followers.indexOf(f), 1);   // (any not in the squad: out of the picture)
    if (typeof dialogueClear === 'function') dialogueClear(); });
  await p.waitForTimeout(1500);
  return { b, p, errs };
}

// what the HUD shows, read from the game
function read(p) {
  return p.evaluate(() => {
    const col = id => { const e = ELEMENTS.find(x => x.id === id); return e ? e.color : '#9fb4d8'; };
    const S = partyMembers().filter(f => f && f !== player).slice(0, 3).map(f => { const k = ENERGY_COSTS[f.evolved] || [1, 6], c = col(f.element); let pic = ''; try { pic = _cfThumb(f, false, c, 0).toDataURL(); } catch (e) { /* no picture */ }
      const ut = []; for (const [A, w] of [[techAbilityOf(f), techReadyIn(f)], [techAbility2Of(f), techReady2In(f)]]) if (A) ut.push({ name: A.name, short: A.short, icon: A.icon, col: A.col, wait: Math.ceil(w / 60) });
      return { name: _cbLogName(f), lv: f.level, hp: Math.ceil(f.health), mhp: f.maxHealth, col: c, on: [], sec: k[0], ult: k[1], pic, ut }; });
    const G = deckGaugeState(), gem = document.querySelector('#coreHud .core-gem svg'), sv = s => { const e = document.querySelector(s); return e ? e.outerHTML : ''; };
    return { S, room: String((document.querySelector('#zoneInfo') || {}).textContent || '').toUpperCase(), shards: (document.querySelector('#coreHud .core-count b') || {}).textContent || '0',
      gauge: { name: G.name, count: G.count, energy: G.energy, tactic: G.tactic, win: G.win, els: G.els.map(e => ({ n: e.n, nm: e.el === ENERGY_NONE ? 'NEUTRAL' : String(e.el).toUpperCase(), c: e.el === ENERGY_NONE ? '#cfd8e3' : energyColor(e.el) })) },
      icons: { gem: gem ? gem.outerHTML : '', pack: sv('#btnPack svg'), cards: sv('#kitCards svg'), quests: sv('#btnQuests > svg'), cog: sv('#btnSettings > svg'), map: sv('#zoneMap .zm-svg') }, party: partyMembers().filter(f => f !== player).length };
  });
}

// the overlay; `look` 'A' (the shelf standing in the corner) or 'B' (the bays in a row)
function overlay(D, look) {
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pane = (cls, st, body, e, e2) => `<div class="g ${cls}" style="${st};--e:${e || '#7fe8ff'};--e2:${e2 || '#2a6cff'};--gw:${(e || '#7fe8ff') + '73'}"><i class="gl"></i><i class="ge"></i><i class="gs"></i><div class="bd">${body}</div></div>`;
  const W = innerWidth, H = innerHeight, ic = s => s.replace(/ class="[^"]*"/, '').replace(/<svg /, '<svg fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ');
  const bay = (f, x, y, w) => { const cw = 15, gap = 3.2; let cubs = '';
    if (look === 'U') {   // OFF A BATTLE, ITS MAP UTILITIES in the cubbies' place: a glass chip each (lit when ready; waiting, filling with its seconds); none built, an empty recess
      if (!f.ut.length) cubs = `<i class="rc" style="left:74px;top:44px;width:${w - 88}px;height:24px;border-radius:5px;opacity:.8"></i><i class="t sm" style="position:absolute;left:86px;top:50px;font-size:9.5px;opacity:.75">NO MAP UTILITY YET</i>`;
      else { const cwU = (w - 88 - (f.ut.length - 1) * 8) / f.ut.length; f.ut.forEach((u, i) => { const ux = 74 + i * (cwU + 8), ready = !(u.wait > 0);
        cubs += `<i class="chip" style="left:${ux}px;top:43px;width:${cwU}px;height:26px;--c:${u.col};justify-content:flex-start;padding-left:9px;gap:6px;${ready ? `filter:drop-shadow(0 0 6px ${u.col}88)` : ''}">` +
          (ready ? '' : `<i style="position:absolute;left:0;top:0;bottom:0;width:${Math.round(100 * (1 - u.wait / 60))}%;transform:skewX(var(--sk));border-radius:6px 0 0 6px;background:linear-gradient(180deg, ${u.col}55, ${u.col}22)"></i>`) +
          `<b class="t" style="font-size:14px;color:${ready ? u.col : '#cfd8e3'}">${u.icon}</b><b class="t hd" style="font-size:12px;${ready ? '' : 'opacity:.75'}">${h(f.ut.length > 1 ? u.short : u.name)}</b>` + (ready ? '' : `<i class="t sm" style="position:absolute;right:9px;top:6px;font-size:10px;letter-spacing:.04em">${u.wait}s</i>`) + `</i>`; }); }
      return `<div class="bay" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:74px;--e:${f.col};--gw:${f.col}66">
      <i class="rc" style="left:0;top:0;width:${w}px;height:72px"></i><i class="pic" style="left:9px;top:8px;width:54px;height:56px">${f.pic ? `<img src="${f.pic}">` : ''}</i>
      <b class="t hd" style="position:absolute;left:74px;top:5px;font-size:${f.name.length > 13 ? 12.5 : 15}px;line-height:18px">${h(f.name)}</b><i class="lv t" style="right:12px;top:7px"><span>LV ${f.lv}</span></i>
      <i class="tube" style="left:76px;top:28px;width:${w - 140}px"><b style="width:${100 * f.hp / f.mhp}%"></b></i><i class="sm t" style="position:absolute;right:12px;top:23px;font-size:11px;letter-spacing:.04em">${f.hp}/${f.mhp}</i>${cubs}</div>`; }
    for (let i = 0; i < f.ult; i++) { const cx = 74 + i * (cw + gap); cubs += `<i class="rc" style="left:${cx}px;top:50px;width:${cw}px;height:18px;border-radius:4px"></i>`;
      if (i + 1 === f.sec) cubs += `<i class="mark t" style="left:${cx - 1}px;top:38px">2ND</i>`; if (i + 1 === f.ult) cubs += `<i class="mark t" style="left:${cx - 2}px;top:38px;color:${f.col}">ULT</i>`; }
    return `<div class="bay" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:74px;--e:${f.col};--gw:${f.col}66">
      <i class="rc" style="left:0;top:0;width:${w}px;height:72px"></i><i class="pic" style="left:9px;top:8px;width:54px;height:56px">${f.pic ? `<img src="${f.pic}">` : ''}</i>
      <b class="t hd" style="position:absolute;left:74px;top:5px;font-size:15px;line-height:18px">${h(f.name)}</b><i class="lv t" style="right:12px;top:7px"><span>LV ${f.lv}</span></i>
      <i class="tube" style="left:76px;top:29px;width:${w - 140}px"><b style="width:${100 * f.hp / f.mhp}%"></b></i><i class="sm t" style="position:absolute;right:12px;top:24px;font-size:11px;letter-spacing:.04em">${f.hp}/${f.mhp}</i>${cubs}</div>`; };
  const roster = (x, y, w, hh) => `<i class="chip" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;--c:#c9a8ff">${ic(`<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>`)}<b class="t hd" style="font-size:16px">ROSTER</b></i>`;

  // THE TOP STRIP: QUESTS and the map at the left, the room's name in the middle, the cog, then the deck's dial hanging below at the right end
  const G = D.gauge, R1 = 34, R2 = 24, TAU = Math.PI * 2; let ring = '', a = -Math.PI / 2;
  const arc = (r, a0, a1, c, wd) => { if (a1 - a0 >= TAU - 1e-3) return `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="${wd}"/>`; const p = t => [50 + r * Math.cos(t), 50 + r * Math.sin(t)], [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path d="M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}" fill="none" stroke="${c}" stroke-width="${wd}"/>`; };
  ring += `<circle cx="50" cy="50" r="${R1}" fill="none" stroke="rgba(4,10,24,.55)" stroke-width="8"/><circle cx="50" cy="50" r="${R2}" fill="none" stroke="rgba(4,10,24,.55)" stroke-width="5"/>`;
  if (G.energy) for (const e of G.els) { const sw = TAU * e.n / G.energy, gp = G.els.length > 1 ? 0.05 : 0; ring += arc(R1, a + gp / 2, a + sw - gp / 2, e.c, 8); a += sw; }
  if (G.count) { const ef = G.energy / G.count, t0 = -Math.PI / 2; if (ef > 0) ring += arc(R2, t0, t0 + ef * TAU, '#5fe0c8', 5); if (ef < 1) ring += arc(R2, t0 + ef * TAU, t0 + TAU, '#ffd34d', 5); }
  const DX = W - 12 - 104, DY = 2, dial = `<div class="lens" style="left:${DX}px;top:${DY}px;width:104px;height:104px;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 0 0 2px #5fe0c8,0 0 14px rgba(95,224,200,.35),0 8px 22px rgba(4,10,26,.32)">
      <svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 3px rgba(4,9,22,.5))">${ring}</svg>
      <b class="t hd" style="position:absolute;left:0;right:0;top:33px;text-align:center;font-size:24px;line-height:26px;font-style:normal">${G.count}</b><i class="t sm" style="position:absolute;left:0;right:0;top:58px;text-align:center;font-size:8.5px">CARDS</i></div>
    <div style="position:absolute;left:${DX - 20}px;top:${DY + 110}px;width:144px;text-align:center">${G.els.map(e => `<b class="t" style="font-size:10px;font-weight:700;letter-spacing:.08em;color:${e.c};margin:0 4px">${e.nm} ${e.n}</b>`).join('')}</div>`;
  const win = G.win === null ? 'WIN CHANCE —' : 'WIN CHANCE ' + Math.round(G.win * 100) + '%', winC = G.win === null ? '#c0c8d8' : G.win >= 0.5 ? '#9dffb6' : '#ff9a4a';
  const strip = pane('', `left:12px;top:10px;width:${W - 24 - 92}px;height:46px`,
      `<i class="chip" style="left:12px;top:7px;width:116px;height:32px;--c:#ffd84a">${ic(D.icons.quests)}<b class="t hd" style="font-size:14px">QUESTS</b></i><i class="badge" style="left:118px;top:1px">!</i>
       <i class="chip" style="left:138px;top:7px;width:92px;height:32px;--c:#ffe733">${ic(D.icons.map)}<b class="t hd" style="font-size:14px">MAP</b></i>
       <i style="position:absolute;left:${(W - 116) / 2 - 150}px;top:9px;width:300px;text-align:center"><i style="display:inline-block;width:4px;height:20px;margin-right:10px;vertical-align:-3px;transform:skewX(var(--sk));background:#19e6c1;box-shadow:0 0 8px #19e6c1"></i><b class="t hd" style="font-size:19px">${h(D.room)}</b></i>
       <i class="chip" style="right:330px;top:7px;width:40px;height:32px;--c:#bfe6ff">${ic(D.icons.cog)}</i>
       <i style="position:absolute;right:30px;top:5px;width:320px;text-align:right;white-space:nowrap"><b class="t hd" style="display:block;font-size:14px;line-height:17px">${h(G.name)}</b><i class="t sm" style="display:block;font-size:10px;letter-spacing:.08em"><span style="color:#7ff0dc">${G.energy} ENERGY</span> · <span style="color:#ffd34d">${G.tactic} TACTIC</span> · <span style="color:${winC}">${win}</span></i></i>`, '#bfe6ff', '#5a7cff') + dial;

  // THE CORE, bottom right: the shards (the shop), PACK and CARDS as glass icon buttons
  const core = pane('', `right:12px;bottom:12px;width:330px;height:78px`,
      `<i style="position:absolute;left:18px;top:13px;width:46px;height:50px">${D.icons.gem.replace('<svg ', '<svg style="width:100%;height:100%" ')}</i><b class="t hd" style="position:absolute;left:68px;top:14px;font-size:32px;line-height:38px;font-style:normal">${h(D.shards)}</b><i class="t sm" style="position:absolute;left:70px;top:50px;font-size:9.5px;opacity:.8">SHARDS</i>
       <i class="chip tall" style="right:104px;top:9px;width:78px;height:60px;--c:#5fe0c8">${ic(D.icons.pack)}<b class="t hd" style="font-size:12px">PACK</b></i>
       <i class="chip tall" style="right:16px;top:9px;width:78px;height:60px;--c:#ffd84a">${ic(D.icons.cards)}<b class="t hd" style="font-size:12px">CARDS</b></i>`, '#ffd84a', '#ff9a1a');

  // THE SQUAD'S BAYS AND ROSTER
  let squad;
  if (look === 'A') { const w = 288, hh = 50 + D.S.length * 78 + 8; squad = pane('', `left:12px;top:${H - 12 - hh}px;width:${w}px;height:${hh}px`, roster(14, 9, 150, 34) + `<i class="t sm" style="position:absolute;right:18px;top:19px;font-size:10px;opacity:.85">SQUAD ${D.S.length}/3</i>` + D.S.map((f, i) => bay(f, 12, 50 + i * 78, w - 26)).join(''), '#bfe6ff', '#5a7cff'); }
  else { const bw = look === 'U' ? 276 : 262, w = 26 + 112 + D.S.length * (bw + 8); squad = pane('', `left:12px;top:${H - 12 - 98}px;width:${w}px;height:98px`, `<i class="chip tall" style="left:14px;top:12px;width:104px;height:74px;--c:#c9a8ff">${ic(`<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>`)}<b class="t hd" style="font-size:14px">ROSTER</b><i class="t sm" style="font-size:9px">SQUAD ${D.S.length}/3</i></i>` + D.S.map((f, i) => bay(f, 128 + i * (bw + 8), 12, bw)).join(''), '#bfe6ff', '#5a7cff'); }

  const root = document.createElement('div'); root.id = 'gl'; root.innerHTML = strip + core + squad;
  if (!document.getElementById('glst')) { const st = document.createElement('style'); st.id = 'glst'; st.textContent = window.__glCSS; document.head.appendChild(st); }
  document.getElementById('gl') && document.getElementById('gl').remove(); document.body.appendChild(root);
}

(async () => {
  const DSF = +(process.argv[2] || 2), LOOKS = (process.argv[3] || 'U').split(',');   // (A and B, the first two looks, 2026-12-20; U, B with the map utilities, the owner's pick of B and "those spots would be perfect for a utility options")
  const { b, p, errs } = await start(DSF, LOOKS.indexOf('U') >= 0 ? SQUAD_UTIL : SQUAD_PLAIN);
  const D = await read(p);
  console.log(JSON.stringify({ S: D.S.map(f => [f.name, f.lv, f.ult, !!f.pic, f.ut]), room: D.room }));
  await p.addStyleTag({ content: FONTS + `\n#zoneLine, #topToggles, #mixTool, #squadBar, #coreHud .core-slab { visibility: hidden !important; }` });
  await p.evaluate((css) => { window.__glCSS = css; _fnDeckDial = function () {}; }, CSS);
  await p.evaluate(() => document.fonts.ready);
  for (const look of LOOKS) {
    await p.evaluate(`(${overlay.toString()})(${JSON.stringify(D)}, ${JSON.stringify(look)})`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
    const png = path.join(OUT, look === 'U' ? 'hud-B-utility.png' : `hud-${look}.png`); await p.screenshot({ path: png }); execSync(`convert "${png}" -quality 88 "${png.replace(/png$/, 'jpg')}" && rm "${png}"`);
  }
  console.log('errs', errs.slice(0, 4)); await b.close();
})();
