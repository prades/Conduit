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
process.on('unhandledRejection', () => {});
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
    check('JOBS is the squad\'s: a member is IN THE SQUAD, a follower holding a room says which, a clone fights beside you; nobody works', () => {
        run(`followers.length = 0; actors = actors.filter(a => !a.isFollower); for (const k in followerByElement) followerByElement[k].length = 0; globalThis.__m = __mk('electric', 'brawler', 3); globalThis.__h = __mk('fire', 'brawler', 3); partySync(false); partyPost(__h, partyRoomOf(__h), true);`);
        const m = JSON.parse(run(`JSON.stringify(followerInfo(__m))`)), h = JSON.parse(run(`JSON.stringify(followerInfo(__h))`));
        same(rowOf(sec(m, 'jobs', 'RIGHT NOW'), 'STANCE'), 'IN THE SQUAD, FOLLOWING YOU', 'a member');
        same(rowOf(sec(h, 'jobs', 'RIGHT NOW'), 'STANCE'), 'HOLDING THE ' + run('partyRoomName(__h.post).toUpperCase()'), 'a follower holding a room');
        ok(!m.jobs.some(s => /WORK|JOB BONUS/.test(s.h)) && !h.jobs.some(s => /WORK|JOB BONUS/.test(s.h)), 'a WORK section: nobody works');
        const c = JSON.parse(run(`JSON.stringify(cloneTypeInfo('ant', 'tank'))`)); ok(/fights beside you/.test(sec(c, 'jobs', 'RIGHT NOW').note), 'a clone\'s job: ' + sec(c, 'jobs', 'RIGHT NOW').note);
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
        same(a.map(r => r[0]).join(), 'LEVEL,XP,EVOLVES,HEALTH,POWER,SPEED,ORIGIN,HP STAT', 'the rows (ORIGIN and HP STAT: its birth and what deaths cost it, js/breeding.js, js/vital.js)'); same(a[1][1], '85 / 169 XP', 'XP'); same(a[2][1], 'AT LV 8 · 1 LEVEL · 84 XP TO GO', 'EVOLVES');
        same(b.map(r => r[0]).join(), 'LEVEL,XP,HEALTH,POWER,SPEED,ORIGIN,HP STAT', 'an evolved follower'); same(b[1][1], '85 / 169 XP', 'it still levels');
    });
    check('a clone type: a scorpion striker has the stinger (its damage and rate), an ant scout has no special; its limits and price', () => {
        const s = JSON.parse(run(`JSON.stringify(cloneTypeInfo('scorpion', 'striker'))`)), a = JSON.parse(run(`JSON.stringify(cloneTypeInfo('ant', 'scout'))`));
        const sp = sec(s, 'attacks', 'SPECIAL'); same(sp.h, 'SPECIAL · STINGER', 'special'); same(rowOf(sp, 'DAMAGE'), String(run("Math.round(SPECIES.scorpion.striker.rangeDamage * CLONE_POWER_MULT)")), 'damage (the clone\'s: its species\' times CLONE_POWER_MULT)'); same(sec(a, 'attacks', 'SPECIAL').h, 'SPECIAL', 'ant special');
        same(rowOf(sec(a, 'stats', 'LIMITS'), 'CLONES AT ONCE'), String(run('cloneCap()')), 'the clone cap (the rule\'s: CLASS_RULES.clone)'); same(rowOf(sec(a, 'stats', 'LIMITS'), 'WHO GROWS IT'), 'MUTATOR', 'who grows it'); ok(/shards and \d+ splices/.test(rowOf(sec(a, 'stats', 'LIMITS'), 'COST')), 'the price');
    });
    check('a live clone\'s info is its type\'s, with its own health', () => {
        const r = JSON.parse(run(`JSON.stringify((function(){ const c = makeClone('ant', 'scout', crystal.x, crystal.y); c.health = 7; const i = unitInfo(c); c.dead = true; actors.splice(actors.indexOf(c), 1); return { kind: i.kind, hp: i.stats[0].rows[0] }; })())`));
        same(r.kind, 'clone', 'kind'); ok(/^7 \/ \d+$/.test(r.hp[1]), 'its health: ' + r.hp);
    });

    console.log('\nTHE CARDS (real browser)');
    check('the buttons are wired on the roster card, the carousel\'s settings, the phone roster card and the Clone Bay card (source)', () => {
        ok(/cc-info[\s\S]{0,200}unitInfoOpen\(r\.unit\)/.test(rd('js/commandcenter.js')) && /"INFO ▸"[\s\S]{0,120}unitInfoOpen\(one\)/.test(rd('js/commandcenter.js')), 'Command Center'); ok(/"INFO"[\s\S]{0,260}unitInfoOpen\(r\.f\)/.test(rd('js/radialmenu.js')), 'phone roster');
        ok(/"INFO", UI_ICE[\s\S]{0,300}_ix = ix/.test(rd('js/clone.js')) && /unitInfoOpenType\(opt\.speciesName, opt\.className\)/.test(rd('js/clone.js')), 'Clone Bay');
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
          document.querySelector('#unitInfo .ui-tab[data-tab="jobs"]').click(); out.jobsH = document.querySelector('#unitInfo .ui-h').textContent; out.jobsV = document.querySelector('#unitInfo .ui-v').textContent;
          document.querySelector('#unitInfo .ui-tab[data-tab="stats"]').click(); out.statsH = document.querySelector('#unitInfo .ui-h').textContent;
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); out.closedByEsc = !document.getElementById('unitInfo');
          if (!ccOpenTab) { ccOpen(); await wait(300); btns = document.querySelectorAll('#ccGrid .cc-card:not(.cc-rtile) .cc-info'); }
          btns[1].click(); await wait(50); document.getElementById('unitInfo').click(); out.closedByOutside = !document.getElementById('unitInfo');
          btns[1].click(); await wait(50); document.querySelector('#unitInfo .ui-close').click(); out.closedByX = !document.getElementById('unitInfo'); out.reopenTab = (btns[2].click(), document.querySelector('#unitInfo .ui-tab.on').textContent); unitInfoClose();
          // the carousel's settings column has INFO for the creature in view
          var inf = Array.prototype.find.call(document.querySelectorAll('#ccSide .cc-btn'), function(b){ var l = b.querySelector('.cc-bl'); return l && /INFO/.test(l.textContent); });
          out.sideInfo = !!inf; if (inf) { inf.click(); await wait(50); out.sideOpen = !!document.getElementById('unitInfo'); out.sideTitle = document.querySelector('#unitInfo .ui-title').textContent; out.focusName = unitTypeLabel(ccFocusUnit()); unitInfoClose(); }
          ccClose();
          // the Clone Bay card
          var inv = {}; ['ant','beetle','mantis','scorpion','spider','moth'].forEach(function(s){ ['scout','striker','tank'].forEach(function(c){ inv[s + '_' + c] = 99; }); }); dnaApply(inv);
          cloneMenuOpen = true; crystalCloneSort = 'species'; _crystalScrollX = 0; render(); render();
          var o = window._cloneTabOpts.find(function(o){ return typeof o._ix === 'number'; }); out.cloneInfoBtn = !!o;
          handleCloneMenuTap(o._ix + 4, o._iy + 4); out.cloneOpen = !!document.getElementById('unitInfo'); out.cloneTitle = document.querySelector('#unitInfo .ui-title').textContent; out.cloneSpawned = actors.filter(function(a){ return a.isClone; }).length;
          } catch (e) { out.err = String(e && e.stack || e); }
          var pre = document.createElement('pre'); pre.id = '__ui'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
        }, 1500); });</script></body>`;
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-')), file = path.join(dir, 'game.html');
        fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
        let dom = '';
        try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1100,760', '--virtual-time-budget=14000', '--dump-dom', 'file://' + file], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 90000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e.stdout || '').toString(); }
        try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
        const m = dom.match(/<pre id="__ui">([\s\S]*?)<\/pre>/), r = m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : null;
        check('the instrument ran', () => { ok(r, 'the probe produced nothing'); same(r.err, undefined, 'the probe threw'); });
        if (r && !r.err) {
            check('THE ASK: every roster card has an INFO button, and it opens the info without selecting the card (or putting it in view)', () => { same(r.carousel, true, 'a tablet shows the carousel'); ok(r.cards >= 3, 'cards ' + r.cards); same(r.infos, r.cards, 'a card has no INFO'); same(r.open, true, 'did not open'); same(r.selectedByInfo, false, 'it selected the card'); same(r.focusedByInfo, false, 'it put the card in view'); });
            check('it has ATTACKS, JOBS and STATS tabs, the unit\'s name, and switches between them; JOBS says it is in the squad', () => { same(r.tabs.join(), 'ATTACKS,JOBS,STATS', 'tabs'); ok(r.title.length > 3, 'title'); ok(r.secs >= 3, 'sections ' + r.secs); same(r.jobsH, 'RIGHT NOW', 'jobs tab ' + r.jobsH); ok(/IN THE SQUAD|HOLDING/.test(r.jobsV), 'jobs value ' + r.jobsV); ok(/VITALS/.test(r.statsH), 'stats tab ' + r.statsH); });
            check('Escape, a tap outside and the X close it; it always opens on ATTACKS', () => { same(r.closedByEsc, true, 'esc'); same(r.closedByOutside, true, 'outside'); same(r.closedByX, true, 'x'); same(r.reopenTab, 'ATTACKS', 'tab'); });
            check('the carousel\'s settings column has INFO ▸ for the creature in view', () => { same(r.sideInfo, true, 'no INFO in the settings'); same(r.sideOpen, true, 'did not open'); same(r.sideTitle, r.focusName, 'not the creature in view'); });
            check('a Clone Bay card has an INFO button that opens that clone type\'s info and does not spawn it', () => { same(r.cloneInfoBtn, true, 'button'); same(r.cloneOpen, true, 'open'); ok(/CLONE|ANT|BEETLE|SPIDER|SCORPION|MANTIS|MOTH/.test(r.cloneTitle), r.cloneTitle); same(r.cloneSpawned, 0, 'it spawned a clone'); });
        }
    }
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    process.exit(failures ? 1 : 0);
})();
