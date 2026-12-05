const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../p-bqp');const v=window.PEqualsBQP;
assert.equal(v.forms.length,5);assert.deepEqual(v.recipes.map(r=>r.form),v.forms.map(f=>f[0]));
assert.equal(v.educationAt(0).alpha,0);
assert.equal(v.educationAt(5000).alpha,1);
assert.equal(v.educationAt(17000).alpha,0);
assert.match(v.educationAt(23000).body,/error at most 1 in 3/);
assert.match(v.educationAt(41000).body,/unknown/);
assert.match(v.educationAt(95000,'folding').body,/visual metaphor/);
assert.notEqual(v.educationAt(59000,'slits').body,v.educationAt(59000,'chamber').body);
assert.equal(v.interference(0),1);
assert.ok(v.interference(Math.PI/36)<.00001,'Destructive interference has a dark fringe');
assert.equal(v.interference(.3),v.interference(-.3),'Interference profile is symmetric');
let near=0,dark=0;
for(let j=0;j<10000;j++){const y=v.detectorSample(j);assert.ok(y>=-1&&y<=1);const fringe=Math.cos(y*18)**2;if(fringe>.8)near++;if(fringe<.2)dark++;}
assert.ok(near>dark*3,'Detector events accumulate in bright fringes, not uniformly');
const open=v.stateAt(0,'folding'),folded=v.stateAt(Math.PI/.22*1000,'folding');
const distance=s=>{const a=v.sheetPoint(-.88,0,s,1280,720),b=v.sheetPoint(.88,0,s,1280,720);return Math.hypot(a[0]-b[0],a[1]-b[1]);};
assert.ok(distance(folded)<distance(open)*.6,'Distant galaxies converge with the sheet');
assert.equal(v.stateAt(27000).collapse,1);assert.equal(v.stateAt(35000).collapse,0);
if(process.env.BQP_PREVIEW)fs.mkdirSync(process.env.BQP_PREVIEW,{recursive:true});
for(const [w,h]of [[1280,720],[390,844],[1080,1080]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),distinct=new Set();
 for(const [form]of v.forms){
  v.draw(c,w,h,1000,{form});const first=canvas.toBuffer('image/png');
  for(const time of [8000,14000,27000]){
   const state=v.draw(c,w,h,time,{form,bass:.6,mid:.4,treble:.5});assert.equal(state.scene,form);
   assert.equal(c.globalAlpha,1);assert.equal(c.getTransform().a,1);assert.ok(!first.equals(canvas.toBuffer('image/png')),`${form} moves`);
   if(process.env.BQP_PREVIEW)fs.writeFileSync(path.join(process.env.BQP_PREVIEW,`${form}-${w}-${time}.png`),canvas.toBuffer('image/png'));
  }
  v.draw(c,w,h,12000,{form});const quiet=canvas.toBuffer('image/png');v.draw(c,w,h,12000,{form,bass:1,mid:1,treble:1});
  assert.ok(!quiet.equals(canvas.toBuffer('image/png')),`${form} responds to music`);distinct.add(canvas.toBuffer('image/png').toString('base64'));
 }
 assert.equal(distinct.size,5);assert.equal(v.draw(c,w,h,0,{form:'invalid'}).scene,'algorithm');
}
for(const file of ['p-bqp.js','app.js','index.html'])assert.equal(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),fs.readFileSync(path.join(__dirname,'../android/app/src/main/assets/www',file),'utf8'));
console.log('P = BQP?: five musical alchemies, nonuniform interference sampling, fold geometry, collapse cycle, three aspect ratios and Android parity passed.');
