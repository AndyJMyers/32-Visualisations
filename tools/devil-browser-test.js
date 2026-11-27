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
      await page.locator('#visualizerSelect').selectOption('thedevil', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 5);
      const starts = await page.evaluate(() => {
        const original = TheDevil.draw, times = [];
        TheDevil.draw = (...args) => { times.push(args[3]); return original(...args); };
        try {
          fireworkFormSelect.value = 'orchard';
          sceneSpeedClock.visual = null;
          drawAutumnFrame(visualizer.getContext('2d'), new Uint8Array(16));
          sceneSpeedClock.time = 30000;
          fireworkFormSelect.value = 'casino';
          drawAutumnFrame(visualizer.getContext('2d'), new Uint8Array(16));
        } finally { TheDevil.draw = original; }
        return times;
      });
      assert.deepEqual(starts, [1000, 1000], 'Every Devil alchemy begins before the bargain');
      for (const [i, form] of ['orchard', 'kingdoms', 'ballroom', 'casino', 'collar'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      const timings = await page.evaluate(() => {
        const canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 720;
        const c = canvas.getContext('2d'), times = {};
        for (const [index, [form]] of TheDevil.forms.entries()) {
          const begin = performance.now();
          for (let i = 0; i < 24; i++) TheDevil.draw(c, 1280, 720, 21000 + i * 80, { form, bass: .7, mid: .5, treble: .4 });
          c.getImageData(0, 0, 1, 1); times[form] = +((performance.now() - begin) / 24).toFixed(2);
          const innocent = TheDevil.draw(c, 1280, 720, 1000, { form });
          const aftermath = TheDevil.draw(c, 1280, 720, 31000, { form });
          if (innocent.innocence <= aftermath.innocence) throw Error(`Missing loss of innocence in ${form}`);
          const quiet = TheDevil.draw(c, 1280, 720, 7000, { form });
          const loud = TheDevil.draw(c, 1280, 720, 7000, { form, bass: 1, mid: 1, treble: 1 });
          if (loud.performance.bounce <= quiet.performance.bounce + 3.3) throw Error(`Character does not respond to music in ${form}`);
          if (loud.performance.tailTip[1] >= quiet.performance.tailTip[1] - 40) throw Error(`Tail does not respond to bass in ${form}`);
          const closeTime = [30000, 32000, 31000, 32000, 6500][index];
          const near = TheDevil.draw(c, 1280, 720, closeTime, { form });
          const macro = TheDevil.draw(c, 1280, 720, closeTime + 2000, { form });
          if (near.serpent.front !== 1 || macro.serpent.macro !== 1 || macro.serpent.zoom <= near.serpent.zoom) throw Error(`Missing serpent close-up in ${form}`);
        }
        const begin = performance.now();
        for (let i = 0; i < 18; i++) TheDevil.draw(c, 1280, 720, 31000 + i * 80, { form: 'orchard', bass: .7, mid: .5, treble: .4 });
        c.getImageData(0, 0, 1, 1); times.serpentMacro = +((performance.now() - begin) / 18).toFixed(2);
        return times;
      });
      if (!mobile) {
        await page.locator('#fireworkFormSelect').selectOption('collar', { force: true });
        assert.equal(await page.evaluate(() => { pulseFullscreenInfo(); return fullscreenInfoPulse.alchemy; }), 'The Open Collar');
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android' : 'Desktop'} Devil integration passed; 720p ms/frame:`, timings);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
