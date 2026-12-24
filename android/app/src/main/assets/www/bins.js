window.GreenBin = (() => {
  const forms = [
    ['november','Lancashire November'], ['summer',"The Summer of '68"],
    ['third','The Third Man'], ['curtain','Behind the Iron Curtain'],
    ['chrome','Kodachrome'], ['domestic','Domestic Intelligence'],
    ['widow',"The Widow's Walk"], ['operation','Operation Green Bin'],
    ['real','Everything Is Real']
  ];
  const recipes = forms.map(([form,name]) => ({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI} = Math, frac=x=>x-Math.floor(x), rand=n=>frac(7381.2*sin(74*n+1));
  const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
  const W=1280,H=720;
  const assets={};
  let water,layer,detail;
  function surface(w,h){
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    return canvas.getContext('2d');
  }
  const looks=[
    'none','sepia(.26) saturate(1.55)','grayscale(1) contrast(1.28)',
    'sepia(.48) hue-rotate(70deg) saturate(.68)','sepia(.37) saturate(1.35) contrast(.91)',
    'contrast(1.12)','grayscale(.91) brightness(.83)','saturate(1.28)','hue-rotate(-16deg)'
  ];
  const cycle=315.72;
  const prologues=[
    ['street','kitchen','hands'],['bike','dance','wedding'],['car','bridge','train'],
    ['train','exchange','sub'],['birthday','wedding','garden'],['drawer','bulb','bird'],
    ['bread','bed','alone'],['block','radio','curlers'],['pool','watch','dance']
  ];
  // Seconds in the original WAV. Other tracks follow a condensed, looping edit.
  const cuts=[
    [0,'street'],[13,'kitchen'],[22,'hands'],[30,'garden'],[37,'watch'],[43,'pool'],
    [51,'wedding'],[58,'train'],[67,'bike'],[74,'dance'],[80,'pool'],[89,'bulb'],
    [96,'hands'],[102,'drawer'],[109,'kitchen'],[117,'car'],[122,'exchange'],
    [127,'bridge'],[133,'wedding'],[139,'birthday'],[146,'chairs'],[153,'bird'],
    [159,'radio'],[164,'fire'],[169,'sub'],[174,'toast'],[187,'dance'],[193,'street'],
    [199,'kitchen'],[205,'chairs'],[214,'hands'],[224.3,'bread'],[231,'beans'],
    [236,'sink'],[239,'bed'],[243,'book'],[247,'listening'],[252,'alone'],
    [261.9,'kitchen'],[267,'smile'],[271,'return'],[277,'dance'],[283,'green'],
    [294,'block'],[305,'radio'],[308,'curlers'],[311,'bow'],[315.72,'black']
  ];
  const groups={
    extra:['beans','listening','young','smile'],
    plate:['street','kitchen','dance','bread'],
    past:['bike','wedding','birthday','train','exchange','fire','car','bridge','sub'],
    home:['hands','toast','bulb','drawer','chairs','garden','sink','bed','book'],
    watch:['radio','curlers','bird','bow']
  };
  const frames={};
  for(const [key,names] of Object.entries(groups)){
    const n=Math.sqrt(names.length);
    names.forEach((name,j)=>frames[name]=[key,n,j%n,Math.floor(j/n)])
  }
  function paint(c,name,x=0,y=0,w=W,h=H){
    const [key,n,col,row]=frames[name],im=assets[key];
    const a=im.width/n,b=im.height/n;
    c.drawImage(im,col*a+6,row*b+6,a-12,b-12,x,y,w,h)
  }
  function draw(out,w,h,time,{form,bass=0,mid=0,treble=0,progress=null}={}){
    if(!w||!h)return;
    for(const key of ['plate','cast','extra','home','past','watch']){
      if(!assets[key]){
        const im=assets[key]=new Image();
        im.src='bins-'+key+'.webp'
      }
    }
    if(Object.values(assets).some(im=>!im.width||im.complete===false)){
      out.fillStyle='#101b27';out.fillRect(0,0,w,h);return
    }
    layer ||= surface(W,H);
    detail ||= surface(W,H);
    water ||= surface(768,432);
    const c=layer,mode=Math.max(0,forms.findIndex(([id])=>id===form));
    const sync=progress!==null,playhead=time/1000*cycle/154,loop=sync?0:Math.floor(playhead/cycle);
    const t=sync?Math.min(cycle-.001,progress*cycle):playhead%cycle;
    const ix=cuts.findIndex(([end])=>end>t)-1;
    const motion=Math.min(1,(bass+mid+treble)*4);
    function sceneName(j){
      if(!sync&&j<3)return prologues[mode][j];
      const name=cuts[j][1];
      if(cuts[j][0]>=193)return name;
      if(name==='hands'&&mode===8)return 'watch';
      if(name==='garden'&&(mode===5||mode===7||loop%3===2))return 'radio';
      if(name==='exchange'&&mode===1)return 'dance';
      if(mode===7&&name==='train')return 'block';
      if(mode===5&&name==='wedding'&&j===6)return 'drawer';
      if(mode===3&&name==='radio')return 'bridge';
      if(mode===6&&name==='garden')return 'listening';
      if(name==='chairs'&&mode===7)return 'curlers';
      if(name==='car'&&mode===4)return 'birthday';
      if(name==='bulb'&&loop%2)return 'watch';
      return name
    }
    function at(ctx,x,y,z,r,fn){
      ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(z,z);fn();ctx.restore()
    }
    function fade(ctx,a,fn){
      if(a<=0)return;
      ctx.save();ctx.globalAlpha*=Math.min(1,a);fn();ctx.restore()
    }
    function glow(ctx,x,y,r,color,intensity){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
      fade(ctx,intensity,()=>{ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)})
    }
    function oval(ctx,x,y,a,b){
      ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,PI*2)
    }
    function weather(snow=false){
      c.strokeStyle='#c4e3ef55';c.lineWidth=1.2;c.beginPath();
      for(let j=0;j<210+treble*160;j++){
        const y=frac(rand(j)+t*(snow?.075:.68)*(.6+rand(j+6)))*H;
        const x=frac(rand(j+8)-t*.035)*W;
        c.moveTo(x,y);c.lineTo(x-(snow?1:3),y+(snow?2:11))
      }
      c.stroke();
      if(!snow)for(let j=0;j<22+mid*25;j++){
        const q=frac(t*1.14+rand(j)),x=W*rand(j+33),y=480+230*rand(j+16);
        fade(c,1-q,()=>{oval(c,x,y,39*q,7*q);c.stroke()})
      }
    }
    function vapour(x,y){
      for(let j=0;j<16;j++){
        const q=frac(t*.16+j/16);
        glow(c,x+sin(7*q+t)*q*(23+mid*15),y-q*145,14+q*42,'#ffefe3',.085*(1-q)*motion)
      }
    }
    function couple(ctx,x,y,z){
      const turn=sin(t*1.15),sway=sin(t*1.15+.7);
      at(ctx,x+z*28*turn,y+z*6*sway,z,.044*sway,()=>{
        ctx.scale(.95+.05*cos(t*1.15),1);
        // Keep their faces together while the hem trails the turn.
        for(let j=0;j<32;j++){
          const flutter=Math.max(0,(j-13)/19);
          const drift=flutter*(13+mid*22)*sin(t*2-j*.19);
          ctx.drawImage(assets.cast,780,j*32,756,32,-370+drift,-1003+j*32,756,33)
        }
      })
    }
    function old(ctx,x,y,z,walk){
      at(ctx,x,y,z,0,()=>{
        const step=sin(t*5)*walk;
        for(let j=0;j<32;j++){
          const stride=Math.max(0,(j-21)/10)*step;
          ctx.drawImage(assets.cast,0,j*32,765,32,-380+stride*30,-984+j*32,765,33)
        }
      })
    }
    function terrace(ctx){
      paint(ctx,'dance');
      for(let j=0;j<15;j++)glow(ctx,180+j*68,80+55*sin(j*.26),19,'#ffbc47',.24+mid*.45);
      couple(ctx,650,679,.59)
    }
    function puddle(x,y,z,alone,amount){
      water.save();water.scale(.6,.6);
      if(alone){
        paint(water,'street');old(water,640,700,.66,0)
      }else terrace(water);
      water.restore();
      fade(c,amount,()=>{
        at(c,x,y,z,0,()=>{
          c.beginPath();
          for(let j=0;j<=96;j++){
            const a=j*PI/48,r=1+.046*sin(7*a)+.027*sin(19*a);
            c.lineTo(267*r*cos(a),110*r*sin(a))
          }
          c.closePath();c.clip();
          for(let j=0;j<108;j++){
            const ripple=alone?0:sin(j*.37+t*4)*(.65+treble*5)+sin(j*.9-t*3)*.65;
            fade(c,Math.min(1,j/11,(108-j)/13),()=>{
              c.drawImage(water.canvas,0,428-4*j,768,4,-292+ripple,-116+j*2.15,584,3)
            })
          }
        })
      })
    }
    function street(name,p){
      const alone=name==='alone',opening=name==='street',back=name==='return';
      paint(c,'street');
      const light=alone?0:opening?ease(p*6):1;
      fade(c,1-light,()=>{
        c.fillStyle='#141e2df5';c.fillRect(512,269,154,103);
        c.fillStyle='#071425ae';c.fillRect(0,0,W,H)
      });
      if(light)glow(c,598,320,192,'#ffb03d',(.22+bass*.24)*light);
      if(!alone){
        vapour(434,63);
        const car=frac(t*.09)*2200-400;
        glow(c,car,442,270,'#fdf1cf',.29);
        glow(c,car+130,490,190,'#fdf1cf',.26)
      }
      const walk=opening?ease((p-.14)*1.3):1;
      const x=opening?walk*820-180:645;
      if(!opening||p>.13){
        c.fillStyle='#10152285';oval(c,x,462,161,10);c.fill();
        old(c,x,462,.355,opening&&walk<.99?1:0);
        const amount=opening?.28:alone?.52:.9;
        puddle(x,583,1,alone||opening||name==='green',amount)
      }
      if(!alone)weather();
      if(back||name==='pool'||(mode===8&&opening)){
        const enter=ease((p-(mode===8?.28:.58))/(mode===8?.72:.42));
        fade(c,enter,()=>at(c,640,583-223*enter,.39+.61*enter,0,()=>{
          c.translate(-640,-360);terrace(c)
        }))
      }
    }
    function block(p){
      // A survey along the terrace. The one wrong bin is the last one illuminated.
      const z=4-3*ease(p*1.85);
      at(c,640+Math.min(.9,w/h)*254*(z-1),419,z,0,()=>{
        c.translate(-640,-419);
        paint(c,'street');
        const sky=c.createLinearGradient(0,0,0,230);
        sky.addColorStop(0,'#0b1429');sky.addColorStop(1,'#595765');
        c.fillStyle=sky;c.fillRect(0,0,W,230);
        for(let j=0;j<13;j++){
          const x=640+(j-6)*104;
          const dark=j===6?0:ease((p-.43-(j>6?j-1:j)*.042)*35);
          c.save();c.beginPath();c.rect(x-52,0,104,475);c.clip();
          paint(c,'street',x-115,170,248,354);
          if(j===6){
            c.fillStyle='#e3c2a8b0';c.fillRect(x-16,307,5+8*sin(p*22)**2,40)
          }
          fade(c,dark,()=>{c.fillStyle='#061322de';c.fillRect(x-53,169,106,307)});
          c.restore();
          glow(c,x,477,47,'#ffa942',.4*(1-dark))
        }
        for(let j=0;j<13;j++){
          const x=640+(j-6)*104;
          c.save();
          if(j===6)c.filter='grayscale(1) brightness(.42)';
          c.drawImage(assets.cast,453,431,305,557,x-29,408,58,106);c.restore();
          if(j===6){
            c.fillStyle='#060b11';c.fillRect(x-19,426,38,34);
            c.fillStyle='#ffebc1';c.font='bold 24px Georgia';c.fillText('23',x-14,450)
          }
        }
      });
      weather()
    }
    function lens(x,y,r,name,p){
      fade(c,.88*sin(PI*p),()=>{
        c.save();oval(c,x,y,r,r);c.clip();
        paint(c,name,x-r*1.78,y-r,r*3.56,r*2);
        if(name==='dance')couple(c,x,y+r,r/536);
        glow(c,x-r*.55,y-r*.61,r*.79,'#fffada',.55);
        c.restore()
      })
    }
    // Displace a small part of a painting, tapering to zero at its edges.
    function gesture(x,y,rx,ry,dx,dy){
      c.save();c.beginPath();c.rect(x-rx,y-ry,rx*2,ry*2);c.clip();
      const step=ry/12;
      for(let j=-12;j<12;j++){
        const a=y+j*step,b=a+step;
        const u=(1+cos(PI*j/12))/2,v=(1+cos(PI*(j+1)/12))/2;
        c.drawImage(detail.canvas,x-rx,a,rx*2,step,x-rx+dx*u,a+dy*u,rx*2,step+dy*(v-u)+.7)
      }
      c.restore()
    }
    function animatePanel(name,p){
      const breathe=sin(2.2*t)*motion,turn=ease(p);
      if(name==='kitchen'){
        gesture(383,138,52,21,0,-3*mid-2*breathe);
        gesture(370,502,210,165,11*breathe,8*cos(2.2*t)*motion)
      }
      if(name==='bed')gesture(359,303,345,235,48*turn,-6*turn);
      if(name==='toast')gesture(607,529,212,130,21*breathe,-6*breathe);
      if(name==='bow')gesture(611,529,250,156,30*turn,16*turn);
      if(name==='curlers')gesture(777,229,144,61,0,19*turn);
      if(name==='radio')gesture(830,569,342,132,11*turn,46*turn);
      if(name==='exchange')gesture(688,394,300,169,43*turn,9*breathe);
      if(name==='hands')gesture(575,260,307,122,-11*turn,12*turn);
      if(name==='bulb')gesture(842,108,155,100,6*breathe,2*breathe);
      if(name==='smile')gesture(616,326,81,58,0,-9*turn)
    }
    function scene(j){
      const [start]=cuts[j],p=Math.min(1,(t-start)/(cuts[j+1][0]-start)),name=sceneName(j);
      const empty=['beans','listening','alone','bread','bed','book','sink'].includes(name);
      const outside=['street','alone','return','pool','green'].includes(name);
      const tilt=mode===2&&!empty?.081*sin(t*.17):0;
      const descent=(name==='pool'||name==='return')?.48*sin(PI*p):0;
      const z=name==='green'?1.1+ease(p)*1.44:empty||name==='block'?1:1.02+.18*ease(p)+bass*.012+Math.abs(tilt)*2+descent;
      const focus=name==='green'?736:name==='bow'?830:name==='pool'||name==='return'?640:640+135*sin(j);
      const fy=outside?520:340;
      c.save();c.translate(focus,fy);c.rotate(tilt);c.scale(z,z);c.translate(-focus,-fy);
      if(outside)street(name,p);
      else if(name==='block')block(p);
      else if(name==='dance')terrace(c);
      else{
        paint(detail,name==='watch'?'hands':name);
        c.drawImage(detail.canvas,0,0);
        animatePanel(name,p);
        if(name==='kitchen'){
          vapour(646,597);vapour(832,605);
          if(t<124)lens(104,608,88,'bike',p)
        }
        if(name==='car'||name==='bird')weather();
        if(name==='train'||name==='bridge')weather(true);
        if(name==='fire')for(let n=0;n<15;n++)glow(c,200+n*44,237+78*sin(n+t),128,'#ff842f',.1+.14*mid);
        if(name==='radio')glow(c,969,357,64,'#ffb447',.3+mid);
        if(name==='toast')fade(c,ease((p-.22)*3),()=>{
          paint(detail,'young');c.drawImage(detail.canvas,0,0);
          gesture(730,552,233,128,18*sin(2*t)*motion,-6*sin(t)*motion)
        });
        if(name==='hands'||name==='watch'){
          vapour(189,432);vapour(1197,436);
          if(name==='watch'||mode===8)lens(1065,325,42+ease(p)*95,'dance',p)
        }
        if(name==='chairs'){
          glow(c,541,480,180,'#ff912a',.19+treble*.4);
          fade(c,.57*sin(PI*p),()=>paint(c,'birthday',1078,55,176,154))
        }
        if(name==='garden')for(let n=0;n<36;n++){
          const q=frac(rand(n)+t*.78);
          c.fillStyle='#f9d991';c.fillRect(620-48*q+rand(n)*50,439+q*q*210,3,4)
        }
        if(name==='birthday')glow(c,625,612,146,'#ffbc49',.25+.13*sin(t*8));
        if(name==='car')glow(c,861,567,195,'#ffe9bd',.24+.19*sin(t));
        if(name==='bulb')glow(c,837,72,218,'#ffca82',ease((p-.3)*7));
        if(name==='sub'){
          for(let n=0;n<55;n++){
            c.fillStyle='#ddefff42';c.fillRect(1250*rand(n)+sin(n+t)*35,515+rand(n+10)*202,36,1.8)
          }
        }

      }
      c.restore();
      out.save();
      const scale=Math.max(w/W,h/H);
      out.filter=empty?'grayscale(.96) brightness(.76)':looks[mode];
      const centre=name==='watch'?1020:name==='bow'?715:name==='green'?738:640;
      const left=Math.max(w-W*scale,Math.min(0,w/2-centre*scale));
      out.drawImage(c.canvas,left,(h-H*scale)/2,W*scale,H*scale);
      out.restore()
    }
    const dissolve=Math.min(1.35,(cuts[ix+1][0]-cuts[ix][0])*.25);
    const into=t-cuts[ix][0];
    if(ix&&into<dissolve&&t<305){
      scene(ix-1);fade(out,ease(into/dissolve),()=>scene(ix))
    }else scene(ix);
    if(t<1.6||t>315.12){
      out.fillStyle='#010305';fade(out,t<1.6?1-ease(t/1.6):ease((t-315.12)/.18),()=>out.fillRect(0,0,w,h))
    }
  }
  return {forms,recipes,draw}
})();
