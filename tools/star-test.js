const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../star');
const visual = window.TheStar;
assert.equal(visual.forms.length, 3);
assert.equal(visual.recipes.length, 3);
for (const [form] of visual.forms) {
  assert.equal(visual.stateAt(4000, form).meteors.length, 1);
  assert.equal(visual.stateAt(12000, form).meteors.length, 0);
  assert.equal(visual.stateAt(40000, form).meteors.length, 1);
  assert.ok(visual.stateAt(4000, form, { bass: 1, treble: 1 }).rayLength > visual.stateAt(4000, form).rayLength + 70);
  assert.ok(visual.stateAt(4000, form, { treble: 1 }).twinkle > visual.stateAt(4000, form).twinkle);
}
assert.equal(visual.stateAt(100).blink, true);
assert.equal(visual.stateAt(1000).blink, false);
assert.equal(visual.expressionAt(4).name, 'eye contact');
assert.ok(visual.expressionAt(8).smile > .9);
assert.ok(visual.expressionAt(11).pout > .9);
assert.ok(visual.expressionAt(14).away > .9);
assert.ok(visual.expressionAt(14.8).peek > .7, 'She steals a glance while pretending not to look');
assert.ok(visual.expressionAt(19.3).wink);
assert.equal(visual.personalityAt(5, 'beaver').action, 'fetch');
assert.equal(visual.personalityAt(9, 'beaver').action, 'gnaw');
assert.equal(visual.personalityAt(12, 'beaver').action, 'carry home');
assert.equal(visual.personalityAt(15.5, 'beaver').action, 'place branch');
assert.ok(visual.personalityAt(16.8, 'beaver').slap > .9);
assert.ok(visual.personalityAt(19, 'beaver').delivered >= 1, 'A deposited branch persists into the next cycle');
assert.equal(visual.personalityAt(11, 'deer').action, 'browse');
assert.equal(visual.personalityAt(11, 'fox').action, 'scratch');
assert.equal(visual.personalityAt(15, 'fox').action, 'curl up');
assert.ok(visual.personalityAt(14.6, 'heron').dip > .9);
assert.ok(visual.personalityAt(16, 'heron').caught);
assert.ok(visual.personalityAt(7, 'seal').yawn > .9);
assert.ok(visual.personalityAt(13, 'whale').breathe > .9);
assert.equal(visual.personalityAt(6.5, 'owl').action, 'inspect the pool');
assert.equal(visual.personalityAt(12, 'manta').action, 'playful bank');
assert.equal(visual.personalityAt(2.5, 'fish').action, 'investigate the falling water');
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), unique = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [0, 1000, 4000, 8000, 11000, 14800, 16000, 19300, 28000, 35000, 40000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .35 });
      assert.equal(state.scene, form);
      assert.ok(state.fauna.length >= 3);
      assert.ok(state.mouths.every(point => point.every(Number.isFinite)));
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image; else assert.ok(!first.equals(image), `${form} moves without audio input`);
      if (time === 8000) unique.add(image.toString('base64'));
      if (process.env.STAR_PREVIEW && [4000, 8000, 11000, 14800, 16000, 19300].includes(time)) fs.writeFileSync(path.join(process.env.STAR_PREVIEW, `star-${form}-${w}-${time}.png`), image);
    }
    visual.draw(c, w, h, 8000, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 8000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} visibly responds to music`);
  }
  assert.equal(unique.size, 3, 'All alchemies have different compositions');
  const paintedDrops = [], ellipse = c.ellipse;
  c.ellipse = function (x, y, rx, ry, ...rest) {
    if (rx === 1 && ry === 1.9) { const m = c.getTransform(); paintedDrops.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); }
    return ellipse.call(this, x, y, rx, ry, ...rest);
  };
  let state;
  try { state = visual.draw(c, w, h, 0); } finally { c.ellipse = ellipse; }
  const scale = Math.max(w / 1200, h / 950);
  for (const mouth of state.mouths) {
    const point = [w / 2 + mouth[0] * scale, h / 2 + mouth[1] * scale];
    assert.ok(paintedDrops.some(drop => Math.hypot(drop[0] - point[0], drop[1] - point[1]) < .001), 'Both water streams start at the painted jug lips');
  }
}
for (const name of ['star.js', 'app.js', 'index.html']) assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
console.log('The Star: three worlds, rays, twinkle, meteor cycles, music response, attached water streams, observers, layouts and Android parity passed.');
