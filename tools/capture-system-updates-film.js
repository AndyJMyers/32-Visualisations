const fs=require('node:fs');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../system-updates');
const [music,output,mode='both']=process.argv.slice(2);
if(!music||!output)throw Error('Usage: node tools/capture-system-updates-film.js MUSIC OUTPUT [both|landscape|square|preview]');
const ffmpeg=process.env.FFMPEG_PATH||'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const fps=24,sampleRate=8000;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function wavDuration(file){
 const data=fs.readFileSync(file);if(data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WAVE')throw Error('Expected a RIFF WAVE soundtrack');
 let byteRate=0,size=0;for(let p=12;p+8<=data.length;){const id=data.toString('ascii',p,p+4),length=data.readUInt32LE(p+4);if(id==='fmt ')byteRate=data.readUInt32LE(p+16);if(id==='data')size=length;p+=8+length+(length%2);}
 if(!byteRate||!size)throw Error('Missing WAVE format or audio data');return size/byteRate;
}
const duration=wavDuration(music),frames=Math.ceil(duration*fps);
// One uninterrupted narrative clock: completion happens only at the film's end.
const cues=[{phase:0,form:'disk'},{phase:11,form:'eula'},{phase:23,form:'candy'},{phase:34,form:'hr'},{phase:46,form:'blue'},{phase:58,form:'progress'}].map(cue=>({...cue,start:cue.phase/72*duration}));
const titles=[
 {at:1,words:['SYSTEM UPDATES','PLEASE DO NOT UNPLUG'],hold:4.6,size:.042},
 {at:duration*.25,words:['CREATIVE DIRECTION / MUSIC','ANDY J MYERS'],hold:3.5,size:.028},
 {at:duration*.53,words:['VISUAL ENGINEERING','CODEX / NO WARRANTY'],hold:3.5,size:.03},
 {at:duration*.84,words:['32 VISUALISATIONS','YOUR MUSIC. AN EXTRAORDINARY VIEW.'],hold:5.8,size:.035}
];
let levels;
const transitionBuffers=new Map();
function titleLayout(c,cue,w,h){
 const u=Math.min(w,h);return cue.words.map((word,j)=>{let size=u*(j?.021:cue.size);c.font=`bold ${size}px Consolas, monospace`;size*=Math.min(1,w*.8/Math.max(1,c.measureText(word).width));c.font=`bold ${size}px Consolas, monospace`;const width=c.measureText(word).width;
  let x=(w-width)*.5;const chars=[];for(const letter of word){chars.push({letter,x,width:c.measureText(letter).width});x+=c.measureText(letter).width;}return{word,size,chars,y:h*.075+j*u*.047};});
}
function credit(c,w,h,t,cue,rows,ink,accent){
 const age=t-cue.at,burst=age-cue.hold;if(age<0||burst>2.2)return;const u=Math.min(w,h);
 c.save();
 rows.forEach((row,line)=>{
  c.font=`bold ${row.size}px Consolas, monospace`;c.textAlign='left';c.fillStyle=line?accent:ink;
  if(burst<0){c.globalAlpha=ease(age/.65);c.fillText(row.word.slice(0,Math.ceil(age*42)),row.chars[0].x+(1-ease(age/.7))*u*.07,row.y);}
  else row.chars.forEach((ch,j)=>{
   const f=burst/2.2,a=j*2.399+line*2,travel=u*f*(.025+j%7*.012);
   c.save();c.globalAlpha=1-ease(f);c.translate(ch.x+Math.cos(a)*travel+f*f*u*.08,row.y+Math.sin(a)*travel+f*f*u*.045);c.rotate(f*(j%5-2)*.2);
   c.fillText(burst>.8&&j%4===0?(j%16).toString(16).toUpperCase():ch.letter,0,0);c.restore();
  });
 });c.restore();
}
function native(c,w,h,t,bands,index){
 const phase=Math.min(71.999,Math.max(0,t/duration*72));
 return window.SystemUpdates.draw(c,w,h,phase*1000,{form:cues[index].form,bass:bands[0],mid:bands[1],treble:bands[2],showTitle:false});
}
function draw(c,w,h,t,layouts){
 const index=Math.max(0,cues.findLastIndex(cue=>t>=cue.start)),cue=cues[index],age=t-cue.start,u=Math.min(w,h),bands=levels[Math.min(frames-1,Math.floor(t*fps))];
 const state=native(c,w,h,t,bands,index);
 if(index&&age<.7){
  const key=`${w}x${h}`;if(!transitionBuffers.has(key))transitionBuffers.set(key,createCanvas(w,h));
  const old=transitionBuffers.get(key),oc=old.getContext('2d');native(oc,w,h,cue.start-.001,bands,index-1);c.save();c.globalAlpha=1-ease(age/.7);c.drawImage(old,0,0);c.restore();
 }
 const light=['eula','hr'].includes(cue.form)||state.stage==='complete',ink=light?'#213043':'#f2eee5',accent=light?'#754454':'#a6e4dc';
 titles.forEach((title,j)=>credit(c,w,h,t,title,layouts[j],ink,accent));
 c.save();c.textAlign='center';c.fillStyle=ink;c.globalAlpha=.62;c.font=`${u*.011}px Consolas, monospace`;
 const footer='REFLECTIONS ON THE ARTIST KNOWN AS ANDY J MYERS';const fit=Math.min(1,w*.87/Math.max(1,c.measureText(footer).width));c.font=`${u*.011*fit}px Consolas, monospace`;c.fillText(footer,w*.5,h*.978);c.restore();
 c.fillStyle=`rgba(3,8,14,${1-Math.min(ease(t/.9),ease((duration-t)/1.2))})`;c.fillRect(0,0,w,h);
 return state;
}
async function render(square){
 const w=square?1080:1920,h=1080,format=square?'Instagram-Square-1080x1080':'Landscape-1920x1080',file=path.join(output,`System-Updates-Reflections-Full-Song-${format}.mp4`);
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),layouts=titles.map(cue=>titleLayout(c,cue,w,h));
 const child=spawn(ffmpeg,['-y','-v','error','-f','rawvideo','-pixel_format','rgba','-video_size',`${w}x${h}`,'-framerate',String(fps),'-i','pipe:0','-i',music,'-t',String(duration),'-map','0:v:0','-map','1:a:0','-c:v','libopenh264','-b:v','10M','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-af',`loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.3,afade=t=out:st=${duration-1}:d=1`,'-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','pipe']});
 let errors='',pipeError;child.stderr.on('data',d=>errors+=d);child.stdin.on('error',e=>pipeError=e);
 const done=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>code===0?resolve():reject(Error(errors)));});done.catch(()=>{});
 try{
  for(let frame=0;frame<frames;frame++){
   if(pipeError)throw pipeError;const t=frame/fps;draw(c,w,h,t,layouts);
   if(!child.stdin.write(canvas.data()))await once(child.stdin,'drain');
   if(frame%(fps*15)===0)console.log(`${format}: ${t}/${duration}s`);
  }
  child.stdin.end();await done;console.log(file);
 }catch(e){child.stdin.destroy();child.kill();await done.catch(()=>{});throw Error(`${e.message}\n${errors}`);}
}
async function main(){
 fs.mkdirSync(output,{recursive:true});
 const samples=['lowpass=f=180','highpass=f=180,lowpass=f=1800','highpass=f=1800'].map(filter=>{
  const r=spawnSync(ffmpeg,['-v','error','-i',music,'-t',String(duration),'-af',filter,'-ar',String(sampleRate),'-ac','1','-f','s16le','pipe:1'],{windowsHide:true,maxBuffer:2**24});
  if(r.status!==0||r.stdout.length<Math.floor(duration*sampleRate)*2)throw Error(r.stderr.toString()||'Incomplete soundtrack');return r.stdout;
 });
 levels=Array.from({length:frames},(_,frame)=>samples.map(data=>{const from=Math.min(data.length/2-1,Math.floor(frame*sampleRate/fps)),to=Math.min(data.length/2,from+350);let sum=0;for(let j=from;j<to;j++)sum+=(data.readInt16LE(j*2)/32768)**2;return Math.sqrt(sum/Math.max(1,to-from));}));
 const gains=samples.map((_,j)=>{const a=levels.map(row=>row[j]).sort((a,b)=>a-b);return .85/Math.max(.005,a[Math.floor(a.length*.94)]);});levels=levels.map(row=>row.map((v,j)=>clamp(v*gains[j])));
 fs.writeFileSync(path.join(output,'edit-details.json'),JSON.stringify({duration,fps,music,cues,titles,completion:64/72*duration,restart:69/72*duration},null,2));
 for(const square of [false,true]){const w=square?1080:1920,h=1080,canvas=createCanvas(w,h),c=canvas.getContext('2d'),layouts=titles.map(cue=>titleLayout(c,cue,w,h));
  for(const time of [3,12,24,38,49,58,65,76,85,92,99,105]){const t=Math.min(duration-.1,time);draw(c,w,h,t,layouts);fs.writeFileSync(path.join(output,`preview-${square?'square':'landscape'}-${t.toFixed(1)}s.png`),canvas.toBuffer('image/png'));}}
 if(mode==='preview')return;if(mode!=='square')await render(false);if(mode!=='landscape')await render(true);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
