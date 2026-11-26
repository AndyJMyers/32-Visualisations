const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../death');
const visual = window.DeathArcana;
for (const [w, h] of [[1280, 720], [390, 844]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d');
  const images = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [0, 6000, 12000, 18000, 26000, 31000, 33000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.ok(Number.isFinite(state.phase));
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image;
      else assert.ok(!first.equals(image), 'The scene moves');
      if (time === 18000) {
        images.add(image.toString('base64'));
        if (process.env.DEATH_PREVIEW) fs.writeFileSync(path.join(process.env.DEATH_PREVIEW, `death-${form}-${w}.png`), image);
      }
    }
    visual.draw(c, w, h, 6000, { form });
    const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 6000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), 'Music changes the picture');
  }
  assert.equal(images.size, 5, 'Five distinct alchemies');
  assert.ok(visual.draw(c, w, h, 19000, { form: 'waltz' }).partnerAlpha < .3);
  assert.ok(visual.draw(c, w, h, 31000, { form: 'waltz' }).partnerAlpha > .8);
  assert.ok(visual.draw(c, w, h, 26000, { form: 'earth' }).descent > .8);
  assert.equal(visual.draw(c, w, h, 12000, { form: 'metamorphosis' }).stopped, true);
  assert.equal(visual.draw(c, w, h, 19000, { form: 'metamorphosis' }).stopped, false);
  assert.ok(visual.draw(c, w, h, 28000, { form: 'metamorphosis' }).renewal > .8);
  assert.equal(visual.draw(c, w, h, 18000, { form: 'cards' }).reprieve, true);
  assert.equal(visual.draw(c, w, h, 50000, { form: 'cards' }).reprieve, false);
}
for (const name of ['death.js', 'app.js', 'index.html']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
}
console.log('Death: five alchemies, narrative changes, music response, both layouts, canvas isolation and Android assets passed.');
