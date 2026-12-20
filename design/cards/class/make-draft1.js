const fs = require('fs'), vm = require('vm');
const ROOT = '/home/user/Conduit';
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(ROOT + '/js/cardicons.js', 'utf8') + ';this.CARD_ICONS=CARD_ICONS;', ctx);
const GI = require('../gi/pkg/package/icons.json');
const gi = n => { const i = GI.icons[n]; return `<svg viewBox="0 0 ${i.width || GI.width || 512} ${i.height || GI.height || 512}" fill="currentColor">${i.body.replace(/fill="#fff"/g, '')}</svg>`; };
const ci = n => `<svg viewBox="0 0 512 512" fill="currentColor">${ctx.CARD_ICONS[n] || ''}</svg>`;
const CLS = [
  { key: 'GAMBLER', col: '#ffb347', icons: [['rolling-dices', 'DICE'], ['card-joker', 'JOKER'], ['poker-hand', 'POKER HAND']],
    cards: [['INSURANCE', 1, 1, 'ONE OF YOURS', 'If it would fall this round, it is left at <b>1 health</b> instead.', 'second_wind'],
            ['ALL IN', 3, 3, 'YOUR SQUAD', 'Takes all 3 power. This round every hit your squad lands does <b>double</b>.', 'gambler'],
            ['JACKPOT', 5, 2, 'YOUR SQUAD', 'Three reels of your elements: <b>+1 energy</b> each match. Three alike: <b>Ultimate</b> ready.', 'lucky_draw']] },
  { key: 'TECHNOMANCER', col: '#31e8ff', icons: [['tesla-coil', 'TESLA COIL'], ['circuitry', 'CIRCUITRY'], ['processor', 'CHIP']],
    cards: [['TRANSFER', 1, 1, 'TWO OF YOURS', 'The first one\'s <b>energy moves</b> to the second.', 'charged_wiring'],
            ['CAPACITOR', 2, 1, 'YOUR SQUAD', 'Energy on your followers <b>does not lapse</b> when this round ends.', 'capacitor_bank'],
            ['UPLINK', 4, 2, 'YOU', 'For the rest of the battle you draw <b>one more tactic card</b> each round.', 'overclock_chip']] },
  { key: 'MUTATOR', col: '#c06bff', icons: [['dna1', 'DNA'], ['test-tubes', 'TEST TUBES'], ['virus', 'VIRUS']],
    cards: [['SAMPLE', 1, 1, 'YOU', 'Draw a card for each <b>harmful status</b> on the enemies (3 at most).', 'ash_surgeon'],
            ['REGROW', 2, 1, 'ONE OF YOURS', 'It heals <b>a quarter</b> of its health.', 'regrowth_sac'],
            ['CATALYST', 3, 1, 'THE ENEMIES', 'Every harmful status on them lasts <b>one turn longer</b>.', 'mireblight']] },
];
const card = (C, icon, c) => `<div class="cc" style="--k:${C.col}">
  <div class="tex"></div><div class="big">${gi(icon)}</div><div class="shine"></div>
  <div class="band"><span>CLASS CARD</span><span class="ck"><i>${gi(icon)}</i>${C.key}</span></div>
  <div class="pw">${'<i class="on"></i>'.repeat(c[2])}${'<i></i>'.repeat(3 - c[2])}</div><div class="lv">LV ${c[1]}</div>
  <div class="med">${ci(c[5])}</div>
  <div class="nm">${c[0]}</div><div class="aim">${c[3]}</div>
  <div class="fx">${c[4]}</div>
  <div class="ft">THE CUBE PLAYS IT · ${c[2]} POWER</div></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,800;1,900&family=Inter:wght@500;700;800&display=swap"><style>
body{margin:0;background:#070b18;color:#e8eefc;font-family:Inter,system-ui,sans-serif;padding:26px 30px;width:740px}
h1{font:italic 900 40px 'Barlow Condensed';margin:0 0 4px;letter-spacing:.02em} .sub{color:#9fb0d0;font-size:14px;margin-bottom:18px;max-width:940px;line-height:1.4}
h2{font:italic 900 24px 'Barlow Condensed';margin:20px 0 10px} .row{display:flex;gap:22px;align-items:flex-start} .lab{font:800 12px Inter;letter-spacing:.12em;color:#9fb0d0;margin:8px 0 0;text-align:center;width:225px}
.cc{position:relative;width:225px;height:315px;color:#fff;clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 16px,100% calc(100% - 16px),calc(100% - 16px) 100%,16px 100%,0 calc(100% - 16px),0 16px);
 background:linear-gradient(150deg,color-mix(in srgb,var(--k) 85%,#fff),color-mix(in srgb,var(--k) 55%,#000) 45%,color-mix(in srgb,var(--k) 90%,#fff) 70%,color-mix(in srgb,var(--k) 40%,#000));}
.cc::before{content:"";position:absolute;inset:4px;clip-path:inherit;background:#0a0716;clip-path:polygon(13px 0,calc(100% - 13px) 0,100% 13px,100% calc(100% - 13px),calc(100% - 13px) 100%,13px 100%,0 calc(100% - 13px),0 13px)}
.tex{position:absolute;inset:4px;clip-path:polygon(13px 0,calc(100% - 13px) 0,100% 13px,100% calc(100% - 13px),calc(100% - 13px) 100%,13px 100%,0 calc(100% - 13px),0 13px);
 background:repeating-linear-gradient(0deg,rgba(0,0,0,.34) 0 1px,transparent 1px 3px),radial-gradient(circle,color-mix(in srgb,var(--k) 55%,transparent) 0 .8px,transparent 1.1px) 0 0/4px 4px,
 radial-gradient(ellipse at 50% 42%,color-mix(in srgb,var(--k) 40%,#0a0716),#0a0716 75%)}
.big{position:absolute;left:-40px;right:-40px;top:6px;height:290px;color:var(--k);opacity:.55;filter:drop-shadow(0 0 14px var(--k));display:flex;justify-content:center}
.big svg{height:100%;width:auto} .shine{position:absolute;inset:4px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.08) 42%,transparent 54%);pointer-events:none}
.band{position:absolute;left:4px;right:4px;top:4px;height:26px;padding:0 16px;display:flex;justify-content:space-between;align-items:center;font:italic 900 13px 'Barlow Condensed';letter-spacing:.08em;white-space:nowrap;
 background:linear-gradient(90deg,color-mix(in srgb,var(--k) 70%,#000),color-mix(in srgb,var(--k) 30%,#000));border-bottom:1px solid var(--k)}
.ck{display:flex;align-items:center;gap:4px} .ck i{width:15px;height:15px;display:inline-flex} .ck svg{width:15px;height:15px}
.pw{position:absolute;left:14px;top:38px;display:flex;gap:4px} .pw i{width:13px;height:13px;border-radius:50%;border:2px solid var(--k);box-sizing:border-box} .pw i.on{background:radial-gradient(circle at 35% 30%,#fff,var(--k) 60%);box-shadow:0 0 6px var(--k)}
.lv{position:absolute;right:14px;top:37px;font:italic 900 14px 'Barlow Condensed';letter-spacing:.06em;padding:1px 7px;border:1px solid var(--k);color:color-mix(in srgb,var(--k) 40%,#fff)}
.med{position:absolute;left:50%;top:70px;width:76px;height:76px;margin-left:-38px;border-radius:50%;display:flex;align-items:center;justify-content:center;
 background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--k) 35%,rgba(20,12,38,.55)),rgba(10,7,22,.6) 75%);border:3px solid var(--k);box-shadow:0 0 0 2px #0a0716,0 0 0 4px color-mix(in srgb,var(--k) 50%,transparent),0 0 18px var(--k)}
.med svg{width:46px;height:46px;color:#fff;filter:drop-shadow(0 2px 2px #000)}
.nm{position:absolute;left:16px;right:16px;top:166px;font:italic 900 27px/1 'Barlow Condensed';text-shadow:0 2px 0 #000,0 0 10px var(--k)} .aim{position:absolute;left:16px;top:195px;font:800 11px Inter;letter-spacing:.1em;color:color-mix(in srgb,var(--k) 55%,#fff)}
.fx{position:absolute;left:16px;right:16px;top:216px;padding:6px 8px;margin:-6px -8px;background:rgba(10,7,22,.55);border-radius:3px;font:600 13.5px/1.32 Inter;text-shadow:0 1px 2px #000} .fx b{color:color-mix(in srgb,var(--k) 35%,#fff);font-weight:800}
.ft{position:absolute;left:16px;right:16px;bottom:12px;font:800 9.5px Inter;letter-spacing:.1em;color:#c8d0e8;text-align:center;border-top:1px solid color-mix(in srgb,var(--k) 50%,transparent);padding-top:5px}
.cmp{display:flex;gap:22px;align-items:flex-start} .cmp img{width:225px}
</style></head><body>
<h1>CLASS CARDS · DRAFT 1</h1>
<div class="sub">Each class with its three icon ideas (game-icons.net, CC BY 3.0), one on each card, big behind it. One texture for all class cards, the cube's CRT screen (glowing dot mesh and scan lines), tinted in the class's colour. A frame with cut corners and a metal bevel; the card's own symbol in a round medallion (a tactic card's is a hexagon); its cost in the cube's power dots, its Instinct level at the right. The cards' words are today's options'.</div>
${CLS.map(C => `<h2 style="color:${C.col}">${C.key}</h2><div class="row">${C.icons.map((ic, i) => `<div>${card(C, ic[0], C.cards[i])}<div class="lab">${String.fromCharCode(65 + i)} · ${ic[1]}</div></div>`).join('')}</div>`).join('')}
</body></html>`;
fs.writeFileSync(__dirname + '/sheet.html', html);
