const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../android-couture');
const visual = window.AndroidCouture;
assert.equal(visual.storyAt(0, 0).name, 'loss');
assert.ok(visual.storyAt(0, 0).smile < 0 && visual.storyAt(0, 0).tear > .5);
assert.equal(visual.storyAt(16, 0).name, 'recognition');
assert.equal(visual.storyAt(32, 0).name, 'affection');
assert.equal(visual.storyAt(40, 0).name, 'unanswered');
assert.equal(visual.storyAt(40, 1).name, 'love returned');
assert.equal(visual.storyAt(56, 0).name, 'redemption');
assert.equal(visual.storyAt(104, 0).name, 'love returned', 'Love alternates between returned and unreturned');
assert.equal(visual.storyAt(32, 0, 1).name, 'looking away');
assert.equal(visual.storyAt(32, 1, 1).name, 'answering');
assert.ok(visual.storyAt(32, 1, 1).reach > .5, 'The partner answers the approach');
assert.equal(visual.suspenseAt(0).opacity, 0);
assert.equal(visual.suspenseAt(12).opacity, 1);
assert.equal(visual.suspenseAt(18).opacity, 0);
assert.equal(visual.suspenseAt(45).opacity, 1);
assert.equal(visual.suspenseAt(50).opacity, 0);
assert.equal(visual.storyAt(58, 1).welcome, 1, 'The ending offers an embrace');
assert.equal(visual.storyAt(64, 1).welcome, 0, 'The gesture resets for a new story');
for (let boundary = 8; boundary <= 128; boundary += 8) {
  const before = visual.storyAt(boundary - .001, 1), after = visual.storyAt(boundary, 1);
  for (const key of ['smile', 'worry', 'gaze', 'eyes', 'tear', 'tilt', 'reach', 'blush', 'heart']) {
    assert.ok(Math.abs(before[key] - after[key]) < .001, `${key} blends across story beats`);
  }
}
for (const [w, h] of [[1280, 600], [390, 844]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d');
  const images = new Set();
  for (const [i, [form]] of visual.forms.entries()) {
    let start;
    for (const time of [0, 3000, 6500, 12000, 14000, 23000, 31000, 33000, 40000, 51000, 56000, 58000, 62000, 104000]) {
      const result = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(result.form, form);
      assert.equal(result.models, [1, 2, 3, 1][i]);
      assert.ok(Number.isFinite(result.story.lead.smile));
      if (time === 12000) assert.equal(result.suspense, 1);
      if (time === 51000) assert.equal(result.confrontation, 1);
      if (time === 58000) assert.equal(result.story.lead.welcome, 1);
      assert.ok(Number.isFinite(result.zoom) && result.zoom >= 1);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const image = canvas.toBuffer('image/png');
      if (time === 0) start = image;
      else assert.ok(!image.equals(start), 'Poses, light, camera and textiles move');
      if (time === 3000) {
        images.add(image.toString('base64'));
        if (process.env.COUTURE_PREVIEW) fs.writeFileSync(`${process.env.COUTURE_PREVIEW}-${form}-${w}.png`, image);
      }
      if (process.env.COUTURE_PREVIEW && i === 1 && [12000, 40000, 51000, 58000, 62000].includes(time)) {
        fs.writeFileSync(`${process.env.COUTURE_PREVIEW}-story-${w}-${time}.png`, image);
      }
    }
    visual.draw(c, w, h, 5000, { form });
    const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 5000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), 'Music changes the scene');
    const burst = visual.draw(c, w, h, 5000, { form });
    assert.ok(burst.glitter.count >= 340, 'A full fan of glitter crosses the canvas');
    const reverse = visual.draw(c, w, h, 19000, { form });
    assert.equal(reverse.glitter.side, -burst.glitter.side, 'The next throw comes from the opposite side');
    assert.equal(visual.draw(c, w, h, 12000, { form }).glitter.count, 0, 'Glitter clears between throws');
    assert.equal(c.globalAlpha, 1, 'Glitter opacity does not leak');
  }
  assert.equal(images.size, 4, 'Alchemies are visually distinct');
}
for (const name of ['android-couture.js', 'app.js', 'index.html']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
}
console.log('Android couture: four compositions, camera cycle, animation, music response, canvas isolation and Android assets passed in both formats.');
