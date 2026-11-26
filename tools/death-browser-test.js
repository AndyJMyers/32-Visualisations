const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      setArcanaSuit('major');
      currentIndex = -1;
      currentTrack.textContent = 'A Spot of Gardening';
    });
    await page.locator('#visualizerSelect').selectOption('death', { force: true });
    assert.equal(await page.locator('#fireworkFormSelect option').count(), 5);
    const forms = ['waltz', 'earth', 'rider', 'metamorphosis', 'cards'];
    for (const [i, form] of forms.entries()) {
      await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
      assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
      await page.evaluate(() => applyAlchemicalAdjustment());
      assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
    }
    for (const fullscreen of [false, true]) {
      await page.evaluate(fullscreen => {
        document.querySelector('.player').classList.toggle('visual-fullscreen', fullscreen);
        resizeCanvas();
      }, fullscreen);
      await page.locator('#fireworkFormSelect').selectOption('cards', { force: true });
      await page.mouse.move(0, 0);
      await page.evaluate(() => { fullscreenInfoPulse = null; });
      const box = await page.locator('#visualizer').boundingBox();
      await page.mouse.move(box.x + box.width * .5, box.y + box.height * .4);
      const info = await page.evaluate(() => ({ ...fullscreenInfoPulse }));
      assert.equal(info.track, 'A Spot of Gardening');
      assert.equal(info.alchemy, 'Not Today');
      assert.ok(info.visual.includes('Death'));
      const painted = await page.evaluate(() => {
        const c = visualizer.getContext('2d'), original = c.fillText, words = [];
        c.fillText = function (text, ...args) { words.push(text); return original.call(this, text, ...args); };
        try { drawFullscreenInfo(c); } finally { c.fillText = original; }
        return words;
      });
      assert.ok(painted.includes('A Spot of Gardening') && painted.includes('Not Today'));
      await page.locator('#fireworkFormSelect').selectOption('earth', { force: true });
      await page.mouse.move(box.x + box.width * .51, box.y + box.height * .41);
      assert.equal(await page.evaluate(() => fullscreenInfoPulse.alchemy), 'What the Earth Keeps');
      assert.equal(await page.evaluate(() => {
        fullscreenInfoPulse.startedAt -= 4000;
        drawFullscreenInfo(visualizer.getContext('2d'));
        return fullscreenInfoPulse;
      }), null, 'Information fades away after the hover pulse');
    }
    await page.evaluate(() => { document.querySelector('.player').classList.remove('visual-fullscreen'); resizeCanvas(); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#visualizerSelect').selectOption('death', { force: true });
    const timings = await page.evaluate(() => {
      const canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 720;
      const c = canvas.getContext('2d'), times = {};
      for (const [form] of DeathArcana.forms) {
        const begin = performance.now();
        for (let i = 0; i < 24; i++) DeathArcana.draw(c, 1280, 720, 12000 + i * 80, { form, bass: .7, mid: .5, treble: .4 });
        c.getImageData(0, 0, 1, 1); times[form] = +((performance.now() - begin) / 24).toFixed(2);
      }
      return times;
    });
    assert.deepEqual(errors, []);
    await context.close();
    const mobile = await browser.newContext();
    await mobile.addInitScript(() => { window.AndroidWaveDeck = {}; });
    const phone = await mobile.newPage();
    await phone.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    assert.equal(await phone.evaluate(() => { pulseFullscreenInfo(); return fullscreenInfoPulse; }), null, 'No desktop hover overlay on Android');
    await mobile.close();
    console.log('Death integration and desktop hover information passed; Android hover stays off. 720p render ms/frame:', timings);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
