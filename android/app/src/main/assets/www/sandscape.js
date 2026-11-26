window.Sandscape=(()=>{
  const forms=[['dawn','What the Dawn Uncovers'],['noon','The White Noon'],['dusk','Dust Before the Riders']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.4,smiles:1,insanity:.6}));
  const colors=[['#493954','#eead87','#edc397','#aa725d'],['#8b8e89','#f5e8bb','#ead3a0','#b69c77'],['#241d39','#b76463','#ce916c','#744c55']];
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const wrap=(x,n)=>x-Math.floor(x/n)*n;
  const grains=Array.from({length:760},(_,i)=>[wrap(Math.sin(i*12.9898)*43758.545,1),wrap(Math.sin(i*74.12+9)*24634.63,1),wrap(i*.618034,1)]);
  function oval(c,color,x,y,rx,ry,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=color;c.fill();}
  function path(c,color,pts,width=0){c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}else{c.closePath();c.fillStyle=color;c.fill();}}
  function dune(c,X,Y,y,t,amp,color){
    const pts=[[-X,Y]];for(let i=0;i<=60;i++){const x=-X+i*X/30;pts.push([x,y+Math.sin(x*1.6+t)*amp+Math.sin(x*4-t*.7)*amp*.21]);}pts.push([X,Y]);path(c,color,pts);
  }
  function omen(c,x,y,t,role){
    c.save();c.translate(x,y);c.scale(.29,.29);
    const shadow='#302a3d';
    if(role<3){
      oval(c,shadow,0,-.34,.09,.115);
      path(c,shadow,[[-.17,-.39],[.18,-.39]],.042);
      path(c,shadow,[[-.09,-.42],[-.07,-.48],[.08,-.48],[.10,-.40]]);
      path(c,shadow,[[-.10,-.24],[.12,-.24],[.17,.1],[-.16,.1]]);
      for(const side of [-1,1])path(c,shadow,[[side*.07,.06],[side*.1+Math.sin(t*3+side)*.035,.29]],.054);
      if(role===1){
        oval(c,'#e5c28a',.052,-.14,.026,.027);
        path(c,shadow,[[.1,-.13],[.28,-.10],[.29,-.23]],.034);
      }
      if(role===2){
        path(c,shadow,[[.10,-.1],[.27,-.17],[.39,-.18]],.03);
        path(c,shadow,[[.36,-.21],[.44,-.21]],.032);
      }
    }else if(role===4){
      oval(c,shadow,0,-.34,.08,.10);
      path(c,shadow,[[0,-.4],[.09,-.51],[.16,-.50]],.027);
      path(c,shadow,[[-.08,-.23],[.08,-.23],[.05,-.04],[.20,.24],[-.20,.24],[-.05,-.04]]);
      path(c,shadow,[[.06,-.19],[.19,-.06],[.09,.02]],.027);
      path(c,shadow,[[-.08,-.19],[-.17,-.03],[-.22,-.06]],.027);
    }else{
      oval(c,shadow,0,.05,.28,.11);
      path(c,shadow,[[.17,.04],[.24,-.16],[.34,-.16]],.071);
      for(let i=0;i<4;i++)path(c,shadow,[[(i-1.5)*.13,.09],[(i-1.5)*.13+Math.sin(t*5+i)*.06,.32]],.029);
      oval(c,shadow,-.02,-.26,.075,.08);
      path(c,shadow,[[-.08,-.21],[.07,-.21],[.08,-.01],[-.12,.01]]);
      path(c,shadow,[[-.12,-.32],[.11,-.32]],.027);
      path(c,shadow,[[-.1,-.03],[-.2,-.49]],.013);
    }
    c.restore();
  }
  function face(c,x,y,t,bury,cast){
    c.save();c.translate(x,y);c.rotate(-.24);
    oval(c,cast===1?'#c2aa89':'#b58375',0,0,.31,.40);
    path(c,'#694c52',[[-.29,-.09],[-.3,-.3],[-.19,-.41],[.10,-.42],[.25,-.3]],.048);
    for(const side of [-1,1]){
      const xx=side*.12, roll=ease((t%28-5)/13), glaze=ease((t%28-12)/10);
      oval(c,'#e0cdb2',xx,-.075,.074,.035);
      c.save();c.beginPath();c.ellipse(xx,-.075,.074,.035,0,0,tau);c.clip();
      oval(c,'#675d59',xx,-.071-roll*.029,.022,.026);
      oval(c,'#292735',xx,-.07-roll*.03,.009,.014);
      c.globalAlpha=glaze*.72;oval(c,'#c4d2cd',xx,-.075,.073,.033);
      c.restore();
      path(c,'#75515b',[[xx-.065,-.137],[xx+.058,-.126]],.015);
    }
    oval(c,'#513f49',.17,-.226,.019,.023);
    path(c,'#8b645d',[[.03,-.035],[.08,.11],[.025,.13]],.015);
    const sandline=.16-bury*.22;
    path(c,colors[cast][3],[[-.5,sandline+.02],[-.18,sandline-.015],[.15,sandline+.025],[.5,sandline-.02],[.5,.6],[-.5,.6]]);
    c.restore();
  }
  function animals(c,X,t){
    const p=t%24, scurry=ease((p-4)/3)*(1-ease((p-14)/4)),x=-X*.48+scurry*X*.62,y=.77;
    oval(c,'#786f59',x,y,.09,.027);
    path(c,'#786f59',[[x-.07,y],[x-.2,y+.02],[x-.28,y-.015]],.012);
    for(const side of [-1,1])path(c,'#786f59',[[x,y],[x+side*.048,y+side*.055],[x+side*.09,y+side*.053]],.012);
    const gx=X*.58+Math.sin(t*.34)*.06,gy=.29;
    oval(c,'#6f6261',gx,gy,.092,.045);
    path(c,'#6f6261',[[gx+.06,gy],[gx+.10,gy-.073]],.033);
    for(const side of [-1,1])path(c,'#6f6261',[[gx+side*.05,gy+.01],[gx+side*.055,gy+.082]],.015);
    path(c,'#e3c6a0',[[gx+.1,gy-.08],[gx+.088,gy-.12],[gx+.128,gy-.093]],.009);
  }
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    const cast=Math.max(0,forms.findIndex(([id])=>id===form)),t=Math.max(0,time/1000),p=colors[cast];
    const s=Math.min(w*.42,h*.43),X=w/(2*s),Y=h/(2*s),cycle=t%28;
    c.save();c.translate(w/2,h/2);c.scale(s,s);c.lineCap='round';
    const g=c.createLinearGradient(0,-Y,0,Y);g.addColorStop(0,p[0]);g.addColorStop(.7,p[1]);g.addColorStop(1,p[2]);
    c.fillStyle=g;c.fillRect(-X,-Y,2*X,2*Y);
    oval(c,cast===1?'#fff8d8':'#ffc49a',X*.63,-Y*(cast===1?.67:.25),cast===1?.15:.22,cast===1?.15:.22);
    dune(c,X,Y,-.02,t*.13,.12,p[3]+'7a');
    const veil=.16+Math.sin(t*.23)**2*.36;
    c.save();c.globalAlpha=(1-veil)*.42;
    if(cast===2){
      for(const side of [-1,1]){
        const xx=side*X*.69;
        path(c,'#533648',[[xx-.19,.11],[xx-.19,-.25],[xx+.19,-.25],[xx+.19,.11]]);
        path(c,'#654152',[[xx-.22,-.25],[xx,-.39],[xx+.22,-.25]]);
      }
    }
    for(let i=0;i<5;i++){
      const x=Math.sin(i*2.8)*X*.75+Math.sin(t*.13+i)*.18;
      omen(c,x,.15+Math.sin(i)*.06,t+i,(i+cast)%5);
    }
    c.restore();
    dune(c,X,Y,.35,t*.19,.17,p[3]);
    const bury=.35+.65*Math.sin(t*.25)**2;
    if(cast!==1)face(c,-X*.19,.53,t,bury,cast);
    animals(c,X,t);
    dune(c,X,Y,.83,t*.30,.083,p[2]);
    for(let i=0;i<7;i++){
      c.save();
      c.globalAlpha=.025+mid*.026;
      const drift=wrap(t*(cast===1?.52:.15)+i*.73,2*X+2)-X-1;
      oval(c,p[2],drift,.14+Math.sin(t*.4+i)*.27,.65+i*.035,.12+i*.027,-.16);
      c.restore();
    }
    for(let i=0;i<16;i++){
      const wind=t*(cast===1?.65:.26),xx=wrap(i*.67+wind,2*X+3)-X-1.5;
      const yy=.3+Math.sin(i*1.8+t*.31)*.57;
      c.beginPath();c.moveTo(xx,yy);
      c.bezierCurveTo(xx+.4,yy-.18,xx+.9,yy+.17,xx+1.7,yy-.16);
      c.bezierCurveTo(xx+1.0,yy+.22+mid*.08,xx+.4,yy-.08,xx,yy);
      c.fillStyle=p[2];c.globalAlpha=.035+bass*.025;c.fill();
    }
    for(let i=0;i<grains.length;i++){
      const [a,b,z]=grains[i];
      const gust=cast===1?1.2+bass*.8:cast===0?.33+bass*.28:.16+bass*.12;
      const x=wrap(a*X*2+t*gust*(.2+z),2*X)-X;
      const y=cast===2?wrap(b*Y*2+t*(.19+z*.37),2*Y)-Y:b*Y*2-Y+Math.sin(x*2.2+t*1.4+i)*(.023+mid*.074);
      const length=cast===1?.025+z*.073:.003+z*.009;
      c.globalAlpha=(.16+z*.49)*(cast===1?1:.8);
      path(c,i%4===0?'#fff2cf':p[2],[[x-length*gust,y],[x,y+length*(cast===2?2:.1)]],.0025+z*.004+treble*.004);
    }
    c.globalAlpha=1;c.fillStyle='#fff0cb';c.textAlign='center';c.font='bold 0.145px Georgia';c.fillText('SANDSCAPE',0,-Y*.72);
    c.restore();
    return {scene:forms[cast][0],cycle,bury,grainMode:['billow','blow','fall'][cast]};
  }
  return {forms,recipes,draw};
})();
