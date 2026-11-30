// Stamps a new build (the owner, 2026-11-10: "make edits smoother"): `node tools/stamp.js 2026-11-10b`
// A build is named in three files, and only these places change:
//   game.html     every ?v=<build> after a file name (each script's cache-buster; a picture's is its own fingerprint: tools/images.js) and window.__PAGE_BUILD
//   js/config.js  const BUILD_VERSION
//   bible.html    the BUILD_VERSION number and the footer's "written against build <build> (<day> <Month> <year>)"
// and then brings the pictures up to date (tools/images.js: a changed picture's WebP copy and fingerprint, js/imgmap.js, game.html's image preloads) and makes the players' page again
// (tools/bundle.js: dist/conduit.js and play.html, from game.html and js/*.js), the game's 3D view (tools/view3d.js: dist/view3d.js, which names the build) and the balance page
// (tools/balance.js: balance.html, read from the code; tools/catalog.js: catalog.html, read from the code).
// It refuses a name that is not a date and letters, and the build already stamped. Anything else that still names the old build (a comment, say) is listed, not changed:
// a find-and-replace over the whole page used to rewrite such comments too, so they named the wrong build.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), wr = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fail = m => { console.error('stamp: ' + m); process.exit(1); };

const next = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}[a-z]+$/.test(next || '')) { console.error('usage: node tools/stamp.js <yyyy-mm-dd><letters>, e.g. 2026-11-10b'); process.exit(2); }
const cfg = rd('js/config.js'), cm = cfg.match(/^const BUILD_VERSION = "([^"]+)";/m);
if (!cm) fail('js/config.js has no `const BUILD_VERSION = "...";` line');
const old = cm[1];
if (old === next) fail('the build is already ' + next);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, mo, d] = next.slice(0, 10).split('-').map(Number);
if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) fail('not a date: ' + next.slice(0, 10));
const when = d + ' ' + MONTHS[mo - 1] + ' ' + y;

// game.html: the cache-busters and the page's own build
let g = rd('game.html');
const tagRe = new RegExp('\\?v=' + esc(old) + '(?=["\'&#])', 'g'), tags = (g.match(tagRe) || []).length;
if (!tags) fail('game.html has no ?v=' + old);
g = g.replace(tagRe, '?v=' + next);
const pbRe = new RegExp('(window\\.__PAGE_BUILD = ")' + esc(old) + '(";)');
if (!pbRe.test(g)) fail('game.html has no window.__PAGE_BUILD = "' + old + '";');
g = g.replace(pbRe, '$1' + next + '$2');

// bible.html: its BUILD_VERSION number and the footer
let b = rd('bible.html');
const bvOld = '<span class="n" data-k="BUILD_VERSION">' + old + '</span>';
if (b.indexOf(bvOld) < 0) fail('bible.html has no BUILD_VERSION number reading ' + old);
b = b.split(bvOld).join('<span class="n" data-k="BUILD_VERSION">' + next + '</span>');
const footRe = new RegExp('written against build ' + esc(old) + ' \\([^)]*\\)');
if (!footRe.test(b)) fail('bible.html\'s footer does not say "written against build ' + old + ' (…)"');
b = b.replace(footRe, 'written against build ' + next + ' (' + when + ')');

// index.html (the home page, build 2026-11-15e): every build number marked data-build (its readouts), when it has any
let ix = rd('index.html'); const ixOld = ' data-build>' + old + '<', ixN = ix.split(ixOld).length - 1;
if (ixN) ix = ix.split(ixOld).join(' data-build>' + next + '<');
wr('game.html', g); wr('js/config.js', cfg.replace(cm[0], 'const BUILD_VERSION = "' + next + '";')); wr('bible.html', b); if (ixN) wr('index.html', ix);
console.log('stamped ' + next + ' (was ' + old + '): game.html ' + tags + ' cache-busters and __PAGE_BUILD, js/config.js BUILD_VERSION, bible.html its number and footer (' + when + ')' + (ixN ? ', index.html ' + ixN + ' build number' + (ixN > 1 ? 's' : '') : ''));

// the pictures (tools/images.js; build 2026-11-11c): a changed picture's WebP copy and fingerprint, js/imgmap.js and game.html's image preloads; then the players' page and its one script
// (tools/bundle.js; build 2026-11-11b), made again from game.html and js/*.js, so they name this build and hold this code
require('./images.js').write({ log: m => console.log('  ' + m) }).then(im => {
    console.log('pictures: ' + im.stale.length + ' changed, ' + im.converted.length + ' converted to WebP' + (im.magick ? '' : ' (ImageMagick not found: a changed picture loads as its PNG)') + '; js/imgmap.js and game.html\'s preloads written');
    const bd = require('./bundle.js').write(); console.log('bundled ' + bd.files.length + ' scripts into dist/conduit.js and wrote play.html (build ' + bd.build + ')' + (bd.stripped ? '' : ': TypeScript not found, the scripts went in with their comments'));
    const v3 = require('./view3d.js').write(); console.log('the 3D view: ' + v3.files.length + ' sources into dist/view3d.js (build ' + v3.version + ', docs/VIEW-3D.md)');   // (build 2026-11-16a: it names the build, so it is made again too)
    // what still names the old build in the page or config: listed for a person to look at, not changed (the Bible's prose names past builds on purpose: "since build …")
    const left = [];
    for (const f of ['game.html', 'js/config.js']) rd(f).split('\n').forEach((line, i) => { if (line.indexOf(old) >= 0) left.push('  ' + f + ':' + (i + 1) + '  ' + line.trim().slice(0, 140)); });
    if (left.length) console.log('still naming ' + old + ' (not changed):\n' + left.join('\n'));
    // the balance page (tools/balance.js; build 2026-11-13q): it names the build and reads the code, so it is made again too
    return require('./balance.js').make().then(html => { wr('balance.html', html); console.log('balance.html written'); })
        .then(() => require('./catalog.js').make()).then(c => { wr('catalog.html', c.html); console.log('catalog.html written (' + c.D.entries.length + ' entries; docs/CATALOG.md)'); });   // the catalog (tools/catalog.js; build 2026-11-17ey): it names the build and reads the code
}).catch(e => fail(e.message));
