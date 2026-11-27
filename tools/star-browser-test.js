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
      await page.locator('#visualizerSelect').selectOption('thestar', { force: true });
      assert.equal(await page.locator('#fireworkFormSelect option').count(), 3);
      assert.equal(await page.locator('#fireworkFormSelect').inputValue(), 'shore');
      await page.evaluate(() => {
        const draw = TheStar.draw; window.starFrames = [];
        TheStar.draw = (...args) => { const state = draw(...args); starFrames.push({ time: args[3], rayAngle: state.rayAngle, meteors: state.meteors, expression: state.expression.name, beaver: state.personalities.beaver?.action }); return state; };
      });
      await page.clock.runFor(21000);
      const frames = await page.evaluate(() => ({ frames: starFrames, paused: audio.paused, active: !!animationId }));
      assert.ok(frames.paused && frames.active, 'The Star animates while music is paused');
      assert.ok(frames.frames.length > 30);
      assert.ok(frames.frames.at(-1).time > frames.frames[0].time + 3000);
      assert.ok(frames.frames.at(-1).rayAngle > frames.frames[0].rayAngle, 'Rays move through live frames');
      assert.ok(frames.frames.some(frame => frame.meteors > 0), 'A shooting star crosses the actual idle preview');
      for (const expression of ['eye contact', 'smile', 'pout', 'pretending not to look']) assert.ok(frames.frames.some(frame => frame.expression === expression), `The live preview reaches ${expression}`);
      for (const action of ['fetch', 'gnaw', 'carry home', 'place branch', 'tail slap']) assert.ok(frames.frames.some(frame => frame.beaver === action), `The beaver visibly progresses through ${action}`);
      for (const [i, form] of ['shore', 'well', 'cosmos'].entries()) {
        await page.locator('#fireworkFormSelect').selectOption(form, { force: true });
        assert.equal(await page.evaluate(() => alchemyRecipeIndex()), i);
        await page.evaluate(() => applyAlchemicalAdjustment());
        assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(), form);
      }
      assert.deepEqual(errors, []);
      console.log(`${mobile ? 'Android layout' : 'Desktop'} Star integration passed: live clock, meteors, all Alchemy controls and catalogue.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
