window.HiddenInPlainSight = (() => {
  const modes = [
    ['gallop','Wild Horses / Fire Opal','#210c36','#612057','#cd3553','#ff7940','#ffd687','#fff6c9'],
    ['jets','Mach Two / Electric Ice','#060c32','#102879','#1854bf','#00b9d3','#6afffb','#f4ffff'],
    ['swifts','Swifts / Evening Gold','#181139','#613a80','#bc5998','#fe9975','#ffdb66','#fff9e1'],
    ['manta','Manta Ballet / Blue Lagoon','#031c39','#00456a','#017d82','#07c999','#a9f373','#eeffd4'],
    ['wings','Butterfly Effect / Ultraviolet','#1e0939','#411881','#8937cf','#ed49ac','#ffa9d7','#fcf3ff']
  ];
  const forms=modes.map(([id,name])=>[id,name]);
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI}=Math, tau=PI*2, clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  let cache;

  // The same seamless printed tile supplies both layers. No fresh random noise per frame.
  function prepare(mode){
    let seed=1297;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const tile=document.createElement('canvas'), layer=document.createElement('canvas');
    tile.width=tile.height=512;
    const g=tile.getContext('2d'), colors=mode.slice(2);
    g.fillStyle=colors[0];g.fillRect(0,0,512,512);
    for(let i=0;i<22000;i++){
      const x=rand()*512,y=rand()*512,r=(i<3200?6:1.2)*(1+rand()*1.6);
      const q=tau/512, flow=2*sin(q*x*3+sin(q*y*6))+cos(q*y*5+sin(q*x*4));
      const tone=clamp(.69*rand()+.145+.15*sin(flow*3+q*y*4));
      g.fillStyle=colors[Math.floor(tone*5.99)];
      const dx=r*cos(flow),dy=r*sin(flow);
      for(const a of [x,x<25?x+512:x-512])for(const b of [y,y<25?y+512:y-512]){
        if(a>537||a< -25||b>537||b< -25)continue;
        g.beginPath();
        if(mode[0]==='jets'){
          g.moveTo(a-dx,b-dy);g.lineTo(a+dx,b+dy);g.lineTo(a-dy,b+dx);
        }else if(mode[0]==='manta'||i%4===0){
          g.arc(a,b,r*.67,0,tau);
        }else{
          g.ellipse(a,b,r,r*.43,flow,0,tau);
        }
        g.fill();
      }
    }
    return {mode,layer,pattern:g.createPattern(tile,'repeat')};
  }

  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const mode=modes.find(m=>m[0]===form)||modes[0];
    if(cache?.mode!==mode)cache=prepare(mode);
    const {layer,pattern}=cache;
    const t=time/1000,B=clamp(bass),M=clamp(mid),T=clamp(treble);
    const unit=Math.min(w/510,h/405),W=w/unit,H=h/unit;
    const res=Math.min(1,1600/Math.max(w,h));
    const width=Math.round(w*res),height=Math.round(h*res);
    if(layer.width!==width||layer.height!==height){layer.width=width;layer.height=height;}
    const g=layer.getContext('2d');
    const phase=(t+4)%11, reveal=smooth(phase/1.1)*smooth((11-phase)/1.3);
    const depth=reveal*(.69+.21*B+.1*sin(t*2));
    const speed=mode[0]==='jets'?105:mode[0]==='gallop'?49:12;
    const scroll=(-t*speed)%256, drift=12*sin(t*.52);
    function texture(ctx,x,y){
      ctx.save();ctx.translate(x,y);ctx.scale(.5,.5);
      ctx.fillStyle=pattern;ctx.fillRect(-W-2*x,-H-2*y,2*W,2*H);ctx.restore();
    }
    function at(x,y,s,r,fn){
      g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore();
    }
    function silhouette(d){g.fill(new Path2D(d));}
    function oval(x,y,a,b,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill();}
    function stroke(n,...p){
      g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.lineWidth=n;g.stroke();
    }
    function hole(x,y,a,b,r=0){
      g.save();g.globalCompositeOperation='destination-out';oval(x,y,a,b,r);g.restore();
    }
    function horse(q){
      const bob=sin(q*2)*5;
      g.translate(0,bob);
      // Offset the two pairs so the legs gather under the belly, then stretch into suspension.
      for(const side of [-1,1])for(const front of [-1,1]){
        const p=q+side*.83+(front<0?.48:0), extension=sin(p);
        const x=front*54,k=x+front*28*extension+front*12,y=39+10*front*cos(p);
        const foot=x+front*(68*extension-7),ground=89-bob-39*Math.max(0,front*cos(p))-13*extension**2;
        stroke(20,x,-3,k,y-8);stroke(11,k,y-10,k,y,foot,ground);
        stroke(7,foot,ground,foot+5,ground+8);oval(foot+7,ground+9,9,5,-.18);
      }
      for(let j=0;j<9;j++){
        g.beginPath();g.moveTo(-65,-27+j);
        g.bezierCurveTo(-111,-62+j,-112,12+j,-171-j*2,8+j*2+18*sin(q+j*.26));
        g.lineWidth=5-j*.42;g.stroke();
      }
      silhouette('M-86 -7 Q-90 -45 -45 -39 Q25 -32 52 -48 Q83 -110 113 -85 L101 -49 Q98 12 59 18 Q26 30 -7 15 L-56 22 Q-82 22 -86 -7');
      for(let j=0;j<10;j++)stroke(5,89-j*4,-79+j*4,55-j*5,-76+j*4+8*sin(q+j*.6));
      at(94,-74,1,.12*cos(q),()=>{
        silhouette('M-16 7 L-9 -31 L3 -15 L13 -33 L15 -12 Q25 -14 32 5 L57 27 Q58 41 44 41 L16 26 Q-11 32 -16 7');
        hole(17,3,3.7,2.6);hole(49,30,2.6,2);
      });
    }
    function jet(q){
      const bank=.62+.37*cos(q);
      g.scale(1,bank);
      silhouette('M144 0 Q124 -12 65 -14 L27 -21 L-60 -114 L-78 -114 L-49 -23 L-86 -20 L-115 -49 L-129 -49 L-119 -11 L-130 -10 L-130 10 L-119 11 L-129 49 L-115 49 L-86 20 L-49 23 L-78 114 L-60 114 L27 21 L65 14 Q124 12 144 0');
      hole(76,0,23,6);
      for(let d of [-1,1])stroke(2,-129,d*6,-210-90*B,d*(9+7*sin(q)));
    }
    function swift(q){
      const flap=sin(q), span=105+flap*19;
      silhouette('M-98 -30 L-33 -17 Q15 -25 40 -11 Q64 -15 68 -5 L88 0 L65 6 Q48 20 18 16 L-33 15 L-98 29 L-56 0 Z');
      for(const side of [-1,1]){
        g.save();g.scale(1,side);
        g.beginPath();g.moveTo(28,10);
        g.quadraticCurveTo(5+flap*22,94,-99+flap*37,span);
        g.quadraticCurveTo(-37,62,-32,8);g.fill();g.restore();
      }
    }
    function manta(q){
      g.beginPath();g.moveTo(0,38);g.bezierCurveTo(6,91,47*sin(q),124,43*cos(q),176);g.lineWidth=4;g.stroke();
      for(const d of [-1,1]){
        g.save();g.scale(d,1);
        const reach=151+22*sin(q),tip=-8+34*cos(q);
        g.beginPath();g.moveTo(-1,-47);g.lineTo(19,-47);
        g.bezierCurveTo(54,-60,104,-42,reach,tip);
        g.bezierCurveTo(87,tip-1,47,56,-1,56);g.fill();
        stroke(10,18,-40,29,-62,25,-73);hole(38,-34,4,3);
        for(let i=0;i<4;i++)hole(24,-18+i*9,10,1.5,-.28);
        g.restore();
      }
    }
    function butterfly(q){
      oval(0,0,9,57);
      for(const d of [-1,1]){
        g.save();g.scale(d,1);stroke(2,0,-49,17,-79,28,-86);oval(28,-86,4,4);
        g.scale(.63+.36*cos(q),1);
        silhouette('M0 -22 Q151 -167 120 -52 Q117 -18 68 5 Q132 83 42 75 L32 103 L24 68 Q1 49 0 -22');
        hole(78,-42,17,11,-.65);hole(54,40,11,14);
        for(let j=0;j<5;j++)hole(40+j*15,-39-j*9,4,4);
        g.restore();
      }
    }
    c.save();c.translate(w/2,h/2);c.scale(unit,unit);
    texture(c,scroll,drift);
    g.save();g.clearRect(0,0,width,height);
    g.scale(width/W,height/H);g.translate(W/2,H/2);
    g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';
    const spread=Math.min(H*.34,228);
    switch(mode[0]){
      case 'gallop':
        for(const d of [-1,1])at(d*W*.29+29*sin(t+d),-spread,.51,.03,()=>horse(t*8+d));
        at(23+W*.085*sin(t*.81),27+7*sin(t*7),1.13+.07*cos(t)+B*.05,-.05,()=>horse(t*8.2));
        break;
      case 'jets':
        for(const d of [-1,1])at(-W*.18+45*cos(t),d*spread,.61,.17*sin(t),()=>jet(t*1.7+d));
        at(W*.18*sin(t*.88),25*sin(t*1.76),1.06+.25*sin(t*.88)+B*.09,.21*cos(t*1.76),()=>jet(t*1.7));
        break;
      case 'swifts':
        for(let j=0;j<8;j++){
          const a=t*.49+j*tau/8;
          at(.41*W*cos(a),.4*H*sin(a),.27+.13*cos(a),a+PI/2,()=>swift(t*7+j));
        }
        at(35*sin(t),15*cos(t*2),1.03+.09*B,.38*sin(t*.84),()=>swift(t*5+M));
        break;
      case 'manta':
        for(const d of [-1,1])at(d*W*.33,spread*cos(t*.5+d),.42,d*.26,()=>manta(t*2+d));
        at(22*cos(t),-25+24*sin(t*.8),.98+.16*sin(t*.8)+.08*B,.24*sin(t),()=>manta(t*2.4));
        break;
      case 'wings':
        for(let j=0;j<10;j++){
          const x=W*(.43*sin(t*.56+j*13)),y=H*(.58-(t*.08+j*.367)%1.16);
          at(x,y,.21+.08*sin(j),.6*cos(j+t),()=>butterfly(t*9+j));
        }
        at(36*cos(t*.81),12*sin(t*2),1.18+.1*B,.26*sin(t*1.3),()=>butterfly(t*6+.45*M));
        break;
    }
    // Paint only inside the moving silhouettes; align the layers at the end of each reveal.
    g.globalCompositeOperation='source-in';
    texture(g,scroll+(t*88)%256,drift+30+14*sin(t));
    g.globalCompositeOperation='source-atop';
    g.globalAlpha=depth*.72;
    const light=g.createLinearGradient(-140,-148,116,160);
    light.addColorStop(0,mode[7]);light.addColorStop(.58,mode[6]);light.addColorStop(1,mode[7]);
    g.fillStyle=light;g.fillRect(-W/2,-H/2,W,H);
    g.globalAlpha=reveal*(.16+T*.61);
    const x=W*((t*.32)%1.5-.75);
    const flash=g.createLinearGradient(x-70,-40,x+70,40);
    flash.addColorStop(0,'#ffffff00');flash.addColorStop(.5,'#fff');flash.addColorStop(1,'#ffffff00');
    g.fillStyle=flash;g.fillRect(-W/2,-H/2,W,H);
    g.restore();
    c.fillStyle=mode[2];c.globalAlpha=.37*depth;c.fillRect(-W/2,-H/2,W,H);
    c.globalAlpha=reveal;
    c.drawImage(layer,-W/2,-H/2,W,H);c.restore();
  }
  return {forms,recipes,draw};
})();
