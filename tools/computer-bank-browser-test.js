const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({ viewport: mobile ? { width:390, height:844 } : { width:1440, height:960 } });
      if (mobile) await context.addInitScript(() => { window.AndroidWaveDeck = {}; });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.clock.install();
      await page.goto('http://127.0.0.1:4173/', { waitUntil:'networkidle' });
      await page.evaluate(() => setArcanaSuit('damned'));
      await page.locator('#visualizerSelect').selectOption('computerbank', { force:true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 5);
      await page.evaluate(() => {
        const draw = ComputerBank.draw; window.bankFrames = [];
        ComputerBank.draw = (...a) => { const r = draw(...a); bankFrames.push(r.t); return r; };
      });
      await page.clock.runFor(1500);
      assert.ok(await page.evaluate(() => bankFrames.length > 10 && bankFrames.at(-1) > bankFrames[0]));
      for (const [i, form] of ['batch','cards','printer','tapes','disks'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force:true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.clock.runFor(300);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'}: Computer Bank, idle motion and five alchemies passed.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
