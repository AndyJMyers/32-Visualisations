const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../tower');
const v = window.TheTower;
assert.equal(v.forms.length, 3);
assert.ok(v.stateAt(0, 'siege').zoom > 7);
assert.equal(v.stateAt(28000, 'siege').zoom, 1);
assert.ok(v.stateAt(28000, 'church').zoom > v.stateAt(0, 'church').zoom);
assert.equal(v.stateAt(36000, 'church').inside, 1);
assert.equal(v.stateAt(41000, 'church').baptism, 1);
assert.equal(v.stateAt(12000, 'london').fallen, false);
assert.equal(v.stateAt(14000, 'london').fallen, true);
assert.ok(v.stateAt(33000, 'london').zoom > 6);
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d');
  const scenes = new Set();
  for (const [form] of v.forms) {
    for (const time of [0, 5000, 13000, 20000, 28000, 33000, 39000, 45000, 48000]) {
      const result = v.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(result.scene, form);
      assert.ok(Number.isFinite(result.zoom) && result.zoom >= 1);
      assert.equal(c.globalAlpha, 1);
      assert.equal(c.getTransform().a, 1);
      if (process.env.TOWER_PREVIEW && [5000, 20000, 33000, 39000].includes(time)) {
        fs.writeFileSync(path.join(process.env.TOWER_PREVIEW, `tower-${form}-${w}-${time}.png`), canvas.toBuffer('image/png'));
      }
    }
    v.draw(c, w, h, 22000, { form });
    const quiet = canvas.toBuffer('image/png'); scenes.add(quiet.toString('base64'));
    v.draw(c, w, h, 22000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} responds to music`);
    v.draw(c, w, h, 0, { form }); const first = canvas.toBuffer('image/png');
    v.draw(c, w, h, 48000, { form });
    assert.equal(v.stateAt(48000, form).phase, 0);
    assert.ok(!first.equals(quiet), 'Narrative changes the image');
  }
  assert.equal(scenes.size, 3);
}
for (const name of ['tower.js', 'app.js', 'index.html']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
}
console.log('The Tower: narrative states, three distinct alchemies, musical response, three aspect ratios and Android parity passed.');
