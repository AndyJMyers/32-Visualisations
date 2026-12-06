window.Alexandria = (() => {
  const forms=[['justine','Justine'],['balthazar','Balthazar'],['mountolive','Mountolive'],['clea','Clea']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.4}));
  const palettes={
    justine:['#2d1735','#aa6578','#e6b89a','#75455a','#f7d8ac','#86acba'],
    balthazar:['#101f3c','#4f7d9b','#d8caa4','#25445d','#d5d9bb','#70b8b7'],
    mountolive:['#262c26','#9c9269','#c8b58c','#4c5648','#edcf93','#749a94'],
    clea:['#226a80','#e5b996','#f5e0b3','#678d85','#fff2c9','#62c8ca']
  };
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const x=Math.sin(n*127.1+81)*43758.54;return x-Math.floor(x);};
  const cast={
    justine:{name:'Justine',role:'Desire / elusive motives',symbol:'mirror'},
    darley:{name:'Darley',role:'Writer / narrator',symbol:'pen'},
    balthazar:{name:'Balthazar',role:'Doctor / another perspective',symbol:'eye'},
    mountolive:{name:'Mountolive',role:'Diplomat / private and public',symbol:'seal'},
    clea:{name:'Clea',role:'Painter / renewal',symbol:'brush'}
  };
  function characterGuideAt(time,form='justine'){
    const t=Math.max(0,time/1000),local=t%10,ids=['justine','darley'];
    if(['balthazar','mountolive','clea'].includes(form))ids.push(form);
    const id=ids[Math.floor(t/10)%ids.length];
    return{id,...cast[id],alpha:ease((local-.5)/1.2)*(1-ease((local-7)/2)),rise:Math.sin(local*.35)*7};
  }
  function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function oval(c,x,y,rx,ry,col,rotation=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rotation,0,tau);c.fillStyle=col;c.fill();}
  function line(c,points,col,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function poly(c,points,col){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();}
  function text(c,str,x,y,size,col){c.save();c.font=`${size}px Georgia, serif`;c.textAlign='center';c.fillStyle=col;c.fillText(str,x,y);c.restore();}
  function stateAt(time,form='justine',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%54,pass=ease((phase-15)/5),depart=ease((phase-34)/13);
    return{t,phase,form:palettes[form]?form:'justine',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      approach:ease(phase/12),pass,depart,letterX:742+pass*116,letterY:596-Math.sin(pass*Math.PI)*25,
      boatX:((t*18+240)%2100)-250,blink:Math.sin(t*1.9)> .985? .13:1};
  }
  function palm(c,x,y,scale,s,p){
    c.save();c.translate(x,y);c.scale(scale,scale);line(c,[[0,0],[12,-110],[7,-230]],p[3],11);
    for(let j=0;j<9;j++){const a=j*Math.PI/8,dx=Math.cos(a)*125,dy=Math.sin(a)*45;const sway=Math.sin(s.t*.7+j)*5*(.4+s.mid);c.beginPath();c.moveTo(7,-230);c.quadraticCurveTo(dx*.8,-300+sway,dx,-210+dy+sway);c.strokeStyle=p[3];c.lineWidth=7;c.stroke();}c.restore();
  }
  function city(c,s,p){
    const sky=c.createLinearGradient(0,0,0,600);sky.addColorStop(0,p[0]);sky.addColorStop(.7,p[1]);sky.addColorStop(1,p[2]);c.fillStyle=sky;c.fillRect(-500,-200,2600,1000);
    oval(c,1190,177,49,49,p[4]);
    for(let j=0;j<11;j++){
      const x=-130+j*180,y=270-hash(j)*105;rect(c,x,y,165,255,p[j%2?3:1]);rect(c,x-4,y,173,9,p[2]);
      for(let row=0;row<3;row++)for(let col=0;col<4;col++){
        const xx=x+17+col*36,yy=y+24+row*62;rect(c,xx,yy,20,37,p[0]);
        c.save();c.globalAlpha=.25+.45*ease(Math.sin(s.t*.11+j+row));rect(c,xx+3,yy+4,14,30,p[4]);c.restore();
        line(c,[[xx-2,yy+37],[xx+23,yy+37]],p[2],2);
      }
      if(j%3===0){c.beginPath();c.arc(x+82,y,55,Math.PI,0);c.fillStyle=p[3];c.fill();}
    }
    rect(c,-500,490,2600,235,p[5]);
    for(let j=0;j<54;j++){const y=495+j*4,xx=(hash(j)*1900+s.t*(j%2?8:-6))%2000-200;line(c,[[xx,y],[xx+40+hash(j+9)*100,y+Math.sin(s.t+j)*2]],j%3?p[2]:p[4],1+s.treble*.8);}
    c.save();c.translate(s.boatX,572+Math.sin(s.t)*4);poly(c,[[-70,0],[90,0],[60,26],[-47,26]],p[0]);line(c,[[0,0],[0,-108]],p[2],4);poly(c,[[5,-102],[5,-8],[74,-8]],p[4]);c.restore();
    rect(c,-500,665,2600,250,p[2]);rect(c,-500,660,2600,13,p[3]);
    for(let j=0;j<24;j++)line(c,[[-500+j*110,673],[-560+j*120,900]],p[1],1);
    // A tram and the same waterside architecture recur in every viewpoint.
    const tram=(s.t*29)%2100-250;rect(c,tram,626,160,40,p[3]);for(let k=0;k<6;k++)rect(c,tram+8+k*25,632,17,18,p[4]);
    line(c,[[tram+72,626],[tram+80,594],[tram+94,626]],p[0],3);line(c,[[-500,594],[2100,594]],p[3],1);
    for(let j=0;j<9;j++){const x=((j*241+s.t*17)%2300)-300,y=165+Math.sin(s.t*.45+j)*40;line(c,[[x-9,y+3],[x,y-Math.sin(s.t*3+j)*5],[x+10,y+3]],p[0],2);}
    palm(c,320,716,1.3,s,p);palm(c,1365,720,1.1,s,p);
  }
  function face(c,x,y,s,p,woman,seed,look=1){
    const bob=Math.sin(s.t*.9+seed)*2+s.bass*1.5;
    c.save();c.translate(x,y+bob);c.rotate(Math.sin(s.t*.7+seed)*.025);
    oval(c,0,0,21,28,p[2]);
    if(woman){c.beginPath();c.moveTo(-22,12);c.bezierCurveTo(-40,-39,28,-45,24,7);c.lineTo(12,-18);c.quadraticCurveTo(-4,-7,-22,12);c.fillStyle=p[0];c.fill();oval(c,-23,10,9,23,p[0]);}
    else {poly(c,[[-23,-8],[-19,-26],[13,-31],[23,-13],[9,-19],[-6,-15]],p[0]);}
    const blink=Math.sin(s.t*1.9+seed)>.985?.15:1;
    for(const xx of [-8,8]){oval(c,xx,0,3.8,2.1*blink,p[0]);if(blink>.5)oval(c,xx+look,0,1.1,1.3,p[5]);}
    line(c,[[-12,-7],[-5,-8]],p[3],1.2);line(c,[[5,-8],[12,-7]],p[3],1.2);
    line(c,[[1,3],[3,10],[0,11]],p[1],1);c.beginPath();c.moveTo(-6,17);c.quadraticCurveTo(0,18+Math.sin(s.t*.6+seed)*3,7,16);c.strokeStyle=woman?'#a44759':p[3];c.lineWidth=woman?2:1.4;c.stroke();
    if(woman)oval(c,-22,21,2.4,4,p[4]);c.restore();
  }
  function person(c,x,y,s,p,{woman=false,seed=0,reach=0,walk=0,scale=1,look=1,coat}={}){
    c.save();c.translate(x,y);c.scale(scale,scale);const sway=Math.sin(s.t*1.3+seed)*(2+s.mid*4),bob=Math.abs(Math.sin(s.t*4))*walk*3;
    c.translate(sway,-bob);oval(c,0,3,38,7,p[3]);
    const stride=Math.sin(s.t*5+seed)*walk*18;
    line(c,[[-13,-89],[-16-stride,-43],[-17-stride*.7,0]],p[0],9);line(c,[[13,-89],[15+stride,-43],[18+stride*.7,0]],p[0],9);
    oval(c,-20-stride*.7,0,12,4,p[0]);oval(c,22+stride*.7,0,12,4,p[0]);
    const cloth=coat||p[woman?1:3];
    if(woman){c.beginPath();c.moveTo(-20,-163);c.quadraticCurveTo(-40,-130,-20,-111);c.lineTo(-42,-40);c.quadraticCurveTo(0,-29,41,-40);c.lineTo(20,-110);c.quadraticCurveTo(38,-137,19,-163);c.closePath();c.fillStyle=cloth;c.fill();line(c,[[-17,-148],[0,-131],[18,-148]],p[4],2);}
    else{poly(c,[[-27,-160],[27,-160],[34,-80],[-31,-80]],cloth);poly(c,[[-12,-163],[0,-130],[12,-163]],p[4]);line(c,[[0,-151],[4,-126]],p[0],4);}
    const handX=30+reach*46,handY=-118-reach*12;
    line(c,[[23,-151],[36+reach*15,-127],[handX,handY]],cloth,13);oval(c,handX,handY,6,5,p[2]);
    line(c,[[-24,-150],[-37,-117],[-30+Math.sin(s.t+seed)*7,-99]],cloth,12);oval(c,-30+Math.sin(s.t+seed)*7,-99,5,6,p[2]);
    rect(c,-7,-180,14,20,p[2]);face(c,0,-195,s,p,woman,seed,look);c.restore();
  }
  function encounter(c,s,p){
    const separation=46*(1-s.approach),out=s.depart*170;
    person(c,683-separation-out,726,s,p,{woman:true,seed:1,reach:ease((s.phase-12)/3)*(1-s.depart),walk:s.phase<12||s.phase>34?1:0,look:1});
    c.save();c.translate(910+separation+out,726);c.scale(-1,1);person(c,0,0,s,p,{seed:3,reach:ease((s.phase-16)/3)*(1-s.depart),walk:s.phase<12||s.phase>34?1:0,look:1});c.restore();
    if(s.phase>12&&s.phase<35){const alpha=ease((s.phase-12)/2)*(1-ease((s.phase-32)/3));c.save();c.globalAlpha=alpha;rect(c,s.letterX-12,s.letterY,24,15,p[4]);line(c,[[s.letterX-12,s.letterY],[s.letterX,s.letterY+9],[s.letterX+12,s.letterY]],p[1],1);c.restore();}
    // A cafe table and a glass are stable landmarks across retellings.
    oval(c,799,770,67,13,p[3]);line(c,[[799,772],[799,855]],p[0],7);line(c,[[774,855],[824,855]],p[0],6);
    c.save();c.globalAlpha=.7;poly(c,[[783,728],[813,728],[805,748],[791,748]],p[5]);c.restore();line(c,[[798,746],[798,762],[787,762],[809,762]],p[4],2);
    for(let j=0;j<3;j++){c.beginPath();c.moveTo(821+j*3,744);c.bezierCurveTo(805+Math.sin(s.t+j)*15,716,845,704,825+Math.sin(s.t*.6+j)*13,680);c.strokeStyle=p[4]+'55';c.lineWidth=1;c.stroke();}
  }
  function roomFrame(c,s,p){
    rect(c,-100,0,470,900,p[0]);rect(c,1220,0,480,900,p[0]);
    for(const x of [348,1220]){rect(c,x,0,32,900,p[3]);line(c,[[x+7,0],[x+7,900]],p[4],2);}
    rect(c,350,0,895,90,p[0]);
    for(let j=0;j<10;j++){const y=j*85;line(c,[[1220,y],[1260,y+25],[1700,y+25]],p[1],9);}
    c.save();c.globalAlpha=.12+s.treble*.07;
    for(let j=0;j<5;j++)poly(c,[[1230,130+j*100],[1600,180+j*100],[720,900],[620,900]],p[4]);c.restore();
  }
  function justine(c,s,p){
    roomFrame(c,s,p);
    // The mirror repeats the encounter, rather than inventing a separate city.
    c.save();c.beginPath();c.rect(400,280,170,380);c.clip();rect(c,400,280,170,380,p[5]);c.globalAlpha=.7;c.translate(910,90);c.scale(-.55,.55);encounter(c,s,p);c.restore();
    line(c,[[400,660],[400,280],[570,280],[570,660],[400,660]],p[4],7);
    for(let j=0;j<7;j++){const x=1165+j*18+Math.sin(s.t*.6+j*.4)*(6+s.mid*7);line(c,[[x,80],[x+Math.sin(s.t*.5+j)*17,390],[x+10,820]],p[1]+'aa',13);}
    for(let j=0;j<28;j++){const x=430+hash(j)*760,y=(hash(j+8)*800-s.t*6+800)%800;c.save();c.globalAlpha=.2+s.treble*.2;oval(c,x,y,1.5,1.5,p[4]);c.restore();}
  }
  function balthazar(c,s,p){
    // A second witness becomes visible behind the lovers' apparent privacy.
    const emerge=ease((s.phase-9)/6)*(1-ease((s.phase-39)/8));
    c.save();c.globalAlpha=.3+emerge*.7;person(c,1100,705,s,p,{seed:8,scale:.82,coat:p[0],look:-1});c.restore();
    c.save();c.translate(522,800);c.rotate(-.08);rect(c,-110,-65,210,120,p[4]);line(c,[[-8,-62],[-8,53]],p[1],2);
    for(let j=0;j<7;j++){const length=50+hash(j)*35;line(c,[[-94,-46+j*14],[-94+length,-46+j*14]],p[3],1);line(c,[[3,-46+j*14],[3+length,-46+j*14]],p[3],1);}
    const pen=s.t%8;line(c,[[8+ease(pen/5)*65,26],[28+ease(pen/5)*65,-10]],p[0],4);c.restore();
    c.save();c.globalAlpha=.15+.12*s.mid;line(c,[[683,531],[1100,545],[910,531],[683,531]],p[4],1.4);
    for(let j=0;j<5;j++){c.beginPath();c.ellipse(800,500,130+j*39,70+j*25,s.t*.02,0,tau);c.strokeStyle=p[5];c.lineWidth=1;c.stroke();}c.restore();
  }
  function mountolive(c,s,p){
    roomFrame(c,s,p);rect(c,370,795,850,105,p[0]);rect(c,393,780,800,19,p[3]);
    c.save();c.translate(595,815);c.rotate(-.04);rect(c,-100,-42,210,75,p[4]);
    for(let j=0;j<5;j++)line(c,[[-82,-25+j*12],[67,-25+j*12]],p[1],1);
    const stamp=ease((s.phase-18)/2)*(1-ease((s.phase-25)/2));rect(c,37,-50-stamp*23,26,15,p[0]);line(c,[[50,-50-stamp*23],[50,-71-stamp*23]],p[3],8);c.restore();
    person(c,1135,780,s,p,{seed:7,scale:1.06,coat:p[0],look:-1});
    line(c,[[450,870],[980,850]],p[4],2);for(let j=0;j<5;j++)oval(c,485+j*110,864-j*4,4,4,p[1]);
    text(c,'PRIVATE',680,844,16,p[1]);
  }
  function clea(c,s,p){
    // Time moves onward here: the familiar meeting also becomes a painting.
    const x=1040,y=622;line(c,[[x-85,y+220],[x,y-145],[x+96,y+220]],p[3],9);rect(c,x-100,y-180,200,246,p[4]);rect(c,x-89,y-169,178,224,p[5]);
    for(let j=0;j<18;j++){const yy=y-148+j*10;line(c,[[x-80,yy],[x+80,yy+Math.sin(j)*4]],j<8?p[1]:p[2],5);}
    const progress=(s.t%18)/18;
    for(let j=0;j<Math.floor(progress*24);j++){const xx=x-55+(j%8)*15,yy=y-100+Math.floor(j/8)*40;line(c,[[xx,yy],[xx+9,yy+29]],j%3?p[3]:p[1],6);}
    c.save();c.translate(1190,794);c.scale(-.88,.88);person(c,0,0,s,p,{woman:true,seed:12,reach:.5+.35*Math.sin(s.t*1.7),look:1,coat:p[5]});c.restore();
    const brushX=1123-Math.sin(s.t*1.7)*15,brushY=645+Math.cos(s.t*1.7)*19;line(c,[[brushX+31,brushY+9],[brushX,brushY]],p[0],3);oval(c,brushX,brushY,3,2,p[1]);
    for(let j=0;j<11;j++){const xx=450+j*56,yy=620+Math.sin(s.t*.6+j)*8;c.save();c.globalAlpha=.18+s.treble*.2;line(c,[[xx,yy],[xx+29,yy]],p[4],3);c.restore();}
  }
  function characterMotif(c,w,h,s,p,scale,cx,pan){
    const guide=characterGuideAt(s.t*1000,s.form);if(!guide.alpha)return;
    const separation=46*(1-s.approach),out=s.depart*170;
    const points={justine:[683-separation-out,523],darley:[910+separation+out,523],balthazar:[1100,537],mountolive:[1135,558],clea:[1190,617]};
    const [wx,wy]=points[guide.id],anchorX=w*.5+(wx-cx-pan)*scale,anchorY=h*.51+(wy-460+Math.sin(s.t*.08)*6)*scale;
    if(anchorX<0||anchorX>w)return;
    const size=Math.max(12,Math.min(17,Math.min(w,h)*.021)),width=Math.min(w*.82,310),height=68;
    const x=Math.max(12,Math.min(w-width-12,anchorX-width*.5)),y=Math.max(h*.17,anchorY-height-28-guide.rise);
    c.save();c.globalAlpha=guide.alpha*.94;
    line(c,[[Math.max(x+10,Math.min(x+width-10,anchorX)),y+height],[anchorX,anchorY-8]],p[4],1);
    rect(c,x,y,width,height,p[0]);line(c,[[x,y],[x+width,y]],p[4],1);
    const xx=x+25,yy=y+32;
    if(guide.symbol==='mirror'){oval(c,xx,yy-3,9,13,p[2]);oval(c,xx,yy-3,6,10,p[5]);line(c,[[xx,yy+10],[xx,yy+22]],p[4],3);}
    else if(guide.symbol==='eye'){c.beginPath();c.ellipse(xx,yy,13,7,0,0,tau);c.strokeStyle=p[4];c.lineWidth=1.5;c.stroke();oval(c,xx,yy,3,4,p[5]);}
    else if(guide.symbol==='seal'){oval(c,xx,yy,12,12,p[1]);for(let j=0;j<5;j++){const a=j*tau/5-Math.PI/2,b=(j+2)*tau/5-Math.PI/2;line(c,[[xx+Math.cos(a)*8,yy+Math.sin(a)*8],[xx+Math.cos(b)*8,yy+Math.sin(b)*8]],p[4],1);}}
    else{line(c,[[xx-8,yy+15],[xx+7,yy-14]],p[4],3);if(guide.symbol==='brush')oval(c,xx+9,yy-17,4,7,p[1],.45);else poly(c,[[xx+3,yy-11],[xx+10,yy-23],[xx+11,yy-9]],p[5]);}
    c.textAlign='left';c.fillStyle=p[4];c.font=`${size+2}px Georgia, serif`;c.fillText(guide.name,x+49,y+26);
    c.fillStyle=p[2];c.font=`${Math.min(size-1,(width-61)/(guide.role.length*.53))}px Georgia, serif`;c.fillText(guide.role,x+49,y+49);
    c.restore();
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],portrait=h>w;
    c.save();
    const camera={justine:[800,1.03],balthazar:[845,.92],mountolive:[825,.88],clea:[940,.94]}[s.form];
    c.save();rect(c,0,0,w,h,p[0]);
    const scale=Math.max(w/1600,h/900)*camera[1],cx=portrait?{justine:800,balthazar:930,mountolive:950,clea:1010}[s.form]:camera[0],pan=Math.sin(s.t*.065)*18;
    c.translate(w*.5,h*.51);c.scale(scale,scale);c.translate(-cx-pan,-460+Math.sin(s.t*.08)*6);
    city(c,s,p);encounter(c,s,p);
    if(s.form==='justine')justine(c,s,p);else if(s.form==='balthazar')balthazar(c,s,p);else if(s.form==='mountolive')mountolive(c,s,p);else clea(c,s,p);
    c.restore();
    // Shared city light pulses gently; accents travel through sea and dust, not flashes.
    c.save();c.globalAlpha=.025+s.bass*.025;rect(c,0,0,w,h,p[4]);c.restore();
    if(options.showTitle!==false){
      const size=Math.max(13,Math.min(w*.042,Math.min(w,h)*.029));
      const gradient=c.createLinearGradient(0,0,0,h*.15);gradient.addColorStop(0,p[0]);gradient.addColorStop(1,p[0]+'00');c.fillStyle=gradient;c.fillRect(0,0,w,h*.15);
      text(c,'THE ALEXANDRIA QUARTET',w*.5,h*.052,size,p[4]);text(c,forms.find(([id])=>id===s.form)[1],w*.5,h*.09,size*.78,p[2]);
    }
    if(options.showCharacterGuides!==false)characterMotif(c,w,h,s,p,scale,cx,pan);
    c.restore();
    return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,characterGuideAt,draw};
})();
