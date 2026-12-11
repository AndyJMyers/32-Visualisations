const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../cosmos');const v=window.Cosmos;
assert.equal(v.forms.length,6);assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
for(const [time,key]of[[0,'wave'],[7000,'particle'],[14000,'probability'],[22000,'particle'],[28000,'bloom'],[36000,'wave']])assert.equal(v.stateAt(time).weights[key],1);
for(let time=0;time<80000;time+=250){
 const s=v.stateAt(time);assert.ok(Math.abs(Object.values(s.weights).reduce((a,b)=>a+b,0)-1)<1e-10);
 for(const [form]of v.forms)for(const i of[0,129,750,1151])assert.ok(v.particlePoint(i,v.stateAt(time,form)).point.every(Number.isFinite));
}
assert.equal(v.stateAt(10000,'superluminal').surge,1);assert.equal(v.stateAt(15000,'superluminal').surge,0);
assert.ok(v.stateAt(9000,'superluminal').front<v.stateAt(11000,'superluminal').front);
for(const boundary of[7,14,22,28,36]){
 const a=v.particlePoint(73,v.stateAt(boundary*1000-.01)).point,b=v.particlePoint(73,v.stateAt(boundary*1000+.01)).point;
 assert.ok(Math.hypot(...a.map((n,i)=>n-b[i]))<.01,'Matter changes state without position jumps');
}
if(process.env.COSMOS_PREVIEW)fs.mkdirSync(process.env.COSMOS_PREVIEW,{recursive:true});
for(const [w,h]of[[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  for(const time of[1000,7000,14000,22000,28000,34000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.globalCompositeOperation,'source-over');assert.equal(c.getTransform().a,1);assert.equal(c.getTransform().e,0);assert.equal(c.getTransform().f,0);
   if(process.env.COSMOS_PREVIEW)fs.writeFileSync(path.join(process.env.COSMOS_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,11000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,11000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'interference');
}
for(const file of['cosmos.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Cosmos: six geometries, continuous wave/particle/probability/bloom transitions, propagating lightfronts, three aspect ratios, music response and Android parity passed.');
