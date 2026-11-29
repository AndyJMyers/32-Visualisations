const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../judgement');
const visual = window.Judgement;
assert.equal(visual.forms.length, 5);
assert.equal(visual.recipes.length, 5);
const arrivals = visual.stateAt(30000, 'gates');
assert.equal(arrivals.souls.filter(soul => soul.heaven && soul.wings === 1 && soul.harp && soul.cloud).length, 3);
assert.equal(arrivals.souls.filter(soul => soul.dancing).length, 3);
assert.equal(arrivals.envy, 1);
assert.ok(visual.stateAt(5000, 'gates').souls[0].travel > 0);
assert.equal(visual.stateAt(2000, 'gates').souls[0].wings, 0, 'Equipment is issued after the verdict, not in the queue');
assert.ok(visual.stateAt(0).zoom > 7);
assert.equal(visual.stateAt(8000).zoom, 1);
assert.ok(visual.stateAt(9000).awakenings[0] > .9);
assert.equal(visual.stateAt(9000).awakenings[6], 0);
assert.ok(visual.stateAt(21000).awakenings.every(value => value === 1));
assert.deepEqual([5000, 15000, 25000, 35000].map(time => visual.stateAt(time, 'review').memoryName), ['kindness', 'betrayal', 'embarrassment', 'forgiveness']);
assert.ok(visual.stateAt(8000, 'review').door > .9);
assert.ok(visual.stateAt(8000, 'engine').assemblies[0] > visual.stateAt(8000, 'engine').assemblies[3]);
assert.equal(visual.stateAt(26000, 'engine').embrace, 1);
assert.equal(visual.stateAt(0, 'morning').eyeOpen, 0);
assert.equal(visual.stateAt(4000, 'morning').eyeOpen, 1);
assert.ok(visual.stateAt(24000, 'morning').bricks > visual.stateAt(9000, 'morning').bricks);
assert.equal(visual.stateAt(4000).sleeper, 'asleep');
assert.equal(visual.stateAt(10000).sleeper, 'one suspicious eye');
assert.equal(visual.stateAt(16000).sleeper, 'under the blanket');
assert.equal(visual.stateAt(27000).sleeper, 'five more minutes');
if (process.env.JUDGEMENT_PREVIEW) fs.mkdirSync(process.env.JUDGEMENT_PREVIEW, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), unique = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [1000, 4000, 8000, 11000, 16000, 21000, 27000, 31000, 39000, 44000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      assert.ok(state.awakenings.every(Number.isFinite));
      const image = canvas.toBuffer('image/png');
      if (!first) first = image; else assert.ok(!first.equals(image), `${form} is animated`);
      if (time === 16000) unique.add(image.toString('base64'));
      if (process.env.JUDGEMENT_PREVIEW && [4000, 11000, 16000, 27000].includes(time)) fs.writeFileSync(path.join(process.env.JUDGEMENT_PREVIEW, `judgement-${form}-${w}-${time}.png`), image);
    }
    visual.draw(c, w, h, 8000, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 8000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} responds visibly to music`);
  }
  assert.equal(unique.size, 5);
  assert.equal(visual.draw(c, w, h, 8000, { form: 'unknown' }).scene, 'trump');
}
for (const file of ['judgement.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'), `Android ${file} matches`);
console.log('Judgement: sequential waking, memory doors, assembly and embrace, rebuilding, musical response, aspect ratios and Android parity passed.');
