const fs=require('node:fs');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const source=process.argv[2]||path.join(process.env.USERPROFILE,'Downloads'),dest=path.join(__dirname,'../art/courtesan');
 fs.mkdirSync(dest,{recursive:true});
 for(let i=1;i<=5;i++){
  const image=await loadImage(path.join(source,`CSC-${i}.png`)),canvas=createCanvas(image.width,image.height);
  canvas.getContext('2d').drawImage(image,0,0);const data=canvas.toBuffer('image/jpeg',95);
  fs.writeFileSync(path.join(dest,`CSC-${i}.jpg`),data);console.log(`CSC-${i}: ${image.width}x${image.height}, ${(data.length/1024).toFixed(0)} KiB`);
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
