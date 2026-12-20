const { battle } = require('./battle-setup');
(async () => { const { b, p, errs } = await battle({ W: 1366, H: 886, DSF: 1 });
  const info = await p.evaluate(() => {
    const sq = document.querySelector('#cbFan .cf-squad'); const scr = document.querySelector('#cbScreen');
    const S = _cbSquad().filter(f => f !== player).map(f => ({ name: typeof _cbLogName === 'function' ? _cbLogName(f) : f.evolved, ev: f.evolved, el: f.element, lv: f.level, hp: Math.ceil(f.health), mhp: f.maxHealth, on: (_cb.en.on.get(f) || []), ult: ENERGY_COSTS[f.evolved] }));
    const F = _cb.foes.map(a => ({ name: _cbLogName(a), el: a.element, lv: a.level, hp: Math.ceil(a.health), mhp: a.maxHealth }));
    return { squadHTML: sq ? sq.outerHTML.slice(0, 2500) : null, screenKids: scr ? [...scr.children].map(c => c.className + ':' + c.textContent.slice(0, 60)) : null, S, F, round: _cb.round, log: cardBattleLog().slice(-5), inst: _cb.inst && [_cb.inst.level, _cb.inst.ticks], hand: _cb.en.hand };
  });
  console.log(JSON.stringify(info, null, 1)); await p.screenshot({ path: '/tmp/claude-0/s/315078044520/scratchpad/glass-base.png' }); console.log('errs', errs.slice(0, 3)); await b.close(); })();
