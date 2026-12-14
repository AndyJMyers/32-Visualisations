const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};
require('../the-projectionist');
const v=window.TheProjectionist;
assert.deepEqual(v.recipes.map(recipe=>recipe.form),v.forms.map(([form])=>form));
assert.equal(v.forms.length,6);
assert.equal(v.stateAt(1000,'blandings').shot,'film');
assert.deepEqual([2,4,8].map(v.blandingsStage),['award','prism','orbit']);
assert.equal(v.stateAt(1000).lamp,0);
assert.equal(v.stateAt(6000).lamp,1);
assert.equal(v.stateAt(60000).shot,'empty');
assert.deepEqual(v.stateAt(0),v.stateAt(66000));
for(const [form] of v.forms){
  const shots=[1,13,23,33,49,58].map(t=>v.stateAt(t*1000,form).shot);
  assert.equal(new Set(shots).size,6);
  assert.equal(shots[5],'empty');
}
const top=1/.63;
assert.ok(v.ballAt(top-.05,0)[1]<v.ballAt(top,0)[1]);
assert.ok(v.ballAt(top+.05,0)[1]<v.ballAt(top,0)[1]);
assert.notEqual(v.ballAt(top-.05,0)[2],v.ballAt(top+.05,0)[2]);
for(const [w,h] of [[1280,720],[390,844],[800,800]]){
  const canvas=createCanvas(w,h),c=canvas.getContext('2d');
  for(const [form] of v.forms){
    for(const t of [4,17,26,38,53,62]){
      v.draw(c,w,h,t*1000,{form,bass:.6,mid:.4,treble:.5});
      assert.equal(c.globalAlpha,1);
      assert.equal(c.getTransform().a,1);
    }
    v.draw(c,w,h,38000,{form});
    const quiet=canvas.toBuffer('image/png');
    v.draw(c,w,h,38000,{form,bass:.9,mid:.7,treble:.8});
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')),form+' responds to the music');
  }
  const special=[2,4,8].map(t=>{v.draw(c,w,h,t*1000,{form:'blandings'});return canvas.toBuffer('image/png').toString('base64');});
  assert.equal(new Set(special).size,3);
}
for(const file of ['app.js','index.html','the-projectionist.js']){
  assert.ok(fs.readFileSync(path.join(__dirname,'..',file)).equals(fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file))),file);
}
console.log('Projectionist: six reels including three Blandings stages, rebounds, three aspect ratios, music response and Android asset parity passed.');
