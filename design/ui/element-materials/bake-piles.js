// What fills a discard pile on the battle screen (js/elementseen.js): img/fx/pile-toxic.png, pile-water.png, pile-rock.png and the slime's drips, pile-drips.png, drawn by materials.js, full, over nothing
// (the chip cuts them to its shape and raises them). Run: node design/ui/element-materials/bake-piles.js, then node tools/images.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../../..');
(async () => {
    const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<body></body>');
    await p.addScriptTag({ content: 'window.MAT=(()=>{' + fs.readFileSync(path.join(__dirname, 'materials.js'), 'utf8') + '\nreturn{M};})();' });
    const D = await p.evaluate(() => { const K = 3, W = 64, H = 26, mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w * K; c.height = h * K; const g = c.getContext('2d'); g.scale(K, K); f(g); return c.toDataURL('image/png'); }, out = {};
        for (const el of ['toxic', 'water', 'rock']) out[el] = mk(W, H, g => MAT.M[el](g, W + 6, H, 12, 12, 1.4));
        out.drips = mk(W, 28, g => { const G = g.createLinearGradient(0, 0, 0, 26); G.addColorStop(0, '#2fa52c'); G.addColorStop(0.5, '#7cf05a'); G.addColorStop(1, '#c8ff7a'); g.fillStyle = G;
            for (const [x, l, q] of [[9, 15, 4], [26, 24, 5], [43, 11, 3.6], [55, 18, 3.4]]) { g.beginPath(); g.moveTo(x - q, 0); g.quadraticCurveTo(x - q * 0.55, l * 0.5, x - q * 0.5, l - 3); g.arc(x, l - 3, q * 0.5, Math.PI, 0, true); g.quadraticCurveTo(x + q * 0.55, l * 0.5, x + q, 0); g.fill(); }
            g.fillStyle = 'rgba(255,255,255,0.7)'; for (const [x, l, q] of [[9, 15, 4], [26, 24, 5], [43, 11, 3.6], [55, 18, 3.4]]) { g.beginPath(); g.arc(x - q * 0.2, l - 4, q * 0.2, 0, 7); g.fill(); } });
        return out; });
    for (const k of Object.keys(D)) fs.writeFileSync(path.join(ROOT, 'img/fx/pile-' + k + '.png'), Buffer.from(D[k].split(',')[1], 'base64')); await b.close();
})();
