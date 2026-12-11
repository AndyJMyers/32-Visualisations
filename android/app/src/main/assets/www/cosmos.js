window.Cosmos = (() => {
  const forms=[['interference','The Interference Sea'],['probability','Born in Possibility'],['garden','The Vacuum Garden'],['superluminal','Beyond the Lightcone'],['lattice','Broken Symmetry'],['pearl','Pearlescent Reversal']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.7}));
  const modes={interference:{back:'#020a1e',fog:'#172454',hue:185,turn:.16},probability:{back:'#06081d',fog:'#252350',hue:225,turn:-.12},garden:{back:'#100519',fog:'#351448',hue:290,turn:.09},superluminal:{back:'#080719',fog:'#301d48',hue:25,turn:-.08},lattice:{back:'#030e1c',fog:'#16334e',hue:175,turn:.2},pearl:{back:'#eee8e2',fog:'#ccd6e2',hue:275,turn:-.13}};
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const f=Math.sin(n*127.1+31.7)*43758.5453;return f-Math.floor(f);};
  const color=(h,l=65,a=1,sat=88)=>`hsla(${h},${sat}%,${l}%,${a})`;
  const stages=[[0,'wave','WAVE FIELD'],[7,'particle','PARTICLE PACKETS'],[14,'probability','PROBABILITY CLOUD'],[22,'particle','RECOMBINATION'],[28,'bloom','BLOOM / DIEBACK'],[36,'wave','WAVE FIELD']];
  const seeds=Array.from({length:1152},(_,i)=>({u:hash(i+1)*2-1,v:hash(i+173)*2-1,
    gx:Math.sqrt(-2*Math.log(Math.max(.0001,hash(i+38))))*Math.cos(hash(i+97)*tau),
    gy:Math.sqrt(-2*Math.log(Math.max(.0001,hash(i+71))))*Math.sin(hash(i+23)*tau),
    gz:hash(i+227)*2-1,a:hash(i+313)*tau,life:hash(i+719),size:hash(i+811)}));
  function stateAt(time,form='interference',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%36;let next=1;while(next<stages.length-1&&phase>=stages[next][0])next++;
    const a=stages[next-1],b=stages[next],f=ease((phase-a[0])/(b[0]-a[0])),weights={wave:0,particle:0,probability:0,bloom:0};weights[a[1]]+=1-f;weights[b[1]]+=f;
    form=modes[form]?form:'interference';
    const period=form==='superluminal'?16:32,from=form==='superluminal'?8:25,span=form==='superluminal'?4:3,surgePhase=(t%period-from)/span;
    return{t,phase,form,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),weights,stage:f>.5?b[2]:a[2],
      surge:surgePhase>=0&&surgePhase<=1?Math.sin(surgePhase*Math.PI):0,front:mix(-680,680,clamp(surgePhase))};
  }
  function fieldPoint(u,v,s){
    const t=s.t,amp=30+s.bass*48,travel=u*7-t*(1.15+s.mid*.2),bend=Math.sin(v*4+t*.23);
    switch(s.form){
      case 'probability': {
        const lobe=v<-.32?-1:v>.32?1:0,angle=u*2.7+t*.18;
        return[Math.sin(angle)*175+lobe*240,Math.cos(angle)*95+Math.sin(v*8+t*.7)*40,Math.sin(angle*1.3)*90+v*80];
      }
      case 'garden': {
        const flower=Math.min(5,Math.floor((u+1)*3)),angle=v*Math.PI+(u*3-flower)*tau+t*.16+flower*.7,r=65+55*(.5+.5*Math.sin(t*.6+flower*1.7));
        return[(flower-2.5)*175+Math.cos(angle)*r,Math.sin(angle)*r*(.8+.3*Math.cos(v*9))+Math.sin(flower*2)*85,Math.sin(v*5+t*.3)*100];
      }
      case 'superluminal':return[u*590,v*190+Math.sin(travel+v*3)*amp,Math.sin(u*4+v*5-t*.8)*95+v*80];
      case 'lattice':return[u*530,v*230+Math.sin(u*5+v*7-t*.85)*amp,Math.cos(u*6-v*4+t*.4)*100];
      case 'pearl':return[u*540,Math.sin(travel*.7+v*2)*100+v*140,Math.cos(u*4+t*.3)*115*Math.sin(v*3)];
      default:return[u*570,Math.sin(travel+v*3)*amp+v*175,Math.sin(u*4+v*4+t*.35)*100];
    }
  }
  function particlePoint(index,s){
    const seed=seeds[index%seeds.length],{u,v}=seed,w=s.weights;
    const wave=fieldPoint(u,v,s),packet=fieldPoint(Math.round(u*23)/23,Math.round(v*10)/10,s);
    const lobe=Math.floor((u+1)*2.5),anchor=fieldPoint((lobe-2)/2.5,Math.sin(lobe+s.t*.19)*.36,s);
    const spread=32+s.mid*45,probability=[anchor[0]+seed.gx*spread*1.35,anchor[1]+seed.gy*spread,anchor[2]+seed.gz*spread*1.8];
    const life=(s.t*.105+seed.life)%1,growth=Math.sin(life*Math.PI),a=seed.a+s.t*.22;
    const base=fieldPoint(Math.round(u*3)/3,Math.round(v*2)/2,s),radius=(20+seed.size*95)*growth*(1+s.bass*.4);
    const bloom=[base[0]+Math.cos(a)*radius,base[1]+Math.sin(a)*radius,base[2]+Math.sin(a*2+u)*radius*.7];
    const point=wave.map((value,j)=>value*w.wave+packet[j]*w.particle+probability[j]*w.probability+bloom[j]*w.bloom);
    return{point,life,growth,seed};
  }
  function projector(w,h,s){
    const portrait=h>w*1.15,unit=Math.min(w/(portrait?720:1150),h/(portrait?1150:800));
    const yaw=Math.sin(s.t*.11)*.27,roll=Math.sin(s.t*.075)*modes[s.form].turn,cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
    return point=>{
      let x=point[0]*cy+point[2]*sy,z=-point[0]*sy+point[2]*cy,y=point[1];
      const pitch=Math.sin(s.t*.09)*.24;y=point[1]*Math.cos(pitch)-z*Math.sin(pitch);z=point[1]*Math.sin(pitch)+z*Math.cos(pitch);
      const depth=700/Math.max(260,700+z),xx=(x*cr-y*sr)*depth,yy=(x*sr+y*cr)*depth;
      if(portrait)return{x:w*.5+yy*unit,y:h*.5+xx*unit*.95,scale:unit*depth};
      return{x:w*.5+xx*unit,y:h*.5+yy*unit,scale:unit*depth};
    };
  }
  function path(c,points,col,width=1,close=false){c.beginPath();points.forEach((p,j)=>j?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(close)c.closePath();c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function halo(c,x,y,r,hue,alpha,pale){
    if(alpha<=0)return;c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,Math.max(1,r));
    g.addColorStop(0,color(hue,pale?48:68,.65));g.addColorStop(.24,color(hue+35,pale?54:51,.24));g.addColorStop(1,color(hue+65,50,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function waves(c,project,s,hue,pale){
    const weight=.12+s.weights.wave*.76+s.weights.probability*.12;
    c.save();c.globalAlpha=weight;
    const rows=s.form==='garden'?20:42,steps=s.form==='garden'?48:88;
    for(let j=0;j<rows;j++)for(let section=0;section<(s.form==='garden'?6:1);section++){
      const v=-1+j/(rows-1)*2,points=[];
      const sample=k=>s.form==='garden'?-1+(section+(k/steps)*.99999)/3:-1+k/steps*2;
      for(let k=0;k<=steps;k++)points.push(project(fieldPoint(sample(k),v,s)));
      const tint=hue+j*3+Math.sin(s.t*.4+j*.3)*24;
      path(c,points,color(tint,pale?37:61,.24),3.7);path(c,points,color(tint,pale?35:68,.65),.7+s.bass*.6);
      if(j%5===0){
        const upper=[];for(let k=steps;k>=0;k--)upper.push(project(fieldPoint(sample(k),v+.035+s.mid*.025,s)));
        c.beginPath();[...points,...upper].forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=color(tint+35,pale?50:60,.065+s.mid*.04);c.fill();
      }
    }c.restore();
  }
  function probabilityVeils(c,project,s,hue,pale){
    const alpha=s.weights.probability;if(alpha<.005)return;
    for(let j=0;j<5;j++){
      const a=fieldPoint((j-2)/2.5,Math.sin(j+s.t*.19)*.36,s),q=project(a);
      halo(c,q.x,q.y,(90+s.mid*65)*q.scale,hue+j*48,alpha*.5,pale);
      for(let n=0;n<3;n++){
        const points=[];for(let k=0;k<=72;k++){
          const angle=k/72*tau,rad=42+n*23+Math.sin(angle*3+s.t*1.2+j)*12;
          points.push(project([a[0]+Math.cos(angle)*rad*1.4,a[1]+Math.sin(angle)*rad,a[2]+Math.sin(angle*2+s.t*.6)*rad*.7]));
        }path(c,points,color(hue+j*48+n*18,pale?38:70,alpha*.14),.7);
      }
    }
  }
  function lattice(c,project,s,hue,pale){
    if(s.form!=='lattice')return;
    const fracture=s.weights.probability+s.weights.bloom*.6;
    for(let row=0;row<12;row++)for(let col=0;col<24;col++){
      const u=-1+col/12,v=-1+row/6,split=Math.sin(col*2.3+row+s.t)*fracture*18;
      const a=fieldPoint(u,v,s),b=fieldPoint(u+1/12,v,s),d=fieldPoint(u+1/24,v+1/6,s);
      const points=[a,b,d].map((p,j)=>project([p[0]+split*(j-1),p[1]+split*.7,p[2]+split*2]));
      c.beginPath();points.forEach((p,j)=>j?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=color(hue+col*5+row*9,pale?54:57,.06+s.bass*.035);c.fill();
      path(c,points,color(hue+col*5,pale?30:75,.27),.7,true);
    }
  }
  function bloomBranches(c,project,s,hue,pale){
    if(s.form!=='garden'&&s.weights.bloom<.08)return;
    const alpha=s.form==='garden'?.5:.2*s.weights.bloom;
    for(let j=0;j<18;j++){
      const seed=seeds[j*47],base=fieldPoint(Math.round(seed.u*3)/3,Math.round(seed.v*2)/2,s),life=(s.t*.105+seed.life)%1,growth=Math.sin(life*Math.PI);
      for(let arm=0;arm<6;arm++){
        const points=[];for(let k=0;k<=24;k++){
          const f=k/24,a=arm/6*tau+f*2.4+s.t*.16+j,r=f*(48+seed.size*75)*growth*(1+s.bass*.3);
          points.push(project([base[0]+Math.cos(a)*r,base[1]+Math.sin(a)*r,base[2]+Math.sin(f*5+j)*r*.45]));
        }path(c,points,color(hue+j*17+arm*8,pale?40:65,alpha*growth),.8+s.mid*.6);
      }
    }
  }
  function particles(c,project,s,hue,pale){
    const wave=s.weights.wave,solid=s.weights.particle,prob=s.weights.probability,bloom=s.weights.bloom;
    const bins=Array.from({length:24},()=>[]);
    for(let i=0;i<seeds.length;i++){
      const point=particlePoint(i,s),q=project(point.point),visible=(.15+solid*.8+prob*.34+bloom*point.growth*.65),size=(.7+point.seed.size*1.6+solid*.8+s.treble*.7)*q.scale;
      bins[i%24].push({q,size,alpha:visible,point});
    }
    c.save();
    bins.forEach((items,j)=>{
      const tint=hue+j*6+Math.sin(s.t*.3)*30;c.fillStyle=color(tint,pale?32:75);c.strokeStyle=color(tint,pale?43:68,.3);
      for(const {q,size,alpha,point}of items){
        c.globalAlpha=alpha;c.fillRect(q.x-size*.5,q.y-size*.5,Math.max(.5,size),Math.max(.5,size));
        if(solid>.1&&point.seed.size>.76){c.globalAlpha=solid*.28;c.fillRect(q.x-size*1.5,q.y-size*.25,size*3,Math.max(.4,size*.5));}
        if(prob>.15&&point.seed.size>.6){
          const extent=(4+point.seed.size*10)*q.scale*prob;c.globalAlpha=prob*.24;c.beginPath();c.moveTo(q.x-extent,q.y);c.lineTo(q.x+extent,q.y);c.moveTo(q.x,q.y-extent*.5);c.lineTo(q.x,q.y+extent*.5);c.stroke();
        }
        if(s.surge>.03&&Math.abs(point.point[0]-s.front)<170){
          const tail=project([point.point[0]-s.surge*(32+point.seed.size*110),point.point[1],point.point[2]]);
          c.globalAlpha=s.surge*(.3+solid*.4+wave*.3);path(c,[tail,q],color(tint+40,pale?40:79,.7),Math.max(.6,size*.65));
        }
      }
    });c.restore();
  }
  function lightfronts(c,project,s,hue,pale){
    if(s.surge<.005)return;
    const echoes=s.form==='superluminal'?7:3;
    for(let j=0;j<echoes;j++){
      const x=s.front+(j-2)*48,points=[];
      for(let k=0;k<=80;k++){
        const v=-1+k/40,y=v*270,z=Math.sin(v*6+s.t*1.4+j*.4)*130;
        points.push(project([x+Math.cos(v*4+j*.3)*45,y,z]));
      }
      path(c,points,color(hue+j*35,pale?42:78,s.surge*(.5-j*.045)),1.2+s.bass*1.8);
    }
  }
  function draw(c,w,h,time,{form='interference',bass=0,mid=0,treble=0,showTitle=true}={}){
    const s=stateAt(time,form,{bass,mid,treble}),mode=modes[s.form],pale=s.form==='pearl',hue=mode.hue+Math.sin(s.t*.13)*35,project=projector(w,h,s),unit=Math.min(w,h);
    c.save();c.fillStyle=mode.back;c.fillRect(0,0,w,h);
    const bg=c.createRadialGradient(w*.52,h*.5,0,w*.5,h*.5,Math.max(w,h)*.7);bg.addColorStop(0,mode.fog);bg.addColorStop(1,mode.back);c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.globalCompositeOperation=pale?'source-over':'lighter';
    for(let j=0;j<6;j++){
      const p=project(fieldPoint(Math.sin(j*2.4+s.t*.07)*.65,Math.cos(j*1.4+s.t*.1)*.6,s));
      halo(c,p.x,p.y,unit*(.14+j*.015),hue+j*44,.1+s.bass*.065,pale);
    }
    for(let j=0;j<140;j++){
      const x=(hash(j+35)*w+s.t*(hash(j+129)-.5)*4+w*100)%w,y=(hash(j+71)*h+s.t*(hash(j+11)-.5)*2+h*100)%h;
      c.fillStyle=color(hue+j*.7,pale?38:79,.1+hash(j+6)*.25);c.fillRect(x,y,hash(j)>.9?1.5:.7,.8);
    }
    waves(c,project,s,hue,pale);probabilityVeils(c,project,s,hue,pale);lattice(c,project,s,hue,pale);bloomBranches(c,project,s,hue,pale);particles(c,project,s,hue,pale);lightfronts(c,project,s,hue,pale);
    c.globalCompositeOperation='source-over';
    if(showTitle){
      c.save();c.textAlign='center';c.fillStyle=pale?'#25334d':'#e0f5ff';c.font=`${Math.max(18,Math.min(27,w*.044))}px Georgia, serif`;c.globalAlpha=.83;c.fillText('COSMOS',w*.5,unit*.055+12);
      c.font=`${Math.max(9,Math.min(13,w*.021))}px monospace`;c.globalAlpha=.6;c.fillText(forms.find(([id])=>id===s.form)[1].toUpperCase(),w*.5,unit*.055+34);
      c.globalAlpha=.5;c.fillText(s.stage,w*.5,h-unit*.04);c.restore();
    }
    c.restore();return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,fieldPoint,particlePoint,draw};
})();
