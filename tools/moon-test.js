const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../moon');
const moon = window.TheMoon;
assert.equal(moon.forms.length, 3);
assert.equal(moon.recipes.length, 3);
assert.equal(moon.stateAt(6000).expression, 'blowing silver notes');
assert.equal(moon.stateAt(13000).expression, 'something is not quite right');
assert.equal(moon.stateAt(19000).expression, 'unreasonably pleased');
assert.equal(moon.stateAt(9000).crayfishAction, 'take a solo');
assert.equal(moon.stateAt(8000).dogAction, 'howl');
assert.equal(moon.stateAt(14000).dogAction, 'dance');
assert.ok(moon.stateAt(6000, 'lounge', { bass: 1 }).cheeks > moon.stateAt(6000).cheeks);
assert.ok(moon.stateAt(6000, 'lounge', { mid: 1 }).noteReach > moon.stateAt(6000).noteReach);
assert.notEqual(moon.stateAt(2000, 'eclipse').eclipse, moon.stateAt(14000, 'eclipse').eclipse);
const output = process.env.MOON_PREVIEW;
if (output) fs.mkdirSync(output, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), scenes = new Set();
  for (const [form] of moon.forms) {
    let first;
    for (const time of [0, 2000, 6000, 9000, 13000, 16000, 19000, 25000]) {
      const state = moon.draw(c, w, h, time, { form, bass: .5, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.ok(Object.values(state.moon).every(Number.isFinite));
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image; else assert.ok(!first.equals(image), `${form} animates without needing audio`);
      if (time === 6000) scenes.add(image.toString('base64'));
      if (output && [6000, 13000].includes(time)) fs.writeFileSync(path.join(output, `moon-${form}-${w}-${time}.png`), image);
    }
    moon.draw(c, w, h, 6000, { form }); const quiet = canvas.toBuffer('image/png');
    moon.draw(c, w, h, 6000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} responds visibly to music`);
  }
  assert.equal(scenes.size, 3);
  assert.equal(moon.draw(c, w, h, 0, { form: 'unknown' }).scene, 'lounge');
}
for (const file of ['moon.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'), `Android ${file} matches`);
console.log('Moon choreography, music response, distinct alchemies, three aspect ratios and Android parity passed.');
