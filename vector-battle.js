window.VectorBattle = (() => {
  const forms=[['emerald','Emerald Badlands'],['neon','Neon Siege'],['negative','Negative Exposure'],['lunar','Lunar Artillery'],['storm','Static Front'],['desert','Gold & Gunfire']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.5}));
  const palettes={
    emerald:{sky:'#020d0a',ground:'#051a12',line:'#4aff9c',enemy:'#ffa35b',hot:'#f4ffe4',far:'#136545'},
    neon:{sky:'#09051c',ground:'#100d29',line:'#39defc',enemy:'#ff4fce',hot:'#fff0af',far:'#4f3279'},
    negative:{sky:'#eeeade',ground:'#d8dfdf',line:'#153049',enemy:'#b3234c',hot:'#34137a',far:'#829aa7'},
    lunar:{sky:'#080412',ground:'#1b1024',line:'#d0b1ff',enemy:'#ff564c',hot:'#fff1d3',far:'#653852'},
    storm:{sky:'#030d1c',ground:'#071c2a',line:'#48cdda',enemy:'#ffbc5b',hot:'#f1feff',far:'#25566c'},
    desert:{sky:'#180b15',ground:'#24191a',line:'#f4c778',enemy:'#ff6066',hot:'#fff2d6',far:'#865a45'}
  };
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const f=Math.sin(n*127.1+31.7)*43758.5453;return f-Math.floor(f);};
  const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,f)=>a.map(v=>v*f),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
  function stateAt(time,form='emerald',music={}){
    const t=Math.max(0,time/1000),phase=t%12,cycle=Math.floor(t/12),cameraIndex=cycle%4;
    return{t,phase,cycle,cameraIndex,form:palettes[form]?form:'emerald',bass:clamp(music.bass||0),mid:clamp(music.mid||0),treble:clamp(music.treble||0),
      shot:phase>=2.1&&phase<3.35,explosion:phase>=3.35&&phase<7.5,blastAge:Math.max(0,phase-3.35),
      nearMiss:phase>=6.1&&phase<7.8,impact:phase>=8.8&&phase<11.85,impactAge:Math.max(0,phase-8.8)};
  }
  function targetAt(t){return[17+Math.sin(t*.23)*13,0,81+Math.cos(t*.17)*11];}
  const saucerCruise=t=>[Math.sin(t*.13)*100,26+Math.sin(t*.5)*3,175];
  function saucerPosition(t){
    const q=t%36,start=Math.floor(t/36)*36,side=Math.floor(t/36)%2?-1:1;
    if(q<5||q>=18)return saucerCruise(t);
    const stops=[[5,saucerCruise(start+5)],[7,[side*12,32,115]],[8.2,[side*20,34,106]],
      [10.4,[side*83,43,118]],[12,[side*92,36,137]],[14,[side*30,31,128]],[18,saucerCruise(t)]];
    for(let j=1;j<stops.length;j++)if(q<=stops[j][0])return lerp(stops[j-1][1],stops[j][1],smooth((q-stops[j-1][0])/(stops[j][0]-stops[j-1][0])));
  }
  function chaffCenter(t){
    const start=Math.floor(t/36)*36,age=Math.max(0,t-start-8.65),side=Math.floor(t/36)%2?-1:1;
    return add(saucerPosition(start+8.65),[-side*age*1.6,-age*3.4,age*2]);
  }
  function smartShellAt(t){
    const start=Math.floor(t/36)*36,f=clamp((t-start-7.35)/2.95),side=Math.floor(t/36)%2?-1:1;
    const a=muzzleAt([0,0,0],sub(saucerPosition(start+7.35),[0,2.7,0]));
    const b=[side*4,24,55],d=chaffCenter(start+10.3),cc=[side*125,75,165];
    return a.map((v,i)=>v*(1-f)**3+3*b[i]*(1-f)**2*f+3*cc[i]*(1-f)*f*f+d[i]*f**3);
  }
  function saucerStateAt(t){
    const phase=t%36,start=Math.floor(t/36)*36;
    return{phase,start,position:saucerPosition(t),active:phase>=5&&phase<18,
      aiming:phase>=5.8&&phase<10.65,missile:phase>=7.35&&phase<10.3,
      chaff:phase>=8.65&&phase<12.5,decoyBlast:phase>=10.3&&phase<12,
      returning:phase>=12&&phase<13.8,returnBlast:phase>=13.8&&phase<15.6,
      missilePosition:smartShellAt(t),decoy:chaffCenter(t)};
  }
  function cameraAt(s){
    const t=s.t,poses=[
      {eye:[Math.sin(t*.16)*1.3,5.6,3],at:[5,3,85]},
      {eye:[-20+Math.sin(t*.17)*5,16,-32],at:[7,2,40]},
      {eye:[Math.cos(t*.12)*66,20+Math.sin(t*.19)*7,24+Math.sin(t*.12)*50],at:[9,3,38]},
      {eye:[-34+Math.sin(t*.1)*30,72+Math.cos(t*.14)*15,-15],at:[6,0,48]}
    ];
    const i=s.cameraIndex,previous=(i+3)%4,f=s.cycle===0?1:smooth(s.phase/1.6);
    return{eye:lerp(poses[previous].eye,poses[i].eye,f),at:lerp(poses[previous].at,poses[i].at,f),name:['GUNNER / PERISCOPE','CHASE / ARMOUR','ORBIT / ENGAGEMENT','OVERWATCH / TACTICAL'][i]};
  }
  // Clip in camera space before projecting, including faces which straddle the near plane.
  function renderer(c,w,h,camera,p){
    const forward=norm(sub(camera.at,camera.eye)),right=norm(cross([0,1,0],forward)),up=cross(forward,right),focal=Math.min(w*.82,h*1.04),near=1.1;
    const faces=[],buckets=new Map();
    const local=a=>{const d=sub(a,camera.eye);return[dot(d,right),dot(d,up),dot(d,forward)];};
    const project=a=>[w*.5+a[0]*focal/a[2],h*.45-a[1]*focal/a[2]];
    function segment(a,b,col=p.line,alpha=1){
      a=local(a);b=local(b);if(a[2]<near&&b[2]<near)return;
      if(a[2]<near)a=lerp(a,b,(near-a[2])/(b[2]-a[2]));
      if(b[2]<near)b=lerp(b,a,(near-b[2])/(a[2]-b[2]));
      const depth=(a[2]+b[2])*.5,fade=clamp(1-depth/500)*alpha;
      if(fade<.035)return;const level=Math.max(1,Math.round(fade*5)),key=col+level;
      if(!buckets.has(key))buckets.set(key,{col,alpha:level/5,lines:[]});
      buckets.get(key).lines.push([project(a),project(b)]);
    }
    function polygon(points,col=p.line,fill=p.ground){
      const source=points.map(local),clipped=[];
      for(let j=0;j<source.length;j++){
        const a=source[j],b=source[(j+1)%source.length];
        if(a[2]>=near)clipped.push(a);
        if((a[2]>=near)!==(b[2]>=near))clipped.push(lerp(a,b,(near-a[2])/(b[2]-a[2])));
      }
      if(clipped.length>=3)faces.push({points:clipped.map(project),z:clipped.reduce((s,a)=>s+a[2],0)/clipped.length,fill});
      points.forEach((a,j)=>segment(a,points[(j+1)%points.length],col));
    }
    function mesh(vertices,indices,col,fill){indices.forEach(face=>polygon(face.map(i=>vertices[i]),col,fill));}
    function flush(){
      faces.sort((a,b)=>b.z-a.z).forEach(face=>{c.beginPath();face.points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=face.fill;c.fill();});
      for(const {col,alpha,lines}of buckets.values()){
        c.beginPath();for(const [a,b]of lines){c.moveTo(...a);c.lineTo(...b);}
        c.strokeStyle=col;c.lineJoin='round';c.lineCap='round';
        c.globalAlpha=alpha*.16;c.lineWidth=5;c.stroke();c.globalAlpha=alpha;c.lineWidth=Math.max(.8,Math.min(w,h)/650);c.stroke();
      }c.globalAlpha=1;
    }
    function point(a){const q=local(a);return q[2]>near?{xy:project(q),scale:focal/q[2]}:null;}
    return{segment,polygon,mesh,flush,point};
  }
  function transform(point,origin,angle=0){const[x,y,z]=point,cs=Math.cos(angle),sn=Math.sin(angle);return[origin[0]+x*cs+z*sn,origin[1]+y,origin[2]-x*sn+z*cs];}
  function box(r,origin,size,col,fill,angle=0){
    const[x,y,z]=size,verts=[[-x,0,-z],[x,0,-z],[x,y,-z],[-x,y,-z],[-x,0,z],[x,0,z],[x,y,z],[-x,y,z]].map(v=>transform(v,origin,angle));
    r.mesh(verts,[[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[3,2,6,7]],col,fill);
  }
  function ring(r,center,radius,col,vertical=false,alpha=1){
    for(let j=0;j<40;j++){const a=j/40*tau,b=(j+1)/40*tau;
      const pt=q=>add(center,vertical?[Math.cos(q)*radius,Math.sin(q)*radius,0]:[Math.cos(q)*radius,0,Math.sin(q)*radius]);r.segment(pt(a),pt(b),col,alpha);}
  }
  function muzzleAt(origin,target){return add(add(origin,[0,4.2,0]),mul(norm(sub(add(target,[0,2.7,0]),add(origin,[0,4.2,0]))),12));}
  function tank(r,origin,aim,s,p,kind=0){
    const bodyAngle=Math.sin(s.t*.16+kind)*.2,root=add(origin,[0,Math.sin(s.t*3+kind)*.12,0]),col=kind?p.enemy:p.line;
    const loc=a=>transform(a,root,bodyAngle);
    for(const side of[-1,1]){
      box(r,loc([side*4,0,0]),[1.4,2.7,7.5],col,p.ground,bodyAngle);
      for(let j=0;j<7;j++){
        const z=-6+j*2;r.segment(loc([side*5.45,.5,z]),loc([side*5.45,2.25,z+.5]),col,.55);
      }
      for(let j=0;j<5;j++)for(let k=0;k<12;k++){
        const a=k/12*tau,b=(k+1)/12*tau,z=-5.7+j*2.85;
        r.segment(loc([side*5.42,1.35+Math.sin(a),z+Math.cos(a)]),loc([side*5.42,1.35+Math.sin(b),z+Math.cos(b)]),col,.6);
      }
      for(let j=0;j<5;j++){
        const z=-6+((j*3+s.t*3)%15);r.segment(loc([side*4,2.76,z]),loc([side*4+1,2.76,z]),col,.6);
      }
    }
    const hull=[[-4,2,-6],[4,2,-6],[4,2,6],[-4,2,6],[-3,3.8,-4.5],[3,3.8,-4.5],[3,3.8,4.5],[-3,3.8,4.5]].map(loc);
    r.mesh(hull,[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]],col,p.ground);
    const yaw=Math.atan2(aim[0]-root[0],aim[2]-root[2]);
    box(r,add(root,[0,3.8,-.4]),[2.7,1.7,3.4],col,p.ground,yaw);
    ring(r,add(root,[0,5.55,-.4]),1.25,col,false,.7);
    for(let j=0;j<6;j++)r.segment(loc([-2+j*.8,3.85,-4]),loc([-2+j*.8,3.85,-2.4]),col,.7);
    const muzzle=muzzleAt(root,aim),base=add(root,[0,4.2,0]),direction=norm(sub(muzzle,base)),side=norm(cross([0,1,0],direction));
    for(const sign of[-1,1])r.segment(add(base,mul(side,.44*sign)),add(muzzle,mul(side,.29*sign)),col);
    r.segment(add(muzzle,mul(side,-.4)),add(muzzle,mul(side,.4)),p.hot);
    const aerial=add(root,[1,5.4,-2]);r.segment(aerial,add(aerial,[Math.sin(s.t*4)*.3,5,0]),col,.6);
    if(kind===2){ring(r,add(root,[0,8,0]),2.5,col,true);r.segment(add(root,[-2,8,0]),add(root,[2,8,0]),col);}
  }
  function scenery(r,s,p){
    const offset=(s.t*8)%12;
    for(let x=-156;x<=156;x+=12)for(let z=-60;z<300;z+=12){
      const height=(xx,zz)=>s.form==='storm'?Math.sin(xx*.1+s.t)*Math.cos(zz*.07+s.t*.8)*.7:0;
      const a=[x,height(x,z),z-offset],b=[x+12,height(x+12,z),z-offset],d=[x,height(x,z+12),z+12-offset];
      r.segment(a,b,p.line,.2);r.segment(a,d,p.line,.2);
    }
    for(let j=0;j<27;j++){
      const x=-330+j*26,z=290+hash(j+9)*70,y=18+hash(j+11)*75;
      const a=[x-20,0,z],b=[x,y,z+8],d=[x+25,0,z+5];
      r.polygon([a,b,d],p.far,p.sky);r.segment(b,[x+5,0,z-12],p.far,.6);
    }
    for(let j=0;j<22;j++){
      const side=j%2?1:-1,x=side*(40+hash(j+81)*95),z=-55+((j*37+s.t*-.8+360)%360);
      if(s.form==='neon'){
        const h=12+hash(j+44)*62;box(r,[x,0,z],[7,h,8],j%3?p.line:p.enemy,p.ground);
        for(let y=5;y<h;y+=7){r.segment([x-7,y,z-8.1],[x+7,y,z-8.1],p.enemy,.5);}
      }else if(s.form==='negative'){
        const h=8+hash(j+42)*25;const v=[[x-8,0,z-7],[x+8,0,z-7],[x+6,0,z+8],[x-8,0,z+6],[x,h,z]];
        r.mesh(v,[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],p.line,p.ground);
      }else if(s.form==='lunar'){
        ring(r,[x,.25,z],7+hash(j)*7,p.far);ring(r,[x,-.1,z],5,p.line);
        if(j%4===0)box(r,[x,0,z],[5,4,7],p.enemy,p.ground);
      }else if(s.form==='storm'){
        box(r,[x,0,z],[.8,25,.8],p.line,p.ground);r.segment([x-8,23,z],[x+8,23,z],p.line);
        if(j>1)r.segment([x,23,z],[x-side*6,20,z-18],p.far,.6);
      }else{
        const y=s.form==='desert'?15:7;
        const v=[[x-8,0,z-7],[x+8,0,z-7],[x+8,0,z+7],[x-8,0,z+7],[x-5,y,z-4],[x+4,y,z-4],[x+4,y,z+4],[x-4,y,z+4]];
        r.mesh(v,[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]],p.far,p.ground);
      }
    }
    if(s.form==='lunar'){
      for(let j=0;j<6;j++)ring(r,[72,45,230],25-j*3,p.line,true,.5);
      box(r,[-74,0,130],[14,14,16],p.enemy,p.ground);ring(r,[-74,22,130],12,p.enemy,true);
    }
    if(s.form==='desert'){
      ring(r,[0,55,350],35,p.enemy,true,.7);
      for(let j=0;j<7;j++)r.segment([-34,40+j*4,349],[34,40+j*4,349],p.enemy,.35);
    }
  }
  function debris(r,center,age,s,p){
    const gravity=s.form==='lunar'?2.2:10;
    ring(r,add(center,[0,.4,0]),age*22,p.hot,false,clamp(1-age/2.5));
    for(let j=0;j<60;j++){
      const angle=hash(j+17)*tau,speed=6+hash(j+90)*22,up=8+hash(j+47)*21;
      const point=add(center,[Math.cos(angle)*speed*age,3+up*age-gravity*age*age*.5,Math.sin(angle)*speed*age]);
      if(point[1]<.2)point[1]=.2;
      const fade=clamp(1-age/4.15),col=j%4?p.enemy:p.hot;
      if(j%3){const v=[Math.cos(angle)*2.5,2+Math.sin(s.t*3+j),Math.sin(angle)*2.5];r.segment(point,sub(point,mul(v,.4+fade)),col,fade);}
      else{
        const a=s.t*2+j,size=(.7+hash(j)*1.8)*fade;
        r.polygon([add(point,[Math.cos(a)*size,Math.sin(a)*size,0]),add(point,[-size,0,size]),add(point,[0,size,-size])],col,p.ground);
      }
    }
    for(let j=0;j<5;j++){
      const a=age-j*.13;if(a<0||a>2)continue;
      ring(r,add(center,[Math.sin(j)*a*4,3+a*(5+j*2),0]),Math.sin(a/2*Math.PI)*(5+j*2),j%2?p.hot:p.enemy,true,1-a/2);
    }
  }
  function combat(r,s,p){
    const target=targetAt(s.t),origin=[0,0,0],gun=muzzleAt(origin,target),impact=add(targetAt(s.cycle*12+3.35),[0,2,0]),u=saucerStateAt(s.t);
    tank(r,origin,u.aiming?sub(u.position,[0,2.7,0]):target,s,p);
    if(s.phase<3.35)tank(r,target,origin,s,p,1);
    else {box(r,[impact[0],0,impact[2]],[3.5,1.3,6],p.far,p.ground,.3);if(s.explosion)debris(r,impact,s.blastAge,s,p);}
    const enemy=[-32+Math.sin(s.t*.15)*8,0,63];tank(r,enemy,[8,0,-12],s,p,2);
    tank(r,[47+Math.sin(s.t*.12)*14,0,145],origin,s,p,1);
    if(s.shot){
      const f=(s.phase-2.1)/1.25,from=muzzleAt(origin,targetAt(s.cycle*12+2.1)),a=lerp(from,impact,Math.max(0,f-.1)),b=lerp(from,impact,f);
      r.segment(a,b,p.hot);r.segment(add(a,[.17,0,0]),add(b,[.17,0,0]),p.hot,.8);
    }
    if(s.phase>=2.1&&s.phase<2.35)for(let j=0;j<9;j++){const a=j/9*tau;r.segment(gun,add(gun,[Math.cos(a)*3,Math.sin(a)*3,3]),p.hot,1-(s.phase-2.1)*4);}
    if(s.nearMiss){
      const f=(s.phase-6.1)/1.7,from=muzzleAt(enemy,[8,0,-12]),end=[8,1,-12];
      r.segment(lerp(from,end,Math.max(0,f-.17)),lerp(from,end,f),p.enemy);
    }
    if(s.phase>=7.8&&s.phase<8.6)ring(r,[8,.25,-12],(s.phase-7.8)*16,p.enemy,false,1-(s.phase-7.8)/.8);
    if(s.phase>=8.2&&s.phase<8.8){
      const from=muzzleAt(enemy,[0,5,0]),f=(s.phase-8.2)/.6;
      r.segment(lerp(from,[0,5,0],Math.max(0,f-.22)),lerp(from,[0,5,0],f),p.hot);
    }
    saucerEncounter(r,s,p,u);
  }
  function saucerEncounter(r,s,p,u){
    const pos=u.position,velocity=sub(saucerPosition(s.t+.03),saucerPosition(s.t-.03)),bank=Math.max(-.35,Math.min(.35,velocity[0]*.2));
    const tilt=a=>add(pos,[a[0],a[1]+a[0]*bank,a[2]]);
    for(let j=0;j<32;j++){
      const a=j/32*tau,b=(j+1)/32*tau;
      r.segment(tilt([Math.cos(a)*10,0,Math.sin(a)*10]),tilt([Math.cos(b)*10,0,Math.sin(b)*10]),p.enemy);
      r.segment(tilt([Math.cos(a)*5,2,Math.sin(a)*5]),tilt([Math.cos(b)*5,2,Math.sin(b)*5]),p.line);
      if(j%4===0){r.segment(tilt([Math.cos(a)*10,0,Math.sin(a)*10]),tilt([0,5,0]),p.line,.7);
        const lamp=tilt([Math.cos(a)*8.5,-.4,Math.sin(a)*8.5]);r.segment(lamp,add(lamp,[0,.8+s.treble*.8,0]),p.hot,.8);}
    }
    if(u.active&&Math.hypot(...velocity)>.3){
      const direction=norm(velocity),tail=sub(pos,mul(direction,12));
      for(let j=0;j<3;j++)r.segment(add(tail,[0,j*.6,0]),sub(tail,mul(direction,5+j*4+s.bass*4)),p.line,.5-j*.1);
    }
    if(u.missile){
      // The control point overshoots the decoys, producing a visible hooked pursuit.
      for(let j=0;j<16;j++){
        const a=Math.max(u.start+7.35,s.t-(16-j)*.035),b=Math.max(u.start+7.35,a+.035);
        r.segment(smartShellAt(a),smartShellAt(Math.min(s.t,b)),j>12?p.hot:p.line,.2+j*.05);
      }
      const head=u.missilePosition;r.segment(add(head,[-.35,0,0]),add(head,[.35,0,0]),p.hot);
      if(u.phase<7.6){const muzzle=smartShellAt(u.start+7.35);ring(r,muzzle,(u.phase-7.35)*10,p.hot,true,1-(u.phase-7.35)*4);}
    }
    if(u.chaff){
      const age=u.phase-8.65,fade=1-smooth((age-2.2)/1.65);
      for(let j=0;j<48;j++){
        const angle=hash(j+713)*tau,spread=(1-Math.exp(-age*1.9))*(3+hash(j+46)*11);
        const pos=add(u.decoy,[Math.cos(angle)*spread,Math.sin(angle)*spread*.65-age*hash(j)*2,(hash(j+29)-.5)*spread]);
        const length=.4+hash(j+54)*1.6,spin=s.t*5+j;
        r.segment(add(pos,[Math.cos(spin)*length,Math.sin(spin)*length,0]),add(pos,[-Math.cos(spin)*length,-Math.sin(spin)*length,.6]),j%3?p.hot:p.line,fade*(.55+hash(j)*.45));
      }
    }
    if(u.decoyBlast){
      const age=u.phase-10.3,center=chaffCenter(u.start+10.3);
      ring(r,center,age*15,p.hot,true,1-age/1.7);
      for(let j=0;j<28;j++){
        const angle=hash(j+331)*tau,dir=[Math.cos(angle),Math.sin(angle),(hash(j+66)-.5)*1.5],point=add(center,mul(dir,age*(7+hash(j)*15)));
        r.segment(point,sub(point,mul(dir,2)),p.hot,1-age/1.7);
      }
    }
    if(u.returning){
      const from=add(saucerPosition(u.start+12),[0,-1,0]),to=[-8,.4,-12],f=(u.phase-12)/1.8;
      r.segment(lerp(from,to,Math.max(0,f-.13)),lerp(from,to,f),p.enemy);
      r.segment(add(lerp(from,to,Math.max(0,f-.13)),[.3,0,0]),add(lerp(from,to,f),[.3,0,0]),p.hot,.7);
      if(f<.15)ring(r,from,f*12,p.enemy,true,1-f/.15);
    }
    if(u.returnBlast){
      const age=u.phase-13.8,center=[-8,.3,-12];ring(r,center,age*18,p.enemy,false,1-age/1.8);
      for(let j=0;j<18;j++){
        const a=j/18*tau,point=add(center,[Math.cos(a)*age*13,Math.max(0,age*(9+hash(j)*6)-age*age*8),Math.sin(a)*age*13]);
        r.segment(point,add(point,[0,1.2,0]),j%3?p.enemy:p.hot,1-age/1.8);
      }
    }
  }
  function stroke(c,points,col,width=1){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function blastLight(c,r,s,p){
    if(!s.explosion||s.blastAge>2.8)return;
    const age=s.blastAge,q=r.point(add(targetAt(s.cycle*12+3.35),[0,4+age*7,0]));if(!q)return;
    const radius=Math.max(2,q.scale*(8+age*12)*(1+s.bass*.25)),[x,y]=q.xy;
    c.save();c.globalAlpha=(1-age/2.8)*.48;c.globalCompositeOperation=s.form==='negative'?'source-over':'lighter';
    const g=c.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,p.hot);g.addColorStop(.15,p.enemy+'bb');g.addColorStop(.5,p.enemy+'22');g.addColorStop(1,p.enemy+'00');
    c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2);c.restore();
  }
  function cracks(c,w,h,s,p){
    if(!s.impact)return;
    const age=s.impactAge,fade=1-smooth((age-2.4)/.6),x=w*.69,y=h*.38,scale=Math.min(w,h);
    c.save();c.globalAlpha=fade*.78;
    for(let j=0;j<13;j++){
      const angle=j/13*tau+hash(j)*.25,length=scale*(.15+hash(j+8)*.37),points=[[x,y]];
      for(let k=1;k<=5;k++){
        const f=k/5;if(f>age*8+.08)break;
        points.push([x+Math.cos(angle)*length*f+Math.sin(k*7+j)*scale*.009,y+Math.sin(angle)*length*f+Math.cos(k*4+j)*scale*.012]);
      }
      stroke(c,points,p.hot,.9);
      if(points.length>3){const q=points[3];stroke(c,[q,[q[0]+Math.cos(angle+.8)*length*.3,q[1]+Math.sin(angle+.8)*length*.3]],p.line,.6);}
      if(j%2===0&&age>.15){const a=angle,b=angle+tau/13;stroke(c,[[x+Math.cos(a)*scale*.065,y+Math.sin(a)*scale*.065],[x+Math.cos(b)*scale*.08,y+Math.sin(b)*scale*.08]],p.hot,.6);}
    }
    if(age<.18){c.globalAlpha=(1-age/.18)*.14;c.fillStyle=p.hot;c.fillRect(0,0,w,h);}
    c.restore();
  }
  function hud(c,w,h,s,p,camera,showTitle){
    const unit=Math.min(w,h),pad=Math.max(15,unit*.035),size=Math.max(9,Math.min(13,w*.019));
    c.save();c.strokeStyle=p.line;c.fillStyle=p.line;c.lineWidth=1;c.font=`${size}px monospace`;
    c.globalAlpha=.55;
    for(const [x,y,dx,dy]of[[pad,pad,1,1],[w-pad,pad,-1,1],[pad,h-pad,1,-1],[w-pad,h-pad,-1,-1]])stroke(c,[[x,y+dy*22],[x,y],[x+dx*35,y]],p.line);
    const x=w*.5,y=h*.45,gap=unit*.025,len=unit*.04;
    for(const sign of[-1,1]){stroke(c,[[x+sign*gap,y],[x+sign*(gap+len),y]],p.line);stroke(c,[[x,y+sign*gap],[x,y+sign*(gap+len)]],p.line);}
    c.beginPath();c.arc(x,y,unit*.065,0,tau);c.stroke();
    const rr=Math.min(60,w*.105),rx=pad+rr,ry=h-pad-rr;
    c.beginPath();c.arc(rx,ry,rr,0,tau);c.stroke();c.beginPath();c.arc(rx,ry,rr*.55,0,tau);c.stroke();
    stroke(c,[[rx-rr,ry],[rx+rr,ry]],p.line,.5);stroke(c,[[rx,ry-rr],[rx,ry+rr]],p.line,.5);
    stroke(c,[[rx,ry],[rx+Math.cos(s.t*1.2)*rr,ry+Math.sin(s.t*1.2)*rr]],p.line,1.5);
    for(let j=0;j<4;j++){const a=j*1.7+s.t*.07;c.fillStyle=j?p.line:p.enemy;c.fillRect(rx+Math.cos(a)*rr*.68-1.5,ry+Math.sin(a)*rr*.68-1.5,3,3);}
    c.fillStyle=p.line;
    for(let j=0;j<18;j++){
      const energy=(j%3===0?s.bass:j%3===1?s.mid:s.treble),height=2+energy*(5+(.5+.5*Math.sin(j*1.7+s.t*5))*13);
      c.fillRect(w*.5-43+j*5,h-pad-height,2,height);
    }
    c.globalAlpha=.8;c.fillStyle=p.line;c.textAlign='right';
    c.fillText(camera.name,w-pad,h-pad-22);c.fillText(`ARMOUR ${s.impact?'72':'100'} / RANGE ${Math.round(Math.hypot(...targetAt(s.t)))} M`,w-pad,h-pad-7);
    if(s.nearMiss||s.impact){c.fillStyle=p.enemy;c.fillText(s.impact?'IMPACT / OPTICS CRAZED':'INCOMING / CLOSE PASS',w-pad,h-pad-42);}
    const u=saucerStateAt(s.t);
    if(u.active){
      c.fillStyle=u.returning?p.enemy:p.hot;
      c.fillText(u.returning?'SAUCER / RETURN FIRE':u.decoyBlast?'DECOY HIT / TARGET EVADED':u.chaff?'CHAFF / GUIDANCE DIVERTED':u.missile?'SMART SHELL / PURSUIT':u.aiming?'SAUCER / TARGET LOCK':'SAUCER / EVASIVE',w-pad,h-pad-60);
    }
    if(showTitle){c.textAlign='center';c.font=`${Math.max(16,Math.min(26,w*.037))}px monospace`;c.fillStyle=p.hot;c.fillText('VECTOR BATTLE',w*.5,pad+20);c.font=`${size}px monospace`;c.fillStyle=p.line;c.fillText(forms.find(([id])=>id===s.form)[1].toUpperCase(),w*.5,pad+40);}
    c.restore();
  }
  function draw(c,w,h,time,{form='emerald',bass=0,mid=0,treble=0,showTitle=true}={}){
    const s=stateAt(time,form,{bass,mid,treble}),p=palettes[s.form],camera=cameraAt(s);
    c.save();c.fillStyle=p.sky;c.fillRect(0,0,w,h);
    const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,p.sky);sky.addColorStop(.65,p.ground);sky.addColorStop(1,p.sky);c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.globalAlpha=s.form==='negative'?.2:.5;c.fillStyle=p.line;
    for(let j=0;j<95;j++)c.fillRect(hash(j+1)*w,hash(j+119)*h*.4,hash(j+211)>.9?2:1,1);c.globalAlpha=1;
    const shake=s.impact?Math.exp(-s.impactAge*5)*(2+s.bass*4):0;
    c.save();c.translate(Math.sin(s.t*72)*shake,Math.cos(s.t*57)*shake);
    camera.eye=add(camera.eye,[Math.sin(s.t*2)*s.bass*.15,Math.sin(s.t*3)*(.08+s.bass*.22),0]);
    const r=renderer(c,w,h,camera,p);scenery(r,s,p);combat(r,s,p);r.flush();blastLight(c,r,s,p);c.restore();
    if(s.form==='storm'){
      c.save();c.globalAlpha=.23;c.strokeStyle=p.line;c.lineWidth=.6;c.beginPath();
      for(let j=0;j<95;j++){const x=hash(j+69)*w,y=(hash(j+9)*h+s.t*240)%h;c.moveTo(x,y);c.lineTo(x-3,y+12+s.treble*14);}c.stroke();
      if(s.phase>4.5&&s.phase<5){c.globalAlpha=Math.sin((s.phase-4.5)*Math.PI*2)*.7;stroke(c,[[w*.82,0],[w*.77,h*.13],[w*.81,h*.12],[w*.72,h*.33]],p.hot,2);}
      c.restore();
    }
    c.save();c.globalAlpha=.035+s.treble*.035;c.fillStyle=p.line;for(let y=0;y<h;y+=5)c.fillRect(0,y,w,1);c.restore();
    // Spectral light breathes with the song without forcing every object to bounce.
    c.save();c.globalAlpha=s.bass*.045;c.fillStyle=p.line;c.fillRect(0,h*.25,w,h*.75);c.restore();
    cracks(c,w,h,s,p);hud(c,w,h,s,p,camera,showTitle);c.restore();
    return{...s,scene:s.form,view:camera.name,saucer:saucerStateAt(s.t)};
  }
  return{forms,recipes,stateAt,cameraAt,targetAt,muzzleAt,saucerStateAt,saucerPosition,smartShellAt,chaffCenter,draw};
})();
