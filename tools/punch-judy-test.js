const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../punch-judy');const v=window.PunchJudy;
assert.equal(v.forms.length,5);
assert.deepEqual(v.recipes.map(r=>r.form),v.forms.map(f=>f[0]));
const orders=new Set();
for(const [form]of v.forms){const acts=[];for(let i=0;i<6;i++)acts.push(v.stateAt(i*18000,form).act);assert.equal(new Set(acts).size,6);orders.add(acts.join(','));}
assert.equal(orders.size,5,'Each production changes the running order');
assert.equal(v.stateAt(0).zoom,1);
assert.ok(v.stateAt(5000).zoom>2.5);
assert.equal(v.stateAt(17999).zoom,1);
assert.equal(v.stateAt(0,'gallows').drop,0);
assert.equal(v.stateAt(10000,'gallows').drop,1);
assert.ok(v.stateAt(3400).hit>.9);
assert.equal(v.stateAt(15000).cheer,true);
if(process.env.PUNCH_PREVIEW)fs.mkdirSync(process.env.PUNCH_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  v.draw(c,w,h,0,{form});const first=canvas.toBuffer('image/png');
  for(const time of [3400,7000,14500,22000,43000,61000,82000,97000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.ok(!first.equals(canvas.toBuffer('image/png')));
   if(process.env.PUNCH_PREVIEW&&[3400,14500,43000,82000].includes(time))fs.writeFileSync(path.join(process.env.PUNCH_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,3400,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,3400,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,5);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'seaside');
}
for(const file of ['punch-judy.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Punch and Judy: five productions, six acts each, close-up camera, strikes, drop and cheers, music response, three aspect ratios and Android parity passed.');
