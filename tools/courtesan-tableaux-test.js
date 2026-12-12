const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
global.window={};require('../courtesan');require('../courtesan-tableaux');const v=window.Courtesan;
(async()=>{
 assert.equal(v.forms.length,12);assert.equal(v.tableaux.length,5);
 v.setImages(await Promise.all(v.tableaux.map((_,i)=>loadImage(path.join(__dirname,`../art/courtesan/CSC-${i+1}.jpg`)))));
 for(let i=0;i<5;i++)assert.equal(v.stateAt(i*24000).index,i);
 assert.equal(v.stateAt(120000).index,0);assert.equal(v.stateAt(23000).next,1);assert.ok(v.stateAt(23000).blend>.9);
 assert.ok(Array.from({length:24},(_,i)=>v.stateAt(i*1000).liveBlend>.5).filter(Boolean).length>=18,'The default performance is mostly live animation');
 for(const [form]of v.forms)for(const t of[0,23500,24000,119999]){const s=v.stateAt(t,form);assert.ok(s.index>=0&&s.index<5);}
 const canvas=createCanvas(640,360),c=canvas.getContext('2d');
 v.draw(c,640,360,0);const first=canvas.toBuffer('image/png');v.draw(c,640,360,120000);assert.ok(first.equals(canvas.toBuffer('image/png')),'Last tableau returns to the identical opening frame');
 for(const [w,h]of[[1280,720],[390,844],[1080,1080]]){
  const canvas=createCanvas(w,h),c=canvas.getContext('2d'),scenes=new Set();
  for(const [form]of v.forms){const s=v.draw(c,w,h,7000,{form,bass:.6,mid:.4,treble:.5});assert.equal(s.loaded,true);assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);scenes.add(canvas.toBuffer('image/png').toString('base64'));}
  assert.equal(scenes.size,12,'All photographic and live compositions remain distinct');
 }
 for(const file of['courtesan.js','courtesan-tableaux.js','app.js','index.html',...v.tableaux.map((_,i)=>`art/courtesan/CSC-${i+1}.jpg`)])assert.ok(fs.readFileSync(path.join(__dirname,'..',file)).equals(fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file))),`Android parity: ${file}`);
 console.log('Courtesan tableaux: five images plus full tour, identical loop endpoints, three aspect ratios, image loading and Android parity passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
