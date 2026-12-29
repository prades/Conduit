// The draft sheets of the proposed gear (docs/CARD-REDESIGN.md §5.3): the game's own gear card faces with the drafts' words and products. node design/cards/gear/draft-sheets.js (after draft-products.js)
const { chromium } = require('playwright'); const D = __dirname + '/';
const G = { elsewhere: [
 ['long_stride','LONG STRIDE','unrefined','tactic','','Its MOVE goes {{1 hex}} farther.',1],
 ['sure_footing','SURE FOOTING','unrefined','tactic','','Nothing can push or pull it.',1],
 ['relay','RELAY','refined','tactic','','<<After its MOVE:>> the next ally to act gets a free step of {{1 hex}}.',1],
 ['running_start','RUNNING START','refined','tactic','','<<After its MOVE:>> {{+25%}} damage on its next attack.',0],
 ['hard_to_find','HARD TO FIND','precision','tactic','','<<After its MOVE:>> attacks on it are {{20%}} likelier to miss, until its next turn.',0],
 ['return_receipt','RETURN RECEIPT','precision','tactic','','<<First MODIFY card on it each battle:>> back in your hand next round.',0],
 ['special_pickup','SPECIAL PICKUP','precision','element','flux','Its basic hit pulls the enemy {{1 hex}} closer.',0],
 ['bodyguard','BODYGUARD','prototype','tactic','','<<Once a battle:>> it takes the hit that would knock out an ally beside it.',1],
 ['return_to_sender','RETURN TO SENDER','prototype','tactic','','<<First status put on it each battle:>> goes back to the enemy who sent it.',0],
 ['no_show','NO SHOW','lustrous','tactic','','The {{first}} attack on it each battle misses.',0]],
 kelvin: [
 ['level_sight','LEVEL SIGHT','unrefined','tactic','','Its attacks are {{10%}} likelier to hit.',0],
 ['patient_hunter','PATIENT HUNTER','refined','tactic','','{{+30%}} damage to an enemy whose [[BLOCK]] just ended.',1],
 ['reach','REACH','precision','tactic','','Its basic attack reaches {{1 hex}} farther.',1],
 ['chorus','CHORUS','prototype','tactic','','<<Every ally already hit this enemy this round:>> {{+50%}} damage.',1],
 ['one_shot','ONE SHOT','lustrous','tactic','','<<First attack each battle:>> it cannot miss, and does {{+50%}} damage.',0]],
 honeybane: [
 ['bedside_manner','BEDSIDE MANNER','refined','tactic','','<<Each turn:>> the most hurt ally beside it heals {{3%}}.',0],
 ['slow_release','SLOW RELEASE','precision','tactic','','When it puts [[POISONED]] on an enemy, it lasts {{1 turn}} longer.',0],
 ['shared_remedy','SHARED REMEDY','prototype','tactic','','<<When it heals:>> allies beside it heal {{half}} as much.',0]] };
const T = { elsewhere: ['ELSEWHERE', '#b48cff', '10 new pieces'], kelvin: ['KELVIN+CROSS', '#8fdcff', '5 new pieces'], honeybane: ['HONEYBANE', '#ffc04a', '3 new pieces'] };
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [out, ms] of [['1-elsewhere', ['elsewhere']], ['2-kelvin-honeybane', ['kelvin', 'honeybane']]]) {
    const p = await b.newPage({ viewport: { width: 1240, height: 700 }, deviceScaleFactor: 2 }); p.setDefaultTimeout(60000); await p.goto('file://' + require('path').join(__dirname, '../../../game.html') + '?engine=3d&battles=cards&instinct&uniform&tutorial=skip&dev'); await p.waitForFunction(() => typeof cardFaceHTML === 'function' && typeof IMG_GOODS !== 'undefined' && typeof gearFrom === 'function');
    const h = await p.evaluate(async ([G, T, ms, D]) => { const src = goodsSrc, mk = cardMakerOf, ft = equipFaceText, by = {}; for (const m of ms) for (const c of G[m]) by[c[0]] = [m, c]; const g = id => Object.prototype.hasOwnProperty.call(by, id);
      window.goodsSrc = id => g(id) ? 'file://' + D + 'products/' + id + '.webp' : src(id); window.cardMakerOf = id => g(id) ? by[id][0] : mk(id); window.equipFaceText = c => c && g(c.id) ? by[c.id][1][5] : ft(c);
      const st = document.createElement('style'); st.textContent = '#dr{position:absolute;left:0;top:0;width:1240px;box-sizing:border-box;padding:26px 24px 22px;background:linear-gradient(#1b2030,#10131d);z-index:99999;font-family:inherit}.dh{display:flex;align-items:baseline;gap:14px;margin:0 6px 12px;font:800 26px system-ui;letter-spacing:.02em}.dh span{font:600 16px system-ui;color:#aeb8d0;letter-spacing:0}.dw{display:flex;flex-wrap:wrap;gap:12px 14px;margin:0 6px 24px}.dc{width:224px;position:relative}.dl{font:700 13px system-ui;color:#0c1018;background:#ffe27a;border-radius:8px;padding:4px 9px;display:inline-block;margin:7px 0 0;}.ds{height:34px;text-align:center}';
      document.head.appendChild(st); const R = document.createElement('div'); R.id = 'cardsRoot'; const I = document.createElement('div'); I.id = 'dr'; R.appendChild(I); R.style.cssText = 'position:absolute;left:0;top:0;width:1240px;height:auto;overflow:visible;display:block;z-index:99999;padding:0;background:none';
      for (const m of ms) { const H = document.createElement('div'); H.className = 'dh'; H.style.color = T[m][1]; H.innerHTML = T[m][0] + '<span>' + T[m][2] + '</span>'; I.appendChild(H); const W = document.createElement('div'); W.className = 'dw'; I.appendChild(W);
        for (const c of G[m]) { const d = document.createElement('div'); d.className = 'dc'; const f = _cdCard({ id: c[0], name: c[1], rarity: c[2], kind: c[3], match: c[4] || undefined, tactic: { kind: 'draft' } }, ''); f.style.cssText += ';width:224px;height:314px;margin:0;padding:0'; d.appendChild(f); const s = document.createElement('div'); s.className = 'ds'; if (c[6]) s.innerHTML = '<span class="dl">You liked this idea before</span>'; d.appendChild(s); W.appendChild(d); } }
      document.body.textContent = ''; document.body.appendChild(R); document.body.style.cssText = 'margin:0;overflow:visible;height:auto;position:static'; document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); await document.fonts.ready; await new Promise(r => setTimeout(r, 2500)); return [I.offsetHeight, [...document.querySelectorAll('.fc-fx')].map(e => e.scrollHeight - e.clientHeight).join()]; }, [G, T, ms, D]);
    console.log(out, h[0], 'over: ' + h[1]); await p.setViewportSize({ width: 1240, height: h[0] }); await p.waitForTimeout(500); await p.screenshot({ path: D + 'draft-' + out + '.png' }); await p.close(); }
  await b.close(); })();
