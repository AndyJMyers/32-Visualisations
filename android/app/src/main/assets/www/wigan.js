window.Wigan = (() => {
  const forms=[['mills','Soot & Spindles'],['pier','Coal at the Pier'],['works','Wagon Works'],['pub','Pooles & Pints'],['sunday','Sunday on the Cut'],['call','The Call to Arms']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:1,insanity:.5}));
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const f=Math.sin(n*127.1+32.9)*43758.54;return f-Math.floor(f);};
  const palettes={mills:['#b8a98b','#654d45','#392f32','#b39b6d','#edc580','#566865'],pier:['#9dbbc4','#8d624d','#283b49','#608c93','#e3c88e','#c3976b'],works:['#253d54','#40596a','#152635','#78949a','#efbb75','#79cbd5'],pub:['#39384e','#754f4d','#243c3b','#bc9471','#f5d490','#ac7b87'],sunday:['#c9d6b8','#a38b67','#3b625b','#77a39a','#f0dfa4','#bf8f6e'],call:['#c6b7b0','#75696b','#323b4d','#a19479','#e6c6ab','#b84f52']};
  function oval(c,x,y,rx,ry,col,a=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,tau);c.fillStyle=col;c.fill();}
  function line(c,pts,col,width=1){c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function text(c,str,x,y,size,col,align='center'){c.save();c.font=`bold ${size}px Georgia, serif`;c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y);c.restore();}
  function stateAt(time,form='mills',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%36,call=t%48;
    return{t,phase,form:palettes[form]?form:'mills',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      wheel:t*1.6+clamp(bass)*.12,cage:.5-.5*Math.cos(t*.32),
      tip:ease((phase-7)/3)*(1-ease((phase-14)/4)),coal:ease((phase-9)/4),
      boat:phase<7?ease(phase/7)*.4:phase<19?.4:.4+ease((phase-19)/17)*.6,
      drink:.5-.5*Math.cos(t*.65),bite:ease((phase-8)/2),
      welding:phase>8&&phase<18,wagonTravel:phase<6?.1+.4*ease(phase/6):phase<24?.5:.5+.8*ease((phase-24)/12),
      pigeons:ease((phase-4)/8),rabbit:ease((phase-2)/12),ferret:ease((phase-9)/9),
      uniforms:ease((call-13)/6),train:ease((call-30)/12),farewell:ease((call-35)/8)};
  }
  function smoke(c,x,y,size,s,col,seed=0,steam=false){
    for(let j=0;j<12;j++){const f=(s.t*(steam?.19:.06)+j/12+seed)%1,r=size*(.35+f*.9)*(1+s.bass*.13);c.save();c.globalAlpha=(1-f)*(steam?.24:.2);oval(c,x+f*size*3+Math.sin(f*5+seed)*size*.3,y-f*size*(5+s.mid*.35),r,r*.75,col);c.restore();}
  }
  function building(c,x,y,w,h,s,p,name='',lit=false){
    rect(c,x,y,w,h,p[1]);rect(c,x-3,y-6,w+6,7,p[2]);
    c.save();c.globalAlpha=.25;for(let row=0;row<Math.ceil(h/13);row++){const yy=y+row*13;line(c,[[x,yy],[x+w,yy]],p[3],.6);for(let col=0;col<w/24;col++){const xx=x+col*24+(row%2)*12;line(c,[[xx,yy],[xx,yy+13]],p[2],.6);}}c.restore();
    const cols=Math.max(3,Math.floor(w/35)),rows=Math.max(2,Math.floor(h/37));
    for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){const ww=w/(cols+1)*.52,hh=h/(rows+1)*.43,xx=x+(j+.7)*w/(cols+.4),yy=y+(k+.5)*h/(rows+.2);rect(c,xx,yy,ww,hh,lit?p[4]:p[2]);line(c,[[xx+ww*.5,yy],[xx+ww*.5,yy+hh]],p[3],1);}
    if(name){rect(c,x+w*.07,y+h*.08,w*.86,20,p[2]);text(c,name,x+w*.5,y+h*.08+14,Math.min(12,w*.052),p[4]);}
  }
  function skyline(c,w,h,s,p){
    const u=Math.min(w,h);
    for(let j=0;j<8;j++){const x=w*j/7,hh=u*(.13+hash(j+6)*.18),base=h*.49;rect(c,x,base-hh,w*.16,hh,p[1]);
      if(j%2===0){const cy=base-hh-u*.16;rect(c,x+w*.08,cy,u*.025,hh+u*.16,p[1]);rect(c,x+w*.08-u*.003,cy,u*.031,u*.012,p[2]);smoke(c,x+w*.09,cy,u*.025,s,p[2],j);}}
  }
  function person(c,x,y,size,s,{woman=false,soldier=false,pint=false,pie=false,smoking=false,walk=1,dir=1,seed=0,wave=false}={}){
    c.save();c.translate(x,y);c.scale(size*dir,size);const gait=Math.sin(s.t*3.2+seed)*walk,bob=Math.abs(gait)*2;
    const coat=soldier?'#8a8263':woman?['#8d5968','#5f7e87','#9b6b57'][seed%3]:['#586568','#6d5f55','#73715c'][seed%3],skin=['#d0a47d','#c08f6a','#deb893'][seed%3];
    if(!woman){for(const side of [-1,1])line(c,[[side*6,-27],[side*7+gait*side*9,-12],[side*5+gait*side*12,0]],coat,7);}
    else{c.beginPath();c.moveTo(-12,-37);c.lineTo(-21,-3);c.lineTo(20,-3);c.lineTo(12,-37);c.closePath();c.fillStyle=coat;c.fill();}
    for(const side of [-1,1])oval(c,side*7+gait*side*9,0,9,3,'#353a39');
    oval(c,0,-41-bob,15,23,coat);oval(c,0,-73-bob,12,15,skin);oval(c,11,-72-bob,6,4,skin);oval(c,5,-76-bob,1.8,(s.t+seed)%5>4.8?.3:2,'#303a3e');
    if(woman){c.beginPath();c.moveTo(-15,-79-bob);c.quadraticCurveTo(-3,-102-bob,13,-82-bob);c.lineTo(13,-63-bob);c.lineTo(-11,-60-bob);c.closePath();c.fillStyle=seed%2?'#dbbd8c':'#b77e81';c.fill();
      oval(c,6,-75-bob,7,10,skin);oval(c,9,-77-bob,1.4,1.8,'#303a3e');line(c,[[-8,-62-bob],[-16,-47-bob],[-23+Math.sin(s.t+seed)*5,-48-bob]],'#d0ad82',6);}
    else{oval(c,-1,-87-bob,14,5,soldier?'#74745a':'#5f5b50');line(c,[[0,-84-bob],[18,-83-bob]],soldier?'#74745a':'#5f5b50',4);line(c,[[5,-66-bob],[12,-65-bob]],'#5a4b41',2);}
    const lift=pint?s.drink:pie?.35+.5*Math.sin(s.t*.8+seed)**2:wave?.7+.25*Math.sin(s.t*3+seed):0;
    line(c,[[-12,-48-bob],[-21,-32],[ -13,-20]],coat,7);
    const handX=22-lift*8,handY=-30-lift*35-bob;line(c,[[12,-49-bob],[25,-40],[handX,handY]],coat,7);oval(c,handX,handY,4.5,4.5,skin);
    if(pint){rect(c,handX,handY-14,11,17,'#d9d3b1');rect(c,handX+1,handY-12+s.drink*4,9,13-s.drink*4,'#a9763e');rect(c,handX,handY-14,11,3,'#f1e4c4');c.beginPath();c.ellipse(handX+13,handY-6,4,6,0,0,tau);c.strokeStyle='#d9d3b1';c.lineWidth=2;c.stroke();}
    if(pie){oval(c,handX+6,handY-3,10*(1-s.bite*.35),5,'#c89b5c');line(c,[[handX,handY-5],[handX+9,handY-5]],'#efd2a0',1);}
    if(smoking){line(c,[[14,-68-bob],[24,-66-bob]],'#eee0bd',2);oval(c,25,-66-bob,1.5,1.5,'#ca8859');}
    if(soldier){line(c,[[-9,-23],[-16,-86]],'#514c40',4);line(c,[[-16,-86],[-17,-98]],'#b2b5ae',2);line(c,[[-13,-49],[12,-27]],'#c4b58b',3);}
    c.restore();if(smoking)smoke(c,x+size*dir*24,y-size*67,size*5,s,'#d6cbb6',seed,true);
  }
  function engine(c,x,y,r,s,p){
    rect(c,x-r*1.4,y+r*.7,r*2.9,r*.3,p[2]);
    c.save();c.translate(x,y);c.rotate(s.wheel);c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=p[3];c.lineWidth=r*.11;c.stroke();
    for(let j=0;j<10;j++){const a=j*tau/10;line(c,[[0,0],[Math.cos(a)*r*.94,Math.sin(a)*r*.94]],p[3],r*.055);}oval(c,0,0,r*.17,r*.17,p[4]);c.restore();
    const pin=[x+Math.cos(s.wheel)*r*.55,y+Math.sin(s.wheel)*r*.55],piston=x+r*(1.9+.3*Math.cos(s.wheel));
    rect(c,x+r*1.45,y-r*.1,r*.95,r*.35,p[1]);line(c,[pin,[piston,y+r*.08]],p[4],r*.06);rect(c,piston-r*.08,y-r*.12,r*.16,r*.4,p[3]);
    smoke(c,x+r*2.1,y-r*.1,r*.17,s,'#e1ddc8',0,true);
  }
  function boat(c,x,y,width,s,p,dir=1,loaded=false){
    c.save();c.translate(x,y);c.scale(dir,1);const bob=Math.sin(s.t*.8)*width*.003;
    c.translate(0,bob);c.beginPath();c.moveTo(-width*.5,0);c.lineTo(width*.5,0);c.lineTo(width*.43,width*.085);c.lineTo(-width*.44,width*.085);c.closePath();c.fillStyle=p[2];c.fill();
    rect(c,-width*.36,-width*.1,width*.67,width*.1,'#92684c');rect(c,-width*.35,-width*.12,width*.2,width*.12,p[5]);rect(c,-width*.31,-width*.095,width*.09,width*.05,p[4]);line(c,[[-width*.39,-width*.125],[-width*.12,-width*.125]],p[2],3);
    if(loaded){for(let j=0;j<28;j++)oval(c,-width*.08+hash(j)*width*.37,-width*.02-hash(j+9)*width*.07*s.coal,width*.022,width*.014,'#343334');}
    else for(let j=0;j<6;j++)oval(c,-width*.07+j*width*.05,-width*.05,width*.009,width*.009,p[4]);
    line(c,[[-width*.49,width*.11],[-width*.6,width*.12]],p[4],1);c.restore();
  }
  function animal(c,x,y,r,s,kind='whippet',dir=1,moving=true){
    c.save();c.translate(x,y);c.scale(dir,1);const gait=moving?Math.sin(s.t*(kind==='rabbit'?9:6)):0;
    const col=kind==='rabbit'?'#b8a28a':kind==='ferret'?'#c3b69a':'#8c8a83';
    if(kind==='ferret'){oval(c,0,-r*.25,r*1.2,r*.27,col,Math.sin(s.t*4)*.08);line(c,[[-r,-r*.25],[-r*1.8,-r*.45+gait*r*.15]],col,r*.16);}
    else oval(c,0,-r*.5,r,kind==='rabbit'?r*.5:r*.35,col,kind==='whippet'?-.08:0);
    for(let j=0;j<4;j++){const xx=-r*.65+j*r*.45;line(c,[[xx,-r*.35],[xx+gait*r*(j%2?.4:-.4),-r*.1],[xx+gait*r*(j%2?.6:-.6),0]],col,Math.max(1.5,r*.1));}
    const neck=kind==='whippet'?r*.9:kind==='rabbit'?r*.65:r*.23;line(c,[[r*.65,-r*.45],[r,-neck]],col,r*.3);oval(c,r*1.06,-neck,r*.4,r*.25,col);
    if(kind==='rabbit')for(const side of [-1,1])oval(c,r*(.96+side*.12),-neck-r*.5,r*.1,r*.42,col,side*.18);
    else oval(c,r*.94,-neck-r*.18,r*.16,r*.2,col,-.2);
    if(kind==='whippet')line(c,[[-r,-r*.4],[-r*1.5,-r*.7+gait*r*.1]],col,r*.1);
    oval(c,r*1.23,-neck-r*.05,r*.045,r*.045,'#2d373a');oval(c,r*1.42,-neck,r*.06,r*.05,'#2d373a');c.restore();
  }
  function pigeons(c,w,h,s,p){
    const u=Math.min(w,h),f=s.pigeons;
    for(let j=0;j<24;j++){
      const progress=ease((f-j*.012)/.65),x=w*.2+progress*w*(.55+hash(j)*.25),y=h*.7-progress*h*(.38+hash(j+5)*.24)+Math.sin(s.t*2+j)*u*.004;
      if(progress===0)continue;const r=u*(.006-progress*.003),wing=Math.sin(s.t*(8+s.mid)+j)*r*1.7;
      oval(c,x,y,r,r*.5,j%2?'#6c7f87':'#bbb8ad');line(c,[[x-r*.5,y],[x-r*1.6,y-wing],[x-r*2,y-wing*.8]],p[2],1.2);line(c,[[x+r*.5,y],[x+r*1.6,y-wing],[x+r*2,y-wing*.8]],p[2],1.2);oval(c,x+r,y-r*.2,r*.35,r*.35,'#527c77');
    }
  }
  function canal(c,w,h,s,p){
    rect(c,0,h*.64,w,h*.36,p[3]);for(let j=0;j<35;j++){const x=hash(j)*w,y=h*(.66+hash(j+32)*.32);line(c,[[x,y],[x+Math.min(w,h)*(.02+Math.sin(s.t+j)*.005+s.mid*.009),y]],p[4],1+s.treble*.6);}
    rect(c,0,h*.61,w,h*.035,p[2]);
  }
  function wagonWorks(c,w,h,s,p){
    const u=Math.min(w,h),phase=s.phase,x=w*s.wagonTravel,y=h*.58,ww=w*.51,hh=u*.13;
    rect(c,0,h*.12,w,h*.7,p[2]);
    for(let j=0;j<7;j++){const xx=w*j/6;line(c,[[xx,h*.13],[xx,h*.81]],p[1],u*.014);line(c,[[xx,h*.13],[xx+w*.17,h*.21]],p[3],u*.004);}
    for(let j=0;j<12;j++)rect(c,w*(j/12+.015),h*.24,w*.055,u*.08,j%3?p[1]:p[5]);
    rect(c,w*.23,h*.14,w*.54,u*.045,p[1]);text(c,'WAGON WORKS / INCE',w*.5,h*.14+u*.031,Math.min(u*.025,w*.038),p[4]);
    const craneX=w*(.3+.16*Math.sin(s.t*.16)),wheelY=h*.37+s.cage*u*.05;
    line(c,[[w*.03,h*.21],[w*.97,h*.21]],p[3],u*.01);rect(c,craneX-u*.025,h*.2,u*.05,u*.028,p[4]);line(c,[[craneX,h*.225],[craneX,wheelY-u*.05]],p[4],2);
    for(let j=0;j<2;j++){c.beginPath();c.arc(craneX+j*u*.012,wheelY,u*.045,0,tau);c.strokeStyle=p[3];c.lineWidth=u*.006;c.stroke();}
    const rail=y+hh+u*.055;for(const yy of [rail,rail+u*.021])line(c,[[0,yy],[w,yy]],p[3],u*.005);
    for(let j=0;j<22;j++)rect(c,w*j/21,rail-u*.005,u*.012,u*.037,p[1]);
    rect(c,x-ww*.5,y,ww,hh,p[1]);
    for(let j=0;j<8;j++){const xx=x-ww*.5+j*ww/7;line(c,[[xx,y],[xx,y+hh]],p[3],u*.004);for(const yy of [y+u*.009,y+hh-u*.01])oval(c,xx,yy,u*.0025,u*.0025,p[4]);}
    line(c,[[x-ww*.5,y],[x+ww*.5,y]],p[4],u*.005);line(c,[[x-ww*.5,y+hh],[x+ww*.5,y+hh]],p[2],u*.013);
    text(c,'W I G A N',x,y+hh*.6,Math.min(u*.021,ww*.055),p[4]);
    const angle=((phase<6?phase:phase<=24?6:phase-18)+Math.floor(s.t/36)*18)*2.7;
    for(const side of [-1,1]){const wx=x+side*ww*.31,wy=y+hh+u*.025,r=u*.03;oval(c,wx,wy,r,r,p[2]);c.save();c.translate(wx,wy);c.rotate(angle);for(let j=0;j<8;j++){const a=j*tau/8;line(c,[[0,0],[Math.cos(a)*r*.9,Math.sin(a)*r*.9]],p[3],2);}oval(c,0,0,r*.2,r*.2,p[4]);c.restore();}
    const welding=s.welding,progress=ease((phase-8)/10),sx=w*(.59+progress*.035),sy=y+hh*.57;
    const workerX=w*(phase>23?.76:.67),base=rail+u*.095;
    line(c,[[workerX-u*.012,base-u*.05],[workerX-u*.025,base],[workerX-u*.055,base]],'#73847d',u*.017);line(c,[[workerX+u*.013,base-u*.05],[workerX+u*.037,base-u*.005]],'#73847d',u*.018);
    oval(c,workerX,base-u*.09,u*.027,u*.047,'#8e8266',-.25);oval(c,workerX-u*.006,base-u*.15,u*.018,u*.022,'#bf9872');
    line(c,[[workerX-u*.018,base-u*.12],[workerX-u*.043,base-u*.1],[sx+u*.017,sy+u*.01]],'#8e8266',u*.013);
    rect(c,workerX-u*.032,base-u*.178+(welding?u*.018:0),u*.031,u*.037,'#26343d');rect(c,workerX-u*.03,base-u*.165+(welding?u*.018:0),u*.018,u*.009,'#6a9798');
    line(c,[[sx+u*.025,sy+u*.015],[sx,sy]],p[4],u*.006);line(c,[[sx+u*.025,sy+u*.015],[workerX+u*.045,base],[workerX+u*.07,base+u*.015]],'#273b43',u*.004);
    if(welding){
      line(c,[[w*.59,sy],[sx,sy]],'#b8c5bb',u*.003);
      const g=c.createRadialGradient(sx,sy,0,sx,sy,u*.05);g.addColorStop(0,'#e6ffffb0');g.addColorStop(.2,'#83deef70');g.addColorStop(1,'#83deef00');c.fillStyle=g;c.fillRect(sx-u*.05,sy-u*.05,u*.1,u*.1);
      oval(c,sx,sy,u*(.003+s.treble*.002),u*.003,'#e9fff0');
      for(let j=0;j<43;j++){const f=(s.t*(.7+hash(j)*.7)+j/43)%1,v=(hash(j+44)-.5)*u*.2,xx=sx+v*f,yy=sy-u*(.015+hash(j+6)*.07)*f+f*f*u*.16;c.save();c.globalAlpha=1-f;line(c,[[xx,yy],[xx-v*.04,yy-u*.006]],j%3?'#edb368':'#d9f9e1',1+s.bass);c.restore();}
      smoke(c,sx,sy,u*.012,s,'#b1cfcd',0,true);
    }
    person(c,w*(.12+((s.t*.014)%1)*.18),h*.82,u*.0013,s,{walk:1,seed:1});
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h),t=s.t;
    c.save();const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,p[0]);sky.addColorStop(1,p[1]);c.fillStyle=sky;c.fillRect(0,0,w,h);skyline(c,w,h,s,p);rect(c,0,h*.49,w,h*.51,p[3]);
    if(s.form==='mills'){
      building(c,w*.06,h*.25,w*.43,u*.32,s,p,'TRENCHERFIELD');
      const ex=w*.25,ey=h*.67;engine(c,ex,ey,u*.11,s,p);
      for(let j=0;j<7;j++){const x=w*(.07+j*.058),bob=Math.sin(s.wheel*2+j)*u*.006;line(c,[[x,h*.5],[x+u*.01,h*.56+bob],[x+u*.03,h*.5]],p[4],2);}
      const px=w*.76,py=h*.28,pw=u*.16;line(c,[[px-pw*.6,h*.72],[px-pw*.35,py],[px+pw*.35,py],[px+pw*.6,h*.72]],p[2],u*.012);
      for(let j=0;j<2;j++){const x=px+(j?1:-1)*pw*.29;c.save();c.translate(x,py);c.rotate(s.wheel*(j?1:-1));c.beginPath();c.arc(0,0,pw*.28,0,tau);c.strokeStyle=p[4];c.lineWidth=3;c.stroke();for(let k=0;k<8;k++){const a=k*tau/8;line(c,[[0,0],[Math.cos(a)*pw*.28,Math.sin(a)*pw*.28]],p[4],1);}c.restore();}
      const cy=py+u*.04+s.cage*u*.31;line(c,[[px,py],[px,cy]],p[2],2);rect(c,px-u*.025,cy,u*.05,u*.06,p[2]);for(let j=0;j<4;j++)rect(c,px-u*.02+j*u*.012,cy+u*.005,u*.007,u*.04,p[3]);
      for(let j=0;j<5;j++){const q=(t*.026+j/5)%1;person(c,w*(1.1-q*1.2),h*.88,u*.0013,s,{woman:j%2===0,walk:1,dir:-1,seed:j});}
    }else if(s.form==='pier'){
      building(c,w*.02,h*.25,w*.47,u*.3,s,p,'WIGAN PIER');building(c,w*.58,h*.22,w*.38,u*.33,s,p,'WAREHOUSE');canal(c,w,h,s,p);
      const bx=w*(-.15+s.boat*1.3),by=h*.81;boat(c,bx,by,u*.43,s,p,1,true);
      const tx=w*.4,ty=h*.56;line(c,[[tx-u*.055,ty+u*.06],[tx+u*.07,ty+u*.06],[tx+u*.07,ty-u*.05]],p[2],u*.008);
      c.save();c.translate(tx,ty);c.rotate(s.tip*1.05);rect(c,-u*.055,-u*.04,u*.11,u*.05,p[2]);for(let j=0;j<10;j++)oval(c,(hash(j)-.5)*u*.09,-u*.04-hash(j+20)*u*.016,u*.008,u*.005,'#373432');c.restore();
      if(s.phase>9&&s.phase<14)for(let j=0;j<25;j++){const f=(t*1.5+j/25)%1;oval(c,tx+u*.05+Math.sin(j)*u*.017,ty+u*.02+f*(by-ty-u*.025),u*.004,u*.004,'#343536');}
      boat(c,w*(.95-(t*.013)%1),h*.94,u*.26,s,p,-1,false);
      person(c,w*.8,h*.62,u*.0011,s,{woman:true,pie:true,walk:0,seed:1});
    }else if(s.form==='works'){
      wagonWorks(c,w,h,s,p);
    }else if(s.form==='pub'){
      building(c,w*.08,h*.2,w*.84,h*.53,s,p,'THE WIGAN EVENING',true);
      rect(c,w*.14,h*.43,w*.31,u*.055,p[2]);text(c,'POOLES PIES',w*.295,h*.43+u*.037,Math.min(u*.026,w*.031),p[4]);
      rect(c,w*.56,h*.43,w*.25,u*.055,p[2]);text(c,'ALES & STOUT',w*.685,h*.43+u*.037,Math.min(u*.022,w*.029),p[4]);
      for(let j=0;j<4;j++)person(c,w*(.25+j*.17),h*.83,u*(h>w?.003:.002),s,{woman:j%2===0,pint:j%2===1,pie:j%2===0,smoking:j===1||j===2,walk:0,dir:j<2?1:-1,seed:j});
      rect(c,w*.16,h*.81,w*.69,u*.015,'#51453e');
      for(let j=0;j<8;j++){const x=w*(.2+j*.075);oval(c,x,h*.86,u*.025,u*.01,'#e4d5b5');oval(c,x,h*.855,u*.018*(1-s.bite*.25),u*.008,'#c29b64');}
      animal(c,w*(.12+.05*Math.sin(t*.3)),h*.94,u*.028,s,'whippet',Math.cos(t*.3)>0?1:-1);
    }else if(s.form==='sunday'){
      canal(c,w,h,s,p);boat(c,w*(1.05-(t*.022)%1*1.2),h*.84,u*.39,s,p,-1);
      rect(c,0,h*.55,w,h*.1,'#87916b');
      const rabbitX=w*(.18+s.rabbit*.6),dogX=w*(.08+ease((s.phase-4)/13)*.6-ease((s.phase-24)/10)*.4);
      oval(c,w*.8,h*.61,u*.027,u*.011,p[2]);
      if(s.rabbit<.99)animal(c,rabbitX,h*.61,u*.015,s,'rabbit',1);
      animal(c,dogX,h*.62,u*.025,s,'whippet',s.phase>24?-1:1,s.phase<20||s.phase>24);
      const ferretVisible=s.ferret<.38||s.ferret>.72;
      oval(c,w*.87,h*.61,u*.023,u*.01,p[2]);
      if(ferretVisible){const fx=s.ferret<.38?.71+.09*s.ferret/.38:.87+.1*(s.ferret-.72)/.28;animal(c,w*fx,h*.615,u*.016,s,'ferret',1);}
      person(c,w*.15,h*.64,u*.0015,s,{smoking:true,walk:0,seed:2});
      rect(c,w*.21,h*.62,u*.07,u*.035,'#9b7954');line(c,[[w*.21,h*.62],[w*.21+u*.07,h*.62-u*.025*s.pigeons]],p[4],2);pigeons(c,w,h,s,p);
      person(c,w*(.8-.1*Math.sin(t*.16)),h*.55,u*.0012,s,{woman:true,walk:1,dir:-1,seed:1});
    }else{
      building(c,w*.03,h*.25,w*.39,u*.31,s,p,'WIGAN');building(c,w*.58,h*.25,w*.36,u*.31,s,p,'YOUR COUNTRY CALLS');
      rect(c,0,h*.65,w,h*.012,p[2]);rect(c,0,h*.68,w,h*.008,p[2]);
      const trainX=w*(.18+s.train*1.3);for(let j=0;j<3;j++){const x=trainX+j*u*.2;rect(c,x,h*.56,u*.18,u*.07,'#4e5556');for(let k=0;k<4;k++)rect(c,x+u*(.015+k*.04),h*.57,u*.025,u*.025,p[4]);for(const dx of [.04,.14])oval(c,x+u*dx,h*.64,u*.018,u*.018,p[2]);}
      smoke(c,trainX+u*.02,h*.52,u*.029,s,'#ddd1bd',0,true);
      for(let j=0;j<9;j++){const q=(t*.026+j*.095)%1,x=w*(-.1+q*1.2);c.save();c.globalAlpha=1-s.farewell*.75;
        person(c,x,h*.84+j%2*u*.014,u*.00145,s,{soldier:s.uniforms>.5,walk:1,seed:j,dir:1});c.restore();}
      for(let j=0;j<3;j++)person(c,w*(.12+j*.12),h*.61,u*.0012,s,{woman:true,walk:0,wave:true,seed:j});
      if(s.farewell>.1){c.save();c.globalAlpha=s.farewell;text(c,'THE TOWN GOES WITH THEM',w*.5,h*.89,Math.max(11,u*.018),p[4]);c.restore();}
    }
    // Atmospheric grit is slower than the machinery; the town need not all bounce.
    c.save();c.globalAlpha=.12;for(let j=0;j<50;j++)oval(c,hash(j+50)*w,(hash(j+20)*h+t*2)%h,.7,.7,p[4]);c.restore();
    if(options.showTitle!==false){rect(c,w*.25,h*.94,w*.5,h*.045,p[2]);text(c,'W I G A N',w*.5,h*.97,Math.max(12,u*.022),p[4]);}
    c.restore();return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,draw};
})();
