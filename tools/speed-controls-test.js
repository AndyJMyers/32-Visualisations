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
      const times = await page.evaluate(() => {
        let now = 1000;
        Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
        const baseSpeed = fireworkSpeed.value;
        fireworkSpeed.value = '1';
        Object.assign(sceneSpeedClock, { visual: null, last: null, time: 0 });
        carAgitationGear = 2;
        const start = visualSceneTime(true, 8000);
        now += 100;
        const cruise = visualSceneTime(true, 8000);
        carAgitationGear = 4;
        const shift = visualSceneTime(true, 8000);
        now += 100;
        const redline = visualSceneTime(true, 8000);
        visualSceneTime(false, 8000);
        now += 5000;
        const resume = visualSceneTime(true, 8000);
        delete performance.now;
        fireworkSpeed.value = baseSpeed;
        return { start, cruise, shift, redline, resume };
      });
      assert.deepEqual(times, { start: 8000, cruise: 8100, shift: 8100, redline: 8282, resume: 8282 });
      const button = page.locator(mobile ? '#carAgitationButton' : '#desktopSpeedButton');
      await button.waitFor({ state: 'visible' });
      await page.evaluate(() => { carAgitationGear = 2; updateCarAgitationLabel(); });
      const base = await page.evaluate(() => Number(fireworkSpeed.value) || 1);
      for (const [name, multiplier] of [['Hot', 1.38], ['Redline', 1.82], ['Cool', .42], ['Rolling', .68], ['Cruise', 1]]) {
        await button.click();
        assert.ok((await button.getAttribute('aria-label')).includes(name));
        assert.equal(await page.locator('#desktopSpeedLabel').textContent(), name);
        assert.equal(await page.evaluate(() => fireworkSpeedMultiplier()), base * multiplier);
        assert.ok(await button.evaluate(el => el.classList.contains('speed-shift')));
        assert.equal(await page.evaluate(() => audio.playbackRate), 1, 'Music is not sped up');
      }
      await button.click();
      await page.evaluate(() => saveSessionNow());
      await page.reload({ waitUntil: 'networkidle' });
      assert.ok((await button.getAttribute('aria-label')).includes('Hot'), 'Gear survives reload');
      if (process.env.SPEED_PREVIEW) await page.screenshot({ path: `${process.env.SPEED_PREVIEW}-${mobile ? 'mobile' : 'desktop'}.png` });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await button.click();
      assert.equal(await button.evaluate(el => getComputedStyle(el, '::after').animationName), 'none');
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('Speed controls: desktop and Android visibility, five gears, shared labels, visual multiplier, unchanged music, persistence and reduced motion passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
