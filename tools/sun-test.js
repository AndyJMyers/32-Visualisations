const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../sun');
const visual = window.TheSun;
assert.equal(visual.forms.length, 4);
assert.equal(visual.recipes.length, 4);
assert.equal(visual.stateAt(2000).scene, 'earthbound');
assert.equal(visual.stateAt(18000).scene, 'true scale');
assert.equal(visual.stateAt(30000).scene, 'into the furnace');
assert.equal(visual.stateAt(45000).scene, 'homecoming');
assert.equal(visual.stateAt(66000).scene, 'true scale');
assert.ok(visual.stateAt(5000, 'furnace', { bass: 1 }).loopHeight > visual.stateAt(5000, 'furnace').loopHeight);
assert.ok(visual.stateAt(5000, 'wind', { treble: 1 }).particleSpeed > visual.stateAt(5000, 'wind').particleSpeed);
assert.equal(visual.stateAt(0, 'eclipse').eclipseOpen, 0);
assert.equal(visual.stateAt(18000, 'eclipse').eclipseOpen, 1);
if (process.env.SUN_PREVIEW) fs.mkdirSync(process.env.SUN_PREVIEW, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), scenes = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [0, 4000, 11000, 18000, 25000, 32000, 45000, 47999, 48000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .5, mid: .4, treble: .3 });
      assert.equal(state.form, form);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      if (form === 'sky' && time === 18000) assert.ok(Math.abs(state.sunRadius / state.moonRadius - 400) < 1e-8, 'Physical diameter comparison really is 400:1');
      if (form === 'sky' && time === 0) assert.equal(state.sunRadius, state.moonRadius, 'Earthbound opening has equal apparent diameters');
      if (form === 'eclipse' && time === 18000) assert.ok(Math.abs(state.sunRadius / state.moonRadius - 400) < 1e-8);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image; else assert.ok(!first.equals(image), `${form} moves without an audio buffer`);
      if (time === 18000) scenes.add(image.toString('base64'));
      if (process.env.SUN_PREVIEW && [4000, 18000, 32000].includes(time)) fs.writeFileSync(path.join(process.env.SUN_PREVIEW, `sun-${form}-${w}-${time}.png`), image);
    }
    visual.draw(c, w, h, 5000, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 5000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} visibly reacts to music`);
  }
  assert.equal(scenes.size, 4, 'All four alchemies have different compositions');
  assert.equal(visual.draw(c, w, h, 0, { form: 'unknown' }).form, 'sky');
}
for (const file of ['sun.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'), `Android ${file} matches`);
console.log('The Sun: scale reveal, four worlds, animated plasma, musical activity, aspect ratios and Android parity passed.');
