// THE CATALOG (build 2026-11-17fg; docs/CATALOG.md; the owner, 2026-11-30: "I would like to have a page off my homepage that would be a catalog of all the creatures in the game, all the
// followers, and it would have all of their attacks and their stats, their types, their class, and obviously a picture. And you should be able to move or rotate the creature around and tap
// it to for it to use the attack that is selected"): `node tools/catalog.js` writes catalog.html, the home page's catalog of every follower and every creature you can meet.
//   THE ENTRIES   the game's own list (js/showcase.js showcaseSubjects): the 21 evolved forms, the 3 unevolved followers, every class of every species a spawn table makes, the 3 bosses
//   THEIR NUMBERS read from the game's code, each made by the stage's own makers (js/showcase.js) in the game's code run here: its stats at the level shown, its class, element, family,
//                 damage types, status, what it is weak to and resists, and each attack as the game says it (its battle card's words, its INFO card's rows: js/cardbattle.js, js/unitinfo.js)
//   THE STAGE     the game itself in a frame (play.html?testchamber&showcase&engine=3d&battles=cards): the chosen one and the practice dummy in 3D; a finger turns it, a pinch zooms, a tap
//                 on it uses the attack chosen on the page
//   THE PICTURES  img/catalog/<id>.jpg, taken from the stage by `node tools/catalogshots.js` (minutes; a browser): one that is missing is a plain mark until it is taken
// `node tools/catalog.js --check` exits 1 when catalog.html is not what the code makes now (tests/catalog.js). node tools/stamp.js runs it for every build.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..');
const { scriptOrder, makeBrowserSandbox } = require(path.join(ROOT, 'tests/domstub.js'));
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = s => String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const OUT = 'catalog.html', STAGE = 'play.html?testchamber&showcase&engine=3d&battles=cards';
const picOf = id => 'img/catalog/' + id.replace(/[^a-z0-9]+/gi, '-') + '.jpg';

async function collect() {
    process.on('unhandledRejection', () => {});
    const sb = makeBrowserSandbox({}), context = vm.createContext(sb);
    vm.runInContext('location.search = "?testchamber&showcase"; Math.random = (function () { let s = 20261130; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();', context);   // (the same page every time: what the game draws at random is drawn from a fixed seed here)
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    vm.runInContext('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860;', context);
    return JSON.parse(vm.runInContext(`JSON.stringify((function(){
        const R = v => Math.round(v), spd = u => { const fd = u.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[u.evolved] : null; return Math.round((u.baseMoveSpeed || u.moveSpeed || 0) * (fd && fd.pace > 0 ? fd.pace : 1) * 60 * 100) / 100; };   // (tiles a second; a form's own pace in it, the Electro Skink's)
        const L = t => t && typeof DMG_LABEL !== "undefined" && DMG_LABEL[t] ? DMG_LABEL[t] : (t ? String(t).toUpperCase() : null);
        const elLabel = id => { const e = ELEMENTS.find(x => x.id === id); return e ? String(e.label || e.id).toUpperCase() : null; };
        const row = r => r ? { weak: (r.weak || []).map(L), resist: (r.resist || []).map(L), immune: (r.immune || []).map(L) } : { weak: [], resist: [], immune: [] };
        const sub = id => { const s = typeof EQUIP_SUBCLASSES !== "undefined" ? EQUIP_SUBCLASSES.find(x => x.id === id) : null; return s ? s.label : id ? String(id).toUpperCase() : null; };
        const S = (typeof TEST_CHAMBER !== "undefined" && testChamberTile(_fp.F, SHOWCASE.spot)) || [player.x, player.y];
        const drop = u => { if (!u) return; const i = followers.indexOf(u); if (i >= 0) followers.splice(i, 1); actors = actors.filter(a => a !== u); u.dead = true; };
        const strip = s => String(s || "").replace(/\\s*When it is fully charged[^]*$/, "").trim();
        const infoOf = (I, name) => I && I.attacks ? I.attacks.find(a => a && typeof a.h === "string" && a.h.indexOf("\\u00b7 " + name) > 0 && !a.choices) : null;
        const sec = f => Math.round(f / 60 * 100) / 100 + " s";
        const out = { build: BUILD_VERSION, level: SHOWCASE.level, statusChance: CARD_BATTLE.chances.primary, elements: ELEMENTS.filter(e => energyElementOk(e.id)).map(e => ({ id: e.id, label: String(e.label || e.id).toUpperCase(), color: e.color })), entries: [] };
        for (const e of showcaseSubjects()) {
            const E = { id: e.id, kind: e.kind, name: e.name, element: e.element || null, elements: e.elements || null, level: e.level, levels: e.levels || null, stats: [], types: [], plays: [], weak: null, notes: [] };
            if (e.kind === "form" || e.kind === "young") {
                const f = _scFollower({ element: e.element || "none", role: e.role, evolved: e.kind === "form", level: e.level, cards: 3 }, S);
                _sc.subj = f; _sc.entry = e;
                const d = f.evolved ? evolvedDef(f) : null, I = followerInfo(f), cards = _cbAllCards(f);
                E.name = d ? String(d.name).toUpperCase() : E.name; E.role = e.role; E.cls = roleLabel(e.role); E.form = f.evolved || null;
                E.stats = [["HEALTH", R(f.maxHealth)], ["ATTACK", R(f.stats.attack)], ["DEFENSE", R(f.stats.defense)], ["SP. ATTACK", R(f.stats.specialAttack)], ["ACCURACY", R(f.stats.accuracy)], ["WILL", R(f.stats.will)], ["SPEED", spd(f) + " tiles/s"]];
                const st = d && typeof PRIMARY_STATUS !== "undefined" ? PRIMARY_STATUS[d.id] : null, fam = d ? dmgSubclass(f) : null;
                E.types = [["CLASS", roleLabel(e.role)], ["ELEMENT", e.kind === "young" ? "ITS CARD'S (" + e.elements.length + " TO CHOOSE)" : elLabel(e.element)]];
                if (fam) E.types.push(["FAMILY", sub(fam)]);
                E.types.push(["EVERYDAY TYPE", L(dmgFormType(f, "main"))]);
                if (d && DMG_FORM[dmgFormId(f)]) { const T = DMG_FORM[dmgFormId(f)]; if (T.alt) E.types.push(["SECOND ATTACK TYPE", L(T.alt)]); if (T.extra) E.types.push(["EXTRA ATTACK TYPE", L(T.extra)]); }
                E.types.push(["STATUS ON A HIT", st ? String(st).toUpperCase() + " (" + Math.round(primaryStatusOdds(f, true) * 100) + "% OF HITS IN A CARD BATTLE)" : "NONE"]);
                E.weak = row(fam ? dmgRow(f) : null);
                for (const p of showcasePlays()) {
                    const kind = p.id.split(":")[0], c = cards.find(x => x.kind === kind && (kind !== "move" || x.id === p.id.split(":")[1]));
                    let rows = [], note = "";
                    if (kind === "basic") { const nm = d && (d.shot || d.hit); const si = nm && typeof SHOT_INFO !== "undefined" && SHOT_INFO[nm] ? SHOT_INFO[nm]() : null; if (si) rows = si; else { const m = I.attacks.find(a => a && /^MAIN ATTACK/.test(a.h)); if (m) { rows = m.rows || []; note = m.note || ""; } } if (!rows.length && e.role === "sniper" && typeof MAGE_SHOT_MULT !== "undefined") rows = [["DAMAGE", MAGE_SHOT_MULT + "× special attack"]]; }
                    else { const a = infoOf(I, p.name); if (a) { rows = (a.rows || []).filter(r => r[0] !== "CHARGE"); note = kind === "ult" ? strip(a.note) : (a.note && a.note !== E.name ? a.note : ""); } }
                    E.plays.push({ id: p.id, name: p.name, tag: kind === "basic" ? "BASIC ATTACK" : kind === "ult" ? "ULTIMATE" : "ATTACK", fx: (c && c.fx) || p.fx || "", note, rows: rows.map(r => [String(r[0]), String(r[1])]), play: true });
                }
                for (const a of I.attacks) if (a && /^ABILITY \\u00b7 /.test(a.h)) E.plays.push({ id: "ability", name: a.h.replace(/^ABILITY \\u00b7 /, ""), tag: "ABILITY", fx: "", note: a.note || "", rows: (a.rows || []).map(r => [String(r[0]), String(r[1])]), play: false, why: "An ability, used out of a battle: not one of its battle cards, so not played on the stage." });
                if (e.kind === "form") E.notes.push("Level " + e.level + " with the same base stats as every form (the balance page's), and three energy cards of its own element: every attack open.");
                else E.notes.push("An unevolved follower at the tutorial's follower level. Its element is its energy card: choose one above. Holding one, it evolves into its element's form of its class at level " + (typeof EVOLVE_LEVEL !== "undefined" ? EVOLVE_LEVEL : 8) + ".");
                drop(f);
            } else {
                const c = _scCreature(e, S, e.element); if (!c) continue;
                _sc.subj = c; _sc.entry = e;
                const Bz = e.kind === "boss" ? bossEnc(e.boss) : null;
                E.species = e.species; E.cls = e.kind === "boss" ? "BOSS" : String(e.cls).toUpperCase(); E.speciesLabel = speciesLabel(e.species);
                E.stats = [["HEALTH", R(c.maxHealth)], [e.kind === "boss" && Bz && Bz.moves ? "POWER" : "BITE", R(c.power)], ["DEFENSE", R(c.def || 0)], ["SPEED", spd(c) + " tiles/s"]];
                const els = (e.elements || [e.element]).map(x => x ? elLabel(x) : "PLAIN");
                E.types = [["CLASS", E.cls], ["SPECIES", E.speciesLabel], ["ELEMENT", e.kind === "boss" ? (e.element ? elLabel(e.element) : "NONE") : els.join(" OR ")]];
                if (!(Bz && Bz.moves)) E.types.push(["BITE TYPE", L(typeof DMG_RACE_BITE !== "undefined" ? DMG_RACE_BITE[e.species] : null) || "—"]);
                if (c.abilityKey && typeof ABILITY_DEFS !== "undefined" && ABILITY_DEFS[c.abilityKey]) E.types.push(["SPECIAL", ABILITY_DEFS[c.abilityKey].name]);
                E.weak = row(typeof DMG_RACE !== "undefined" ? DMG_RACE[e.species] : null);
                const plays = showcasePlays();
                for (const p of plays) {
                    let rows = [], fx = p.fx || "", note = "";
                    if (p.id === "bite") rows = [["DAMAGE", R(c.power) + " (its bite)"], ["TYPE", L(DMG_RACE_BITE[e.species]) || "—"]];
                    else if (p.id === "special") { const D = ABILITY_DEFS[c.abilityKey] || {}; const K = { windup: ["WIND-UP", v => sec(v)], duration: ["LASTS", v => sec(v)], dmg: ["DAMAGE", v => v + "× its bite (" + R(c.power * v) + ")"], radius: ["RADIUS", v => v + " tiles"], distance: ["DISTANCE", v => v + " tiles"], min: ["FROM", v => v + " tiles"], max: ["UP TO", v => v + " tiles"], trigger: ["WHEN ONE IS WITHIN", v => v + " tiles"], n: ["CALLS", v => v + " of its kind, a level under it"], below: ["WHEN UNDER", v => Math.round(v * 100) + "% health"], escapeBelow: ["WHEN UNDER", v => Math.round(v * 100) + "% health"], slowFactor: ["SLOWS TO", v => Math.round(v * 100) + "% pace"], shred: ["DEFENSE CUT", v => Math.round(v * 100) + "%"] };
                        for (const k of Object.keys(K)) if (typeof D[k] === "number") rows.push([K[k][0], K[k][1](D[k])]);
                        if (typeof DMG_ABILITY !== "undefined" && DMG_ABILITY[D.name]) rows.push(["TYPE", L(DMG_ABILITY[D.name])]); }
                    else if (p.id === "curl") { const C = typeof ROLYPOLY !== "undefined" ? ROLYPOLY.curl : null; if (C) rows = [["WHEN", "a hit leaves it under " + Math.round(C.under * 100) + "% health"], ["LASTS", sec(C.frames)], ["TAKES", Math.round(C.taken * 100) + "% of each hit, and neither moves nor bites"], ["AGAIN AFTER", sec(C.rest)]]; }
                    else if (p.move && Bz) { const M = (Bz.moves && Bz.moves[p.move]) || (Bz.attacks && Bz.attacks[p.move]) || (p.move === "waves" ? Bz.waves : null) || {};
                        const K = { every: ["EVERY", v => "up to " + sec(v)], windup: ["WIND-UP", v => sec(v)], reach: ["REACH", v => v + " tiles past its body"], radius: ["RADIUS", v => v + " tiles"], range: ["RANGE", v => v + " tiles"], trigger: ["WHEN ONE IS WITHIN", v => v + " tiles"], power: ["DAMAGE", v => v + "× its power (" + R(c.power * v) + ")"], push: ["THROWS BACK", v => v + " tiles"], n: ["CALLS", v => v + " at a time"], cap: ["AT MOST", v => v + " of its brood alive"], first: ["FIRST", v => sec(v) + " after it wakes"] };
                        for (const k of Object.keys(K)) if (typeof M[k] === "number") rows.push([K[k][0], K[k][1](M[k])]);
                        if (M.type) rows.push(["TYPE", L(M.type)]); }
                    E.plays.push({ id: p.id, name: p.name, tag: p.tag, fx, note, rows, play: !p.list, why: p.list ? "This move plays in its own fight, in real time: not on this stage yet." : "" });
                }
                if (e.kind === "boss") E.notes.push("Met in its own fight in " + ((Bz && Bz.room && typeof FP_ROOM_TAG !== "undefined" && FP_ROOM_TAG[Bz.room]) || "its lair") + ", at its encounter's level and size. It stands on the stage; " + (plays.some(p => !p.list) ? "its bite and special play there, its encounter's moves are listed." : "its moves are listed, not played there yet."));
                else E.notes.push("At the highest level it is met at (" + (e.levels ? "levels " + e.levels[0] + " to " + e.levels[1] : "level " + e.level) + ")" + (els.length > 1 ? "; met " + els.join(" and ").toLowerCase() : "") + ".");
                drop(c);
            }
            out.entries.push(E);
        }
        return out; })())`, context));
}

// ── THE PAGE ──
function render(D) {
    const have = id => fs.existsSync(path.join(ROOT, picOf(id)));
    for (const e of D.entries) e.pic = have(e.id) ? picOf(e.id) : null;
    const EL = {}; for (const e of D.elements) EL[e.id] = e;
    const groups = [
        { id: 'followers', label: 'FOLLOWERS', sub: 'EVOLVED FORMS', list: D.entries.filter(e => e.kind === 'form') },
        { id: 'young', label: 'UNEVOLVED', sub: 'BEFORE THEY EVOLVE', list: D.entries.filter(e => e.kind === 'young') },
        { id: 'creatures', label: 'CREATURES', sub: 'WHAT YOU MEET', list: D.entries.filter(e => e.kind === 'creature') },
        { id: 'bosses', label: 'BOSSES', sub: 'THEIR OWN FIGHTS', list: D.entries.filter(e => e.kind === 'boss') },
    ];
    const col = e => (e.element && EL[e.element] ? EL[e.element].color : e.kind === 'creature' || e.kind === 'boss' ? '#ff8a6a' : '#19e6c1');
    const mark = e => '<span class="mk" style="--c:' + col(e) + '">' + esc(e.name.replace(/^(THE|UNEVOLVED) /, '').slice(0, 2)) + '</span>';
    const thumb = e => e.pic ? '<img src="' + esc(e.pic) + '" alt="" loading="lazy" decoding="async" width="56" height="56">' : mark(e);
    const subOf = e => e.kind === 'form' ? (EL[e.element] ? EL[e.element].label : '') + ' · ' + e.cls : e.kind === 'young' ? e.cls : e.kind === 'boss' ? 'BOSS · LV ' + e.level : e.speciesLabel + ' · ' + e.cls;
    let list = '';
    for (const g of groups) {
        if (!g.list.length) continue;
        list += '<section class="grp" data-group="' + g.id + '"><h2 class="label"><span>' + esc(g.label) + '</span><i>' + g.list.length + '</i></h2>';
        let lastEl = null;
        for (const e of g.list) {
            if (g.id === 'followers' && e.element !== lastEl) { lastEl = e.element; list += '<h3 class="label el" style="--c:' + col(e) + '">' + esc(EL[e.element] ? EL[e.element].label : e.element) + '</h3>'; }
            list += '<button class="entry" type="button" data-id="' + esc(e.id) + '" style="--c:' + col(e) + '"><span class="th">' + thumb(e) + '</span><span class="tx"><b>' + esc(e.name) + '</b><small>' + esc(subOf(e)) + '</small></span></button>';
        }
        list += '</section>';
    }
    const data = JSON.stringify({ build: D.build, stage: STAGE, elements: D.elements, entries: D.entries }).replace(/</g, '\\u003c');
    let h = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n<title>Conduit Catalog</title>\n';
    h += '<!-- GENERATED by tools/catalog.js from the game\'s code (docs/CATALOG.md): do not edit by hand; run node tools/catalog.js (the stamp does). The home page\'s look (docs/WEBSITE.md, CONSOLE). -->\n';
    h += '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@1,600;1,700&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500&display=swap" rel="stylesheet">\n';
    h += '<style>\n' + CSS + '</style>\n</head>\n<body>\n';
    h += '<header class="top"><a class="back" href="index.html"><span aria-hidden="true">←</span> DRAGONLORD</a><div class="label crumb"><span class="dot" aria-hidden="true"></span>CONDUIT · CATALOG · <span>' + D.entries.length + ' ENTRIES</span> · BUILD <span data-build>' + esc(D.build) + '</span></div></header>\n';
    h += '<main class="cat">\n<nav class="list" aria-label="Every follower and creature">\n<div class="filter" role="group" aria-label="Show">' + ['ALL'].concat(groups.filter(g => g.list.length).map(g => g.label)).map((t, i) => '<button type="button" data-f="' + (i ? groups.filter(g => g.list.length)[i - 1].id : 'all') + '"' + (i ? '' : ' aria-pressed="true"') + '>' + t + '</button>').join('') + '</div>\n' + list + '\n</nav>\n';
    h += '<section class="detail" aria-live="polite">\n<div class="stage" id="stage"><iframe id="frame" title="The stage: the chosen one and a practice dummy, in the game\'s 3D" src="about:blank" allow="autoplay"></iframe>' +
        '<div class="wait" id="wait"><span class="label">LOADING THE STAGE</span><small>THE GAME ITSELF, IN 3D</small></div>' +
        '<div class="hud"><span class="label hint" id="hint">DRAG TO TURN · PINCH TO ZOOM · TAP IT TO ATTACK</span><span class="btns"><button type="button" class="label" id="use">USE ATTACK</button><button type="button" class="label" id="reset">RESET VIEW</button></span></div></div>\n';
    h += '<div class="info" id="info"></div>\n</section>\n</main>\n';
    h += '<script id="cat-data" type="application/json">' + data + '</script>\n<script>\n' + JS + '</script>\n</body>\n</html>\n';
    return h;
}

const CSS = `:root { --navy: #050810; --navy-2: #0a1122; --navy-3: #111b32; --ink: #e4ecf8; --dim: #9fb2cc; --faint: #6f84a3; --line: rgba(159,178,204,.22); --teal: #19e6c1; --teal-ink: #03140f;
  --display: 'Chakra Petch', 'Segoe UI', sans-serif; --sans: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif; --mono: 'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace; --top: 56px; }
*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
html { background: var(--navy); -webkit-text-size-adjust: 100%; }
body { background: var(--navy); color: var(--ink); font: 16px/1.55 var(--sans); overflow-x: hidden; }
a { color: inherit; text-decoration: none; } button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
:focus-visible { outline: 2px solid var(--teal); outline-offset: 3px; }
.label { font: 500 12px/1.3 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--dim); }
.top { position: sticky; top: 0; z-index: 5; height: var(--top); display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 max(3vw, 16px); background: var(--navy); border-bottom: 1px solid var(--line); }
.back { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; font: italic 700 18px/1 var(--display); letter-spacing: .04em; }
.back span { color: var(--teal); transition: transform .2s ease-out; } .back:hover span { transform: translateX(-4px); }
.crumb { display: flex; align-items: center; gap: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .crumb span { color: var(--ink); } .dot { width: 8px; height: 8px; background: var(--teal); flex: none; }
.cat { display: grid; grid-template-columns: minmax(248px, 300px) minmax(0, 1fr); height: calc(100svh - var(--top)); }
.list { overflow-y: auto; -webkit-overflow-scrolling: touch; border-right: 1px solid var(--line); padding: 12px 12px 40px; overscroll-behavior: contain; }
.filter { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 6px; }
.filter button { min-height: 36px; padding: 0 10px; font: 500 11px/1 var(--mono); letter-spacing: .1em; color: var(--dim); border-bottom: 1px solid transparent; }
.filter button[aria-pressed="true"] { color: var(--ink); border-bottom-color: var(--teal); }
.grp { margin-top: 14px; } .grp h2 { display: flex; justify-content: space-between; padding: 6px 4px; color: var(--ink); border-bottom: 1px solid var(--line); } .grp h2 i { font-style: normal; color: var(--faint); }
.grp h3.el { margin: 10px 4px 2px; color: var(--c); font-size: 11px; }
.entry { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 64px; padding: 4px; text-align: left; border-left: 2px solid transparent; transition: background .15s ease-out; }
.entry:hover { background: var(--navy-2); } .entry[aria-current="true"] { background: var(--navy-3); border-left-color: var(--c); }
.entry .th { width: 56px; height: 56px; flex: none; display: grid; place-items: center; background: var(--navy-2); clip-path: polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px); overflow: hidden; }
.entry .th img { width: 56px; height: 56px; object-fit: cover; display: block; }
.mk { font: italic 700 20px/1 var(--display); color: var(--c); }
.entry .tx { display: grid; min-width: 0; } .entry b { font: italic 700 16px/1.15 var(--display); letter-spacing: .02em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.entry small { font: 500 10.5px/1.4 var(--mono); letter-spacing: .1em; color: var(--faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.detail { overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; }
.stage { position: sticky; top: 0; z-index: 2; height: min(54svh, 56vw); min-height: 260px; background: #0b1220; border-bottom: 1px solid var(--line); }
.stage iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; background: #0b1220; }
.wait { position: absolute; inset: 0; display: grid; place-content: center; gap: 6px; text-align: center; background: #0b1220; transition: opacity .4s ease-out; }
.wait small { font: 500 10.5px/1 var(--mono); letter-spacing: .14em; color: var(--faint); } .wait .label { color: var(--ink); }
.wait.off { opacity: 0; pointer-events: none; }
.hud { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; padding: 10px 14px; pointer-events: none;
  background: linear-gradient(to top, rgba(5,8,16,.78), rgba(5,8,16,0)); }
.hint { color: var(--ink); text-shadow: 0 1px 2px #000; max-width: 70%; } .hint b { color: var(--teal); font-weight: 500; }
.btns { display: flex; gap: 6px; pointer-events: auto; } .btns button { min-height: 40px; padding: 0 12px; color: var(--ink); background: rgba(5,8,16,.7); border: 1px solid var(--line); }
.btns button:hover { border-color: var(--teal); } #use { color: var(--teal-ink); background: var(--teal); border-color: var(--teal); clip-path: polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px); }
#use[disabled] { opacity: .45; cursor: default; }
.info { padding: 22px max(3vw, 16px) 60px; max-width: 980px; }
.head { display: flex; gap: 18px; align-items: center; } .head .pic { width: 104px; height: 104px; flex: none; display: grid; place-items: center; background: var(--navy-2); clip-path: polygon(14px 0, 100% 0, 100% 100%, 0 100%, 0 14px); overflow: hidden; }
.head .pic img { width: 104px; height: 104px; object-fit: cover; } .head .pic .mk { font-size: 40px; }
.head h1 { font: italic 700 clamp(34px, 4.6vw, 54px)/.95 var(--display); letter-spacing: -.01em; text-transform: uppercase; margin-top: 6px; }
.head .label { color: var(--c, var(--teal)); }
.vars { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 16px; } .vars .label { width: 100%; }
.vars button { min-height: 40px; padding: 0 12px; font: 500 12px/1 var(--mono); letter-spacing: .1em; border: 1px solid var(--line); color: var(--dim); }
.vars button[aria-pressed="true"] { color: var(--ink); border-color: var(--c); box-shadow: inset 0 -2px 0 var(--c); }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px 40px; margin-top: 24px; }
h2.sec { font: 500 12px/1.3 var(--mono); letter-spacing: .14em; color: var(--faint); padding-bottom: 6px; border-bottom: 1px solid var(--line); margin-bottom: 4px; }
dl.kv { display: grid; grid-template-columns: auto 1fr; } dl.kv dt, dl.kv dd { padding: 7px 0; border-bottom: 1px solid rgba(159,178,204,.1); }
dl.kv dt { font: 500 11.5px/1.5 var(--mono); letter-spacing: .1em; color: var(--dim); padding-right: 18px; } dl.kv dd { font-variant-numeric: tabular-nums; }
.stats dd { font: 500 15px/1.5 var(--mono); text-align: right; }
.weak { margin-top: 12px; display: grid; gap: 6px; font-size: 14px; color: var(--dim); } .weak b { font: 500 11px/1 var(--mono); letter-spacing: .1em; color: var(--ink); margin-right: 8px; }
.atks { list-style: none; margin-top: 28px; } .atk { border-bottom: 1px solid var(--line); }
.atk > button { display: grid; grid-template-columns: 24px 1fr auto; gap: 4px 12px; width: 100%; padding: 14px 4px; text-align: left; align-items: start; }
.atk .rad { width: 16px; height: 16px; margin-top: 4px; border: 1px solid var(--faint); transform: rotate(45deg); }
.atk[aria-current="true"] .rad { background: var(--teal); border-color: var(--teal); }
.atk .nm { font: italic 700 20px/1.15 var(--display); letter-spacing: .02em; } .atk .tag { font: 500 11px/1.4 var(--mono); letter-spacing: .12em; color: var(--faint); align-self: center; }
.atk .fx { grid-column: 2 / 4; color: var(--dim); font-size: 15px; } .atk[aria-current="true"] .nm { color: var(--teal); }
.atk.off > button { cursor: default; } .atk.off .nm { color: var(--dim); } .atk.off .rad { border-style: dashed; }
.atk .more { grid-column: 2 / 4; margin-top: 6px; } .atk .more dl.kv dt { font-size: 10.5px; } .atk .more dd { font-size: 14px; color: var(--ink); }
.atk .note { grid-column: 2 / 4; font-size: 14px; color: var(--faint); margin-top: 4px; }
.atk.now .tag { color: var(--teal); }
.notes { margin-top: 26px; color: var(--faint); font-size: 14px; max-width: 70ch; } .notes p + p { margin-top: 6px; }
@media (max-width: 760px) { /* (a phone: not a target, but nothing may break) */
  .cat { display: block; height: auto; } .list { border-right: 0; border-bottom: 1px solid var(--line); max-height: 42svh; } .detail { overflow: visible; } .stage { top: var(--top); height: 56vw; }
  .crumb { display: none; } }
@media (prefers-reduced-motion: reduce) { .back span, .entry, .wait { transition: none; } }
`;

const JS = `(function () {
  "use strict";
  var D = JSON.parse(document.getElementById("cat-data").textContent), byId = {}, EL = {};
  D.entries.forEach(function (e) { byId[e.id] = e; }); D.elements.forEach(function (e) { EL[e.id] = e; });
  var frame = document.getElementById("frame"), info = document.getElementById("info"), wait = document.getElementById("wait"), hint = document.getElementById("hint"), use = document.getElementById("use");
  var S = { id: null, el: undefined, sel: null, ready: false, playing: null, plays: null, missT: 0 };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var colOf = function (e, el) { el = el === undefined ? e.element : el; return el && EL[el] ? EL[el].color : (e.kind === "creature" || e.kind === "boss") ? "#ff8a6a" : "#19e6c1"; };
  var origin = location.origin && location.origin !== "null" ? location.origin : "*";
  function post(m) { m.conduit = "showcase"; try { frame.contentWindow.postMessage(m, origin); } catch (x) {} }
  function playable(e) { return e.plays.filter(function (p) { return p.play; }); }
  function sayHint() {
    var e = byId[S.id]; if (!e) return;
    var p = e.plays.find(function (x) { return x.id === S.sel; });
    if (!S.ready) { hint.textContent = "THE STAGE IS LOADING"; use.disabled = true; return; }
    if (!playable(e).length) { hint.innerHTML = "DRAG TO TURN · PINCH TO ZOOM · <b>ITS MOVES PLAY IN ITS OWN FIGHT</b>"; use.disabled = true; return; }
    if (S.playing) { hint.innerHTML = "<b>" + esc(p ? p.name : "") + "</b> · PLAYING"; use.disabled = true; return; }
    if (Date.now() < S.missT) { hint.innerHTML = "TAP <b>" + esc(e.name) + "</b> ITSELF"; use.disabled = false; return; }
    hint.innerHTML = "DRAG TO TURN · PINCH TO ZOOM · TAP IT TO USE <b>" + esc(p ? p.name : "") + "</b>"; use.disabled = !p;
  }
  function kv(rows, cls) { return '<dl class="kv ' + (cls || "") + '">' + rows.map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>"; }
  function show(id, el) {
    var e = byId[id] || D.entries[0]; if (!e) return;
    var els = e.elements || null; if (el === undefined || !els || els.indexOf(el) < 0) el = e.element;
    S.id = e.id; S.el = el; S.playing = null;
    var first = playable(e)[0]; S.sel = first ? first.id : null;
    document.querySelectorAll(".entry").forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-id") === e.id ? "true" : "false"); });
    var c = colOf(e, el), elName = el && EL[el] ? EL[el].label : null;
    var sub = e.kind === "form" ? (elName + " · " + e.cls + " · LEVEL " + e.level) : e.kind === "young" ? ((elName || "") + " · " + e.cls + " · LEVEL " + e.level) : e.kind === "boss" ? ("BOSS · " + e.speciesLabel + " · LEVEL " + e.level) : ((elName ? elName + " · " : "") + e.speciesLabel + " · " + e.cls + " · LEVEL " + e.level);
    var pic = e.pic ? '<img src="' + esc(e.pic) + '" alt="' + esc(e.name) + '">' : '<span class="mk" style="--c:' + c + '">' + esc(e.name.replace(/^(THE|UNEVOLVED) /, "").slice(0, 2)) + "</span>";
    var h = '<div class="head" style="--c:' + c + '"><div class="pic">' + pic + '</div><div><div class="label">' + esc(sub) + "</div><h1>" + esc(e.name) + "</h1></div></div>";
    if (els && els.length > 1) h += '<div class="vars"><span class="label">' + (e.kind === "young" ? "ITS ELEMENT" : "MET AS") + "</span>" + els.map(function (x) { var L = x && EL[x] ? EL[x].label : "NO ELEMENT", cc = x && EL[x] ? EL[x].color : "#9fb2cc"; return '<button type="button" data-el="' + esc(x == null ? "" : x) + '" style="--c:' + cc + '" aria-pressed="' + (x === el) + '">' + esc(L) + "</button>"; }).join("") + "</div>";
    h += '<div class="grid"><div><h2 class="sec">STATS</h2>' + kv(e.stats, "stats") + '</div><div><h2 class="sec">TYPES</h2>' + kv(e.types) + (e.weak ? '<div class="weak">' + (e.weak.weak.length ? "<div><b>WEAK TO</b>" + esc(e.weak.weak.join(", ")) + "</div>" : "") + (e.weak.resist.length ? "<div><b>RESISTS</b>" + esc(e.weak.resist.join(", ")) + "</div>" : "") + (e.weak.immune.length ? "<div><b>IMMUNE TO</b>" + esc(e.weak.immune.join(", ")) + "</div>" : "") + "</div>" : "") + "</div></div>";
    h += '<h2 class="sec" style="margin-top:28px">ATTACKS' + (playable(e).length ? " · CHOOSE ONE, THEN TAP IT ON THE STAGE" : "") + '</h2><ol class="atks">' + e.plays.map(function (p, i) {
      return '<li class="atk' + (p.play ? "" : " off") + '" data-play="' + esc(p.id) + '" aria-current="' + (p.id === S.sel) + '"><button type="button"' + (p.play ? "" : ' aria-disabled="true"') + '><span class="rad" aria-hidden="true"></span><span class="nm">' + esc(p.name) + '</span><span class="tag">' + esc(p.tag) + "</span>" +
        (p.fx ? '<span class="fx">' + esc(p.fx) + "</span>" : "") + (p.note ? '<span class="note">' + esc(p.note) + "</span>" : "") + (p.why ? '<span class="note">' + esc(p.why) + "</span>" : "") + (p.rows && p.rows.length ? '<span class="more">' + kv(p.rows) + "</span>" : "") + "</button></li>"; }).join("") + "</ol>";
    if (e.notes && e.notes.length) h += '<div class="notes">' + e.notes.filter(Boolean).map(function (n) { return "<p>" + esc(n) + "</p>"; }).join("") + "</div>";
    info.innerHTML = h; info.style.setProperty("--c", c);
    try { history.replaceState(null, "", location.pathname + location.search + "#" + encodeURIComponent(e.id) + (els && el !== e.element ? "~" + encodeURIComponent(el == null ? "" : el) : "")); } catch (x) {}
    if (S.ready) post({ op: "pick", id: e.id, element: el });
    sayHint();
  }
  function choose(play) { var e = byId[S.id]; if (!e) return; var p = e.plays.find(function (x) { return x.id === play; }); if (!p || !p.play) return; S.sel = p.id;
    info.querySelectorAll(".atk").forEach(function (li) { li.setAttribute("aria-current", li.getAttribute("data-play") === p.id ? "true" : "false"); }); post({ op: "select", play: p.id }); sayHint(); }
  document.querySelector(".list").addEventListener("click", function (ev) {
    var f = ev.target.closest("[data-f]"); if (f) { var g = f.getAttribute("data-f"); document.querySelectorAll(".filter button").forEach(function (b) { b.setAttribute("aria-pressed", b === f ? "true" : "false"); }); document.querySelectorAll(".grp").forEach(function (s) { s.hidden = g !== "all" && s.getAttribute("data-group") !== g; }); return; }
    var b = ev.target.closest(".entry"); if (b) show(b.getAttribute("data-id"));
  });
  info.addEventListener("click", function (ev) {
    var v = ev.target.closest("[data-el]"); if (v) { var x = v.getAttribute("data-el"); show(S.id, x === "" ? null : x); return; }
    var li = ev.target.closest(".atk"); if (li) choose(li.getAttribute("data-play"));
  });
  use.addEventListener("click", function () { if (S.sel) post({ op: "play", play: S.sel }); });
  document.getElementById("reset").addEventListener("click", function () { post({ op: "view" }); });
  window.addEventListener("message", function (ev) {
    if (ev.source !== frame.contentWindow) return; var m = ev.data; if (!m || m.conduit !== "showcase") return;
    if (m.ev === "ready") { S.ready = true; wait.classList.add("off"); post({ op: "pick", id: S.id, element: S.el }); }
    else if (m.ev === "picked") { if (m.id === S.id && S.sel) post({ op: "select", play: S.sel }); }
    else if (m.ev === "playing") { S.playing = m.play; info.querySelectorAll(".atk").forEach(function (li) { li.classList.toggle("now", li.getAttribute("data-play") === m.play); }); }
    else if (m.ev === "idle") { S.playing = null; info.querySelectorAll(".atk.now").forEach(function (li) { li.classList.remove("now"); }); }
    else if (m.ev === "missed") { S.missT = Date.now() + 1600; setTimeout(sayHint, 1700); }
    sayHint();
  });
  var h0 = decodeURIComponent((location.hash || "").slice(1)), parts = h0.split("~");
  show(byId[parts[0]] ? parts[0] : D.entries[0].id, parts.length > 1 ? (parts[1] === "" ? null : parts[1]) : undefined);
  frame.src = D.stage;
})();
`;

async function make() { const D = await collect(); return { html: render(D), D }; }
module.exports = { make, collect, render, OUT, STAGE, picOf };
if (require.main === module) {
    (async () => {
        const { html, D } = await make();
        if (process.argv.includes('--check')) {
            const now = fs.existsSync(path.join(ROOT, OUT)) ? rd(OUT) : '';
            if (now !== html) { console.log(OUT + ' is stale: run node tools/catalog.js'); process.exit(1); }
            console.log(OUT + ' is current (' + D.entries.length + ' entries, build ' + D.build + ')'); process.exit(0);
        }
        fs.writeFileSync(path.join(ROOT, OUT), html);
        console.log(OUT + ': ' + D.entries.length + ' entries (' + D.entries.filter(e => e.pic).length + ' with a picture), build ' + D.build);
        process.exit(0);
    })().catch(e => { console.error(e); process.exit(2); });
}
