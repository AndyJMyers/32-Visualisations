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
      await page.clock.install();
      await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
      await page.evaluate(() => setArcanaSuit('major'));
      await page.locator('#visualizerSelect').selectOption('theworld', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 5);
      assert.equal(await page.evaluate(() => arcanaSuits.find(s => s.id === 'major').visuals.length), 22);
      await page.evaluate(() => {
        const draw = TheWorld.draw; window.worldFrames = [];
        TheWorld.draw = (...args) => { const state = draw(...args); worldFrames.push({ zoom: state.zoom, material: state.material }); return state; };
      });
      await page.clock.runFor(12000);
      const frames = await page.evaluate(() => worldFrames);
      assert.ok(frames.length > 30);
      assert.ok(frames.some(f => f.zoom > 5));
      assert.ok(frames.some(f => f.zoom === 1 && f.material === 'feathers'));
      for (const [i, form] of ['wreath', 'drop', 'dance', 'home', 'unfinished'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.clock.runFor(400);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'}: The World live camera, 22 cards and five Alchemy controls passed.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
