const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../gradient-squid');const v=window.GradientSquid;
assert.equal(v.forms.length,6);assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
assert.equal(v.stateAt(5000).ink,0);assert.equal(v.stateAt(16000).ink,1);assert.equal(v.stateAt(30000).ink,0);
assert.equal(v.stateAt(0).approach,0);assert.ok(v.stateAt(Math.PI/.11*1000).approach>.99);
for(let j=0;j<8;j++){const points=v.armPoints(v.stateAt(10000),j);assert.equal(points.length,43);for(const point of points)assert.ok(point.every(Number.isFinite));}
const s=v.stateAt(12000),arm=v.armPoints(s,4),tentacle=v.armPoints(s,1,true);
assert.ok(tentacle.at(-1)[1]>arm.at(-1)[1]*1.3,'Feeding tentacles extend beyond the shorter arms');
assert.notDeepEqual(v.armPoints(v.stateAt(10000),2),v.armPoints(v.stateAt(12000),2));
if(process.env.SQUID_PREVIEW)fs.mkdirSync(process.env.SQUID_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  v.draw(c,w,h,1000,{form});const first=canvas.toBuffer('image/png');
  for(const time of [8000,16000,26000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);assert.equal(state.arms,8);assert.equal(state.tentacles,2);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.equal(c.getTransform().e,0);assert.equal(c.getTransform().f,0);assert.ok(!first.equals(canvas.toBuffer('image/png')));
   if(process.env.SQUID_PREVIEW)fs.writeFileSync(path.join(process.env.SQUID_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,12000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,12000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'shoal');
}
for(const file of ['gradient-squid.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Gradient Squid: six distinct musical scenes, eight arms and two feeding tentacles, changing scale, ink cycle, three aspect ratios and Android parity passed.');
