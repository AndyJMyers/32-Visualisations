const fs=require('node:fs');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
global.window={};require('../alexandria');
const [music,output,mode='both']=process.argv.slice(2);
if(!music||!output)throw Error('Usage: node tools/capture-alexandria-film.js MUSIC OUTPUT [both|landscape|square|preview]');
const ffmpeg=process.env.FFMPEG_PATH||'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const duration=432,fps=24,sampleRate=8000;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
// Every chapter returns to the same animated city; the photographs are memories,
// not alleged archival portraits of fictional characters.
const cues=[
 {at:0,image:'justine',label:'Justine',detail:'Desire / a face in the mirror',focus:[.34,.4]},
 {at:14,image:'cecil',label:'Alexandria',detail:'Hotel Cecil / Matson Collection, 1934-1939'},
 {at:26,form:'justine',offset:0,rate:.9,label:'I / Justine',detail:'One city. A meeting. A letter.'},
 {at:48,image:'cafe',crop:[0,0,.285,1],label:'Darley',detail:'The writer / a story remembered',pair:'boulevard'},
 {at:58,image:'boulevard',label:'The city between the stories',detail:'A main boulevard / Matson Collection, 1934-1939'},
 {at:70,image:'studio',crop:[.34,0,.33,1],label:'Melissa',detail:'The dancer / tenderness beneath the glitter',pair:'cecil'},
 {at:80,image:'justine',label:'Justine',detail:'The same face. Another reflection.',focus:[.6,.38],zoom:1.13},
 {at:92,form:'justine',offset:15,rate:.95,label:'The letter changes hands',detail:'What do we think we have seen?'},
 {at:108,image:'cafe',label:'II / Balthazar',detail:'A second telling / another witness'},
 {at:120,image:'square',label:'A public square',detail:'Alexandria / Matson Collection, 1934-1939'},
 {at:132,form:'balthazar',offset:8,rate:1.1,label:'The witness',detail:'The city remembers more than its lovers.'},
 {at:150,image:'cafe',crop:[.25,0,.285,1],label:'Pursewarden',detail:'The novelist / wit, secrecy and absence',pair:'square'},
 {at:162,image:'cafe',crop:[.735,0,.265,1],label:'Scobie',detail:'The old seaman / a city of improbable lives',pair:'harbour'},
 {at:172,image:'barber',crop:[.04,0,.53,1],label:'Pombal',detail:'The consular bon vivant',pair:'boulevard'},
 {at:184,image:'barber',crop:[.54,0,.46,1],label:'Mnemjian',detail:'The barber / keeper of the city\'s gossip',pair:'square'},
 {at:196,image:'corniche',label:'The Corniche',detail:'Matson Collection / Alexandria, 1934-1939'},
 {at:204,form:'balthazar',offset:24,rate:.85,label:'Balthazar',detail:'Doctor / another perspective'},
 {at:216,image:'terrace',label:'III / Mountolive',detail:'Private lives / public consequences'},
 {at:230,image:'harbour',label:'A city seen from the sea',detail:'Matson Collection / Alexandria, 1934-1939'},
 {at:242,form:'mountolive',offset:3,rate:1,label:'The official room',detail:'A different view of the same exchange.'},
 {at:262,image:'terrace',crop:[.21,0,.32,1],label:'Nessim Hosnani',detail:'Wealth / devotion / concealed purposes',pair:'cecil'},
 {at:272,image:'terrace',crop:[.46,0,.32,1],label:'Narouz',detail:'The brother / another Egypt',pair:'harbour'},
 {at:282,image:'terrace',crop:[.735,0,.265,1],label:'Leila',detail:'The mother / memory and desire',pair:'bay'},
 {at:294,image:'bay',label:'The bay',detail:'Alexandria / Matson Collection, 1934-1939'},
 {at:306,form:'mountolive',offset:18,rate:.95,label:'Mountolive',detail:'The diplomat / what the papers do not say'},
 {at:324,image:'studio',label:'IV / Clea',detail:'Time moves on / the painter returns to the light'},
 {at:338,image:'corniche',label:'The same sea',detail:'A city altered by the eyes that return to it',zoom:1.12},
 {at:348,form:'clea',offset:0,rate:1,label:'Clea',detail:'Art / the possibility of renewal'},
 {at:368,image:'studio',crop:[.67,0,.33,1],label:'Liza Pursewarden',detail:'Listening / intimacy / the unseen',pair:'harbour'},
 {at:380,image:'studio',crop:[0,0,.34,1],label:'Clea',detail:'The painter / a life remade',pair:'bay'},
 {at:390,image:'harbour',label:'Open your eyes',detail:'Alexandria, once again',focus:[.55,.47]},
 {at:400,form:'clea',offset:18,rate:.85,label:'Four tellings. One city.',detail:'THE ALEXANDRIA QUARTET'},
 {at:416,image:'justine',label:'Alexandria, Open Your Eyes',detail:'A 32 Visualisations film',focus:[.34,.4]}
];
const files={justine:'justine.png',cafe:'cafe.png',terrace:'terrace.png',studio:'studio.png',barber:'barber.png',boulevard:'boulevard.jpg',square:'square.jpg',harbour:'harbour.jpg',cecil:'cecil.jpg',corniche:'corniche.jpg',bay:'bay.jpg'};
const credits=[
 {at:3,until:12,lines:['ALEXANDRIA, OPEN YOUR EYES','THE ALEXANDRIA QUARTET / A 32 VISUALISATIONS FILM']},
 {at:49,until:56,lines:['CREATIVE DIRECTION / MUSIC','ANDY J MYERS']},
 {at:205,until:213,lines:['VISUAL ENGINEERING / IMAGINED PORTRAITS','CODEX / OPENAI']},
 {at:418,until:424,lines:['INSPIRED BY LAWRENCE DURRELL','JUSTINE / BALTHAZAR / MOUNTOLIVE / CLEA']},
 {at:424,until:430.5,lines:['HISTORICAL CITY PHOTOGRAPHS: MATSON COLLECTION / LIBRARY OF CONGRESS','CHARACTER TABLEAUX: AI-GENERATED IMAGINED CASTING / NOT ARCHIVAL PORTRAITS']}
];
const images={};let levels;
function fittedText(c,str,x,y,max,size,color){c.font=`${size}px Georgia, serif`;const actual=Math.min(size,size*max/Math.max(1,c.measureText(str).width));c.font=`${actual}px Georgia, serif`;c.fillStyle=color;c.fillText(str,x,y);}
function photo(c,image,x,y,w,h,progress,cue={},crop){
 const src=crop||[0,0,1,1],sw=image.width*src[2],sh=image.height*src[3],sx=image.width*src[0],sy=image.height*src[1];
 const zoom=(cue.zoom||1)+.055*ease(progress),scale=Math.max(w/sw,h/sh)*zoom;
 const fx=cue.focus?cue.focus[0]:.5,fy=cue.focus?cue.focus[1]:.46;
 const dx=x+(w-sw*scale)*clamp(fx+.035*Math.sin(progress*Math.PI)),dy=y+(h-sh*scale)*clamp(fy+.04*(progress-.5));
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(image,sx,sy,sw,sh,dx,dy,sw*scale,sh*scale);c.restore();
}
function shot(c,w,h,t,index,bands){
 const cue=cues[index],end=cues[index+1]?.at||duration,age=t-cue.at,progress=clamp(age/(end-cue.at));
 c.save();c.fillStyle='#10121a';c.fillRect(0,0,w,h);
 if(cue.form){
  const zoom=1+.09*ease(progress),ox=Math.sin(progress*Math.PI)*w*.015;
  c.translate(w*.5+ox,h*.52);c.scale(zoom,zoom);c.translate(-w*.5,-h*.52);
  window.Alexandria.draw(c,w,h,(cue.offset+age*cue.rate)*1000,{form:cue.form,bass:bands[0],mid:bands[1],treble:bands[2],showTitle:false,showCharacterGuides:true});
 }else if(cue.crop){
  if(w>h){
   photo(c,images[cue.pair],w*.45,0,w*.55,h,progress,{});
   photo(c,images[cue.image],0,0,w*.45,h,progress,{},cue.crop);
   c.fillStyle='#f0d7a499';c.fillRect(w*.45-1,0,2,h);
  }else{
   photo(c,images[cue.pair],0,0,w,h,progress,{});
   c.fillStyle='#080e18aa';c.fillRect(0,0,w,h);
   photo(c,images[cue.image],w*.13,0,w*.74,h,progress,{},cue.crop);
  }
 }else if(w<=h&&['cafe','terrace','studio','barber'].includes(cue.image)){
  // Keep the entire ensemble visible in square compositions, not just its centre.
  const image=images[cue.image];photo(c,image,0,0,w,h,progress,cue);
  c.fillStyle='#080e18c0';c.fillRect(0,0,w,h);
  const scale=Math.min(w/image.width,h/image.height),ww=image.width*scale,hh=image.height*scale;
  c.drawImage(image,(w-ww)*.5,(h-hh)*.43,ww,hh);
 }else photo(c,images[cue.image],0,0,w,h,progress,cue);
 c.restore();
}
function draw(c,w,h,t){
 const index=Math.max(0,cues.findLastIndex(q=>t>=q.at)),cue=cues[index],age=t-cue.at,bands=levels[Math.min(levels.length-1,Math.floor(t*fps))];
 shot(c,w,h,t,index,bands);
 // A soft optical dissolve keeps the old city present inside the new view.
 if(index&&age<1.6){c.save();c.globalAlpha=1-ease(age/1.6);shot(c,w,h,cue.at-.001,index-1,bands);c.restore();}
 const unit=Math.min(w,h);
 c.save();
 const vignette=c.createRadialGradient(w*.5,h*.45,unit*.2,w*.5,h*.5,Math.max(w,h)*.7);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#060b16a0');c.fillStyle=vignette;c.fillRect(0,0,w,h);
 // Airborne flecks and flowing light animate the photographic passages quietly.
 c.globalAlpha=.07+bands[2]*.06;c.fillStyle='#fff0d3';
 for(let j=0;j<35;j++){const x=((j*211.31+t*(2+j%3))%(w+20))-10,y=(j*97.17-t*(3+j%2)+h*10)%h;c.beginPath();c.ellipse(x,y,.8+j%3*.25,.8,0,0,Math.PI*2);c.fill();}
 c.restore();
 const labelAlpha=ease((age-1.6)/1.2)*(1-ease((age-7)/2));
 if(labelAlpha>0&&t>13&&t<417){
  c.save();c.globalAlpha=labelAlpha;c.textAlign='center';
  const shade=c.createLinearGradient(0,h*.73,0,h);shade.addColorStop(0,'#080e1800');shade.addColorStop(1,'#080e18cd');c.fillStyle=shade;c.fillRect(0,h*.73,w,h*.27);
  fittedText(c,cue.label,w*.5,h*.86,w*.82,unit*.041,'#f3e7d0');
  fittedText(c,cue.detail,w*.5,h*.904,w*.82,unit*.022,'#d4c3a5');c.restore();
 }
 for(const credit of credits){if(t<credit.at||t>credit.until)continue;const alpha=ease((t-credit.at)/1.5)*(1-ease((t-credit.until+1.5)/1.5));c.save();c.globalAlpha=alpha;c.textAlign='center';
  const y=credit.at<13?h*.14:h*.13;
  const shade=c.createLinearGradient(0,0,0,h*.25);shade.addColorStop(0,'#080c18c0');shade.addColorStop(1,'#080c1800');c.fillStyle=shade;c.fillRect(0,0,w,h*.25);
  credit.lines.forEach((str,j)=>fittedText(c,str,w*.5,y+j*unit*.045,w*.84,unit*(j?.019:.036),'#f4e3bf'));c.restore();}
 c.save();c.globalAlpha=.6;c.textAlign='center';fittedText(c,'32 VISUALISATIONS',w*.5,h*.969,w*.5,unit*.013,'#e6d9c0');c.restore();
 const fade=1-Math.min(ease(t/2),ease((duration-t)/3));c.fillStyle=`rgba(4,7,13,${fade})`;c.fillRect(0,0,w,h);
}
async function render(square){
 const w=square?1080:1920,h=1080,format=square?'Instagram-Square-1080x1080':'Landscape-1920x1080',file=path.join(output,`Alexandria-Open-Your-Eyes-Full-Film-${format}.mp4`);
 const canvas=createCanvas(w,h),c=canvas.getContext('2d');
 const child=spawn(ffmpeg,['-y','-v','error','-f','rawvideo','-pixel_format','rgba','-video_size',`${w}x${h}`,'-framerate',String(fps),'-i','pipe:0','-i',music,'-t',String(duration),'-map','0:v:0','-map','1:a:0','-c:v','libopenh264','-b:v','10M','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-af',`loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.4,afade=t=out:st=${duration-2}:d=2`,'-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','pipe']});
 let errors='',pipeError;child.stderr.on('data',d=>errors+=d);child.stdin.on('error',e=>pipeError=e);
 const done=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',code=>code===0?resolve():reject(Error(errors)));});done.catch(()=>{});
 try{
  for(let frame=0;frame<duration*fps;frame++){
   if(pipeError)throw pipeError;const t=frame/fps;draw(c,w,h,t);
   if(!child.stdin.write(canvas.data()))await once(child.stdin,'drain');
   if(frame%(fps*30)===0)console.log(`${format}: ${t}/${duration}s`);
  }
  child.stdin.end();await done;console.log(file);
 }catch(e){child.stdin.destroy();child.kill();await done.catch(()=>{});throw Error(`${e.message}\n${errors}`);}
}
async function main(){
 fs.mkdirSync(output,{recursive:true});
 for(const [key,file]of Object.entries(files))images[key]=await loadImage(path.join(output,'assets',file));
 const samples=['lowpass=f=180','highpass=f=180,lowpass=f=1800','highpass=f=1800'].map(filter=>{
  const r=spawnSync(ffmpeg,['-v','error','-i',music,'-t',String(duration),'-af',filter,'-ar',String(sampleRate),'-ac','1','-f','s16le','pipe:1'],{windowsHide:true,maxBuffer:2**24});
  if(r.status!==0||r.stdout.length<duration*sampleRate*2)throw Error(r.stderr.toString()||'Incomplete soundtrack');return r.stdout;
 });
 levels=Array.from({length:duration*fps},(_,f)=>samples.map(data=>{const from=Math.floor(f*sampleRate/fps),to=Math.min(data.length/2,from+350);let sum=0;for(let j=from;j<to;j++)sum+=(data.readInt16LE(j*2)/32768)**2;return Math.sqrt(sum/(to-from));}));
 const gains=samples.map((_,j)=>{const a=levels.map(row=>row[j]).sort((a,b)=>a-b);return .85/Math.max(.005,a[Math.floor(a.length*.94)]);});levels=levels.map(row=>row.map((v,j)=>clamp(v*gains[j])));
 fs.writeFileSync(path.join(output,'edit-details.json'),JSON.stringify({duration,fps,music,cues,credits},null,2));
 for(const square of [false,true]){
  const w=square?1080:1920,h=1080,canvas=createCanvas(w,h),c=canvas.getContext('2d');
  for(const t of [6,33,51,74,112,155,167,177,189,222,266,277,286,330,373,385,407,427]){draw(c,w,h,t);fs.writeFileSync(path.join(output,`preview-${square?'square':'landscape'}-${t}s.png`),canvas.toBuffer('image/png'));}
 }
 if(mode==='preview')return;
 if(mode!=='square')await render(false);if(mode!=='landscape')await render(true);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
