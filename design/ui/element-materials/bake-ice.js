// The ice round a frozen card (js/freeze.js): img/fx/iceblock.png, drawn by moments.js (ICE, its end) over nothing. Run: node design/ui/element-materials/bake-ice.js, then node tools/images.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../../..');
(async () => {
    const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<body></body>');
    await p.addScriptTag({ content: 'window.MM=(()=>{' + fs.readFileSync(path.join(__dirname, 'materials.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, 'moments.js'), 'utf8') + '\nreturn{X};})();' });
    const d = await p.evaluate(() => { const c = document.createElement('canvas'), z = document.createElement('canvas'); z.width = z.height = 1; c.width = 275; c.height = 365; const g = c.getContext('2d'); g.translate(25, 25); MM.X.ice(g, z, 1, 1.3); return c.toDataURL('image/png'); });
    fs.writeFileSync(path.join(ROOT, 'img/fx/iceblock.png'), Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
