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
   await page.evaluate(()=>setArcanaSuit('damned'));await page.locator('#visualizerSelect').selectOption('vectorbattle',{force:true});
   assert.equal(await page.locator('#fireworkFormSelect option').count(),6);
   await page.evaluate(()=>{const draw=VectorBattle.draw;window.battleFrames=[];VectorBattle.draw=(...args)=>{const s=draw(...args);battleFrames.push(s.t);return s;};});
   await page.clock.runFor(600);assert.ok(await page.evaluate(()=>battleFrames.length>5&&battleFrames.at(-1)>battleFrames[0]));
   for(const [i,form]of['emerald','neon','negative','lunar','storm','desert'].entries()){
    await page.locator('#fireworkFormSelect').selectOption(form,{force:true});assert.equal(await page.evaluate(()=>alchemyRecipeIndex()),i);
    await page.clock.runFor(100);await page.evaluate(()=>applyAlchemicalAdjustment());assert.notEqual(await page.locator('#fireworkFormSelect').inputValue(),form);
   }
   assert.deepEqual(errors,[]);console.log(`${mobile?'Android layout':'Desktop'}: Vector Battle selection, idle motion and six alchemies passed.`);await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
