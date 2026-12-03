const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../ocean-deep');
const v=window.OceanDeep;
assert.equal(v.forms.length,5);
assert.deepEqual(v.recipes.map(r=>r.form),v.forms.map(f=>f[0]));
assert.equal(v.stateAt(0).depth,0);
assert.equal(v.stateAt(126000).depth,10900);
assert.equal(v.stateAt(140000).depth,10900);
assert.equal(v.stateAt(152000).depth,0);
assert.equal(v.stateAt(145000).ascent,true);
assert.ok(v.stateAt(58000).sunlight<.002);
assert.equal(v.stateAt(80000).divers,0);
assert.equal(v.stateAt(126000).fish,0);
assert.ok(v.stateAt(20000).diverTravel>v.stateAt(3000).diverTravel,'Divers make forward progress');
assert.equal(v.stateAt(0).sharks,1,'Sharks cruise in shallow water');
assert.equal(v.stateAt(80000).sharks,0,'Shallow sharks do not follow us into the abyss');
assert.equal(v.stateAt(101000).giantSquid,1,'Giant squid encounter is visible in the abyss');
assert.equal(v.stateAt(135000).giantSquid,0,'Squid encounter gives way to the trench floor');
let last=0;
for(let time=0;time<=126000;time+=250){const d=v.stateAt(time).depth;assert.ok(d>=last,'Uninterrupted first descent');assert.ok(d-last<100,'No sudden depth jump');last=d;}
if(process.env.OCEAN_PREVIEW)fs.mkdirSync(process.env.OCEAN_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
  const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
  for(const [form]of v.forms){
    v.draw(c,w,h,3000,{form});const first=canvas.toBuffer('image/png');
    for(const time of [18000,35000,55000,75000,100000,120000,135000,147000]){
      const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
      assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);
      assert.ok(!first.equals(canvas.toBuffer('image/png')),`${form} progresses`);
      if(process.env.OCEAN_PREVIEW&&[18000,75000,100000,135000].includes(time))fs.writeFileSync(path.join(process.env.OCEAN_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
    }
    v.draw(c,w,h,75000,{form});const quiet=canvas.toBuffer('image/png');
    v.draw(c,w,h,75000,{form,bass:1,mid:1,treble:1});assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);
    distinct.add(canvas.toBuffer('image/png').toString('base64'));
  }
  assert.equal(distinct.size,5);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'expedition');
}
for(const file of ['ocean-deep.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Ocean Deep: five alchemies, complete continuous descent, trench dwell and return, light and fauna depth bands, three aspect ratios, music and Android parity passed.');
