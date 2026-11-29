const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../the-world');
const visual = window.TheWorld;
assert.equal(visual.forms.length, 5);
assert.equal(visual.recipes.length, 5);
assert.ok(visual.stateAt(0).zoom > 5);
assert.equal(visual.stateAt(12000).zoom, 1);
assert.equal(visual.stateAt(36000).wreathOpen, 1);
assert.deepEqual([4000, 12000, 20000, 28000, 36000].map(t => visual.stateAt(t).material), visual.materials);
assert.deepEqual([3000, 15000, 27000, 39000].map(t => visual.stateAt(t, 'drop').worldLayer), visual.layers);
assert.ok(visual.stateAt(11500, 'drop').portal > .9);
assert.equal(visual.stateAt(30000, 'dance').pullback, 1);
assert.equal(visual.stateAt(16000, 'dance').misstep, 1);
assert.equal(visual.stateAt(24000, 'dance').reconciliation, 1);
assert.equal(visual.stateAt(18000, 'home').shoesOff, 1);
assert.equal(visual.stateAt(25000, 'home').kettleOn, 1);
assert.equal(visual.stateAt(36000, 'home').greeting, 1);
assert.equal(visual.stateAt(30000, 'unfinished').cities, 1);
assert.ok(visual.stateAt(46000, 'unfinished').followFool > .7);
assert.notEqual(visual.stateAt(0).token, visual.stateAt(48000).token);
if (process.env.WORLD_PREVIEW) fs.mkdirSync(process.env.WORLD_PREVIEW, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), unique = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [1000, 5000, 12000, 16000, 22000, 27000, 35000, 38000, 44000, 47500, 48000, 56000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const png = canvas.toBuffer('image/png');
      if (!first) first = png; else assert.ok(!first.equals(png), `${form} moves`);
      if (time === 16000) unique.add(png.toString('base64'));
      if (process.env.WORLD_PREVIEW && [12000, 22000, 35000, 44000].includes(time)) fs.writeFileSync(path.join(process.env.WORLD_PREVIEW, `${form}-${w}-${time}.png`), png);
    }
    visual.draw(c, w, h, 8000, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 8000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} responds to music`);
  }
  assert.equal(unique.size, 5);
}
for (const file of ['the-world.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'), `Android ${file} matches`);
console.log('The World: five timelines, musical response, three aspect ratios, loop changes and Android parity passed.');
