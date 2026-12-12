window.HearthAndHome = (() => {
  const rooms = [
    { id: 'cottage', name: 'The Inglenook', wall: '#512f28', dark: '#1e141a', trim: '#a1714c', wood: '#613829', flame: '#ea692f', gold: '#ffc071', glyph: '#7c3439' },
    { id: 'copper', name: 'Copper & Verdigris', wall: '#2c463d', dark: '#0a2022', trim: '#ae7957', wood: '#4d3025', flame: '#30bf93', gold: '#c5f9a2', glyph: '#28614e' },
    { id: 'iron', name: 'Snow at the Window', wall: '#334256', dark: '#111727', trim: '#68768b', wood: '#49404a', flame: '#df7045', gold: '#ffd598', glyph: '#434984' },
    { id: 'library', name: 'The Scholar’s Grate', wall: '#4c233e', dark: '#220f24', trim: '#ba8759', wood: '#63313c', flame: '#ed606b', gold: '#ffcb8b', glyph: '#832850' },
    { id: 'blue', name: 'The Blue Hour', wall: '#242e50', dark: '#111326', trim: '#7684a2', wood: '#3e3043', flame: '#5776e7', gold: '#b5dbff', glyph: '#39417e' }
  ];
  const forms = rooms.map(({id,name}) => [id,name]);
  const recipes = forms.map(([form,name]) => ({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const TAU = Math.PI*2;
  const clamp = x => Math.max(0,Math.min(1,x));
  const mix = (a,b,f) => a+(b-a)*f;
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  const ramp = (t,a,b) => ease((t-a)/(b-a));
  const envelope = (t,a,b,d,e) => ramp(t,a,b)*(1-ramp(t,d,e));
  const noise = n => {const a=Math.sin(n*127.1+13.7)*43758.5453;return a-Math.floor(a);};
  const timeline = [
    [0,555,317,1],[3,532,328,1],[6,493,329,1.8],[10,493,322,1.85],
    [13,655,400,1.35],[19,658,384,1.55],[22,720,399,1.48],[28,720,402,1.55],
    [31,622,401,1.55],[35,622,414,2.5],[39,622,407,2.5],[42,657,318,2.25],[45,663,318,2.25],
    [48,493,332,2.5],[53,488,333,2.55],[56,555,317,1],[60,555,317,1]
  ];
  function stateAt(time,form='cottage',{bass=0,mid=0,treble=0}={}) {
    const room=rooms.find(r=>r.id===form)||rooms[0], t=(Math.max(0,time)/1000)%60;
    const next=timeline.findIndex(k=>k[0]>t),a=timeline[next-1],b=timeline[next];
    return {t,form:room.id,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      camera:a.slice(1).map((v,i)=>mix(v,b[i+1],ramp(t,a[0],b[0]))),
      candle:ramp(t,4.1,5.2)*(1-ramp(t,54,55)), fire:ramp(t,6.6,9.5)*(1-ramp(t,52,58)),
      pour:envelope(t,14,15.2,17.4,18.3), whisky:ramp(t,14.8,18)*(1-ramp(t,55,59)),
      pipe:envelope(t,22,23.3,25.9,27.2), packing:envelope(t,23.3,24,25.8,26.5),
      reading:ramp(t,31.5,34)*(1-ramp(t,53,56)), page:ramp(t,36,37.8),
      smoke: Math.max(envelope(t,26.4,29,44,55),envelope(t,54,55,57,59.8))};
  }
  function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function shape(c,col,draw){c.beginPath();draw(c);c.fillStyle=col;c.fill();}
  function line(c,col,width,draw){c.beginPath();draw(c);c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function ellipse(c,col,x,y,rx,ry){shape(c,col,p=>p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU));}
  function gradient(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([at,col])=>g.addColorStop(at,col));return g;}
  function glow(c,x,y,r,col,a){
    if(a<=0)return;
    c.save();c.globalAlpha*=a;const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');fill(c,g,x-r,y-r,r*2,r*2);c.restore();
  }
  function stack(c,x,y,count,seed,r){
    const colors=[r.wood,r.wall,'#693e43','#404b48','#4d3e61'];
    for(let i=0;i<count;i++){
      const w=43+noise(i+seed)*45,xx=x+(noise(i+seed+8)-.5)*17,yy=y-i*14;
      fill(c,colors[(i+seed)%colors.length],xx,yy,w,13);
      fill(c,'#bba082',xx+4,yy+3,w-7,7);
      fill(c,colors[(i+seed)%colors.length],xx,yy,7,13);
      line(c,r.trim,.8,p=>{p.moveTo(xx+10,yy+6);p.lineTo(xx+w-5,yy+6);});
    }
  }
  function room(c,r,s){
    fill(c,gradient(c,0,100,0,620,[[0,r.dark],[.48,r.wall],[1,r.dark]]),-500,-400,2000,1550);
    fill(c,r.dark,-500,460,2000,800);
    for(let i=-6;i<18;i++)line(c,r.wood,2,p=>{p.moveTo(i*61,460);p.lineTo(470+(i*61-470)*3,790);});
    for(let i=0;i<7;i++)fill(c,r.wood,-400,476+i*i*7,1800,1.2);
    if(r.id==='iron'||r.id==='blue'){
      const sky=gradient(c,90,120,270,330,[[0,'#121d3b'],[1,'#667da1']]);fill(c,r.trim,154,99,145,215);fill(c,sky,162,108,129,197);
      c.save();c.beginPath();c.rect(162,108,129,197);c.clip();
      ellipse(c,'#d4d7e5',250,150,15,15);
      for(let j=0;j<35;j++)ellipse(c,'#cad7eb',163+noise(j)*126+Math.sin(j+s.t)*2,109+((noise(j+18)*195+s.t*6)%196),1+noise(j+32),1);
      c.restore();fill(c,r.trim,222,107,5,199);fill(c,r.trim,163,203,129,5);
    }else{
      for(let j=0;j<3;j++){
        fill(c,r.dark,153,124+j*83,158,73);
        for(let i=0;i<12;i++){
          const x=159+i*12,h=27+noise(j*31+i)*36, y=195+j*83-h;
          fill(c,[r.wood,'#674845','#414950','#51453a'][i%4],x,y,9,h);
          fill(c,r.trim,x+1,y+7,7,1);
        }
        fill(c,r.trim,146,195+j*83,173,5);
      }
    }
    for(let i=0;i<5;i++){
      const x=333+i*124;
      if(r.id==='library'||r.id==='copper')line(c,r.trim+'55',1.5,p=>p.rect(x,89,113,347));
    }
    glow(c,478,345,288,r.flame,.22*s.fire*(.7+s.bass*.4));
  }
  function tongue(c,x,y,w,h,lean,col){
    shape(c,col,p=>{p.moveTo(x-w,y);p.bezierCurveTo(x-w*1.35,y-h*.28,x+lean-w*.2,y-h*.49,x+lean,y-h);
      p.bezierCurveTo(x+lean+w*.3,y-h*.5,x+w*1.55,y-h*.3,x+w,y);p.closePath();});
  }
  function firebox(c,r,s){
    const stove=r.id==='iron'||r.id==='blue';
    const arch=(x,y,w,h)=>p=>{p.moveTo(x,y+h);p.lineTo(x,y+47);p.quadraticCurveTo(x+w*.5,y-37,x+w,y+47);p.lineTo(x+w,y+h);p.closePath();};
    if(stove){
      fill(c,'#23232e',466,-30,51,260);fill(c,r.trim+'88',473,-30,4,260);
      shape(c,gradient(c,376,221,602,420,[[0,r.trim],[.23,'#262933'],[.82,'#15141e'],[1,r.trim]]),p=>p.roundRect(383,211,218,204,r.id==='blue'?44:14));
      for(const x of [400,568])fill(c,'#20202b',x,405,15,41);
      fill(c,r.trim,577,311,32,5);ellipse(c,r.trim,609,313,5,6);
      fill(c,r.trim,381,420,222,4);
    }else{
      fill(c,r.trim,360,198,264,218);fill(c,r.wood,349,192,286,13);
      for(let j=0;j<8;j++)for(let i=0;i<7;i++){
        const x=363+i*37+(j%2?7:0),y=209+j*25;
        if(x+31<622)fill(c,noise(j*12+i)>.5?r.wall:r.wood,x,y,31,20);
      }
      if(r.id!=='cottage')line(c,r.trim,7,arch(386,228,211,184));
      fill(c,r.wood,345,413,292,13);
    }
    const opening=arch(408,244,165,161);
    shape(c,'#130f18',opening);
    c.save();c.beginPath();opening(c);c.clip();
    glow(c,490,386,132,r.flame,s.fire*.65);
    for(let j=0;j<5;j++){
      const x=433+j*25,y=384+noise(j+59)*14;
      line(c,'#422925',11,p=>{p.moveTo(x-17,y+5);p.lineTo(x+20,y-5);});
      line(c,r.flame,1.4*s.fire+.2,p=>{p.moveTo(x-12,y+5);p.lineTo(x+19,y-4);});
    }
    if(s.fire>.001) {
      const flare=envelope(s.t,47,49,50,53);
      const gust=(.72+.24*Math.sin(s.t*1.5))*(1+s.bass*.55+flare*(r.id==='copper'?.65:.35));
      for(let j=0;j<15;j++){
        const x=426+j*9.3,y=396+Math.sin(j*3)*6,h=(23+noise(j+52)*73)*s.fire*gust*(.74+.26*Math.sin(s.t*(2.5+j*.29)+j*7));
        const lean=Math.sin(s.t*1.9+j*2)*13*(.5+s.mid);
        c.save();c.globalAlpha=.35+.44*s.fire;
        tongue(c,x,y,7+noise(j)*8,h,lean,j%4?r.flame:r.gold);
        tongue(c,x+2,y,3.8,h*.51,lean*.5,r.gold);c.restore();
      }
      c.save();
      for(let j=0;j<28;j++){
        const age=(s.t*(.25+noise(j)*.4)+noise(j+14))%1,x=430+noise(j+9)*115+Math.sin(age*5+j)*age*12;
        c.globalAlpha=s.fire*Math.sin(age*Math.PI)*(.28+s.treble*.55);
        ellipse(c,r.gold,x,390-age*(54+noise(j+2)*84),.55+noise(j+3),.65+noise(j+3));
      }c.restore();
    }
    c.restore();line(c,stove?r.trim:r.dark,stove?4:6,opening);
  }
  const candles=[[653,337,86],[679,349,74],[752,315,102]];
  function candlelight(c,r,s){
    candles.forEach(([x,wick,h],i)=>{
      const burn=s.candle*Math.max(0,s.t-5)*.24, y=wick+burn, light=s.candle*ramp(s.t,4.25+i*.42,4.56+i*.42);
      ellipse(c,r.trim,x,wick+h,14,3);fill(c,r.trim,x-3,wick+h-10,6,10);
      fill(c,gradient(c,x-6,y,x+7,y,[[0,'#8e635e'],[.5,'#edd3aa'],[1,'#b28b73']]),x-6,y+3,12,h-burn-10);
      ellipse(c,'#eed4b3',x,y+3,6,2.5);fill(c,'#40262b',x-.7,y-3,1.4,6);
      if(light>.001){
        const drift=Math.sin(s.t*7+i)*2+s.mid*2;
        glow(c,x,y-9,43,r.gold,light*(.28+s.bass*.2));
        tongue(c,x,y-2,3*light,(13+Math.sin(s.t*9+i)*2+s.treble*3)*light,drift,r.gold);
        tongue(c,x,y-2,1.4*light,7*light,drift*.5,'#fff0cc');
      }
    });
  }
  function sigil(c,x,y,radius,ink,seed){
    c.save();c.translate(x,y);c.rotate(seed*.6);
    line(c,ink,.65,p=>p.arc(0,0,radius,0,TAU));
    line(c,ink,.5,p=>p.arc(0,0,radius*.81,0,TAU));
    line(c,ink,.75,p=>{
      for(let j=0;j<=5;j++){const a=j*TAU*2/5;const xx=Math.cos(a)*radius*.81,yy=Math.sin(a)*radius*.81;j?p.lineTo(xx,yy):p.moveTo(xx,yy);}
    });
    for(let j=0;j<5;j++)ellipse(c,ink,Math.cos(j*TAU/5)*radius,Math.sin(j*TAU/5)*radius,1.3,1.3);
    c.restore();
  }
  function book(c,r,s){
    c.save();c.translate(623,421);c.transform(1,0,-.22,.63,0,0);
    const open=s.reading,side=54*open;
    fill(c,'#2d1f2c',-side-3,-43,60+side,87);
    fill(c,'#bba07b',-side,-40,56+side,79);
    if(open>.01){
      fill(c,'#ebd3a6',-side,-41,side,79);fill(c,'#dfc098',0,-41,55,79);
      const paper=open>.7;
      if(paper)for(const x of [-27,27]){
        sigil(c,x,-8,15,r.glyph,x+s.page*3);
        for(let i=0;i<8;i++){
          const xx=x-19+(i%4)*11, y=17+Math.floor(i/4)*9;
          line(c,r.glyph,.7,p=>{p.moveTo(xx,y+4);p.lineTo(xx+2,y-2);p.lineTo(xx+5,y+3);p.moveTo(xx,y+1);p.lineTo(xx+5,y);});
        }
      }
      const turn=Math.sin(s.page*Math.PI)*50;
      if(turn>.01)shape(c,'#f1d8ae',p=>{p.moveTo(0,-41);p.quadraticCurveTo(turn,-62,turn*.65,-38);p.lineTo(turn*.7,31);p.quadraticCurveTo(turn,47,0,38);p.closePath();});
      line(c,'#9b795a',1,p=>{p.moveTo(0,-41);p.lineTo(0,38);});
    }
    c.save();c.globalAlpha*=1-open;
    fill(c,r.wood,0,-42,56,79);line(c,r.trim,1,p=>p.rect(4,-37,47,69));sigil(c,28,-1,13,r.trim,2);c.restore();c.restore();
  }
  function whisky(c,r,s){
    const lift=s.pour,x=mix(696,724,lift),y=mix(413,373,lift);
    c.save();c.translate(x,y);c.rotate(lift*1.02);
    shape(c,gradient(c,-12,0,12,0,[[0,'#76452c'],[.5,'#b27444'],[1,'#563b37']]),p=>p.roundRect(-12,-37,24,43,5));
    fill(c,'#b08d61',-5,-53,10,19);fill(c,'#e1c195',-6,-56,12,5);fill(c,'#e5c7a2',-9,-22,18,14);c.restore();
    shape(c,'#e5ccac44',p=>{p.moveTo(731,393);p.lineTo(735,421);p.lineTo(754,421);p.lineTo(758,393);p.closePath();});
    const level=418-16*s.whisky;
    if(s.whisky>.005)fill(c,'#cf8139cc',736,level,17,421-level);
    ellipse(c,'#e6caaa77',744.5,393,13.5,3);
    line(c,'#f0d7b49c',1,p=>{p.moveTo(732,394);p.lineTo(736,421);p.lineTo(754,421);p.lineTo(758,394);});
    if(lift>.13){
      const tip=[x+Math.sin(lift*1.02)*55,y-Math.cos(lift*1.02)*55];
      c.save();c.globalAlpha=lift;line(c,'#edae5c',2.2,p=>{p.moveTo(...tip);p.quadraticCurveTo(tip[0]+4,tip[1]+13,745,level);});
      ellipse(c,'#ffcc7b',746+Math.sin(s.t*17)*3,level,4,1);c.restore();
    }
  }
  function pipe(c,r,s){
    const x=mix(722,686,s.pipe), y=mix(438,394,s.pipe);
    line(c,'#302024',5,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+14,y+9,x+38,y-4);});
    shape(c,r.wood,p=>p.roundRect(x-9,y-11,17,17,[2,2,7,7]));ellipse(c,'#2a1921',x-.5,y-11,8.5,3.4);
    if(s.packing>.01)for(let i=0;i<9;i++){
      const f=(s.t*2+noise(i))%1;ellipse(c,'#a57a4d',x+(noise(i+3)-.5)*8,y-32+f*21,1,.6);
    }
    if(s.smoke>.01){
      const ex=s.t>54?653:x,ey=s.t>54?352:y-15;
      for(let j=0;j<4;j++)line(c,j%2?'#ada9be44':'#e2cbba33',1.4+j*.7,p=>{
        p.moveTo(ex,ey);for(let n=1;n<=24;n++){const f=n/24;p.lineTo(ex+Math.sin(f*6-s.t*.7+j)*f*17,ey-f*(80+j*9));}
      });
    }
  }
  function hand(c,x,y,r,flip=1,angle=0,z=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(flip*z,z);
    ellipse(c,'#b8866d',0,0,10,7);
    for(let i=0;i<4;i++)line(c,i%2?'#c2987b':'#d0a489',3.3,p=>{p.moveTo(3,-4+i*3);p.quadraticCurveTo(13,-6+i*3,15-i, -2+i*3);});
    line(c,'#b8866d',4,p=>{p.moveTo(0,3);p.lineTo(7,8);});c.restore();
  }
  function reader(c,r,s){
    const move=Math.sin(s.t*1.5)*s.mid*1.3;
    const t=s.t;
    // Keep the fire visible above the shoulder; hands, not a front view, tell the story.
    const x=499,y=480;
    shape(c,'#382429',p=>p.roundRect(x-89, y-13,153,170,41));
    line(c,r.trim,2,p=>p.roundRect(x-89,y-13,153,170,41));
    ellipse(c,'#24202b',x-11,y-26+move,29,34);
    ellipse(c,'#513736',x-12,y-43+move,27,19);
    for(let j=0;j<8;j++)line(c,'#96756588',1,p=>{p.moveTo(x-33+j*5,y-51+move);p.quadraticCurveTo(x-28+j*5,y-52+move,x-25+j*5,y-28+move);});
    shape(c,gradient(c,x-53,y,x+64,y+90,[[0,'#69554e'],[1,'#2d2b37']]),p=>{
      p.moveTo(x-18,y-5);p.bezierCurveTo(x-56,y-7,x-66,y+21,x-67,y+93);
      p.lineTo(x+64,y+93);p.bezierCurveTo(x+62,y+25,x+52,y,x+13,y-5);p.closePath();
    });
    for(let j=0;j<16;j++)line(c,'#b59a8140',1,p=>{p.moveTo(x-52+j*6,y+18);p.quadraticCurveTo(x-53+j*6,y+54,x-58+j*7,y+91);});
    function reach(hx,hy,f,side,angle=0){
      if(f<=.001)return;
      c.save();c.globalAlpha=f;
      const shoulder=side===1?[545,493]:[464,496];
      const ex=mix(shoulder[0],hx,.43)+side*16,ey=mix(shoulder[1],hy,.47)+23;
      line(c,'#48404a',19,p=>{p.moveTo(...shoulder);p.quadraticCurveTo(ex-8,ey+8,ex,ey);});
      line(c,'#544952',13,p=>{p.moveTo(ex,ey);p.quadraticCurveTo(mix(ex,hx,.54),mix(ey,hy,.48)+4,hx-7*side,hy+2);});
      hand(c,hx,hy,r,side,angle);c.restore();
    }
    const match=envelope(t,3.3,4.25,8,9.4);
    if(match>.001) {
      const fire=ramp(t,5.35,6.8), first=ramp(t,4.24,4.66),second=ramp(t,4.66,5.08);
      const hx=mix(637+26*first+73*second,452,fire),hy=mix(342+12*first-34*second,383,fire);
      reach(hx,hy,match,1,-.38);
      c.save();c.globalAlpha=match;line(c,'#c7a279',1.3,p=>{p.moveTo(hx+8,hy);p.lineTo(hx+16,hy-8);});
      tongue(c,hx+16,hy-8,2,9,-2,r.gold);glow(c,hx+16,hy-10,20,r.gold,.25);c.restore();
    }
    reach(mix(687,723,s.pour),mix(394,362,s.pour),envelope(t,13,14.4,18,19.5),1,-.32);
    reach(690,400,s.pipe,1,-.45);
    reach(682,378+Math.sin(t*7)*4*s.packing,s.packing,-1,1.4);
    const pageTurn=envelope(t,35.6,36.3,37.5,38.2);
    reach(mix(659,596,s.page)*pageTurn+641*(1-pageTurn),409-14*pageTurn,envelope(t,31,32.4,38.4,40),1,-.3);
  }
  function draw(c,w,h,time,{form='cottage',bass=0,mid=0,treble=0,showTitle=true}={}){
    const s=stateAt(time,form,{bass,mid,treble}),r=rooms.find(r=>r.id===s.form);
    const [x,y,z]=s.camera,portrait=w/h<.85, scale=Math.max(w/1000,h/600)*z*(portrait?.93:1);
    c.save();fill(c,r.dark,0,0,w,h);c.translate(w/2,h*.51);c.scale(scale,scale);
    c.translate(-x,-y);
    room(c,r,s);firebox(c,r,s);
    ellipse(c,r.dark,673,462,172,26);fill(c,r.wood,551,440,233,12);fill(c,r.trim,550,438,236,4);
    fill(c,r.wood,563,447,9,92);fill(c,r.wood,766,447,9,92);
    stack(c,773,433,5,2,r);stack(c,316,446,4,4,r);
    candlelight(c,r,s);book(c,r,s);whisky(c,r,s);pipe(c,r,s);reader(c,r,s);
    glow(c,500,395,179,r.gold,s.fire*(.035+s.bass*.08));c.restore();
    c.save();
    const unit=Math.min(w,h),v=c.createRadialGradient(w/2,h*.5,unit*.31,w/2,h*.5,Math.max(w,h)*.72);
    v.addColorStop(0,'#100d1300');v.addColorStop(1,'#100d13be');fill(c,v,0,0,w,h);
    if(showTitle){
      c.textAlign='center';c.fillStyle='#ffdfb9';c.shadowColor='#180d18';c.shadowBlur=6;
      c.font=`${Math.max(14,Math.min(unit*.041,29))}px Georgia, serif`;c.fillText('HEARTH AND HOME',w/2,unit*.073);
      c.font=`italic ${Math.max(10,Math.min(unit*.024,16))}px Georgia, serif`;c.fillText(r.name,w/2,unit*.115);
    }
    c.restore();return s;
  }
  return {forms,recipes,stateAt,draw};
})();
