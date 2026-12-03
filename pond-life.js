window.PondLife = (() => {
  const forms=[['pads','The Lily-Pad Parliament'],['below','Through the Green Glass'],['reeds','A Thousand Small Errands'],['visitors','The Watering Place'],['hatch','One Fleeting Evening']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:1,insanity:.5}));
  const tau=Math.PI*2, clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const f=Math.sin(n*127.1+83.4)*43758.54;return f-Math.floor(f);};
  const palettes={
    pads:['#c9ead7','#38684d','#197e79','#83bb73','#f6e5ad','#f1a9c5'],
    below:['#5cbee0','#263b73','#102958','#36a7ae','#b4f0dc','#e9b879'],
    reeds:['#f3d288','#9b632f','#a67137','#d1a553','#fff0b0','#d96e57'],
    visitors:['#d0b9e7','#635173','#705779','#af8d9f','#f4dac4','#f3a5ab'],
    hatch:['#e28b83','#353d68','#172948','#697d9a','#ffd688','#d3a9e3'],
  };
  function oval(c,x,y,rx,ry,col,a=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,tau);c.fillStyle=col;c.fill();}
  function line(c,pts,col,width=1){c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function stateAt(time,form='pads',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%48;
    return{t,form:palettes[form]?form:'pads',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      hatch:ease((phase-16)/5)*(1-ease((phase-34)/6)),frogJump:Math.sin(clamp((t%12-8)/2)*Math.PI),
      frogTravel:Math.floor(t/12)%2?1-ease((t%12-8)/2):ease((t%12-8)/2),
      tongue:ease((t%12-4)/.15)*(1-ease((t%12-4.45)/.15)),
      heronStrike:ease((t%22-11)/.18)*(1-ease((t%22-11.7)/.6)),
      heronCatch:t%22>12.4&&t%22<16.5,
      visitors:['deer','fox','squirrel'].map((kind,j)=>{const q=(t+j*10)%38,arrival=ease(q/8)*(1-ease((q-26)/9));return{kind,arrival,drinking:q>10&&q<24,retreat:q>26,phase:q};})};
  }
  function ripple(c,x,y,r,s,p,seed=0){
    c.save();for(let j=0;j<3;j++){const f=(s.t*.37+j/3+seed)%1;c.globalAlpha=(1-f)*.32; c.beginPath();c.ellipse(x,y,r*(.2+f)*(1+s.bass*.15),r*(.06+f*.23),0,0,tau);c.strokeStyle=p[4];c.lineWidth=1+s.bass;c.stroke();}c.restore();
  }
  function pad(c,x,y,r,s,p,seed){
    c.save();c.translate(x,y+Math.sin(s.t*.8+seed)*r*.025);c.rotate(Math.sin(s.t*.2+seed)*.07);
    c.beginPath();c.ellipse(0,0,r,r*.44,0,.2,tau-.18);c.lineTo(r*.12,0);c.closePath();c.fillStyle=p[3];c.fill();
    for(let k=0;k<8;k++){const a=k*tau/8;line(c,[[0,0],[Math.cos(a)*r*.85,Math.sin(a)*r*.36]],p[1],.8);}
    if(seed%3===0){for(let k=0;k<9;k++){const a=k*tau/9;oval(c,Math.cos(a)*r*.2,-r*.12+Math.sin(a)*r*.09,r*.27,r*.075,p[5],a*.5);}oval(c,0,-r*.12,r*.12,r*.08,p[4]);}c.restore();
  }
  function frog(c,x,y,scale,s,p){
    c.save();c.translate(x,y);c.scale(scale,scale);const leap=s.frogJump;
    c.translate(s.frogTravel*85,-leap*80);
    oval(c,-24,8,22,12,'#638744',-.5-leap);oval(c,24,8,22,12,'#638744',.5+leap);
    line(c,[[-25,12],[-40-leap*20,24],[ -12,27]],'#abc56c',5);line(c,[[25,12],[40+leap*20,24],[12,27]],'#abc56c',5);
    oval(c,0,0,29,25,'#739b4b');oval(c,0,7,18,16,'#c7ce82');oval(c,0,-17,33,19,'#83aa53');
    const blink=s.t%6>5.75?.1:1;
    for(const side of [-1,1]){oval(c,side*20,-31,10,12,'#83aa53');oval(c,side*20,-32,7,7*blink,'#e1d988');oval(c,side*20,-32,4,5*blink,'#293b38');}
    line(c,[[-21,-12],[0,-8],[21,-12]],'#3c613d',2);
    if(s.tongue>.01)line(c,[[0,-10],[s.tongue*85,-32]],'#e2979b',4);
    c.restore();
  }
  function insect(c,x,y,r,s,kind='dragonfly',seed=0){
    c.save();c.translate(x,y);c.rotate(Math.sin(s.t*.7+seed)*.17);
    const wing=.25+.75*Math.abs(Math.sin(s.t*(kind==='bee'?37:22)+seed+s.treble));
    if(kind==='boatman'){
      oval(c,0,0,r*.42,r,'#4e4c36');oval(c,0,-r*.5,r*.3,r*.4,'#aaa671');
      for(const side of [-1,1])line(c,[[0,0],[side*r*1.1,r*.4],[side*r*(1.8+Math.sin(s.t*3+seed)*.5),r*.9]],'#c5c399',1.5);
    }else{
      c.save();c.globalAlpha=.6;
      for(const side of [-1,1])for(let j=0;j<(kind==='bee'?1:2);j++)oval(c,side*r*wing,-r*.3+j*r*.65,r*1.3*wing,r*.32,kind==='mayfly'?'#f7e3bc':'#d4e9d8',side*(.35+j*.25));c.restore();
      oval(c,0,0,r*(kind==='bee'?.5:.2),r,kind==='bee'?'#dfb84c':kind==='mayfly'?'#e7c599':'#58b9b1');
      oval(c,0,-r,r*.34,r*.3,'#334951');
      if(kind==='bee')for(let j=0;j<3;j++)line(c,[[-r*.4,(j-1)*r*.43],[r*.4,(j-1)*r*.43]],'#524633',r*.18);
      if(kind==='mayfly')for(const side of [-1,1])line(c,[[0,r],[side*r*.6,r*3]],'#ebd4aa',.7);
    }c.restore();
  }
  function fish(c,x,y,scale,s,seed=0,newt=false,dir=1){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);const swim=Math.sin(s.t*4+seed);
    if(newt){
      c.beginPath();c.moveTo(-25,0);c.bezierCurveTo(-55,swim*15,-65,-20,-85,swim*17);c.strokeStyle='#b79869';c.lineWidth=9;c.stroke();
      oval(c,0,0,32,10,'#b79869');oval(c,29,-1,12,9,'#b79869');
      for(const side of [-1,1])for(const xx of [-17,16])line(c,[[xx,side*5],[xx-8,side*(15+swim*3)],[xx+2,side*19]],'#d2b37b',3);
      for(let j=0;j<8;j++)oval(c,-23+j*7,Math.sin(j)*4,2,2,'#514f45');
    }else{
      c.beginPath();c.moveTo(-26,0);c.lineTo(-49,-14+swim*6);c.lineTo(-47,14+swim*6);c.closePath();c.fillStyle='#b6bea0';c.fill();
      oval(c,0,0,34,13,seed%2?'#c5ad70':'#91b5a0');
      line(c,[[-4,-3],[-13,-21], [13,-11]],'#68998c',3);line(c,[[6,0],[-2,12]],'#e2d3a1',3);
      line(c,[[19,-9],[16,0],[20,10]],'#627f75',1);
    }oval(c,30,-3,2.4,2.4,'#263b41');c.restore();
  }
  function mammal(c,x,y,scale,s,visit){
    c.save();c.translate(x,y);c.scale(scale*(visit.retreat?-1:1),scale);
    const deer=visit.kind==='deer',fox=visit.kind==='fox',color=deer?'#b18c63':fox?'#ba693e':'#8c7966',stride=visit.drinking?0:Math.sin(s.t*4+visit.phase)*10;
    if(!deer){c.beginPath();c.moveTo(-37,-28);c.bezierCurveTo(-95,-12,-95,fox?-48:-100,-58,fox?-54:-84);c.strokeStyle=color;c.lineWidth=fox?22:29;c.stroke();if(fox)oval(c,-66,-47,13,9,'#e4cda7',-.5);}
    for(let j=0;j<4;j++){const xx=-27+j*19, move=j%2?stride:-stride;line(c,[[xx,-15],[xx+move*.5,12],[xx+move,30]],color,deer?6:8);oval(c,xx+move+3,31,7,3,'#4d4a3e');}
    oval(c,0,-27,44,deer?22:18,color);
    const angle=visit.drinking?1.6+Math.sin(s.t*1.4)*.06:-.35;
    c.translate(32,-37);c.rotate(angle);line(c,[[0,0],[14,-32]],color,deer?17:13);oval(c,24,-34,22,12,color);oval(c,42,-30,10,6,'#ddc6a1');
    for(const xx of [10,27])oval(c,xx,-48,deer?6:7,fox?14:11,color,xx===10?-.4:.2);
    oval(c,30,-38,2.5,2.5,'#2b3634');oval(c,49,-29,3,3,'#293c38');
    if(deer)for(const side of [-1,1]){line(c,[[15+side*7,-44],[12+side*12,-72],[17+side*18,-86]],'#6c634b',3);line(c,[[12+side*12,-66],[side*19,-78]],'#6c634b',2);}
    c.restore();
  }
  function pondBird(c,x,y,scale,s,seed=0){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const dipping=Math.max(0,Math.sin(s.t*.7+seed));
    oval(c,0,0,28,16,seed%2?'#b5ad8a':'#647e82');oval(c,-7,-4,19,8,'#d0c8a9',Math.sin(s.t)*.07);
    oval(c,22,-18+dipping*15,12,11,seed%2?'#9c8b65':'#3e756a');line(c,[[31,-16+dipping*15],[45,-14+dipping*15]],'#d4ae63',6);oval(c,25,-20+dipping*15,2,2,'#223b3b');
    c.restore();
  }
  function longNeckBird(c,x,y,scale,s,kind,seed=0,dir=1){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);
    const swan=kind==='swan',body=swan?'#f5edda':'#a79c86',neck=swan?'#fff5df':'#444b4d';
    const dip=Math.pow(Math.max(0,Math.sin(s.t*.32+seed)),5),headX=31+dip*16,headY=-53+dip*54;
    oval(c,0,0,swan?40:32,swan?21:18,body);
    // The wing lifts slightly to the music, but the swimming body remains calm.
    oval(c,-10,-6-s.mid*3,swan?29:22,12, swan?'#dedbcf':'#786f64',-.13-Math.sin(s.t*.6+seed)*.045);
    for(let j=0;j<4;j++)line(c,[[-25+j*9,-11],[-28+j*9,3]],swan?'#c6c7bc':'#b8aa8a',1);
    c.beginPath();c.moveTo(20,0);c.bezierCurveTo(49,-22,5,-58,headX,headY);c.strokeStyle=neck;c.lineWidth=swan?10:8;c.stroke();
    oval(c,headX,headY,11,9,neck);oval(c,headX+5,headY-2,1.8,1.8,'#202e36');
    line(c,[[headX+8,headY+2],[headX+(swan?23:19),headY+4]],swan?'#dc9855':'#303a3e',5);
    if(!swan)oval(c,headX+5,headY+4,5,3,'#e5dcc3',-.5);
    c.beginPath();c.moveTo(-31,-3);c.lineTo(-49,-12);c.lineTo(-36,8);c.closePath();c.fillStyle=body;c.fill();
    c.restore();
  }
  function heron(c,x,y,scale,s){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const strike=s.heronStrike,headX=27+strike*48,headY=-103+strike*100;
    for(const side of [-1,1])line(c,[[side*8,-37],[side*10+Math.sin(s.t*.25)*2,-17],[side*9,1],[side*9+15,2]],'#b49f72',3);
    oval(c,0,-49,23,34,'#a1adb3',-.35);oval(c,-5,-49,16,24,'#637982',-.4);
    for(let j=0;j<5;j++)line(c,[[-17+j*6,-60],[-17+j*5,-32]],'#cbd1cb',1);
    c.beginPath();c.moveTo(12,-62);c.bezierCurveTo(54,-65,-7,-112,headX,headY);c.strokeStyle='#d5d9cd';c.lineWidth=9;c.stroke();
    oval(c,headX,headY,13,9,'#d7dcce');line(c,[[headX-9,headY-5],[headX+2,headY-7]],'#344e5b',3);
    line(c,[[headX-7,headY-7],[headX-25,headY-2-Math.sin(s.t*.6)*3]],'#344e5b',2);
    oval(c,headX+4,headY-2,2.4,2.4,'#edcc74');oval(c,headX+5,headY-2,1,1,'#243b43');
    line(c,[[headX+10,headY+1],[headX+37,headY+6]],'#d5b66b',4);
    if(s.heronCatch){c.save();c.translate(headX+30,headY+12);c.rotate(Math.PI*.5);oval(c,0,0,12,4,'#b4d2c0');line(c,[[-10,0],[-18,-5],[-18,5],[-10,0]],'#b4d2c0',2);c.restore();}
    c.restore();
  }
  function waterfowl(c,w,h,s,p){
    const u=Math.min(w,h),wide=s.form==='visitors',evening=s.form==='hatch';
    for(let j=0;j<2;j++){
      const q=s.t*.12, x=w*(.5+.22*Math.sin(q))+u*(j? .11:-.06), y=h*(wide?.73:.51)+j*u*.022;
      longNeckBird(c,x,y,u*.0014,s,'swan',j*.7,Math.cos(q)>0?1:-1);ripple(c,x,y+u*.012,u*.085,s,p,j*.2);
    }
    for(let j=0;j<3;j++){
      const q=s.t*.17+j*.12,x=w*(.46+.24*Math.sin(q))-u*j*.07,y=h*(wide?.59:evening?.7:.84)+j*u*.025;
      longNeckBird(c,x,y,u*.001,s,'goose',j+2,Math.cos(q)>0?1:-1);ripple(c,x,y+u*.008,u*.06,s,p,j*.1);
    }
    const hx=w*(s.form==='reeds'?.77:.82),hy=h*(wide?.52:.65);
    heron(c,hx,hy,u*(s.form==='reeds'?.0018:.0014),s);
    if(s.heronStrike>.3)ripple(c,hx+u*.14,hy,u*.065,s,p);
    // A passing V of geese is occasional, not a permanent procession.
    const flight=s.t%52;
    if(flight<14)for(let j=0;j<5;j++){
      const side=j%2?1:-1,x=w*(-.15+flight/14*1.3)-Math.ceil(j/2)*u*.055,y=h*.15+side*Math.ceil(j/2)*u*.026;
      const wing=Math.sin(s.t*(4+s.mid)+j*.2)*u*.012;
      line(c,[[x-u*.022,y+wing],[x,y],[x+u*.018,y+wing]],'#d6cbb7',u*.003);
      line(c,[[x-u*.012,y+u*.006],[x+u*.018,y-u*.005],[x+u*.03,y-u*.004]],'#655e57',u*.004);
    }
  }
  function reeds(c,w,h,s,p,close=false){
    const u=Math.min(w,h);
    for(let j=0;j<(close?25:17);j++){
      const side=j%2, x=side?w*(.85+hash(j)*.15):w*hash(j)*.15, base=h*(.88+hash(j+10)*.13),len=u*(.19+hash(j+9)*(close?.5:.25)),lean=Math.sin(s.t*.7+j)*(.02+s.mid*.035)*u;
      line(c,[[x,base],[x+lean*.6,base-len*.5],[x+lean,base-len]],p[3],2+u*.002);
      oval(c,x+lean,base-len,u*.005,len*.11,'#746448',lean/u*.6);
      line(c,[[x,base-len*.15],[x+u*(side?-.06:.06),base-len*.75]],p[1],3);
      if(j%4===0){for(let k=0;k<6;k++){const a=k*tau/6;oval(c,x+lean+Math.cos(a)*u*.009,base-len*.72+Math.sin(a)*u*.009,u*.012,u*.005,p[5],a);}oval(c,x+lean,base-len*.72,u*.004,u*.004,p[4]);}
    }
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h),t=s.t,under=s.form==='below',wide=s.form==='visitors';
    c.save();const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,p[0]);sky.addColorStop(1,p[2]);c.fillStyle=sky;c.fillRect(0,0,w,h);
    if(under){
      c.fillStyle=p[2];c.fillRect(0,0,w,h);c.save();c.globalAlpha=.09+s.mid*.05;
      for(let j=0;j<9;j++){c.beginPath();c.moveTo(w*(j/8),0);c.lineTo(w*(j/8+.17+Math.sin(t*.2+j)*.04),h);c.lineTo(w*(j/8+.06),h);c.closePath();c.fillStyle=p[4];c.fill();}c.restore();
      for(let j=0;j<20;j++){const x=w*j/19, y=h*(.85+hash(j)*.15);oval(c,x,y,u*.045,u*.024,p[1]);
        line(c,[[x,y],[x+Math.sin(t*.9+j)*u*.035,y-u*.13],[x+Math.sin(t*.6+j)*u*.04,y-u*(.2+hash(j+8)*.2)]],p[3],u*.006);
        for(let k=1;k<5;k++)for(const side of [-1,1])oval(c,x+Math.sin(t*.9+j)*u*.022+side*u*.015,y-u*k*.045,u*.024,u*.009,k%2?p[3]:'#568e73',side*-.6+Math.sin(t+j)*.08);
      }
      for(let j=0;j<9;j++){const q=t*(.18+j*.009)+j,x=w*(.5+.39*Math.sin(q)),y=h*(.28+hash(j+70)*.48)+Math.sin(q*2)*u*.03;fish(c,x,y,u*.0017,s,j,j>6,Math.cos(q)>0?1:-1);}
      for(let j=0;j<28;j++){const q=(t*(.03+s.bass*.007)+j*.167)%1,x=hash(j+81)*w+Math.sin(q*7+j)*u*.025;oval(c,x,h*(1-q),u*.002+q*u*.002,u*.003,p[4]);}
      for(let j=0;j<5;j++)pad(c,w*(j/4),h*.03,u*.09,s,p,j);
    }else{
      oval(c,w*.73,h*.14,u*.06,u*.06,p[4]);
      for(let j=0;j<13;j++){const x=w*j/12,y=h*(.32+hash(j+20)*.05);line(c,[[x,h*.46],[x,y-u*.16]],p[1],u*.014);oval(c,x,y-u*.16,u*.1,u*.13,p[1]);}
      c.fillStyle=p[1];c.fillRect(0,h*.36,w,h*.64);
      const waterTop=s.form==='pads'?.32:.44;
      c.beginPath();c.ellipse(w*.5,h*(waterTop+.32),w*.61,h*.32,0,0,tau);c.fillStyle=p[2];c.fill();
      for(let j=0;j<33;j++){const x=w*(.06+hash(j)*.88),y=h*(waterTop+.06+hash(j+90)*.5);line(c,[[x,y],[x+u*(.025+s.mid*.025)+Math.sin(t+j)*u*.008,y]],p[3],1);}
      for(let j=0;j<(wide?6:11);j++){const x=w*(.1+hash(j+52)*.8),y=h*(.57+hash(j+30)*.28);pad(c,x,y,u*(wide?.028:.047)*( .7+hash(j+12)),s,p,j);if(j%3===0)ripple(c,x,y,u*.08,s,p,j*.1);}
      if(wide){
        for(const [j,v]of s.visitors.entries()){const x=w*(.06+j*.32)+v.arrival*w*.07, y=h*(.43+j%2*.04);mammal(c,x,y,u*.0011,s,v);if(v.drinking)ripple(c,x+u*.08,y+u*.007,u*.05,s,p,j*.13);}
        for(let j=0;j<3;j++){const x=w*(.3+j*.18)+Math.sin(t*.21+j)*w*.04,y=h*.61+j%2*u*.04;pondBird(c,x,y,u*.001,s,j);ripple(c,x,y,u*.05,s,p,j*.2);}
      }else if(s.form==='pads'){
        const x=w*.38,y=h*.68;pad(c,x,y,u*.105,s,p,1);pad(c,x+u*.153,y,u*.09,s,p,2);frog(c,x,y-u*.025,u*.0018,s,p);
        if(t%12<4.45)insect(c,x+u*.0018*(85+s.frogTravel*85),y-u*.083,u*.004,s,'mayfly',9);
        const leap=s.frogJump;if(leap>.1)ripple(c,x+u*.15*s.frogTravel,y,u*.12,s,p);
        for(let j=0;j<5;j++){const q=t*.45+j;insect(c,w*(.5+.3*Math.sin(q)),h*(.58+.1*Math.cos(q*1.7)),u*.009,s,'boatman',j);}
      }else if(s.form==='reeds'){
        frog(c,w*.68,h*.78,u*.0012,s,p);
        for(let j=0;j<5;j++){const q=t*.35+j;insect(c,w*(.2+.6*(.5+.5*Math.sin(q))),h*(.4+.2*Math.cos(q*1.4)),u*.009,s,'bee',j);}
      }else{
        for(let j=0;j<3;j++){const x=w*(.25+j*.25)+Math.sin(t*.3+j)*u*.03;pondBird(c,x,h*.75+j%2*u*.02,u*.0011,s,j);ripple(c,x,h*.76,u*.07,s,p,j*.1);}
        frog(c,w*.23,h*.83,u*.0013,s,p);
      }
      for(let j=0;j<(s.form==='reeds'?5:3);j++){
        const q=t*.27+j*2, hover=.5+.5*Math.sin(t*.45+j),x=w*(.5+.34*Math.sin(q)),y=h*(.35+.15*Math.cos(q*1.3))+hover*u*.015;
        insect(c,x,y,u*(s.form==='reeds'?.018:.012),s,'dragonfly',j);
      }
      // Emergence is episodic: a quiet pond becomes a brief, dense cloud of wings.
      const amount=s.form==='hatch'?90:48;
      for(let j=0;j<amount;j++){
        if(hash(j+110)>s.hatch)continue;
        const rise=(t*.09+j*.137)%1,x=w*(.5+.4*Math.sin(j*3.1+t*.23))+Math.sin(t*2+j)*u*.012,y=h*(.76-rise*.58);
        insect(c,x,y,u*(.004+hash(j+2)*.004)*(1+s.treble*.15),s,'mayfly',j);
        if(rise<.09)ripple(c,x,h*.76,u*.026,s,p,j*.1);
      }
      if(s.form==='hatch')for(let j=0;j<6;j++){const q=t*.36+j;fish(c,w*(.5+.33*Math.sin(q)),h*.79+Math.sin(q*2)*u*.02,u*.0006,s,j,false,Math.cos(q)>0?1:-1);}
      waterfowl(c,w,h,s,p);
      reeds(c,w,h,s,p,s.form==='reeds');
    }
    c.save();c.globalAlpha=.07;for(let j=0;j<65;j++)oval(c,hash(j+199)*w+Math.sin(t*.16+j)*u*.02,(hash(j+14)*h+t*3)%h,1,1,p[4]);c.restore();
    if(options.showTitle!==false){c.font=`${Math.max(11,u*.017)}px Georgia, serif`;c.textAlign='center';c.fillStyle=p[4];c.fillText('P O N D   L I F E',w*.5,h*.974);}
    c.restore();return{...s,scene:s.form};
  }
  return{forms,recipes,palettes,stateAt,draw};
})();
