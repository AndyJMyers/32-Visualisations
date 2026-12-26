window.Detente = (() => {
  const forms = [
    ['summit', 'The Summit'], ['curtain', 'The Iron Curtain'],
    ['inspect', 'Mutual Inspections'], ['hotline', 'The Hotline'],
    ['peace', 'Peace in Our Time']
  ];
  const recipes = forms.map(([form, name]) => ({
    form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .3
  }));
  const {sin, cos, PI} = Math;
  const ink = '#100f20', black = '#090a16', wine = '#870e32', scarlet = '#ec2447';
  const gold = '#e9b875', ivory = '#fff2cd', skin = '#ffcb9c', shade = '#cc715f';
  const ease = x => (x = Math.max(0, Math.min(1, x)), x*x*(3-2*x));
  const wave = x => .5 - .5*cos(x);
  const paths = new Map();
  function draw(c, w, h, time, {form, bass=0, mid=0, treble=0}={}) {
    if (!w || !h) return;
    const mode = Math.max(0, forms.findIndex(r=>r[0]===form));
    const t = time/1000, s = t%24, beat = sin(3*t)+bass*3, glint = .4+.6*treble;
    const cue = (a,b) => ease((s-a)/(b-a));
    const hold = (a,b,d,e) => cue(a,b)*(1-cue(d,e));
    const dawn = mode===4, shadow = mode===1;
    function at(x,y,r,z,fn,zy=z) {
      c.save(); c.translate(x,y); c.rotate(r); c.scale(z,zy); fn(); c.restore();
    }
    function box(f,x,y,a,b) { c.fillStyle=f; c.fillRect(x,y,a,b); }
    function oval(f,x,y,a,b=a) {
      c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill();
    }
    function path(f,d,n=0) {
      if(!paths.has(d)) paths.set(d,new Path2D(d));
      if(n){c.strokeStyle=f;c.lineWidth=n;c.stroke(paths.get(d));}
      else {c.fillStyle=f;c.fill(paths.get(d));}
    }
    function line(f,n,...xy) {
      c.strokeStyle=f;c.lineWidth=n;c.beginPath();
      for(let j=0;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);
      c.stroke();
    }
    function grad(y,b,...colors) {
      const g=c.createLinearGradient(0,y,0,b);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function text(f,x,y,font,label) {
      c.fillStyle=f;c.font=font;c.textAlign='center';c.fillText(label,x,y);
    }
    function spark(x,y,r) {
      at(x,y,0,r,()=>path(ivory,'M0 -1 Q.04 0 .7 0 Q.04 .04 0 1 Q-.04 .04 -.7 0 Q-.04 0 0 -1'));
    }
    function city() {
      box(grad(-350,90,...(dawn?['#847191','#ff9775','#ffda87']:shadow?['#401732','#bf1d48','#ff9165']:['#131533','#195171','#69c4c6'])),-1200,-660,2400,1000);
      const x=dawn?125:18, y=dawn?102-167*wave(t*.26):-166;
      oval('#ffdc9320',x,y,130);oval('#ffdc9325',x,y,97);oval(ivory,x,y,73);
      for(let j=-19;j<=19;j++){
        const a=j*51, b=62-47*sin(j*871);
        box('#31243d',a,b,52,170);
        line(ink,7,a,b,a+26,b-18,a+52,b);
        for(let i=0;i<6;i++)box((j+i)%3?gold:'#6b5361',a+8+i%3*14,b+12+20*(i%2),5,10);
      }
      at(-139,120,0,1,()=>{
        path(ink,'M-85 0V-101L-74 -130L-64 -101V-78H-35V-121L-25 -128L-13 -181L0 -288L14 -174L28 -121H36V-69L70 -109L94 -70V0Z');
        for(let i=-2;i<=2;i++)oval(gold,i*11,-73,2,16);
        oval(gold,0,-111,10);line(ink,2,0,-117,0,-111,7,-111);
      });
      box(grad(110,355,dawn?'#ec9673':'#316d87',ink),-1100,110,2200,500);
      for(let j=0;j<190;j++){
        const a=(j*337%1417)-708+11*sin(t+j);
        box(Math.abs(a-x)<65?ivory+'bb':'#ffc37f54',a,111+(j*43%195),12+11*sin(t*2+j),2);
      }
      line(black,12,-900,137,900,137);
      for(let j=-8;j<=8;j++)line(black,6,j*110,137,j*110,167);
      if(dawn)at(670-55*s,154+2*sin(3*t),0,.76,()=>{
        path(ink,'M-140 0H120L102 18H-109Z M-86 -5V-28H75V0H-86Z M-32 -28V-54H-9V-28Z');
        for(let i=-5;i<=5;i++)box(gold,13*i,-20,7,9);
        for(let i=0;i<10;i++)oval('#ffebc854',-17+i*12,-59-5*i+5*sin(i+t),4+i);
        line(ivory,2,110,16,273,21);
      });
      for(let j=-3;j<=3;j++)box(ink,308+j*616,-600,10,1100);
    }
    function drapes(reach) {
      for(const dir of [-1,1])at(dir*reach,-500,0,dir,()=>{
        for(let j=0;j<13;j++)at(j*56,0,.025*sin(t+j),1,()=>{
          path(j%2?wine:'#4b0d2b','M-76 0H63Q-51 451 122 990H-5 Q-125 583 -76 0');
          path('#ed4d5e77','M-65 0Q-140 583 4 990',5);
        });
      },1);
    }
    function crystals(x,y,z) {
      at(x,y,.035*sin(t),z,()=>{
        box(ink,-4,-450,8,425);
        for(let i=-4;i<=4;i++){
          const a=i*29,b=80-13*Math.abs(i);
          line(gold,3,0,-18,a,b-50,a,b);
          oval(ink,a,b-55,11,6);oval(ivory,a,b-70,5,14+beat);
          at(a,b,0,1,()=>path(gold,'M0 -16L6 0L0 19L-6 0Z'));
          spark(a,b,2+22*glint*wave(i*5+t*4)**8);
        }
      });
    }
    function face(lady,tilt,lit=true) {
      const f=lit?skin:black, hair=lady?'#31142b':ink;
      at(0,0,tilt,1,()=>{
        if(lady){
          oval(lit?hair:black,-28,-83,97,77);
          oval(lit?hair:black,-69,-18,57,88);
          if(lit){
            path('#783046','M-117 -86 Q-96 -190 25 -141 Q-66 -159 -117 -86');
            path('#a64c52','M-84 -131 Q-40 -155 -8 -145',2);
            path(gold,'M-105 -27Q-58 -113 42 -94',4);
          }
        }
        path(f,lady?'M-50 47L-43 5Q-71 -88 14 -88Q66 -83 60 -27L77 -4L62 0L65 14L57 21Q59 52 41 50L4 44L5 106H-57Z':
          'M-53 96V27L-66 -64Q-47 -117 52 -86L60 -24L83 5L62 7L65 21L57 30L54 57L-4 49L-5 105Z');
        if(!lit)return;
        path(shade,'M-42 9L5 44V74Z');
        path(hair,lady?'M-68 58Q-125 -20 -66 -76Q9 -118 72 -72Q36 -33 -28 -27L-51 29Z':
          'M-57 43L-85 -68Q-96 -109 -29 -108Q18 -100 58 -123Q99 -79 13 -67L-23 -71L-32 0L-57 4Z');
        if(!lady)path('#807683','M-76 -67L-38 -52L-49 -1Z');
        oval(skin,-38,-2,13,19);
        if(lady){
          at(-36,13,.19*sin(t*2)+mid*.12,1,()=>{
            oval(ivory,0,0,6);box(gold,-1,0,2,20);oval(gold,0,24,7,12);spark(2,20,5+11*treble);
          });
          oval('#f8786a77',11,4,19,8);
        }
        const u=t+(lady?0:1.9), open=1-.97*wave(u*1.83)**105;
        at(31,-26,0,1,()=>{
          path(ivory,'M-21 -4Q-4 -18 18 0Q0 10 -21 -4');
          oval(ink,5+4*sin(u*1.24),-3,6,7);oval(ivory,8+4*sin(u*1.24),-6,2);
        },open);
        path(ink,lady?'M9 -26Q21 -43 50 -26Q24 -35 9 -26L-4 -40Z':'M10 -29Q24 -42 48 -27',lady?0:3);
        if(lady)line(ink,2,12,-32,6,-41,18,-34,14,-44);
        at(23,-47-5*wave(u*1.33)**5,.11*sin(u),1,()=>path(hair,'M-23 4Q-6 -9 24 0Q2 -3 -23 4'));
        at(60,lady?13:21,.24*wave(u*2),1,()=>{
          if(lady)path(scarlet,'M-26 -4Q-5 -3 4 -8L9 -2L5 0L9 4Q-2 14 -26 -4');
          path(lady?wine:ink,'M-24 -5Q-14 3 6 0',2);
        },1+.65*mid);
        if(lady)oval(hair,22,18,1.9);
      });
    }
    function guest(lady,x,y,tilt,lit=true) {
      at(x,y,0,lady?-1:1,()=>{
        const dress=lit?(lady?wine:ink):black;
        path(dress,'M-46 58L-139 106Q-193 119 -211 420H106L88 244Q124 185 40 127L0 80Z');
        face(lady,tilt,lit);
        if(!lit)return;
        if(lady){
          path(skin,'M-53 69Q-177 53 -144 168L-120 251L-60 241L-71 161L-10 144Q22 174 72 158L5 71Z');
          path(scarlet,'M-81 144Q6 200 75 153L94 188Q79 270 -82 144');
          for(let j=0;j<19;j++)oval(ivory,-66+j*6,80+55*sin(PI*j/20),4);
          path(ink,'M-153 181L-73 176L-38 434H-177Z');
        }else{
          path(ivory,'M-58 58L6 83L52 271Z');
          path('#393447','M-51 56L-111 110L-56 132L-89 149L53 309Z');
          path(black,'M-35 77L-4 89L19 72L20 110L-5 96L-32 110Z');
          path(ivory,'M-108 196L-77 176L-62 183L-49 172L-36 190Z');
        }
      },1);
    }
    function coupe(x,y,angle,hand) {
      at(x,y,angle,1,()=>{
        path('#fff8e535','M-51 0Q0 105 51 0Z');
        path('#ffb842cb','M-41 15Q0 90 41 15Z');
        path(ivory,'M-51 0Q0 105 51 0Z M0 52V130M-30 130H30',2);
        for(let j=0;j<9;j++)oval(ivory,15*sin(j*7),40-(j*11+t*16)%24,1.6);
        if(hand){
          line(hand<0?ink:black,51,hand*203,266,hand*40,109);
          line(hand<0?ivory:gold,8,hand*68,110,hand*44,137);
          for(let j=0;j<4;j++)line(hand<0?skin:black,10,hand*43,93+j*10,-hand*8,82+j*10);
        }
      });
    }
    function phone(x,y,z,active) {
      at(x,y,active*.046*sin(37*t),z,()=>{
        path(wine,'M-151 58L-109 -60H105L151 58V86H-151Z');
        path(scarlet,'M-151 58L-109 -60H105L151 58Z');
        oval(ink,0,0,74,51);oval(gold,0,0,34,25);
        at(0,0,0,1,()=>{
          for(let j=0;j<10;j++){
            const a=j*.52+wave(t*2)*active*1.6;
            oval(ivory,54*cos(a),53*sin(a),9);
          }
        },.69);
        at(0,-active*(4+6*wave(t*41)),0,1,()=>{
          path('#ad0e2e','M-156 -52Q-157 -130 -99 -127H99Q157 -130 156 -52L84 -46L73 -88H-73L-84 -46Z');
          line('#ff9778',5,-106,-119,105,-119);
        });
        if(active)for(let j=0;j<3;j++)line(gold,4,162,-79,184+beat*6,-132+j*55);
      });
    }
    function bureau() {
      box('#133d45',-1200,-620,2400,1240);
      for(let j=-15;j<=15;j++)box('#25515a',-1050,j*26,2100,2);
      for(const x of [-110,110])at(x,-137,t*(x<0?2:2.4)+mid*.1,1,()=>{
        oval(ink,0,0,102);oval('#b19879',0,0,94);oval(ink,0,0,14);
        for(let i=0;i<3;i++)oval(ink,53*cos(i*2.094),53*sin(i*2.094),32);
      });
      line(black,5,-205,-98,-168,-19,168,-19,205,-98);
      box(black,-207,-9,414,91);
      for(let i=-197;i<197;i+=3)box('#87f7ad',i,34,2,(7+25*mid)*sin(i*.1+9*t)*cos(i*.21+t));
      for(const side of [-1,1])at(355*side,13+7*sin(t+side),-.12*side,side<0?.93:-.93,()=>{
        oval(ink,0,215,130,165);
        face(false,.19*sin(t+side));
        path(black,'M-58 -8Q-89 -145 31 -120',13);
        at(-51,4+62*hold(15,18,22,24),0,1,()=>{
          oval(black,0,0,34,47);oval('#716662',0,0,24,35);
          path(black,'M0 29Q-60 151 0 220',5);
        });
      },.93);
      box('#362331',-1100,158,2200,400);
      phone(0,173,1,1);
      const q=hold(9,10,14,15)+hold(16,17,22,23);
      if(q){
        c.save();c.globalAlpha*=q;
        box(black,-363,259,726,66);
        text(ivory,0,302,'italic 32px Georgia',s<16?'“Anything of strategic significance?”':'“Not since half past eleven.”');
        c.restore();
      }
    }
    function suite() {
      city();
      crystals(0,-277,.84);
      if(mode===3) {
        drapes(406);
        box(ink,-1100,113,2200,350);
        phone(0,37,1.51,1);return;
      }
      if(dawn){
        drapes(412);
        crystals(-194,-194,1.3);
        at(-83,-143,.08*sin(t*2),1,()=>{
          path(ink,'M-21 0H27L11 129Q7 158 -52 145L-54 128L-16 115Z');
          box('#325194',-21,0,48,33);
          line(ivory,6,-21,0,27,33);line(ivory,6,-21,33,27,0);
          box(scarlet,-21,13,48,7);box(scarlet,-1,0,7,33);
        });
        box('#67313a',-1000,139,2000,333);
        for(let i=0;i<5;i++)line('#a25250',10,-580,174+34*i,570,146+34*i);
        at(98,132,-.13,1,()=>{
          path(ink,'M-98 17L-76 -67L22 -93L203 -44L275 227H-139Z');
          path('#423344','M20 -91L102 -36L64 -4L122 1L58 159Z');
          box(scarlet,-12,-9,38,44);box(gold,-6,-9,5,44);
          oval(gold,7,48,27);text(wine,7,59,'32px Georgia','★');
          spark(20,32,8+30*wave(t*2)**6);
        });
        coupe(-216,19,-.02,0);coupe(-112,27,.02,0);
        at(-107,214,.085,1,()=>{
          box(ivory,-137,-44,274,88);
          text(wine,0,10,'italic 29px Georgia','À ce soir…');
        });
        return;
      }
      const toast=hold(2,5,7,10)+hold(16,19,20,23);
      const close=shadow?wave(t*1.05):hold(9,12,14,17);
      const space=shadow?131-56*close:203-124*close;
      const turn=shadow?sin(t*1.3)*99:0;
      at(turn,0,shadow?.07*sin(t):0,1,()=>{
        guest(false,-space,-53+beat,-.08+.14*close,!shadow);
        guest(true,space,-29+5*sin(t*2),-.09+.17*close+.05*sin(t),!shadow);
      });
      if(shadow) {
        box('#f5415c30',-1200,-600,2400,1200);
        for(let i=-24;i<=24;i++) at(i*48+19*sin(t+i),-500,.025*cos(t+i),1,()=>{
          path('#ffbd9d29','M-19 0H13Q55 400 0 970H-28Q30 510 -19 0');
        });
        drapes(232+220*wave(t*.79));return;
      }
      drapes(440);
      if(mode===2){
        at(-50,113,-.21,1,()=>{
          box('#ddbb84',-153,-87,306,330);
          box(ivory,-143,-76,286,310);
          text(wine,0,-13,'bold 33px Georgia','SECRET');
          for(let j=0;j<6;j++)box(ink,-102,11+j*20,j===3?106:193,j%3?3:12);
          at(94,117,.5,1,()=>{
            oval(scarlet,0,-6,32,10);oval(wine,0,6,30,7);oval(ivory,0,0,24,2);
          });
        });
        at(175,162,.15,1,()=>{
          box(black,-18,-5,36,105);box(gold,-15,-40,30,54);
          path(scarlet,'M-12 -40V-72L12 -93V-40Z');
        });
      }else{
        for(const side of [-1,1])coupe(side*(158-107*toast),183-177*toast+beat,side*.08*(1-toast),side);
        spark(0,4,(23+treble*40)*toast**9*wave(t*7));
        at(-365,218,-.12,1,()=>{
          box('#15362e',-17,-188,34,140);box(gold,-18,-173,36,48);
          path(grad(-82,100,ivory,'#595478','#e9d8bd'),'M-86 -79H86L64 106H-64Z');
          oval(ivory,0,-79,86,10);oval(ink,0,-79,79,6);
        });
      }
    }
    c.save();
    c.lineJoin='round';c.lineCap='round';
    const scale=Math.max(h/720,w/2120);
    c.translate(w/2,h/2);c.scale(scale,scale);
    const post=mode===3&&s>=5&&s<23;
    const lens=mode===2?hold(2,4,20,23):0;
    const zoom=1+.025*bass+.09*wave(t*.48)+(mode===0?.55*hold(8,12,14,18):0)+
      (dawn?.57*hold(6,12,16,23):0)+lens*.67;
    const pan=lens*126*sin(t*.71)+(dawn?70*sin(t*.4):0);
    at(pan, lens*(30+152*cos(t*.55))-(dawn?110*wave(t*.37):0),0,zoom,post?bureau:suite);
    if(mode===0 && s>19){
      at(0,-517+299*hold(19,20.5,23,24),.11*sin(t*4),1,()=>{
        box(black,-8,-200,16,200);
        box(ink,-84,-16,168,92);box(gold,-80,-12,160,84);box(ink,-76,-8,152,76);
        oval(black,0,29,53);oval('#525076',0,29,39);oval(black,3,29,27);
        oval(ivory,13,16,8);oval(sin(t*8)>0?scarlet:wine,61,6,6);
      });
    }
    if(lens){
      c.save();c.globalAlpha*=lens;
      c.beginPath();c.rect(-1300,-650,2600,1300);
      // A single outline keeps the two eyepieces open where they overlap.
      c.moveTo(0,-201);c.arc(168,0,262,-2.267,2.267);c.arc(-168,0,262,.875,2*PI-.875);
      c.closePath();c.fillStyle=black;c.fill('evenodd');c.strokeStyle=gold;c.lineWidth=4;c.stroke();
      for(const x of [-163,163]){line(ivory,1,x-27,0,x+27,0);line(ivory,1,x,-27,x,27);}
      c.restore();
    }
    if(mode===3){
      const cover=1-Math.min(1,Math.abs(s-5)*2,Math.abs(s-23)*2);
      if(cover)box(black,-1200,-600,2400,1200*cover);
    }
    c.restore();
  }
  return {forms, recipes, draw};
})();
