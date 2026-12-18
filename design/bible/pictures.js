// node design/bible/pictures.js [rooms] [ui] [map] [cards] [creatures] [forms] [poster] : makes the game bible's pictures (bible.html) from the game itself, into img/bible as WebP.
// With no argument it makes them all. Needs playwright + chromium, and ImageMagick's `convert` (for the WebP).
//   rooms      each room of the facility, powered and lit, the HUD hidden, the squad beside you (1400x900): img/bible/rooms/<id>.webp
//   ui         the screens at an iPad's size (1180x820: the HUD, a member's card, the Command Center, the SQUADS window, the class picker, the pack, the inspection map, the ? guide)
//              and a phone's (390x844: the HUD, the radial menu's ROSTER): img/bible/ui/<id>.webp
//   map        the inspection map alone (img/bible/ui/map.webp), for when the other screens are to be left as they are (`ui` makes it too); pack, the pack alone, the same way
//   cards      the CARDS screen at an iPad's size, its two menus and a pack's reveal (since build 2026-11-01l: cards_sheet, the CARDS menu; cards_shop, the SHOP, taller; cards_reveal), from seeded packs and a seeded shelf,
//              and the roster's YOU (roster_you: the player's card in view, YOUR SLOT 1's list open): img/bible/ui/cards_sheet.webp and the rest
//   creatures  every creature the game draws itself (the player, the egg in each element, six species in six classes), by design/roster-poster/portraits.js, trimmed
//   forms      the evolved forms, cut from their sheets in img/evo (row 0, a three-quarter view, each its own cell size; the ground layer under the four that have one), trimmed
//   poster     the evolution roster poster, by design/roster-poster/poster.js
//   game       THE GAME PLAYERS GET (2026-12-18, the Bible rewritten for the card game): the 3D view with card battles on the hexagon floor, at an iPad's size (1024x768), off the web
//              (?engine=3d&battles=cards&instinct&tutorial=skip): the floor and its HUD (game_floor), the round arena (game_arena), a Carrier's card battle on the battle stage (game_battle),
//              the DECKS menu (game_decks) and the card shop's counter (game_shop): img/bible/game/<id>.webp. It needs WebGL (the software one will do). Since that rewrite the Bible shows only
//              `game`, `forms` and the player and eggs of `creatures`: `rooms`, `ui`, `cards`, `map` and `poster` make pictures of the game as it was, which the page no longer shows
//              (tests/bible.js fails on a picture in img/bible the page does not show).
// The graphics are held at HIGH (the slow-device check would turn them LOW in a headless browser), and a follower is never placed off the floor.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'img/bible'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bible-pics-'));
const EXE = process.env.CHROMIUM_PATH || undefined;
const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
const webp = (src, dst, q, extra) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); execFileSync('convert', [src].concat(extra || [], ['-quality', String(q), dst])); };

// where to stand for each room (tiles): its middle, or the floor nearest to it (the Cold Storage's since its interior moved west, build 2026-11-13a; its intact part since build 2026-11-17h)
const ROOMS = {
  crystal_chamber: [13.5, 19], computer_lab: [30, 15.5], security_room: [44, 16.5], show_room: [51.5, 22], main_hallway: [40, 23.5], experiment_lab: [29.5, 29.5],
  teleport_room_1: [13, 32], teleport_room_2: [52, 36], stair_room: [46, 35], observation_deck: [13, 43.5], arena: [33.5, 50], arena_culvert: [41, 44], arena_grates: [43.5, 51.5],
  catwalks: [53, 51.5], armory: [77.5, 52], cold_storage: [-66, 36.5], cold_annex: [-44, 41], sewers_west: [-44, 111.5], sewers_mid: [-30, 111.5], sewers_east: [-14, 111.5], sewers_cistern: [-4, 110],
};
// the game, opened and powered: graphics HIGH, the blackout over, every relay online, five followers, and a helper that finds the floor nearest to a spot
async function openGame(b, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + ROOT + '/game.html'); await p.waitForTimeout(2500);
  await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart(); await wait(200);
    gameState.running = true; crystalMenuOpen = false; _fp.gfxSaved = 'high'; gfxLow = false; if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false;
    facilityBlackoutSet(false); for (const r of _fp.F.relays) { try { _fp.relays[r.id].online = true; for (const room of r.powers) facilityPower(room, true); } catch (e) {} }
    shardCount = 1200; for (let i = followers.length; i < 5; i++) recruitFollower(); partyTick(); await wait(100);   // (a recruit is RECRUIT_COST, 200)
    window.__near = (x, y) => { const F = _fp.F; if (facilityWalkable(x, y, F)) return [x, y]; for (let d = 0.5; d < 8; d += 0.5) for (let t = 0; t < 16; t++) { const qx = x + Math.cos(t * Math.PI / 8) * d, qy = y + Math.sin(t * Math.PI / 8) * d; if (facilityWalkable(qx, qy, F)) return [qx, qy]; } return [x, y]; };
    window.__stand = (x0, y0) => { const [x, y] = __near(x0, y0); floatingTexts.length = 0; _fp.portalCool = frame + 1e6; player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null;
      partyMembers().forEach((f, i) => { const q = __near(x + 1 + (i % 2), y + 0.6 + i * 0.5); f.x = f.targetX = f.visualX = q[0]; f.y = f.targetY = f.visualY = q[1]; f.fpPath = null; }); return (facilityRoomAt(x, y, _fp.F) || {}).id; };
  });
  return { p, errs };
}

(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  if (on('rooms')) {
    const { p, errs } = await openGame(b, 1400, 900);
    await p.evaluate(() => { const st = document.createElement('style'); st.textContent = 'body > *:not(canvas):not(#gameCanvas) { visibility: hidden !important; }'; document.head.appendChild(st);
      window.drawFacilityNetworkHUD = () => {}; window.facilityDrawObjective = () => {}; window._tgAmmoDraw = () => {}; window.dialogueDraw = () => {}; actors = actors.filter(a => !(a instanceof Predator)); });   // (and no dialogue: the Crystal's lines are drawn on the canvas, at the top left, since build 2026-11-12g)
    const only = (process.env.BIBLE_ROOMS || '').split(',').filter(Boolean);   // (BIBLE_ROOMS=a,b: those rooms only)
    for (const [k, at] of Object.entries(ROOMS)) { if (only.length && !only.includes(k)) continue;
      const room = await p.evaluate(a => __stand(a[0], a[1]), at); await p.waitForTimeout(1100);
      const f = path.join(TMP, k + '.png'); await p.screenshot({ path: f }); webp(f, path.join(OUT, 'rooms', k + '.webp'), 78); console.log('rooms/' + k, room);
    }
    if (errs.length) console.log('page errors', errs.slice(0, 3)); await p.close();
  }
  const shot = async (p, k) => { await p.waitForTimeout(700); const f = path.join(TMP, k + '.png'); await p.screenshot({ path: f }); webp(f, path.join(OUT, 'ui', k + '.webp'), 80); console.log('ui/' + k); };
  if (on('ui')) {
    // the squad by the arena's tanks, a beetle tank locked (it stands still); the squad's XP spread along the way to evolving (the first is in its last level), so the bars have something to show
    const scene = p => p.evaluate(() => { __stand(30, 50); actors = actors.filter(a => !(a instanceof Predator));
      const at = (f, L, k) => { f.evolved = undefined; f.level = L; f.xp = xpForLevel(L) + k * (xpForLevel(L + 1) - xpForLevel(L)); _applyFollowerLevel(f, true); }; partyOrdered().forEach((f, i) => at(f, [9, 7, 5][i] || 7, [0.7, 0.45, 0.1][i] || 0.3)); partyPosted().forEach(f => at(f, 8, 0.4)); const e = spawnCreature({ species: 'beetle', className: 'tank' }), q = __near(player.x + 4, player.y - 1);
      e.x = q[0]; e.y = q[1]; e.state = 'wander'; e.provoked = false; e.moveSpeed = 0; e.baseMoveSpeed = 0; targetSet(e, true); floatingTexts.length = 0; selectedUnits.clear(); partyTick(); mixToolRender(true); });
    let { p } = await openGame(b, 1180, 820); await scene(p);
    await shot(p, 'hud_ipad');
    await p.evaluate(() => { document.querySelectorAll('#squadBar .sb-slot')[0].dispatchEvent(new MouseEvent('click', { bubbles: true })); partyTick(); }); await shot(p, 'hud_card');
    await p.evaluate(() => { selectedUnits.clear(); partyTick(); ccOpen('roster'); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const held = partyPosted()[0]; if (held) _ccFocus = held; ccRender(); }); await shot(p, 'command_center');
    await p.evaluate(() => { ccSquadsOpen = true; ccRender(); }); await shot(p, 'squads_window');
    await p.evaluate(() => { ccSquadsOpen = false; ccClose(); }); await p.waitForTimeout(200);
    await p.evaluate(() => { classPickerOpenNow(); }); await shot(p, 'class_picker');
    await p.evaluate(() => { classPickerOpen = false; for (const [id, k] of [['ammo_pack', 3], ['scrap_metal', 12], ['power_cell', 2], ['fuel_cell', 2], ['toxic_sample', 1]]) invAdd(id, k); invOpen(); _invSel = 'scrap_metal'; }); await shot(p, 'pack');   // (a few items found, so the roster shows lit tiles beside the ??? ones: build 2026-11-09zz)
    await p.evaluate(() => { invPanelOpen = false; facilityInspectToggle(); }); await shot(p, 'map');
    await p.evaluate(() => { facilityInspectToggle(); toggleControlsMenu(); }); await shot(p, 'guide');
    await p.close();
    ({ p } = await openGame(b, 390, 844)); await scene(p);
    await shot(p, 'phone_hud');
    await p.evaluate(() => { radialToggle(true); radialPick('roster'); }); await shot(p, 'phone_roster');
    await p.close();
  }
  if (want.includes('map')) {   // asked for by name only: with no argument the `ui` group has made it
    const { p, errs } = await openGame(b, 1180, 820);
    await p.evaluate(() => { facilityInspectToggle(); }); await shot(p, 'map');
    if (errs.length) console.log('page errors', errs.slice(0, 3)); await p.close();
  }
  if (want.includes('pack')) {   // the pack alone (build 2026-11-13x: the items in 3D, the glossy tiles), as the `ui` group makes it, the other screens left as they are
    const { p, errs } = await openGame(b, 1180, 820);
    await p.evaluate(() => { classPickerOpen = false; for (const [id, k] of [['ammo_pack', 3], ['scrap_metal', 12], ['power_cell', 2], ['fuel_cell', 2], ['toxic_sample', 1]]) invAdd(id, k); invOpen(); _invSel = 'scrap_metal'; }); await shot(p, 'pack');
    if (errs.length) console.log('page errors', errs.slice(0, 3)); await p.close();
  }
  if (on('cards')) {
    // (build 2026-11-01l: two menus) the CARDS menu at an iPad's size (the collection's stage and rail, OWNED, the two cards taken into the run lit gold, one of them on the stage), the SHOP taller (the packs, the
    // last pack's cards with a duplicate among them, the market's shelf), a pack's reveal once its cards are all out (the rarest lit from behind), and the roster's YOU (the player's card, YOUR SLOT 1's list open)
    const { p, errs } = await openGame(b, 1180, 820);
    await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      shardCount = 5000; equipFound = []; equipHand = []; equipPackLast = null;
      for (let seed = 1; seed < 30 && !(equipPackLast && equipPackLast.dupes.length); seed++) equipPackOpen(seed);   // packs until one has a duplicate: the same cards each time
      equipFound.slice(0, 2).forEach(id => { equipUnlock(id); equipHandAdd(id); });                                  // two cards kept for good, and taken into the run (lit gold)
      _cdTab = 'cards'; _cdView = 'owned'; _cdSort = 'rarity'; _cdSel = equipHand[0] || null; cardsOpen(); await wait(400);
    });
    const snap = async (name) => { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); webp(f, path.join(OUT, 'ui', name + '.webp'), 80); console.log('ui/' + name); };
    await p.waitForTimeout(1600); await snap('cards_sheet');
    await p.setViewportSize({ width: 1180, height: 1560 }); await p.evaluate(() => { _cdTab = 'shop'; cardsRender(true); }); await p.waitForTimeout(700); await snap('cards_shop');
    await p.setViewportSize({ width: 1180, height: 820 }); await p.evaluate(() => { _cdReveal = { pack: equipPackLast.pack, ids: equipPackLast.ids.slice(), fresh: equipPackLast.fresh.slice() }; cardsRender(true); });
    await p.waitForTimeout(4400); await snap('cards_reveal');
    await p.evaluate(async () => { _cdReveal = null; cardsClose(); selectedUnits.clear(); ccOpen('roster'); await new Promise(r => setTimeout(r, 300)); ccFocusYou(); _ccDD = 'pslot0'; ccRender(); });
    await p.waitForTimeout(900); await snap('roster_you');
    if (errs.length) console.log('page errors', errs.slice(0, 3)); await p.close();
  }
  await b.close();
  if (on('game')) {
    const g = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
    const p = await g.newPage({ viewport: { width: 1024, height: 768 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    const snap = async (name) => { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); webp(f, path.join(OUT, 'game', name + '.webp'), 80); console.log('game/' + name); };
    await p.goto('file://' + ROOT + '/game.html?dev&engine=3d&battles=cards&instinct&tutorial=skip'); await p.waitForTimeout(12000);
    await p.evaluate(() => { _fp.gfxSaved = 'high'; gfxLow = false; floatingTexts.length = 0; }); await p.waitForTimeout(4000); await snap('game_floor');
    // the round arena, from the bowl's middle; then back where you stood
    const home = await p.evaluate(() => [player.x, player.y]);
    await p.evaluate(() => { const B = (FACILITY_MAP.ramps.find(r => r.id === 'r_arena_bowl') || {}).zone, c = B && B.bowl ? B.bowl.c : [680, 1010], s = facilityScale(), x = c[0] / s, y = c[1] / s;
      floatingTexts.length = 0; _fp.portalCool = frame + 1e6; player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null;
      partyMembers().forEach((f, i) => { f.x = f.targetX = f.visualX = x + 1.5 + i; f.y = f.targetY = f.visualY = y + 1; f.fpPath = null; }); });
    await p.waitForTimeout(9000); await p.evaluate(() => { floatingTexts.length = 0; }); await p.waitForTimeout(1200); await snap('game_arena');
    await p.evaluate(h => { floatingTexts.length = 0; player.x = player.targetX = player.visualX = h[0]; player.y = player.targetY = player.visualY = h[1]; player.fpPath = null; partyMembers().forEach((f, i) => { f.x = f.targetX = f.visualX = h[0] + 1 + i * 0.8; f.y = f.targetY = f.visualY = h[1] + 1; f.fpPath = null; }); }, home); await p.waitForTimeout(5000);
    // the DECKS menu, then the card shop's counter
    await p.evaluate(() => { cardsOpen(); const e = [...document.querySelectorAll('button')].find(e => e.offsetParent && /^DECKS/.test(e.textContent.trim())); if (e) e.click(); }); await p.waitForTimeout(2000);
    await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(e => e.offsetParent && /^EDIT/.test(e.textContent.trim())); if (e) e.click(); }); await p.waitForTimeout(2500); await snap('game_decks');
    await p.evaluate(() => { cardsClose(); shardCount = 1200; cardShopOpen(); }); await p.waitForTimeout(3500); await snap('game_shop');
    await p.evaluate(() => { cardsClose(); }); await p.waitForTimeout(800);
    // a Carrier's match (the Ice Carrier's two forms), on the battle stage
    await p.evaluate(() => { floatingTexts.length = 0; circuitChallenge('carrier_ice', true); });
    for (let i = 0; i < 10; i++) { await p.waitForTimeout(6000); if (await p.evaluate(() => _cb.phase === 'on' && battleStageOn())) break; }
    await p.waitForTimeout(9000); await p.evaluate(() => { floatingTexts.length = 0; }); await p.waitForTimeout(1500); await snap('game_battle');
    if (errs.length) console.log('page errors', errs.slice(0, 3)); await g.close();
  }
  if (on('creatures')) {
    const dir = path.join(TMP, 'portraits');
    execFileSync('node', [path.join(ROOT, 'design/roster-poster/portraits.js'), dir], { stdio: 'inherit' });
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.png'))) webp(path.join(dir, f), path.join(OUT, 'creatures', f.replace('.png', '.webp')), 88, ['-trim', '+repage', '-resize', '220x220>']);
    console.log('creatures: ' + fs.readdirSync(dir).filter(f => f.endsWith('.png')).length);
  }
  if (on('forms')) {
    const vm = require('vm'), ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/evolution.js'), 'utf8') + ';this.__E = EVOLUTIONS;', ctx);
    const ids = Object.values(ctx.__E).filter(e => !e.legacy).map(e => e.id);
    // A CROPPED SHEET (design/evolutions/crop_sheets.js, since build 2026-11-09r) has its cells packed, not on a grid: cell 0 is found in js/evopack.js (where it is in the sheet, and where it goes in its full
    // cell) and put back on a clear full cell, as the game draws it (js/evolution.js evoCellRect). Cutting the sheet's top-left corner, as before, took a jumble of packed cells from a cropped sheet.
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/evopack.js'), 'utf8') + ';this.__P = typeof EVO_PACK !== "undefined" ? EVO_PACK : {};', ctx);
    const only = (process.env.FORMS || '').split(',').filter(Boolean);   // (FORMS=maw: only those forms' pictures are made)
    const cut = (file, C, out) => { const key = 'img/evo/' + path.basename(file), P = ctx.__P[key], [w, h] = execFileSync('identify', ['-format', '%w %h', file]).toString().split(' ').map(Number);
      if (P && P.w === w && P.h === h) { const c = P.cells; execFileSync('convert', ['-size', C + 'x' + C, 'xc:none', '(', file, '-crop', c[2] + 'x' + c[3] + '+' + c[0] + '+' + c[1], '+repage', ')', '-geometry', '+' + c[4] + '+' + c[5], '-composite', out]); }
      else execFileSync('convert', [file, '-crop', C + 'x' + C + '+0+0', '+repage', out]); };
    for (const id of ids) {
      if (only.length && !only.includes(id)) continue;
      const sheet = path.join(ROOT, 'img/evo', id + '.png'), ground = path.join(ROOT, 'img/evo', id + '_g.png'), cell = path.join(TMP, 'form_' + id + '.png'), gcell = path.join(TMP, 'form_' + id + '_g.png');
      const meta = path.join(ROOT, 'img/evo', id + '.json'), C = (fs.existsSync(meta) && JSON.parse(fs.readFileSync(meta, 'utf8')).cell) || 144;   // (its cell: 144 px, or 192 for the Electro Skink and the Little Shrub)
      cut(sheet, C, cell);
      if (fs.existsSync(ground)) { cut(ground, C, gcell); execFileSync('convert', [gcell, cell, '-composite', cell]); }
      webp(cell, path.join(OUT, 'forms', id + '.webp'), 88, ['-trim', '+repage', '-resize', '220x220>']);
    }
    console.log('forms: ' + (only.length ? only.join(',') : ids.length));
  }
  if (on('poster')) {
    const f = path.join(TMP, 'poster.png'); execFileSync('node', [path.join(ROOT, 'design/roster-poster/poster.js'), f], { stdio: 'inherit' });
    webp(f, path.join(OUT, 'poster.webp'), 82, ['-resize', '1800x']); console.log('poster');
  }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
})();
