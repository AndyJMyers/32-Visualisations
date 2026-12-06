const fs=require('node:fs');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
global.window={};require('../charcoal-lover');
const [music,output,mode='both']=process.argv.slice(2);
if(!music||!output)throw Error('Usage: node tools/capture-charcoal-lover-film.js MUSIC OUTPUT [both|landscape|square|preview]');
const ffmpeg=process.env.FFMPEG_PATH||'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const fps=24,sampleRate=8000;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function wavDuration(file){
 const data=fs.readFileSync(file);if(data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WAVE')throw Error('Expected a RIFF WAVE soundtrack');
 let byteRate=0,size=0;for(let p=12;p+8<=data.length;){const id=data.toString('ascii',p,p+4),length=data.readUInt32LE(p+4);if(id==='fmt ')byteRate=data.readUInt32LE(p+16);if(id==='data')size=length;p+=8+length+(length%2);}
 if(!byteRate||!size)throw Error('Missing WAVE format or audio data');return size/byteRate;
}
const duration=wavDuration(music),frames=Math.ceil(duration*fps),order=['bath','mirror','fan','olympus','elegy','romance'];
const cues=order.map((form,j)=>({start:j*duration/6,end:(j+1)*duration/6,form,rate:54/(duration/6)}));
const titles=[
 {at:6.5,words:['CHARCOAL LOVER','A 32 VISUALISATIONS FILM'],hold:4,size:.047},
 {at:cues[1].start+2,words:['THE LOOKING GLASS','MASCARA / LIPSTICK / AN EARRING'],hold:3.5,size:.036},
 {at:cues[2].start+2,words:['BEHIND THE FAN','AN INVITATION. PERHAPS.'],hold:3.5,size:.04},
 {at:duration*.42,words:['CREATIVE DIRECTION / MUSIC','ANDY J MYERS'],hold:3.7,size:.029},
 {at:cues[3].start+2,words:['APOLLO & VENUS','THE LYRE. THE ROSE. THE CONFIDENCE.'],hold:3.6,size:.04},
 {at:duration*.61,words:['VISUAL ENGINEERING','CODEX'],hold:3.7,size:.033},
 {at:cues[4].start+2,words:['THE EMPTY PLACE','WHAT THE CHARCOAL CANNOT KEEP'],hold:3.5,size:.04},
 {at:cues[5].start+2,words:['LOVERS\' MEASURE','TOGETHER. FOR A WHILE.'],hold:3.7,size:.04},
 {at:duration-17,words:['32 VISUALISATIONS','YOUR MUSIC. AN EXTRAORDINARY VIEW.'],hold:6,size:.043}
];
let cover,levels;const transitionBuffers=new Map();
function makeTitle(cue,w,h,color){
 const u=Math.min(w,h),canvas=createCanvas(w,Math.ceil(u*.17)),c=canvas.getContext('2d');c.textAlign='center';c.textBaseline='middle';
 cue.words.forEach((word,j)=>{let size=u*(j?.022:cue.size);c.font=`${j?'italic ':''}${size}px Georgia, serif`;size*=Math.min(1,w*.8/Math.max(1,c.measureText(word).width));c.font=`${j?'italic ':''}${size}px Georgia, serif`;c.fillStyle=color;c.fillText(word,w*.5,canvas.height*.5+(j-.5)*u*.055);});
 const pieces=[],tile=18;for(let y=0;y<canvas.height;y+=tile)for(let x=0;x<w;x+=tile){const ww=Math.min(tile,w-x),hh=Math.min(tile,canvas.height-y),data=c.getImageData(x,y,ww,hh).data;if(data.some((v,j)=>j%4===3&&v>30))pieces.push({x,y,w:ww,h:hh});}
 return{canvas,pieces};
}
function title(c,w,h,t,cue,texture){
 const age=t-cue.at,release=age-cue.hold;if(age<0||release>2.7)return;
 const u=Math.min(w,h),y=h*.12; c.save();
 if(release<0){const f=ease(age/1.3);c.globalAlpha=f;c.drawImage(texture.canvas,(1-f)*u*.07,y-texture.canvas.height*.5);}
 else for(const [j,p]of texture.pieces.entries()){
  const f=release/2.7,drift=u*f*(.025+j%9*.008),a=j*2.399;
  c.save();c.globalAlpha=(1-ease(f))*.85;c.translate(p.x+p.w*.5+Math.cos(a)*drift+u*f*f*.12,y-texture.canvas.height*.5+p.y+p.h*.5-Math.sin(a)*drift-u*f*.05);c.rotate(f*(j%5-2)*.2);c.drawImage(texture.canvas,p.x,p.y,p.w,p.h,-p.w*.5,-p.h*.5,p.w,p.h);c.restore();
 }c.restore();
}
function native(c,w,h,t,bands,index){
 const cue=cues[index],age=Math.max(0,Math.min(t,cue.end-.001)-cue.start),zoom=1+.025*Math.sin(age*.12);
 c.save();c.translate(w*.5,h*.53);c.scale(zoom,zoom);c.translate(-w*.5,-h*.53);
 window.CharcoalLover.draw(c,w,h,age*cue.rate*1000,{form:cue.form,bass:bands[0],mid:bands[1],treble:bands[2],showTitle:false});c.restore();
}
function draw(c,w,h,t,textures){
 const index=Math.max(0,cues.findLastIndex(cue=>t>=cue.start)),cue=cues[index],age=t-cue.start,u=Math.min(w,h),bands=levels[Math.min(frames-1,Math.floor(t*fps))];
 native(c,w,h,t,bands,index);
 if(index&&age<1.6){
  // An optical paper dissolve bridges palettes while the carbon scatters.
  const key=`${w}x${h}`;if(!transitionBuffers.has(key))transitionBuffers.set(key,createCanvas(w,h));
  const old=transitionBuffers.get(key),oc=old.getContext('2d');native(oc,w,h,cue.start-.001,bands,index-1);c.save();c.globalAlpha=1-ease(age/1.6);c.drawImage(old,0,0);c.restore();
 }
 const coverAlpha=Math.max(1-ease((t-3.5)/1.8),ease((t-duration+6)/1.6));
 if(coverAlpha>0){c.save();c.globalAlpha=coverAlpha;c.fillStyle='#ded3c1';c.fillRect(0,0,w,h);
  const back=Math.max(w/cover.width,h/cover.height);c.globalAlpha=coverAlpha*.12;c.drawImage(cover,(w-cover.width*back)*.5,(h-cover.height*back)*.5,cover.width*back,cover.height*back);
  const fit=Math.min(w/cover.width,h/cover.height);c.globalAlpha=coverAlpha;c.drawImage(cover,(w-cover.width*fit)*.5,(h-cover.height*fit)*.5,cover.width*fit,cover.height*fit);c.restore();}
 titles.forEach((cue,j)=>title(c,w,h,t,cue,textures[j]));
 if(coverAlpha<.95){c.save();c.textAlign='center';c.fillStyle=cue.form==='elegy'?'#dcded7':'#504349';c.globalAlpha=.6*(1-coverAlpha);c.font=`${u*.013}px Georgia, serif`;c.fillText('CHARCOAL LOVER / ANDY J MYERS',w*.5,h*.967);c.restore();}
 c.fillStyle=`rgba(12,10,14,${1-Math.min(ease(t/1.6),ease((duration-t)/2.5))})`;c.fillRect(0,0,w,h);
}
async function render(square){
 const w=square?1080:1920,h=1080,format=square?'Instagram-Square-1080x1080':'Landscape-1920x1080',file=path.join(output,`Charcoal-Lover-Full-Song-${format}.mp4`);
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),textures=titles.map(cue=>makeTitle(cue,w,h,cue.at>=cues[4].start&&cue.at<cues[5].start?'#e7e3d8':'#3e3138'));
 const child=spawn(ffmpeg,['-y','-v','error','-f','rawvideo','-pixel_format','rgba','-video_size',`${w}x${h}`,'-framerate',String(fps),'-i','pipe:0','-i',music,'-t',String(duration),'-map','0:v:0','-map','1:a:0','-c:v','libopenh264','-b:v','10M','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-af',`loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.4,afade=t=out:st=${duration-2}:d=2`,'-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','pipe']});
 let errors='',pipeError;child.stderr.on('data',d=>errors+=d);child.stdin.on('error',e=>pipeError=e);
 const done=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>code===0?resolve():reject(Error(errors)));});done.catch(()=>{});
 try{
  for(let frame=0;frame<frames;frame++){
   if(pipeError)throw pipeError;const t=frame/fps;draw(c,w,h,t,textures);
   if(!child.stdin.write(canvas.data()))await once(child.stdin,'drain');
   if(frame%(fps*30)===0)console.log(`${format}: ${t}/${duration}s`);
  }
  child.stdin.end();await done;console.log(file);
 }catch(e){child.stdin.destroy();child.kill();await done.catch(()=>{});throw Error(`${e.message}\n${errors}`);}
}
async function main(){
 fs.mkdirSync(output,{recursive:true});cover=await loadImage(path.join(output,'assets','Charcoal-Lover-Cover.png'));
 const samples=['lowpass=f=180','highpass=f=180,lowpass=f=1800','highpass=f=1800'].map(filter=>{
  const r=spawnSync(ffmpeg,['-v','error','-i',music,'-t',String(duration),'-af',filter,'-ar',String(sampleRate),'-ac','1','-f','s16le','pipe:1'],{windowsHide:true,maxBuffer:2**24});
  if(r.status!==0||r.stdout.length<Math.floor(duration*sampleRate)*2)throw Error(r.stderr.toString()||'Incomplete soundtrack');return r.stdout;
 });
 levels=Array.from({length:frames},(_,frame)=>samples.map(data=>{const from=Math.min(data.length/2-1,Math.floor(frame*sampleRate/fps)),to=Math.min(data.length/2,from+350);let sum=0;for(let j=from;j<to;j++)sum+=(data.readInt16LE(j*2)/32768)**2;return Math.sqrt(sum/Math.max(1,to-from));}));
 const gains=samples.map((_,j)=>{const a=levels.map(row=>row[j]).sort((a,b)=>a-b);return .85/Math.max(.005,a[Math.floor(a.length*.94)]);});levels=levels.map(row=>row.map((v,j)=>clamp(v*gains[j])));
 fs.writeFileSync(path.join(output,'edit-details.json'),JSON.stringify({duration,fps,music,cues,titles},null,2));
 for(const square of [false,true]){const w=square?1080:1920,h=1080,canvas=createCanvas(w,h),c=canvas.getContext('2d'),textures=titles.map(cue=>makeTitle(cue,w,h,cue.at>=cues[4].start&&cue.at<cues[5].start?'#e7e3d8':'#3e3138'));
  for(const time of [2,8,...cues.flatMap(cue=>[cue.start+8,cue.start+22,cue.start+36]),duration-3]){const t=Math.min(duration-1,time);draw(c,w,h,t,textures);fs.writeFileSync(path.join(output,`preview-${square?'square':'landscape'}-${t.toFixed(1)}s.png`),canvas.toBuffer('image/png'));}}
 if(mode==='preview')return;if(mode!=='square')await render(false);if(mode!=='landscape')await render(true);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
