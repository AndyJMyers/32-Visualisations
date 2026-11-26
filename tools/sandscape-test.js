const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../sandscape');
const visual = window.Sandscape;
for (const [w, h] of [[1280, 540], [390, 844]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d');
  const images = new Set();
  for (const [i, [form]] of visual.forms.entries()) {
    const result = visual.draw(c, w, h, 8000, { form });
    assert.equal(result.scene, form);
    assert.equal(result.grainMode, ['billow', 'blow', 'fall'][i]);
    assert.equal(c.globalAlpha, 1);
    assert.equal(c.getTransform().a, 1, 'Canvas transform is restored');
    const still = canvas.toBuffer('image/png');
    images.add(still.toString('base64'));
    visual.draw(c, w, h, 18000, { form });
    assert.ok(!still.equals(canvas.toBuffer('image/png')), 'The scene advances');
    visual.draw(c, w, h, 8000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!still.equals(canvas.toBuffer('image/png')), 'Music alters the sand');
    if (process.env.SANDSCAPE_PREVIEW) fs.writeFileSync(path.join(process.env.SANDSCAPE_PREVIEW, `sandscape-${form}-${w}.png`), still);
  }
  assert.equal(images.size, 3, 'Each alchemy renders differently');
}
for (const name of ['app.js', 'index.html', 'sandscape.js']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
}
console.log('Sandscape: three alchemies, movement, music response, canvas isolation, both layouts and Android assets passed.');
