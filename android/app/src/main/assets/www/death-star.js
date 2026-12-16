window.DeathStar = (() => {
  const modes = [
    ['corona','The Captive Sun','#60eaff','#ff962e','#102964','orbit fleet hull shaft nova'],
    ['razor','Razor Squadron','#ff335f','#00ffdc','#481339','fleet hull fleet orbit'],
    ['foundry','City of Brass','#ffb43d','#63faff','#532313','hull orbit hull shaft'],
    ['vent','Into the Vent','#80ff97','#dd56ff','#10334d','shaft hull shaft nova'],
    ['flare','Supernova','#cb8aff','#ff6030','#361376','nova orbit fleet nova shaft']
  ];
  const forms=modes.map(([id,name])=>[id,name]);
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI}=Math, tau=2*PI, ink='#050817', white='#f7ffff';
  const unit=x=>Math.min(1,Math.max(0,x)), smooth=x=>unit(x)**2*(3-2*unit(x));
  const frac=x=>x-Math.floor(x), rand=i=>frac(43758.5453*sin(i*78.233+4.3));
  const stars=Array.from({length:460},(_,i)=>[rand(i),rand(i+500),rand(i+990)]);
  let cached;
  // Prepaint the thousands of tiny radial plates and windows just once per palette.
  function city(accent){
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=1280;
    const g=sheet.getContext('2d');
    g.translate(640,640);
    const metal=['#131c32','#435671','#8793ae','#2b3950','#64758e','#192942','#9aaac3'];
    for(let i=0;i<240;i++){
      g.rotate(tau/240);
      const n=i%20, end=480+rand(i)*33+(n<5?69:0);
      g.fillStyle=ink;g.fillRect(196,-9,end-190,18);
      for(let j=0;j<20;j++){
        const a=i*20+j,r=205+j*(end-205)/20;
        g.fillStyle=metal[Math.floor(rand(a)*7)];g.fillRect(r,-r*.013,11+rand(a+41)*4,r*.025);
        g.fillStyle='#070f22';g.fillRect(r,-r*.012,9,2);
        if(rand(a+7)>.49){
          g.fillStyle=a%4?accent:white;g.fillRect(r+3,1,2+rand(a+8)*6,2);
        }
      }
      if(n===2){g.fillStyle=white;g.fillRect(558,-1,64,2);g.fillStyle=accent;g.fillRect(604,-3,20,6);}
    }
    for(const r of [204,222,295,352,365,472]){
      g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=12;g.strokeStyle=ink;g.stroke();
      g.lineWidth=3;g.strokeStyle=r===352||r===222?accent:'#8b9ab2';g.stroke();
    }
    cached={accent,sheet};return sheet;
  }
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const [, ,ice,fire,sky,sequence]=modes.find(m=>m[0]===form)||modes[0];
    const t=time/1000, list=sequence.split(' '), shot=list[Math.floor(t/10)%list.length], u=frac(t/10);
    const B=unit(bass),M=unit(mid),T=unit(treble), scale=Math.min(w/610,h/600),W=w/scale,H=h/scale;
    const size=Math.hypot(W,H), roll=.23*sin(t*.71);
    function rect(col,x,y,b,d){c.fillStyle=col;c.fillRect(x,y,b,d);}
    function at(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();}
    function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();}
    function line(col,n,x,y,X,Y){
      c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    }
    function poly(col,...p){
      c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.closePath();c.fillStyle=col;c.fill();
    }
    function ring(r,col,n,start=0,len=tau){
      c.beginPath();c.arc(0,0,r,start,start+len);c.strokeStyle=col;c.lineWidth=n;c.stroke();
    }
    function glow(x,y,r,col,alpha=1){
      c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(.24,col+'75');g.addColorStop(1,col+'00');
      rect(g,x-r,y-r,2*r,2*r);c.restore();
    }
    function beam(x,y,X,Y,col,width=1){
      line(col+'32',width*10,x,y,X,Y);line(col,width*3,x,y,X,Y);line(white,width,x,y,X,Y);
    }
    function sun(r){
      glow(0,0,r*2.7,fire,.73);disc(0,0,r,fire);
      for(let i=0;i<56;i++){
        const a=i*2.4+t*.6, v=r*(1.02+.23*sin(i*48+t*3)+B*.26);
        line(fire+'93',2,r*.92*cos(a),r*.92*sin(a),v*cos(a+.05),v*sin(a+.05));
      }
      disc(0,0,r*(.77+.11*B),white);glow(0,0,r*1.6,fire);
    }
    function station(tilt){
      const texture=cached?.accent===ice?cached.sheet:city(ice);
      c.save();c.scale(1,tilt);
      for(let i=0;i<3;i++){
        const r=260+13*i;
        ring(r,ice+'78',.9);
        for(let j=0;j<7;j++)ring(r,ice,2,t*(.13+i*.04)+j*tau/7,.07+M*.12);
      }
      for(let j=5;j>=0;j--){
        at(0,j*6,t*.078,.43,()=>{
          c.globalAlpha*=j?.29:1;c.drawImage(texture,-640,-640);
        });
      }
      const shade=c.createLinearGradient(-198,-161,173,164);
      shade.addColorStop(0,'#ffffff33');shade.addColorStop(.54,'#07113466');shade.addColorStop(.85,'#020419d9');shade.addColorStop(1,ice+'55');
      ring(149,shade,120);
      for(let j=0;j<12;j++){
        const a=t*.078+j*tau/12;
        ring(178,ice+'ae',2,a,.24);
        ring(104,fire,2,a,.21+T*.18);
        const r=214+8*sin(j*6);
        glow(r*cos(a),r*sin(a),9+T*17,ice,.7+.3*sin(t*4+j));
      }
      at(0,0,-t*.33,1,()=>{
        for(let i=0;i<6;i++)at(0,0,i*tau/6,1,()=>{
          poly(ink,82,-23,108,-22,96,23,54,10,43,-5);
          poly('#96a7bf',88,-20,55,-5,47,-5,80,-24);
          beam(45,-2,79,9,fire,1.1);
        });
      });
      c.restore();sun(36+7*B);
      line(fire+'45',1.8,-W,0,W,0);
    }
    function ship(x,y,s,r,col){
      at(x,y,r,s,()=>{
        for(const d of [-1,1]){
          c.save();c.scale(1,d);
          poly(ink,65,3,9,21,-45,72,-76,74,-49,39,-85,31,-44,23,-59,6);
          poly('#889bb5',56,5,-25,19,-68,69,-46,65,6,18);
          poly('#283456',39,7,-66,32,-42,33,-29,26);
          poly(white,34,11,-45,63,-34,47);
          line(col,3,-63,68,-31,30);
          beam(-46,12,-86-37*B,17,col,1.6);
          glow(-52,12,24+14*T,col);c.restore();
        }
        poly('#364366',92,0,-31,-16,-60,0,-31,16);
        poly('#b6cbe2',92,0,-23,-11,-52,0);
        poly(ink,41,0,9,-7,-13,0,9,7);
        line(col,3,11,-5,35,0);glow(8,0,13,col);
      });
    }
    function burst(x,y,p,col){
      if(p<0||p>=1)return;
      c.save();c.translate(x,y);c.globalAlpha=1-p;
      const r=20+260*p;
      glow(0,0,110+120*p,col);ring(r,col,4*(1-p));
      for(let i=0;i<92;i++){
        const a=i*2.4,d=r*(.22+rand(i)*1.3);
        line(i%4?col:white,1+2*rand(i+12),d*cos(a),d*sin(a),d*1.19*cos(a),d*1.19*sin(a)+31*p*p);
      }
      c.restore();
    }
    function crossfire(){
      for(let i=0;i<7;i++){
        const p=frac(t*(.72+rand(i)*.67)+i*.34),d=i%2?1:-1;
        const x=d*(p-.5)*W,y=(rand(i+45)-.5)*H*(.8-p)+sin(i*3)*112;
        beam(x,y,x+d*W*.088,y-(rand(i+45)-.5)*H*.088,d===1?fire:ice,1.1+M);
      }
    }
    function tunnel(){
      const sides=form==='vent'?6:8;
      at(55*sin(t*1.42),46*cos(t),t*.24+.28*sin(t*2),1,()=>{
        sun(21+10*B);
        for(let i=0;i<sides;i++){
          at(0,0,tau*i/sides,1,()=>{
            const spread=Math.tan(PI/sides);
            poly(i%2?sky:'#182438',27,-27*spread,size,-size*spread,size,size*spread,27,27*spread);
            for(const d of [-1,1]){
              line(ink,9,36,0,size,d*size*spread*.79);
              line(ice,1.4,36,0,size,d*size*spread*.79);
            }
            for(let j=0;j<15;j++){
              const z=(j+frac(t*2.6))/15, x=31*(size/31)**z, b=x*spread;
              rect(ink,x,-b,x*.053,b*2);rect('#546784',x,-b,1+x*.009,b*2);
              rect(i%2?ice:fire,x,-b*.48,x*.026,b*.96);
              if(j%3===0)glow(x,0,x*.14,ice,.38+T*.5);
            }
          });
        }
        for(let i=0;i<8;i++)at(0,0,i*PI/4-t*3,1,()=>poly('#99a4bb',5,-3,22,-9,29,-1,9,3));
        glow(0,0,39,fire);
      });
      for(let i=0;i<3;i++){
        const p=frac(t*.51+i/3),r=(1-p)**2*size*.48,a=t*2+i*tau/3;
        const x=55*sin(t*1.42)+r*cos(a),y=46*cos(t)+r*sin(a);
        at(x,y,a,.2+1.6*(1-p),()=>{
          beam(8,0,62,8,fire,2);
          poly('#96abc5',-21,0,-8,-7,4,-7,17,-14,12,0,17,14,4,7,-8,7);
          poly(white,-21,0,-9,-5,9,0);
          glow(10,0,22,fire);disc(10,0,4,white);
        });
        if(p>.94)glow(x,y,78,white,.4);
      }
    }
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.lineCap='round';
    rect(ink,-W/2,-H/2,W,H);
    glow(-W*.31,-H*.24,size*.66,sky);glow(.36*W,.22*H,size*.42,sky);
    for(const [x,y,z] of stars){
      const a=frac(x-t*(.007+.04*z)*(shot==='fleet'?3:1))*W-W/2,b=(y-.5)*H;
      c.globalAlpha=.54+.33*sin(t*3+x*357)+T*.13;
      rect(z>.72?white:ice,a,b,.6+z*z*(shot==='fleet'?9:2),.6+z*1.4);
    }
    c.globalAlpha=1;
    if(shot==='orbit'){
      at(-49+105*u,-11,roll-.28,.9+.33*u+1.9*smooth((u-.68)*3.2),()=>station(.92-.43*sin(u*PI)));
      for(let i=0;i<4;i++){
        const p=frac(.17+t*.108+i*.24);
        ship((p-.5)*(W+300),sin(p*5+i)*H*.32,.16+.83*p*p,-.26*cos(p*6),ice);
      }
      if(u>.38)crossfire();
    }else if(shot==='fleet'){
      at(W*.34,-H*.33,-.65,1.32,()=>station(.39));
      for(let i=4;i>=0;i--){
        const d=i%2?1:-1;
        ship(W*(.13-.108*i+.16*sin(t*1.14+i*.3)),d*(41*i)+54*sin(t*2+i),1.27-i*.22+.09*B,roll+.19*cos(t*2+i),i%2?fire:ice);
      }
      crossfire();burst(W*.24,-82,frac(t*.32)*2,fire);
    }else if(shot==='hull'){
      at(-W*.18,164,.18+.12*sin(t),2.65,()=>station(.53));
      for(let j=0;j<2;j++){
        const p=frac(t*.31+j*.5);
        ship((p-.5)*(W+300),-65+115*sin(t*1.42+j*3),.54+j*.58,roll,fire);
      }
      crossfire();burst(-W*.19,60,frac(t*.46)*1.5,ice);
    }else if(shot==='shaft'){
      tunnel();
    }else{
      const p=smooth((u-.32)/.53);
      c.save();c.globalAlpha=1-p;
      at(0,0,-.34,1-.42*p,()=>station(.81));c.restore();
      if(u<.36)for(let i=0;i<6;i++){
        const a=i*tau/6+t*.36;
        beam(0,0,150*cos(a),126*sin(a),fire,.8+u*6);
      }
      sun((27+u*65+B*21)*(1-.89*p));burst(0,0,(u-.32)*1.6,fire);
      if(p>0)glow(0,0,450,fire,Math.sin(p*PI)*.65);
      for(let j=0;j<320;j++){
        const a=j*2.4+t*.05,r=(104+rand(j)*107)*(1+p*(1+rand(900+j)*4));
        at(r*cos(a),r*sin(a)*.82,a+p*j,1,()=>{
          rect(j%3?ice:fire,-4,-1,5+rand(j)*12,2+rand(j+1)*4);
        });
      }
      if(p>0){c.save();c.scale(1,.24);ring(74+p*size*.71,ice,7*(1-p)+1);c.restore();}
    }
    const edge=t<.5?1:smooth(Math.min(u,1-u)*30);
    c.globalAlpha=1-edge;rect(ink,-W/2,-H/2,W,H);c.restore();
  }
  return {forms,recipes,draw};
})();
