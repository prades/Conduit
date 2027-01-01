// THE 3D CARDS AND THE FOLLOWERS' BACKDROPS (js/cardart.js, js/cardsui.js _cdSlab, js/commandcenter.js, js/party.js, js/squadfly.js, js/unitinfo.js, js/radialmenu.js, game.html "THE 3D CARDS").
// ASKED (the owner, 2026-11-01, on the design canvas "Conduit 3D card concepts"): "a cooler looking card system that has actual cards that look 3D ... the card itself is kind of like tilted a little bit on an axis ... the text
// might be a raised hologram, but all the stuff from the concept should still show like the rarity chips and the slanted style, italicized, bold"; a subtle texture for each element under a gradient; "change the ice texture a
// lot ... more like the mage texture", "the electric texture should be switched with the technician texture"; "the backgrounds for the creature or the follower evolutions and followers in general have this background as
// well ... mixed. So we have the fire and the brawler background mixed together"; then "Make an update to implement this style".
// The sandbox checks the tables and the pictures (every element and class has a texture, ids that never clash in a mix, the class textures in currentColor so a tint reaches them, the same drawing on every load, the
// crystal's four faces and the cube's three), and which class each card and each follower gets. Chromium checks the real page: the cards' parts and states, a tilt with no 3D edge to go wrong, buttons a tap reaches,
// every picture an image the browser can draw, and the backdrop on each follower card (the roster's strip, the card in view, the squad's slots, the card on the fly, the INFO, a phone's roster).
// THE FOLLOWING UPDATE'S PART 2 (build 2026-11-06d) gave a species card its species' texture and an evolved form's backdrop its species' layer: this suite follows them where they meet its checks (the ids across every
// texture, a species card's class, a backdrop's class name); tests/speciesart.js checks the species looks, the emblems and the enemy card's row themselves.
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): on the hexagon floor the CARDS sheet has no SHOP tab (the shop opens from the
// Card Shop's counter: tests/market.js), so this suite's real page opens it there (cardShopOpen) and finds REDEEM A CODE on the CARDS sheet; until then it ran on the old floor, the way back,
// for the tab. The panels are the same code.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const FLAT_MAKERS = (M => Object.keys(M).filter(m => M[m].flat))(new Function(rd('js/cardmakers.js') + '\n;return CARD_MAKERS')());   // (the makers whose cards have no product: NEWPEAK)

let failures = 0;
function group(n) { console.log('\n' + n); }
async function check(name, fn) { try { await fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}

// The real page in the facility: six followers of six element and class mixes (three in the squad, two evolved), the roster, the squad's slots, the card on the fly, the INFO; then the CARDS screen with every card (?cards=all).
const SCRIPT = `<script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  var $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var art = function(el){ return el ? (Array.prototype.slice.call(el.classList).filter(function(c){ return /^ca[tgci]-/.test(c); }).join(' ')) : null; };
  var tex = function(el){ return el ? getComputedStyle(el).getPropertyValue('--tex').trim().slice(0, 30) : ''; };
  var want = function(f){ var sp = f.evolved && EQUIP_FORM_SUBCLASS[f.evolved]; return 'cat-f-' + f.element + '-' + ({ brawler: 'brawler', sniper: 'mage', camper: 'technician', hybrid: 'brawler' })[f.role] + (sp ? '-' + sp : ''); };   // (an evolved form of a species has its species' layer too: Part 2)
  var hit = function(el){ var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); };
  var load = function(url){ return new Promise(function(res){ var im = new Image(); im.onload = function(){ res([im.naturalWidth, im.naturalHeight]); }; im.onerror = function(){ res(null); }; im.src = url; }); };
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart(); await wait(300);
    gameState.running = true; crystalMenuOpen = false; if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    shardCount = 5000; for (var i = followers.length; i < 6; i++) recruitFollower(); partyTick(); await wait(60);
    var mixes = [['fire', 'brawler', 'quillstone'], ['ice', 'sniper', null], ['core', 'camper', 'hammerslug'], ['toxic', 'hybrid', null], ['flux', 'sniper', null], ['electric', 'camper', 'hovershell']];
    followers.slice(0, 6).forEach(function(f, i){ var m = mixes[i]; f.element = m[0]; f.role = m[1]; f.evolved = m[2] || undefined; if (m[2]) f.level = 12; _applyFollowerLevel(f, true); });
    partyTick(); partyBarRender(true); await wait(60);
    out.size = { w: innerWidth, corners: hudCorners() };
    // THE SQUAD'S SLOTS on the bar: each member's mix, an open slot none
    out.bar = $$('#squadBar .sb-slot').map(function(el){ return { art: art(el), want: el._unit ? want(el._unit) : '', open: el.classList.contains('empty'), tex: tex(el) }; });
    // THE CARD ON THE FLY (a tablet's corners)
    if (hudCorners()) { $$('#squadBar .sb-slot')[0].dispatchEvent(new MouseEvent('click', { bubbles: true })); $$('#squadBar .sb-slot')[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));   /* (the first tap picks, the second opens: build 2026-11-13j) */ partyTick(); partyBarRender(true); await wait(60); var fc = $('#squadFly .sf-card'); out.fly = { art: art(fc), want: _sfEls && _sfEls.subject ? want(_sfEls.subject) : '', tex: tex(fc) }; }
    selectedUnits.clear(); partyTick();
    // THE ROSTER: the strip (or a phone's grid), the card in view, the squad box; a re-roll to another element swaps the backdrop
    ccOpen('roster'); await wait(250); var car = ccCarousel(); if (car) { _ccFocus = followers[2]; } ccRender(); await wait(60);
    out.roster = { car: car, cards: $$('#ccGrid .cc-card:not(.cc-rtile)').map(function(el){ return { art: art(el), want: el._unit ? want(el._unit) : '', before: car ? getComputedStyle(el, '::before').backgroundImage.indexOf('data:image/svg+xml') >= 0 : getComputedStyle(el).backgroundImage.indexOf('data:image/svg+xml') >= 0 }; }),
      box: $$('#ccSquadBox .sb-slot').map(function(el){ return { art: art(el), want: el._unit ? want(el._unit) : '' }; }) };
    if (car) { var cf = $('#ccFocus .cf-card'), ca = $('#ccFocus .cf-art'); out.focus = { art: art(cf), want: want(followers[2]), cardBg: getComputedStyle(cf, '::before').backgroundImage.indexOf('data:image/svg+xml') >= 0, artBg: getComputedStyle(ca).backgroundImage.indexOf('data:image/svg+xml') >= 0 }; }
    var f0 = followers[0]; f0.element = 'toxic'; ccRender(); await wait(60); var c0 = $$('#ccGrid .cc-card').filter(function(el){ return el._unit === f0; })[0];
    out.reroll = { art: art(c0), want: want(f0), wasGone: !!c0 && !c0.classList.contains('cat-f-fire-brawler') }; f0.element = 'fire'; ccRender(); await wait(30);
    ccClose(); await wait(30);
    // THE INFO: a follower's picture on its backdrop
    unitInfoOpen(followers[1]); await wait(60); var ua = $('#unitInfo .ui-art'); out.info = { art: art(ua), want: want(followers[1]), framed: getComputedStyle(ua).borderTopWidth, bg: getComputedStyle(ua).backgroundImage.indexOf('data:image/svg+xml') >= 0 }; unitInfoClose();
    // A PHONE's roster (its radial menu's cards)
    if (!hudCorners() && typeof radialToggle === 'function') { radialToggle(true); radialPick('roster'); await wait(80); out.radial = $$('#radialPanel .rp-card:not(.rp-open)').slice(0, 6).map(function(el){ return art(el); }); radialToggle(false); }
    // THE CARDS SCREEN (?cards=all: every card, the test cards with them, all in the hand); a pack's cards (found) are on it too (and the market's shelf until the card shop's stage 2)
    equipFound = []; equipPackLast = null; for (var s = 1; s < 30 && !(equipPackLast && equipPackLast.dupes.length); s++) equipPackOpen(s); cardsOpen(); await wait(300);
    // the cards on the sheet (build l): the CARDS menu's stage, shown for one card of each kind picked on the rail; the SHOP's (the last pack under its box, the shelf); a pack's reveal
    var click = function(el){ if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    var measureCards = function(sel){ return $$(sel || '#cardsRoot .cd-card:not(.cd-empty)').map(measureCard); }, pickMini = async function(n){ var m = $$('#cardsRoot .cd-rail .cd-mini').filter(function(x){ return x.querySelector('.cd-mn').textContent === n; })[0]; if (m) { click(m); await wait(60); } return !!m; };
    var measureCard = function(el){
      // (the flat card face since step 3 of the readability plan, the owner, 2026-12-07, "A: Flat": js/cardface.js; the texture behind its symbol and the species' emblem on its kind line kept from the 3D cards)
      var fc = el.querySelector('.cd-art > .fc-card'), nmEl = el.querySelector('.fc-name'), nm = nmEl ? nmEl.textContent : null, c = Object.values(equipCards()).filter(function(x){ return nm && x.name === nm; })[0], fa = el.querySelector('.fc-art'), band = el.querySelector('.fc-band');
      var enGem = el.querySelector('.fc-card.ly-energy > .fc-art > img.fc-prod'), enMo = el.querySelector('.fc-card > .cd-en > .ew-w > .ew-mo'), elMatch = (el.className.match(/\\bel-([a-z]+)\\b/) || [, null])[1];   // (its world and its 3D gem: js/energygem.js)
      var elFromName = ((nm || '').match(/^(FIRE|ELECTRIC|ICE|FLUX|CORE|TOXIC|BLOOM|WATER|GROUND|ROCK|METAL)(?:\\s+ENERGY)?$/i) || [,''])[1].toLowerCase().replace('bloom', 'blossom');   // (\\b and \\s: this is in a template string)
      return { energy: el.classList.contains('en'), enLayer: !!el.querySelector('.fc-card.ly-energy > .fc-face'), enPic: (function(){ var x = el.querySelector('.fc-card.ly-energy > .fc-face'); return x ? getComputedStyle(x).backgroundImage : ''; })(), enSeen: !!enGem && getComputedStyle(enGem.parentNode).display !== 'none' && enGem.offsetWidth > 0, enWorld: Array.prototype.map.call(el.querySelectorAll('.fc-card > .cd-en > .ew-w > *'), function(x){ return x.className; }).join('|'), enGemSrc: enGem ? enGem.getAttribute('src') : '', enAnim: [enGem, enMo].map(function(x){ return x ? getComputedStyle(x).animationName : ''; }).join(' '), enState: [enGem, enMo].map(function(x){ return x ? getComputedStyle(x).animationPlayState : ''; }).join(' '), crystal: fa ? getComputedStyle(fa).display : '', enCls: el.classList.contains('en'), enEl: elMatch, cardEl: (c && c.el) ? c.el : (elFromName || null),
        name: nm, kind: c ? c.kind : null, match: c ? c.match : null, aura: c && c.aura ? c.aura.el : null, face: !!fc, parts: ['.fc-face', '.fc-art', '.fc-kind', '.fc-band', '.fc-name', '.fc-who', '.fc-fx', '.fc-foot', '.fc-frame'].filter(function(s){ return !el.querySelector(s); }),
        names: el.querySelectorAll('.fc-name').length, kinds: el.querySelectorAll('.fc-kind').length, texts: el.querySelectorAll('.fc-fx').length, bands: el.querySelectorAll('.fc-band').length, flat: fc ? getComputedStyle(fc).transform : '', perspective: getComputedStyle(el.querySelector('.cd-art')).perspective,
        tex: art(fa), texBg: fa ? getComputedStyle(fa).backgroundImage.indexOf('data:image/svg+xml') >= 0 : false, sym: !!el.querySelector('.fc-art .fc-sym > svg'), maker: (((el.querySelector('.fc-card.mk') || {}).className || '').match(/mk-(\\w+)/) || [])[1] || '', good: (function (i) { return i ? i.getAttribute('src') : ''; })(el.querySelector('.fc-art img')), rar: el.querySelectorAll('.fc-rar i.on').length, state: ((band && band.querySelector('small')) || {}).textContent || '', cls: el.className,
        btns: Array.prototype.slice.call(el.closest('.cd-stage') ? document.querySelectorAll('#cardsRoot .cd-info .cd-btn') : el.querySelectorAll(':scope > .cd-btn')).map(function(b){ b.scrollIntoView({ block: 'center' }); return hit(b); }) };   // (the collection's card on its stage has its buttons beside it, with its labels)
    };
    out.cards = measureCards();   // the stage's card as the sheet opens (the rarest first: a Crystalline CLASS card)
    var picks = ['TEST · PLAYER A', 'TEST · SPINE-LEGGED', 'EMBER PLATING', 'SPARE PARTS KIT']; out.picked = [];   // a PLAYER, a SUBCLASS, an ELEMENT card and a Technician's CLASS card (a Mage's AURA till they were cut, 2026-12-21), each on the stage
    for (var pi = 0; pi < picks.length; pi++) { if (await pickMini(picks[pi])) { out.picked.push(picks[pi]); out.cards = out.cards.concat(measureCards()); } }
    out.slabs = $$('#cardsRoot .cd-slab').length;   // (no tilted slab on the cards screens since step 3 of the readability plan; the battle's fan keeps it till step 4)
    var body = $('#cardsRoot .cd-body'); out.overflow = { sw: body.scrollWidth, cw: body.clientWidth };
    if (cardShopHere()) { cardsClose(); _cdShopTab = 'packs'; cardShopOpen(); await wait(200); } else { click($$('#cardsRoot .cd-tab').filter(function(b){ return b.textContent.indexOf('SHOP') === 0; })[0]); await wait(200); }   // (on the hexagon floor the shop is the Card Shop's counter's sheet: the CARDS sheet has no SHOP there, 2026-12-12)
    out.shopCards = measureCards().length; out.cards = out.cards.concat(measureCards()); body = $('#cardsRoot .cd-body'); out.overflowShop = { sw: body.scrollWidth, cw: body.clientWidth };
    _cdReveal = { pack: equipPackLast.pack, ids: equipPackLast.ids.slice(), fresh: equipPackLast.fresh.slice(), energy: (equipPackLast.energy || []).slice() }; cardsRender(true); await wait(200);   // a pack's reveal: its cards are cards too (its two and, since build 2026-11-09s, its two energy cards)
    var rc = measureCards('#cardsRoot .cr-overlay .cd-card'); out.revealCards = rc.length; out.cards = out.cards.concat(rc);
    out.under = $$('#cardsRoot .cd-card.en').filter(function(x){ return !x.closest('.cr-overlay'); }).map(function(x){ return ['.ew-gem', '.ew-mo', '.ew-bo'].map(function(s){ var n = x.querySelector('.cd-en ' + s); return n ? getComputedStyle(n).animationPlayState : '-'; }).join(' '); });   // (the SHOP's energy cards, under the reveal) _cdReveal = null; cardsRender(true); await wait(60);
    out.enGems = await Promise.all($$('#cardsRoot .fc-card.ly-energy > .fc-face').map(function(x){ return new Promise(function(r){ var m = /url\\("?([^")]+)/.exec(getComputedStyle(x).backgroundImage), i = new Image(); i.onload = i.onerror = function(){ r([i.src, i.naturalWidth]); }; setTimeout(function(){ r([i.src, 0]); }, 4000); i.src = m ? m[1] : ''; }); }));   // (every energy card's artwork is a picture that loads)
    // every picture is one the browser can draw (the nine card faces, the eighteen backdrops, the crystal in each colour and the cube)
    var urls = []; ['fire', 'electric', 'ice', 'flux', 'core', 'toxic', 'brawler', 'mage', 'technician', 'spinelegged', 'mollusk', 'elemental', 'drone', 'jelly'].forEach(function(k){ urls.push(['c:' + k, cardArtUrl('c:' + k, function(){ return cardArtFaceSvg(k); })]); });
    ['fire', 'electric', 'ice', 'flux', 'core', 'toxic'].forEach(function(e){ ['brawler', 'mage', 'technician'].forEach(function(c){ urls.push(['f:' + e + ':' + c, cardArtUrl('f:' + e + ':' + c, function(){ return cardArtMixSvg(e, c); })]); }); urls.push(['gem:' + e, 'data:image/svg+xml,' + encodeURIComponent(cardArtGemSvg(cardArtElementColour(e)))]); });
    urls.push(['cube', 'data:image/svg+xml,' + encodeURIComponent(cardArtCubeSvg('#8fe3ff'))]);
    out.css = { sheet: !!$('#cardArtCss'), rules: ($('#cardArtCss') || { textContent: '' }).textContent.split('\\n').filter(Boolean).length };   // (by now the roster and the CARDS screen have asked for theirs)
    out.images = []; for (var u = 0; u < urls.length; u++) out.images.push([urls[u][0], await load(urls[u][1])]);
    out.errs = (window.__errs || []).slice(0, 4);
  } catch (e) { out.err = String(e && e.stack || e); }
  var pre = document.createElement('pre'); pre.id = '__ca'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2500); });</script></body>`;
function measure(w, h) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ca-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/"><script>window.__errs = []; window.addEventListener("error", function(e){ window.__errs.push(String(e.message)); });</script>').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=40000', '--dump-dom', require('./domstub.js').testPage('file://' + file + '?cards=all')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 180000 }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ca">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));

    group('THE TEXTURES: one for each element and each class, drawn the same on every load');
    await check('every element of the game has a texture, and every class (a follower\'s role) has one: brawler impact cracks, mage facets, technician circuit traces', () => {
        same(J('CARD_ART_ELEMENTS.slice().sort().join()'), J('ELEMENTS.filter(e => !e.none && !e.nocard).map(e => e.id).sort().join()'), 'the elements (NO ELEMENT has no texture: no element, no colour, build 2026-11-09s; WATER\'s since stage 4, docs/WATER-LINE.md; GROUND\'s comes with its cards, `nocard` till then: docs/GROUND-LINE.md §5 stage 4)');
        same(J('CARD_ART_CLASSES.join()'), 'brawler,mage,technician', 'the classes');
        for (const k of J('CARD_ART_ELEMENTS.concat(CARD_ART_CLASSES)')) ok(J(`cardArtTexture(${JSON.stringify(k)}).length`) > 300, k + ' has no drawing');
        same(J('[cardArtClassOfRole("brawler"), cardArtClassOfRole("sniper"), cardArtClassOfRole("camper"), cardArtClassOfRole("hybrid"), cardArtClassOfRole("boss")].join()'), 'brawler,mage,technician,brawler,', 'a role\'s class (sniper is the MAGE, camper the TECHNICIAN, a hybrid a brawler)');
        for (const r of J('FOLLOWER_TYPE_ORDER')) ok(J(`cardArtClassOfRole(${JSON.stringify(r)})`), 'the follower type ' + r + ' has no class texture');
    });
    await check('the textures the owner named are what they draw: fire flames (paths with the flame gradients), toxic bubbles (circles), flux a vortex (spiral paths), core hexagons (a hex pattern), ice cut ice (many triangles with glints), electric lightning (polylines), and the classes', () => {
        const t = k => J(`cardArtTexture(${JSON.stringify(k)})`);
        ok(/url\(#fgR\)/.test(t('fire')) && (t('fire').match(/<path d="M/g) || []).length >= 30, 'fire is not flames');
        ok((t('toxic').match(/<circle/g) || []).length >= 30, 'toxic is not bubbles');
        ok(/id="caVa0"/.test(t('flux')) && /<use href="#caVa1"/.test(t('flux')), 'flux is not a vortex');
        ok(/<pattern id="hexp"/.test(t('core')), 'core is not hexagons');
        ok((t('ice').match(/<polygon/g) || []).length >= 100 && /M0 -8L1\.2/.test(t('ice')), 'ice is not cut ice with glints');
        ok((t('electric').match(/<polyline/g) || []).length >= 7, 'electric is not lightning');
        ok((t('brawler').match(/<polyline/g) || []).length >= 9 && /filter="url\(#bb4\)"/.test(t('brawler')), 'the brawler is not an impact');
        ok((t('mage').match(/<polygon/g) || []).length === 15, 'the mage is not facets');
        ok((t('technician').match(/<use href="#caTr"/g) || []).length === 30, 'the technician is not circuit traces');
    });
    await check('the class textures are drawn in currentColor only, so a follower\'s tint (or a class card\'s colour) reaches every line of them', () => {
        for (const k of ['brawler', 'mage', 'technician']) { const t = J(`cardArtTexture(${JSON.stringify(k)})`); ok(/currentColor/.test(t), k + ' has no currentColor'); ok(!/#[0-9a-f]{3,6}\b/i.test(t.replace(/href="#\w+"|url\(#\w+\)/g, '')), k + ' has a colour of its own: ' + (t.match(/#[0-9a-f]{3,6}\b/i) || [])[0]); }
    });
    await check('no two textures use the same id, so any element\'s, any class\'s and any species\' share a document (a follower\'s backdrop) without one taking another\'s gradient or pattern', () => {
        const seen = {};
        for (const k of J('CARD_ART_ELEMENTS.concat(CARD_ART_CLASSES, CARD_ART_SPECIES)')) for (const m of J(`cardArtTexture(${JSON.stringify(k)})`).match(/id="[^"]+"/g) || []) { ok(!seen[m] || seen[m] === k, m + ' is in ' + seen[m] + ' and ' + k); seen[m] = k; }
        ok(Object.keys(seen).length >= 30, 'too few ids: ' + Object.keys(seen).length);
    });
    await check('the same drawing on every load: the seeded textures (the species\' too) come out the same when drawn again, whatever was drawn before them', () => {
        const all = 'CARD_ART_ELEMENTS.concat(CARD_ART_CLASSES, CARD_ART_SPECIES)', a = J(all + '.map(cardArtTexture)');
        run('for (const k in _caTexMemo) delete _caTexMemo[k];');
        same(J(all + '.slice().reverse().map(cardArtTexture).reverse()').join('|'), a.join('|'), 'a second drawing, in the other order');
    });

    group('THE PICTURES: an equip card\'s face, a follower\'s backdrop, the crystal and the cube');
    await check('an equip card\'s face is its texture on the 300 x 420 box (a class card\'s in the class colour); a follower\'s backdrop is a 300 x 175 band of its element\'s texture with its class\'s over it, in the element\'s colour taken half way to white, at 80%', () => {
        const f = J('cardArtFaceSvg("fire")'), m = J('cardArtFaceSvg("mage")'), x = J('cardArtMixSvg("ice", "brawler")');
        ok(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]* width="300" height="420" viewBox="0 0 300 420"/.test(f), 'the face box: ' + f.slice(0, 160));
        ok(m.indexOf('<g color="' + J('CARD_ART.classCol') + '">') > 0, 'a class card\'s texture is not in the class colour');
        ok(/width="300" height="175" viewBox="0 0 300 175"/.test(x), 'the backdrop band: ' + x.slice(0, 200));
        ok(x.indexOf('viewBox="0 ' + J('CARD_ART.band.ice') + ' 300 175"') > 0 && x.indexOf('viewBox="0 ' + J('CARD_ART.band.brawler') + ' 300 175"') > 0, 'each layer is not cropped to its band');
        const tint = J('cardArtMix(cardArtElementColour("ice"), "#ffffff", CARD_ART.tint)');
        ok(x.indexOf('color="' + tint + '" opacity="' + J('CARD_ART.tintAlpha') + '"') > 0, 'the class layer is not ' + tint + ' at ' + J('CARD_ART.tintAlpha'));
        same(J('[CARD_ART.tint, CARD_ART.tintAlpha]').join(), '0.5,0.8', 'the tint');
        same(J('cardArtMixSvg("ice", "nothing")'), '', 'a mix with no class'); same(J('cardArtFaceSvg("plasma")'), '', 'a face with no texture');
    });
    await check('the crystal is an octahedron with four faces toward you, the cube three (its top, its front and its left), each drawn at three quarters of the canvas\'s size round its middle', () => {
        const g = J('cardArtGemSvg("#ff3300")'), c = J('cardArtCubeSvg("#8fe3ff")');
        same((g.match(/<polygon/g) || []).length, 4, 'the crystal\'s faces'); same((c.match(/<polygon/g) || []).length, 3, 'the cube\'s faces');
        for (const s of [g, c]) { const m = s.match(/width="([\d.]+)" height="([\d.]+)" viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/); ok(m, 'no box'); ok(Math.abs(+m[3] + +m[5] / 2) < 0.2 && Math.abs(+m[4] + +m[6] / 2) < 0.2, 'not round its middle: ' + m[0]); ok(Math.abs(+m[1] - +m[5] * 0.75) < 0.2 && Math.abs(+m[2] - +m[6] * 0.75) < 0.2, 'not at three quarters: ' + m[0]); }
        same(J('CARD_ART.objScale'), 0.75, 'the scale');
    });

    group('WHO WEARS WHAT: the classes on the page');
    await check('an ELEMENT card wears its element\'s texture and the crystal in its colour; a CLASS card its class\'s texture and the cube (a Mage\'s aura, the cube in its element\'s colour); a SPECIES card its species\' texture (Part 2); a Player card no texture (none was designed), the crystal in its colour', () => {
        same(J('cardArtFaceClass({ kind: "element", match: "fire" })'), 'cat-c-fire', 'an element card');
        same(J('cardArtFaceClass({ kind: "class", match: "sniper" })'), 'cat-c-mage', 'a mage card'); same(J('cardArtFaceClass({ kind: "class", match: "camper" })'), 'cat-c-technician', 'a technician card'); same(J('cardArtFaceClass({ kind: "class", match: "brawler" })'), 'cat-c-brawler', 'a brawler card');
        same(J('cardArtFaceClass({ kind: "player" })'), '', 'a Player card'); same(J('cardArtFaceClass({ kind: "subclass", match: "drone" })'), 'cat-c-drone', 'a species card'); same(J('cardArtFaceClass({ kind: "subclass", match: "plasma" })'), '', 'a species with no look'); same(J('cardArtFaceClass(null)'), '', 'no card');
        same(J('cardArtObjectClass({ kind: "class" }, "#8fe3ff")'), 'cac-8fe3ff', 'a class card\'s cube');
        same(J('cardArtObjectClass(equipPackCard("tactic:heavy_blow"), "#8fe3ff")'), 'cai-tactic_heavy_blow', 'a tactic card\'s plate: its deck key\'s colon would read as a pseudo-class and lose the rule (build 2026-11-17fx)'); same(J('cardArtFaceClass(EQUIP_CARDS.dynamo) + "|" + _cdKindCol(EQUIP_CARDS.pressure_spur) + "|" + _cdKindCol({ kind: "player" })'), 'cat-c-mage|#8fe3ff|#ffe733', 'a Mage\'s class card, DYNAMO (the Mage\'s texture; the auras were cut, 2026-12-21), an opportunity card (cyan), a Player card (gold)'); same(J('cardArtObjectClass({ kind: "element" }, "#ff3300")'), 'cag-ff3300', 'an element card\'s crystal');
        for (const c of J('Object.values(EQUIP_CARDS).map(c => [c.id, c.kind, c.match])')) if (c[1] === 'element' || c[1] === 'class' || c[1] === 'subclass') ok(J(`cardArtFaceClass(EQUIP_CARDS[${JSON.stringify(c[0])}])`), c[0] + ' has no texture');
    });
    await check('a follower wears its element\'s texture under its class\'s (a hybrid a brawler\'s); something that is not a follower, or one with no element or role, none', () => {
        same(J('cardArtUnitClass({ isFollower: true, element: "fire", role: "brawler" })'), 'cat-f-fire-brawler', 'a fire brawler');
        same(J('cardArtUnitClass({ isFollower: true, element: "ice", role: "sniper" })'), 'cat-f-ice-mage', 'an ice mage');
        same(J('cardArtUnitClass({ isFollower: true, element: "core", role: "camper" })'), 'cat-f-core-technician', 'a core technician');
        same(J('cardArtUnitClass({ isFollower: true, element: "toxic", role: "hybrid" })'), 'cat-f-toxic-brawler', 'a hybrid');
        same(J('cardArtUnitClass({ element: "ice", role: "sniper" })'), '', 'not a follower');
        same(J('cardArtUnitClass({ isFollower: true, element: "plasma", role: "sniper" })'), '', 'no such element'); same(J('cardArtUnitClass({ isFollower: true, element: "ice" })'), '', 'no role');
        for (const e of J('CARD_ART_ELEMENTS')) for (const r of ['brawler', 'sniper', 'camper']) ok(J(`cardArtUnitClass({ isFollower: true, element: ${JSON.stringify(e)}, role: ${JSON.stringify(r)} })`), e + ' ' + r);
    });
    await check('a card updated in place swaps its art class only when it changes (the old one off, the new one on), one per slot, and "" takes it off', () => {
        run(`globalThis.__el = { _log: [], classList: { add(c) { __el._log.push('+' + c); }, remove(c) { __el._log.push('-' + c); } } };
            cardArtMark(__el, 'cat-f-fire-brawler'); cardArtMark(__el, 'cat-f-fire-brawler'); cardArtMark(__el, 'cag-ff3300', 'gem'); cardArtMark(__el, 'cat-f-ice-mage'); cardArtMark(__el, '');`);
        same(J('__el._log').join(' '), '+cat-f-fire-brawler +cag-ff3300 -cat-f-fire-brawler +cat-f-ice-mage -cat-f-ice-mage', 'the swaps');
        run('cardArtMark(null, "x"); cardArtMark({}, "x");');   // (nothing to mark: no error)
    });
    await check('the data: URLs are made once each and carry the SVG escaped (a quote in one would end the CSS url())', () => {
        const u = J('cardArtUrl("c:fire", () => cardArtFaceSvg("fire"))');
        ok(u.indexOf('data:image/svg+xml,') === 0 && u.indexOf('"') < 0 && u.indexOf('%3Csvg') > 0, 'the url: ' + u.slice(0, 60));
        same(J('cardArtUrl("c:fire", () => "")'), u, 'made again');
    });

    group('THE CARD ITEMS (js/cardart.js CARD_ITEMS; design/cards: each card\'s own 3D object in place of the crystal; EMBER PLATING approved in build 2026-11-01j, Pack 1\'s other seventeen baked in build k and approved in build n: "Yes push the card art for everyone")');
    await check('each item is approved on its own, and all of Pack 1\'s eighteen are: each shows its baked picture without any flag; a baked piece not approved shows only with ?cardart=items (none waits now: every baked item is approved, build 2026-11-07v; the Brawler\'s three skipped); a card with none baked keeps its crystal, flag or not (docs/ART-PROCESS.md)', () => {
        const url = id => J('imgSrc("img/cards/' + id + '.png")'), all = J('CARD_ITEMS.ids'), bands = ['kindling_band', 'spore_band', 'ionic_band', 'chill_band', 'phase_band', 'lodestone_band'], sigils = ['hearth_sigil', 'miasma_sigil', 'voltaic_sigil', 'glacial_sigil', 'warp_sigil', 'keystone_sigil'], crowns = ['inferno_crown', 'pestilence_crown', 'tempest_crown', 'winter_crown', 'eclipse_crown', 'monolith_crown'], crust = ['chitin_scale', 'barnacle_bracer', 'pincer_clamp', 'tide_shell'], moll = ['mantle_gel', 'nacre_pearl', 'siphon_slime', 'regrowth_sac'], elem = ['raw_shard', 'focusing_prism', 'attuned_core', 'storm_heart'], drone = ['servo_oil', 'gyro_stabilizer', 'hunter_optics', 'overclock_chip'], jelly = ['gel_membrane', 'stinger_tendril', 'nematocyst', 'amorphous_body'], tech = ['spare_parts_kit', 'capacitor_bank', 'field_multitool', 'double_cell'], ids = all, pack1 = ids.filter(id => [bands, sigils, crowns, crust, moll, elem, drone, jelly, tech].every(l => l.indexOf(id) < 0));
        same(J('CARD_ITEMS.approved.slice().sort().join()'), ids.slice().sort().join(), 'what is approved: every baked item'); ok(J('CARD_ITEMS.approved.every(function(id){ return CARD_ITEMS.ids.indexOf(id) >= 0; })'), 'an approved item that is not baked');
        same(pack1.slice().sort().join(), J('Object.values(EQUIP_CARDS).filter(function(c){ return c.pack === "pack1" && c.kind === "element" && c.match !== "blossom" && c.match !== "water" && c.id !== "special_pickup"; }).map(function(c){ return c.id; }).sort().join()'), 'the baked items are Pack 1\'s eighteen (BLOOM\'s three, build 2026-11-09a, have no baked item yet: they keep the crystal; nor have the WARDS, build 2026-11-17ju, nor WATER\'s two, 2026-12-21; nor SPECIAL PICKUP, ELSEWHERE\'s gear, 2026-12-29, whose picture is its maker\'s: img/goods)');
        same(J('["sap_vein", "nectar_heart", "dewburst"].filter(function(id){ return CARD_ITEMS.ids.indexOf(id) >= 0 || !!cardArtItemUrl(EQUIP_CARDS[id]); }).length'), 0, 'a BLOOM card with an item it has not got');
        same(J('CARD_ITEMS.ids.filter(function(id){ return CARD_ITEMS.approved.indexOf(id) < 0; })').length, 0, 'on preview: none');
        same(J('cardArtItemUrl(EQUIP_CARDS.double_cell)'), url('double_cell'), 'DOUBLE CELL, approved, without the flag');
        same(J('["pressure_spur", "faultline_talon", "rupture_fang"].filter(function(id){ return CARD_ITEMS.ids.indexOf(id) >= 0; }).length'), 0, 'the Brawler\'s three have no item (the owner: "just skip these items")');
        same(JSON.stringify(J(JSON.stringify(ids) + '.map(function(id){ return cardArtItemUrl(EQUIP_CARDS[id]); })')), JSON.stringify(ids.map(url)), 'without a flag: every approved piece');
        same(J('cardArtItemUrl(EQUIP_CARDS.pressure_spur)'), '', 'a card with no item (the Brawler\'s, skipped by the owner)');
        run("CARD_ITEMS.approved = CARD_ITEMS.approved.filter(function(id){ return id !== 'venom_gland'; })");   // (the preview's rule, with one piece taken off the approved list for the moment)
        same(J('cardArtItemUrl(EQUIP_CARDS.venom_gland)'), '', 'a piece not approved shows without the flag');
        run("location.search = '?cardart=items'");
        same(J('cardArtItemUrl(EQUIP_CARDS.double_cell)'), url('double_cell'), 'DOUBLE CELL with the flag too');
        same(J('[cardArtItemUrl(EQUIP_CARDS.venom_gland), cardArtItemUrl(EQUIP_CARDS.ember_plating), cardArtItemUrl(EQUIP_CARDS.pressure_spur)]').join('|'), url('venom_gland') + '|' + url('ember_plating') + '|', 'with the flag: the piece not approved, the approved ones still on, an unbaked card still its crystal');
        run("location.search = ''; CARD_ITEMS.approved.push('venom_gland')");
    });
    await check('every item on the list has its model (design/cards/models/<id>.js, registering ITEMS.<id>) and its baked picture (img/cards/<id>.png, a PNG), and is a real card', () => {
        for (const id of J('CARD_ITEMS.ids')) {
            ok(J('!!EQUIP_CARDS[' + JSON.stringify(id) + ']'), id + ' is not a card'); const model = path.join(ROOT, 'design', 'cards', 'models', id + '.js'), png = path.join(ROOT, 'img', 'cards', id + '.png');
            ok(fs.existsSync(model) && new RegExp('ITEMS\\.' + id + ' = ').test(fs.readFileSync(model, 'utf8')), id + ': no model'); ok(fs.existsSync(png) && fs.readFileSync(png).slice(1, 4).toString() === 'PNG', id + ': no picture');
        }
    });
    await check('on a card the item takes the crystal\'s place, stands in front of the tilted card and rises past its top, hovering; on the collection\'s stage it is blown up', () => {
        const html = rd('game.html'), ui = rd('js/cardsui.js');
        ok(/:is\(#cardsRoot, #cardPick, #cbFan(?:, #cbPile)?(?:, #nrRoot)?(?:, #cardEquip)?\) \.cd-card\.itemed \.cd-gem \{ display: none; \}/.test(html), 'the crystal stays under the item'); ok(/:is\(#cardsRoot, #cardPick, #cbFan(?:, #cbPile)?(?:, #nrRoot)?(?:, #cardEquip)?\) \.cd-item \{[^}]*top: -16px[^}]*animation: cdHover/.test(html), 'the item does not rise past the top (16 px since build l: it was too big), hovering');
        ok(/#cardsRoot \.cd-stage \.cd-item \{[^}]*cdBlowItem/.test(html), 'the stage does not blow it up'); ok(/cardArtItemUrl\(c\)/.test(ui) && /"cd-item"/.test(ui), 'the card does not ask for its item');
    });

    group('THE PAGE');
    await check('game.html loads js/cardart.js after js/cards.js and before the screens that use it, the boot check knows it, and the cards\' CSS has the tilt, the texture under a veil, the hologram and its shadow, and the backdrops on every follower card', () => {
        const html = rd('game.html'), order = scriptOrder();
        ok(order.indexOf('js/cardart.js') > order.indexOf('js/cards.js') && order.indexOf('js/cardart.js') < order.indexOf('js/cardsui.js') && order.indexOf('js/cardart.js') < order.indexOf('js/commandcenter.js') && order.indexOf('js/cardart.js') < order.indexOf('js/party.js'), 'the order');
        ok(/"js\/cardart\.js": "CARD_ART"/.test(html), 'the boot check');
        ok(/:is\(#cardsRoot, #cardPick, #cbFan(?:, #cbPile)?(?:, #nrRoot)?(?:, #cardEquip)?\) \.cd-slab \{[^}]*transform: rotateX\(6deg\) rotateY\(-16deg\)/.test(html), 'the tilt'); ok(!/#cardsRoot \.cd-side/.test(html), 'a 3D edge is back (Chrome draws it wrong under the list\'s scrolling)');
        ok(/:is\(#cardsRoot, #cardPick, #cbFan(?:, #cbPile)?(?:, #nrRoot)?(?:, #cardEquip)?\) \.cd-tex \{[^}]*linear-gradient\(180deg[^}]*var\(--tex, none\)/.test(html), 'the texture under its veil'); ok(/:is\(#cardsRoot, #cardPick, #cbFan(?:, #cbPile)?(?:, #nrRoot)?(?:, #cardEquip)?\) \.cd-holo\.ghost \{[^}]*blur/.test(html), 'the hologram\'s shadow');
        for (const sel of ['#ccRoot .cc-card {', '#ccRoot.carousel #ccGrid .cc-card::before', '#ccRoot.carousel .cf-card::before', '#ccRoot.carousel .cf-art {', ':is(#squadBar, #ccSquadBox) .sb-slot {', '#ccRoot.carousel #ccSquadBox .sb-slot::before', 'body.corners #squadBar .sb-slot::before', '#squadFly .sf-card::before', '#radialPanel .rp-card {'])
            ok(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^}]*var\\(--tex, none\\)').test(html), sel + ' has no backdrop');
        ok(/#unitInfo \.ui-art\[class\*="cat-f-"\] \{[^}]*var\(--tex\)/.test(html), 'the INFO\'s picture has no backdrop');
    });

    const bin = findChromium();
    for (const [w, h, label] of [[1180, 820, 'a tablet (1180 x 820)'], [390, 740, 'a phone (390 x 740)']]) {
        group('IN CHROMIUM: ' + label);
        if (!bin) { console.log('  skip (no Chromium)'); continue; }
        const T = measure(w, h);
        await check('it ran', () => { ok(T, 'no result'); ok(!T.err, T.err); same((T.errs || []).length, 0, 'page errors: ' + JSON.stringify(T.errs)); });
        if (!T || T.err) continue;
        await check('every picture is one the browser can draw: the fourteen card faces (300 x 420: the elements\', the classes\' and the species\'), the eighteen backdrops (300 x 175), the crystal in six colours and the cube', () => {
            same(T.images.length, 39, 'pictures'); for (const [k, s] of T.images) { ok(s && s[0] > 0 && s[1] > 0, k + ' did not load'); if (/^c:/.test(k)) same(s.join('x'), '300x420', k); if (/^f:/.test(k)) same(s.join('x'), '300x175', k); }
            ok(T.css.sheet && T.css.rules >= 10, 'the page has no art classes: ' + JSON.stringify(T.css));
        });
        await check('THE CARDS (the stage\'s, for a card of each kind; the SHOP\'s; a pack\'s reveal): each the flat card face (step 3 of the readability plan, the owner, 2026-12-07, "A: Flat": no tilt, no perspective, no slab) with its art, kind, type band, name, who, effect, foot and frame; one name, kind, band and effect each', () => {
            same(T.picked.join('|'), 'TEST · PLAYER A|TEST · SPINE-LEGGED|EMBER PLATING|SPARE PARTS KIT', 'the cards picked on the rail'); ok(T.shopCards >= 4, 'the SHOP\'s cards: ' + T.shopCards); same(T.revealCards, 8, 'the reveal\'s cards (its four and its four energy cards since step 5 of the Instinct battles)'); ok(T.cards.length >= 12, 'cards: ' + T.cards.length);
            same(T.slabs, 0, 'a tilted slab on the cards screens');
            for (const c of T.cards) { ok(c.face, c.name + ' has no face'); same(c.parts.join(), '', c.name + ' lacks'); same([c.names, c.kinds, c.bands, c.texts].join(), '1,1,1,1', c.name + '\'s name, kind, band and effect'); same(c.flat, 'none', c.name + ' is tilted'); same(c.perspective, 'none', c.name + ' is under a perspective'); }
        });
        await check('AN ENERGY CARD\'S ARTWORK (2026-12-28, docs/CARD-MAKERS.md §4f, the owner: "they need to have actual artwork", in place of the baked gem on its company\'s frame): every energy card is its company\'s own picture of its element, in the ENERGY layout, no gem over it, and carries an el-<element> class to match; no other card does; every picture loads', async () => {
            const en = T.cards.filter(c => c.energy), other = T.cards.filter(c => !c.energy);
            ok(en.length >= 2, 'no energy cards measured: ' + en.length);
            for (const c of en) {
                ok(c.enLayer && c.enCls && !c.enSeen, c.name + '\'s frame, and no gem: ' + JSON.stringify([c.enLayer, c.enCls, c.enSeen]));
                ok(['fire', 'ice', 'electric', 'flux', 'core', 'toxic', 'blossom', 'water', 'ground', 'rock', 'metal'].includes(c.cardEl), c.name + '\'s element is not read from its name: ' + c.cardEl);
                same(c.enEl, c.cardEl, c.name + ' has no el-' + c.cardEl + ' class (reads "' + c.enEl + '")');
                ok(new RegExp('img/goods/frame-[a-z0-9]+-energy-' + c.cardEl + '\\.webp\\?v=[0-9a-f]{8}').test(c.enPic), c.name + '\'s picture is not its element\'s: ' + c.enPic);
                same(c.enWorld, '', c.name + ' has the old moving world under its frame');
            }
            for (const c of other) { ok(!c.enLayer && !c.enCls, c.name + ' (not an energy card) has an energy layer'); ok(c.crystal !== 'none', c.name + ' lost its symbol box'); }
            ok(T.enGems.length >= 2 && T.enGems.every(g => g[1] > 0), 'an energy card\'s picture does not load: ' + JSON.stringify(T.enGems));
        });
        await check('every card of the game shows its maker\'s product in its maker\'s frame (js/cardmakers.js, 2026-12-25; the element, class and species textures it had till then are not under it); a Player card (out for now) and a test card have no maker: the plain face, a Player card with its symbol', () => {
            for (const c of T.cards) {
                if (c.energy) continue;   // (an energy card's world is its picture: the check above)
                // (since build 2026-11-17fk every equip card shows its symbol, js/cardicons.js; the owner, 2026-12-04, "update all the artwork"; a test card has none)
                const plain = c.kind === 'player' || /^TEST /.test(c.name || ''); same(!!c.maker, !plain, c.name + ' (' + c.kind + ')\'s maker'); const flat = FLAT_MAKERS.indexOf(c.maker) >= 0; same(!!c.good, !plain && !flat, c.name + '\'s product: ' + c.good);   // (NEWPEAK's cards have none: its flat pyramid, docs/CARD-MAKERS.md §2c)
                if (c.maker) { same(c.tex, '', c.name + '\'s old texture'); ok(flat || /^img\/goods\/\w+\.webp\?v=[0-9a-f]{8}$/.test(c.good), c.name + '\'s product: ' + c.good); } else if (!/^TEST /.test(c.name || '')) ok(c.sym, c.name + ' has no symbol');
            }
            ok(T.cards.some(c => c.kind === 'element') && T.cards.some(c => c.kind === 'class' && !c.aura) && T.cards.some(c => c.kind === 'player') && T.cards.some(c => c.kind === 'subclass'), 'not every kind was shown');
        });
        await check('its state is written in its type band (IN YOUR HAND, FOUND THIS RUN, LOCKED, or nothing), its rarity is lit on its face (1 to 6; an energy card has none), and its buttons are under it (beside it, for the collection\'s card on its stage) where a tap reaches them', () => {
            const st = { hand: 'IN YOUR HAND', found: 'FOUND THIS RUN', locked: 'LOCKED' };
            for (const c of T.cards) {
                const k = Object.keys(st).find(s => (' ' + c.cls + ' ').indexOf(' ' + s + ' ') >= 0); same(c.state, k ? st[k] : '', c.name + ' (' + c.cls + ')');
                if (c.energy) same(c.rar, 0, c.name + '\'s rarity'); else ok(c.rar >= 1 && c.rar <= 6, c.name + '\'s rarity: ' + c.rar);
                for (const b of c.btns) ok(b, c.name + ': a button a tap does not reach');
            }
            ok(T.cards.some(c => c.btns.length), 'no buttons were checked'); ok(T.overflow.sw <= T.overflow.cw + 1, 'the sheet scrolls sideways: ' + JSON.stringify(T.overflow)); ok(T.overflowShop.sw <= T.overflowShop.cw + 1, 'the SHOP scrolls sideways: ' + JSON.stringify(T.overflowShop));
        });
        await check('THE FOLLOWERS: each squad slot wears its member\'s backdrop (an open slot none), with a texture in it', () => {
            ok(T.bar.length === 3, 'slots: ' + T.bar.length);
            for (const s of T.bar) { same(s.art, s.open ? '' : s.want, 'a slot'); if (!s.open) ok(/^url\("data:image\/svg/.test(s.tex), 'its --tex: ' + s.tex); }
            ok(T.bar.some(s => !s.open), 'no member');
        });
        await check('the roster\'s cards (' + (w > 900 ? 'the carousel\'s strip' : 'a phone\'s grid') + ') and its squad box wear each follower\'s backdrop' + (w > 900 ? '; the card in view behind its numbers and in its picture\'s frame' : '') + '; a re-roll to another element swaps it', () => {
            ok(T.roster.cards.length >= 6, 'cards: ' + T.roster.cards.length);
            for (const c of T.roster.cards) { same(c.art, c.want, 'a roster card'); ok(c.before, 'a roster card\'s background has no texture'); }
            for (const s of T.roster.box) same(s.art, s.want, 'a squad box slot');
            if (T.focus) { same(T.focus.art, T.focus.want, 'the card in view'); ok(T.focus.cardBg && T.focus.artBg, 'the card in view: ' + JSON.stringify(T.focus)); }
            same(T.reroll.art, T.reroll.want, 'after the re-roll'); ok(T.reroll.wasGone, 'the old backdrop stayed on');
        });
        await check('the INFO\'s picture is framed on its backdrop' + (T.fly ? '; the card on the fly wears its member\'s' : '') + (T.radial ? '; a phone\'s roster cards wear theirs' : ''), () => {
            same(T.info.art, T.info.want, 'the INFO'); ok(T.info.bg && T.info.framed === '2px', 'the INFO picture: ' + JSON.stringify(T.info));
            if (T.fly) { same(T.fly.art, T.fly.want, 'the card on the fly'); ok(/^url\("data:image\/svg/.test(T.fly.tex), 'its --tex: ' + T.fly.tex); }
            if (T.radial) { ok(T.radial.length >= 3, 'a phone\'s roster cards: ' + T.radial.length); for (const a of T.radial) ok(/^cat-f-\w+-(brawler|mage|technician)(-(spinelegged|mollusk|elemental|drone|jelly|golem))?$/.test(a), 'a phone roster card: ' + a); }   // (GOLEM, the sixth species since 2026-12-24: the QUILLSTONE here one since 2026-12-25)
        });
    }

    console.log(failures ? `\n${failures} FAILED` : '\nall passed');
    failLoudExit(failures);
})().catch(failLoudCatch);
