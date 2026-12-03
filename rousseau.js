window.Rousseau = (() => {
  const forms = [['storm', 'Surprised by the Music'], ['dream', 'The Sleeping Philosopher'], ['river', 'River of Impossible Flowers'], ['scarlet', 'The Scarlet Procession'], ['midnight', 'Eyes in the Velvet Jungle']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .5 }));
  const tau = Math.PI * 2, clamp = v => Math.max(0, Math.min(1, v));
  const palettes = {
    storm: ['#678d83','#294d3f','#164c35','#398341','#8eaf48','#e5b249','#f1cb83'],
    dream: ['#193d64','#253b54','#175343','#338366','#90af66','#d99161','#e5d6a1'],
    river: ['#e7b77c','#6a7e73','#115d58','#45905d','#bad15c','#f1818b','#ffe4aa'],
    scarlet: ['#e76a43','#67263c','#3d3549','#a13f4b','#df9140','#f0c353','#fde6b5'],
    midnight: ['#161d45','#262b57','#164459','#267d86','#76beb2','#d697df','#f7d8a2'],
  };
  const hash = n => { const f = Math.sin(n * 127.1 + 43.7) * 43758.54; return f - Math.floor(f); };
  function oval(c, x,y,rx,ry,col,a=0) { c.beginPath(); c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,tau); c.fillStyle=col; c.fill(); }
  function line(c, pts,col,width=1) { c.beginPath(); pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v)); c.strokeStyle=col; c.lineWidth=width; c.stroke(); }
  function leaf(c,x,y,len,wide,a,col,vein) {
    c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(-wide,-len*.25,-wide*.65,-len*.8,0,-len); c.bezierCurveTo(wide*.65,-len*.8,wide,-len*.25,0,0); c.fillStyle=col; c.fill();
    line(c,[[0,0],[0,-len*.95]],vein,1.3);
    for(let k=1;k<7;k++) { const y=-len*k/8, w=wide*Math.sin(k*Math.PI/8)*.68; line(c,[[-w,y-len*.1],[0,y],[w,y-len*.1]],vein,.65); } c.restore();
  }
  function flower(c,x,y,r,s,p,seed) {
    c.save(); c.translate(x,y); c.rotate(Math.sin(s.t*.5+seed)*.12);
    line(c,[[0,0],[Math.sin(s.t+seed)*8,r*3]],p[3],3);
    for(let k=0;k<8;k++) { const a=k*tau/8+s.mid*.1; oval(c,Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.7,r*.28,p[5],a); }
    oval(c,0,0,r*.26,r*.26,p[6]); c.restore();
  }
  function tiger(c,x,y,scale,s,p,seed=0,front=false) {
    c.save(); c.translate(x,y); c.scale(scale,scale);
    const gait=s.t*3+seed, head=front?0:64, bob=Math.sin(gait*2)*2;
    c.lineCap='round'; c.beginPath(); c.moveTo(-65,-25); c.bezierCurveTo(-145,-80,-80,-105,-110+Math.sin(s.t*1.1)*12,-115); c.strokeStyle=p[5]; c.lineWidth=12; c.stroke();
    if(!front) for(let j=0;j<4;j++) { const xx=-48+j*28, swing=Math.sin(gait+j*Math.PI*.85)*13; line(c,[[xx,-12],[xx+swing*.5,20],[xx+swing,43]],p[5],17); oval(c,xx+swing+7,43,17,6,p[6]); }
    oval(c,0,-27+bob,80,34,p[5]);
    for(let j=0;j<10;j++) { const xx=-64+j*14; line(c,[[xx,-55+bob],[xx+8,-35+bob],[xx+2,-17+bob]],'#252a29',5); }
    if(front) { oval(c,-24,24,17,32,p[5]); oval(c,24,24,17,32,p[5]); }
    c.translate(head,-49+bob); oval(c,-24,-25,13,16,p[5]); oval(c,24,-25,13,16,p[5]); oval(c,0,0,36,33,p[5]);
    oval(c,-12,16,15,12,p[6]); oval(c,12,16,15,12,p[6]);
    const blink=(s.t+seed)%5.7>5.47?.08:1;
    for(const side of [-1,1]) { oval(c,side*16,-4,9,5*blink,'#e4e6a1'); oval(c,side*16+Math.sin(s.t*.4)*2,-4,2,4*blink,'#1b2628');
      line(c,[[side*9,-24],[side*16,-16],[side*30,-18]],'#242b29',4);
      for(let j=0;j<3;j++) line(c,[[side*18,13+j*3],[side*49,8+j*9]],p[6],1); }
    oval(c,0,11,7,5,'#352c31'); line(c,[[0,13],[0,23],[-7,26]],'#352c31',2); c.restore();
  }
  function bird(c,x,y,size,s,p,seed=0) {
    c.save(); c.translate(x,y); c.scale(size,size);
    const bend=Math.sin(s.t*.8+seed)*.2;
    line(c,[[-7,0],[-8,45+Math.sin(s.t*2+seed)*5],[-19,53]],'#d99d69',3); line(c,[[6,0],[14,34],[8,54]],'#d99d69',3);
    oval(c,0,-8,26,15,p[5]); c.beginPath(); c.moveTo(14,-12); c.bezierCurveTo(45,-25,8,-55,27+bend*25,-65); c.strokeStyle=p[5]; c.lineWidth=9; c.stroke();
    oval(c,27+bend*25,-65,11,8,p[5]); line(c,[[35+bend*25,-64],[45+bend*25,-60],[40+bend*25,-54]],'#2a343b',5); oval(c,30+bend*25,-67,1.8,1.8,'#202a2c');
    oval(c,-6,-10,17,8,p[6],Math.sin(s.t*1.2+seed)*.15); c.restore();
  }
  function dreamer(c,w,h,s,p) {
    const x=w*.48,y=h*.69,u=Math.min(w,h), breath=Math.sin(s.t*1.1)*u*.002;
    c.save(); c.translate(x,y); c.rotate(-.05);
    oval(c,0,0,u*.21,u*.043,'#843b42');
    oval(c,-u*.01,-u*.033+breath,u*.12,u*.027,p[6]);
    oval(c,u*.13,-u*.035,u*.035,u*.034,'#b67c52');
    line(c,[[u*.145,-u*.04],[u*.165,-u*.043]],'#493b3b',2);
    line(c,[[-u*.13,-u*.03],[-u*.22,-u*.015],[-u*.27,-u*.035]],p[6],u*.018);
    line(c,[[u*.07,-u*.042],[u*.025,-u*.074],[-u*.025,-u*.058]],'#b67c52',u*.016);
    oval(c,u*.13,-u*.069,u*.045,u*.009,'#d7ad62'); c.restore();
    // The philosopher's thoughts escape as seeds rather than explanatory captions.
    for(let j=0;j<13;j++) { const q=(s.t*.035+j/13)%1; oval(c,x+u*.14+Math.sin(q*7+j)*u*.045,y-u*.08-q*u*.3,2+q*3,3+q*5,p[6],q*3); }
  }
  function stateAt(time,form='storm',{bass=0,mid=0,treble=0}={}) {
    return {t:Math.max(0,time/1000),form:palettes[form]?form:'storm',bass:clamp(bass),mid:clamp(mid),treble:clamp(treble)};
  }
  function wildlifeAt(s) {
    const night=s.form==='midnight'||s.form==='dream', lush=s.form==='river';
    return { parrots: s.form==='scarlet'?5:3, paradise: lush?3:2, butterflies: night?5:9,
      hummingbirds: lush?4:2, insects: night?7:5, spiders: s.form==='midnight'?3:2, night };
  }
  function canopyBird(c,x,y,scale,s,p,seed,paradise=false,flying=false) {
    c.save(); c.translate(x,y); c.scale(scale,scale);
    const face=Math.sin(seed*3)>0?-1:1; c.scale(face,1);
    const red=s.form==='midnight'?'#c86bd0':'#ed634c', blue='#5bbbc5', gold='#f5cb5b';
    const display=.5+.5*Math.sin(s.t*.8+seed);
    if(paradise) {
      for(let j=0;j<11;j++) {
        const a=.1+j*.16+(display+s.bass*.3)*(j-5)*.045;
        c.save(); c.rotate(a);
        c.beginPath(); c.moveTo(-8,6); c.bezierCurveTo(-55,15,-42,70+display*35,-90-j*3,84+j*4); c.strokeStyle=j%2?gold:red; c.lineWidth=3.5; c.stroke(); c.restore();
      }
      for(let j=0;j<3;j++) line(c,[[13,-28],[6+j*8,-48-j*3]],gold,2);
    } else {
      for(let j=0;j<3;j++) oval(c,-17-j*4,32+j*4,5,35, j%2?gold:blue,-.45);
    }
    if(!flying) {line(c,[[-45,25],[40,20]],p[1],5); line(c,[[-8,10],[-5,24],[4,24]],gold,2);}
    oval(c,0,0,17,27,paradise?'#2d3453':red,-.25);
    const flap=flying?Math.sin(s.t*(9+s.treble*3)+seed):Math.sin(s.t*.9+seed)*.14;
    oval(c,-8,-2,12,flying?8+Math.abs(flap)*30:24,paradise?gold:blue,-.4+flap*.6);
    if(flying) oval(c,10,-10,8,12+Math.abs(flap)*28,gold,.5-flap*.7);
    oval(c,10,-27,15,16,paradise?blue:red);
    oval(c,16,-29,7,9,p[6]); oval(c,18,-30,2,((s.t+seed)%6>5.8?.3:2),'#182d32');
    c.beginPath(); c.moveTo(23,-29); c.quadraticCurveTo(43,-24,27,-10); c.lineTo(27,-22); c.closePath(); c.fillStyle=paradise?gold:'#29363c'; c.fill();
    c.restore();
  }
  function wildlife(c,w,h,s,p) {
    const a=wildlifeAt(s),u=Math.min(w,h),t=s.t;
    for(let j=0;j<a.parrots;j++) {
      const flying=j===a.parrots-1, q=(t*.035+j*.21)%1;
      const x=flying?w*(1.12-q*1.24):w*(.16+j*.29), y=flying?h*(.26+Math.sin(q*tau)*.07):h*(.27+j%2*.12)+Math.sin(t*.8+j)*u*.004;
      canopyBird(c,x,y,u*(flying?.0008:.001),s,p,j,false,flying);
    }
    for(let j=0;j<a.paradise;j++) canopyBird(c,w*(.2+j*.6/(a.paradise-1)),h*(.48+j%2*.06),u*.00085,s,p,j+8,true);
    for(let j=0;j<a.butterflies;j++) {
      const q=t*(s.form==='storm'?.07:.025)+j*.618, x=w*(.5+.43*Math.sin(q*2.1)), y=h*(.52+.22*Math.sin(q*3.1+j));
      const flap=.12+.88*Math.abs(Math.sin(t*(5+j*.23)+j+s.treble*.7));
      c.save(); c.translate(x,y); c.rotate(Math.sin(q*3)*.35);
      const r=u*(.009+j%3*.003), color=a.night?p[6]:['#f5c34b','#f17b83','#6bcbd6'][j%3];
      for(const side of [-1,1]) {oval(c,side*r*flap,-r*.25,r*flap,r*.9,color,side*.3); oval(c,side*r*flap*.8,r*.65,r*.75*flap,r*.55,color); oval(c,side*r*flap,-r*.3,r*.2*flap,r*.3,p[1]);}
      line(c,[[0,-r],[0,r]],p[1],2); c.restore();
    }
    // Each hummingbird hovers at a flower, then backs away and changes its approach.
    for(let j=0;j<a.hummingbirds;j++) {
      const f=1+j*3, cycle=(t*.14+j*.31)%1, retreat=Math.max(0,Math.sin(cycle*tau));
      const x=Math.min(w*.96,w*(f/11)+u*(.038+retreat*.09)),y=h*(.88+hash(f+51)*.12)-u*(.025+retreat*.1)+Math.sin(t*7+j)*u*.003;
      c.save(); c.translate(x,y); const size=u*.0006; c.scale(size,size);
      oval(c,0,0,23,11,'#57c6aa',-.2); oval(c,-17,-5,9,10,'#d9b560');
      line(c,[[-23,-5],[-53,-3]],p[6],2); oval(c,-19,-8,2,2,p[1]);
      line(c,[[16,1],[39,13]],'#3a7d95',7);
      c.save(); c.globalAlpha=.55; for(const side of [-1,1]) oval(c,4,-12,6,12+23*Math.abs(Math.sin(t*45+j)),p[6],side*(.4+Math.sin(t*45)*.5)); c.restore(); c.restore();
    }
    for(let j=0;j<a.insects;j++) {
      const x=w*(.09+j*.13)+Math.sin(t*.6+j)*u*.025,y=h*(.79+j%3*.047), r=u*.007;
      oval(c,x,y,r*.7,r,p[5],t*.2); line(c,[[x,y-r],[x,y+r]],p[1],1);
      for(const side of [-1,1]) for(let k=0;k<3;k++) line(c,[[x,y+(k-1)*r*.5],[x+side*r*(1.5+Math.sin(t*5+k+j)*.3),y+(k-1)*r]],p[1],1);
    }
    for(let j=0;j<a.spiders;j++) {
      const x=w*(.1+j*.39), anchor=h*(.19+j%2*.08), y=anchor+u*(.12+.05*Math.sin(t*.45+j));
      c.save(); c.globalAlpha=.4; line(c,[[x,anchor],[x,y]],p[6],.8);
      if(j===0) { const r=u*.065; for(let k=0;k<8;k++) {const angle=k*tau/8; line(c,[[x,anchor],[x+Math.cos(angle)*r,anchor+Math.sin(angle)*r]],p[6],.6);}
        for(let ring=1;ring<4;ring++) {const pts=[]; for(let k=0;k<=8;k++) pts.push([x+Math.cos(k*tau/8)*r*ring/4,anchor+Math.sin(k*tau/8)*r*ring/4]); line(c,pts,p[6],.6);}}
      c.restore(); const r=u*.009; oval(c,x,y,r,r*1.2,p[5]); oval(c,x,y+r,r*.65,r*.6,p[1]);
      for(const side of [-1,1]) for(let k=0;k<4;k++) {const spread=(k-1.5)*r*.8, step=Math.sin(t*2+j+k)*r*.25; line(c,[[x,y],[x+side*r*1.5,y+spread],[x+side*r*(2.5+step/r),y+spread+r]],p[1],1.3);}
    }
    return a;
  }
  function draw(c,w,h,time,options={}) {
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h),t=s.t;
    c.save(); c.fillStyle=p[0]; c.fillRect(0,0,w,h);
    const moon=s.form==='midnight'||s.form==='dream';
    oval(c,w*.76,h*.18,u*.065,u*.065,p[6]);
    for(let j=0;j<6;j++) { const y=h*(.3+j*.045); c.beginPath(); c.moveTo(0,h); c.lineTo(0,y); for(let k=0;k<=20;k++) c.lineTo(k*w/20,y-Math.sin(k*.7+j)*h*.05); c.lineTo(w,h); c.fillStyle=j%2?p[1]:p[2]; c.fill(); }
    for(let j=0;j<9;j++) {
      const x=w*(j/8), y=h*(.15+hash(j+44)*.17), sway=Math.sin(t*.25+j)*u*.009;
      line(c,[[x,h*.73],[x+sway,y]],p[1],u*(.012+hash(j+77)*.013));
      for(let k=0;k<6;k++) {
        const a=(k-2.5)*.57;
        leaf(c,x+sway,y,u*(.19+hash(j+16)*.12),u*.046,a+Math.PI*.5,p[2+j%2],p[3]);
        leaf(c,x+sway,y,u*(.19+hash(j+16)*.12),u*.046,a-Math.PI*.5,p[2+j%2],p[3]);
      }
    }
    const foliage=(layer)=>{
      const count=layer?26:34, base=layer?.99:.67;
      for(let j=0;j<count;j++) {
        const seed=j+layer*90, x=hash(seed)*w, y=h*(base+hash(seed+11)*.16), len=u*(layer?.19:.25)*( .6+hash(seed+2));
        const sway=Math.sin(t*(.37+hash(seed+9)*.3)+seed)*(.08+s.mid*.08)+Math.sin(t*2+seed)*s.bass*.035;
        leaf(c,x,y,len,len*.22,(hash(seed+3)-.5)*2+sway,p[2+j%3],p[1]);
      }
    };
    foliage(0);
    if(s.form==='river') {
      c.beginPath(); c.moveTo(w*.44,h*.48); c.bezierCurveTo(w*.9,h*.62,w*.08,h*.75,w*.31,h); c.lineTo(w*.84,h); c.bezierCurveTo(w*.38,h*.74,w,h*.65,w*.51,h*.48); c.fillStyle='#4bb4ad'; c.fill();
      for(let j=0;j<24;j++) {const y=h*(.53+j*.018); line(c,[[w*(.57+Math.sin(j*.7+t*.4)*.12),y],[w*(.64+Math.sin(j*.7+t*.4)*.12),y]],p[6],1+s.treble*2);}
      for(let j=0;j<5;j++) bird(c,w*(.25+j*.13)+Math.sin(t*.3+j)*u*.025,h*(.65+j%2*.12),u*.0015,s,p,j);
    } else if(s.form==='dream') {
      dreamer(c,w,h,s,p); tiger(c,w*.75+Math.sin(t*.23)*w*.04,h*.69,u*.0014,s,p,4);
    } else if(s.form==='scarlet') {
      for(let j=0;j<3;j++) {const phase=(t*.025+j/3)%1; tiger(c,w*(1.2-phase*1.5),h*(.62+j*.09),u*(.0011+j*.0003),s,p,j*2);}
      for(let j=0;j<5;j++) bird(c,w*(.1+j*.19),h*.49,u*.001,s,p,j);
    } else if(s.form==='midnight') {
      const approach=.5-.5*Math.cos(t*.17); tiger(c,w*.5,h*(.67+approach*.08),u*(.0016+approach*.002),s,p,0,true);
      for(let j=0;j<42;j++) {const x=hash(j+301)*w,y=h*(.18+hash(j+711)*.7); oval(c,x+Math.sin(t*.6+j)*12,y+Math.cos(t*.5+j)*9,1.3+s.treble*2,1.3+s.treble*2,p[6]);}
    } else {
      const x=w*(.5+.15*Math.sin(t*.22)); tiger(c,x,h*.72,u*.0022,s,p);
      c.save(); c.globalAlpha=.22+s.treble*.35; for(let j=0;j<75;j++) {const x=(hash(j)*w-t*130)%(w+100),y=(hash(j+87)*h+t*(180+s.treble*150))%h; line(c,[[x<0?x+w+100:x,y],[(x<0?x+w+100:x)-u*.025,y+u*.065]],p[6],1.2);} c.restore();
      const flash=Math.pow(Math.max(0,Math.sin(t*.63)),36)*s.treble; if(flash>.05) {c.save(); c.globalAlpha=flash*.3; c.fillStyle=p[6]; c.fillRect(0,0,w,h); c.restore();}
    }
    foliage(1);
    for(let j=0;j<12;j++) flower(c,w*(j/11)+Math.sin(t*.3+j)*u*.009,h*(.88+hash(j+51)*.12),u*(.012+hash(j+13)*.013)*(1+s.bass*.09),s,p,j);
    // Tall cut-paper fronds frame the stage without introducing photographic depth.
    for(const side of [0,1]) for(let j=0;j<7;j++) leaf(c,side*w,h*.94,u*(.62+j*.045),u*.055,(side?-.6:.6)+(j-3)*.14+Math.sin(t*.4+j)*.035,p[2+j%2],p[4]);
    const animals=wildlife(c,w,h,s,p);
    if(moon) {c.save(); c.globalAlpha=.32; for(let j=0;j<30;j++) oval(c,hash(j+90)*w,hash(j+190)*h*.4,1+Math.sin(t+j)*.4,1,p[6]); c.restore();}
    if(options.showTitle!==false) { c.font=`${Math.max(11,u*.018)}px Georgia, serif`; c.textAlign='center'; c.fillStyle=p[6]; c.fillText('R O U S S E A U',w*.5,h*.975); }
    c.restore(); return {...s,scene:s.form,wildlife:animals};
  }
  return {forms,recipes,stateAt,wildlifeAt,draw};
})();
