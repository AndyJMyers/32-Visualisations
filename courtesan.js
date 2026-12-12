window.Courtesan = (() => {
  const forms=[['gauze','Through the Gossamer'],['velvet','Velvet, Almost'],['mirror','The Unfaithful Mirror'],['silk','The Silk Interval'],['rain','Last Train, No Kiss'],['dawn','Morning Without You']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:.6,insanity:.3}));
  const palettes={
    gauze:{back:'#281c30',wall:'#87526c',light:'#f6c6b5',gold:'#e9c88f',dress:'#b34b6e',deep:'#512c50',skin:['#f5d1b3','#d79b8a','#a56670'],hair:'#492639',eyes:'#6a9c97'},
    velvet:{back:'#061a20',wall:'#254b4d',light:'#d4e5ac',gold:'#d5b97b',dress:'#152b30',deep:'#07171f',skin:['#e4b28e','#bf8165','#794b4d'],hair:'#171a24',eyes:'#8eb3a0'},
    mirror:{back:'#0c1530',wall:'#34436f',light:'#bddeef',gold:'#c3cfde',dress:'#587daf',deep:'#1d335b',skin:['#eed1b8','#c6a194','#806977'],hair:'#a65d42',eyes:'#7f9aa4'},
    silk:{back:'#302030',wall:'#815847',light:'#f3d9aa',gold:'#e1bc78',dress:'#a35253',deep:'#4d263e',skin:['#eec8a2','#c68d75','#895366'],hair:'#bea178',eyes:'#849998'},
    rain:{back:'#0a1028',wall:'#243651',light:'#aec8e4',gold:'#b7bed6',dress:'#663051',deep:'#291e3c',skin:['#dfbda5','#b1847c','#6d536a'],hair:'#201f35',eyes:'#91a5a8'},
    dawn:{back:'#dcded6',wall:'#b5cac5',light:'#fff1d2',gold:'#b19962',dress:'#e6d9bb',deep:'#8faeaa',skin:['#e5bf9e','#bc8c75','#866b69'],hair:'#65504b',eyes:'#648c88'}
  };
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);},hash=n=>{const x=Math.sin(n*127.1+23.8)*43758.5453;return x-Math.floor(x);};
  const windowAt=(x,a,b,c,d)=>ease((x-a)/(b-a))*(1-ease((x-c)/(d-c)));
  function viewAt(time){const t=Math.max(0,time/1000),local=t%22,index=Math.floor(t/22)%3;return{index,next:(index+1)%3,blend:ease((local-18)/4),local};}
  function stateAt(time,form='gauze',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),v=viewAt(time),phase=v.local,reach=windowAt(phase,2,7,10,17)*.9;
    return{t,phase,form:palettes[form]?form:'gauze',view:v.index,next:v.next,blend:v.blend,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),reach,gap:31+24*(1-reach),
      glance:Math.sin(t*.32)*.45+windowAt(phase,4,7,11,15)*.45,smile:windowAt(phase,1,6,9,16),pout:windowAt(phase,9,11,13,16),
      blink:(t%4.9<.13||phase>12&&t%2.7<.1)?.08:1,reveal:.15+.8*windowAt(phase,2,7,11,19),lipstick:windowAt(phase,3,6,10,14),withdraw:ease((phase-11)/7)*(1-ease((phase-20)/2))};
  }
  function oval(c,fill,x,y,rx,ry,angle=0){c.beginPath();c.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),angle,0,tau);c.fillStyle=fill;c.fill();}
  function line(c,points,col,width=1){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function shape(c,start,curves,fill){c.beginPath();c.moveTo(...start);curves.forEach(a=>c.bezierCurveTo(...a));c.closePath();c.fillStyle=fill;c.fill();}
  function glow(c,x,y,r,col,alpha){c.save();c.globalAlpha*=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
  function gradient(c,p,x0=-60,y0=-200,x1=75,y1=100){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,p.skin[2]);g.addColorStop(.38,p.skin[0]);g.addColorStop(.68,p.skin[1]);g.addColorStop(1,p.skin[2]);return g;}
  function hand(c,x,y,angle,p,s,gloved=false,open=false){
    c.save();c.translate(x,y);c.rotate(angle);const fill=gloved?p.deep:gradient(c,p,-9,-18,14,10);
    oval(c,fill,0,0,8,15,-.1);
    for(let j=0;j<4;j++){
      const xx=-5+j*3.4,length=17-Math.abs(j-1.3)*2.5,spread=open?(j-1.5)*3:0;
      line(c,[[xx,-6],[xx+spread*.5,-15],[xx+spread,-length-5]],fill,2.7);
      line(c,[[xx+spread-.7,-length-4],[xx+spread+.5,-length-6]],'#a33655',1.6);
    }
    line(c,[[-5,4],[-12,-2],[-13,-10]],fill,4);
    c.save();c.globalAlpha*=.5;line(c,[[3,5],[2,-7]],p.light,.65);c.restore();
    if(gloved){line(c,[[-9,12],[8,12]],p.gold,1);oval(c,p.gold,0,13,1.3,1.5);}
    c.restore();
  }
  function head(c,s,p){
    c.save();c.translate(Math.sin(s.t*.43)*(3+s.mid*2),-248+Math.sin(s.t*1.3)*(1+s.bass*1.8));c.rotate(-.07+Math.sin(s.t*.57)*.065+s.withdraw*.1-s.reach*.035);
    const turn=Math.sin(s.t*.22)*.28+s.withdraw*.22,off=turn*12;
    shape(c,[-43,-31],[[-52,-91,30,-101,49,-49],[67,-3,44,58,43,91],[23,80,-25,88,-48,66],[-39,34,-55,4,-43,-31]],p.hair);
    const skin=gradient(c,p,-38,-30,42,38);
    shape(c,[-34,-38],[[-24,-69,24,-70,36,-39],[44,-11,32,28,12,43],[2,50,-8,49,-21,38],[-36,22,-42,-13,-34,-38]],skin);
    c.save();c.globalAlpha*=.14;oval(c,'#d1496f',-21,11,14,7,-.2);oval(c,'#da6480',23,10,11,6,.2);c.restore();
    shape(c,[-41,-16],[[-45,-71,-6,-89,28,-65],[48,-56,51,-34,35,-20],[28,-34,18,-41,10,-40],[-8,-24,-27,-37,-41,-16]],p.hair);
    for(let j=0;j<9;j++){
      c.beginPath();c.moveTo(-39+j*8,-37-Math.sin(j*.5)*15);c.bezierCurveTo(-52+j*10,-77,14+j*4,-83,41,-37+j*3);c.strokeStyle=p.gold+'55';c.lineWidth=.8;c.stroke();
    }
    for(const side of[-1,1]){
      const x=side*16+off*.4,y=-12+side*turn*4,width=9.7*(1-side*turn*.3),open=s.blink;
      if(open>.2){
        oval(c,'#eee4d9',x,y,width,3.8*open,-side*.08);oval(c,p.eyes,x+s.glance*2.7,y,3.5,3.6*open);oval(c,'#171c2b',x+s.glance*2.7,y,1.8,3.1*open);oval(c,'#fff5df',x+s.glance*2.7-1,y-1,1,1);
      }
      c.beginPath();c.moveTo(x-width,y);c.quadraticCurveTo(x,y-6*open,x+width,y-.6);c.strokeStyle='#302333';c.lineWidth=1.9;c.stroke();
      for(let j=0;j<4;j++)line(c,[[x+side*(4+j*1.6),y-1],[x+side*(6+j*2),y-5-j%2*2]],'#302333',.8);
      c.beginPath();c.moveTo(x-width,y-13);c.quadraticCurveTo(x,y-18-s.smile*2,x+width,y-12);c.strokeStyle=p.hair;c.lineWidth=2;c.stroke();
      oval(c,p.gold,side*36,9,2,3);oval(c,p.gold,side*37+Math.sin(s.t*1.7)*1.3,24,2.5,11,side*.08);
      oval(c,p.light,side*37,31,1.6,3.6);
    }
    c.beginPath();c.moveTo(2+off*.3,-8);c.quadraticCurveTo(1+off,4,7+off,7);c.quadraticCurveTo(3+off,11,-1+off*.4,8);c.strokeStyle=p.skin[2];c.lineWidth=.9;c.stroke();
    const mw=11-s.pout*4,smile=s.smile*2;
    shape(c,[-mw,24],[[ -5,20, -3,22,0,21],[4,19,6,21,mw,23],[6,29+smile,-5,31+smile,-mw,24]],'#a82b50');
    c.beginPath();c.moveTo(-mw+2,24);c.quadraticCurveTo(0,26+smile,mw-1,23.5);c.strokeStyle='#6d2643';c.lineWidth=.8;c.stroke();
    line(c,[[-3,28],[3,28]],'#f7b0b9',.7);oval(c,'#6d4550',-26,15,.9,.9);
    c.save();c.globalAlpha*=.32;line(c,[[-13,39],[3,42]],p.light,1);c.restore();
    c.restore();
  }
  function leg(c,points,p,s,side){
    const g=gradient(c,p,-50,120,110,350);
    c.beginPath();c.moveTo(...points[0]);c.quadraticCurveTo(...points[1],...points[2]);c.strokeStyle=g;c.lineWidth=29;c.lineCap='round';c.stroke();
    c.save();c.globalAlpha*=.83;c.beginPath();c.moveTo(...points[0]);c.quadraticCurveTo(...points[1],...points[2]);c.strokeStyle='#191a2d';c.lineWidth=28;c.stroke();c.restore();
    const [a,k,b]=points;line(c,[[a[0]+side*5,a[1]+4],[k[0]+side*2,k[1]],[b[0]+side*3,b[1]-8]],p.gold+'66',.8);
    oval(c,p.deep,b[0]+10,b[1]+5,25,8,-.12);line(c,[[b[0]-7,b[1]+5],[b[0]-7,b[1]+22]],p.deep,4);line(c,[[b[0]+3,b[1]+1],[b[0]+26,b[1]+1]],p.gold,.8);
  }
  function chair(c,p){
    c.save();c.fillStyle=p.deep;c.strokeStyle=p.gold;c.lineWidth=3;c.beginPath();c.roundRect(-115,-90,230,260,55);c.fill();c.stroke();
    oval(c,p.dress,0,170,137,28);for(const side of[-1,1])line(c,[[side*99,180],[side*121,368]],p.gold,4);c.restore();
  }
  function woman(c,s,p,{seated=false,reflection=false}={}){
    c.save();c.translate(Math.sin(s.t*.35)*(3+s.bass*4),Math.cos(s.t*.9)*(.8+s.bass*2));c.rotate(Math.sin(s.t*.7)*(.006+s.mid*.009));
    if(reflection)c.scale(-1,1);
    const feet=seated?[[[-15,100],[146,141],[71,331]],[[23,98],[162,152],[120+Math.sin(s.t*1.2)*(2+s.bass*5),335]]]:[[[-28,84],[-43,250],[-55,410]],[[28,84],[18,247],[42+Math.sin(s.t*.7)*3,410]]];
    leg(c,feet[0],p,s,-1);leg(c,feet[1],p,s,1);
    const skin=gradient(c,p);
    shape(c,[-20,-221],[[-18,-197,-27,-179,-67,-166],[-92,-157,-75,-129,-45,-130],[-15,-151,18,-151,42,-130],[87,-124,95,-154,67,-167],[28,-179,23,-201,22,-221]],skin);
    const dress=c.createLinearGradient(-70,40,90,-120);dress.addColorStop(0,p.deep);dress.addColorStop(.4,p.dress);dress.addColorStop(.58,p.light);dress.addColorStop(.66,p.dress);dress.addColorStop(1,p.deep);
    shape(c,[-61,-154],[[-41,-142,-29,-162,-8,-143],[1,-133,19,-158,53,-151],[68,-126,42,-93,38,-55],[39,-27,66,8,73,56],[88,105,66,156,seated?93:106,seated?179:213],[22,213,-57,194,-97,170],[-76,105,-69,70,-71,50],[-63,6,-36,-30,-38,-60],[-42,-94,-69,-119,-61,-154]],dress);
    for(let j=0;j<7;j++){
      c.beginPath();c.moveTo((j-3)*9,-57);c.bezierCurveTo((j-3)*11,10,(j-3)*19,91,(j-3)*26,seated?164:184);c.strokeStyle=p.gold+'55';c.lineWidth=.7;c.stroke();
    }
    line(c,[[-53,-151],[-61,-171]],p.dress,3);line(c,[[49,-151],[61,-170]],p.dress,3);
    // Opaque silk remains beneath the translucent outer fabric.
    c.save();c.globalAlpha*=.13;shape(c,[-60,-130],[[-85,-22,-76,82,-104,186],[-18,226,52,224,112,204],[69,89,82,-17,53,-133],[27,-106,-28,-106,-60,-130]],p.light);c.restore();
    const offer=[117+s.reach*29,-48-s.reach*66],makeup=s.form==='mirror'?(s.view===1?1-s.blend:s.next===1?s.blend:0):0;
    const rest=s.form==='velvet'?[54,-187+s.reveal*20]:[-66-Math.sin(s.t*.8)*7,-17];
    const lip=[35-s.lipstick*19,-140-s.lipstick*40],left=rest.map((n,j)=>mix(n,lip[j],makeup));
    const arm=(side,end)=>{
      const shoulder=[side*72,-153],elbow=side<0?[side*91,-91]:[107,-91];
      c.beginPath();c.moveTo(...shoulder);c.quadraticCurveTo(...elbow,...end);c.strokeStyle=skin;c.lineWidth=13;c.lineCap='round';c.stroke();hand(c,...end,side<0?-.3:.4,p,s,s.form==='velvet'||s.form==='rain',side>0);
    };
    head(c,s,p);arm(-1,left);arm(1,offer);
    line(c,[[-20,-181],[0,-174],[24,-184]],p.gold,1.2);oval(c,p.gold,0,-169,3.5,5);
    if(makeup){c.save();c.globalAlpha*=makeup;c.translate(...left);c.rotate(-.18);c.fillStyle=p.gold;c.fillRect(-3,-34,6,18);shape(c,[-3,-34],[[-3,-44,3,-47,3,-38],[3,-34,-1,-34,-3,-34]],'#ae2850');c.restore();}
    if(s.form==='velvet')fan(c,left[0]-5,left[1]-35,74,s,p);
    c.restore();
  }
  function fan(c,x,y,size,s,p){
    c.save();c.translate(x,y);c.rotate(-.3+Math.sin(s.t*1.5)*(.025+s.treble*.04));const spread=.55+s.reveal*.65;
    c.beginPath();c.moveTo(0,0);c.arc(0,0,size,-Math.PI/2-spread,-Math.PI/2+spread);c.closePath();c.fillStyle=p.dress;c.fill();
    for(let j=0;j<=16;j++){const a=-Math.PI/2-spread+j*spread/8;line(c,[[0,0],[Math.cos(a)*size,Math.sin(a)*size]],p.gold,.65);oval(c,p.gold,Math.cos(a)*size*.88,Math.sin(a)*size*.88,1.3,1.8);}
    c.restore();
  }
  function curtains(c,w,h,s,p,foreground=false){
    const u=Math.min(w,h),count=foreground?2:4;
    for(let j=0;j<count;j++){
      c.save();c.globalAlpha*=foreground?.13:.11;
      const x=w*(j/(count-1))+(foreground?Math.sin(s.t*.27+j)*u*.2:Math.sin(s.t*.2+j)*u*.08),width=u*(foreground?.32:.22);
      const g=c.createLinearGradient(x-width,0,x+width,0);g.addColorStop(0,p.light+'00');g.addColorStop(.45,p.light);g.addColorStop(.6,p.dress);g.addColorStop(1,p.light+'00');
      c.beginPath();c.moveTo(x-width,-h*.1);c.bezierCurveTo(x+Math.sin(s.t*.7+j)*u*.15,h*.25,x-width,h*.75,x-width*.2,h*1.1);c.lineTo(x+width,h*1.1);c.bezierCurveTo(x+width*.5,h*.65,x+width*1.4,h*.3,x+width,-h*.1);c.closePath();c.fillStyle=g;c.fill();c.restore();
    }
  }
  function backdrop(c,w,h,s,p){
    const u=Math.min(w,h),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,p.back);g.addColorStop(.58,p.wall);g.addColorStop(1,p.back);c.fillStyle=g;c.fillRect(0,0,w,h);
    glow(c,w*.61,h*.32,u*.5,p.light,.12+s.bass*.04);
    c.save();c.globalAlpha*=.28;
    if(s.form==='velvet'){
      for(let j=0;j<9;j++){const x=w*.5+(j-4)*u*.13;c.beginPath();c.moveTo(x,h*.85);c.lineTo(w*.5+(j-4)*u*.2,h*.2);c.lineTo(w*.5,h*.05);c.strokeStyle=p.gold;c.lineWidth=1;c.stroke();}
      oval(c,p.light,w*.5,h*.28,u*.17,u*.17);c.fillStyle=p.back;c.fillRect(0,h*.36,w,h*.64);
    }else if(s.form==='mirror'){
      for(let j=0;j<6;j++){const ww=w*(.78-j*.095),hh=h*(.85-j*.08);c.strokeStyle=p.gold;c.lineWidth=j?1:3;c.strokeRect((w-ww)*.5,h*.08+j*h*.035,ww,hh);}
    }else if(s.form==='rain'){
      for(let j=0;j<26;j++){const x=j/26*w,y=h*(.35+hash(j+17)*.24);c.fillStyle=j%3?p.gold:p.dress;c.fillRect(x,y,u*.015,u*(.08+hash(j)*.25));}
      for(let j=0;j<6;j++)line(c,[[j*w/5,0],[j*w/5,h]],p.gold,2);
      const train=((s.t*.035)%1)*w*2-w*.5;c.fillStyle=p.light;c.fillRect(train,h*.52,w*.52,h*.08);
    }else{
      for(let j=0;j<5;j++){
        const x=(j-.5)*w/4,ww=w*.2;c.beginPath();c.moveTo(x,h*.8);c.lineTo(x,h*.24);c.bezierCurveTo(x,h*.06,x+ww,h*.06,x+ww,h*.24);c.lineTo(x+ww,h*.8);c.strokeStyle=p.gold;c.lineWidth=2;c.stroke();
      }
      if(s.form==='dawn'){line(c,[[0,h*.7],[w,h*.7]],p.gold,3);for(let j=0;j<18;j++)line(c,[[j*w/17,h*.7],[j*w/17,h]],p.gold,2);}
    }
    line(c,[[0,h*.82],[w,h*.82]],p.gold,1);c.restore();
    curtains(c,w,h,s,p);
    for(let j=0;j<60;j++){
      const x=(hash(j+23)*w+Math.sin(s.t*.1+j)*u*.025+w)%w,y=(hash(j+47)*h-s.t*(2+hash(j)*6)+h*100)%h;
      c.save();c.globalAlpha*=.08+hash(j+8)*(.15+s.treble*.17);oval(c,p.light,x,y,.7+hash(j)*1.2,.7+hash(j)*1.2);c.restore();
    }
  }
  const cameras={
    gauze:[[0,15,.8],[0,-246,2.5],[112,-107,2.1]],velvet:[[30,-5,.9],[0,-244,2.35],[5,-190,1.35]],
    mirror:[[0,5,.82],[4,-245,2.55],[0,-227,1.7]],silk:[[25,10,.88],[98,268,1.75],[0,-235,2.3]],
    rain:[[0,0,.8],[0,-248,2.4],[128,-92,2.05]],dawn:[[0,15,.82],[0,-240,2.3],[0,-200,1.35]]
  };
  function cameraAt(s){const a=cameras[s.form][s.view],b=cameras[s.form][s.next];return a.map((v,j)=>mix(v,b[j],s.blend));}
  function drawing(c,w,h,s,p){
    const [fx,fy,zoom]=cameraAt(s),portrait=h>w*1.15,unit=Math.min(w/(portrait?460:1100),h/(portrait?1000:890)),scale=unit*zoom;
    c.save();c.translate(w*.5-fx*scale,h*.48-fy*scale);c.scale(scale,scale);
    const seated=s.form==='velvet'||s.form==='silk';
    if(seated){c.save();c.translate(0,0);chair(c,p);c.restore();}
    glow(c,0,215,280,p.gold,.1);
    if(s.form==='mirror'){
      c.save();c.translate(180,-10);c.scale(.75,.91);c.globalAlpha*=.26;woman(c,{...s,glance:-s.glance,withdraw:1-s.withdraw},p,{reflection:true});c.restore();
      line(c,[[108,-340],[108,390]],p.gold,4);line(c,[[117,-340],[117,390]],p.light,.6);
    }
    c.save();if(s.form==='dawn'&&s.view===2)c.globalAlpha*=1-s.withdraw*.9;
    if(s.form==='rain')c.translate(-s.withdraw*95,0);
    woman(c,s,p,{seated});c.restore();
    if(s.form==='gauze'||s.form==='rain'){
      if(s.view===2||s.next===2&&s.blend>.1){
        const alpha=s.view===2?1-s.blend:s.blend;c.save();c.globalAlpha*=alpha*.55;
        const target=[117+s.reach*29,-48-s.reach*66],other=[target[0]+s.gap,target[1]+8];
        line(c,[[other[0]+140,other[1]+100],[other[0]+46,other[1]+32],other],p.gold,9);hand(c,...other,-.7,p,s,true,true);c.restore();
      }
    }
    if(s.form==='gauze'){
      const y=-290+s.reveal*110;c.save();c.globalAlpha*=.22;
      shape(c,[-160,y],[[-80,y-34,70,y+31,160,y-20],[112,y+44,-78,y+18,-160,y+35],[-170,y+8,-170,y+8,-160,y]],p.light);c.restore();
      for(let j=0;j<7;j++){c.beginPath();c.moveTo(-160,y+j*4);c.bezierCurveTo(-70,y-30+j*4,75,y+30+j*4,160,y-20+j*4);c.strokeStyle=p.light+'33';c.lineWidth=.5;c.stroke();}
    }
    // The tiny vanity anchors the recurring lipstick detail in the room.
    oval(c,p.deep,-125,218,58,12);line(c,[[-125,222],[-125,409]],p.gold,3);oval(c,p.gold,-125,410,43,5);
    line(c,[[-177,217],[-74,217]],p.gold,1);
    c.save();c.translate(-132,180);c.rotate(-.15+Math.sin(s.t*.3)*.035);c.fillStyle=p.gold;c.fillRect(-9,-12,18,47);c.fillStyle='#9e3150';c.fillRect(-8,-27,16,15);c.fillStyle=p.deep;c.fillRect(23,11,19,28);c.restore();
    c.restore();
  }
  function draw(c,w,h,time,{form='gauze',bass=0,mid=0,treble=0,showTitle=true}={}){
    const s=stateAt(time,form,{bass,mid,treble}),p=palettes[s.form],u=Math.min(w,h);
    c.save();backdrop(c,w,h,s,p);drawing(c,w,h,s,p);curtains(c,w,h,s,p,true);
    if(s.form==='rain'){
      for(let j=0;j<100;j++){
        const x=hash(j+715)*w,y=(hash(j+251)*h+s.t*(7+hash(j)*24))%h;c.save();c.globalAlpha*=.12+hash(j+7)*.15;line(c,[[x,y],[x-1,y+5+hash(j)*8]],p.light,.7);c.restore();
      }
    }
    const vignette=c.createRadialGradient(w*.5,h*.48,u*.23,w*.5,h*.48,Math.max(w,h)*.69);vignette.addColorStop(0,p.back+'00');vignette.addColorStop(1,p.back+'cc');c.fillStyle=vignette;c.fillRect(0,0,w,h);
    if(showTitle){
      c.textAlign='center';c.fillStyle=s.form==='dawn'?'#514c59':'#f1d8ce';c.font=`${Math.max(15,Math.min(26,w*.038))}px Georgia, serif`;c.fillText('COURTESAN SANS CARESS',w*.5,u*.05+12);
      c.save();c.globalAlpha*=.65;c.font=`italic ${Math.max(10,Math.min(14,w*.025))}px Georgia, serif`;c.fillText(forms.find(([id])=>id===s.form)[1],w*.5,u*.05+34);c.restore();
    }
    c.restore();return{...s,scene:s.form,pose:s.view};
  }
  return{forms,recipes,stateAt,viewAt,cameraAt,draw};
})();
