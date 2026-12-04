window.PunchJudy = (() => {
  const forms=[['seaside','Seaside Anarchy'],['gaslight','A Respectable Afternoon'],['sausages','The Sausage Question'],['gallows','A Demonstration of the Drop'],['inferno','The Devil Gets His Due']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:1,insanity:.5}));
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const palettes={seaside:['#a4d5e0','#e8d0a2','#ba3746','#f4e3ba','#224b63'],gaslight:['#36314b','#96858a','#62406e','#e1b870','#251c39'],sausages:['#9fc9b4','#d8be85','#298c85','#f3d09a','#263d48'],gallows:['#9eacb8','#b6ad98','#313d5b','#d5d3c3','#1c2938'],inferno:['#492951','#8c5657','#9c344c','#e7b45b','#291934']};
  const orders={seaside:['domestic','baby','sausages','law','gallows','devil'],gaslight:['law','domestic','baby','gallows','sausages','devil'],sausages:['sausages','baby','domestic','law','devil','gallows'],gallows:['gallows','law','domestic','sausages','baby','devil'],inferno:['devil','sausages','law','gallows','domestic','baby']};
  const hash=n=>{const f=Math.sin(n*127.1+16.7)*43758.54;return f-Math.floor(f);};
  function oval(c,x,y,rx,ry,col,a=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,tau);c.fillStyle=col;c.fill();}
  function line(c,pts,col,width=1){c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function text(c,str,x,y,size,col,align='center'){c.save();c.font=`bold ${size}px Georgia, serif`;c.textAlign=align;c.fillStyle=col;c.strokeStyle='#25313b';c.lineWidth=Math.max(.7,size*.08);c.strokeText(str,x,y);c.fillText(str,x,y);c.restore();}
  function stateAt(time,form='seaside',{bass=0,mid=0,treble=0}={}){
    form=palettes[form]?form:'seaside';const t=Math.max(0,time/1000),actIndex=Math.floor(t/18)%6,age=t%18,beat=(age-3)%3.2;
    const hit=age>3&&age<13.2?ease(beat/.3)*(1-ease((beat-.5)/.35)):0;
    const recoil=age>3&&age<14?ease((beat-.35)/.12)*(1-ease((beat-1.6)/.7)):0;
    return{t,form,act:orders[form][actIndex],actIndex,age,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),hit,recoil,
      zoom:1+1.65*ease((age-1)/2.5)*(1-ease((age-14.5)/2.5)),
      defeated:ease((age-12.8)/.8),retaliation:Math.floor(Math.max(0,age-3)/3.2)%2===1,
      drop:ease((age-9)/.3),jaw:.2+.8*(.5+.5*Math.sin(t*2.7)),
      cheer:age>13.7&&age<16.8};
  }
  function impact(c,x,y,r,s,p){
    for(let j=0;j<9;j++){const a=j*2.399+s.t*.5,rr=r*(.5+hash(j)*.7);line(c,[[x+Math.cos(a)*rr*.5,y+Math.sin(a)*rr*.5],[x+Math.cos(a)*rr,y+Math.sin(a)*rr]],j%2?p[3]:'#e9a057',1.5);}
    text(c,['THWACK!','BONK!','CLONK!'][Math.floor(s.age/3.2)%3],x,y-r*.8,r*.4,p[3]);
  }
  function puppet(c,x,y,size,s,kind='punch',dir=1,lean=0,attack=0){
    const punch=kind==='punch',judy=kind==='judy',police=kind==='police',devil=kind==='devil';
    const cloth=punch?'#cc4049':judy?'#438baf':police?'#284564':devil?'#a84859':'#73604f',skin=devil?'#d56864':'#d7ad82';
    c.save();c.translate(x,y);c.scale(size*dir,size);c.rotate(lean);const bob=Math.sin(s.t*2.2+kind.length)*2*(1+s.mid);
    c.translate(0,bob);c.beginPath();c.moveTo(-26,12);c.bezierCurveTo(-40,-20,-15,-46,0,-43);c.bezierCurveTo(22,-45,35,-20,28,12);c.closePath();c.fillStyle=cloth;c.fill();
    if(punch){oval(c,-16,-7,15,32,cloth,-.45);for(let j=0;j<3;j++)oval(c,6,-29+j*12,2.5,2.5,'#e5bf74');}
    if(devil){c.beginPath();c.moveTo(-23,-4);c.bezierCurveTo(-70,20,-72,-40,-49,-20+Math.sin(s.t*(2+s.bass))*10);c.strokeStyle=cloth;c.lineWidth=4;c.stroke();}
    // Glove-puppet arms pivot from the shoulders rather than stretching from the face.
    const armAngle=-.6+attack*1.1;
    c.save();c.translate(20,-26);c.rotate(armAngle);line(c,[[0,0],[24,4],[32,-2]],cloth,10);oval(c,33,-2,7,6,skin);
    if(punch||police||judy){line(c,[[30,-2],[38,-62]],judy?'#646b6b':'#c3a26b',judy?5:6);if(judy)oval(c,39,-60,14,9,'#667579',-.1);}
    if(devil){line(c,[[33,0],[40,-65]],'#c5ac74',3);line(c,[[31,-62],[40,-76],[49,-62]],'#c5ac74',2);}c.restore();
    line(c,[[-21,-25],[-31,-8],[-22,-1]],cloth,10);oval(c,-22,-1,6,6,skin);
    for(let j=0;j<6;j++)oval(c,-20+j*8,-41,6,5,'#e7d8b8');
    c.save();c.translate(4,-66);c.rotate(Math.sin(s.t*.8+kind.length)*.07);
    oval(c,0,0,22,25,skin);oval(c,20,1,punch?21:devil?13:10,7,skin,punch?-.25:0);oval(c,11,21,punch?16:12,8,skin,.18);
    oval(c,-19,0,7,9,skin);
    const blink=(s.t+kind.length*.7)%5.1>4.91?.12:1;
    oval(c,11,-7,5,5*blink,'#f2e7cb');oval(c,13,-7,2,3*blink,'#24353c');line(c,[[6,-15],[17,-16]],'#51463d',2);
    line(c,[[10,11],[22,9],[27,5]],'#7d4441',2);oval(c,13,9,3+Math.sin(s.t*5)*1.5,1.5+s.treble*2,'#8e4845');
    if(punch){c.beginPath();c.moveTo(-25,-14);c.lineTo(-4,-68);c.quadraticCurveTo(27,-60,24,-32);c.lineTo(28,-18);c.closePath();c.fillStyle=cloth;c.fill();line(c,[[-16,-24],[19,-27]],'#e5ba6b',5);oval(c,25,-36,5,5,'#e5ba6b');}
    else if(judy){for(let j=0;j<9;j++)oval(c,-16+j*4,-23+Math.sin(j*.6)*4,7,8,'#e9dfc3');oval(c,-17,12,11,14,'#438baf');}
    else if(police){oval(c,-1,-25,25,15,cloth);rect(c,-20,-27,39,12,cloth);oval(c,2,-31,5,6,'#ddc47b');line(c,[[-26,-14],[24,-14]],'#152d48',5);line(c,[[0,-42],[0,-39]],'#ddc47b',5);}
    else if(devil){for(const side of [-1,1]){c.beginPath();c.moveTo(side*13,-20);c.lineTo(side*25,-43);c.lineTo(side*24,-12);c.closePath();c.fillStyle='#ded0aa';c.fill();}line(c,[[-7,-1],[0,9]],'#643444',2);}
    else{rect(c,-22,-31,38,12,'#423d3d');line(c,[[-29,-19],[26,-19]],'#423d3d',5);}
    c.restore();c.restore();
  }
  function baby(c,x,y,r,s){
    c.save();c.translate(x,y);c.rotate(Math.sin(s.t*2)*.12);oval(c,0,0,r*.55,r,'#e8d6b3');oval(c,0,-r*.65,r*.5,r*.45,'#d7ae88');oval(c,-r*.15,-r*.7,r*.06,r*.06,'#514c46');oval(c,r*.15,-r*.7,r*.06,r*.06,'#514c46');oval(c,0,-r*.47,r*.09,r*.12,'#9b6157');
    for(let j=0;j<3;j++)line(c,[[-r*.4,-r*.1+j*r*.25],[r*.4,r*.05+j*r*.25]],'#bb9c91',1);c.restore();
  }
  function sausages(c,x,y,r,s,count=6){
    for(let j=0;j<count;j++){const xx=x+j*r*1.8,yy=y+Math.sin(s.t*1.7+j*.7)*r*.35;oval(c,xx,yy,r,r*.44,'#be7658',Math.sin(j+s.t)*.13);line(c,[[xx+r,yy],[xx+r*1.3,yy]],'#e1b082',1);}
  }
  function crocodile(c,x,y,size,s,p){
    c.save();c.translate(x,y);c.scale(size,size);const jaw=s.jaw;
    oval(c,-20,6,57,20,'#46876f');oval(c,30,0,48,13,'#5b9b77');
    c.save();c.translate(-1,9);c.rotate(jaw*.38);oval(c,41,0,43,9,'#679c79');for(let j=0;j<8;j++){c.beginPath();c.moveTo(7+j*9,-3);c.lineTo(11+j*9,-13);c.lineTo(15+j*9,-3);c.fillStyle='#efe2b9';c.fill();}c.restore();
    for(let j=0;j<8;j++){c.beginPath();c.moveTo(2+j*9,8);c.lineTo(6+j*9,17);c.lineTo(10+j*9,8);c.fillStyle='#efe2b9';c.fill();}
    oval(c,3,-14,10,12,'#5b9b77');oval(c,6,-16,5,5,'#e3ce82');oval(c,7,-16,2,4,'#243d3c');
    for(let j=0;j<5;j++)line(c,[[-67+j*14,-6],[-60+j*14,-16],[-52+j*14,-5]],'#3c755f',3);c.restore();
  }
  function audience(c,w,h,top,s,p){
    const u=Math.min(w,h);
    for(let row=0;row<3;row++)for(let j=0;j<11;j++){
      const child=row===0,x=w*((j+.35+row*.18)/11),y=top+row*u*.07+Math.sin(s.t*1.2+j)*u*.0015,r=u*(child?.014:.019),grey=row===2;
      const bounce=(s.cheer?.012:s.bass*.004)*u*Math.max(0,Math.sin(s.t*3+j));
      oval(c,x,y+r*2-bounce,r*1.15,r*1.7,['#665c7b','#8b675c','#62878b','#ab8057'][j%4]);oval(c,x,y-bounce,r,r*1.15,['#d0a680','#b78164','#e1b593'][j%3]);
      if(grey){oval(c,x,y-r*.5-bounce,r*1.05,r*.6,'#b7b7b3');if(j%2)line(c,[[x-r*.7,y-bounce],[x+r*.7,y-bounce]],'#6b686a',1);}
      else oval(c,x,y-r*.7-bounce,r*.95,r*.45,j%2?'#6c5345':'#b59a68');
      for(const side of [-1,1]){
        const clap=s.cheer?Math.sin(s.t*(5+s.mid*2)+j)*r*.4:Math.sin(s.t*2+j)*r*.15;
        line(c,[[x+side*r,y+r*2-bounce],[x+side*(r*.4+clap),y+r*(s.cheer?.9:2.5)-bounce]],'#c69b7a',Math.max(2,r*.3));
      }
    }
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h),t=s.t;
    const bw=w*(h>w?.79:.58),bh=Math.min(u*.69,h*.76),bx=(w-bw)/2,by=h*.42-bh*.42,wx=bx+bw*.12,wy=by+bh*.24,ww=bw*.76,wh=bh*.33,stage=wy+wh;
    c.save();c.fillStyle=p[0];c.fillRect(0,0,w,h);
    const zoom=s.zoom;c.translate(w*.5,h*.45);c.scale(zoom,zoom);c.translate(-w*.5,-(wy+wh*.5));
    rect(c,-w,h*.46,w*3,h*2,p[1]);
    if(s.form==='seaside'||s.form==='sausages'){
      rect(c,-w,h*.31,w*3,h*.15,'#649fa9');for(let j=0;j<20;j++)line(c,[[j*w*.07,h*.36+Math.sin(t*.7+j)*u*.005],[j*w*.07+u*.025,h*.36]],'#b9d1c5',1);
      for(let j=0;j<5;j++)rect(c,w*(j*.25-.08),h*.24,u*.08,u*.11,j%2?p[2]:'#e5d8ba');
    }else{
      for(let j=0;j<9;j++){const x=w*(j/8),hh=u*(.12+hash(j)*.14);rect(c,x,h*.45-hh,w*.13,hh,p[4]);for(let k=0;k<4;k++)rect(c,x+k*u*.025,h*.45-hh+u*.035,u*.009,u*.017,p[3]);}
      oval(c,w*.8,h*.2,u*.037,u*.037,p[3]);
    }
    audience(c,w,h,by+bh*.94,s,p);
    // The booth's fabric hides the puppeteer's hands and the puppets' lower edges.
    rect(c,bx,by,bw,bh,p[3]);for(let j=0;j<14;j++)rect(c,bx+j*bw/14,by,bw/28,bh,p[2]);
    c.beginPath();c.moveTo(bx-bw*.03,by);c.lineTo(w*.5,by-bh*.12);c.lineTo(bx+bw*1.03,by);c.closePath();c.fillStyle=p[2];c.fill();
    if(options.showTitle!==false)text(c,'PUNCH & JUDY',w*.5,by+bh*.12,Math.min(bw*.054,u*.032),p[4]);
    rect(c,wx,wy,ww,wh,p[4]);
    c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();
    const fx=wx+ww*.36,ox=wx+ww*.61,scale=Math.min(ww/245,wh/145),py=stage+scale*4;
    if(s.act==='devil')for(let j=0;j<12;j++){const x=wx+j*ww/11,flame=scale*(12+Math.sin(t*(3+s.bass)+j)*7);oval(c,x,stage-flame*.4,scale*7,flame,'#b35b46',Math.sin(t+j)*.2);}
    if(s.act==='law'){rect(c,wx+ww*.7,wy+wh*.08,ww*.28,wh*.6,'#354658');for(let j=0;j<5;j++)line(c,[[wx+ww*(.72+j*.05),wy+wh*.08],[wx+ww*(.72+j*.05),wy+wh*.68]],'#98a5a7',scale);}
    if(s.act==='sausages'){
      for(let j=0;j<6;j++)line(c,[[wx+j*ww/5,stage-wh*.11],[wx+(j+1)*ww/5,stage-wh*.11+Math.sin(t+j)*scale*2]],'#659f9c',scale);
      const grab=ease((s.age-7)/3);sausages(c,fx+scale*8-grab*ww*.03,py-scale*42,scale*7,s,Math.max(1,6-Math.floor(grab*5)));
      crocodile(c,ox-grab*ww*.2,stage-scale*16,scale*.62,s,p);
    }
    let opponent=s.act==='domestic'?'judy':s.act==='law'?'police':s.act==='devil'?'devil':'hangman';
    const judyHits=s.act==='domestic'&&s.retaliation,knock=s.defeated;
    if(!['baby','sausages','gallows'].includes(s.act)){
      puppet(c,ox+knock*ww*.25,py+knock*wh*1.1,scale,s,opponent,-1,(s.recoil*(judyHits?0:.35)+knock*1.2),judyHits?s.hit:0);
    }
    if(s.act==='gallows'){
      const gx=wx+ww*.75,beam=wy+wh*.1,drop=s.drop;
      line(c,[[gx+scale*24,stage],[gx+scale*24,beam],[gx-scale*20,beam]],'#92704e',scale*5);
      const bob=drop*Math.sin((s.age-9)*5)*Math.exp(-Math.max(0,s.age-9)*.35)*scale*5;
      const neckY=beam+scale*19+drop*scale*24+bob;
      line(c,[[gx-scale*15,beam],[gx-scale*15,neckY]],'#c9b181',scale*1.5);
      c.beginPath();c.ellipse(gx-scale*15,neckY+scale*8,scale*10,scale*14,0,0,tau);c.strokeStyle='#c9b181';c.lineWidth=scale*1.5;c.stroke();
      puppet(c,gx-scale*20,neckY+scale*63,scale*.74,s,'hangman',-1,drop*.1,0);
      if(s.age<8)text(c,'SHOW ME HOW!',wx+ww*.58,wy+wh*.21,scale*6,p[3]);
    }
    const punchFall=judyHits?s.recoil:0;
    puppet(c,fx-punchFall*ww*.08+s.hit*ww*.04,py+punchFall*wh*.22,scale,s,'punch',1,-punchFall*.45,s.act==='baby'?Math.sin(t*2)*.25:judyHits?0:s.hit);
    if(s.act==='baby'){
      const toss=ease((s.age-4)/2),land=ease((s.age-8)/2),xx=(fx+scale*35)*(1-toss)+ox*toss,yy=py-scale*55-Math.sin(toss*Math.PI)*wh*.7+land*wh;
      baby(c,xx,yy,scale*12,s);rect(c,ox-scale*16,stage-scale*5,scale*38,scale*14,'#a38364');
      if(s.age>5&&s.age<8)text(c,'WHEEE!',xx,Math.max(wy+scale*10,yy-scale*23),scale*7,p[3]);
    }
    if(s.hit>.6&&s.age<13&& !['baby','gallows'].includes(s.act))impact(c,judyHits?fx+scale*10:ox-scale*8,py-scale*64,scale*24*(1+s.bass*.25),s,p);
    if(s.cheer){text(c,"THAT'S THE WAY",wx+ww*.5,wy+wh*.23,Math.min(ww*.048,scale*10),p[3]);text(c,'TO DO IT!',wx+ww*.5,wy+wh*.4,Math.min(ww*.048,scale*10),p[3]);}
    c.restore();
    const curtain=ease((.8-s.age)/.8)+ease((s.age-17.2)/.8);
    for(const side of [-1,1]){
      const x=side<0?wx:wx+ww,reach=ww*(.06+clamp(curtain)*.44);c.beginPath();c.moveTo(x,wy);c.lineTo(x-side*reach,wy);c.quadraticCurveTo(x-side*reach*.4,wy+wh*.45,x-side*ww*.035,stage);c.lineTo(x,stage);c.closePath();c.fillStyle=p[2];c.fill();
    }
    line(c,[[wx,stage],[wx+ww,stage]],p[3],u*.013);line(c,[[wx,wy],[wx+ww,wy]],p[3],u*.009);
    if(options.showTitle!==false)text(c,'EST. IN THE IMAGINATION',w*.5,by+bh*.82,Math.min(u*.013,bw*.029),p[4]);
    c.restore();
    if(options.showTitle!==false){c.save();c.globalAlpha=.85;rect(c,w*.23,h*.94,w*.54,h*.045,p[4]);c.restore();text(c,'P U N C H   &   J U D Y',w*.5,h*.969,Math.max(11,u*.017),p[3]);}
    return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,draw};
})();
