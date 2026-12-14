window.SpaceHopper = (() => {
  const forms = [['black','Black / Bottom of My Street'], ['silver','Silver / Top of the Pops'],
    ['gold','Gold / Power Cut'], ['red','Red / Where’s Me Pump?']];
  const recipes = forms.map(([form,name]) => ({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const ink='#170d20', gold='#ffc347', white='#fff6d5', red='#ef1934', skin='#ffad79';
  const {sin,cos,PI}=Math, tau=2*PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  let sky;

  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}) {
    if (!w || !h) return;
    const t=time/1000, beat=t*2.2, a=beat*tau, cycle=beat%32;
    const tv=form==='silver', night=form==='gold', space=form==='red';
    const scale=Math.min(h/600,w/740), W=w/scale,H=h/scale, floor=Math.min(H*.37,300);
    const hop=Math.abs(sin(a/4)), flat=space?clamp((cycle-26)*1.5)*clamp(32-cycle):0;
    const lift=hop*(73+48*bass)*(1-flat), squash=(1-hop)**5*(.13+.14*bass);
    const glitter=clamp(treble*1.6), pulse=clamp(bass);
    function box(col,x,y,b,d){c.fillStyle=col;c.fillRect(x,y,b,d);}
    function oval(col,x,y,r,s=r,angle=0){
      c.beginPath();c.ellipse(x,y,r,s,angle,0,tau);c.fillStyle=col;c.fill();
    }
    function line(col,n,...p){
      c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.strokeStyle=col;c.lineWidth=n;c.stroke();
    }
    function shape(col,...p){
      c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.fillStyle=col;c.fill();
    }
    function star(col,x,y,r,n=4,turn=0){
      c.beginPath();
      for(let i=0;i<2*n;i++){
        const q=turn+i*PI/n, d=i%2?r*(n===4?.18:.45):r;
        c.lineTo(x+d*cos(q),y+d*sin(q));
      }
      c.fillStyle=col;c.fill();
    }
    function gradient(y,d,...cols){
      const g=c.createLinearGradient(0,y,0,y+d);
      cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
    }
    function text(msg,x,y,size,color){
      c.fillStyle=color;c.font='italic 1000 '+size+'px Impact, Arial Black, sans-serif';
      c.textAlign='center';c.fillText(msg,x,y,Math.min(W*.9,660));
    }
    c.save();c.scale(scale,scale);c.translate(W/2,H/2);
    c.lineJoin=c.lineCap='round';
    c.beginPath();c.rect(-W/2,-H/2,W,H);c.clip();
    const chrome=gradient(-255,111,'#535178','#fff','#acbfec','#33264a','#f7edef');
    const brass=gradient(-100,150,'#8e3211',gold,white,'#c46717',gold);
    box(gradient(-H/2,H,ink,tv?'#312970':night?'#773125':'#912444',gold),-W/2,-H/2,W,H);
    if(space){
      if(!sky && typeof Image!=='undefined'){sky=new Image();sky.src='space-hopper-sky.png';}
      if(sky?.naturalWidth){
        // Keep the cover lettering outside the moving crop.
        const z=Math.max(W/(sky.naturalWidth*.62),H/sky.naturalHeight);
        c.drawImage(sky,-W/2-W*.02*(1+sin(.3*t)),-sky.naturalHeight*z/2,sky.naturalWidth*z,sky.naturalHeight*z);
      }
    }
    for(let i=0;i<110;i++){
      const x=W*(.5-((i*.618+t*(space?.18:.009))%1));
      star(i%3?white:gold,x,H*(.5-(i*.4271)%1),1+(1+sin(i*18+t*4))*(1+glitter*3));
    }
    if(tv){
      c.save();c.rotate(t*.17);
      for(let i=0;i<28;i++){
        c.rotate(tau/28);
        shape(['#fff4','#fd337987','#59ecff70','#ffbd4966'][i%4],0,0,W+H,0,W+H,(W+H)*(.08+.06*pulse));
      }
      c.restore();
      for(let j=0;j<5;j++){
        const r=340+j*48;
        for(let i=0;i<42;i++){
          const q=PI*i/41;
          oval(sin(i+j-a/2)>0?white:'#958ec6',r*cos(q),floor-r*sin(q),6+mid*4);
        }
      }
    }else if(!space){
      const moonX=night?0:100*cos(t*.2), moonY=-H*.24, radius=night?181:98;
      oval(gradient(moonY-radius,radius*2,white,gold,'#df4832'),moonX,moonY,radius);
      for(let i=0;i<36;i++)oval('#9c422122',moonX+sin(i*43)*radius*.68,moonY+cos(i*13)*radius*.56,3+i%11);
      for(let j=-4;j<=4;j++){
        const x=j*40;
        line(ink,4,x,80,x,-114);
        if(j<4)for(let y=-105;y<65;y+=42){
          line(ink,3,x,y,x+40,y,x,y+42);
          line(ink,1,x,y,x+40,y+42);
        }
      }
      for(let i=-1;i<W/135+1;i++){
        const x=i*135-W/2-(t*(night?27:74))%135;
        const y=25-Math.min(210,Math.abs(x+67)*.39);
        box(ink,x+12,y-43,21,54);box(ink,x+8,y-48,29,8);
        box(ink,x,y,136,floor-y);box('#813740',x,y+11,133,4);
        for(let k=0;k<6;k++){
          const u=x+13+42*(k%3), v=y+33+69*Math.floor(k/3);
          if(v+39>floor)continue;
          box(night && cycle<24?'#332032':k%3?gold:'#f07851',u,v,24,39);
          box(ink,u+11,v,3,39);box(ink,u,v+13,24,3);
          if(night && k===2)oval(white,u+10,v+26,2,5+2*sin(12*t+i));
        }
      }
    }
    if(!space){
      box(gradient(floor,H/2-floor,tv?'#915ac3':'#59263b',ink),-W/2,floor,W,H/2-floor);
      for(let i=0;i<48;i++){
        const x=((i*73+200*t)%W)-W/2;
        line(i%2?'#ffffff33':'#ffaf4033',2,-x,floor+i*7%(H*.16),-x-36,floor+i*7%(H*.16));
      }
    }

    // Both performers share a cut-paper silhouette, with independently swinging hair and boots.
    function head(girl,x,y){
      c.save();c.translate(x,y);c.rotate(.12*sin(a/2)+(girl?-.23:.14));
      const locks=girl?'#bc4917':'#421824';
      for(let i=0;i<14;i++){
        const q=i*.41;
        oval(locks,34*sin(q)-i*(girl?3:1),-13+31*cos(q)+i*.6*sin(a/2+i*.2),19,23);
      }
      oval(skin,0,0,30,36);
      for(let i=-3;i<=3;i++){
        oval(locks,i*10,-29+Math.abs(i)*3,11,12+.9*i);
        line(girl?gold:'#994538',2,i*10-6,-30,i*10,-36,i*10+5,-35);
      }
      for(const d of [-1,1]){
        line(ink,3,d*6,-3,d*15,-6,d*21,-8);
        if(sin(t*2+(girl?0:1))<.96)oval(ink,d*12,-2,3,4);
        oval('#ff665888',d*18,8,7,4);
        oval(gold,d*29,12,4,8);
      }
      oval('#841330',1,17,12,4+mid*7);line(white,3,-7,15,7,15);
      star(white,30,14,5+9*glitter);
      c.restore();
    }
    function boot(x,y,d){
      const foil=gradient(y-9,38,'#586890',white,'#8ca2cc','#34213c','#fff');
      box(ink,x-16,y-3,32,28);
      box(foil,x-15,y-9,30,28);
      oval(foil,x+d*9,y+19,24,11);
      star(white,x+d*10,y+12,5+7*glitter);
      line(ink,9,x-d*13,y+29,x+d*29,y+29);
      line(gold,3,x-d*13,y+26,x+d*29,y+26);
    }
    function wheel(x,y,r){
      oval(ink,x,y,r);oval(white,x,y,r-7);oval('#301c37',x,y,r-10);
      for(let i=0;i<18;i++){
        const q=i*tau/18+t*225/r;
        line('#adc5ec',1,x,y,x+(r-10)*cos(q),y+(r-10)*sin(q));
      }
      oval(gold,x,y,8);
    }
    function chopper(){
      const knee=sin(a/2)*30, bob=5*cos(a);
      wheel(-92,-73,73);wheel(104,-47,47);
      line(red,10,-92,-73,-39,-146,0,-68,-92,-73,44,-141,0,-68);
      line(white,6,104,-47,44,-141,24,-207,63,-221);
      line(red,10,104,-47,48,-133);
      line(white,5,-95,-97,-111,-218);
      line(ink,20,-109,-209,-93,-149,-17+40*sin(t),-149);
      line(gold,3,-102,-196,-89,-155,-17+40*sin(t),-155);
      oval(ink,0,-68,18);oval(gold,0,-68,12);
      line(white,5,0,-68,30*cos(a/2),-68+knee);
      line(ink,32,-54,-159,15,-140+knee*.4,30*cos(a/2),-99+knee);
      boot(30*cos(a/2),-100+knee,1);
      shape(chrome,-75,-153,-65,-242,-9,-255,-26,-152);
      shape(ink,-54,-244,-21,-247,-42,-184);
      star(gold,-40,-209,14,5);
      line(chrome,24,-58,-231,0,-195+bob,60,-221);oval(skin,61,-221,12);
      head(false,-28,-280+bob);
    }
    function hopper(){
      const sy=(1-squash)*(1-flat*.84), seat=-169*sy;
      c.save();c.scale(1+squash*.74+flat*.26,sy);
      const rubber=c.createRadialGradient(-34,-140,3,0,-90,105);
      ['#ffb692','#ff4031','#ed0b19','#9c031d','#460a26'].forEach((col,i)=>rubber.addColorStop(i/4,col));
      oval(rubber,0,-92,96,92);
      for(const d of [-1,1]){
        line(red,15,d*24,-171,d*33,-207);
        oval(red,d*33,-207,10);
        oval(ink,d*22,-109,7,10,-d*.42);
        oval(white,d*20,-113,2);
        line(ink,5,d*9,-119,d*37,-132);
        line(ink,4,0,-82,d*8,-71,d*23,-72,d*29,-79);
        for(let i=0;i<3;i++)line(ink,2,d*34,-86+i*6,d*59,-94+i*13);
      }
      box(white,-9,-70,8,13);box(white,1,-70,8,13);
      oval(ink,0,-89,12,8);star(white,-55,-139,10+glitter*14);
      c.restore();
      c.translate(0,seat);
      for(const d of [-1,1])line(red,12,d*24,-5,d*32,-33);
      const sway=12*sin(a/4);
      shape(ink,-37,4,-56+sway,-88,54+sway,-88,36,4);
      shape(gold,-24+sway,-86,23+sway,-86,2,-26);
      for(const d of [-1,1]){
        const foot=d*(112+hop*15), ankle=56+51*sy-20*hop;
        line('#bd0a2c',43,d*20,2,d*98,-21,d*107,ankle-28);
        shape(red,d*84,0,d*118,-17,foot+d*33,ankle,foot-d*35,ankle);
        line('#ff694a',4,d*42,-8,d*99,-32,d*110,ankle-9);
        boot(foot,ankle,d);
        line(ink,28,sway+d*43,-78,d*55,-47,d*32,-34);
        star(gold,sway+d*43,-75,14,5,-PI/2);
        line(gold,6,d*46,-47,d*39,-36);
        oval(skin,d*32,-33,11,10);
      }
      head(true,sway,-119+4*sin(a));
    }
    const rock=space?.23*sin(t):.035*sin(a/4);
    for(const girl of [false,true]){
      c.save();
      const x=(girl?1:-1)*(159+16*sin(t*2));
      if(!space)oval('#0b0517aa',x,floor+5,girl?112-lift*.45:167,12);
      c.translate(x,floor-(girl?lift:0)-(space?28+20*sin(t*3+(girl?1:0)):0));
      c.rotate(rock*(girl?1:-1));
      if(girl)c.scale(.91,.91);
      if(tv||night){
        const z=.9+.15*sin(t*1.1+(girl?0:PI));
        c.scale(z,z);
      }
      if(girl)hopper();else chopper();
      c.restore();
    }
    for(let i=0;i<64;i++){
      const u=(i*.618+beat/2)%1, q=i*37;
      const r=u*(130+130*glitter);
      star(i%2?gold:white,159+r*cos(q),floor-r*Math.abs(sin(q)),(1-u)*(2+9*glitter),4,q+t);
    }
    const chant=['BLACK!','SILVER!','GOLD!','RED!'];
    const msg=flat>.2?'Where’s me pump?':cycle<4?chant[Math.floor(cycle)]:cycle>16&&cycle<20?'HOPPA! HOPPA!':'SPACE HOPPER';
    c.globalAlpha*=flat>.2?1:clamp((8-cycle)*2)+clamp((cycle-15.5)*2)*clamp((20-cycle)*2);
    c.translate(-W*.22,-H*.31);c.rotate(-.07);c.scale(.79+.045*pulse,.86+.09*pulse);
    const size=cycle<4?76:55;
    for(let j=10;j>0;j-=2)text(msg,-j,j,size,j===10?ink:'#ad0c23');
    if(cycle<1){c.strokeStyle=gold;c.lineWidth=4;c.strokeText(msg,0,0);}
    text(msg,0,0,size,cycle<1?ink:cycle>=3&&cycle<4?red:cycle>=2&&cycle<3?brass:gradient(-50,56,white,'#a69baf',white,gold));
    star(white,186*sin(t*2),-37,8+14*glitter);
    c.restore();
  }
  return {forms,recipes,draw};
})();
