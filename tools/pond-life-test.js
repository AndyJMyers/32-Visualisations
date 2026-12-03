const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../pond-life');
const v=window.PondLife;
assert.equal(v.forms.length,5);
assert.deepEqual(v.recipes.map(r=>r.form),v.forms.map(f=>f[0]));
assert.equal(new Set(Object.values(v.palettes).map(p=>p[2])).size,5,'Each alchemy has its own water colour');
assert.ok(v.stateAt(11300).heronStrike>.99,'Heron strike extends');
assert.equal(v.stateAt(14000).heronCatch,true,'Catch follows the strike');
assert.equal(v.stateAt(19000).heronCatch,false,'The heron finishes its meal');
assert.equal(v.stateAt(0).hatch,0);
assert.equal(v.stateAt(24000).hatch,1);
assert.equal(v.stateAt(42000).hatch,0);
assert.equal(v.stateAt(9000).frogJump,1);
assert.equal(v.stateAt(7000).frogTravel,0);
assert.equal(v.stateAt(11000).frogTravel,1);
assert.equal(v.stateAt(13000).frogTravel,1);
assert.equal(v.stateAt(23000).frogTravel,0);
assert.equal(v.stateAt(14000).visitors[0].drinking,true);
assert.equal(v.stateAt(30000).visitors[0].retreat,true);
if(process.env.POND_PREVIEW)fs.mkdirSync(process.env.POND_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
  const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
  for(const [form]of v.forms){
    v.draw(c,w,h,4000,{form});const first=canvas.toBuffer('image/png');
    const state=v.draw(c,w,h,24000,{form});assert.equal(state.scene,form);
    assert.ok(!first.equals(canvas.toBuffer('image/png')),`${form} moves`);
    const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,24000,{form,bass:1,mid:1,treble:1});
    assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);
    assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);
    distinct.add(canvas.toBuffer('image/png').toString('base64'));
    if(process.env.POND_PREVIEW)fs.writeFileSync(path.join(process.env.POND_PREVIEW,`${form}-${w}.png`),canvas.toBuffer('image/png'));
  }
  assert.equal(distinct.size,5);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'pads');
}
for(const file of ['pond-life.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Pond Life: five distinct musical views, episodic hatch, frog landing continuity, visitor cycles, three aspect ratios and Android parity passed.');
