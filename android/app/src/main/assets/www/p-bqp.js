window.PEqualsBQP = (() => {
  const forms=[['algorithm','The Polynomial Procession'],['engine','The Superposition Engine'],['slits','Two Slits, No Alibi'],['chamber','Beep Bop Cloud Chamber'],['folding','Far Is Next Door']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const palettes={algorithm:['#081e2a','#163b49','#9dd6cc','#d8bc81','#f1e4bc'],engine:['#211928','#543a45','#d8a476','#8fddd1','#f5d6a0'],slits:['#07132e','#203c70','#6dd9ef','#e79ccc','#d7ecf5'],chamber:['#082b25','#22594e','#a6f1c1','#e6bd77','#d6e8ce'],folding:['#100c2b','#493666','#d29ce7','#77d8df','#f1d5b0']};
  const hash=n=>{const f=Math.sin(n*127.1+83.9)*43758.54;return f-Math.floor(f);};
  function oval(c,x,y,rx,ry,col,a=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,tau);c.fillStyle=col;c.fill();}
  function line(c,pts,col,width=1){c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function text(c,str,x,y,size,col,align='center'){c.save();c.font=`${size}px Consolas, monospace`;c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y);c.restore();}
  function glow(c,x,y,r,col,a){c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
  function stateAt(time,form='algorithm',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%36;
    return{t,phase,form:palettes[form]?form:'algorithm',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      fold:.5-.5*Math.cos(t*.22),collapse:ease((phase-24)/2)*(1-ease((phase-31)/3)),
      arrivals:Math.floor(phase*8),gate:Math.floor(t*.8)%8,packet:(t*.8)%1};
  }
  function interference(y){return Math.exp(-y*y*2.7)*Math.cos(y*18)**2;}
  // Short, scene-specific notes leave breathing space between appearances.
  const commonNotes=[
    ['P / POLYNOMIAL TIME','Yes-or-no problems a deterministic classical computer can solve in polynomial time.'],
    ['BQP / BOUNDED-ERROR QUANTUM POLYNOMIAL TIME','Yes-or-no problems a quantum computer can solve in polynomial time, with error at most 1 in 3.'],
    ['WHAT IF THEY WERE EQUAL?','Every BQP problem would have a polynomial-time classical algorithm. Whether P = BQP is unknown.']
  ];
  const sceneNotes={
    algorithm:[['HOW DOES THE WORK GROW?','Polynomial time means a bound such as n squared or n cubed, where n is input length.'],['EFFICIENT IS RELATIVE','Polynomial does not always mean practical: a huge exponent can still defeat us.'],['NOT THE SAME QUESTION','P = BQP is not P = NP. Quantum computers are not known to solve every NP problem efficiently.']],
    engine:[['SUPERPOSITION','Quantum amplitudes combine. Their phases let possibilities reinforce or cancel.'],['MEASUREMENT','A measurement gives an outcome, not a readable list of every possibility.'],['WHY BOUNDED ERROR?','Independent runs and a majority vote can reduce the chance of a wrong answer.']],
    slits:[['WAVES ADD / PROBABILITIES FOLLOW','Add the amplitudes first; their squared magnitude gives the detection probability.'],['ONE DOT AT A TIME','Individual detections build an interference pattern after many repetitions.'],['WHICH PATH?','Recording which slit a particle takes removes the usual two-slit interference.']],
    chamber:[['MAKING THE INVISIBLE VISIBLE','Charged particles ionise the gas. Vapour condenses along their paths into tiny droplets.'],['TRACKS, NOT TINY RAILWAYS','These visible trails are droplets left behind, not the particles themselves.'],['ART / NOT AN EXPERIMENT','These branching tracks and musical instruments are illustrative, not simulated detector data.']],
    folding:[['ENTANGLEMENT','Quantum systems can share correlations that cannot be explained by independent local states.'],['NO COSMIC SHORTCUT','Entanglement cannot send a controllable message faster than light.'],['A FOLD IN THE IMAGINATION','This folding universe is a visual metaphor, not a consequence of P = BQP.']]
  };
  function educationAt(time,form='algorithm'){
    const t=Math.max(0,time/1000),slot=Math.floor(t/18)%6,phase=t%18;
    const note=slot<3?commonNotes[slot]:(sceneNotes[form]||sceneNotes.algorithm)[slot-3];
    return{title:note[0],body:note[1],alpha:ease((phase-.8)/1.8)*(1-ease((phase-12)/2.5)),drift:(1-ease(phase/3))*14-ease((phase-12)/3)*10};
  }
  function educationalCaption(c,w,h,time,form,p){
    const note=educationAt(time,form);if(note.alpha<=0)return;
    const u=Math.min(w,h),size=Math.max(12,Math.min(17,u*.022)),width=w*.8,pad=14;
    c.save();c.globalAlpha=note.alpha;c.font=`${size}px Consolas, monospace`;
    const wrap=str=>{const lines=[];let current='';for(const word of str.split(' ')){const next=current?current+' '+word:word;if(current&&c.measureText(next).width>width-pad*2){lines.push(current);current=word;}else current=next;}if(current)lines.push(current);return lines;};
    const heading=wrap(note.title),body=wrap(note.body),lineHeight=size*1.35,height=(heading.length+body.length)*lineHeight+pad*2+5;
    const x=(w-width)/2+note.drift,y=h*.105;
    rect(c,x,y,width,height,p[0]);line(c,[[x,y],[x+width,y]],p[3],1);
    let yy=y+pad+size;
    for(const row of heading){text(c,row,x+pad,yy,size,p[3],'left');yy+=lineHeight;}
    yy+=5;for(const row of body){text(c,row,x+pad,yy,size,p[4],'left');yy+=lineHeight;}
    c.restore();
  }
  const cdf=[];let total=0;
  for(let j=0;j<=512;j++){total+=interference(j/256-1);cdf.push(total);}
  function detectorSample(seed){const value=hash(seed+78)*total;let lo=0,hi=cdf.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]<value)lo=mid+1;else hi=mid;}return lo/256-1;}
  function dial(c,x,y,r,s,p,label,seed=0){
    oval(c,x,y,r*1.1,r*1.1,p[1]);oval(c,x,y,r,r,p[3]);oval(c,x,y,r*.87,r*.87,'#e1d7b6');
    for(let j=0;j<21;j++){const a=Math.PI*.76+j*Math.PI*1.48/20;line(c,[[x+Math.cos(a)*r*.69,y+Math.sin(a)*r*.69],[x+Math.cos(a)*r*(j%5===0?.85:.78),y+Math.sin(a)*r*(j%5===0?.85:.78)]],'#494745',j%5===0?1.5:.7);}
    const level=clamp(.45+.2*Math.sin(s.t*(.7+seed*.07)+seed)+.26*s.bass*Math.sin(seed+1)+.22*s.mid*Math.cos(seed*2)+s.treble*.12*Math.sin(s.t*9+seed));
    const a=Math.PI*.76+level*Math.PI*1.48;line(c,[[x-Math.cos(a)*r*.15,y-Math.sin(a)*r*.15],[x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66]],'#873f49',Math.max(1.3,r*.04));oval(c,x,y,r*.08,r*.08,'#41494d');
    text(c,label,x,y+r*.48,Math.max(5,r*.18),'#494745');
  }
  function rack(c,w,h,s,p,count=6){
    const u=Math.min(w,h),r=Math.min(u*.044,w/(count*2.7)),gap=w*.76/count;
    rect(c,w*.08,h*.79,w*.84,h*.14,p[1]);line(c,[[w*.08,h*.79],[w*.92,h*.79]],p[3],2);
    const labels=['PHASE','SPIN','DOUBT','GAIN','TIME','MAYBE','FIELD','PROOF'];
    for(let j=0;j<count;j++){const x=w*.12+gap*(j+.5);dial(c,x,h*.855,r,s,p,labels[j],j);oval(c,x,h*.915,2+s.treble,2+s.treble,j===s.gate%count?p[2]:p[3]);}
  }
  function stars(c,w,h,s,p,count=130){
    const u=Math.min(w,h);
    for(let j=0;j<count;j++){const a=j*2.399+s.t*.025,r=(hash(j+9)+s.t*.004)%1,x=w*.5+Math.cos(a)*r*w*.75,y=h*.44+Math.sin(a)*r*h*.7;if(x<0||x>w||y<0||y>h)continue;oval(c,x,y,.5+r*(1+s.treble),.5+r,p[j%5===0?3:4]);}
    for(let j=0;j<3;j++)glow(c,w*(.2+j*.3),h*(.2+j%2*.3),u*.23,p[j%2?2:3],.035);
  }
  function algorithm(c,w,h,s,p){
    const u=Math.min(w,h),rows=h>w?8:6,cols=h>w?7:11,left=w*.12,right=w*.87,top=h*.2,bottom=h*.67;
    for(let row=0;row<rows;row++){
      const y=top+(bottom-top)*row/(rows-1);line(c,[[left,y],[right,y]],p[1],1);
      for(let j=0;j<cols;j++){
        const x=left+(right-left)*j/(cols-1),active=(j+row+s.gate)%5===0;
        if(j<cols-1&&row<rows-1&&j%3===0)line(c,[[x,y],[x+(right-left)/(cols-1),y+(bottom-top)/(rows-1)]],p[1],1);
        rect(c,x-u*.012,y-u*.016,u*.024,u*.032,active?p[2]:p[1]);
        text(c,String((Math.floor(s.t*.7)+j+row)%2),x,y+u*.006,u*.017,active?p[0]:p[3]);
        if(j<cols-1){const px=x+s.packet*(right-left)/(cols-1);oval(c,px,y,2+s.bass*2,2+s.bass*2,p[4]);}
      }
    }
    const q=s.collapse;glow(c,w*.5,h*.43,u*(.08+q*.16),p[2],q*.18);
    for(let j=0;j<12;j++){const angle=j*tau/12+s.t*.12,r=u*(.28*(1-q)+.035);text(c,j%2?'P':'BQP',w*.5+Math.cos(angle)*r,h*.43+Math.sin(angle)*r*.6,u*.017,p[j%2?2:3]);}
    text(c,'INPUT  /  TRANSFORM  /  QUESTION',w*.5,h*.72,u*.015,p[3]);rack(c,w,h,s,p,6);
  }
  function engine(c,w,h,s,p){
    const u=Math.min(w,h),cx=w*.5,cy=h*.43,r=u*.2;
    for(let j=0;j<7;j++){
      const x=w*(.08+j*.14),len=h*(.23+hash(j+31)*.17);
      line(c,[[x,h*.78],[x,h*.24],[x+u*.03,h*.24],[x+u*.03,h*.24+len]],p[1],u*.016);
      line(c,[[x-u*.003,h*.78],[x-u*.003,h*.24]],p[3],u*.003);
      for(let k=0;k<6;k++)oval(c,x+u*.015,h*.28+k*u*.022,u*.023,u*.006,p[3]);
      const flow=(s.t*.16+j*.13)%1;glow(c,x,h*(.78-flow*.54),u*.022,p[2],.2+s.mid*.2);
    }
    // Ghosted instrument states converge for a moment, then separate again.
    for(let layer=0;layer<3;layer++){
      const offset=(layer-1)*r*.22*(1-s.collapse);c.save();c.globalAlpha=layer===1?1:.22;
      for(let j=0;j<4;j++){c.beginPath();c.ellipse(cx+offset,cy,r*(1+j*.13),r*(.3+j*.08),s.t*(j%2?.2:-.17)+j*.6,0,tau);c.strokeStyle=j%2?p[2]:p[3];c.lineWidth=j===0?3:1.5;c.stroke();}
      c.restore();
    }
    glow(c,cx,cy,r*.7,p[2],.16+s.bass*.14);oval(c,cx,cy,r*.13*(1+s.bass*.3),r*.13,p[4]);
    for(let j=0;j<26;j++){const a=j*2.399+s.t*(.4+j%3*.05),rr=r*(.45+hash(j)*.6);oval(c,cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.5,2+s.treble*2,2,p[j%2?2:4]);}
    for(let j=0;j<5;j++)text(c,j%2?'|0> + |1>':'01011001',cx+(j-2)*u*.065,cy+r*.8+Math.sin(s.t+j)*u*.016,u*.012,p[4]);
    rack(c,w,h,s,p,8);
  }
  function slits(c,w,h,s,p){
    const u=Math.min(w,h),barrier=w*.34,screen=w*.83,cy=h*.43,span=h*.39,separation=u*.054;
    const top=cy-span*.5,bottom=cy+span*.5,gap=u*.012;
    for(const [a,b]of [[top,cy-separation-gap],[cy-separation+gap,cy+separation-gap],[cy+separation+gap,bottom]])rect(c,barrier,a,u*.012,b-a,p[3]);
    const sy1=cy-separation,sy2=cy+separation;
    for(let j=0;j<12;j++){
      const radius=((s.t*.09+j/12)%1)*(screen-barrier)*1.3;
      c.save();c.beginPath();c.rect(barrier+u*.015,top,screen-barrier-u*.015,span);c.clip();c.globalAlpha=.16;
      for(const [k,sy]of [sy1,sy2].entries()){c.beginPath();c.arc(barrier,sy,radius,0,tau);c.strokeStyle=p[k?2:3];c.lineWidth=1+s.mid;c.stroke();}c.restore();
    }
    for(let x=0;x<26;x++)for(let y=0;y<28;y++){
      const xx=barrier+(x+1)*(screen-barrier)/28,yy=top+y*span/27,d1=Math.hypot(xx-barrier,yy-sy1),d2=Math.hypot(xx-barrier,yy-sy2),intensity=(.5+.5*Math.cos((d1-d2)/u*190))*.65;
      c.save();c.globalAlpha=intensity*.26;oval(c,xx,yy,u*.0025,u*.0025,p[2]);c.restore();
    }
    rect(c,screen,top,u*.012,span,p[1]);
    const count=Math.min(s.arrivals,250),cycle=Math.floor(s.t/36);
    for(let j=0;j<count;j++){const yy=cy+detectorSample(j+cycle*271)*span*.46,xx=screen+(hash(j+901)-.5)*u*.018;glow(c,xx,yy,u*.004,p[2],.45);oval(c,xx,yy,1.3,1.3,p[4]);}
    for(let j=0;j<55;j++){const yy=top+j*span/54,amp=interference((yy-cy)/(span*.46));line(c,[[screen+u*.024,yy],[screen+u*.024+amp*u*.09,yy]],p[3],2);}
    const f=(s.t*.8)%1,chosen=Math.floor(s.t*.8)%2?sy1:sy2;
    const x=f<.4?w*.12+(barrier-w*.12)*f/.4:barrier+(screen-barrier)*(f-.4)/.6;
    const target=cy+detectorSample(Math.floor(s.t*.8))*span*.46,y=f<.4?cy+(chosen-cy)*f/.4:chosen+(target-chosen)*(f-.4)/.6;
    glow(c,x,y,u*.012,p[4],.5);oval(c,x,y,2+s.treble,2+s.treble,p[4]);
    text(c,'TWO APERTURES / ONE QUESTION',w*.5,h*.72,u*.015,p[3]);rack(c,w,h,s,p,4);
  }
  function chamber(c,w,h,s,p){
    const u=Math.min(w,h),x=w*.12,y=h*.19,ww=w*.76,hh=h*.51;
    rect(c,x-u*.018,y-u*.018,ww+u*.036,hh+u*.036,p[3]);rect(c,x,y,ww,hh,p[0]);
    c.save();c.beginPath();c.rect(x,y,ww,hh);c.clip();
    for(let j=0;j<9;j++){const q=(s.t*.035+j/9)%1;glow(c,x+hash(j)*ww,y+hh*(1-q),u*.12,p[2],.04);}
    for(let j=0;j<22;j++){
      const birth=Math.floor((s.t+j*.57)/10)*10-j*.57,age=s.t-birth,seed=j+Math.floor(birth)*31;
      const px=x+ww*(.08+hash(seed)*.84),py=y+hh*(.08+hash(seed+3)*.84),length=Math.min(1,age*1.8),alpha=(1-ease((age-5)/5))*.75;
      c.save();c.globalAlpha=alpha;
      for(let branch=0;branch<(j%4===0?3:1);branch++){
        const a=hash(seed+7)*tau+branch*1.7,r=u*(.05+hash(seed+9)*.13),curve=(j%3===0?2.5:.2)*(hash(seed+11)>.5?1:-1),pts=[];
        for(let k=0;k<=40*length;k++){const f=k/40,angle=a+f*curve;pts.push([px+Math.cos(angle)*f*r,py+Math.sin(angle)*f*r]);}
        if(pts.length>1)line(c,pts,j%3===0?p[3]:p[2],1+s.treble*.6);
        for(let k=0;k<pts.length;k+=3)oval(c,...pts[k],1,1,p[4]);
      }c.restore();
    }c.restore();
    for(let j=0;j<7;j++)oval(c,x+ww*j/6,y-u*.009,u*.003,u*.003,p[4]);
    text(c,'BEEP / BOP / CONDENSATION',w*.5,h*.745,u*.014,p[3]);rack(c,w,h,s,p,6);
  }
  function sheetPoint(a,b,s,w,h){
    const fold=s.fold*(.85+s.bass*.1),x=a*(1-fold*.72),z=Math.cos(a*Math.PI*.85)*fold*.8+b*.18*Math.sin(s.t*.17),y=b*.57+Math.sin(a*Math.PI)*fold*.25;
    const perspective=1/(1.7-z*.5);return[w*.5+x*w*.7*perspective,h*.47+(y-z*.4)*h*.65*perspective];
  }
  function galaxy(c,x,y,r,s,p,seed){
    glow(c,x,y,r*.8,p[3],.2);for(let j=0;j<140;j++){const f=hash(j+seed),a=f*9+j%3*tau/3+s.t*.1,rr=r*f;oval(c,x+Math.cos(a)*rr,y+Math.sin(a)*rr*.4,.5+(1-f),.5+(1-f),j%7?p[2]:p[4]);}glow(c,x,y,r*.16,p[4],.65);
  }
  function folding(c,w,h,s,p){
    const u=Math.min(w,h);stars(c,w,h,s,p,260);
    for(let j=0;j<23;j++){
      const a=j/11-1,pts=[],cross=[];
      for(let k=0;k<=38;k++){const b=k/19-1;pts.push(sheetPoint(a,b,s,w,h));cross.push(sheetPoint(b,a,s,w,h));}
      c.save();c.globalAlpha=.2+(j%4===0?.15:0);line(c,pts,p[2],1+s.mid*.5);line(c,cross,p[3],1);c.restore();
    }
    for(const [seed,a]of [[14,-.88],[43,.88]]){const [x,y]=sheetPoint(a,0,s,w,h);galaxy(c,x,y,u*(.065+s.fold*.025),s,p,seed);}
    const [x1,y1]=sheetPoint(-.88,0,s,w,h),[x2,y2]=sheetPoint(.88,0,s,w,h);
    c.save();c.globalAlpha=ease((s.fold-.6)/.3)*.45;c.beginPath();c.moveTo(x1,y1);c.bezierCurveTo(w*.4,h*.3,w*.6,h*.6,x2,y2);c.strokeStyle=p[4];c.lineWidth=2+s.treble;c.stroke();c.restore();
    for(let j=0;j<26;j++){const f=(s.t*.04+j/26)%1,[x,y]=sheetPoint(-1+f*2,Math.sin(j)*.6,s,w,h);text(c,j%2?'0':'1',x,y,u*.012,p[j%2?2:3]);}
    text(c,'DISTANCE BECOMES A DIFFERENT QUESTION',w*.5,h*.82,Math.min(u*.016,w*.027),p[4]);
    dial(c,w*.14,h*.89,u*.045,s,p,'METRIC',4);dial(c,w*.86,h*.89,u*.045,s,p,'NEAR',7);
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h);
    c.save();const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,p[0]);bg.addColorStop(1,p[1]);c.fillStyle=bg;c.fillRect(0,0,w,h);
    if(s.form==='algorithm')algorithm(c,w,h,s,p);else if(s.form==='engine')engine(c,w,h,s,p);else if(s.form==='slits')slits(c,w,h,s,p);else if(s.form==='chamber')chamber(c,w,h,s,p);else folding(c,w,h,s,p);
    if(options.showTitle!==false){rect(c,w*.1,h*.035,w*.8,u*.052,p[0]);text(c,'WHAT IF P = BQP?',w*.5,h*.035+u*.034,Math.max(12,u*.025),p[4]);}
    if(options.showEducation!==false)educationalCaption(c,w,h,time,s.form,p);
    c.restore();return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,educationAt,interference,detectorSample,sheetPoint,draw};
})();
