// THE INFO TAB ON EVERY CARD (js/unitinfo.js).
//
// REPORTED: "I would like an info tab for each of the followers and their different attacks and jobs", "on each card". Every roster card and every Clone
// Bay card has an INFO button: ATTACKS / JOBS / STATS, read off the game's own constants. JOBS is the squad's: in the squad, holding a room, or
// standing where it was told (nobody works: the work crew was the strip game's). The data builders run against the real scripts with the facility
// up; the overlay and the buttons are driven in the real browser (no browser: it says so and passes).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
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

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    ok(run('facilityPlay === true'), 'fixture: the page did not boot the facility');
    run(`gameState.running = true; facilityBlackoutSet(false); followers.length = 0; actors = actors.filter(a => !a.isFollower); for (const k in followerByElement) followerByElement[k].length = 0;
         globalThis.__mk = (el, role, lv, evo) => { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.role = role; f.level = lv; f.evolved = evo || null; if (evo) energyFill(f); if (evo && !energyElementOk(el)) { f.element = el; f.testChamber = true; f.energy = [el, el, el]; } return f; };   /* (WATER, not found yet: its cards as the test chamber gives them, js/energy.js) */   // (an evolved one with its energy slots full of its element: its second attack and Ultimate open, js/energy.js)`);
    const sec = (info, tab, h) => info[tab].find(s => s.h.indexOf(h) === 0);
    const rowOf = (s, k) => (s.rows.find(r => r[0] === k) || [])[1];

    console.log('\nTHE DATA');
    check('an evolved follower: its attack style, its signature move read off the constants, and its element ultimate (named as the game names it)', () => {
        const i = JSON.parse(run(`JSON.stringify(followerInfo(__mk('electric', 'sniper', 14, 'thunderhead')))`));
        ok(/ATTACK STYLE · MAGE/.test(i.attacks[0].h), 'style ' + i.attacks[0].h); const m = sec(i, 'attacks', 'ALTERNATE');
        same(m.h, 'ALTERNATE · STATIC VORTEX', 'move (2026-11-07: an alternate it can be locked on)'); same(rowOf(m, 'REACH'), run('VORTEX_RANGE') + ' tiles', 'reach'); same(rowOf(m, 'DAMAGE'), run('VORTEX_MULT') + '× power every ' + run('VORTEX_TICK / 60') + ' s', 'damage'); same(rowOf(m, 'WIND-UP'), run('moveWindupFrames("static_vortex") / 60') + ' s', 'wind-up');   // (the Thunderhead's move since the follower combat redesign; ARC VOLLEY stays with the Reaver)
        const sh = sec(i, 'attacks', 'MAIN ATTACK'); same(sh && sh.h, 'MAIN ATTACK · CHAIN LIGHTNING', 'its everyday shot, named'); ok(/within 2.5 tiles/.test(rowOf(sh, 'JUMPS')), 'the jumps: ' + rowOf(sh, 'JUMPS'));
        const u = run('followerUltimate(__mk("electric", "sniper", 14, "thunderhead")).name'); ok(sec(i, 'attacks', 'ULTIMATE · ' + u.toUpperCase()), 'no ultimate named ' + u + ': ' + i.attacks.map(s => s.h));   // (its own since 2026-11-07: THUNDERSTORM)
    });
    check('an unevolved follower says what it evolves into, at what level, and what that form does', () => {
        const i = JSON.parse(run(`JSON.stringify(followerInfo(__mk('fire', 'brawler', 3)))`)), m = sec(i, 'attacks', 'SIGNATURE');
        ok(/Evolves at level 8 into the QUILLSTONE/.test(m.note), m.note);   // (level 8 with an energy card since build 2026-11-09s) ok(m.rows.length >= 3, 'no move rows');
    });
    check('JOBS is the squad\'s: a member is IN THE SQUAD, a follower holding a room says which; nobody works (a clone\'s, that it fought beside you, went with the clones, 2026-12-11)', () => {
        run(`followers.length = 0; actors = actors.filter(a => !a.isFollower); for (const k in followerByElement) followerByElement[k].length = 0; globalThis.__m = __mk('electric', 'brawler', 3); globalThis.__h = __mk('fire', 'brawler', 3); partySync(false); partyPost(__h, partyRoomOf(__h), true);`);
        const m = JSON.parse(run(`JSON.stringify(followerInfo(__m))`)), h = JSON.parse(run(`JSON.stringify(followerInfo(__h))`));
        same(rowOf(sec(m, 'jobs', 'RIGHT NOW'), 'STANCE'), 'IN THE SQUAD, FOLLOWING YOU', 'a member');
        same(rowOf(sec(h, 'jobs', 'RIGHT NOW'), 'STANCE'), 'HOLDING THE ' + run('partyRoomName(__h.post).toUpperCase()'), 'a follower holding a room');
        ok(!m.jobs.some(s => /WORK|JOB BONUS/.test(s.h)) && !h.jobs.some(s => /WORK|JOB BONUS/.test(s.h)), 'a WORK section: nobody works');
        ok(!/WORK_INFO|WORKER_MOVE_INFO|workerElements/.test(rd('js/unitinfo.js')), 'the work crew\'s info tables are back');
        run('partyCall(__h, true)');
    });
    check('EVERY form in the game has its move described (a new evolution cannot ship without an info entry)', () => {
        const miss = JSON.parse(run(`JSON.stringify(Object.values(EVOLUTIONS).filter(e => e.move && typeof MOVE_INFO[e.move] !== 'function').map(e => e.id + ':' + e.move))`));
        same(miss.length, 0, 'forms without an info entry: ' + miss.join(', '));
    });
    check('every follower has a second attack (build 2026-11-07ss): BASH before it evolves; a form its own (the new technicians\' had BASH until build 2026-11-09c: the Igloo Skater\'s SKATE CHARGE); its INFO shows it with its ATTACK choice, and says what it evolves into', () => {
        const r = JSON.parse(run(`(function(){ spawnFollowerAtCrystal('ice'); const f = followers[followers.length - 1]; f.role = 'camper'; f.level = 5;
            const pick = () => { const i = followerInfo(f); return { sig: i.attacks.find(s => /^SIGNATURE/.test(s.h)) || null, alts: i.attacks.filter(s => /^ALTERNATE/.test(s.h)).map(s => s.h), choice: (i.attacks.find(s => s.h === 'ATTACK') || { choices: [] }).choices.map(c => c.label) }; };
            const before = pick(); f.evolved = 'igloo'; f._moltAt = -1e9; const after = pick();
            followers.splice(followers.indexOf(f), 1); actors = actors.filter(a => a !== f); return JSON.stringify({ before, after }); })()`));
        ok(r.before.sig && /into the IGLOO SKATER/.test(r.before.sig.note) && /with the move SKATE CHARGE/.test(r.before.sig.note) && !/undefined/.test(r.before.sig.note), 'before: ' + JSON.stringify(r.before.sig));
        same(r.before.alts.join(), 'ALTERNATE · BASH', 'before: its alternates'); same(r.before.choice.join(), 'NORMAL ATTACK,BASH,BOTH · BASH', 'before: its ATTACK choice');
        same(r.after.sig, null, 'after: a SIGNATURE section'); same(r.after.alts.join(), 'ALTERNATE · SKATE CHARGE', 'after: its alternates'); same(r.after.choice.join(), 'NORMAL ATTACK,SKATE CHARGE,BOTH · SKATE CHARGE', 'after: its ATTACK choice');
    });
    check('the Ultimates are each evolved form\'s own (build 2026-11-09b): every form with one has it described on its card under its own name; an unevolved follower\'s card shows none, of any element; a form without one of its own shows ULTIMATE · NOT DESIGNED YET (none today: the Electro Skink was, until build 2026-11-09c; checked with its entry taken away); a retired form shows none (not flagged)', () => {
        const forms = JSON.parse(run(`JSON.stringify(Object.keys(FORM_ULTIMATES).filter(id => EVOLUTIONS[id]).map(id => { const E = EVOLUTIONS[id], f = __mk(E.element, E.role, 14, id), i = unitInfo(f); followers.pop(); actors = actors.filter(a => a !== f); const u = FORM_ULTIMATES[id];
            return [id, !!u.desc, i.attacks.some(s => s.h === 'ULTIMATE · ' + u.name.toUpperCase())]; }))`));
        ok(forms.length >= 20, 'forms with an Ultimate: ' + forms.length);
        const bad = forms.filter(f => !f[1] || !f[2]); same(bad.map(f => f[0]).join(), '', 'a form whose Ultimate the card does not describe');
        const egg = JSON.parse(run(`JSON.stringify(ELEMENTS.map(e => { const f = __mk(e.id, 'brawler', 5); const i = unitInfo(f); followers.pop(); actors = actors.filter(a => a !== f); return e.id + ':' + i.attacks.filter(s => /^ULTIMATE/.test(s.h)).length; }))`));
        same(egg.filter(x => !/:0$/.test(x)).join(), '', 'an unevolved follower\'s card showing an ultimate');
        const sk = JSON.parse(run(`(function(){ const keep = FORM_ULTIMATES.electroskink; delete FORM_ULTIMATES.electroskink; try { const f = __mk('electric', 'brawler', 14, 'electroskink'); const i = unitInfo(f); followers.pop(); actors = actors.filter(a => a !== f); return JSON.stringify(i.attacks.filter(s => /^ULTIMATE/.test(s.h)).map(s => s.h)); } finally { FORM_ULTIMATES.electroskink = keep; } })()`));
        same(sk.join(), 'ULTIMATE · NOT DESIGNED YET', 'a form without one of its own');
        const now = JSON.parse(run(`(function(){ const f = __mk('electric', 'brawler', 14, 'electroskink'); const i = unitInfo(f); followers.pop(); actors = actors.filter(a => a !== f); const g = __mk('electric', 'brawler', 14, 'manta'); const j = unitInfo(g); followers.pop(); actors = actors.filter(a => a !== g); return JSON.stringify([i.attacks.filter(s => /^ULTIMATE/.test(s.h)).map(s => s.h).join(), j.attacks.filter(s => /^ULTIMATE/.test(s.h)).length]); })()`));
        same(now.join('|'), 'ULTIMATE · LIGHTNING CIRCUIT|0', 'the Electro Skink\'s card now, and a retired form\'s');
        same(run('typeof ELEMENT_ULTIMATES'), 'undefined', 'the element Ultimates\' descriptions are gone');
    });
    check('stats: vitals, base stats with the personality, traits with their descriptions', () => {
        const i = JSON.parse(run(`JSON.stringify(followerInfo(__mk('ice', 'brawler', 5)))`)); ok(sec(i, 'stats', 'VITALS') && sec(i, 'stats', 'BASE STATS') && !sec(i, 'stats', 'TRAITS'), 'sections (no TRAITS: the traits and the perks are gone, builds 2026-11-14e and f) ' + i.stats.map(s => s.h));
    });
    check('the vitals say its XP in this level and how far it is from evolving (js/levels.js xpProgress); an evolved follower has no EVOLVES row', () => {
        const rows = ev => { const i = JSON.parse(run(`(function(){ const f = __mk('ice', 'brawler', 5); f.level = 7; f.xp = xpForLevel(7) + 85; ${ev || ''} return JSON.stringify(followerInfo(f)); })()`)); return sec(i, 'stats', 'VITALS').rows; };
        const a = rows(), b = rows("f.evolved = 'seeper';");
        same(a.map(r => r[0]).join(), 'LEVEL,XP,EVOLVES,HEALTH,POWER,SPEED,ACCURACY,INTELLIGENCE,ORIGIN,HP STAT', 'the rows (ORIGIN and HP STAT: its birth and what deaths cost it, js/breeding.js, js/vital.js)'); same(a[1][1], '85 / 169 XP', 'XP'); same(a[2][1], 'AT LV 8 · 1 LEVEL · 84 XP TO GO', 'EVOLVES');
        same(b.map(r => r[0]).join(), 'LEVEL,XP,HEALTH,POWER,SPEED,ACCURACY,INTELLIGENCE,ORIGIN,HP STAT', 'an evolved follower'); same(b[1][1], '85 / 169 XP', 'it still levels');
    });

    console.log('\nTHE CARDS (real browser)');
    check('the buttons are wired on the roster card, the carousel\'s name and the phone roster card (source; the Clone Bay\'s went with it, 2026-12-11)', () => {
        ok(/cc-info[\s\S]{0,200}unitInfoOpen\(r\.unit\)/.test(rd('js/commandcenter.js')) && /_ccClick\(name, \(\) => \{ const f = _ccFocus; if \(f && f !== CC_YOU && typeof unitInfoOpen === "function"\) unitInfoOpen\(f\)/.test(rd('js/commandcenter.js')), 'Command Center'); ok(/"INFO"[\s\S]{0,260}unitInfoOpen\(r\.f\)/.test(rd('js/radialmenu.js')), 'phone roster');
    });
    check('the living creature (2026-12-24): the pop-out starts the 3D stage over the picture, close stops it, no view/model leaves the picture (source)', () => {
        const ui = rd('js/unitinfo.js');
        ok(/_uiLiveStart\(artWrap, info\)/.test(ui) && /VIEW3D\.view\.indexStage/.test(ui) && /evolvedDef\(a\)/.test(ui) && /hdEggSheet\(a\)/.test(ui), 'stage start/model id');
        ok(/function unitInfoClose\(\) \{ _uiLiveStop\(\);/.test(ui) && /cancelAnimationFrame/.test(ui) && /stage\.close\(\)/.test(ui), 'close stops the loop and lets the stage go');
        ok(/indexStage\(cv\) \{ return view3dIndexStage/.test(rd('view3d/gameview.js')) && /'view3d\/indexstage\.js'/.test(rd('tools/view3d.js')), 'the 3D view carries the stage');
        ok(/\.ui-live/.test(rd('game.html')) && /\.ui-artwrap/.test(rd('game.html')), 'stage frame CSS');
        const st = rd('view3d/indexstage.js');   // straight on, flat grounded (the owner, 2026-12-24: the Rotshard turned to the side/diagonal)
        ok(/face: 0\b/.test(st) && /body\.wrap\.rotation\.set\(0, STAGE\.face, 0\)/.test(st) && /body\.wrap\.position\.y = 0/.test(st), 'no side turn, no roll, no bob off the pedestal');
        ok(!/ground\(x\)/.test(st) && /M\.rotWash/.test(st), 'its own flat base (pool/rubble) stands on the pedestal; the additive wash stays hidden');
        ok(/id === 'rotshard'/.test(st) && /body\.upright\.rotation\.set\(0, 0, 0\)/.test(st), 'the Rotshard held upright in its index');
    });
    const bin = findChromium();
    if (!bin) console.log('  (no Chromium here: skipped)');
    else {
        const SCRIPT = `<script>window.addEventListener('load', function(){ setTimeout(async function(){
          var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
          try {
          if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart(); await wait(300);
          gameState.running = true; shardCount = 900;
          out.squad = partyMembers().length;
          ccOpen(); await wait(400);
          var cards = document.querySelectorAll('#ccGrid .cc-card:not(.cc-rtile)'), btns = document.querySelectorAll('#ccGrid .cc-card:not(.cc-rtile) .cc-info'); out.cards = cards.length; out.infos = btns.length; out.carousel = ccCarousel();
          var sel0 = selectedUnits.size, foc0 = ccFocusUnit(); btns[0].click(); await wait(100);
          out.open = !!document.getElementById('unitInfo'); out.selectedByInfo = selectedUnits.size !== sel0; out.focusedByInfo = ccFocusUnit() !== foc0;
          out.tabs = Array.prototype.map.call(document.querySelectorAll('#unitInfo .ui-tab'), function(t){ return t.textContent; });
          out.title = document.querySelector('#unitInfo .ui-title').textContent; out.secs = document.querySelectorAll('#unitInfo .ui-sec').length;
          out.openTab = document.querySelector('#unitInfo .ui-tab.on').textContent;
          out.chips = document.querySelectorAll('#unitInfo .ui-chip').length; out.atkChips = document.querySelectorAll('#unitInfo .ui-atkchip').length;
          var uiBody = document.querySelector('#unitInfo .ui-body'), uiWrap = document.querySelector('#unitInfo .ui-scrollwrap');
          out.scrollArrows = document.querySelectorAll('#unitInfo .ui-scroll-arrow').length;
          out.scrollbarWidth = getComputedStyle(uiBody).scrollbarWidth; out.touchAction = getComputedStyle(uiBody).touchAction;
          out.overviewOverflow = uiBody.scrollHeight > uiBody.clientHeight + 2;
          out.scrollAtTop = uiWrap.className;
          document.querySelector('#unitInfo .ui-scroll-arrow.down').click(); await wait(450);
          out.scrolledByArrow = uiBody.scrollTop; out.scrollAfterDown = uiWrap.className;
          uiBody.scrollTop = 0; await wait(50);
          out.artW = document.querySelector('#unitInfo .ui-art').getBoundingClientRect().width;
          document.querySelector('#unitInfo .ui-tab[data-tab="attacks"]').click(); out.atkThumbs = document.querySelectorAll('#unitInfo .ui-sec.ui-atk .ui-shape').length;
          document.querySelector('#unitInfo .ui-tab[data-tab="passive"]').click(); out.passiveH = document.querySelector('#unitInfo .ui-h').textContent;
          document.querySelector('#unitInfo .ui-tab[data-tab="stats"]').click(); out.jobsH = document.querySelector('#unitInfo .ui-h').textContent; out.jobsV = document.querySelector('#unitInfo .ui-v').textContent;
          out.statsHasVitals = Array.prototype.some.call(document.querySelectorAll('#unitInfo .ui-h'), function(h){ return /VITALS/.test(h.textContent); });
          document.querySelectorAll('#unitInfo .ui-flip')[1].click(); out.flipTab = document.querySelector('#unitInfo .ui-tab.on').textContent;
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' })); out.keyTab = document.querySelector('#unitInfo .ui-tab.on').textContent;
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); out.closedByEsc = !document.getElementById('unitInfo');
          if (!ccOpenTab) { ccOpen(); await wait(300); btns = document.querySelectorAll('#ccGrid .cc-card:not(.cc-rtile) .cc-info'); }
          btns[1].click(); await wait(50); document.getElementById('unitInfo').click(); out.closedByOutside = !document.getElementById('unitInfo');
          btns[1].click(); await wait(50); document.querySelector('#unitInfo .ui-close').click(); out.closedByX = !document.getElementById('unitInfo'); out.reopenTab = (btns[2].click(), document.querySelector('#unitInfo .ui-tab.on').textContent); unitInfoClose();
          var pic = document.querySelector('#ccGrid .cc-card:not(.cc-rtile) .cc-thumb'); pic.click(); await wait(50); out.picOpen = !!document.getElementById('unitInfo'); out.picTabs = Array.prototype.map.call(document.querySelectorAll('#unitInfo .ui-tab'), function(t){ return t.textContent; }); unitInfoClose();
          // the creature in view: its INFO a tap on its name on the card in the middle (the owner, 2026-12-12, "Tap the name"; no INFO button in the settings column)
          out.sideBtn = Array.prototype.some.call(document.querySelectorAll('#ccSide .cc-btn'), function(b){ var l = b.querySelector('.cc-bl'); return l && /INFO/.test(l.textContent); });
          var inf = document.querySelector('#ccFocus .cf-name.tap');
          out.sideInfo = !!inf; if (inf) { inf.click(); await wait(50); out.sideOpen = !!document.getElementById('unitInfo'); out.sideTitle = document.querySelector('#unitInfo .ui-title').textContent; out.focusName = unitTypeLabel(ccFocusUnit()); unitInfoClose(); }
          ccClose();
          } catch (e) { out.err = String(e && e.stack || e); }
          var pre = document.createElement('pre'); pre.id = '__ui'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
        }, 1500); });</script></body>`;
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-')), file = path.join(dir, 'game.html');
        fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
        let dom = '';
        try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1100,760', '--virtual-time-budget=14000', '--dump-dom', require('./domstub.js').testPage('file://' + file)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 90000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e.stdout || '').toString(); }
        try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
        const m = dom.match(/<pre id="__ui">([\s\S]*?)<\/pre>/), r = m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : null;
        check('the instrument ran', () => { ok(r, 'the probe produced nothing'); same(r.err, undefined, 'the probe threw'); });
        if (r && !r.err) {
            check('THE ASK: every roster card has an INFO button, and it opens the info without selecting the card (or putting it in view)', () => { same(r.carousel, true, 'a tablet shows the carousel'); ok(r.cards >= 3, 'cards ' + r.cards); same(r.infos, r.cards, 'a card has no INFO'); same(r.open, true, 'did not open'); same(r.selectedByInfo, false, 'it selected the card'); same(r.focusedByInfo, false, 'it put the card in view'); });
            check('the glass pop-out (2026-12-23): OVERVIEW / ATTACKS / PASSIVE / STATS index, opens OVERVIEW with chips, attack pictures, big picture; shape pictures on ATTACKS; PASSIVE own page; STATS keeps JOBS+VITALS; flip and arrow key turn pages', () => { same(r.tabs.join(), 'OVERVIEW,ATTACKS,PASSIVE,STATS', 'index'); same(r.openTab, 'OVERVIEW', 'opens'); ok(r.title.length > 3, 'title'); ok(r.chips >= 3, 'chips ' + r.chips); ok(r.atkChips >= 1, 'attack pictures ' + r.atkChips); ok(r.artW >= 180, 'picture width ' + r.artW); ok(r.atkThumbs >= 1, 'shape pictures ' + r.atkThumbs); ok(/^PASSIVE/.test(r.passiveH), 'passive ' + r.passiveH); same(r.jobsH, 'RIGHT NOW', 'jobs in stats'); ok(/IN THE SQUAD|HOLDING/.test(r.jobsV), 'jobs value ' + r.jobsV); same(r.statsHasVitals, true, 'vitals'); same(r.flipTab, 'OVERVIEW', 'flip wraps'); same(r.keyTab, 'STATS', 'arrow key'); });
            check('no native scrollbar, big grey scroll arrows top and bottom (2026-12-24): finger-drag stays (touch-action pan-y), down arrow tap-scrolls, end arrows dim by class', () => { same(r.scrollArrows, 2, 'two arrows'); same(r.scrollbarWidth, 'none', 'native bar hidden'); same(r.touchAction, 'pan-y', 'finger drag'); ok(r.overviewOverflow, 'overview overflows in the test viewport'); ok(/scrollable/.test(r.scrollAtTop) && /can-down/.test(r.scrollAtTop) && !/can-up/.test(r.scrollAtTop), 'at top: down lit, up dim ' + r.scrollAtTop); ok(r.scrolledByArrow > 40, 'arrow scrolled ' + r.scrolledByArrow); ok(/can-up/.test(r.scrollAfterDown), 'after scrolling: up lit ' + r.scrollAfterDown); });
            check('Escape, outside tap and X close it; opens on OVERVIEW; roster picture tap opens same pop-out with its index (2026-12-23)', () => { same(r.closedByEsc, true, 'esc'); same(r.closedByOutside, true, 'outside'); same(r.closedByX, true, 'x'); same(r.reopenTab, 'OVERVIEW', 'tab'); same(r.picOpen, true, 'picture tap'); same((r.picTabs || []).join(), 'OVERVIEW,ATTACKS,PASSIVE,STATS', 'same index'); });
            check('the creature in view opens its INFO with a tap on its name (2026-12-12; no INFO button in the settings column)', () => { same(r.sideBtn, false, 'an INFO button in the settings'); same(r.sideInfo, true, 'the name is not marked as a tap'); same(r.sideOpen, true, 'did not open'); same(r.sideTitle, r.focusName, 'not the creature in view'); });
        }
    }
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
