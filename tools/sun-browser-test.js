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
      await page.locator('#visualizerSelect').selectOption('thesun', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 4);
      await page.evaluate(() => {
        const draw = TheSun.draw; window.sunFrames = [];
        TheSun.draw = (...args) => { const state = draw(...args); sunFrames.push({ time: args[3], scene: state.scene, ratio: state.sunRadius / state.moonRadius }); return state; };
      });
      await page.clock.runFor(24000);
      const frames = await page.evaluate(() => ({ frames: sunFrames, active: !!animationId, paused: audio.paused }));
      assert.ok(frames.active && frames.paused && frames.frames.length > 30);
      for (const scene of ['earthbound', 'leaving the small sky', 'true scale', 'into the furnace']) assert.ok(frames.frames.some(frame => frame.scene === scene), scene);
      assert.ok(frames.frames.some(frame => Math.abs(frame.ratio - 400) < 1e-6), 'The real scale reveal happens in live playback');
      for (const [i, form] of ['sky', 'furnace', 'eclipse', 'wind'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.clock.runFor(300);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'} Sun: live scale journey, paused animation, four Alchemy controls and catalogue passed.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
