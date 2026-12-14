window.TheProjectionist = (() => {
  const modes = [
    {id:'overture',name:'The Last Picture Show',order:['booth','cinema','audience','film','optics','empty'],ink:'#ffce91',paper:'#321529'},
    {id:'brass',name:'Brass, Steam & Celluloid',order:['booth','optics','film','audience','cinema','empty'],ink:'#edb16e',paper:'#321d16'},
    {id:'optical',name:'The Red / Green Examination',order:['optics','audience','cinema','booth','film','empty'],ink:'#96f9ce',paper:'#10242d'},
    {id:'velvet',name:'The Velvet Matinee',order:['audience','cinema','film','optics','booth','empty'],ink:'#f3aac1',paper:'#38162d'},
    {id:'pigs',name:'Pigs at the End of the Universe',order:['film','cinema','audience','optics','booth','empty'],ink:'#ffe688',paper:'#181940'},
    {id:'blandings',name:'Empress of Blandings',order:['film','cinema','audience','booth','optics','empty'],ink:'#ffc9ef',paper:'#26204a'}
  ];
  const forms=modes.map(({id,name})=>[id,name]);
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const TAU=Math.PI*2, clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,f)=>a+(b-a)*f;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
  const wrap=(x,n)=>(x%n+n)%n;
  const times=[0,12,22,32,48,57,66];
  const labels={booth:'I / THE BOOTH',cinema:'II / THE BEAM',audience:'III / THE AUDIENCE',film:'IV / THE PICTURE',optics:'V / THE EXAMINATION',empty:'VI / THE EMPTY HOUSE'};
  function stateAt(time,form='overture',{bass=0,mid=0,treble=0}={}){
    const mode=modes.find(m=>m.id===form)||modes[0],t=wrap(Math.max(0,time)/1000,66);
    const i=times.findIndex(mark=>mark>t)-1, local=t-times[i],span=times[i+1]-times[i];
    return {t,form:mode.id,shot:mode.order[i],local,span,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      shutter:1-Math.min(ease(local/.55),ease((span-local)/.6)),
      lamp:mode.order[i]==='booth'?ease((local-3.1)/1.6):1,
      thread:ease((local-.8)/2.8)};
  }
  function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function shape(c,col,draw){c.beginPath();draw(c);c.fillStyle=col;c.fill();}
  function stroke(c,col,w,draw){c.beginPath();draw(c);c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.stroke();}
  function poly(c,col,pts){shape(c,col,p=>{pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();});}
  function oval(c,col,x,y,a,b){shape(c,col,p=>p.ellipse(x,y,a,b,0,0,TAU));}
  function grad(c,x,y,x1,y1,stops){const g=c.createLinearGradient(x,y,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;}
  function halo(c,col,x,y,r,alpha){c.save();c.globalAlpha*=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');fill(c,g,x-r,y-r,r*2,r*2);c.restore();}
  function text(c,str,x,y,size,col,face='Georgia'){c.fillStyle=col;c.font=`${size}px ${face}`;c.textAlign='center';c.fillText(str,x,y);}
  function metal(c,x,y,w,h,m){return grad(c,x,y,x+w,y+h,[[0,'#2c2333'],[.22,m.ink],[.35,'#744a42'],[.6,'#271d2d'],[.82,'#a16a4d'],[1,'#291c2b']]);}
  function reel(c,x,y,r,a,m){
    c.save();c.translate(x,y);c.rotate(a);
    oval(c,'#190f1c',0,0,r+4,r+4);oval(c,metal(c,-r,-r,r*2,r*2,m),0,0,r,r);
    stroke(c,m.ink,1.3,p=>p.arc(0,0,r-4,0,TAU));
    for(let i=0;i<6;i++){
      const b=i*TAU/6;
      shape(c,'#1b1423',p=>{p.arc(0,0,r*.78,b+.16,b+.89);p.arc(0,0,r*.27,b+.89,b+.16,true);p.closePath();});
      oval(c,'#efbd87',Math.cos(b)*r*.9,Math.sin(b)*r*.9,1.5,1.5);
    }
    oval(c,m.ink,0,0,8,8);oval(c,'#352438',0,0,3.8,3.8);c.restore();
  }
  function beam(c,s,x,y,right,top,bottom,strength){
    const col=s.form==='optical'?'#86ffcd':'#ffce98';
    const g=grad(c,x,y,right,y,[[0,col+'a9'],[.2,col+'39'],[1,col+'0b']]);
    c.save();c.globalAlpha*=strength;
    poly(c,g,[[x,y-4],[right,top],[right,bottom],[x,y+4]]);
    for(let i=0;i<55;i++){
      const f=wrap(hash(i+5)+s.t*(.015+hash(i)*.055),1),xx=mix(x,right,f), yy=y+mix(top-y,bottom-y,hash(i+89))*f+Math.sin(s.t*1.1+i)*f*4;
      c.globalAlpha=strength*(.13+hash(i+123)*(.38+s.treble*.28));oval(c,col,xx,yy,.65+f*1.1,.55+f*.75);
    }c.restore();
  }
  function booth(c,s,m){
    fill(c,grad(c,0,0,880,540,[[0,'#1c1425'],[.58,m.paper],[1,'#120c1c']]),0,0,900,540);
    for(let i=0;i<8;i++){const x=i*123-4;fill(c,'#0e101c',x,35,3,452);fill(c,m.ink+'24',x+4,35,2,452);}
    for(const [x,y] of [[121,120],[754,101]]){
      stroke(c,'#7c5044',12,p=>{p.moveTo(x,-15);p.lineTo(x,y+47);p.quadraticCurveTo(x,y+70,x+23,y+70);p.lineTo(x+95,y+70);});
      oval(c,metal(c,x-25,y-25,50,50,m),x,y,29,29);oval(c,'#2c212b',x,y,22,22);
      stroke(c,m.ink,1.7,p=>{p.arc(x,y,17,Math.PI,TAU);p.moveTo(x,y);p.lineTo(x+Math.sin(s.t*1.3)*15,y-11);});
    }
    fill(c,'#472c36',0,454,900,16);fill(c,'#ad7555',0,454,900,3);
    const box=metal(c,296,200,270,210,m);
    shape(c,box,p=>p.roundRect(302,220,263,214,21));
    shape(c,'#262136',p=>p.roundRect(317,240,229,169,13));
    stroke(c,m.ink+'a0',2,p=>p.roundRect(319,243,224,164,11));
    const turn=Math.max(0,s.local-2.8)*(.98+s.mid*.065);
    reel(c,355,179,73,turn,m);reel(c,466,361,57,-turn*1.22,m);
    for(const [x,y] of [[419,218],[478,248],[417,287]])oval(c,m.ink,x,y,7,7);
    const lead=mix(390,478,s.thread),drop=mix(192,248,s.thread);
    stroke(c,'#e2af7d',5,p=>{p.moveTo(398,204);p.quadraticCurveTo(405,201,lead,drop);if(s.thread>.94){p.lineTo(417,287);p.lineTo(444,323);}});
    stroke(c,'#663f44',1,p=>{p.moveTo(398,204);p.quadraticCurveTo(405,201,lead,drop);});
    if(s.local<4.2){
      const f=ease(s.local/.85)*(1-ease((s.local-3.6)/.6)), x=mix(238,lead,f),y=mix(455,drop,f);
      stroke(c,'#674c5c',27,p=>{p.moveTo(232,486);p.quadraticCurveTo(300,y+95,x,y);});
      oval(c,'#c8947e',x,y,15,9);
      for(let j=0;j<4;j++)stroke(c,'#ecc099',2.8,p=>{p.moveTo(x+3,y-5+j*3);p.lineTo(x+17-j,y-7+j*3);});
    }
    fill(c,box,540,273,63,74);oval(c,m.ink,607,310,25,40);oval(c,'#282339',610,310,17,30);
    if(s.lamp>0){halo(c,m.ink,611,309,155,s.lamp*.36);beam(c,s,614,309,900,139,407,s.lamp);oval(c,'#fff0c5',612,310,7,20);}
    oval(c,metal(c,619,387,123,62,m),681,419,62,24);
    stroke(c,m.ink+'b0',1,p=>p.ellipse(681,415,56,19,0,0,TAU));text(c,'REEL 128',681,424,14,'#ffe7be','monospace');
    if(s.local>=4.2){
      // The operator watches from behind the gate, then slips out of the booth.
      const x=214-ease((s.local-8)/3)*120;
      shape(c,'#292032',p=>{p.moveTo(x-71,540);p.bezierCurveTo(x-75,419,x-51,383,x-16,380);p.bezierCurveTo(x+42,369,x+69,412,x+69,540);});
      oval(c,'#ac7568',x,363,33,39);oval(c,'#342431',x-6,356,32,36);
      stroke(c,m.ink+'aa',1.8,p=>{p.moveTo(x+1,331);p.quadraticCurveTo(x+32,341,x+32,367);});
    }
  }
  function smoke(c,s,x,y,seed,height=150){
    for(let strand=0;strand<8;strand++){
      c.save();c.globalAlpha=(.15+s.treble*.09)*(1-strand/11);
      stroke(c,strand%2?'#f78790':'#91f7ca',1+strand*.33,p=>{
        p.moveTo(x,y);
        for(let i=1;i<=38;i++){
          const f=i/38, a=f*13-s.t*(.9+seed*.025), ripple=Math.sin(a+strand*.65)*Math.sin(f*16+s.t+seed);
          p.lineTo(x+f*(Math.sin(a*.51+seed)*49+ripple*(22+20*s.mid)+strand*3),y-f*height);
        }
      });c.restore();
    }
  }
  const cast=[
    {skin:'#daa28d',lit:'#ffd8ac',hair:'#321f34',coat:'#703e57',eyes:'#78bd9f',jewel:'#f7c88f'},
    {skin:'#b57d68',lit:'#e5b68f',hair:'#262133',coat:'#36596c',eyes:'#8eb7cb',jewel:'#eee2c3'},
    {skin:'#b87a68',lit:'#f4bb98',hair:'#63344d',coat:'#634963',eyes:'#f3bc81',jewel:'#ecc9d5'},
    {skin:'#926357',lit:'#c99a77',hair:'#201829',coat:'#5f4348',eyes:'#92c4b8',jewel:'#ecc790'}
  ];
  function sitter(c,s,x,y,scale,i){
    const p=cast[i%cast.length], t=s.local+i*.92, glance=Math.sin(t*.89)*2, lift=Math.sin(t*1.6)*2.5;
    const wink=wrap(t,6.1)>5.83, blink=wrap(t+.3,4.7)>.0&&wrap(t+.3,4.7)<.13;
    const pathos=ease((s.local-1)/2)*(1-ease((s.local-4)/2.5)),smile=ease((s.local-4.1)/2.2);
    c.save();c.translate(x,y+lift);c.scale(scale,scale);c.rotate(Math.sin(t*.63)*.045);
    shape(c,grad(c,-62,61,62,142,[[0,p.coat],[1,'#241b35']]),q=>{q.moveTo(-86,152);q.bezierCurveTo(-84,65,-67,55,-25,54);q.lineTo(26,53);q.bezierCurveTo(72,58,87,85,87,152);q.closePath();});
    fill(c,p.skin,-17,27,34,41);
    if(i%2===0)oval(c,p.hair,0,-13,49,67);
    shape(c,grad(c,-40,0,46,-7,[[0,'#583548'],[.38,p.skin],[.69,p.lit],[1,p.skin]]),q=>{
      q.moveTo(-37,-28);q.bezierCurveTo(-40,-63,36,-68,38,-28);q.bezierCurveTo(42,12,24,43,4,48);q.bezierCurveTo(-27,43,-38,17,-37,-28);q.closePath();
    });
    shape(c,p.hair,q=>{q.moveTo(-41,-13);q.bezierCurveTo(-61,-76,29,-91,44,-36);q.quadraticCurveTo(48,-23,34,-12);q.quadraticCurveTo(32,-37,17,-42);q.quadraticCurveTo(-14,-18,-41,-13);});
    for(let j=0;j<7;j++)stroke(c,p.jewel+'44',.8,q=>{q.moveTo(-41+j*5,-27-j*3);q.quadraticCurveTo(-37+j*4,-83,37,-39-j);});
    for(const sign of [-1,1]){
      const xx=sign*16, open=blink||wink&&sign===1?.12:1;
      stroke(c,p.hair,2,q=>{q.moveTo(xx-9,-15);q.quadraticCurveTo(xx,-23-pathos*2,xx+9,-16);});
      if(open>.2){oval(c,'#f2ded4',xx,-5,9,3.5);oval(c,p.eyes,xx+glance,-5,3.2,3.4);oval(c,'#1e1930',xx+glance,-5,1.5,2.4);oval(c,'#fff2dc',xx+glance+.7,-6,1,1);}
      stroke(c,'#382235',1.3,q=>{q.moveTo(xx-9,-5);q.quadraticCurveTo(xx,-5-6*open,xx+9,-5);});
      if(i%2===0){oval(c,p.jewel,sign*39,19,2,3);oval(c,p.jewel,sign*39,29,2.3,5);}
    }
    stroke(c,'#87545d',1.1,q=>{q.moveTo(1,-2);q.quadraticCurveTo(-3,10,3,12);});
    shape(c,i%2?'#945565':'#9f334f',q=>{q.moveTo(-10,22-smile*2);q.quadraticCurveTo(-1,20,11,22-smile*4);q.quadraticCurveTo(0,28+smile*2,-10,22-smile*2);});
    poly(c,'#eee3d7',[[-54,62],[-25,49],[0,73],[27,49],[54,62],[20,107],[0,86],[-18,109]]);
    for(let j=0;j<9;j++){oval(c,'#d7c6bb',-38+j*9,70+Math.sin(j/8*Math.PI)*15,1.5,2);oval(c,p.jewel,0,93+j*6,1.5,1.5);}
    if(i!==3){
      const x=40+Math.sin(t)*3,y=76-smile*9;
      stroke(c,p.coat,11,q=>{q.moveTo(63,112);q.quadraticCurveTo(52,113,x,y);});
      oval(c,p.skin,x,y,7,5);
      if(i===1){
        stroke(c,'#9b7891',2,q=>{q.moveTo(x,y);q.quadraticCurveTo(x+21,y-20,x+52,y-15);});oval(c,'#b4846c',x+53,y-15,7,4);
        smoke(c,s,x+53,y-17,i,123);
      }else{
        stroke(c,'#d9b8a4',2,q=>{q.moveTo(x,y);q.lineTo(x+16,y-7);});oval(c,'#fe9763',x+16,y-7,1.6,1.6);
        smoke(c,s,x+16,y-9,i,131);
      }
    }
    c.restore();
  }
  function audience(c,s,m){
    fill(c,grad(c,0,0,0,540,[[0,'#130f27'],[.48,m.paper],[1,'#140c1e']]),0,0,900,540);
    beam(c,s,28,139,900,24,263,.66);
    for(let i=0;i<4;i++){const x=112+i*227;shape(c,'#48273e',p=>p.roundRect(x-98,302,188,234,61));}
    for(let i=0;i<4;i++)sitter(c,s,116+i*224,286+(i%2)*18,1.15,i);
    fill(c,grad(c,0,429,0,540,[[0,'#24122600'],[1,'#160d20']]),0,429,900,111);
  }
  function optics(c,s,m){
    const red=Math.sin(s.local*.87)>0, ink=red?'#ff697d':'#7bffd1';
    fill(c,'#0b1723',0,0,900,540);
    for(let x=0;x<900;x+=30)fill(c,'#263746',x,0,1,540);
    for(let y=0;y<540;y+=25)fill(c,'#263746',0,y,900,1);
    halo(c,ink,307,275,218,.22+s.bass*.15);
    c.save();c.translate(303,264);
    const open=1-.9*Math.pow(Math.max(0,Math.sin(s.local*1.5)),26);
    c.scale(1,open);
    shape(c,'#ccd5cb',p=>{p.moveTo(-179,0);p.quadraticCurveTo(0,-171,179,0);p.quadraticCurveTo(0,164,-179,0);});
    const x=Math.sin(s.local*1.2)*28;
    oval(c,ink,x,0,69,69);oval(c,'#1f3345',x,0,57,57);
    for(let j=0;j<42;j++){let a=j*TAU/42;
      stroke(c,ink+'af',1.45,p=>{p.moveTo(x+Math.cos(a)*34,Math.sin(a)*34);p.lineTo(x+Math.cos(a+.045)*59,Math.sin(a+.045)*59);});}
    oval(c,'#0a1422',x,0,23+s.bass*9,24+s.bass*9);oval(c,'#e8ffee',x-15,-16,10,7);c.restore();
    const sweep=gold=>stroke(c,gold,1+s.treble*2,p=>{const y=144+wrap(s.local*73,232);p.moveTo(32,y-17);p.lineTo(550,y);p.lineTo(872,y-49);});
    sweep('#ff576e');stroke(c,'#70ffd4',1+s.mid,p=>{p.moveTo(19,375);p.lineTo(542,253+Math.sin(s.local)*64);p.lineTo(851,150);});
    [['E',64],['F P',44],['T O Z',34],['L P E D',26],['P E C F D',21]].forEach(([str,size],i)=>text(c,str,698,171+i*45,size,i%2?ink:'#dbede5','monospace'));
    text(c,'CHROMATIC ALIGNMENT / 128',698,410,13,m.ink,'monospace');
    for(let i=0;i<5;i++)smoke(c,s,112+i*162,517,i,106);
  }
  const colors=['#ff5268','#59a2ff','#ffdb78'];
  function medal(c,x,y,number,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    poly(c,number===1?'#bd476b':'#5258bc',[[-8,-19],[0,-14],[8,-19],[4,0],[-4,0]]);
    oval(c,'#565b7a',0,4,9,9);
    oval(c,grad(c,-6,-3,6,12,[[0,'#ffffff'],[.47,'#bec9e2'],[1,'#697890']]),0,4.5,7.8,7.8);
    stroke(c,'#f3f5ff',.6,p=>p.arc(0,4.5,5.8,0,TAU));
    text(c,'II',0,7,5.7,'#363348','monospace');c.restore();
  }
  function pig(c,x,y,k,flip,t,i,empress=false){
    c.save();c.translate(x,y);c.scale(k*flip,k);c.rotate(Math.sin(t*1.5+i)*.12);
    const body=grad(c,-54,-40,52,37,empress?[[0,'#88728e'],[.35,'#493852'],[1,'#211b31']]:[[0,'#fbc4b1'],[.48,'#ec91a4'],[1,'#9c517b']]);
    stroke(c,'#eea2b3',3,p=>{p.moveTo(-55,-7);p.bezierCurveTo(-83,-32,-86,2,-69,-10);p.quadraticCurveTo(-67,-19,-77,-20);});
    for(let j=0;j<4;j++){const xx=-35+j*21;
      stroke(c,'#bd6c90',9,p=>{p.moveTo(xx,23);p.lineTo(xx+Math.sin(t*5+j)*9,43);});
      oval(c,'#5d4166',xx+Math.sin(t*5+j)*9,44,5.2,3.7);}
    oval(c,body,-6,0,57,34);oval(c,body,40,-9,30,27);
    poly(c,'#f2a4b4',[[26,-27],[26,-53],[47,-33]]);poly(c,'#c77598',[[29,-31],[29,-46],[41,-33]]);
    oval(c,'#f6afb9',62,-4,17,11);oval(c,'#995779',59,-4,2,2.5);oval(c,'#995779',68,-4,2,2.5);
    oval(c,'#342a4b',48,-18,2.5,3.4);oval(c,'#fff0d6',49,-19,.9,.9);
    stroke(c,'#8e4f78',1,p=>{p.moveTo(57,6);p.quadraticCurveTo(45,16,40,9);});
    if(empress){
      medal(c,9,26,1,Math.sin(t*2.7)*.12-.13);
      medal(c,28,30,2,Math.sin(t*2.7+.7)*.12+.14);
    }
    c.restore();
  }
  // Sample the same reflected path for the ball and its trail, so frame rate never changes a rebound.
  function ballAt(t,i){
    const f=wrap(t*(.18+i*.052)+i*.21,2),x=52+(1-Math.abs(1-f))*796;
    const a=wrap(t*(.63+i*.13)+i*.37,1);
    return [x,419-4*a*(1-a)*(105+i*38),Math.floor(t*(.63+i*.13)+i*.37)];
  }
  function galaxy(c,s,t){
    fill(c,'#10102a',0,0,900,540);
    for(let i=0;i<128;i++){
      const x=wrap(hash(i)*900-t*(2+hash(i+3)*17),900),y=hash(i+48)*540;
      oval(c,colors[i%3]+'aa',x,y,.6+hash(i+22)*1.45,.65);
    }
    for(let i=0;i<3;i++){
      const col=colors[wrap(Math.floor(t*.6)+i,3)],x=166+i*278,y=165+Math.sin(i*2+t*.25)*48;
      halo(c,col,x,y,155,.32+s.bass*.15);
      oval(c,grad(c,x-44,y-50,x+55,y+50,[[0,col],[1,'#252146']]),x,y,43+i*7,46+i*7);
      stroke(c,col+'bb',1.3,p=>p.ellipse(x,y,83+i*8,18,-.22,0,TAU));
    }
    for(let i=0;i<5;i++){
      const [x,y,b]=ballAt(t,i),col=colors[wrap(b+i,3)],r=6+i*.8;
      for(let j=11;j>0;j--){
        const [xx,yy]=ballAt(t-j*.046,i);
        oval(c,col+'33',xx,yy,r*(1-j/15),r*(1-j/15));
      }
      halo(c,col,x,y,40,s.mid*.42);oval(c,col,x,y,r,r);
      stroke(c,'#fff4d4',.9,p=>{p.moveTo(x-r*.5,y-r*.83);p.quadraticCurveTo(x+r*.6,y,x-r*.35,y+r*.87);});
    }
    for(let i=0;i<3;i++){
      const x=176+i*249+Math.sin(t*.8+i)*62,y=315+i*20+Math.sin(t*2+i*2)*(35+s.bass*18);
      pig(c,x,y,1.08+i*.1,i%2?-1:1,t,i);
    }
  }
  function trailer(c,s,t,m){
    fill(c,grad(c,0,0,0,540,[[0,'#1a1739'],[.55,'#1e3152'],[1,'#160e29']]),0,0,900,540);
    for(let i=0;i<86;i++)oval(c,'#fbe1aa80',hash(i)*900,hash(i+27)*315,.7+hash(i+93),.8);
    for(let x=-430;x<=1330;x+=114)stroke(c,'#5affcaa9',1,p=>{p.moveTo(450+(x-450)*.04,302);p.lineTo(x,540);});
    for(let i=0;i<18;i++){
      const f=wrap(i/18+t*.16,1),y=305+235*f*f;
      stroke(c,'#5affca8a',1,p=>{p.moveTo(0,y);p.lineTo(900,y);});
    }
    const x=214,y=302;
    poly(c,'#3a354edd',[[x-46,y],[x-46,119],[x-60,119],[x,39],[x+60,119],[x+46,119],[x+46,y]]);
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const xx=x-32+i*26,yy=137+j*26,col=colors[(j+i+Math.floor(t*.8))%3];
      poly(c,col+'a0',[[xx,yy],[xx+8,yy-9],[xx+17,yy],[xx+17,yy+19],[xx,yy+19]]);
    }
    for(let i=0;i<3;i++){
      const xx=480+i*126+Math.sin(t*.8+i)*15,yy=349+i*33;
      stroke(c,'#78ffcf',1.8,p=>{p.moveTo(xx-38,yy);p.lineTo(xx+34,yy);p.lineTo(xx+24,yy-18);p.lineTo(xx-26,yy-18);p.closePath();p.rect(xx-16,yy-33,32,15);p.moveTo(xx+2,yy-28);p.lineTo(xx-57,yy-38);});
    }
    for(let i=0;i<60;i++){
      const f=wrap(t*.26+hash(i+31),1),xx=x+Math.sin(i*2+t)*f*96,yy=279-f*250;
      halo(c,i%4?'#6cdebb':'#ffb56d',xx,yy,2+f*5,(1-f)*.5);
    }
    text(c,'A GREEN EMBER REMEMBERS THE STARS',450,495,14,m.ink,'monospace');
  }
  function blandingsStage(t){
    return t<3.3?'award':t<6.4?'prism':'orbit';
  }
  function blandings(c,s,t){
    const stage=blandingsStage(t), warp=ease((t-2.7)/2), orbit=ease((t-5.8)/1.8);
    const hue=(n,l=60,a=1)=>`hsla(${t*53+n},90%,${l}%,${a})`;
    fill(c,grad(c,0,0,900,540,[[0,'#29132e'],[.5,'#4c245b'],[1,'#170f32']]),0,0,900,540);
    if(orbit>0){c.save();c.globalAlpha*=orbit;galaxy(c,s,t);c.restore();}
    c.save();c.globalAlpha*=1-orbit;
    for(let i=0;i<13;i++){
      const x=i*76-36,w=warp*(17+s.mid*22)*Math.sin(t*1.7+i*.62);
      poly(c,i%2?hue(i*17,41,.16+warp*.33):'#b7669563',[[x,0],[x+33,0],[x+33+w,527],[x+w,527]]);
    }
    fill(c,'#402443',0,380,900,160);
    stroke(c,'#ffe0ae99',2,p=>p.ellipse(450,395,327,76,0,0,TAU));
    for(let i=0;i<31;i++){
      const x=88+i*24,y=382+Math.sin(i*.42+t*2)*warp*21;
      stroke(c,i%2?'#f7b984aa':'#ae7297b0',3,p=>{p.moveTo(x,y);p.lineTo(x,y+30);});
    }
    poly(c,grad(c,0,390,900,480,[[0,'#603552'],[.49,'#ab5878'],[1,'#482b53']]),[[332,377],[568,377],[710,540],[189,540]]);
    c.restore();
    if(warp>0)for(let band=0;band<19;band++){
      const r=31+band*14+Math.sin(t*1.7-band*.5)*(9+s.bass*13);
      stroke(c,hue(band*21,64,.28*warp),1+s.mid*2,p=>{
        for(let i=0;i<=72;i++){
          const a=i/72*TAU, rr=r*(1+Math.sin(a*5+t+band*.26)*.12);
          const x=450+Math.cos(a)*rr*(1.45+orbit*.44),y=289+Math.sin(a)*rr*.63;
          i?p.lineTo(x,y):p.moveTo(x,y);
        }
      });
    }
    const x=450+Math.sin(t*1.2)*warp*41,y=311+Math.sin(t*2.3)*warp*(25+s.bass*20),scale=1.79+.1*Math.sin(t*1.8)+warp*s.bass*.22;
    for(let j=0;j<4;j++)if(warp>.01){
      const a=j*TAU/4+t*.6, d=(30+j*18)*warp;
      c.save();c.globalAlpha*=warp*.23;
      halo(c,colors[j%3],x+Math.cos(a)*d,y+Math.sin(a)*d,145,.7);
      pig(c,x+Math.cos(a)*d,y+Math.sin(a)*d,scale*(.86-j*.07),1,t-j*.17,j,true);c.restore();
    }
    pig(c,x,y,scale,1,t,0,true);
    for(let i=0;i<18;i++){
      const phase=wrap(hash(i+30)+t*.38,1), xx=450+(hash(i+1)-.5)*(550+warp*238), yy=410-phase*(142+hash(i+20)*224);
      const color=stage==='award'?'#fce5b5':hue(i*39,73);
      c.save();c.globalAlpha*=Math.sin(phase*Math.PI)*(.47+warp*.3);
      stroke(c,color,1.3,p=>{p.moveTo(xx-3,yy);p.lineTo(xx+3,yy);p.moveTo(xx,yy-3);p.lineTo(xx,yy+3);});c.restore();
    }
    const ribbon=grad(c,142,0,758,0,[[0,'#27163400'],[.32,'#20122edc'],[.68,'#20122edc'],[1,'#27163400']]);
    fill(c,ribbon,142,89,616,71);text(c,'EMPRESS OF BLANDINGS',450,120,31,'#fff0d6');
    text(c,'DOUBLE SILVER MEDALLIST / FAT PIGS',450,144,14,'#f3d9fa','monospace');
  }
  function picture(c,s,m,t){
    if(s.form==='blandings'){blandings(c,s,t);return;}
    if(s.form==='overture'&&s.shot==='film'&&t>=9.6){
      const f=ease((t-9.6)/1);
      if(f<1)galaxy(c,s,t);
      c.save();c.globalAlpha=f;blandings(c,s,t-6.8);c.restore();return;
    }
    const f=s.form==='pigs'?1:ease((t-4)/1.25);
    if(f<1)trailer(c,s,t,m);
    if(f>0){c.save();c.globalAlpha*=f;galaxy(c,s,t);c.restore();}
  }
  function cinema(c,s,m,empty){
    fill(c,grad(c,0,0,900,540,[[0,'#422137'],[.47,'#27152a'],[1,'#170e22']]),0,0,900,540);
    for(let i=0;i<14;i++){const x=i*70;poly(c,i%2?'#481c37':'#512039',[[x,0],[x+32,0],[x+77,485],[x+18,455]]);}
    const progress=ease(s.local/s.span), scale=empty?mix(1.11,.7,progress):1.02+progress*.18;
    c.save();c.translate(450,234);c.scale(scale,scale);c.translate(-450,-234);
    fill(c,m.ink,183,77,534,310);fill(c,'#120e24',189,83,522,298);
    c.save();c.beginPath();c.rect(197,91,506,282);c.clip();c.translate(197,91);c.scale(506/900,282/540);
    picture(c,s,m,empty?8+s.local:s.local*.83);c.restore();c.restore();
    beam(c,s,63,75,663,131,330,empty?.54:.49);
    for(let row=0;row<3;row++)for(let i=0;i<10;i++){
      const x=44+i*91+(row%2)*33,y=396+row*56;
      if(!empty&&hash(i+row*13)>.32){
        oval(c,i%3?'#1a1428':'#342136',x,y-12,16+row*2,19+row*2);
        stroke(c,m.ink+'58',1,p=>p.arc(x,y-12,17+row*2,3.5,5.6));
      }
      shape(c,'#2d1730',p=>p.roundRect(x-35,y+1,73,72,17));
      stroke(c,m.ink+'51',.9,p=>p.roundRect(x-35,y+1,73,72,17));
    }
  }
  function draw(c,w,h,time,{form='overture',bass=0,mid=0,treble=0,showTitle=true}={}){
    const s=stateAt(time,form,{bass,mid,treble}),m=modes.find(m=>m.id===s.form);
    const portrait=h>w*1.12,unit=Math.min(w,h),scale=portrait?Math.min(w/550,h/750):Math.min(w/900,h/540);
    const pan=ease((s.local-1)/Math.max(1,s.span-3));
    const focus=portrait?(s.shot==='optics'?mix(319,609,pan):s.shot==='audience'?mix(340,556,pan):450):450;
    c.save();fill(c,grad(c,0,0,w,h,[[0,'#100d1c'],[.5,m.paper],[1,'#090a17']]),0,0,w,h);
    c.translate(w*.5-focus*scale,h*.52-270*scale);c.scale(scale,scale);
    c.save();c.beginPath();c.rect(0,0,900,540);c.clip();
    switch(s.shot){
      case 'booth':booth(c,s,m);break;
      case 'audience':audience(c,s,m);break;
      case 'optics':optics(c,s,m);break;
      case 'film':picture(c,s,m,s.local);break;
      default:cinema(c,s,m,s.shot==='empty');break;
    }
    const vignette=c.createRadialGradient(450,270,158,450,270,530);vignette.addColorStop(0,'#130a2000');vignette.addColorStop(1,'#100a19bf');
    fill(c,vignette,0,0,900,540);
    if(s.shutter>.001)fill(c,`rgba(15,9,23,${s.shutter*.92})`,0,0,900,540);
    c.restore();c.restore();
    if(showTitle){
      c.save();
      const size=Math.max(15,Math.min(30,unit*.044)),y=portrait?h*.16:Math.max(size+5,h*.073);
      const titleShade=grad(c,0,y-size-8,0,y+size*1.12,[[0,'#100d1c00'],[.65,'#100d1cd9'],[1,'#100d1c00']]);
      fill(c,titleShade,0,y-size-8,w,size*2.12+8);
      text(c,'THE PROJECTIONIST',w/2,y,size,'#ffe6c1');
      text(c,m.name,w/2,y+size*.7,Math.max(10,size*.48),m.ink);
      text(c,labels[s.shot],w/2,portrait?h*.84:h-unit*.025,Math.max(9,Math.min(14,unit*.02)),m.ink,'monospace');
      c.restore();
    }
    return s;
  }
  return {forms,recipes,stateAt,ballAt,blandingsStage,draw};
})();
