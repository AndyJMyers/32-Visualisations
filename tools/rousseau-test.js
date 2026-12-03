const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../rousseau');
const v = window.Rousseau;
assert.equal(v.forms.length, 5);
assert.deepEqual(v.recipes.map(r => r.form), v.forms.map(f => f[0]));
for (const [form] of v.forms) {
  const animals=v.wildlifeAt(v.stateAt(8000,form));
  for(const species of ['parrots','paradise','butterflies','hummingbirds','insects','spiders']) assert.ok(animals[species]>=2,`${form} has ${species}`);
}
assert.ok(v.wildlifeAt(v.stateAt(0,'river')).hummingbirds>v.wildlifeAt(v.stateAt(0,'dream')).hummingbirds);
assert.ok(v.wildlifeAt(v.stateAt(0,'midnight')).spiders>v.wildlifeAt(v.stateAt(0,'river')).spiders);
if (process.env.ROUSSEAU_PREVIEW) fs.mkdirSync(process.env.ROUSSEAU_PREVIEW, { recursive:true });
for (const [w,h] of [[1280,720],[390,844],[1080,1080]]) {
  const canvas = createCanvas(w,h), c = canvas.getContext('2d'), scenes = new Set();
  for (const [form] of v.forms) {
    v.draw(c,w,h,4000,{form}); const first = canvas.toBuffer('image/png');
    const state=v.draw(c,w,h,8000,{form});
    assert.equal(state.scene, form);
    assert.deepEqual(state.wildlife,v.wildlifeAt(state));
    assert.ok(!first.equals(canvas.toBuffer('image/png')), `${form} animates`);
    const quiet = canvas.toBuffer('image/png');
    v.draw(c,w,h,8000,{form,bass:1,mid:1,treble:1});
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')), `${form} reacts to music`);
    assert.equal(c.globalAlpha,1); assert.equal(c.getTransform().a,1);
    scenes.add(canvas.toBuffer('image/png').toString('base64'));
    if(process.env.ROUSSEAU_PREVIEW) fs.writeFileSync(path.join(process.env.ROUSSEAU_PREVIEW, `${form}-${w}.png`),canvas.toBuffer('image/png'));
  }
  assert.equal(scenes.size,5);
  assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'storm');
}
for(const file of ['rousseau.js','app.js','index.html']) assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Rousseau: five distinct animated musical scenes, three aspect ratios, state restoration and Android parity passed.');
