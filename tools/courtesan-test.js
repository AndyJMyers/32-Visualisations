const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../courtesan');const v=window.Courtesan;
assert.equal(v.forms.length,6);assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
assert.equal(v.viewAt(0).index,0);assert.equal(v.viewAt(22000).index,1);assert.equal(v.viewAt(44000).index,2);assert.equal(v.viewAt(66000).index,0);
for(let time=0;time<100000;time+=100){const s=v.stateAt(time);assert.ok(s.gap>=31&&s.reach<1,'Offered gestures stop short of contact');assert.ok(v.cameraAt(s).every(Number.isFinite));}
for(const boundary of[22000,44000,66000]){const a=v.cameraAt(v.stateAt(boundary-.01)),b=v.cameraAt(v.stateAt(boundary+.01));assert.ok(Math.hypot(...a.map((n,i)=>n-b[i]))<.01,'Camera glides between compositions');}
if(process.env.COURTESAN_PREVIEW)fs.mkdirSync(process.env.COURTESAN_PREVIEW,{recursive:true});
for(const [w,h]of[[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  for(const time of[6000,14000,28000,36000,49000,58000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.equal(c.getTransform().e,0);assert.equal(c.getTransform().f,0);
   if(process.env.COURTESAN_PREVIEW)fs.writeFileSync(path.join(process.env.COURTESAN_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,11000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,11000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'gauze');
}
for(const file of['courtesan.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Courtesan Sans Caress: six settings, three fluid compositions each, gestures remaining apart, three aspect ratios, music response and Android parity passed.');
