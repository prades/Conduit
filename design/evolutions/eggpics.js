// THE EGG'S PORTRAITS (the owner, 2026-12-21: "The icon for unevolved followers is inaccurate. It's a big blurry blob when it should be a nice, cool, mechanical little creature
// that I designed"). Every small picture of an unevolved follower (js/commandcenter.js _ccThumb, _ccEggPic: the roster's plates, the squad bar, the member card, the INFO card...)
// is its egg, the clear glass egg on the dark metal scythe legs with its element's crystal inside (bake.js 'egg_*', form No. 835), one still frame facing the camera. The game's
// sheets (img/hd/egg_*.png) are baked in a 144 px cell, too small for a picture; these are the same model, the same job, baked by bake.js in a 432 px cell (three times the pixels a
// unit) and cut to one frame: row 1 (facing the camera), column 0 (the first idle frame), the box every egg fits in (126, 136, 140 x 235). Writes img/hd/eggpic_<element>.png;
// then node tools/images.js (or the stamp) makes their WebP copies and fingerprints.
//   node design/evolutions/eggpics.js <three-dir> [<scratch-dir>]
// <three-dir>: as bake.js's (package/build/three.min.js inside it; vendor/three.min.js is the same r128). Needs ImageMagick's convert.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const THREE_DIR = process.argv[2], TMP = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(), 'eggpics-'));
if (!THREE_DIR) { console.error('usage: node design/evolutions/eggpics.js <three-dir> [<scratch-dir>]'); process.exit(1); }
const ELS = ['fire', 'electric', 'ice', 'flux', 'core', 'toxic', 'blossom', 'neutral'], CELL = 432, HALF = 1.7, ROW = 1, COL = 0, BOX = { x: 126, y: 136, w: 140, h: 235 };
const ROOT = path.join(__dirname, '..', '..');
execFileSync('node', [path.join(__dirname, 'bake.js'), THREE_DIR, TMP, ELS.map(e => 'egg_' + e).join(','), String(CELL), String(HALF)], { stdio: 'inherit' });
for (const e of ELS) {
    const src = path.join(TMP, 'egg_' + e + '.png'), out = path.join(ROOT, 'img', 'hd', 'eggpic_' + e + '.png');
    execFileSync('convert', [src, '-crop', BOX.w + 'x' + BOX.h + '+' + (COL * CELL + BOX.x) + '+' + (ROW * CELL + BOX.y), '+repage', '-strip', out]);
    console.log('wrote ' + path.relative(ROOT, out));
}
