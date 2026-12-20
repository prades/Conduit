// The glass look's roster, round 2 (the owner, 2026-12-20, over roster-drag.jpg: "This column needs better alignment also let's have the equip cards as full tab/cards above the follower picture, the user can see a preview picture
// and text description for each card attached and a blank full sized tab for the blank spot/s"). node design/ui-glass/roster-cards-shoot.js [dsf] → design/ui-glass/roster-cards-{A,B}.jpg: A the cards over the picture, B beside it. A draft only.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const OUT = __dirname, CSS = fs.readFileSync(path.join(OUT, 'glass.css'), 'utf8'), FONTS = fs.readFileSync(path.join(OUT, 'fonts.css'), 'utf8').replace(/url\('fonts\//g, "url('file://" + OUT + "/fonts/");
const SQUAD = [['fire', 'sniper'], ['flux', 'brawler'], ['electric', 'camper'], ['ice', 'brawler'], ['toxic', 'sniper'], ['water', 'camper'], ['fire', 'brawler']];   // (the first three the squad; as the probe of today's roster had them)

async function start(DSF) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1366, height: 886 }, deviceScaleFactor: DSF });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///home/user/Conduit/game.html?dev&tutorial=skip&engine=3d&battles=cards&instinct');
  await p.waitForFunction(() => gameState.running && typeof VIEW3D !== 'undefined' && VIEW3D.showing && typeof circuitRobots === 'function' && circuitRobots().length, null, { timeout: 120000 });
  await p.evaluate((SQ) => { facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    for (const f of followers.filter(f => f && f.isFollower)) followers.splice(followers.indexOf(f), 1);
    const r = circuitRobots().find(q => q.id === 'carrier_ice'); if (r) { player.x = player.targetX = player.visualX = r.x - 3; player.y = player.targetY = player.visualY = r.y + 1; }
    SQ.forEach(([el, role], i) => { const f = testChamberMember({ element: el, role, evolved: true, level: [10, 10, 10, 9, 11, 8, 12][i] }, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = el; } });
    if (typeof partySync === 'function') partySync(false); }, SQUAD);
  await p.waitForTimeout(5000);
  await p.evaluate(() => { if (typeof dialogueClear === 'function') dialogueClear(); ccOpen(); });
  await p.waitForTimeout(2500);
  return { b, p, errs };
}

// what the roster shows, read from today's window: the strip's cards, the focus card's picture and rows, the side panel's settings
function read(p) {
  return p.evaluate(() => {
    const col = id => { const e = ELEMENTS.find(x => x.id === id); return e ? e.color : '#9fb4d8'; };
    const P = partyMembers().filter(f => f && f !== player), all = followers.filter(f => f && f.isFollower);
    const U = all.map(f => { let pic = ''; try { pic = _cfThumb(f, false, col(f.element), 0).toDataURL(); } catch (e) { /* none */ }
      return { name: _cbLogName(f), el: String(f.element).toUpperCase(), col: col(f.element), lv: f.level, hp: Math.ceil(f.health), mhp: f.maxHealth, slot: P.indexOf(f) + 1, pic, role: typeof roleLabel === 'function' ? roleLabel(f.role) : f.role }; });
    U.forEach(u => { const c = [...document.querySelectorAll('#ccGrid .cc-card')].find(c => c.innerText.split('\n')[0].trim() === u.name); u.state = c ? (c.innerText.split('\n')[1] || '').trim() : ''; });
    const F = document.querySelector('#ccFocus'), leaf = [...F.querySelectorAll('*')].filter(e => !e.children.length && e.textContent.trim()), rows = [];
    leaf.forEach((e, i) => { if (e.className === 'cf-k' && leaf[i + 1] && !leaf[i + 1].className) rows.push([e.textContent.trim(), leaf[i + 1].textContent.trim()]); });
    const fills = [...F.querySelectorAll('[style*="width"]')].map(e => parseFloat(e.style.width)).filter(Number.isFinite);
    const cv = F.querySelector('canvas.cf-cv'); let big = ''; try { big = cv ? cv.toDataURL() : ''; } catch (e) { /* none */ }
    const side = [], sk = [...document.querySelectorAll('#ccBody .cc-dd-k')]; for (const k of sk) { const v = k.parentElement.querySelector('.cc-dd-v'); if (!/^CARD \d/.test(k.textContent.trim())) side.push([k.textContent.trim(), v ? v.textContent.trim() : '']); }
    const t = s => { const e = F.querySelector(s); return e ? e.textContent.trim() : ''; };
    const you = (() => { try { return _cfThumb(player, true, '#ffd84a', 0).toDataURL(); } catch (e) { return ''; } })();
    let card = ''; try { const c = equipCard('ward_fire'), el = _cdCard(c); card = el.querySelector('.fc-card').outerHTML; } catch (e) { card = ''; }
    return { card, U, focus: { name: t('.cf-name'), lv: t('.cf-lv'), el: t('.cf-el'), sc: t('.cf-sc'), state: t('.cf-state'), rows, fills, big, energy: t('.cc-en-n') }, side, note: (document.querySelector('#ccBody .cc-note') || {}).textContent || '',
      summary: (document.querySelector('#ccSummary') || {}).textContent || '', shards: String(typeof shardCount !== 'undefined' ? shardCount : 0), gem: (document.querySelector('#coreHud .core-gem svg') || {}).outerHTML || '', you, recruit: (typeof recruitPrice === 'function' ? recruitPrice() : 200) };
  });
}

// the overlay; `mode` 'plan' (as it stands), 'drag' (FROST MAW carried up to slot 3), 'tap' (slot 3 tapped: pick a follower for it)
function overlay(D, mode) {
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pane = (cls, st, body, e, e2) => `<div class="g ${cls}" style="${st};--e:${e || '#7fe8ff'};--e2:${e2 || '#2a6cff'};--gw:${(e || '#7fe8ff') + '73'}"><i class="gl"></i><i class="ge"></i><i class="gs"></i><div class="bd">${body}</div></div>`;
  const W = innerWidth, sq = D.U.filter(u => u.slot).sort((a, b) => a.slot - b.slot), out = D.U.filter(u => !u.slot), maw = out[0], f0 = D.focus;
  const pic = (u, x, y, w, hh, extra) => `<i class="pic" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;--e:${u.col};--gw:${u.col}66;${extra || ''}">${u.pic ? `<img src="${u.pic}">` : ''}</i>`;
  const tube = (x, y, w, f, c) => `<i class="tube" style="left:${x}px;top:${y}px;width:${w}px"><b style="width:${f}%;${c ? `background:linear-gradient(180deg,#fff 0%,${c} 40%,${c} 100%);box-shadow:0 0 6px ${c}99` : ''}"></b></i>`;
  const num = (n, c, x, y) => `<i class="badge" style="left:${x}px;top:${y}px;background:linear-gradient(180deg,#fff,${c} 55%);color:#05070f">${n}</i>`;

  // THE THREE SQUAD SLOTS: a cubicle each, its number, the follower in it and its ✕
  const slotW = 372, slots = [0, 1, 2].map(i => { const u = sq[i], x = 14 + i * (slotW + 10), lit = (mode === 'drag' || mode === 'tap') && i === 2;
    const body = u ? pic(u, 12, 9, 54, 56) + `<b class="t hd" style="position:absolute;left:78px;top:7px;font-size:16px">${h(u.name)}</b><i class="t sm" style="position:absolute;left:79px;top:29px;font-size:10px;color:#9dffd9">LV ${u.lv}${lit ? "" : " · " + h(u.state)}</i>` + tube(80, 49, slotW - 178, 100 * u.hp / u.mhp) + `<i class="t sm" style="position:absolute;right:46px;top:44px;font-size:11px">${u.hp}/${u.mhp}</i>` +
      `<i class="chip" style="right:10px;top:9px;width:28px;height:26px;--c:#ff6a52"><b class="t" style="font-size:13px">✕</b></i>` : '';
    const over = lit ? `<i style="position:absolute;inset:0;transform:skewX(var(--sk));border-radius:6px;background:linear-gradient(180deg,rgba(127,232,255,.28),rgba(127,232,255,.06))"></i><b class="t hd" style="position:absolute;right:46px;top:27px;font-size:12px;color:#bff6ff">${mode === 'drag' ? 'DROP · MANTA RAY OUT' : 'PICK A FOLLOWER'}</b>` : '';
    return `<div class="bay" style="position:absolute;left:${x}px;top:30px;width:${slotW}px;height:74px;--e:${lit ? '#bff6ff' : u ? u.col : '#8aa0c8'};--gw:${lit ? '#7fe8ffaa' : (u ? u.col : '#8aa0c8') + '55'}">
      <i class="rc${lit ? ' now' : ''}" style="left:0;top:0;width:${slotW}px;height:74px${lit ? ';box-shadow:inset 0 2px 5px rgba(0,0,0,.55),0 0 0 2px #bff6ff,0 0 22px #7fe8ffaa' : ''}"></i>${body}${over}${num(i + 1, u ? u.col : '#8aa0c8', -6, -7)}</div>`; }).join('');
  const squad = pane('', `left:16px;top:82px;width:${W - 32}px;height:118px`, `<b class="t sm" style="position:absolute;left:18px;top:8px;font-size:11px">YOUR SQUAD · ${sq.length} / 3</b><i class="t sm" style="position:absolute;left:190px;top:8px;font-size:10px;opacity:.85">DRAG A FOLLOWER UP INTO A SLOT · OR TAP A SLOT, THEN A FOLLOWER</i>` + slots +
    `<i class="chip" style="right:14px;top:30px;width:150px;height:74px;--c:#ff6a52"><b class="t hd" style="font-size:16px">DISBAND</b></i>`, '#bfe6ff', '#5a7cff');

  // THE HEADER
  const head = pane('', `left:16px;top:12px;width:${W - 32}px;height:58px`, `<b class="t hd" style="position:absolute;left:22px;top:6px;font-size:28px;line-height:34px">COMMAND CENTER</b><i class="t sm" style="position:absolute;left:24px;top:39px;font-size:10px">${h(D.summary)}</i>
    <i style="position:absolute;right:360px;top:8px;width:34px;height:38px">${D.gem.replace('<svg ', '<svg style="width:100%;height:100%" ')}</i><b class="t hd" style="position:absolute;right:300px;top:9px;font-size:24px;font-style:normal">${h(D.shards)}</b><i class="t sm" style="position:absolute;right:300px;top:38px;font-size:8.5px;opacity:.8">SHARDS</i>
    <i class="chip" style="right:150px;top:10px;width:130px;height:38px;--c:#5fe0c8"><b class="t hd" style="font-size:16px">SQUADS</b></i><i class="chip" style="right:14px;top:10px;width:124px;height:38px;--c:#ff6a52"><b class="t hd" style="font-size:16px">✕ CLOSE</b></i>`, '#bfe6ff', '#5a7cff');

  // THE FOLLOWER IN VIEW: its picture with its two equip cards (A over the picture, B beside it), its name and rows, between the carousel's arrows; its settings beside it, lined up on the slant
  const fu = D.U.find(u => u.name === f0.name) || sq[0], fc = fu.col, A = mode === 'A';
  const face = (x, y, s, rot) => `<div style="position:absolute;left:${x}px;top:${y}px;width:225px;height:315px;transform:rotate(${rot || 0}deg) scale(${s});transform-origin:0 0;filter:drop-shadow(0 10px 14px rgba(4,10,26,.55)) drop-shadow(0 0 8px #ffd84a66)">${D.card}</div><b class="t sm" style="position:absolute;left:${x + 2}px;top:${y - 15}px;font-size:9px;letter-spacing:.12em">CARD 1</b>`;
  const blank = (x, y, s, rot) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${225 * s}px;height:${315 * s}px;transform:rotate(${rot || 0}deg);transform-origin:0 0;box-sizing:border-box;border-radius:10px;border:2px dashed rgba(191,230,255,.75);background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.05) 50%,rgba(10,20,40,.3)),rgba(14,24,48,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 8px 16px rgba(4,10,26,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center"><b class="t hd" style="font-size:22px;opacity:.9">+</b><b class="t hd" style="font-size:12.5px">EMPTY</b><i class="t sm" style="font-size:8.5px;line-height:12px;letter-spacing:.08em;opacity:.85;width:80%">TAP TO PUT<br>A CARD ON</i></div><b class="t sm" style="position:absolute;left:${x + 2}px;top:${y - 15}px;font-size:9px;letter-spacing:.12em">CARD 2</b>`;
  const px = 20, pw = A ? 340 : 268, rx = A ? 418 : 470, tw = A ? 196 : 140; let rows = '';
  f0.rows.forEach(([k, v], i) => { const y = 92 + i * 25, fw = f0.fills[i]; rows += `<i class="t sm" style="position:absolute;left:${rx}px;top:${y}px;font-size:10.5px">${h(k)}</i>` + (Number.isFinite(fw) ? tube(rx + 138, y + 4, tw, fw, fc) : '') + `<b class="t" style="position:absolute;right:58px;top:${y - 2}px;font-size:13px;font-weight:700">${h(v)}</b>`; });
  const S = A ? 0.6 : 0.52, cw2 = 225 * S, ch2 = 315 * S;
  const cards = A ? face(px + 22, 376 - ch2 - 26, S, -3) + blank(px + 22 + cw2 + 14, 376 - ch2 - 22, S, 3)
                  : face(px + pw + 14, 24, S) + blank(px + pw + 14, 24 + ch2 + 18, S);
  const picImg = f0.big ? `<img src="${f0.big}" style="object-fit:${A ? 'contain' : 'cover'};${A ? 'object-position:50% 0;height:64%;' : ''}">` : '';
  const focus = pane('', `left:58px;top:214px;width:868px;height:376px`,
    `<i class="pic" style="left:${px}px;top:16px;width:${pw}px;height:344px;--e:${fc};--gw:${fc}55;box-shadow:inset 0 0 0 2px ${fc},inset 0 2px 8px rgba(0,0,0,.5),0 0 16px ${fc}55">${picImg}</i>
     <i class="lv t" style="left:${px + 14}px;top:28px;font-size:13px;line-height:18px"><span>${h(f0.lv)}</span></i><i class="lv t" style="left:${px + pw - 76}px;top:28px;font-size:11px;background:${fc};color:#05070f;text-shadow:none"><span>${h(f0.el)}</span></i>
     ${A ? '' : `<i class="lv t" style="left:${px + 14}px;top:328px;font-size:11px"><span>${h(f0.sc)}</span></i>`}
     ${cards}
     <b class="t hd" style="position:absolute;left:${rx - 2}px;top:14px;font-size:32px;line-height:38px;color:#fff">${h(f0.name)}</b><i class="lv t" style="left:${rx}px;top:58px;font-size:10px;background:rgba(25,230,193,.85);color:#05070f;text-shadow:none"><span>${h(f0.state)}</span></i>${A ? `<i class="lv t" style="left:${rx + 100}px;top:58px;font-size:10px"><span>${h(f0.sc)}</span></i>` : ''}${rows}
     <i class="t sm" style="position:absolute;left:${rx}px;top:${92 + f0.rows.length * 25 + 6}px;font-size:9.5px;opacity:.85;width:${868 - rx - 50}px">${h(f0.energy)}</i>`, fc, '#5a1a8a');
  const arrow = (x, d) => `<div class="lens" style="left:${x}px;top:370px;width:52px;height:52px;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 0 0 2px #5fe0c8,0 6px 16px rgba(4,10,26,.3)"><b class="t" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700">${d}</b></div>`;
  // the column: each row's left edge on the pane's slant (skewX(-9deg) about its middle: tan 9° = 0.158 px across for each px down), one width, one gap
  const SH = 376, sw = W - 46 - 990, slant = y => (SH / 2 - y) * 0.1584, rw = sw - 64; let sideRows = '', y = 18;
  D.side.forEach(([k, v]) => { const x = 30 + slant(y + 25); sideRows += `<i class="rc" style="left:${x}px;top:${y}px;width:${rw}px;height:50px"></i><i class="t sm" style="position:absolute;left:${x + 14}px;top:${y + 7}px;font-size:9px;opacity:.8">${h(k)}</i><b class="t hd" style="position:absolute;left:${x + 14}px;top:${y + 21}px;font-size:${v.length > 18 ? 11.5 : 14}px;max-width:${rw - 40}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${/^NO /.test(v) ? 'opacity:.55' : ''}">${h(v)}</b><i class="t" style="position:absolute;left:${x + rw - 22}px;top:${y + 17}px;font-size:12px;opacity:.8">▾</i>`; y += 60; });
  y += 6; const ex = 30 + slant(y + 20); sideRows += `<i class="chip" style="left:${ex}px;top:${y}px;width:${rw}px;height:40px;--c:#ff4a6a"><b class="t hd" style="font-size:15px">EXILE</b></i>`; y += 54;
  sideRows += `<i class="t sm" style="position:absolute;left:${30 + slant(y + 12)}px;top:${y}px;width:${rw}px;font-size:8.5px;line-height:12px;letter-spacing:.06em;opacity:.8">${h(D.note)}</i>`;
  const side = pane('', `left:990px;top:214px;width:${sw}px;height:376px`, sideRows, '#bfe6ff', '#5a7cff');

  // THE FILTERS AND THE STRIP
  const fl = [['ALL', 110, true], ['CLASS · ALL ▾', 250], ['ELEMENT · ALL ▾', 250], ['SPECIES · ALL ▾', 250]]; let fx = 16, filters = '';
  for (const [t, w, on] of fl) { filters += `<i class="chip" style="left:${fx}px;top:604px;width:${w}px;height:36px;--c:${on ? '#5fe0c8' : '#8aa0c8'};${on ? 'filter:drop-shadow(0 0 6px #5fe0c888)' : ''}"><b class="t hd" style="font-size:14px">${t}</b></i>`; fx += w + 12; }
  const cw = 148, card = (u, x, st) => `<div class="bay" style="position:absolute;left:${x}px;top:16px;width:${cw}px;height:104px;--e:${u.col};--gw:${u.col}55;${st || ''}"><i class="rc${f0.name === u.name ? ' now' : ''}" style="left:0;top:0;width:${cw}px;height:104px"></i>${pic(u, 10, 9, 44, 44)}
      <b class="t hd" style="position:absolute;left:12px;top:56px;font-size:12.5px;white-space:nowrap">${h(u.name)}</b><i class="t sm" style="position:absolute;left:12px;top:73px;font-size:8.5px;color:${u.slot ? '#9dffd9' : '#cfd8e3'}">${h(u.state)}</i>${tube(13, 89, cw - 30, 100 * u.hp / u.mhp)}${u.slot ? num(u.slot, u.col, cw - 24, 6) : ''}</div>`;
  let strip = `<div class="bay" style="position:absolute;left:14px;top:16px;width:86px;height:104px;--e:#ffd84a;--gw:#ffd84a55"><i class="rc" style="left:0;top:0;width:86px;height:104px"></i><i class="pic" style="left:16px;top:10px;width:54px;height:50px;--e:#ffd84a">${D.you ? `<img src="${D.you}">` : ''}</i><b class="t hd" style="position:absolute;left:0;right:0;top:66px;text-align:center;font-size:15px">YOU</b></div>`;
  D.U.forEach((u, i) => { const x = 112 + i * (cw + 10); let st = '';
    if (mode === 'tap') st = u.slot ? 'opacity:.45' : `filter:drop-shadow(0 0 8px #7fe8ffaa)`;
    if (mode === 'drag' && u === maw) st = 'opacity:.3';
    strip += card(u, x, st); if (mode === 'tap' && !u.slot) strip += `<i style="position:absolute;left:${x}px;top:16px;width:${cw}px;height:104px;transform:skewX(var(--sk));border-radius:6px;box-shadow:0 0 0 2px #bff6ff"></i>`; });
  const rx0 = 112 + D.U.length * (cw + 10);
  strip += `<i style="position:absolute;left:${rx0}px;top:16px;width:${W - 32 - rx0 - 14}px;height:104px;transform:skewX(var(--sk));border-radius:6px;border:2px dashed rgba(255,216,74,.55)"></i><b class="t hd" style="position:absolute;left:${rx0}px;width:${W - 32 - rx0 - 14}px;top:44px;text-align:center;font-size:13px;color:#ffe9a0">+ RECRUIT ◆${D.recruit}</b>`;
  const stripPane = pane('', `left:16px;top:652px;width:${W - 32}px;height:136px`, strip, '#bfe6ff', '#5a7cff');
  const foot = `<b class="t hd" style="position:absolute;left:30px;top:806px;font-size:15px;color:#ffe14a">${h(f0.name)} IS IN THE SQUAD · SLOT ${fu.slot || '—'}</b>` + pane('btn', `left:380px;top:798px;width:300px;height:40px`, `<b class="t hd" style="font-size:14px">✕ REMOVE FROM SQUAD</b>`, '#bfe6ff', '#5a7cff');

  // THE DRAG: FROST MAW's card lifted from the strip, carried up towards slot 3
  let drag = '';
  if (mode === 'drag' && maw) {
    drag = `<div style="position:absolute;left:${16 + 14 + 2 * (slotW + 10) + 26}px;top:${82 + 30 + 62}px;width:${cw}px;height:104px;transform:rotate(-5deg) scale(1.1);filter:drop-shadow(0 18px 22px rgba(4,10,26,.55)) drop-shadow(0 0 10px ${maw.col}aa)">${pane('', `left:0;top:0;width:${cw}px;height:104px`, card(maw, 0, 'top:0;left:0').replace('top:16px', 'top:0'), maw.col, '#2a6cff')}</div>`; }

  const root = document.createElement('div'); root.id = 'gl';
  root.innerHTML = `<i style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,rgba(10,18,40,.35),rgba(4,8,20,.72));-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)"></i>` + head + squad + focus + arrow(16, '‹') + arrow(908, '›') + side + filters + stripPane + foot + drag;
  if (!document.getElementById('glst')) { const st = document.createElement('style'); st.id = 'glst'; st.textContent = window.__glCSS; document.head.appendChild(st); }
  document.getElementById('gl') && document.getElementById('gl').remove(); document.body.appendChild(root);
}

(async () => {
  const DSF = +(process.argv[2] || 2);
  const { b, p, errs } = await start(DSF);
  const D = await read(p);
  await p.addStyleTag({ content: '#ccFocus .cf-lv, #ccFocus .cf-el, #ccFocus .cf-sc { visibility: hidden !important; }' });   // (its tags drawn in glass instead)
  { const el = await p.$('#ccFocus canvas.cf-cv'); if (el) D.focus.big = 'data:image/png;base64,' + (await el.screenshot()).toString('base64'); }   // (the picture as today's window shows it)
  console.log(JSON.stringify({ U: D.U.map(u => [u.name, u.slot, u.state, !!u.pic]), focus: { ...D.focus, big: !!D.focus.big }, side: D.side, summary: D.summary }));
  await p.addStyleTag({ content: FONTS + `\n#ccRoot { visibility: hidden !important; }` });
  await p.evaluate((css) => { window.__glCSS = css; }, CSS);
  await p.evaluate(() => document.fonts.ready);
  for (const mode of ['A', 'B']) {
    await p.evaluate(`(${overlay.toString()})(${JSON.stringify(D)}, ${JSON.stringify(mode)})`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    const png = path.join(OUT, `roster-cards-${mode}.png`); await p.screenshot({ path: png }); execSync(`convert "${png}" -quality 88 "${png.replace(/png$/, 'jpg')}" && rm "${png}"`);
  }
  console.log('errs', errs.slice(0, 4)); await b.close();
})();
