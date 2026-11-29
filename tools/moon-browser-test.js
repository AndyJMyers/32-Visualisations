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
      await page.locator('#visualizerSelect').selectOption('themoon', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 3);
      await page.evaluate(() => {
        const draw = TheMoon.draw; window.moonFrames = [];
        TheMoon.draw = (...args) => { const state = draw(...args); moonFrames.push({ time: args[3], expression: state.expression, dog: state.dogAction, crayfish: state.crayfishAction }); return state; };
      });
      await page.clock.runFor(21000);
      const frames = await page.evaluate(() => ({ frames: moonFrames, paused: audio.paused, active: !!animationId }));
      assert.ok(frames.paused && frames.active, 'Moon continues animating while paused');
      assert.ok(frames.frames.length > 30);
      for (const expression of ['blowing silver notes', 'something is not quite right', 'unreasonably pleased']) assert.ok(frames.frames.some(frame => frame.expression === expression), expression);
      assert.ok(frames.frames.some(frame => frame.crayfish === 'take a solo'));
      assert.ok(frames.frames.some(frame => frame.dog === 'dance'));
      for (const [i, form] of ['lounge', 'reflection', 'eclipse'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.clock.runFor(1000);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'} Moon: live expressions, creatures, alchemy switching and catalogue passed.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
