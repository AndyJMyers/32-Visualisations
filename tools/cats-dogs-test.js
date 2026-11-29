const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../cats-dogs');
const visual = window.CatsDogs;
assert.equal(visual.forms.length, 4);
assert.equal(visual.recipes.length, 4);
assert.equal(visual.stateAt(4000).theft, 1);
assert.equal(visual.stateAt(12000).chase, 1);
assert.equal(visual.stateAt(22000).returnRun, 1);
assert.equal(visual.stateAt(12000).bump, 1);
assert.equal(visual.stateAt(6500, 'workshop').lever, 1);
assert.equal(visual.stateAt(21000, 'workshop').parcels, 5);
assert.equal(visual.stateAt(16000, 'shepherd').sheepGather, 1);
assert.equal(visual.stateAt(13000, 'truce').settle, 1);
assert.equal(visual.stateAt(16000, 'truce').boop, 1);
assert.equal(visual.stateAt(1000).sausageOwner, 'table');
assert.equal(visual.stateAt(5000).sausageOwner, 'cat');
assert.equal(visual.stateAt(9000).sausageOwner, 'mouse');
assert.equal(visual.stateAt(14000).mouseEscape, 1);
assert.equal(visual.stateAt(16000, 'workshop').cheeseEscape, 1);
assert.equal(visual.stateAt(12000, 'shepherd').mouseConduct, true);
assert.equal(visual.stateAt(8000, 'truce').mouseDJ, 1);
if (process.env.CATSDOGS_PREVIEW) fs.mkdirSync(process.env.CATSDOGS_PREVIEW, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), unique = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [1000, 4000, 6500, 12000, 16000, 21000, 23500]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const png = canvas.toBuffer('image/png');
      if (!first) first = png; else assert.ok(!first.equals(png), `${form} moves`);
      if (time === 12000) unique.add(png.toString('base64'));
      if (process.env.CATSDOGS_PREVIEW && [4000, 12000, 16000].includes(time)) fs.writeFileSync(path.join(process.env.CATSDOGS_PREVIEW, `${form}-${w}-${time}.png`), png);
    }
    visual.draw(c, w, h, 8000, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 8000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} responds to music`);
  }
  assert.equal(unique.size, 4);
  assert.equal(visual.draw(c, w, h, 8000, { form: 'unknown' }).scene, 'chase');
}
for (const file of ['cats-dogs.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'), `Android ${file} matches`);
console.log('Cats and Dogs: theft, chase, delegation, parcels, flock gathering, truce, music response, three aspect ratios and Android parity passed.');
