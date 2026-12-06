const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const output=process.argv[2];if(!output)throw Error('Supply film output directory');
const ffmpeg=process.env.FFMPEG_PATH||'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const times=[6,33,74,112,155,177,222,266,330,373,407,427];
for(const square of [false,true]){
 if(process.argv[3]==='square'&&!square)continue;
 if(process.argv[3]==='landscape'&&square)continue;
 const name=square?'Instagram-Square-1080x1080':'Landscape-1920x1080',file=path.join(output,`Alexandria-Open-Your-Eyes-Full-Film-${name}.mp4`);
 if(!fs.existsSync(file))continue;
 const w=square?320:480,h=270,canvas=createCanvas(w*3,(h+26)*4),c=canvas.getContext('2d');
 c.fillStyle='#11151c';c.fillRect(0,0,canvas.width,canvas.height);
 for(const [j,time]of times.entries()){
  const r=spawnSync(ffmpeg,['-v','error','-ss',String(time),'-i',file,'-frames:v','1','-vf',`scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2`,'-pix_fmt','rgba','-f','rawvideo','pipe:1'],{windowsHide:true,maxBuffer:2**22});
  assert.equal(r.status,0,r.stderr.toString());assert.equal(r.stdout.length,w*h*4);
  const frame=createCanvas(w,h);frame.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.stdout),w,h),0,0);
  const x=j%3*w,y=Math.floor(j/3)*(h+26);c.drawImage(frame,x,y);c.fillStyle='#e7d5b6';c.font='15px sans-serif';c.fillText(`${name} / ${time}s`,x+8,y+h+19);
 }
 fs.writeFileSync(path.join(output,`encoded-check-${square?'square':'landscape'}.png`),canvas.toBuffer('image/png'));
 console.log(`${name}: all twelve encoded frames extracted successfully.`);
}
