const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createCanvas} = require('@napi-rs/canvas');
global.window = {};
require('../hearth-and-home');
const hearth = window.HearthAndHome;
const at = seconds => hearth.stateAt(seconds*1000);
assert.deepEqual(hearth.recipes.map(recipe => recipe.form), hearth.forms.map(([form]) => form));
assert.equal(at(0).fire,0);
assert.equal(at(6).candle,1);
assert.equal(at(10).fire,1);
assert.equal(at(16).pour,1);
assert.equal(at(19).whisky,1);
assert.equal(at(25).packing,1);
assert.equal(at(35).reading,1);
assert.equal(at(38).page,1);
assert.equal(at(55).candle,0);
assert.ok(at(55).smoke>0);
assert.deepEqual(at(0),at(60));
for(const [w,h] of [[1280,720],[390,844],[800,800]]) {
  const c = createCanvas(w,h).getContext('2d');
  const distinct = new Set();
  for(const [form] of hearth.forms) {
    for(const t of [0,5,8,16,24,35,37,44,50,59]) {
      hearth.draw(c,w,h,t*1000,{form,bass:.6,mid:.4,treble:.5});
      assert.equal(c.globalAlpha,1);
      assert.equal(c.getTransform().a,1);
    }
    hearth.draw(c,w,h,50000,{form});
    const quiet = c.canvas.toBuffer('image/png');
    hearth.draw(c,w,h,50000,{form,bass:.9,mid:.7,treble:.8});
    const loud = c.canvas.toBuffer('image/png');
    assert.ok(!quiet.equals(loud),'Fire reacts to the music');
    distinct.add(loud.toString('base64'));
  }
  assert.equal(distinct.size,5);
}
for(const file of ['app.js','index.html','hearth-and-home.js']) {
  assert.ok(fs.readFileSync(path.join(__dirname,'..',file)).equals(fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file))),file);
}
console.log('Hearth and Home: ritual timing, loop, music response, five alchemies in three aspect ratios, and Android asset parity passed.');
