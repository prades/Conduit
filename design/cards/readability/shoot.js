// Makes the PNGs of docs/CARD-READABILITY.md from mock.html: node design/cards/readability/shoot.js (Playwright's Chromium; device scale 2, an iPad's 1024 points wide)
const { chromium } = require('playwright'); const path = require('path');
const boards = ['problems', 'grammar', 'types', 'keywords', 'tactic', 'attack', 'equip', 'fan', 'options'];
(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await (await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 })).newPage();
  await page.goto('file://' + path.join(__dirname, 'mock.html')); await page.waitForTimeout(800); await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < boards.length; i++) { const el = await page.$('#b-' + boards[i]); await el.screenshot({ path: path.join(__dirname, String(i + 1).padStart(2, '0') + '-' + boards[i] + '.png') }); console.log('made', boards[i]); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
