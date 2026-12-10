const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../vector-battle');const v=window.VectorBattle;
assert.equal(v.forms.length,6);assert.deepEqual(v.recipes.map(x=>x.form),v.forms.map(x=>x[0]));
assert.equal(v.stateAt(2200).shot,true);assert.equal(v.stateAt(3400).shot,false);assert.equal(v.stateAt(3400).explosion,true);
assert.equal(v.stateAt(6500).nearMiss,true);assert.equal(v.stateAt(9000).impact,true);assert.equal(v.stateAt(11900).impact,false);
assert.equal(v.stateAt(12000).phase,0);assert.equal(v.stateAt(12000).cameraIndex,1);
const views=new Set();for(const t of[0,14000,26000,38000])views.add(v.cameraAt(v.stateAt(t)).name);assert.equal(views.size,4);
for(let t=0;t<=50000;t+=250){const cam=v.cameraAt(v.stateAt(t));assert.ok([...cam.eye,...cam.at].every(Number.isFinite));}
const origin=[0,0,0],target=v.targetAt(2.1),muzzle=v.muzzleAt(origin,target);
assert.ok(muzzle[2]>10&&muzzle[2]<13,'Barrel points toward target');
assert.equal(v.saucerStateAt(4).active,false);assert.equal(v.saucerStateAt(6).aiming,true);
assert.equal(v.saucerStateAt(7.5).missile,true);assert.equal(v.saucerStateAt(9).chaff,true);
assert.equal(v.saucerStateAt(10.5).decoyBlast,true);assert.equal(v.saucerStateAt(12.5).returning,true);
assert.equal(v.saucerStateAt(14.5).returnBlast,true);assert.equal(v.saucerStateAt(20).active,false);
assert.equal(v.saucerStateAt(40).active,false);assert.equal(v.saucerStateAt(43.5).missile,true);
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
assert.ok(distance(v.smartShellAt(7.35),v.muzzleAt(origin,v.saucerPosition(7.35).map((v,i)=>v-(i===1?2.7:0))))<1e-8,'Smart shell starts at our barrel');
assert.ok(distance(v.smartShellAt(10.3),v.chaffCenter(10.3))<1e-8,'Shell hits decoy cloud');
assert.ok(distance(v.smartShellAt(10.3),v.saucerPosition(10.3))>40,'Saucer escapes the decoy detonation');
assert.ok(v.smartShellAt(9.2)[0]>v.smartShellAt(10.2)[0]+10,'Guidance hooks back towards the chaff');
for(const boundary of[5,7,8.2,10.4,12,14,18,36,41,54])assert.ok(distance(v.saucerPosition(boundary-.0001),v.saucerPosition(boundary+.0001))<.05,'Saucer path stays continuous');
for(let t=0;t<80;t+=.1){const u=v.saucerStateAt(t);assert.ok([...u.position,...u.missilePosition,...u.decoy].every(Number.isFinite));}
if(process.env.BATTLE_PREVIEW)fs.mkdirSync(process.env.BATTLE_PREVIEW,{recursive:true});
for(const [w,h]of[[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  for(const time of[2200,4000,6800,9150,10500,12900,14400,16000,28000,40000,45150]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.equal(c.getTransform().e,0);assert.equal(c.getTransform().f,0);
   if(process.env.BATTLE_PREVIEW)fs.writeFileSync(path.join(process.env.BATTLE_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,16000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,16000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,6);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'emerald');
}
for(const file of['vector-battle.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('Vector Battle: six battlefields, four cameras, timed combat, occasional continuous saucer duels, guided-shell decoy interception, three aspect ratios, music response and Android parity passed.');
