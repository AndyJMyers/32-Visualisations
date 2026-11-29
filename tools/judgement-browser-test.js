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
      await page.locator('#visualizerSelect').selectOption('judgement', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 5);
      await page.evaluate(() => {
        const draw = Judgement.draw; window.judgementFrames = [];
        Judgement.draw = (...args) => { const state = draw(...args); judgementFrames.push({ time: args[3], zoom: state.zoom, awake: state.awakenings.filter(v => v > .9).length, sleeper: state.sleeper }); return state; };
      });
      await page.clock.runFor(19000);
      const result = await page.evaluate(() => ({ frames: judgementFrames, active: !!animationId, paused: audio.paused }));
      assert.ok(result.active && result.paused && result.frames.length > 30);
      assert.ok(result.frames.some(frame => frame.zoom > 5));
      assert.ok(result.frames.some(frame => frame.zoom === 1 && frame.awake >= 5));
      assert.ok(result.frames.some(frame => frame.sleeper === 'under the blanket'));
      for (const [i, form] of ['trump', 'review', 'engine', 'morning', 'gates'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.clock.runFor(400);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'} Judgement: live pullback, successive awakenings, sleeper and five Alchemy controls passed.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
