// Live portraits and photographic apparitions share one Courtesan catalogue.
window.Courtesan = (() => {
  const sketch=window.Courtesan;
  const tableaux=[
    {id:'invitation',name:"L'Invitation",mood:'The promise',focus:[.49,.31],wide:[.5,.5],candles:[[.632,.352],[.661,.281],[.695,.404]]},
    {id:'ombres',name:'Le Jeu des Ombres',mood:'The game of shadows',focus:[.79,.32],wide:[.62,.49],candles:[[.249,.399],[.334,.405],[.348,.405],[.517,.465],[.528,.47]]},
    {id:'supplice',name:'Le Supplice Doux',mood:'The sweet torment',focus:[.382,.3],wide:[.45,.49],candles:[[.697,.384],[.719,.3],[.736,.407],[.751,.345],[.965,.217]]},
    {id:'refus',name:'Le Refus',mood:'The exquisite refusal',focus:[.18,.34],wide:[.4,.51],candles:[[.725,.421],[.751,.444],[.968,.283],[.99,.362]]},
    {id:'absence',name:'Sans Caress',mood:'The lingering absence',focus:[.846,.35],wide:[.63,.48],candles:[[.449,.324],[.474,.314],[.49,.285],[.51,.319]]}
  ];
  const forms=[['eternity','An Eternity of Almost'],...tableaux.map(a=>[a.id,a.name]),...sketch.forms];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:.6,insanity:.3}));
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);},hash=n=>{const f=Math.sin(n*127.1+23.8)*43758.5453;return f-Math.floor(f);};
  let images=[];
  function setImages(next){if(next.length!==5)throw Error('Courtesan requires five tableaux');images=next;}
  const ready=typeof Image==='function'?Promise.all(tableaux.map((_,i)=>new Promise(resolve=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=`art/courtesan/CSC-${i+1}.jpg`;
  }))).then(loaded=>{if(loaded.every(Boolean))setImages(loaded);return loaded.every(Boolean);}):Promise.resolve(false);
  function stateAt(time,form='eternity',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),loop=t%120,local=loop%24,tour=form==='eternity'||!forms.some(([id])=>id===form);
    const index=tour?Math.floor(loop/24):Math.max(0,tableaux.findIndex(a=>a.id===form));
    return{t:loop,local,form:tour?'eternity':form,index,next:tour?(index+1)%5:index,blend:tour?ease((local-18)/6):0,
      approach:ease(local/20),liveBlend:tour?ease((local-2)/.7)*(1-ease((local-21.2)/.8)):0,
      bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),name:tableaux[index].name};
  }
  function layoutAt(w,h,image,index,local){
    const art=tableaux[index],portrait=h>w*1.12,square=Math.abs(w/h-1)<.12,approach=ease(local/24),focus=portrait?art.focus:art.wide;
    const zoom=1.025+(portrait?.07:square?.09:.11)*approach;
    const scale=Math.max(w/image.width,h/image.height)*zoom;
    const iw=image.width*scale,ih=image.height*scale;
    // Keep portrait/square compositions on the face rather than blindly centre-cropping the room.
    const fx=portrait?focus[0]:square?mix(art.wide[0],art.focus[0],.25):mix(.5,art.focus[0],approach*.16);
    const fy=portrait?focus[1]:mix(.5,art.focus[1],approach*.12);
    return{x:Math.max(w-iw,Math.min(0,w*.5-fx*iw)),y:Math.max(h-ih,Math.min(0,h*.44-fy*ih)),w:iw,h:ih,scale};
  }
  function flame(c,x,y,scale,s,seed){
    const shimmer=1+Math.sin(s.t/120*tau*109+seed)*.13+Math.sin(s.t/120*tau*173+seed*3)*.06+s.treble*.12;
    c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha*=.28;
    const halo=c.createRadialGradient(0,6,0,0,6,43);halo.addColorStop(0,'#ffb95766');halo.addColorStop(1,'#ffb95700');c.fillStyle=halo;c.fillRect(-43,-37,86,86);
    c.globalAlpha*=.9;c.beginPath();c.moveTo(-2,10);c.bezierCurveTo(-6,2,Math.sin(s.t/120*tau*89+seed)*2,-12*shimmer,1,-17*shimmer);c.bezierCurveTo(2,-7,7,3,3,10);c.closePath();c.fillStyle='#ffe2a8';c.fill();c.restore();
  }
  function gauze(c,w,h,s,alpha){
    const u=Math.min(w,h),phase=s.t/120*tau;
    for(let j=0;j<5;j++){
      const x=w*(.12+j*.23)+Math.sin(phase*2+j)*u*.065;
      c.save();c.globalAlpha*=alpha*(.025+s.mid*.015);
      const g=c.createLinearGradient(x-u*.13,0,x+u*.16,0);g.addColorStop(0,'#f3d9b500');g.addColorStop(.4,'#f3d9b5');g.addColorStop(.55,'#ac9c9200');g.addColorStop(1,'#f3d9b500');
      c.beginPath();c.moveTo(x-u*.13,-20);c.bezierCurveTo(x+Math.sin(phase*3+j)*u*.15,h*.25,x-u*.1,h*.7,x,h+20);c.lineTo(x+u*.16,h+20);c.bezierCurveTo(x+u*.19,h*.66,x+u*.02,h*.3,x+u*.14,-20);c.closePath();c.fillStyle=g;c.fill();c.restore();
    }
  }
  function renderTableau(c,w,h,index,local,s,alpha=1){
    const image=images[index],rect=layoutAt(w,h,image,index,local),art=tableaux[index];
    c.save();c.globalAlpha*=alpha;c.drawImage(image,rect.x,rect.y,rect.w,rect.h);
    for(const [j,point]of art.candles.entries()){
      const x=rect.x+point[0]*rect.w,y=rect.y+point[1]*rect.h;
      if(x>-50&&x<w+50&&y>-50&&y<h+50)flame(c,x,y,rect.scale,s,j+index*11);
    }
    c.save();c.globalAlpha*=.015+s.bass*.018;
    const warm=c.createRadialGradient(w*.6,h*.5,0,w*.6,h*.5,Math.max(w,h)*.8);warm.addColorStop(0,'#ffb76a');warm.addColorStop(1,'#a5453500');c.fillStyle=warm;c.fillRect(0,0,w,h);c.restore();
    c.restore();
  }
  function petals(c,w,h,s){
    const u=Math.min(w,h),phase=s.t/120*tau;
    for(let j=0;j<23;j++){
      const f=(hash(j+31)+s.t/120*(1+j%3))%1,x=hash(j+9)*w+Math.sin(phase*3+j)*u*.04,y=-40+f*(h+80),size=(2+hash(j+12)*4)*u/800;
      c.save();c.globalAlpha*=.2+hash(j+82)*.32;c.translate(x,y);c.rotate(phase*(j%3+1)+j);c.scale(.45+.5*Math.sin(phase*4+j)**2,1);
      c.beginPath();c.moveTo(0,-size);c.bezierCurveTo(size*1.7,-size,size*1.1,size*1.5,0,size);c.bezierCurveTo(-size*.8,size*.5,-size*1.2,-size*.5,0,-size);c.fillStyle=j%4?'#6e1736':'#bfa28c';c.fill();c.restore();
    }
  }
  function draw(c,w,h,time,{form='eternity',bass=0,mid=0,treble=0,showTitle=true}={}){
    if(sketch.forms.some(([id])=>id===form))return{...sketch.draw(c,w,h,time,{form,bass,mid,treble,showTitle}),loaded:true,renderKind:'live'};
    const s=stateAt(time,form,{bass,mid,treble});
    if(images.length!==5){sketch.draw(c,w,h,time,{form:'gauze',bass,mid,treble,showTitle});return{...s,loaded:false,scene:s.form};}
    c.save();c.fillStyle='#180f15';c.fillRect(0,0,w,h);
    const cameraLocal=s.form==='eternity'?s.local:24*(.5-.5*Math.cos(s.local/24*tau));
    renderTableau(c,w,h,s.index,cameraLocal,s);
    if(s.blend>0)renderTableau(c,w,h,s.next,0,s,s.blend);
    if(s.liveBlend>0){
      const liveForm=['gauze','velvet','silk','rain','dawn'][s.index];
      c.save();c.globalAlpha*=s.liveBlend;sketch.draw(c,w,h,(s.t*1.65+s.index*11)*1000,{form:liveForm,bass,mid,treble,showTitle:false});c.restore();
    }
    gauze(c,w,h,s,1);petals(c,w,h,s);
    const vignette=c.createRadialGradient(w*.5,h*.48,Math.min(w,h)*.2,w*.5,h*.48,Math.max(w,h)*.76);vignette.addColorStop(0,'#10091300');vignette.addColorStop(1,'#10091366');c.fillStyle=vignette;c.fillRect(0,0,w,h);
    if(showTitle){
      const u=Math.min(w,h);c.textAlign='center';c.shadowColor='#160b15';c.shadowBlur=6;c.fillStyle='#f0d7b8';c.font=`${Math.max(15,Math.min(25,w*.037))}px Georgia, serif`;c.fillText('COURTESAN SANS CARESS',w*.5,u*.05+12);
      c.font=`italic ${Math.max(10,Math.min(15,w*.024))}px Georgia, serif`;c.fillText(s.blend>.5?tableaux[s.next].name:s.name,w*.5,u*.05+35);
    }
    c.restore();return{...s,loaded:true,scene:s.form,renderKind:s.liveBlend>.5?'live':'tableau'};
  }
  return{forms,recipes,tableaux,ready,setImages,stateAt,layoutAt,draw,live:sketch};
})();
