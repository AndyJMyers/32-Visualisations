const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../alexandria');const v=window.Alexandria;
assert.deepEqual(v.forms.map(x=>x[0]),['justine','balthazar','mountolive','clea']);
assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
assert.equal(v.characterGuideAt(0).alpha,0);assert.equal(v.characterGuideAt(3000).alpha,1);assert.equal(v.characterGuideAt(9500).alpha,0);
assert.equal(v.characterGuideAt(3000).name,'Justine');assert.equal(v.characterGuideAt(13000).name,'Darley');
for(const form of ['balthazar','mountolive','clea'])assert.equal(v.characterGuideAt(23000,form).id,form);
for(const time of [0,8000,16000,22000,43000]){
 const first=v.stateAt(time,'justine');
 for(const [form]of v.forms){const s=v.stateAt(time,form);for(const key of ['phase','approach','pass','depart','letterX','letterY','boatX'])assert.equal(s[key],first[key],`${key} is shared by all viewpoints`);}
}
assert.equal(v.stateAt(14000).pass,0);assert.equal(v.stateAt(22000).pass,1);
assert.ok(v.stateAt(43000).depart>0);assert.equal(v.stateAt(55000).phase,1);
const output=process.env.ALEXANDRIA_PREVIEW;if(output)fs.mkdirSync(output,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  v.draw(c,w,h,1000,{form});const first=canvas.toBuffer('image/png');
  for(const time of [8000,18000,26000,43000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.ok(!first.equals(canvas.toBuffer('image/png')));
   if(output)fs.writeFileSync(path.join(output,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,24000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,24000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,4);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'justine');
}
for(const file of ['alexandria.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Alexandria: four viewpoints share one encounter, letter and boat; animation, music response, three aspect ratios and Android parity passed.');
