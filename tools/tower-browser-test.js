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
      await page.locator('#visualizerSelect').selectOption('thetower', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 3);
      await page.clock.install();
      await page.locator('#fireworkFormSelect').selectOption('siege', { force: true });
      const first = await page.evaluate(() => ({ time: sceneSpeedClock.time, zoom: TheTower.stateAt(sceneSpeedClock.time, 'siege').zoom }));
      await page.clock.runFor(10000);
      const moving = await page.evaluate(() => ({ time: sceneSpeedClock.time, zoom: TheTower.stateAt(sceneSpeedClock.time, 'siege').zoom, active: !!animationId, paused: audio.paused }));
      assert.equal(moving.paused, true);
      assert.equal(moving.active, true, 'The idle preview keeps requesting frames');
      assert.ok(moving.time > first.time + 3000, 'The narrative clock advances without music');
      assert.ok(moving.zoom < first.zoom, 'The live camera pulls away from the lovers');
      await page.locator('#fireworkFormSelect').selectOption('church', { force: true });
      await page.clock.runFor(35000);
      assert.ok(await page.evaluate(() => TheTower.stateAt(sceneSpeedClock.time, 'church').inside > .5), 'The live preview reaches the baptism interior');
      const starts = await page.evaluate(() => {
        const original = TheTower.draw, times = [];
        TheTower.draw = (...args) => { times.push(args[3]); return original(...args); };
        try {
          fireworkFormSelect.value = 'london'; sceneSpeedClock.visual = null;
          drawAutumnFrame(visualizer.getContext('2d'), new Uint8Array(16));
          sceneSpeedClock.time = 30000; fireworkFormSelect.value = 'church';
          drawAutumnFrame(visualizer.getContext('2d'), new Uint8Array(16));
        } finally { TheTower.draw = original; }
        return times;
      });
      assert.deepEqual(starts, [0, 0], 'Each camera journey starts at its beginning');
      for (const [i, form] of ['london', 'siege', 'church'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      const timings = await page.evaluate(() => {
        const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
        const ctx = c.getContext('2d'), result = {};
        for (const [form] of TheTower.forms) {
          const start = performance.now();
          for (let i = 0; i < 30; i++) TheTower.draw(ctx, 1280, 720, 32000 + i * 100, { form, bass: .7, mid: .5, treble: .4 });
          ctx.getImageData(0, 0, 1, 1); result[form] = (performance.now() - start) / 30;
        }
        return result;
      });
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'} Tower integration passed; ms/frame`, timings);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
