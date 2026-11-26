const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../temperance');
const visual = window.Temperance;
for (const [w, h] of [[1280, 720], [390, 844]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), images = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [0, 6000, 10000, 16080, 21000, 31000, 33000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.ok(Number.isFinite(state.phase));
      assert.equal(c.globalAlpha, 1); assert.equal(c.getTransform().a, 1);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image;
      else assert.ok(!first.equals(image), 'The scene moves');
      if (time === 6000) {
        images.add(image.toString('base64'));
        if (process.env.TEMPERANCE_PREVIEW) fs.writeFileSync(path.join(process.env.TEMPERANCE_PREVIEW, `temperance-${form}-${w}.png`), image);
      }
    }
    visual.draw(c, w, h, 6000, { form });
    const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 6000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), 'Music changes the picture');
  }
  assert.equal(images.size, 5, 'Alchemies have different staging and imagery');
  for (let t = 0; t < 64000; t += 3000) {
    const pour = visual.draw(c, w, h, t, { form: 'pour' });
    assert.ok(Math.abs(pour.exchange + pour.received - 1) < 1e-12, 'Liquid is conserved');
    const mean = visual.draw(c, w, h, t, { form: 'mean', bass: 1 });
    assert.ok(Math.abs(mean.imbalance) < 1 && mean.equilibrium > 0, 'The balance remains bounded');
  }
  assert.ok(visual.draw(c, w, h, 10000, { form: 'supper' }).excess > .9);
  assert.equal(visual.draw(c, w, h, 21000, { form: 'supper' }).correction, 1);
  assert.ok(visual.draw(c, w, h, 21000, { form: 'whisky' }).glass > visual.draw(c, w, h, 0, { form: 'whisky' }).glass);
}
for (const name of ['temperance.js', 'app.js', 'index.html']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
}
console.log('Temperance: five distinct alchemies, animation, music response, liquid conservation, corrective reactions, bounded balance, both layouts and Android assets passed.');
