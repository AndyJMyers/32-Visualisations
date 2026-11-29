const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../door-gunner');
const visual = window.DoorGunner;
assert.equal(visual.forms.length, 6);
assert.equal(visual.recipes.length, 6);
assert.ok(visual.stateAt(5400, 'jungle', { bass: .8 }).encounters.some(e => e.hit));
assert.ok(!visual.stateAt(5400).encounters.some(e => e.hit));
assert.equal(visual.stateAt(5100).firing, false, 'No firing without music');
assert.equal(visual.stateAt(5100, 'jungle', { bass: .8 }).firing, true);
assert.equal(visual.stateAt(2000, 'jungle', { bass: 1 }).firing, false, 'Quiet flight between phrases');
assert.ok(visual.stateAt(16000).memory > .9);
assert.ok(visual.stateAt(21000).memory > .9, 'She stays for a dance, not just a flash');
assert.ok(visual.stateAt(22500).memory > 0 && visual.stateAt(22500).memory < 1, 'The longer appearance fades out');
assert.equal(visual.stateAt(23000).memory, 0);
assert.equal(visual.stateAt(45000).memoryIndex, 1);
assert.ok(visual.stateAt(8400, 'monsoon').lightning > 0);
assert.ok(visual.stateAt(10000, 'night').flare > 0);
assert.ok(visual.stateAt(30000).travel > visual.stateAt(10000).travel);
assert.ok(visual.stateAt(29000).strike.jet > 0 && visual.stateAt(29000).strike.jet < 1, 'A fast jet crosses during the attack');
assert.ok(visual.stateAt(34000).strike.age > 0 && visual.stateAt(34000).strike.title > .99);
assert.ok(visual.stateAt(39500).strike.title > 0 && visual.stateAt(39500).strike.title < 1, 'The quote fades out');
assert.equal(visual.stateAt(42000).strike.title, 0);
assert.equal(visual.stateAt(101000).strike.age, visual.stateAt(34000).strike.age, 'The occasional attack repeats after 67 seconds');
assert.ok(visual.cameraAt(24, 'jungle').zoom > 1.7);
assert.equal(visual.cameraAt(24, 'jungle').shot, 'the smoking gun');
assert.equal(visual.cameraAt(33, 'jungle').shot, 'the wingman');
assert.ok(Math.abs(visual.cameraAt(43.999, 'jungle').zoom - visual.cameraAt(44, 'jungle').zoom) < .001, 'Camera loop is continuous');
assert.ok(visual.stateAt(16000).rain > .7);
assert.ok(visual.stateAt(40000).sunshine > .9);
assert.ok(visual.stateAt(35000, 'monsoon').rain < visual.stateAt(16000, 'monsoon').rain);
assert.ok(visual.stateAt(7000, 'jungle', { bass: .6 }).smoke > .7, 'Smoke lingers after a firing burst');
assert.equal(visual.stateAt(20000).memoryDetail, 'stockinged legs');
assert.equal(visual.stateAt(17500).memoryDetail, 'portrait and dance');
assert.notDeepEqual(visual.danceAt(16), visual.danceAt(17), 'Dance has changing hip, shoulder, arm and step poses');
assert.ok(Math.abs(visual.danceAt(16, { bass: 1 }).hip) > Math.abs(visual.danceAt(16).hip), 'Bass strengthens the hip swing');
for (let t = 0; t < 90; t += .25) {
  const camera = visual.cameraAt(t, 'delta'), margin = .5 / camera.zoom;
  assert.ok(camera.x >= margin && camera.x <= 1 - margin && camera.y >= margin && camera.y <= 1 - margin, 'Zoom stays within the painted frame');
}
if (process.env.GUNNER_PREVIEW) fs.mkdirSync(process.env.GUNNER_PREVIEW, { recursive: true });
for (const [w, h] of [[1280, 720], [390, 844], [1080, 1080]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), scenes = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [0, 5100, 8400, 10000, 16000, 18000, 20000, 22000, 25000, 29000, 33000, 35000, 40000, 45000, 101000]) {
      const state = visual.draw(c, w, h, time, { form, bass: .7, mid: .4, treble: .3 });
      assert.equal(state.scene, form);
      assert.ok(state.muzzle.every(Number.isFinite));
      assert.equal(state.weapon, '.50 calibre');
      assert.ok(state.targets.every(target => Number.isFinite(target.x) && Number.isFinite(target.y)));
      const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
      const barrel = [state.gun.muzzle[0] - state.gun.origin[0], state.gun.muzzle[1] - state.gun.origin[1]];
      for (const round of state.rounds) for (const point of round) {
        const delta = [point[0] - state.muzzle[0], point[1] - state.muzzle[1]];
        assert.ok(Math.abs(cross(barrel, delta)) < 1e-6, 'Every painted tracer lies on the actual barrel axis');
        assert.ok(delta[0] * barrel[0] + delta[1] * barrel[1] >= -1e-6, 'Rounds travel forward from the muzzle');
      }
      if (time === 5100) { assert.equal(state.rounds.length, 4); assert.ok(state.missiles.length > 0, 'Ground crew launches a missile before being hit'); }
      if (time === 5100) assert.ok(state.incoming, 'Return fire comes from the visible encounter');
      assert.equal(c.getTransform().a, 1);
      assert.equal(c.globalAlpha, 1);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image; else assert.ok(!image.equals(first), `${form} moves`);
      if (time === 5100) scenes.add(image.toString('base64'));
      if (process.env.GUNNER_PREVIEW && [29000, 33000, 35000].includes(time)) fs.writeFileSync(path.join(process.env.GUNNER_PREVIEW, `gunner-${form}-${w}-${time}.png`), image);
    }
    visual.draw(c, w, h, 5100, { form }); const quiet = canvas.toBuffer('image/png');
    visual.draw(c, w, h, 5100, { form, bass: 1, mid: 1, treble: 1 }); assert.ok(!quiet.equals(canvas.toBuffer('image/png')));
  }
  assert.equal(scenes.size, 6, 'Different environments, not palette-only alchemies');
  visual.draw(c, w, h, 5100, { form: 'jungle', bass: .8 });
  const aftermath = visual.draw(c, w, h, 5500, { form: 'jungle' });
  assert.ok(aftermath.encounters.some(encounter => encounter.hit), 'A crew hit by a musical burst stays hit when the music quietens');
  const rewind = visual.draw(c, w, h, 0, { form: 'jungle' });
  assert.ok(!rewind.encounters.some(encounter => encounter.hit), 'A fresh flight clears old encounter history');
}
for (const file of ['door-gunner.js', 'app.js', 'index.html']) assert.equal(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', file), 'utf8'));
console.log('Door Gunner: flight, combat encounters, return fire, memories, six environments, aspect ratios and Android parity passed.');
