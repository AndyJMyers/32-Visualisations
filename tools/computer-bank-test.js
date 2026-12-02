const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../computer-bank');
const v = window.ComputerBank;
assert.equal(v.forms.length, 5);
assert.equal(v.recipes.length, 5);
assert.equal(v.stateAt(0).cardsRead, 0);
assert.equal(v.stateAt(26000).cardsRead, 20);
assert.equal(v.stateAt(8000).tapeActive, false);
assert.equal(v.stateAt(4000).tapeActive, true);
assert.equal(v.stateAt(8000).reelAngle, v.stateAt(8500).reelAngle);
assert.equal(v.stateAt(8000).tapePosition, v.stateAt(8500).tapePosition);
assert.equal(v.stateAt(7000).liftOld, 1);
assert.equal(v.stateAt(10000).putOld, 1);
assert.equal(v.stateAt(13000).fetchNew, 1);
assert.equal(v.stateAt(17000).lowerNew, 1);
assert.equal(v.stateAt(19000).spin, 0);
assert.equal(v.stateAt(25000).spin, 1);
if (process.env.BANK_PREVIEW) fs.mkdirSync(process.env.BANK_PREVIEW, { recursive: true });
for (const [w, h] of [[1280,720], [390,844], [1080,1080]]) {
  const canvas = createCanvas(w,h), c = canvas.getContext('2d'), distinct = new Set();
  for (const [form] of v.forms) {
    let first;
    for (const time of [1000,4000,8000,12000,16000,22000,27000]) {
      const state = v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.3});
      assert.equal(state.scene,form);
      assert.equal(c.globalAlpha,1);
      assert.equal(c.getTransform().a,1);
      const png = canvas.toBuffer('image/png');
      if (!first) first = png; else assert.ok(!first.equals(png),`${form} moves`);
      if (time === 12000) distinct.add(png.toString('base64'));
      if (process.env.BANK_PREVIEW && [4000,12000,22000].includes(time)) fs.writeFileSync(path.join(process.env.BANK_PREVIEW,`${form}-${w}-${time}.png`),png);
    }
    v.draw(c,w,h,8000,{form}); const quiet=canvas.toBuffer('image/png');
    v.draw(c,w,h,8000,{form,bass:1,mid:1,treble:1});
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);
  }
  assert.equal(distinct.size,5);
  assert.equal(v.draw(c,w,h,3000,{form:'unknown'}).scene,'batch');
}
for (const file of ['computer-bank.js','app.js','index.html']) assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'),`Android ${file} matches`);
console.log('Computer Bank: five scenes, card transfer, tape stop/start, disk exchange order, music response, three aspect ratios and Android parity passed.');
