const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../charcoal-lover');const v=window.CharcoalLover;
assert.equal(v.forms.length,6);assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
assert.ok(v.anatomy.apollo.shoulder/v.anatomy.apollo.hip>1.5);
assert.ok(v.anatomy.venus.hip/v.anatomy.venus.waist>2.4);
assert.ok(v.anatomy.apollo.shoulder>v.anatomy.venus.shoulder*1.4);
for(const [form]of v.forms)for(let pose=0;pose<3;pose++){const bg=v.backdrop(v.stateAt(12000,form),pose);assert.ok(bg.strokes.length>9);assert.ok(bg.shadows.length>=3);}
assert.equal(v.stateAt(0).shade,0);assert.equal(v.stateAt(8000).shade,1);
assert.equal(v.stateAt(9000).erase,0);assert.equal(v.stateAt(12000).erase,1);
assert.equal(v.stateAt(13000).blow,0);assert.equal(v.stateAt(16000).blow,1);
assert.equal(v.stateAt(53900).opacity,1);assert.equal(v.stateAt(55000).cycle,1);
assert.ok(v.stateAt(10000).meeting>.9);assert.equal(v.stateAt(18000).meeting,0);
assert.equal(v.viewAt(0).index,0);assert.equal(v.viewAt(18000).index,1);assert.equal(v.viewAt(36000).index,2);assert.equal(v.viewAt(54000).index,0);
assert.ok(v.viewAt(17999).blend>.999);assert.equal(v.viewAt(18000).blend,0);
assert.deepEqual([0,18000,36000].map(t=>v.viewAt(t,'mirror').name),['The Mascara Wand','A Touch of Lipstick','The Earring']);
if(process.env.CHARCOAL_PREVIEW)fs.mkdirSync(process.env.CHARCOAL_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  v.draw(c,w,h,1000,{form});const first=canvas.toBuffer('image/png');
  for(const time of [8000,12000,26000,30000,44000,48000,17500]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);assert.ok(state.strokes>30);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.ok(!first.equals(canvas.toBuffer('image/png')));
   if(process.env.CHARCOAL_PREVIEW)fs.writeFileSync(path.join(process.env.CHARCOAL_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,16000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,16000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
  const poses=new Set();for(const t of [12000,30000,48000]){v.draw(c,w,h,t,{form});poses.add(canvas.toBuffer('image/png').toString('base64'));}
  assert.equal(poses.size,3,`${form} has three different compositions`);
  v.draw(c,w,h,17999,{form});const before=c.getImageData(0,0,w,h).data;v.draw(c,w,h,18001,{form});const after=c.getImageData(0,0,w,h).data;
  let delta=0;for(let j=0;j<before.length;j+=4)delta+=Math.abs(before[j]-after[j]);
  assert.ok(delta/(w*h)<1,`${form} crosses the pose boundary without a flash or blank page`);
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'bath');
}
for(const file of ['charcoal-lover.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Charcoal Lover: eighteen animated compositions, continuous pose transitions, progressive marks, musical response, three aspect ratios and Android parity passed.');
