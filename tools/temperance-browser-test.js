const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 } });
      if (mobile) await context.addInitScript(() => { window.AndroidWaveDeck = {}; });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
      await page.evaluate(() => setArcanaSuit('major'));
      await page.locator('#visualizerSelect').selectOption('temperance', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 5);
      for (const [i, form] of ['pour', 'supper', 'worlds', 'whisky', 'mean'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      const timings = await page.evaluate(() => {
        const canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 720;
        const c = canvas.getContext('2d'), times = {};
        for (const [form] of Temperance.forms) {
          const start = performance.now();
          for (let i = 0; i < 18; i++) Temperance.draw(c, 1280, 720, 8000 + i * 80, { form, bass: .7, mid: .5, treble: .4 });
          c.getImageData(0, 0, 1, 1); times[form] = +((performance.now() - start) / 18).toFixed(2);
        }
        return times;
      });
      if (!mobile) assert.equal(await page.evaluate(() => { pulseFullscreenInfo(); return fullscreenInfoPulse.alchemy; }), 'The Perfect Pour');
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android' : 'Desktop'} Temperance integration passed; 720p ms/frame:`, timings);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
