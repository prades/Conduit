// A card battle at the iPad's size, in planning, with an elemental squad and energy on (the glass-look drafts, docs/UI-STYLE.md "The glass look")
const { chromium } = require('playwright');
async function battle(opts = {}) {
  const W = opts.W || 1366, H = opts.H || 886, DSF = opts.DSF || 1, RB = opts.RB || 'carrier_ice';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (/^orbs/.test(m.text())) console.log(m.text()); });
  await p.goto('file:///home/user/Conduit/game.html?dev&tutorial=skip&engine=3d&battles=cards&instinct' + (opts.q || ''));
  await p.waitForFunction(() => typeof circuitRobots === 'function' && gameState.running && typeof VIEW3D !== 'undefined' && VIEW3D.showing && circuitRobots().length, null, { timeout: 120000 });
  await p.evaluate((RB) => { facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    for (const f of followers.slice()) if (f && f.isFollower && f.team === 'green') { const i = followers.indexOf(f); followers.splice(i, 1); }
    const r = circuitRobots().find(q => q.id === RB); player.x = player.targetX = player.visualX = r.x - 2; player.y = player.targetY = player.visualY = r.y;
    for (const s of [{ element: 'fire', role: 'sniper', evolved: true, level: 12 }, { element: 'flux', role: 'brawler', evolved: true, level: 12 }, { element: 'electric', role: 'camper', evolved: true, level: 12 }]) { const f = testChamberMember(s, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; } }
    if (typeof partySync === 'function') partySync(false);
  }, RB);
  await p.waitForTimeout(2500);
  await p.evaluate((RB) => { if (typeof dialogueClear === 'function') dialogueClear(); circuitChallenge(RB); }, RB);
  await p.waitForFunction(() => cardBattleActive() && _cb.turn && _cb.turn.who === 'you' && !_cb.playing && _cb.k >= 1, null, { timeout: 120000 });
  await p.evaluate((opts) => { const S = _cbSquad().filter(f => f && f !== player);
    _cb.en.hand = ['fire', 'flux', 'electric', 'fire'];
    _cb.tc.hand = ['heavy_blow', 'res_warp_field', 'elem_surge'];
    const want = opts.on || [['fire', 'flux', 'fire'], ['flux', 'flux', 'electric'], ['electric', 'electric']];
    S.forEach((f, i) => _cb.en.on.set(f, want[i] || []));
    _cbRefresh(); }, { on: opts.on || null });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { if (typeof dialogueClear === 'function') dialogueClear(); });
  return { b, p, errs };
}
module.exports = { battle };
