// The glass look's battle drafts (docs/UI-STYLE.md "The glass look: the interview"): the live battle with its squad bar, turn tag, log, pins and buttons hidden and glass ones laid over.
// node design/ui-glass/shoot.js  → design/ui-glass/battle-*.png. A draft only: nothing in the game loads glass.css or this.
const { battle } = require('./battle-setup');
const fs = require('fs'), path = require('path');
const OUT = __dirname, CSS = fs.readFileSync(path.join(OUT, 'glass.css'), 'utf8'), FONTS = fs.readFileSync(path.join(OUT, 'fonts.css'), 'utf8').replace(/url\('fonts\//g, "url('file://" + OUT + "/fonts/");

// what the battle shows, read from the game; the pins' places caught instead of drawn
async function read(p) {
  return p.evaluate(() => {
    if (!window.__glPins) { window.__glPins = new Map(); _cbPinLabel = function (V, a) { const S = _cbPin.get(a); if (!S || !Number.isFinite(S.h)) return; const G = _cbPinGeo(V, a, S.side, S.h, S.l); if (G) window.__glPins.set(a, { x: G.P[0] / G.k, y: G.P[1] / G.k, side: G.side, len: G.len / G.k, f: S.f }); }; }
    const col = id => { const e = ELEMENTS.find(x => x.id === id); return e ? e.color : '#9fb4d8'; };
    const glyph = id => (typeof ENERGY_GLYPHS !== 'undefined' && ENERGY_GLYPHS[id]) || '';
    const pics = {}; for (const c of document.querySelectorAll('#cbFan .cf-chip')) { const cv = c.querySelector('.cf-pic canvas'); if (cv) pics[c.hasAttribute('data-you') ? 'you' : c.getAttribute('data-i')] = cv.toDataURL(); }
    const sq = _cb.squad || [];
    const S = sq.filter(f => f && f !== player).map(f => { const k = ENERGY_COSTS[f.evolved] || [1, 6]; return { name: _cbLogName(f), lv: f.level, hp: Math.ceil(f.health), mhp: f.maxHealth, el: f.element, col: col(f.element), on: (_cb.en.on.get(f) || []).map(e => ({ e, c: col(e), g: glyph(e) })), sec: k[0], ult: k[1], pic: pics[sq.indexOf(f)] || '' }; });
    const F = []; for (const [a, P] of window.__glPins) F.push({ ...P, name: String(targetName(a) || '').toUpperCase(), lv: a.level, el: a.element, col: col(a.element), g: glyph(a.element) });
    const mx = typeof PLAYER_HITS === 'number' ? PLAYER_HITS : 3;
    return { S, F, you: { pic: pics.you || '', hp: Math.max(0, Math.min(mx, typeof health === 'number' ? health : mx)), mx }, round: _cb.round, left: 3, log: cardBattleLog().slice(-3), inst: _cb.inst ? _cb.inst.level : 1, deck: typeof _cbDeckLeft === 'function' ? _cbDeckLeft() : 19 };
  });
}

// the overlay, built in the page from what was read: `mode` 'plan' (the steady screen), 'band' (the turn's big moment, `t` 0 in, 1 held, 2 away), 'fonts' (the three faces side by side)
function overlay(D, mode, opt) {
  const h = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pane = (cls, st, body, e, e2) => `<div class="g ${cls}" style="${st};--e:${e || '#7fe8ff'};--e2:${e2 || '#2a6cff'};--gw:${(e || '#7fe8ff') + '73'}"><i class="gl"></i><i class="ge"></i><i class="gs"></i><div class="bd">${body}</div></div>`;
  const svg = (g, fill) => g ? `<svg viewBox="0 0 24 24" fill="${fill || 'currentColor'}" color="${fill || 'currentColor'}">${g}</svg>` : '';
  const dark = c => { const n = parseInt(c.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return `rgb(${r * 0.45 | 0},${g * 0.45 | 0},${b * 0.45 | 0})`; };

  // ONE BAY of the shelf (a cubicle): the portrait in its own cubby, name, level, health tube, and a cubby for every energy up to its Ultimate
  const bay = (f, x, y, w, now) => {
    const H = 74, cw = 15, gap = 3.2; let cubs = '';
    for (let i = 0; i < f.ult; i++) { const o = f.on[i]; const cx = 74 + i * (cw + gap);
      cubs += `<i class="rc" style="left:${cx}px;top:50px;width:${cw}px;height:18px;border-radius:4px"></i>` + (o ? `<i class="cub" style="left:${cx}px;top:50px"><i class="gem" style="--c:${o.c};--c2:${dark(o.c)}">${svg(o.g)}</i></i>` : '');
      if (i + 1 === f.sec) cubs += `<i class="mark t" style="left:${cx - 1}px;top:38px">2ND</i>`;
      if (i + 1 === f.ult) cubs += `<i class="mark t" style="left:${cx - 2}px;top:38px;color:${f.col}">ULT</i>`; }
    return `<div class="bay" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${H}px;--e:${f.col};--gw:${f.col}66">
      <i class="rc${now ? ' now' : ''}" style="left:0;top:0;width:${w}px;height:${H - 2}px"></i>
      <i class="pic" style="left:9px;top:8px;width:54px;height:56px">${f.pic ? `<img src="${f.pic}">` : ''}</i>
      <b class="t hd" style="position:absolute;left:74px;top:5px;font-size:15px;line-height:18px">${h(f.name)}</b>
      <i class="lv t" style="right:12px;top:7px"><span>LV ${f.lv}</span></i>
      <i class="tube" style="left:76px;top:29px;width:${w - 140}px"><b style="width:${100 * f.hp / f.mhp}%"></b></i>
      <i class="sm t" style="position:absolute;right:12px;top:24px;font-size:11px;letter-spacing:.04em">${f.hp}/${f.mhp}</i>
      ${cubs}</div>`;
  };
  const youRow = (x, y, w) => {
    let segs = ''; for (let i = 0; i < D.you.mx; i++) segs += `<i class="seg" style="left:${74 + i * 32}px;top:24px;${i < D.you.hp ? '' : 'opacity:.25;filter:grayscale(1)'}"></i>`;
    return `<div class="bay" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:44px;--e:#ffd84a;--gw:#ffd84a66">
      <i class="rc" style="left:0;top:0;width:${w}px;height:42px"></i>
      <i class="pic" style="left:9px;top:5px;width:54px;height:32px">${D.you.pic ? `<img src="${D.you.pic}" style="object-position:50% 40%">` : ''}</i>
      <b class="t hd" style="position:absolute;left:74px;top:3px;font-size:15px">YOU</b>${segs}
      <i class="sm t" style="position:absolute;right:12px;top:14px">${D.you.hp}/${D.you.mx} · HAND</i></div>`;
  };
  const shelf = (x, y, w) => { const by = [36, 84, 162, 240]; return pane('', `left:${x}px;top:${y}px;width:${w}px;height:322px`,
    `<b class="t sm" style="position:absolute;left:18px;top:10px;font-size:11px">SQUAD</b><i class="t sm" style="position:absolute;right:16px;top:10px;font-size:10px;opacity:.8">DECK ${D.deck} · DRAW 1 A ROUND</i>` +
    youRow(12, by[0], w - 26) + D.S.map((f, i) => bay(f, 12, by[i + 1], w - 26, i === 0)).join(''), '#bfe6ff', '#5a7cff'); };

  // AN ENEMY'S PIN LABEL: its element's hexagon at the pin's top, a glass slab from it outward with its name, level and health
  const pin = (F) => { const w = Math.max(150, Math.min(190, F.len + 40)), hx = F.x - 15, hy = F.y - 13.5, sx = F.side > 0 ? F.x + 12 : F.x - 12 - w;
    return pane('', `left:${sx}px;top:${F.y - 22}px;width:${w}px;height:44px`,
      `<b class="t hd" style="position:absolute;${F.side > 0 ? 'left:18px' : 'right:16px'};top:3px;font-size:14px">${h(F.name)}</b>
       <i class="lv t" style="position:absolute;${F.side > 0 ? 'right:12px' : 'left:14px'};top:5px"><span>LV ${F.lv}</span></i>
       <i class="tube red" style="left:${F.side > 0 ? 18 : 14}px;top:27px;width:${w - 34}px"><b style="width:${100 * F.f}%"></b></i>`, F.col, dark(F.col)) +
      `<i class="hex" style="left:${hx}px;top:${hy}px;--e:${F.col};--e2:${dark(F.col)}">${svg(F.g, '#ffffff')}</i>`; };

  // THE TURN'S TAG (steady), top centre, with Instinct under it
  const tag = (cx, y) => pane('glow', `left:${cx - 150}px;top:${y}px;width:300px;height:46px`,
    `<b class="t hd" style="position:absolute;left:0;right:0;top:2px;text-align:center;font-size:19px">YOUR TURN</b><i class="t sm" style="position:absolute;left:0;right:0;top:25px;text-align:center;font-size:11px">ROUND ${D.round} · ${D.left} TO PLAY</i>`, '#4ff2d8', '#1a8cff') +
    pane('', `left:${cx - 150}px;top:${y + 52}px;width:300px;height:24px`, `<i class="t sm" style="position:absolute;left:0;right:0;top:4px;text-align:center;font-size:10.5px;white-space:nowrap">INSTINCT · LV ${D.inst} <span style="letter-spacing:.3em;color:#ffd84a">◇◇◇</span> · DRAW 1 A ROUND</i>`, '#ffd84a', '#ff9a1a');

  // THE LOG, top left under the camera's buttons: the last three lines, older ones fading
  const log = (x, y) => { const L = (D.log.length >= 2 ? D.log : [...D.log, 'ICE CARRIER · DISCARDS FINISH · IT CANNOT PAY FOR IT']).slice(-3); return pane('', `left:${x}px;top:${y}px;width:380px;height:${24 + L.length * 19}px`,
    `<i class="t sm" style="position:absolute;left:16px;top:5px;font-size:9.5px;opacity:.7">LOG</i>` + L.map((s, i) => `<b class="t" style="position:absolute;left:18px;top:${19 + i * 19}px;font-weight:600;font-size:12.5px;letter-spacing:.03em;opacity:${[0.55, 0.78, 1][3 - L.length + i]}">${h(s)}</b>`).join(''), '#bfe6ff', '#5a7cff'); };

  // THE BUTTONS, bottom right
  const btns = (r, b) => pane('btn', `right:${r}px;bottom:${b + 120}px;width:150px;height:34px`, `<b class="t sm" style="font-size:12px;letter-spacing:.16em">BATTLE LOG</b>`, '#bfe6ff', '#5a7cff') +
    pane('btn', `right:${r}px;bottom:${b + 66}px;width:180px;height:44px`, `<b class="t hd" style="font-size:19px;letter-spacing:.12em">RUN</b>`, '#ff6a52', '#b8160c') +
    pane('btn glow', `right:${r}px;bottom:${b}px;width:200px;height:56px`, `<b class="t hd" style="font-size:24px;letter-spacing:.12em">END TURN</b>`, '#ffe14a', '#ff8a1a');

  // THE BIG MOMENT: a slanted glass band across the middle, then away up to the tag
  const band = (t) => { const W = innerWidth, y = innerHeight * 0.36, tr = t === 0 ? `translateX(-38%) scaleY(0.6)` : t === 2 ? `translate(0, -${y - 20}px) scale(0.42)` : 'none', op = t === 0 ? 0.75 : t === 2 ? 0.5 : 1;
    return `<div style="position:absolute;left:-40px;top:${y}px;width:${W + 80}px;height:150px;transform:${tr};transform-origin:50% 0;opacity:${op}">` +
      pane('band glow', `left:0;top:0;width:100%;height:150px;--sk:-4deg`,
        `<b class="t hd" style="position:absolute;left:0;right:0;top:8px;text-align:center;font-size:80px;line-height:96px;letter-spacing:.08em">YOUR TURN</b>
         <i class="t sm" style="position:absolute;left:0;right:0;top:106px;text-align:center;font-size:17px;letter-spacing:.32em">ROUND ${D.round} · ${D.left} TO PLAY</i>`, '#4ff2d8', '#1a8cff') + `</div>`; };

  const root = document.createElement('div'); root.id = 'gl';
  if (mode === 'fonts') {
    const faces = [['Saira', 'SAIRA'], ['Rajdhani', 'RAJDHANI'], ['Manrope', 'MANROPE']]; let s = '';
    faces.forEach(([ff, nm], i) => { const x = 30 + i * 450;
      s += `<div class="ff" style="position:absolute;left:0;top:0;width:100%;height:100%;--ff:'${ff}'">` + pane('', `left:${x}px;top:40px;width:400px;height:40px`, `<b class="t hd" style="position:absolute;left:0;right:0;top:4px;text-align:center;font-size:22px">${nm}</b>`, '#ffffff', '#8aa0c8') +
        tag(x + 200, 110) + `<div style="position:absolute;left:${x + 40}px;top:220px;width:320px;height:80px">${bay(D.S[0], 0, 0, 320, true)}</div>` + `<div style="position:absolute;left:${x + 40}px;top:310px;width:320px;height:80px">${bay(D.S[1], 0, 0, 320, false)}</div>` +
        pin({ ...D.F[0], x: x + 62, y: 420, side: 1, len: 150 }) + pane('btn', `left:${x + 30}px;top:478px;width:150px;height:44px`, `<b class="t hd" style="font-size:19px;letter-spacing:.12em">RUN</b>`, '#ff6a52', '#b8160c') + pane('btn glow', `left:${x + 196}px;top:472px;width:190px;height:56px`, `<b class="t hd" style="font-size:23px;letter-spacing:.12em">END TURN</b>`, '#ffe14a', '#ff8a1a') + `<b class="t" style="position:absolute;left:${x + 30}px;top:548px;width:380px;white-space:nowrap;font-weight:600;font-size:12px;letter-spacing:.03em">ICE CARRIER · DISCARDS FINISH · IT CANNOT PAY FOR IT</b></div>`; });
    root.innerHTML = s;
  } else {
    root.innerHTML = log(16, 118) + tag(innerWidth / 2, 14) + D.F.map(pin).join('') + shelf(12, innerHeight - 336, 288) + btns(14, 14) + (mode === 'band' ? band(opt) : '');
  }
  const st = document.createElement('style'); st.id = 'glst'; st.textContent = window.__glCSS; document.head.appendChild(st);
  document.getElementById('gl') && document.getElementById('gl').remove(); document.body.appendChild(root);
}

(async () => {
  const DSF = +(process.argv[2] || 2);
  const { b, p, errs } = await battle({ W: 1366, H: 886, DSF });
  await read(p); await p.waitForTimeout(1500); const D = await read(p);
  console.log(JSON.stringify({ S: D.S.map(f => [f.name, f.lv, f.on.length, f.sec, f.ult]), F: D.F.map(f => [f.name, f.x | 0, f.y | 0, f.side]), log: D.log }));
  await p.addStyleTag({ content: FONTS + `\n#cbFan .cf-squad, #cbScreen .cb-turn, #cbScreen .cb-inst, #cbScreen .cb-acts, #cbScreen .cb-say { visibility: hidden !important; }` });
  await p.evaluate((css) => { window.__glCSS = css; }, CSS);
  await p.evaluate(() => document.fonts.ready);
  const put = async (mode, opt) => { await p.evaluate(`(${overlay.toString()})(${JSON.stringify(D)}, ${JSON.stringify(mode)}, ${JSON.stringify(opt)})`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); };
  await put('plan'); await p.screenshot({ path: path.join(OUT, 'battle-glass.png') });
  for (const t of [0, 1, 2]) { await put('band', t); await p.screenshot({ path: path.join(OUT, `battle-band-${t}.png`) }); }
  await p.addStyleTag({ content: '#cbFan { visibility: hidden !important; }' });
  await put('fonts'); await p.screenshot({ path: path.join(OUT, 'battle-fonts.png'), clip: { x: 0, y: 20, width: 1366, height: 570 } });
  console.log('errs', errs.slice(0, 4)); await b.close();
})();
