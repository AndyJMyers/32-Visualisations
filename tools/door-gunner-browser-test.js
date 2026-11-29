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
      await page.evaluate(() => setArcanaSuit('damned'));
      await page.locator('#visualizerSelect').selectOption('doorgunner', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 6);
      await page.evaluate(() => {
        const draw = DoorGunner.draw; window.gunnerFrames = [];
        DoorGunner.draw = (...args) => { const state = draw(...args); gunnerFrames.push({ travel: state.travel, memory: state.memory, zoom: state.camera.zoom, rain: state.rain }); return state; };
      });
      await page.clock.runFor(18000);
      const frames = await page.evaluate(() => ({ frames: gunnerFrames, active: !!animationId }));
      assert.ok(frames.active && frames.frames.length > 30);
      assert.ok(frames.frames.at(-1).travel > frames.frames[0].travel + 100);
      assert.ok(frames.frames.some(frame => frame.memory > .9), 'Pin-up reverie happens in the live player');
      assert.ok(frames.frames.some(frame => frame.zoom > 1.5), 'Live camera moves into a close-up');
      assert.ok(frames.frames.some(frame => frame.rain > .7), 'A shower develops during the flight');
      for (const [i, form] of ['jungle', 'delta', 'monsoon', 'night', 'surf', 'orange'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.clock.runFor(500);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'} Door Gunner: catalogue, live flight, memory and all alchemies passed.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
