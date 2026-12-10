window.GradientSquid = (() => {
  const forms=[['shoal','Cerulean Shoal'],['giant','The Giant Approaches'],['colossal','Colossal Blue'],['glass','Glass Cathedral'],['lanterns','Living Lanterns'],['ink','Ink & Ultramarine']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.5}));
  const palettes={shoal:['#02192f','#096e9c','#20adce','#8de7ed','#e6fbf5'],giant:['#020b22','#144c8b','#4277c9','#8bbde8','#d6e8ed'],colossal:['#010917','#0b294d','#2b5488','#5f9ac2','#c9deed'],glass:['#031c35','#156288','#58c5dd','#a9f3f3','#edfdf8'],lanterns:['#060d29','#1b2b70','#426dcc','#6ee5ed','#b8c5ff'],ink:['#020a22','#142b79','#2b58b3','#65b2df','#c1eff1']};
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const f=Math.sin(n*127.1+27.4)*43758.54;return f-Math.floor(f);};
  function stateAt(time,form='shoal',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%32,jetPhase=(t*.48)%1;
    return{t,phase,form:palettes[form]?form:'shoal',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      jet:ease((jetPhase-.62)/.2)*(1-ease((jetPhase-.9)/.1)),pulse:.5+.5*Math.sin(t*1.6),approach:.5-.5*Math.cos(t*.11),
      ink:ease((phase-7)/3)*(1-ease((phase-23)/6)),inkAge:Math.max(0,phase-7)};
  }
  function oval(c,x,y,rx,ry,col,angle=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,tau);c.fillStyle=col;c.fill();}
  function line(c,points,col,width=1){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function glow(c,x,y,r,col,alpha){c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
  function armPoints(s,index,feeding=false,seed=0){
    const root=feeding?(index===0?-37:37):(index-3.5)*9,length=feeding?365+s.mid*65:165+hash(index+seed)*95,spread=feeding?(index===0?-1:1)*.52:(index-3.5)*.11;
    const points=[];
    for(let j=0;j<=42;j++){
      const f=j/42,travel=s.t*(feeding?1.1:1.6)-f*5+index*.8+seed;
      const wave=Math.sin(travel)*f*(18+s.mid*22),curl=Math.sin(f*Math.PI*1.7+s.t*.45+index)*f*f*34;
      points.push([root+f*length*spread+wave+curl,53+f*length+Math.cos(travel)*f*14-(feeding?s.jet*f*24:0)]);
    }return points;
  }
  function ribbon(c,points,width,s,p,feeding=false,colossal=false,seed=0){
    const left=[],right=[],last=points.length-1;
    points.forEach(([x,y],j)=>{const a=points[Math.max(0,j-1)],b=points[Math.min(last,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1,f=j/last;
      const club=feeding?Math.exp(-(((f-.9)/.08)**2))*width*1.25:0,r=width*(1-f)*.5+club+.6;
      left.push([x-dy/length*r,y+dx/length*r]);right.push([x+dy/length*r,y-dx/length*r]);});
    const g=c.createLinearGradient(-160,0,180,400);g.addColorStop(0,p[1]);g.addColorStop(.45,p[3]);g.addColorStop(.67,p[2]);g.addColorStop(1,p[1]);
    c.beginPath();left.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));right.reverse().forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=g;c.fill();
    c.save();c.globalAlpha=.5;line(c,points,p[3],Math.max(.5,width*.12));c.restore();
    for(let j=4;j<last;j+=feeding?2:3){const f=j/last;if(feeding&&f<.78)continue;const [x,y]=points[j],r=(feeding?3.5:2.4)*(1-f*.6);oval(c,x,y,r,r*.75,p[4]);
      if(colossal&&j%2===0)line(c,[[x,y],[x+3,y-4],[x+5,y-2]],p[1],1.2);
    }
    const flash=(s.t*.3+seed*.12)%1,k=Math.floor(flash*last),point=points[k];glow(c,point[0],point[1],5+s.treble*5,p[3],.1+s.treble*.15);
  }
  function mantlePath(c,broad){
    const width=broad?106:73;c.beginPath();c.moveTo(0,-242);
    c.bezierCurveTo(width*.8,-211,width*1.15,-100,width*.82,-14);c.bezierCurveTo(width*.62,27,-width*.62,27,-width*.82,-14);
    c.bezierCurveTo(-width*1.15,-100,-width*.8,-211,0,-242);c.closePath();
  }
  function eye(c,x,y,r,s,p,seed){
    const skin=c.createRadialGradient(x-r*.25,y-r*.25,r*.1,x,y,r);skin.addColorStop(0,p[4]);skin.addColorStop(.65,p[3]);skin.addColorStop(1,p[1]);oval(c,x,y,r,r*.95,skin);
    const gaze=Math.sin(s.t*.3+seed)*r*.15;oval(c,x+gaze,y+r*.03,r*.53,r*.59,p[1]);oval(c,x+gaze,y+r*.03,r*.34,r*.42,'#010916');
    oval(c,x-r*.22,y-r*.25,r*.13,r*.09,p[4]);oval(c,x+r*.23,y+r*.31,r*.05,r*.05,p[3]);
  }
  function squid(c,x,y,scale,angle,s,p,{seed=0,broad=false,glass=false,alpha=1}={}){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale*(.92+.08*Math.sin(s.t*.2+seed)),scale);c.globalAlpha=alpha;
    const local={...s,t:s.t+seed*.8,jet:s.jet*(.8+hash(seed)*.2)};
    // Rear arms sit behind the head; two longer feeding tentacles carry clubs.
    for(let j=0;j<4;j++)ribbon(c,armPoints(local,j,false,seed),17,local,p,false,broad,j+seed);
    for(let j=0;j<2;j++)ribbon(c,armPoints(local,j,true,seed),8,local,p,true,broad,j+seed+8);
    const finFlap=Math.sin(s.t*1.8+seed)*(10+s.mid*12),finWidth=broad?166:130;
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(0,-235);c.bezierCurveTo(side*finWidth*.6,-222,side*finWidth,-190+finFlap,side*finWidth,-124+finFlap);
      c.bezierCurveTo(side*90,-112,side*64,-64,side*43,-57);c.closePath();
      const fg=c.createLinearGradient(0,-240,side*finWidth,-80);fg.addColorStop(0,p[3]+'b0');fg.addColorStop(.5,p[2]+'cc');fg.addColorStop(1,p[1]+'55');c.fillStyle=fg;c.fill();
      c.save();c.globalAlpha=alpha*.3;for(let j=0;j<5;j++){c.beginPath();c.moveTo(side*12,-224+j*16);c.quadraticCurveTo(side*83,-196+j*19,side*(finWidth-j*8),-143+finFlap+j*6);c.strokeStyle=p[3];c.lineWidth=1;c.stroke();}c.restore();
    }
    c.save();c.scale(1-s.jet*.09-s.bass*.035,1+s.jet*.035);
    mantlePath(c,broad);const gradient=c.createLinearGradient(-110,0,105,0);gradient.addColorStop(0,p[0]);gradient.addColorStop(.2,p[1]);gradient.addColorStop(.46,p[3]);gradient.addColorStop(.62,p[2]);gradient.addColorStop(1,p[0]);c.fillStyle=gradient;
    if(glass)c.globalAlpha=alpha*.44;c.fill();
    c.save();mantlePath(c,broad);c.clip();
    for(let j=0;j<14;j++){
      const f=(j/14+s.t*.075)%1,yy=-243+f*265;c.beginPath();c.moveTo(-110,yy);c.bezierCurveTo(-44,yy-24-Math.sin(s.t+j)*7,55,yy+22,110,yy-2);c.strokeStyle=p[j%3===0?4:3];c.globalAlpha=alpha*(.07+s.mid*.12);c.lineWidth=3+s.bass*4;c.stroke();
    }
    for(let j=0;j<90;j++){const xx=(hash(j+seed*3)-.5)*160,yy=-238+hash(j+31)*256;oval(c,xx,yy,.8+hash(j+90)*2,.9,p[2]);}
    if(glass){c.globalAlpha=alpha*.5;line(c,[[0,-221],[4,-169],[-3,-92],[0,-4]],p[3],3);oval(c,0,-88,15,37,p[1]);}
    c.restore();c.restore();
    const head=c.createLinearGradient(-70,0,70,70);head.addColorStop(0,p[1]);head.addColorStop(.45,p[3]);head.addColorStop(1,p[1]);oval(c,0,29,broad?75:61,43,head);
    eye(c,-47,27,broad?29:25,local,p,seed);eye(c,47,27,broad?25:20,local,p,seed+1);
    c.beginPath();c.moveTo(-12,39);c.lineTo(-18,77);c.quadraticCurveTo(0,88,18,77);c.lineTo(12,39);c.closePath();c.fillStyle=p[2];c.fill();oval(c,0,77,13,5,p[1]);
    if(s.jet>.02)for(let j=0;j<8;j++){const f=(s.t*1.3+j/8)%1;c.save();c.globalAlpha=alpha*s.jet*(1-f)*.16;oval(c,Math.sin(j)*f*17,83+f*100,4+f*12,6+f*17,p[3]);c.restore();}
    for(let j=4;j<8;j++)ribbon(c,armPoints(local,j,false,seed),17,local,p,false,broad,j+seed);
    c.restore();
  }
  function water(c,w,h,s,p){
    const bg=c.createLinearGradient(0,0,w*.35,h);bg.addColorStop(0,p[1]);bg.addColorStop(.42,p[0]);bg.addColorStop(1,'#010713');c.fillStyle=bg;c.fillRect(0,0,w,h);
    const u=Math.min(w,h);
    for(let j=0;j<8;j++){
      c.beginPath();for(let k=0;k<=54;k++){const x=k/54*w,y=h*(.12+j*.11)+Math.sin(k*.11+s.t*.23+j)*u*(.03+s.bass*.018)+Math.sin(k*.21-s.t*.18)*u*.02;k?c.lineTo(x,y):c.moveTo(x,y);}
      c.strokeStyle=p[2]+'25';c.lineWidth=2+j%3+s.mid*2;c.stroke();
    }
    for(let j=0;j<4;j++){c.save();c.globalAlpha=s.form==='shoal'?.035:.013;c.beginPath();c.moveTo(w*(.12+j*.22),0);c.lineTo(w*(.01+j*.3)+Math.sin(s.t*.09+j)*u*.07,h);c.lineTo(w*(.16+j*.3),h);c.closePath();c.fillStyle=p[3];c.fill();c.restore();}
    for(let j=0;j<190;j++){const depth=.2+hash(j)*.8,x=(hash(j+101)*w+s.t*(2+depth*4))%(w+10)-5,y=(hash(j+303)*h+s.t*(1+depth*2))%(h+10)-5;c.save();c.globalAlpha=.06+depth*.23;oval(c,x,y,.3+depth*1.4,.4+depth*.8,p[3]);c.restore();}
  }
  function fish(c,x,y,size,s,p,seed=0,angler=false){
    c.save();c.translate(x,y);c.scale(size,size);const tail=Math.sin(s.t*3+seed)*8;
    c.beginPath();c.moveTo(-23,0);c.lineTo(-43,-14+tail);c.lineTo(-40,13+tail);c.closePath();c.fillStyle=p[1];c.fill();
    const g=c.createLinearGradient(0,-11,0,13);g.addColorStop(0,p[2]);g.addColorStop(.5,p[3]);g.addColorStop(1,p[1]);oval(c,0,0,28,12,g);oval(c,19,-3,3,3,p[4]);oval(c,20,-3,1.3,1.8,p[0]);
    for(let j=0;j<5;j++)oval(c,-16+j*7,6,1,1,p[3]);
    if(angler){c.beginPath();c.moveTo(10,-10);c.quadraticCurveTo(4,-43,34,-27);c.strokeStyle=p[2];c.lineWidth=1.4;c.stroke();glow(c,34,-27,9,p[3],.5+s.treble*.25);oval(c,34,-27,2,2,p[4]);}
    c.restore();
  }
  function jelly(c,x,y,r,s,p,seed=0,comb=false){
    const pulse=.87+.1*Math.sin(s.t*1.5+seed)+s.bass*.06;glow(c,x,y,r*1.8,p[2],.06+s.treble*.08);
    c.save();c.translate(x,y);c.scale(pulse,pulse);
    const gradient=c.createRadialGradient(-r*.2,-r*.25,1,0,0,r);gradient.addColorStop(0,p[4]+'88');gradient.addColorStop(.6,p[3]+'55');gradient.addColorStop(1,p[1]+'00');
    c.beginPath();c.ellipse(0,0,r,r*.74,0,Math.PI,tau);c.quadraticCurveTo(r*.5,r*.3,0,r*.08);c.quadraticCurveTo(-r*.5,r*.3,-r,0);c.fillStyle=gradient;c.fill();
    for(let j=0;j<8;j++){const xx=(j-3.5)*r*.19;c.beginPath();c.moveTo(xx,0);c.bezierCurveTo(xx+Math.sin(s.t+j)*r*.35,r*.6,xx-Math.sin(s.t*.7+j)*r*.35,r*1.2,xx+Math.sin(s.t*.6+j)*r*.3,r*(1.4+j%3*.25));c.strokeStyle=p[3]+'66';c.lineWidth=1;c.stroke();}
    if(comb)for(let j=0;j<22;j++){const a=j*tau/22;oval(c,Math.cos(a)*r*.8,Math.sin(a)*r*.58,1.4,1.6,j%3?p[3]:p[4]);}
    c.restore();
  }
  function eel(c,x,y,r,s,p,seed){
    const points=[];for(let j=0;j<38;j++){const f=j/37;points.push([x-f*r*3,y+Math.sin(f*7-s.t*1.5+seed)*r*f*.5]);}
    line(c,points,p[1],r*.25);line(c,points,p[3]+'77',r*.06);oval(c,x,y,r*.2,r*.16,p[2]);oval(c,x+r*.06,y-r*.04,r*.035,r*.035,p[4]);
  }
  function companions(c,w,h,s,p,rich=false){
    const u=Math.min(w,h);
    for(let j=0;j<(rich?7:4);j++){const f=(s.t*.009+j*.213)%1,x=w*(1.3-f*1.6),y=h*(.2+hash(j+65)*.65);jelly(c,x,y,u*(.018+hash(j+41)*.022),s,p,j,j%2===0);}
    for(let j=0;j<6;j++){const f=(s.t*.019+j*.177)%1;fish(c,w*(f*1.6-.3),h*(.2+hash(j+43)*.67),u*.0007*(.6+hash(j)),s,p,j,j%3===0);}
    eel(c,w*(1.2-(s.t*.012)%1.6),h*.77,u*.055,s,p,2);
  }
  function floor(c,w,h,s,p){
    const u=Math.min(w,h);c.beginPath();c.moveTo(0,h);for(let j=0;j<=40;j++)c.lineTo(j*w/40,h*.93-Math.sin(j*.55)*u*.013);c.lineTo(w,h);c.closePath();c.fillStyle='#061423';c.fill();
    for(let j=0;j<18;j++){const x=hash(j)*w,y=h*.95,r=u*(.008+hash(j+12)*.008);oval(c,x,y,r*2,r,p[1]);}
    for(let j=0;j<19;j++){const x=w*(.12+hash(j+44)*.17),y=h*.96,len=u*(.025+hash(j+82)*.04),sway=Math.sin(s.t*.8+j)*u*.004;line(c,[[x,y],[x+sway*.5,y-len*.6],[x+sway,y-len]],p[3]+'77',2);oval(c,x+sway,y-len,2,3,p[2]);}
  }
  function inkCloud(c,w,h,s,p){
    if(s.ink<=0)return;const u=Math.min(w,h),age=s.inkAge;
    for(let j=0;j<25;j++){
      const drift=age*(3+hash(j)*3),x=w*.51-drift*u*.006+Math.sin(j*2.4+s.t*.2)*u*.09,y=h*.55+drift*u*.003+Math.cos(j)*u*.09,r=u*(.015+Math.min(age,10)*.012)*( .6+hash(j+15));
      glow(c,x,y,r*1.5,'#010518',s.ink*.6);c.save();c.globalAlpha=s.ink*.24;c.beginPath();c.ellipse(x,y,r,r*.75,j,0,tau);c.strokeStyle=p[2];c.lineWidth=1+s.treble;c.stroke();c.restore();
    }
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h),base=Math.min(w/680,h/850);c.save();water(c,w,h,s,p);
    if(s.form==='ink')inkCloud(c,w,h,s,p);
    companions(c,w,h,s,p,s.form==='lanterns'||s.form==='glass');
    if(s.form==='shoal'){
      for(let j=0;j<7;j++){const f=(s.t*.018+j*.157)%1,scale=base*(.29+hash(j+8)*.22),x=w*(f*2-.5),y=h*(.26+hash(j+61)*.48)+Math.sin(s.t*.45+j)*u*.025;
        squid(c,x+s.jet*u*.012,y,scale,Math.PI*.5+Math.sin(s.t*.3+j)*.11,s,p,{seed:j});}
    }else if(s.form==='giant'){
      squid(c,w*(.5+Math.sin(s.t*.085)*.1),h*(.48+Math.sin(s.t*.12)*.025),base*(.94+s.approach*.42),.72+Math.sin(s.t*.12)*.3,s,p,{seed:3});
    }else if(s.form==='colossal'){
      floor(c,w,h,s,p);squid(c,w*(.61+Math.sin(s.t*.06)*.06),h*.4,base*(1.16+s.approach*.48),-.2+Math.sin(s.t*.08)*.12,s,p,{seed:6,broad:true});
    }else if(s.form==='glass'){
      for(let j=0;j<2;j++)squid(c,w*(.25+j*.48),h*(.5+j*.05),base*.43,-.4+j*.8,s,p,{seed:7+j,glass:true,alpha:.5});
      squid(c,w*.5,h*(.42+Math.sin(s.t*.18)*.025),base*1.05,Math.sin(s.t*.13)*.17,s,p,{seed:2,glass:true});
    }else if(s.form==='lanterns'){
      jelly(c,w*.5,h*.43,u*.1,s,p,4,true);
      for(let j=0;j<3;j++){const a=s.t*.11+j*tau/3,x=w*.5+Math.cos(a)*u*.26,y=h*.47+Math.sin(a)*u*.19;squid(c,x,y,base*(.43+j*.04),a+Math.PI*.5,s,p,{seed:j+3,glass:true});}
      for(let j=0;j<25;j++){const f=j/24,x=w*.5+Math.sin(f*6+s.t*.2)*u*.34,y=h*.13+f*h*.68;glow(c,x,y,u*.012,p[3],.12+s.treble*.15);oval(c,x,y,u*.003,u*.005,p[4]+'88');}
    }else{
      squid(c,w*(.53+s.ink*.1),h*(.42-s.ink*.045),base*(1.03+s.approach*.13),-.22-s.ink*.15,s,p,{seed:4});
    }
    if(options.showTitle!==false){c.save();const shade=c.createLinearGradient(0,0,0,h*.14);shade.addColorStop(0,p[0]+'dd');shade.addColorStop(1,p[0]+'00');c.fillStyle=shade;c.fillRect(0,0,w,h*.14);c.textAlign='center';c.fillStyle=p[4];c.font=`${Math.max(16,u*.03)}px Georgia, serif`;c.fillText('GRADIENT SQUID',w*.5,h*.054);c.fillStyle=p[3];c.font=`italic ${Math.max(11,u*.018)}px Georgia, serif`;c.fillText(forms.find(([id])=>id===s.form)[1],w*.5,h*.089);c.restore();}
    c.restore();return{...s,scene:s.form,arms:8,tentacles:2};
  }
  return{forms,recipes,stateAt,armPoints,draw};
})();
