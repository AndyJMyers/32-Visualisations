const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../wigan');const v=window.Wigan;
assert.equal(v.forms.length,6);
assert.deepEqual(v.recipes.map(r=>r.form),v.forms.map(f=>f[0]));
assert.equal(v.stateAt(12000).welding,true);
assert.equal(v.stateAt(22000).welding,false);
assert.equal(v.stateAt(12000).wagonTravel,v.stateAt(18000).wagonTravel,'The wagon stays stationary during welding');
assert.ok(v.stateAt(30000).wagonTravel>v.stateAt(22000).wagonTravel,'Repaired wagon rolls out');
assert.equal(v.stateAt(12000).boat,v.stateAt(18000).boat,'Barge waits under the tippler');
assert.ok(v.stateAt(30000).boat>v.stateAt(18000).boat,'Loaded barge departs');
assert.equal(v.stateAt(3000).pigeons,0);assert.equal(v.stateAt(15000).pigeons,1);
assert.equal(v.stateAt(0).uniforms,0);assert.equal(v.stateAt(25000).uniforms,1);
assert.equal(v.stateAt(44000).train,1);
if(process.env.WIGAN_PREVIEW)fs.mkdirSync(process.env.WIGAN_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  v.draw(c,w,h,1000,{form});const first=canvas.toBuffer('image/png');
  for(const time of [12000,24000,32000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.ok(!first.equals(canvas.toBuffer('image/png')),`${form} moves`);
   if(process.env.WIGAN_PREVIEW)fs.writeFileSync(path.join(process.env.WIGAN_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,12000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,12000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'mills');
}
for(const file of ['wigan.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Wigan: six distinct musical scenes, stationary loading and welding, departures, pigeon release, call to arms, three aspect ratios and Android parity passed.');
