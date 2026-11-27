const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../devil');
const visual = window.TheDevil;
assert.equal(visual.orchardBeat(6.99).holder, 'devil');
assert.equal(visual.orchardBeat(7).holder, 'guest');
assert.equal(visual.orchardBeat(12).bitten, false);
assert.equal(visual.orchardBeat(13).bitten, true);
assert.equal(visual.orchardBeat(12).loss, 0, 'Innocence is not lost before the bite');
assert.equal(visual.orchardBeat(25).loss, 1);
const openEyes = visual.performerAt(.8, { guise: 'gent' });
const blink = visual.performerAt(.16, { guise: 'gent' });
assert.ok(openEyes.leftOpen > .95 && blink.leftOpen < .05 && blink.rightOpen < .05, 'Characters visibly close and reopen their eyelids');
const wink = visual.performerAt(5.7, { guise: 'hostess' });
assert.ok(wink.leftOpen < .05 && wink.rightOpen > .95, 'The hostess can wink rather than blinking in lockstep');
const quietPose = visual.performerAt(2, { guise: 'gent' });
const loudPose = visual.performerAt(2, { guise: 'gent' }, { bass: 1, mid: 1, treble: 1 });
assert.ok(loudPose.bounce > quietPose.bounce + 4);
assert.ok(loudPose.nod > quietPose.nod + 3);
assert.ok(Math.abs(loudPose.bodyTilt - quietPose.bodyTilt) > .005);
assert.ok(loudPose.tailTip[1] < quietPose.tailTip[1] - 40, 'Bass flicks the tail upwards');
assert.ok(visual.performerAt(2, { loss: .25 }).surprise > .99, 'Discovery produces a startled expression');
assert.equal(visual.serpentShot(7, 'orchard').close, 0, 'The serpent does not hide the handover');
assert.equal(visual.serpentShot(13, 'orchard').close, 0, 'The bite remains visible');
assert.equal(visual.serpentShot(30, 'collar').close, 0, 'The escape remains visible');
assert.equal(visual.serpentShot(30, 'orchard').front, 1);
assert.equal(visual.serpentShot(32, 'orchard').macro, 1);
for (const [w, h] of [[1280, 720], [390, 844]]) {
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), images = new Set();
  for (const [form] of visual.forms) {
    let first;
    for (const time of [0, 7000, 12000, 14000, 18000, 22000, 26000, 31000, 38000, 41000]) {
      const result = visual.draw(c, w, h, time, { form, bass: .6, mid: .4, treble: .3 });
      assert.equal(result.scene, form); assert.ok(Number.isFinite(result.phase));
      assert.ok(Number.isFinite(result.serpent.head[0]) && Number.isFinite(result.serpent.zoom));
      assert.equal(c.globalAlpha, 1); assert.equal(c.getTransform().a, 1);
      const image = canvas.toBuffer('image/png');
      if (!time) first = image; else assert.ok(!first.equals(image), 'The scene advances');
      if (time === 22000) {
        images.add(image.toString('base64'));
        if (process.env.DEVIL_PREVIEW) fs.writeFileSync(path.join(process.env.DEVIL_PREVIEW, `devil-${form}-${w}.png`), image);
      }
      if (process.env.DEVIL_PREVIEW && form === 'collar' && [0, 31000, 38000].includes(time)) {
        fs.writeFileSync(path.join(process.env.DEVIL_PREVIEW, `devil-collar-${w}-${time}.png`), image);
      }
      if (process.env.DEVIL_PREVIEW && form === 'orchard' && [0, 7000, 12000, 18000, 26000, 38000].includes(time)) {
        fs.writeFileSync(path.join(process.env.DEVIL_PREVIEW, `devil-orchard-${w}-${time}.png`), image);
      }
    }
    const quietState = visual.draw(c, w, h, 7000, { form });
    const quiet = canvas.toBuffer('image/png');
    const loudState = visual.draw(c, w, h, 7000, { form, bass: 1, mid: 1, treble: 1 });
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), 'Music changes the scene');
    assert.ok(loudState.performance.bounce > quietState.performance.bounce + 3.3, 'Every alchemy passes music into its character animation');
    assert.equal(visual.draw(c, w, h, 1000, { form }).innocence, 1);
    assert.ok(visual.draw(c, w, h, 31000, { form }).innocence < .01, 'Loss of innocence pervades every alchemy');
  }
  assert.equal(images.size, 5, 'Five different alchemies');
  assert.ok(visual.draw(c, w, h, 29400, { form: 'orchard' }).serpent.tongue > 8, 'A forked tongue flick accompanies the face close-up');
  assert.equal(visual.draw(c, w, h, 30000, { form: 'orchard' }).serpent.tongue, 0, 'The tongue retracts between flicks');
  for (const [i, [form]] of visual.forms.entries()) {
    const closeTime = [30000, 32000, 31000, 32000, 6500][i];
    const macroTime = closeTime + 2000;
    const near = visual.draw(c, w, h, closeTime, { form, bass: .6, treble: .4 });
    assert.equal(near.serpent.front, 1, 'The serpent faces the audience');
    assert.ok(near.serpent.zoom > 1 && near.serpent.close > .9);
    const macro = visual.draw(c, w, h, macroTime, { form, bass: .6, treble: .4 });
    assert.equal(macro.serpent.macro, 1);
    assert.ok(macro.serpent.zoom > near.serpent.zoom, 'The camera advances from face to iris');
    assert.ok(macro.serpent.eye === -13 || macro.serpent.eye === 13);
    if (process.env.DEVIL_PREVIEW && i === 0) {
      visual.draw(c, w, h, closeTime, { form, bass: .6, treble: .4 });
      fs.writeFileSync(path.join(process.env.DEVIL_PREVIEW, `devil-serpent-face-${w}.png`), canvas.toBuffer('image/png'));
      visual.draw(c, w, h, macroTime, { form, bass: .6, treble: .4 });
      fs.writeFileSync(path.join(process.env.DEVIL_PREVIEW, `devil-serpent-eye-${w}.png`), canvas.toBuffer('image/png'));
    }
    const normalA = visual.draw(c, w, h, 1000, { form }).serpent.head;
    const normalB = visual.draw(c, w, h, 2000, { form }).serpent.head;
    assert.ok(Math.hypot(normalA[0] - normalB[0], normalA[1] - normalB[1]) > 1, 'The serpent travels instead of merely bobbing');
  }
  const worldScale = Math.max(w / 1200, h / 800);
  const s = Math.min(1.13, w / (2 * worldScale) / 165);
  const actualHands = [], originalEllipse = c.ellipse;
  c.ellipse = function (x, y, rx, ry, ...args) {
    if (rx === 6 && ry === 5) {
      const m = c.getTransform();
      actualHands.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    }
    return originalEllipse.call(this, x, y, rx, ry, ...args);
  };
  let moving;
  try { moving = visual.draw(c, w, h, 10000, { form: 'orchard', bass: 1, mid: 1, treble: 1 }); }
  finally { c.ellipse = originalEllipse; }
  for (const hand of [moving.giverHand, moving.receiverHand]) {
    const expected = [w / 2 + hand[0] * worldScale, h / 2 + hand[1] * worldScale];
    assert.ok(actualHands.some(p => Math.hypot(p[0] - expected[0], p[1] - expected[1]) < .001), 'Painted wrists remain attached to the apple during torso motion');
  }
  for (const time of [0, 5000, 6999, 7001, 10000, 12000, 18000, 26000]) {
    const state = visual.draw(c, w, h, time, { form: 'orchard' });
    const hand = state.holder === 'devil' ? state.giverHand : state.receiverHand;
    assert.ok(Math.abs(state.applePosition[0] - hand[0]) < 1e-9);
    assert.ok(Math.abs(state.applePosition[1] - (hand[1] - 14 * s)) < 1e-9, 'Apple stays attached to its current holder');
  }
  const before = visual.draw(c, w, h, 6999, { form: 'orchard' });
  const after = visual.draw(c, w, h, 7001, { form: 'orchard' });
  assert.ok(Math.hypot(before.applePosition[0] - after.applePosition[0], before.applePosition[1] - after.applePosition[1]) < .01, 'The shared grip prevents a handover jump');
  const raised = visual.draw(c, w, h, 12000, { form: 'orchard' });
  const lowered = visual.draw(c, w, h, 20000, { form: 'orchard' });
  assert.ok(raised.applePosition[1] < lowered.applePosition[1], 'The guest raises the apple to bite, then lowers it');
  assert.equal(raised.soulLoss, 0);
  assert.equal(visual.draw(c, w, h, 26000, { form: 'orchard' }).soulLoss, 1);
  assert.equal(visual.draw(c, w, h, 22000, { form: 'orchard' }).bitten, true);
  assert.ok(visual.draw(c, w, h, 38000, { form: 'orchard' }).entanglement > .9);
  assert.equal(visual.draw(c, w, h, 31000, { form: 'kingdoms' }).shadowClaim, 1);
  assert.equal(visual.draw(c, w, h, 31000, { form: 'ballroom' }).ledByDevil, 1);
  const early = visual.draw(c, w, h, 0, { form: 'casino' }), late = visual.draw(c, w, h, 38000, { form: 'casino' });
  assert.ok(late.winnings > early.winnings && late.candleHeight < early.candleHeight, 'Winning costs time');
  const lift = visual.draw(c, w, h, 24000, { form: 'collar' });
  assert.equal(lift.collarLift, 1); assert.equal(lift.escaped, 0, 'Collar comes off before walking');
  const walking = visual.draw(c, w, h, 31000, { form: 'collar' }), escaped = visual.draw(c, w, h, 38000, { form: 'collar' });
  assert.ok(walking.escaped > 0 && escaped.escaped === 1);
  assert.equal(escaped.recovery, 1, 'Freedom brings recovery, not a reset to innocence');
  assert.equal(escaped.innocence, 0);
  assert.deepEqual(walking.chainEnd, escaped.chainEnd, 'Discarded chain does not follow the escaping figure');
}
for (const name of ['devil.js', 'app.js', 'index.html']) {
  assert.ok(fs.readFileSync(path.join(__dirname, '..', name)).equals(fs.readFileSync(path.join(__dirname, '../android/app/src/main/assets/www', name))), `Android matches ${name}`);
}
console.log('The Devil: five alchemies, musical response, temptation and consequences, collar removal before escape, both layouts and Android assets passed.');
