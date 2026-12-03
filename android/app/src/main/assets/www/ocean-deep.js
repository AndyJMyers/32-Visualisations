window.OceanDeep = (() => {
  const forms=[['expedition','Surface to Silence'],['moonlit','After the Last Blue'],['lanterns','A Thousand Living Lanterns'],['porthole','Through the Observation Glass'],['sonar','Pressure Dreams']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.5}));
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const f=Math.sin(n*127.1+67.3)*43758.54;return f-Math.floor(f);};
  const stops=[[0,0],[12,0],[26,30],[40,120],[58,1000],[80,4000],[101,6000],[126,10900],[142,10900],[152,0]];
  const palettes={expedition:['#92d7e5','#10819b','#020d23','#75d5d0','#f4c88b'],moonlit:['#233d63','#17476f','#030715','#9bbde0','#e6dec4'],lanterns:['#534b86','#205a87','#090922','#6ef5d0','#f39edb'],porthole:['#9cb6ba','#286574','#020f1b','#8ad3bb','#d9ac67'],sonar:['#422453','#473362','#160f24','#e5b26e','#e996a5']};
  function color(a,b,f){const n=x=>parseInt(x,16),parts=[1,3,5].map(i=>Math.round(n(a.slice(i,i+2))*(1-f)+n(b.slice(i,i+2))*f));return`rgb(${parts.join(',')})`;}
  function oval(c,x,y,rx,ry,col,a=0){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,tau);c.fillStyle=col;c.fill();}
  function line(c,pts,col,width=1){c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function glow(c,x,y,r,col,alpha){c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
  function stateAt(time,form='expedition',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%152;
    let k=0;while(k<stops.length-2&&phase>=stops[k+1][0])k++;
    const depth=stops[k][1]+(stops[k+1][1]-stops[k][1])*ease((phase-stops[k][0])/(stops[k+1][0]-stops[k][0]));
    const zone=depth<200?'SUNLIGHT':depth<1000?'TWILIGHT':depth<4000?'MIDNIGHT':depth<6000?'ABYSSAL':'HADAL';
    return{t,phase,depth,zone,form:palettes[form]?form:'expedition',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      range:85+depth*.38,sunlight:Math.exp(-depth/160),floor:ease((depth-9500)/1400),
      fish:1-ease((depth-7800)/400),divers:1-ease((depth-100)/35),
      diverTravel:ease(phase/40),sharks:1-ease((depth-300)/400),
      giantSquid:ease((depth-3000)/1000)*(1-ease((depth-8500)/1000)),
      ascent:phase>=142,pressure:1+depth/10};
  }
  function fish(c,x,y,scale,s,p,seed=0,dir=1,deep=false){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);const tail=Math.sin(s.t*4+seed)*7;
    c.beginPath();c.moveTo(-26,0);c.lineTo(-45,-15+tail);c.lineTo(-45,15+tail);c.closePath();c.fillStyle=deep?'#324d65':p[3];c.fill();
    oval(c,0,0,32,12,deep?'#3e5e72':seed%3===0?p[4]:'#85c9c7');
    line(c,[[0,-5],[-7,-23],[14,-10]],deep?'#59768a':p[3],3);oval(c,23,-3,3,3,'#e5e4d3');oval(c,24,-3,1.3,1.8,'#122c45');
    if(deep){for(let j=0;j<7;j++){const xx=-21+j*6,light=.45+.15*Math.sin(s.t*1.6+seed+j*.6)+s.treble*.2;glow(c,xx,7,5,p[3],light);oval(c,xx,7,1.5,1.5,'#c7fff0');}if(seed%3===0){line(c,[[13,-10],[21,-30],[35,-24]],'#587282',1);glow(c,35,-24,11,p[3],.6+s.treble*.2);oval(c,35,-24,2.4,2.4,'#d7fff1');}}
    c.restore();
  }
  function diver(c,x,y,scale,s,p,technical=false,seed=0,dir=1){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);c.rotate(.3+Math.sin(s.t*.5+seed)*.1);
    const kick=Math.sin(s.t*3+seed)*13;
    for(const side of [-1,1]){line(c,[[-18,side*7],[-40,side*12+kick*side],[-60,side*8-kick*side]],technical?'#2a3545':'#c89078',8);line(c,[[-60,side*8-kick*side],[-79,side*11-kick*side]],p[3],10);}
    oval(c,0,0,29,12,technical?'#24384b':'#c89078');oval(c,31,-1,11,11,'#c89078');
    if(technical){for(const yy of [-10,2]){oval(c,-3,yy,22,6,'#a9b5b8');line(c,[[-9,yy-3],[15,yy-3]],'#d2cdad',1);}}
    line(c,[[10,7],[32,19],[47,7]],technical?'#263c4b':'#c89078',5);oval(c,36,-3,8,5,'#8dcad0');
    if(technical){line(c,[[34,5],[19,12],[-4,4]],'#152c3a',2);line(c,[[48,7],[61,7]],'#d8b260',5);}
    c.restore();
    if(technical)for(let j=0;j<7;j++){const f=(s.t*.3+j/7)%1;oval(c,x+dir*scale*32+Math.sin(f*9+j)*scale*6,y-f*scale*100,scale*(1+f*2),scale*(1+f*2),p[3]);}
  }
  function shark(c,x,y,scale,s,seed,dir){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);const sweep=Math.sin(s.t*.9+seed)*8;
    c.beginPath();c.moveTo(-62,0);c.bezierCurveTo(-40,-22,35,-21,76,-2);c.bezierCurveTo(45,18,-28,20,-62,0);c.fillStyle='#648d9a';c.fill();
    c.beginPath();c.moveTo(-2,-13);c.lineTo(-16,-49);c.lineTo(22,-12);c.closePath();c.fillStyle='#537786';c.fill();
    c.beginPath();c.moveTo(-57,0);c.lineTo(-94,-31+sweep);c.lineTo(-77,0);c.lineTo(-91,20+sweep);c.closePath();c.fillStyle='#5e8392';c.fill();
    line(c,[[15,8],[-1,34],[32,12]],'#8dafb6',4);oval(c,56,-4,2.2,2.2,'#152c38');line(c,[[58,8],[73,3]],'#35505c',1);
    for(let j=0;j<4;j++)line(c,[[33-j*5,-3],[31-j*5,7]],'#34505f',1.3);c.restore();
  }
  function ship(c,w,h,y,s,p){
    const u=Math.min(w,h),x=w*.5,roll=Math.sin(s.t*.8)*(s.form==='moonlit'?.035:.013);
    c.save();c.translate(x,y);c.rotate(roll);c.scale(u*.003,u*.003);
    c.beginPath();c.moveTo(-100,-14);c.lineTo(110,-14);c.lineTo(76,15);c.lineTo(-78,15);c.closePath();c.fillStyle='#243b50';c.fill();
    line(c,[[-94,-12],[100,-12]],'#e4b587',3);c.fillStyle='#ece5d1';c.fillRect(-28,-46,65,31);c.fillStyle='#44748c';c.fillRect(-21,-40,48,13);
    line(c,[[0,-46],[0,-95],[47,-68]],'#c5c6b7',2);c.fillStyle='#a95a4c';c.fillRect(-45,-39,12,21);
    for(let j=0;j<6;j++)oval(c,-59+j*24,-2,3,3,p[4]);
    line(c,[[40,-15],[60,-23],[67,-14]],'#e7d7bb',2);c.restore();
  }
  function submersible(c,x,y,scale,s,p,bathy=false){
    c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(Math.sin(s.t*.3)*.035);
    const hull=bathy?'#b8b2a1':'#d6aa59';
    if(bathy){oval(c,0,-12,70,23,hull);oval(c,5,16,23,24,'#7c9097');oval(c,14,16,13,14,'#183b53');oval(c,16,16,8,9,p[3]);line(c,[[-60,12],[-55,36],[42,36],[52,10]],'#b5a988',4);line(c,[[32,19],[51,32],[64,27]],hull,4);}
    else{oval(c,0,0,69,23,hull);c.fillStyle=hull;c.fillRect(-12,-34,32,27);line(c,[[6,-34],[6,-48],[21,-48]],hull,5);for(let j=0;j<4;j++)oval(c,-35+j*23,0,7,7,'#123650');}
    line(c,[[-64,-3],[-83,-3]],'#7d999d',3);
    for(let j=0;j<3;j++){const a=s.t*(8+s.bass*4)+j*tau/3;line(c,[[-83,-3],[-83+Math.cos(a)*11,-3+Math.sin(a)*16]],'#91aeb1',3);}
    oval(c,57,bathy?7:0,6,6,p[4]);c.restore();
  }
  function jelly(c,x,y,r,s,p,seed){
    const pulse=.8+.2*Math.sin(s.t*(1.8+s.bass)+seed);glow(c,x,y,r*1.6,p[3],.07+s.treble*.12);
    c.save();c.globalAlpha=.6;c.beginPath();c.ellipse(x,y,r*pulse,r*.7,0,Math.PI,tau);c.quadraticCurveTo(x,y+r*.25,x-r*pulse,y);c.fillStyle=seed%2?p[3]:p[4];c.fill();c.restore();
    for(let j=0;j<6;j++){const xx=x+(j-2.5)*r*.23;c.beginPath();c.moveTo(xx,y);c.bezierCurveTo(xx+Math.sin(s.t+j)*r*.5,y+r,xx-Math.sin(s.t*.7+j)*r*.4,y+r*1.5,xx+Math.sin(s.t*.8+j)*r*.4,y+r*2);c.strokeStyle=p[3];c.lineWidth=1;c.stroke();}
  }
  function squid(c,x,y,r,s,p,seed){
    c.save();c.translate(x,y);c.rotate(Math.sin(s.t*.3+seed)*.15);
    const pulse=.9+Math.sin(s.t*1.7+seed)*.1;
    oval(c,0,-r*.55,r*.42*pulse,r,p[4],-.1);
    for(const side of [-1,1]){oval(c,side*r*.35,-r*.8,r*.4,r*.18,p[3],side*.5);oval(c,side*r*.3,r*.25,r*.16,r*.17,'#e1e2d5');oval(c,side*r*.33,r*.27,r*.08,r*.12,'#163044');}
    for(let j=0;j<8;j++){const xx=(j-3.5)*r*.1;c.beginPath();c.moveTo(xx,r*.35);c.bezierCurveTo(xx+Math.sin(s.t*2+j)*r*.4,r,xx+Math.cos(s.t+j)*r*.6,r*1.7,xx+Math.sin(s.t*1.5+j)*r*.7,r*(j%3===0?2.3:1.6));c.strokeStyle=j%2?p[3]:p[4];c.lineWidth=Math.max(1,r*.07);c.stroke();}
    c.restore();
  }
  function bottomLife(c,w,h,y,s,p){
    const u=Math.min(w,h);
    for(let j=0;j<18;j++){
      const x=w*(.04+hash(j+22)*.92),yy=y+u*(.015+hash(j+18)*.1),r=u*(.005+hash(j+2)*.007);
      if(j%3){oval(c,x+Math.sin(s.t*.35+j)*r,yy,r*1.5,r*.65,'#d7c1af',-.2);for(let k=0;k<6;k++)line(c,[[x+(k-2)*r*.4,yy],[x+(k-2)*r*.4+Math.sin(s.t*3+k)*r*.3,yy+r]],'#a8979e',1);line(c,[[x+r,yy],[x+r*2,yy-r*.6]],'#d7c1af',1);}
      else{oval(c,x,yy,r*2.7,r,'#9b9ba2',.2);for(let k=0;k<6;k++)oval(c,x+(k-2)*r*.65,yy-r*.4,r*.2,r*.18,p[3]);}
    }
  }
  function vents(c,w,h,y,s,p){
    const u=Math.min(w,h);
    for(let j=0;j<3;j++){
      const x=w*(.3+j*.24),base=y+u*.06,height=u*(.08+hash(j+62)*.1),top=base-height;
      c.beginPath();c.moveTo(x-u*.035,base);c.lineTo(x-u*.021,top+u*.015);c.lineTo(x-u*.008,top);c.lineTo(x+u*.013,top-u*.004);c.lineTo(x+u*.026,base);c.closePath();c.fillStyle='#4b4c55';c.fill();
      for(let k=0;k<6;k++)line(c,[[x-u*.021+k*u*.008,base],[x-u*.014+k*u*.005,top+u*.018]],'#707079',1);
      // Mineral-rich plumes billow upward; the light is from the expedition lamps.
      for(let k=0;k<18;k++){const f=(s.t*.14+k/18)%1,r=u*(.009+f*.045)*(1+s.bass*.1);c.save();c.globalAlpha=(1-f)*.19;oval(c,x+Math.sin(f*6+s.t*.5+j)*u*.025*f,top-f*u*.25,r,r*1.4,'#8a8b99');c.restore();}
      for(let k=0;k<13;k++){
        const xx=x+(hash(k+j*19)-.5)*u*.15,yy=base+hash(k+51)*u*.025,len=u*(.018+hash(k+78)*.04),sway=Math.sin(s.t*(.8+s.mid*.2)+k+j)*u*.005;
        c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+sway*.5,yy-len*.5,xx+sway,yy-len);c.strokeStyle='#d5cec2';c.lineWidth=u*.003;c.stroke();
        const open=.75+.25*Math.sin(s.t*.7+k);for(let n=0;n<5;n++)oval(c,xx+sway+(n-2)*u*.0015*open,yy-len-u*.003,u*.002,u*.009*open,n%2?'#da776f':'#a44f62',(n-2)*.22+sway/u);
      }
    }
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h),t=s.t,d=s.depth;
    c.save();
    const deep=ease(d/1500),bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,color(p[1],p[2],deep));bg.addColorStop(1,p[2]);c.fillStyle=bg;c.fillRect(0,0,w,h);
    const surface=h*.43-d/s.range*h*.6;
    if(surface>0){c.fillStyle=s.form==='moonlit'?'#10213b':p[0];c.fillRect(0,0,w,surface);
      oval(c,w*.79,Math.min(h*.15,surface*.35),u*.045,u*.045,s.form==='moonlit'?'#e1e2d4':'#fff0c1');
      ship(c,w,h,surface,s,p);
      for(let j=0;j<4;j++)line(c,[[w*(.08+j*.28),surface*.24+Math.sin(t*.7+j)*u*.02],[w*(.09+j*.28),surface*.22],[w*(.1+j*.28),surface*.24]],'#dde7db',1);
    }
    if(s.sunlight>.002){c.save();c.globalAlpha=s.sunlight*(s.form==='moonlit'?.07:.15);
      for(let j=0;j<8;j++){const x=w*(j/7)+Math.sin(t*.22+j)*u*.035;c.beginPath();c.moveTo(x,Math.max(surface,0));c.lineTo(x+u*.23,h);c.lineTo(x+u*.09,h);c.closePath();c.fillStyle=p[0];c.fill();}c.restore();}
    if(surface>-u*.03){for(let j=0;j<9;j++){const yy=surface+Math.sin(t*1.3+j)*u*.008;line(c,[[j*w/8,yy],[(j+1)*w/8,yy+Math.sin(t+j)*u*.006]],p[3],2+s.bass*2);}}
    // Marine snow moves upward through the descending camera at several parallax speeds.
    for(let j=0;j<105;j++){const x=hash(j)*w+Math.sin(t*.15+j)*u*.01,q=(hash(j+44)-d*.000035*(.8+hash(j+9)*1.6)-t*.014)%1,y=(q<0?q+1:q)*h;
      if(y<surface)continue;c.save();c.globalAlpha=.12+hash(j+18)*.35;oval(c,x,y,.6+hash(j+2)*1.3,.7+hash(j+5)*1.1,p[3]);c.restore();}
    if(s.sharks>.01){c.save();c.globalAlpha=s.sharks*.75;for(let j=0;j<3;j++){const q=t*.075+j*2.1;shark(c,w*(.5+.4*Math.sin(q)),Math.max(surface+u*.23,h*(.42+j*.12)),u*(.0013+j*.00035),s,j,Math.cos(q)>0?1:-1);}c.restore();}
    if(d<145){c.save();c.globalAlpha=s.divers;
      const fy=surface+u*.11;diver(c,w*(.18+s.diverTravel*.6),fy,u*.0015,s,p,false);diver(c,w*(.82-s.diverTravel*.5),fy+u*.07,u*.0014,s,p,false,2,-1);
      c.save();c.globalAlpha*=ease((d-20)/15);diver(c,w*(.25+ease((s.phase-23)/17)*.45),h*(.45+ease((s.phase-23)/17)*.14),u*.0018,s,p,true,1);c.restore();
      c.restore();}
    if(d<8200){c.save();c.globalAlpha=s.fish;
      const number=d<200?18:9;for(let j=0;j<number;j++){const a=t*(.18+j*.005)+j*2.7,x=w*(.5+.43*Math.sin(a)),y=h*(.24+hash(j+12)*.6)+Math.sin(t*.4+j)*u*.025;if(y<surface+u*.02)continue;fish(c,x,y,u*(d>6000?.0008:.001)*( .6+hash(j+3)),s,p,j,Math.cos(a)>0?1:-1,d>700);}
      c.restore();}
    const glowLife=ease((d-180)/500)*(1-ease((d-6000)/2000));
    if(glowLife>.01){c.save();c.globalAlpha=glowLife;
      for(let j=0;j<(s.form==='lanterns'?13:6);j++){const x=w*(.08+hash(j+7)*.84)+Math.sin(t*.2+j)*u*.025,q=(hash(j+60)-d/s.range*.25-t*.016)%1,y=(q<0?q+1:q)*h;jelly(c,x,y,u*(.012+hash(j+19)*.018),s,p,j);}c.restore();}
    const squidLife=ease((d-300)/400)*(1-ease((d-3500)/1000));
    if(squidLife>.01){c.save();c.globalAlpha=squidLife*.8;for(let j=0;j<2;j++)squid(c,w*(.3+j*.42)+Math.sin(t*.22+j)*u*.04,h*(.35+j*.21),u*.027,s,p,j);c.restore();}
    if(s.giantSquid>.01){c.save();c.globalAlpha=s.giantSquid*.85;const approach=.5+.5*Math.sin(t*.09);squid(c,w*(.68+Math.sin(t*.1)*.1),h*.35,u*(.085+approach*.055),s,p,7);c.restore();}
    if(d>100){const alpha=ease((d-100)/90);c.save();c.globalAlpha=alpha;
      const x=w*(.34+Math.sin(t*.1)*.07),y=h*.62;
      if(s.form!=='porthole'){
        const change=ease((d-1000)/800);c.save();c.globalAlpha*=1-change;if(change<1)submersible(c,x,y,u*.0017,s,p,false);c.restore();
        c.save();c.globalAlpha*=change;if(change>0)submersible(c,x,y,u*.0017,s,p,true);c.restore();
      }
      // Artificial beams, not residual sunlight, illuminate the deep water.
      const lampX=s.form==='porthole'?w*.5:x+u*.1,lampY=s.form==='porthole'?h*.78:y;
      c.save();c.globalAlpha=.08+s.mid*.035;c.beginPath();c.moveTo(lampX,lampY);c.lineTo(w,h*(.28+Math.sin(t*.25)*.1));c.lineTo(w,h*.95);c.closePath();c.fillStyle=p[4];c.fill();c.restore();c.restore();}
    const trench=ease((d-4700)/2000);
    if(trench>0){for(const side of [-1,1]){c.beginPath();c.moveTo(side<0?0:w,0);
      for(let j=0;j<=32;j++){const y=h*j/32,edge=w*(side<0?.08:.92)+side*u*.035*Math.sin(j*.6+d*.0007)+side*u*.04*Math.sin(j*.23+t*.05);c.lineTo(edge,y);}
      c.lineTo(side<0?0:w,h);c.closePath();c.fillStyle=color(p[2],'#42414c',trench*.7);c.fill();
      for(let j=0;j<15;j++){const q=(j/15-d*.00005)%1,y=(q<0?q+1:q)*h;line(c,[[side<0?0:w,y],[w*(side<0?.08:.92),y+u*.02]],'#5a5966',1);}}
    }
    const floorY=h*.82+(10900-d)/s.range*h*.7;
    if(floorY<h+u*.05){c.beginPath();c.moveTo(0,h);c.lineTo(0,floorY);for(let j=0;j<=28;j++)c.lineTo(w*j/28,floorY+Math.sin(j*.8)*u*.012);c.lineTo(w,h);c.fillStyle='#62636b';c.fill();bottomLife(c,w,h,floorY,s,p);vents(c,w,h,floorY,s,p);glow(c,w*.55,floorY,u*.3,p[4],.08);}
    if(s.form==='lanterns'&&d>400){for(let j=0;j<30;j++){const a=j*2.399+t*.08,r=u*(.1+.25*hash(j));glow(c,w*.5+Math.cos(a)*r,h*.5+Math.sin(a)*r,u*.012,p[j%2?3:4],(.1+s.treble*.18)*(1-s.floor));}}
    if(s.form==='sonar'){
      c.save();c.globalAlpha=.12;for(let j=0;j<6;j++){const f=(t*.12+j/6)%1;c.beginPath();c.ellipse(w*.5,h*.65,u*f*.7,u*f*.42,0,0,tau);c.strokeStyle=p[3];c.lineWidth=1+s.bass;c.stroke();}c.restore();
    }
    if(s.form==='porthole'){
      c.save();c.beginPath();c.rect(0,0,w,h);c.ellipse(w*.5,h*.51,w*.47,h*.43,0,0,tau,true);c.fillStyle='#1b2029';c.fill('evenodd');
      c.beginPath();c.ellipse(w*.5,h*.51,w*.47,h*.43,0,0,tau);c.strokeStyle='#9c835c';c.lineWidth=u*.023;c.stroke();
      for(let j=0;j<14;j++){const a=j*tau/14;oval(c,w*.5+Math.cos(a)*w*.48,h*.51+Math.sin(a)*h*.445,u*.006,u*.006,'#d3b47c');}c.restore();
    }
    c.save();const textSize=Math.max(11,u*.017);c.font=`${textSize}px Consolas, monospace`;c.fillStyle=p[4];c.textAlign='left';c.shadowColor='#000b';c.shadowBlur=5;
    c.fillText(`${s.ascent?'ASCENT':s.zone} / ${Math.round(d).toLocaleString('en-GB')} m`,w*.06,h*.08);
    c.textAlign='right';c.fillText(`~${Math.round(s.pressure).toLocaleString('en-GB')} bar`,w*.94,h*.08);
    c.textAlign='center';if(options.showTitle!==false)c.fillText('O C E A N   D E E P',w*.5,h*.965);
    if(s.floor>.8){c.fillText('MARIANA TRENCH / ~10,900 m',w*.5,h*.91,w*.86);c.font=`${Math.max(9,u*.012)}px Consolas, monospace`;c.fillText('IMAGINED VENT GARDEN',w*.5,h*.935);}
    c.restore();c.restore();return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,draw};
})();
