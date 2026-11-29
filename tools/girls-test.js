const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../girls');
const visual = window.Girls;
assert.equal(visual.forms.length, 4);
assert.equal(visual.recipes.length, 4);
assert.ok(visual.stateAt(15500).tongue > .9);
assert.equal(visual.stateAt(19000).tongue, 0);
assert.notEqual(visual.stateAt(1000).fanOpen, visual.stateAt(5000).fanOpen);
assert.ok(visual.stateAt(12000).pout > .9);
if (process.env.GIRLS_PREVIEW) fs.mkdirSync(process.env.GIRLS_PREVIEW, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), unique = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [1000, 4000, 8000, 12000, 15500, 22000, 27500]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const png = canvas.toBuffer('image/png');
      if (!first) first = png; else assert.ok(!first.equals(png), `${form} moves`);
      if (time === 8000) unique.add(png.toString('base64'));
      if (process.env.GIRLS_PREVIEW && [4000, 12000, 22000].includes(time)) fs.writeFileSync(path.join(process.env.GIRLS_PREVIEW, `${form}-${w}-${time}.png`), png);
    }
    visual.draw(c, w, h, 8000, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 8000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} responds to music`);
  }
  assert.equal(unique.size, 4);
  assert.equal(visual.draw(c, w, h, 8000, { form: 'unknown' }).scene, 'fans');
}
for (const file of ['girls.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'), `Android ${file} matches`);
console.log('Girls: four distinct animated scenes, expression timing, music response, aspect ratios and Android parity passed.');
