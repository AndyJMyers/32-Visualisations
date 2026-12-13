const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../system-updates');const v=window.SystemUpdates;
assert.equal(v.forms.length,6);assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
assert.equal(v.stateAt(8000).progress,1);assert.equal(v.stateAt(11201).progress,88);assert.equal(v.stateAt(14401).progress,14);
for(const [t,stage]of [[0,'boot'],[8000,'install'],[34000,'conditions'],[48000,'crash'],[57000,'recovery'],[64000,'complete'],[69000,'restart'],[72000,'boot']])assert.equal(v.stateAt(t).stage,stage);
assert.equal(v.stateAt(65000).progress,100);assert.equal(v.stateAt(70000).progress,0);
if(process.env.UPDATES_PREVIEW)fs.mkdirSync(process.env.UPDATES_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 const fillText=c.fillText.bind(c);
 let lastText;
 c.fillText=(label,...args)=>{lastText=label;fillText(label,...args);};
 for(const [form]of v.forms){
  v.draw(c,w,h,1000,{form});const first=canvas.toBuffer('image/png');
  for(const time of [12000,24000,38000,51000,65000,70500]){
   lastText=null;
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5,showTitle:false});assert.equal(state.scene,form);
   assert.equal(lastText,'32V / UPDATE THEATRE / SIMULATION');
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.ok(!first.equals(canvas.toBuffer('image/png')));
   if(process.env.UPDATES_PREVIEW)fs.writeFileSync(path.join(process.env.UPDATES_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,12000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,12000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'disk');
}
for(const file of ['system-updates.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('System Updates: six distinct musical interfaces, regressing percentages, crash/recovery/completion/restart loop, three aspect ratios and Android parity passed.');
