// THE CARD RANKINGS (the owner, 2026-12-29: "a readout stat list of all the cards, playable cards, and we should rank them and update the pricing on them and ban any that are standouts";
// docs/CARD-MARKET.md §2e). `node tools/cardranks.js` reads design/card-ranking.json (tools/card-rank.js --json, from the battles tools/card-sim.js played) and makes, from the game's own code:
//   js/cardratings.js   each tactic card's STARTING RATING in the card market (js/cardmarket.js): 1000 the average card, POINTS for each step a card truly stands above or below it
//   cardranks.html      the page: every playable card, best first, with its numbers and its price
// Neither is edited by hand. Run it when the ranking is made again, or a card's cost, name or ban changes; tests/cardranks.js fails when either is stale. `--check` exits 1 when so.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..'), { scriptOrder, makeBrowserSandbox } = require(path.join(ROOT, 'tests/domstub.js')), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const POINTS = 160, LOW = 500, HIGH = 1600;   // (THE AGENT'S, PROVISIONAL: 160 points a step, so the approved ban line, 1400, is two and a half steps above the average card)
const LEAST_USED = 0.35;   // a card played in fewer of its battles than this was hardly tried
// PRELIMINARY (the owner, 2026-12-29: "No combos note that", then "No they get a preliminary score no wasted credits"): the simulated player thinks of one round only, so a card that lives on another card or on a
// set-up (tools/card-combos.json, or its own condition), or that was hardly ever played, still gets its score, its rank and its price, marked PRELIMINARY; the market moves it from there as it is really played
const PAIRS = JSON.parse(rd('tools/card-combos.json')), prelim = (t, g) => !!(g && g.combo) || t.used / t.n < LEAST_USED;
const ratingOf = (t, R) => Math.max(LOW, Math.min(HIGH, Math.round((1000 + POINTS * (t.worth - R.mean) / R.tau) / 5) * 5));
const tierOf = r => r >= 1240 ? 'S' : r >= 1080 ? 'A' : r > 920 ? 'B' : r > 760 ? 'C' : 'D';

// THE CLASS CARDS ARE LEFT OUT (the owner, 2026-12-29: "Class cards don't get the treatment, they're out of future tests"): js/decks.js tacticClassCard's; no rating, no rank, their price as it was; tools/card-sim.js plays none
const ranking = G => { const R = JSON.parse(rd('design/card-ranking.json')); R.cards = R.cards.filter(t => !(G[t.id] && G[t.id].cls)); return R; };
function ratings(G) { const R = ranking(G), L = R.cards.map(t => [t.id, ratingOf(t, R)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    return `// MADE BY node tools/cardranks.js FROM design/card-ranking.json: never edited by hand. Each tactic card's STARTING RATING in the card market (js/cardmarket.js; docs/CARD-MARKET.md §2e): what ${R.battles} played-out battles
// say it is worth, 1000 the average card. A card not in it starts at 1000.
const CARD_RATING_START = {
${L.map(([k, v]) => '    ' + k + ': ' + v + ',').join('\n')}
};
`; }
async function game() {
    process.on('unhandledRejection', () => {}); const c = vm.createContext(makeBrowserSandbox({}));
    for (const f of scriptOrder()) { try { vm.runInContext(rd(f), c, { filename: f }); } catch (e) {} } for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const G = JSON.parse(vm.runInContext(`JSON.stringify((function(){ marketReset(); const o = {}; for (const id of tacticIds()) { if (!tacticIs(id)) continue; const C = CARD_CHANCE[id], F = tacticFaceModel(id), k = deckKeyTactic(id), m = typeof cardMakerOf === 'function' ? cardMakerOf(id) : null;
        o[id] = { name: C.name, type: tacticType(id), cost: tacticCost(id), el: F.el || null, who: C.role || null, cls: tacticClassCard(id), banned: tacticBanned(id), cond: !!(C.cond || C.linger), was: shopBaseValue(k), now: shopValue(k), text: String(F.face || F.does || C.face || '').replace(/<[^>]*>|<<|>>|\\[\\[|\\]\\]|\\{\\{|\\}\\}/g, '') }; } return o; })())`, c)); for (const id in G) G[id].combo = !!PAIRS[id] || G[id].cond; return G;
}
function page(G) {
    const R = ranking(G), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), top = Math.max(...R.cards.map(t => Math.abs(t.worth - R.mean))), cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
    const WHO = { brawler: 'Brawlers only', sniper: 'Mages only', camper: 'Technicians only' }, rows = R.cards.filter(t => G[t.id]).map((t, i) => { const g = G[t.id], pre = prelim(t, g), r = ratingOf(t, R), d = t.worth - R.mean, w = Math.abs(d) / top * 50, tier = tierOf(r), pc = Math.round((g.now / g.was - 1) * 100);
        const tip = `${g.name}: ${d >= 0 ? '+' : ''}${(d * 100).toFixed(1)} health points against the average card, give or take ${(t.sd * 100).toFixed(1)}. ${t.n} battles.`;
        return { tier, pre, banned: g.banned, name: g.name, html: `<tr data-el="${g.el || 'none'}" data-t="${tier}"${g.banned ? ' data-ban="1"' : ''}><td class="n">${i + 1}</td><td class="nm"><b>${esc(g.name)}</b>${g.banned ? '<span class="ban">&#8856; BANNED</span>' : ''}${pre ? '<span class="cb">PRELIMINARY</span>' : ''}<small>${esc(g.text)}</small></td><td><span class="tier t${tier}">${tier}</span></td><td>${cap(g.el || 'neutral')}<small>${cap(g.type)}${g.who ? ' &middot; ' + WHO[g.who] : ''}</small></td><td class="n">${g.cost}</td><td class="bar" data-v="${d.toFixed(4)}" title="${esc(tip)}"><i class="${d >= 0 ? 'up' : 'dn'}" style="width:${w.toFixed(1)}%"></i><em>${d >= 0 ? '+' : '&minus;'}${Math.abs(d * 100).toFixed(1)}</em></td><td class="n">${Math.round(t.won / t.n * 100)}%</td><td class="n">${Math.round(t.used / t.n * 100)}%</td><td class="n">${g.banned ? '<small>casino only</small>' : '&#9670;' + g.now + `<small>${pc ? 'was &#9670;' + g.was + ', ' + (pc > 0 ? '+' : '&minus;') + Math.abs(pc) + '%' : 'no change'}</small>`}</td></tr>` }; });
    const els = [...new Set(R.cards.map(t => G[t.id] && (G[t.id].el || 'none')).filter(Boolean))].sort(), bans = rows.filter(r => r.banned).map(r => r.name), un = rows.filter(r => r.pre).length;
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Conduit: the card rankings</title><style>
:root{color-scheme:light;--page:#f9f9f9;--sf:#fff;--ink:#191919;--ink2:#666;--line:#e7e7e7;--base:#c2c2c2;--up:#257de0;--dn:#dc3c3d;--bad:#dc3c3d}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--page:#0b0b0b;--sf:#191919;--ink:#efefef;--ink2:#9c9c9c;--line:#303030;--base:#474747;--up:#338ced;--dn:#dc3c3d}}
*{box-sizing:border-box}body{margin:0;padding:24px 16px 60px;background:var(--page);color:var(--ink);font:15px/1.45 system-ui,-apple-system,sans-serif}main{max-width:1100px;margin:0 auto}h1{font-size:26px;margin:0 0 6px}p{margin:6px 0;color:var(--ink2);max-width:74ch}p b{color:var(--ink)}
.f{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0 10px}.f input,.f select{font:inherit;color:var(--ink);background:var(--sf);border:1px solid var(--base);border-radius:8px;padding:9px 12px;min-height:44px}
.wrap{overflow-x:auto;background:var(--sf);border:1px solid var(--line);border-radius:10px}table{border-collapse:collapse;width:100%;min-width:900px}th,td{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line);vertical-align:middle}th{font-size:12px;color:var(--ink2);font-weight:600;cursor:pointer;white-space:nowrap;user-select:none}
td small{display:block;color:var(--ink2);font-size:12px;line-height:1.35}.nm{min-width:250px;max-width:330px}.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.tier{display:inline-block;min-width:26px;text-align:center;border:1px solid var(--base);border-radius:6px;font-weight:700;padding:1px 6px}.tS{background:var(--up);border-color:var(--up);color:#fff}.tD{background:var(--dn);border-color:var(--dn);color:#fff}
.ban{margin-left:8px;color:var(--bad);font-size:12px;font-weight:700}.cb{margin-left:8px;color:var(--ink2);font-size:12px;font-weight:700;border:1px solid var(--base);border-radius:5px;padding:0 5px}.bar{position:relative;width:200px;min-width:200px;height:44px;background:linear-gradient(var(--base),var(--base)) 50% 50%/1px 100% no-repeat}
.bar i{position:absolute;top:50%;height:12px;margin-top:-6px}.bar i.up{left:50%;background:var(--up);border-radius:0 4px 4px 0}.bar i.dn{right:50%;background:var(--dn);border-radius:4px 0 0 4px}.bar em{position:absolute;top:50%;transform:translateY(-50%);font-style:normal;font-size:12px;font-variant-numeric:tabular-nums}.bar i.up+em{right:calc(50% + 6px)}.bar i.dn+em{left:calc(50% + 6px)}
</style></head><body><main>
<h1>The card rankings</h1>
<p><b>${R.battles.toLocaleString('en-US')} full battles</b> played by the computer in the game's own rules, with every card tried in turn. ${rows.length} cards, best first. The class cards are left out: they keep their own prices.</p>
<p><b>What it adds</b> is how much more of your team's health is left at the end, compared with an average card (100 would be a whole team). Blue is better than average, red is worse. Small differences are partly luck: hold a bar to see how sure it is.</p>
<p><b>No combos.</b> The computer thinks about one round at a time. It never sets up a combo over several rounds, as you would. ${un} cards are marked PRELIMINARY: they need a combo, or the computer hardly got to play them. Their score and price are a first guess, and will move as they are really played.</p>
<p><b>Banned:</b> ${bans.length ? bans.map(esc).join(', ') : 'none'}. A banned card can only be played in The Underground.</p>
<div class="f"><input id="q" type="search" placeholder="Find a card" aria-label="Find a card"><select id="el" aria-label="Element"><option value="">Every element</option>${els.map(e => `<option value="${e}">${e === 'none' ? 'Neutral' : cap(e)}</option>`).join('')}</select><select id="ti" aria-label="Tier"><option value="">Every tier</option>${['S', 'A', 'B', 'C', 'D'].map(t => `<option>${t}</option>`).join('')}<option value="ban">Banned</option></select></div>
<div class="wrap"><table><thead><tr><th class="n">Rank</th><th>Card</th><th>Tier</th><th>Element</th><th class="n">Energy</th><th>What it adds</th><th class="n">Battles won</th><th class="n">Got played</th><th class="n">Price</th></tr></thead><tbody>
${rows.map(r => r.html).join('\n')}
</tbody></table></div></main><script>
(function(){var B=document.querySelector('tbody'),R=[].slice.call(B.rows),q=document.getElementById('q'),e=document.getElementById('el'),t=document.getElementById('ti'),last=-1,dir=1;
function f(){var s=q.value.toLowerCase();R.forEach(function(r){r.hidden=!((!s||r.cells[1].textContent.toLowerCase().indexOf(s)>=0)&&(!e.value||r.dataset.el===e.value)&&(!t.value||(t.value==='ban'?r.dataset.ban:r.dataset.t===t.value)))})}
q.oninput=e.onchange=t.onchange=f;function v(r,i){var c=r.cells[i];if(c.dataset.v)return -c.dataset.v;if(i===2)return 'SABCD'.indexOf(r.dataset.t);var x=c.textContent.replace(/^[^0-9A-Za-z]+/,'');return /^\\d/.test(x)?(i===0?1:-1)*parseFloat(x):x.toLowerCase()}
[].forEach.call(document.querySelectorAll('th'),function(h,i){h.onclick=function(){dir=last===i?-dir:1;last=i;R.slice().sort(function(a,b){var x=v(a,i),y=v(b,i);if(typeof x!==typeof y)return typeof x==='number'?-1:1;return (x<y?-1:x>y?1:0)*dir}).forEach(function(r){B.appendChild(r)})}})})();
</script></body></html>
`;
}
module.exports = { game, ratings, page, ratingOf, tierOf, LEAST_USED };
if (require.main === module) (async () => {
    const chk = process.argv.includes('--check'), G = await game(), a = ratings(G); if (chk && rd('js/cardratings.js') !== a) { console.log('js/cardratings.js is stale'); process.exit(1); } if (!chk) fs.writeFileSync(path.join(ROOT, 'js/cardratings.js'), a);
    const h = page(chk ? G : await game()); if (chk) { const ok = rd('cardranks.html') === h; console.log(ok ? 'fresh' : 'cardranks.html is stale'); process.exit(ok ? 0 : 1); } fs.writeFileSync(path.join(ROOT, 'cardranks.html'), h); console.log('js/cardratings.js, cardranks.html'); process.exit(0);
})();
