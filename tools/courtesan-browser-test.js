const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const mobile of[false,true]){
   const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:960}});
   if(mobile)await context.addInitScript(()=>{window.AndroidWaveDeck={};});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.clock.install();await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
   await page.evaluate(()=>setArcanaSuit('damned'));await page.locator('#visualizerSelect').selectOption('courtesan',{force:true});
   assert.equal(await page.locator('#fireworkFormSelect option').count(),12);
   await page.evaluate(()=>Courtesan.ready);assert.equal(await page.evaluate(()=>Courtesan.draw(document.createElement('canvas').getContext('2d'),320,240,1000).loaded),true);
   await page.evaluate(()=>{const draw=Courtesan.draw;window.courtesanFrames=[];window.courtesanKinds=[];Courtesan.draw=(...args)=>{const s=draw(...args);courtesanFrames.push(s.t);courtesanKinds.push(s.renderKind);return s;};});
   await page.clock.runFor(600);assert.ok(await page.evaluate(()=>courtesanFrames.length>5&&courtesanFrames.at(-1)>courtesanFrames[0]));
   await page.clock.runFor(2500);assert.equal(await page.evaluate(()=>courtesanKinds.at(-1)),'live');
   for(const [i,form]of['eternity','invitation','ombres','supplice','refus','absence','gauze','velvet','mirror','silk','rain','dawn'].entries()){
    await page.locator('#fireworkFormSelect').selectOption(form,{force:true});assert.equal(await page.evaluate(()=>alchemyRecipeIndex()),i);
    await page.clock.runFor(100);await page.evaluate(()=>applyAlchemicalAdjustment());assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(),form);
   }
   assert.deepEqual(errors,[]);console.log(`${mobile?'Android layout':'Desktop'}: Courtesan selection, idle motion and twelve live/tableau alchemies passed.`);await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
