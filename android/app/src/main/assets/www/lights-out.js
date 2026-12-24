window.LightsOut = (() => {
  const houses = [
    ['kyoto','Kyoto · The Paper Moon','#bf8658','#324743','#98304c','paper screen fire lamp candle lock bed'],
    ['provence','Provence · La Belle Époque','#9a6056','#553045','#161320','gramophone candle lamp fire oil lock bed'],
    ['manor','The Last Round','#674036','#362333','#962f39','lamp record fire tv candle lock bed'],
    ['moscow','Moscow · A Kiss Before Sleep','#395272','#1c3246','#147b79','tea tv fire lock record lamp bed'],
    ['palace','Scheherazade · One More Dawn','#15516a','#112642','#b42d53','book oil candle lock oil candle bed']
  ];
  const forms=houses.map(([id,label])=>[id,label]);
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const {sin,cos,PI}=Math, tau=2*PI, ink='#100f20', wood='#432529', gold='#ce8e4b',lit='#ffe3a2';
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const frac=x=>x-Math.floor(x),rnd=n=>frac(4137*sin(n*71+2));
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const [mode,,wall,trim,robe,route]=houses.find(row=>row[0]===form)||houses[0];
    const rooms=route.split(' ');
    const t=time/1000%78, cue=(a,b)=>ease((t-a)/(b-a));
    const japan=mode==='kyoto',french=mode==='provence',english=mode==='manor';
    const russian=mode==='moscow',palace=mode==='palace',lights=french||russian;
    const specialRooms=['book','tea','gramophone','oil','paper','screen'];
    const reach=room=>({book:224,tea:227,gramophone:245,oil:216,paper:213,screen:225,lamp:220,record:231,fire:264,tv:253,candle:195,lock:229,bed:222})[room];
    function at(x,y,r,fn){
      c.save();c.translate(x,y);c.rotate(r);fn();c.restore()
    }
    function fade(a,fn){if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);fn();c.restore()}
    function box(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
    function disk(col,x,y,r,b=r){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,b,0,0,tau);c.fill()
    }
    function line(col,n,...v){
      c.beginPath();c.moveTo(v[0],v[1]);
      for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);
      if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
    }
    function halo(x,y,r,rgb,a){
      if(a<=0)return;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
      box(g,x-r,y-r,2*r,2*r)
    }
    function frame(x,y,a,b){
      box(ink,x-6,y-6,a+12,b+14);box(gold,x-3,y-3,a+6,b+6);box(wood,x,y,a,b)
    }
    function flame(x,y,r,fire){
      const f=1+.1*sin(t*9+x)+treble*.36;
      halo(x,y-r,r*5,'255,126,30',.44);
      at(x,y,.13*sin(t*5+x),()=>{
        for(const [a,col] of [[1,fire?'#f46529':'#ffb13e'],[.64,'#ffd265'],[.31,'#fff8cd']]){
          const z=r*a;
          disk(col,0,-z*.5,z*.48,z*.6);
          line(col,0,-z*.47,-z*.55,z*.25*sin(t*6+x),-z*2.35*f,z*.47,-z*.55)
        }
      })
    }
    function windowPane(i){
      frame(58,76,122,196);box('#142841',60,78,118,192);
      disk('#b5d8e9',141,117,18);halo(141,117,58,'158,206,251',.35);
      for(let j=0;j<7;j++){
        const x=61+j*18,y=202-40*rnd(i+j);
        box(ink,x,y,10,270-y);line(ink,0,x-6,y+23,x+4,y-42,x+15,y+23)
      }
      for(let j=0;j<42;j++){
        const snow=mode==='snow',x=62+113*frac(rnd(j)+t*.045),y=78+180*frac(rnd(j+18)+t*(snow?.11:.75));
        if(snow)disk('#dfedffbb',x,y,1+rnd(j));else line('#b7cfee50',1,x,y,x-2,y+9)
      }
      box(wood,116,76,6,196);box(wood,58,158,122,6);
      for(const d of [-1,1]){
        const x=119+d*62;
        line(trim,0,x-22*d,69,x+13*d,69,x+23*d,288,x-12*d,288,x-3*d,172);
        line(gold,3,x-d*6,174,x+d*14,174)
      }
      line('#80b9ff19',0,72,270,173,270,314,404,103,404)
    }
    function shelves(){
      frame(463,82,96,272);
      for(let j=0;j<5;j++){
        box(ink,468,88+j*52,86,46);
        for(let n=0;n<8;n++){
          const x=470+n*10,y=133+52*j,a=23+rnd(n+j*9)*20;
          box([trim,'#9b5039','#476057','#764056'][n%4],x,y-a,9,a);
          box(gold,x,y-a+5,9,2)
        }
      }
    }
    function cabinet(){
      frame(290,275,166,81);
      for(let j=0;j<3;j++){
        box('#673c2e',294,279+j*25,158,21);
        disk(gold,373,289+j*25,4)
      }
    }
    function device(room,q,on){
      const off=1-on;
      if(room==='lamp'||room==='bed'){
        if(room==='bed'){
          frame(423,188,135,138);disk('#fce0bd',493,272,73,28);
          box('#3a5862',409,277,164,64);box(wood,410,342,161,19);
          for(let j=0;j<6;j++)box('#b8916866',415,282+j*9,155,2)
        }
        box(wood,294,299,106,58);box(gold,290,295,114,5);
        box(gold,344,185,7,111);disk(gold,347,291,32,5);
        line(gold,2,330,177,330,218+off*10);disk(lit,330,218+off*10,4);
        line(on?'#edaa53':'#634339',0,311,131,383,131,407,195,286,195);
        for(let j=-4;j<=4;j++)line('#41191e55',2,347+j*8,131,347+j*13,195);
        fade(on,()=>{
          line('#ffc66425',0,290,195,400,195,475,352,206,352);
          halo(344,182,175,'255,180,69',.7)
        })
      }else if(room==='fire'){
        frame(284,184,161,170);box(ink,299,201,131,151);box(gold,264,180,201,9);
        disk(ink,365,129,42);disk('#ffe1ac',365,129,36);
        for(let j=0;j<12;j++)disk(wood,365+29*cos(j*PI/6),129+29*sin(j*PI/6),2);
        line(wood,3,356,114,365,129,365+24*sin(t*.4),129-24*cos(t*.4));
        for(let j=0;j<7;j++)flame(316+16*j,330,17+12*rnd(j)+7*bass,true);
        line(wood,10,309,336,412,316);line('#813723',9,310,321,416,336);
        const guard=ease((q-4.45)/1.4);
        at(376,355,.02,()=>{
          c.scale(1,.26+.74*guard);
          box('#140d2090',-84,-96,167,96);
          for(let j=-80;j<=80;j+=8)line('#ac8158',2,j,0,j,-96);
          line(gold,5,-84,0,-84,-96,82,-96,82,0);
          line(gold,4,-56,-96,-56,-103,-35,-103,-35,-96)
        })
      }else if(room==='lock'){
        frame(302,70,141,285);box('#373439',306,75,132,279);
        for(let j=0;j<2;j++){frame(326,100+j*145,92,76);box(trim,329,103+j*145,86,70)}
        disk(gold,330,229,14);disk(ink,330,229,6);
        at(330,229,off*PI*.52,()=>line(lit,4,-1,0,18,0,18,6));
        box(gold,294,190,67,10);box(ink,303,192,50,5);box(lit,331-off*29,184,7,15)
      }else{
        cabinet();
        if(room==='tv'){
          frame(302,157,144,114);box(ink,316,166,119,76);
          line(ink,3,344,106,377,156,412,119);
          fade(on,()=>{
            box('#65a8b7',316,166,119,76);
            disk('#ffefc0',390,185,12);line('#213b4f',0,316,223,352,187,380,214,411,190,435,224,435,242,316,242);
            const x=325+frac(t*.16)*95;
            line(lit,3,x-9,225,x,220,x+11,225);
            for(let j=0;j<19;j++)box('#14163744',316,167+j*4,119,1);
            halo(365,214,143,'91,201,244',.54)
          });
          fade(4*on*off,()=>box('#ffffff',316,204,119,2));
          disk(gold,330,253,7);disk(gold,416,253,7);disk('#ff694a',399,253,2)
        }else if(room==='record'){
          frame(309,120,128,100);box(ink,299,227,144,37);
          const spin=3*(Math.min(q,5)+Math.min(1,Math.max(0,(q-5)/2))*(2-Math.min(1,Math.max(0,(q-5)/2))));
          at(370,228,0,()=>{
            c.scale(1,.34);
            for(let j=0;j<12;j++)disk(j%2?ink:'#292637',0,0,65-4*j);
            disk('#c04a35',0,0,20);disk(lit,12*cos(spin),12*sin(spin),4);
            at(0,0,spin,()=>line('#fff4ca44',0,0,0,-64,-6,-58,19))
          });
          line(gold,5,427,196,426,212,390+40*off,229-23*off);
          disk(gold,330,247,6);
          for(let j=0;j<7;j++)box(lit,353+9*j,253,5,-3-on*(4+mid*10)*(1+sin(t*5+j))*.5)
        }else{
          for(const d of [-1,0,1]){
            const x=356+d*32,y=190+Math.abs(d)*22;
            box(gold,x-4,y,8,83-Math.abs(d)*22);box('#ffe4a8',x-6,y,12,41);
            fade(1-ease((q-4.9-d*.5)/.21),()=>flame(x,y,10,false));
            if(off)for(let j=0;j<12;j++){
              const a=frac(t*.51+j/12);
              halo(x+12*sin(5*a+t),y-82*a,11,'216,225,230',.13*off*(1-a))
            }
          }
        }
      }
    }
    function blossom(x,y,r,col){
      for(let j=0;j<5;j++)disk(col,x+r*cos(j*tau/5),y+r*sin(j*tau/5),r*.78);
      disk(lit,x,y,r*.54)
    }
    function dome(x,y,r){
      disk(gold,x,y,r,r*.79);
      line(gold,0,x-r,y,x,y-r*1.65,x+r,y);
      line(lit,2,x,y-r*1.8,x,y-r*.6);
      disk(lit,x,y-r*1.82,2)
    }
    function architecture(j){
      if(english)return;
      if(japan){
        box('#d7b786',16,16,568,248);
        for(let n=0;n<10;n++)box(wood,18+n*62,16,4,247);
        for(let n=0;n<7;n++)box('#66362d',18,18+n*39,564,2);
        box('#928354',15,355,585,69);
        for(let n=0;n<6;n++)line(trim,3,n*120,355,n*130-45,425);
        for(let n=0;n<22;n++)box('#443f2522',15,356+3*n,585,1);
        line(wood,8,594,66,536,120,452,131,402,165);
        line(wood,4,532,125,493,91,431,77);
        for(let n=0;n<26;n++)blossom(419+155*rnd(n),72+92*rnd(n+3),3+3*rnd(n+5),'#d96365');
        return
      }
      if(palace){
        for(let n=0;n<13;n++)for(let m=0;m<6;m++){
          const x=n*48+26,y=m*44+29;
          line('#beaa6259',1,x,y-18,x+16,y,x,y+18,x-16,y,x,y-18);
          disk('#71d6bc60',x,y,4)
        }
        for(const x of [35,205,565]){
          box('#147678',x-11,49,22,295);box('#46a99a',x-7,50,5,294);
          for(const y of [44,61,321,339])box(gold,x-16,y,32,8)
        }
        for(let n=0;n<12;n++)disk('#97314a',36+n*49,17,28,21);
        return
      }
      for(const x of [37,211,566]){
        box(trim,x-13,25,26,330);
        for(let n=-1;n<=1;n++)box('#edbf7e88',x+n*7,39,2,290);
        for(const y of [24,335])box(gold,x-19,y,38,12)
      }
      for(let n=0;n<18;n++)disk(gold,n*34,16,5);
      if(french){
        for(let n=0;n<6;n++){
          const x=260+n*47;
          disk('#d5a06466',x,49,20,25);disk(wall,x,49,17,21);
          blossom(x,49,5,'#c07676')
        }
      }else{
        for(let n=0;n<5;n++)line('#ecc27666',2,235+n*62,22,265+n*62,66,297+n*62,22)
      }
    }
    function vista(j){
      if(english){windowPane(j);return}
      c.save();
      if(japan){c.beginPath();c.arc(119,163,75,0,tau)}
      else {
        c.beginPath();c.moveTo(60,272);c.lineTo(60,116);
        c.bezierCurveTo(60,77,94,81,119,palace?39:66);
        c.bezierCurveTo(144,81,178,77,178,116);c.lineTo(178,272);c.closePath()
      }
      c.lineWidth=11;c.strokeStyle=japan?wood:gold;c.stroke();c.clip();
      const sky=c.createLinearGradient(0,66,0,254);
      sky.addColorStop(0,'#12162f');sky.addColorStop(1,palace?'#ef7661':french?'#ce8598':'#6199af');
      box(sky,25,35,180,250);
      const moon=125+16*sin(j);
      disk(lit,moon,122,17);halo(moon,122,48,'255,221,167',.3);
      if(japan){
        line('#29436a',0,36,212,105,143,190,205);
        line('#f4eeee',0,79,170,105,143,128,160,108,159,104,165,99,160);
        disk('#284b44',136,236,117,43);
        for(let n=0;n<14;n++)disk('#ffc1b4',54+frac(rnd(n)+t*.077)*133,92+frac(rnd(n+1)+t*.121)*140,3,1.8)
      }else if(french){
        disk('#33434b',119,252,117,67);
        for(const x of [75,88,154])disk('#102937',x,195,7,48);
        for(let n=-6;n<=6;n++)line('#ab83b7',5,119+n*3,221,119+n*15,275)
      }else{
        for(let n=0;n<5;n++){
          const x=65+26*n,y=160+29*rnd(n+j);
          box(ink,x-11,y,24,120);dome(x,y,11);
          for(let a=0;a<3;a++)box(lit,x-3,y+14+a*22,5,7)
        }
        if(russian)for(let n=0;n<37;n++)disk('#fffef6',60+116*frac(rnd(n)+t*.05),80+188*frac(rnd(n+12)+t*.16),1.6);
        if(palace)halo(130,192,185,'255,178,80',cue(53,66)*.87)
      }
      c.restore();
      if(french||russian){
        for(const d of [-1,1]){
          const x=119+61*d;
          line(trim,0,x-d*38,50,x+d*16,50,x+d*13,292,x-d*20,292,x-d*4,186);
          line(gold,5,x-d*10,185,x+d*10,185)
        }
      }
    }
    function ornament(room,on){
      if(japan){
        box(wood,466,291,80,61);disk('#285d63',506,264,22,29);
        for(let d=-1;d<=1;d++){
          line(trim,3,506,248,506+36*d,183-d*18);
          blossom(506+36*d,183-d*18,9,'#ac3a47')
        }
      }else if(palace){
        for(let n=0;n<3;n++){
          const x=467+n*32;
          line(gold,2,x,24,x,105+n*28);
          disk(gold,x,120+n*28,14,24);disk(trim,x,120+n*28,11,19);
          fade(on,()=>{disk(lit,x,120+n*28,6,13);halo(x,120+n*28,64,'255,184,76',.63)})
        }
        for(let j=0;j<4;j++)disk(j%2?robe:'#bf6948',498+8*sin(j),348-21*j,55,14)
      }else if(!english){
        disk(gold,493,153,51,74);disk('#563844',493,153,45,68);
        disk('#add4df',493,153,41,63);disk('#6896a1',485,152,30,51);
        line('#ffffff70',4,462,163,505,114);
        box(wood,455,275,88,75);disk(gold,498,272,48,5);
        for(let j=0;j<5;j++)disk(j%2?trim:gold,468+j*15,257,6,14)
      }else shelves()
    }
    function special(room,q,on){
      const f=1-on;
      if(room==='screen'){
        frame(296,84,153,265);box('#264667',301,89,143,253);disk(lit,382,146,26);
        for(let j=0;j<2;j++){
          const x=301+j*(103-f*33);
          box('#efd6a4',x,89,39+f*33,253);
          for(let n=0;n<8;n++)box(wood,x,90+n*35,39+f*33,3);
          box(wood,x+18,89,3,252)
        }
      }else if(room==='book'){
        cabinet();
        line('#eee0a1',0,364,264,298,246,298,178,364,201);
        for(let j=0;j<6;j++)line(wood,1,306,191+j*9,354,207+j*9);
        const dx=62*cos(PI*f);
        line(f>.5?'#7d2643':lit,0,364,264,364+dx,244,364+dx,178-32*sin(PI*f),364,201);
        if(f>.65)disk(gold,364+dx*.5,221,12,16)
      }else if(room==='gramophone'){
        device('record',q,on);
        line(gold,10,415,215,414,164,356,135);
        line('#cc8239',0,406,164,351,70,304,156);
        disk('#633120',327,112,37,51);disk('#be773b',330,116,22,36);disk(ink,337,121,10)
      }else if(room==='tea'){
        cabinet();
        for(const d of [-1,1]){c.strokeStyle=gold;c.lineWidth=6;ovalRing(366+d*39,200,19,22)}
        disk('#ba7138',366,204,44,55);disk(gold,366,199,37,48);disk(lit,348,192,6,28);
        for(const y of [150,252,267])box('#955432',329,y,73,6);
        box(wood,354,118,22,34);
        line(gold,6,352,229,318,229,318,241);
        for(let j=0;j<10;j++){const v=frac(t*.5+j*.1);halo(365+sin(t+v*5)*13,118-76*v,17,'229,239,255',.14*on*(1-v))}
      }else{
        cabinet();
        if(japan){
          disk('#b93b2f',358,194,44,64);
          fade(on,()=>disk('#ffb95e',358,194,40,59));
          for(let n=-4;n<=4;n++)box('#692d2588',320+Math.abs(n)*3,194+12*n,76-Math.abs(n)*6,2)
        }else{
          disk(gold,364,246,45,16);line(gold,9,355,245,323,221);
          c.strokeStyle=gold;c.lineWidth=6;ovalRing(406,237,19,16);
          fade(on,()=>flame(322,220,16,false))
        }
        halo(354,200,133,'255,168,53',.6*on)
      }
    }
    function wife(x,room,q,walk){
      const step=sin(t*5.2)*(walk+sin(kiss*PI)*.5),act=ease((q-3)/1.44)-ease((q-5.74)/.98);
      const glare=room==='bed'?ease((q-5.8)/.8):0;
      const look=ease((q-2.7)/.6)-ease((q-4)/.6)+glare;
      const skin=palace?'#ca7951':russian?'#ffcdab':japan?'#f2bb91':'#f6bc96';
      const hair=english?'#e6dfd5':russian?'#f7cd80':french?'#762d20':'#191423';
      const strand=english?'#aaa0a0':russian?'#bd7939':french?'#bc653f':'#494050';
      const arm=french||palace?skin:robe;
      const hem=step*6-7*walk;
      function curve(col,width,x,y,...segments){
        c.beginPath();c.moveTo(x,y);
        for(let j=0;j<segments.length;j+=6)c.bezierCurveTo(...segments.slice(j,j+6));
        if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
        else{c.fillStyle=col;c.fill()}
      }
      at(x,354,0,()=>{
        disk('#08091a99',0,4,62,7);
        for(const d of [-1,1]){
          const foot=d*(10+25*step);
          line('#e1af93',12,d*8,-66,foot,-8);
          disk(robe,foot+5,-6,16,6);disk(gold,foot+13,-8,3)
        }
        at(0,-Math.abs(step)*4,0,()=>{
          if((russian||palace)&&!kiss){
            for(let n=0;n<6;n++)curve(hair,14,-20+n*4,-229,-60+n*4,-205,-21+n,-165,-49+n*6+step*6,-134);
            curve(strand,2,-19,-222,-49,-204,-30,-160,-54+step*6,-144)
          }
          if(french)for(let n=0;n<10;n++)disk(hair,-21+13*cos(n*2.7),-235+n*4,11);
          const silk=c.createLinearGradient(-38,-60,32,-53);
          [ink,robe,french?'#50435b':russian?'#92dfd5':'#e7a084',robe,ink].forEach((col,j)=>silk.addColorStop([0,.42,.49,.59,1][j],col));
          if(kiss>0){c.save();c.beginPath();c.rect(-90,-120,180,140);c.clip()}
          curve(silk,0,-13,-181, 6,-184,17,-176,25,-154, 28,-143,16,-139,15,-120,
            26,-96,21,-45,33+hem,-23, 8+hem,-15,-24+hem,-14,-48+hem,-21,
            -24,-45,-37,-94,-17,-120, -15,-140,-38,-174,-13,-181);
          if(japan){
            line('#fff0d6',6,-10,-180,13,-147,19,-158);
            box('#bd8431',-24,-138,45,31);box('#ffdc83',-24,-130,45,4);
            box('#972832',-24,-122,45,3);box('#d69e43',-37,-137,14,30);
            for(let n=0;n<12;n++)blossom(-19+33*rnd(n),-95+n*6,2+n%3,'#f1ae96')
          }else if(french){
            line(skin,0,-13,-180,10,-181,22,-159,15,-149,-9,-167);
            line(ink,3,-6,-177,14,-151,20,-170);
            curve('#0b0a15',0,-20,-119,-14,-77,-57,-34,-65+hem,-13,-38,-5,-9,-13,15,-24);
            for(let j=0;j<20;j++)disk('#170e21',-60+hem+j*4.8,-15-9*j/20,4);
            for(let j=0;j<9;j++)disk('#fff2d5',-6+2.6*j,-178+12*sin(j*.26),1.6)
          }else if(palace){
            line(gold,4,-21,-119,15,-116);
            for(let j=0;j<8;j++)disk(lit,-19+5*j,-110+3*sin(j+.9*t),2,3);
            curve('#ffbe4077',0,-21,-177,-30,-128,-96+step*16,-88,-80,-23,-25,-57,-5,-137,-21,-177);
            for(let j=0;j<6;j++)line('#ffd171',1,-12+j*4,-105,-31+j*12+hem,-26)
          }else if(russian){
            line(lit,6,-14,-175,14,-142,20,-160);
            line('#d1ebeb',4,-19,-118,15,-120,6,-80);
            curve('#d8efff',5,-41+hem,-26,-20+hem,-20,8+hem,-20,32+hem,-26)
          }else{
          curve(gold,2,-44+hem,-25,-17+hem,-19,8+hem,-20,31+hem,-27);
          curve('#ffdda1',1.8,13,-171,32,-149,6,-137,7,-120,9,-91,9+hem,-58,23+hem,-23);
          curve('#e4b374',1,-31+hem,-24,12,-40,-32,-58,-4,-85);
          for(let j=0;j<7;j++)at(-18+8*sin(j*.92)+hem*(1-j/7),-32-8*j,j*.76,()=>{
            disk('#ebbc7e',0,0,5,1.4);disk('#f9dbac',5,-2,1.7)
          });
          line(gold,4,-17,-119,14,-122);disk(lit,8,-120,4);
          }
          if(kiss>0){
            c.restore();
            c.save();c.translate(0,-120);c.rotate(kiss*1.19);c.translate(0,120);
            curve(robe,0,-14,-120,-17,-150,-30,-188,-12,-181,33,-182,14,-132,16,-120);
            line(lit,4,-15,-178,6,-153,19,-165);
            at(-15,-235,-kiss*.25,()=>{
              curve(hair,23,0,0,-17,23,-25,59,-9,91);
              curve('#bc874e',2,0,0,-17,23,-25,59,-9,91)
            })
          }
          line(skin,0,-10,-205,6,-201,9,-175,16,-165,-12,-180);
          at(-1,-201,.045+act*.14-look*.17+glare*.39,()=>{
            if(english||japan||french){
            disk(english?'#a8a0a5':hair,-25,-32,16,17);
            curve(hair,3,-35,-23,-49,-44,-13,-56,-16,-33);
            line(gold,2,-36,-49,-19,-25);disk(lit,-36,-49,3);
            if(japan){blossom(-29,-35,6,'#ed4944');line(gold,1,-35,-34,-38,-9)}
            if(french)for(let j=0;j<7;j++)disk(lit,-39+2*j,-33-j*2,2);
            }
            curve(skin,0,-19,-17,-32,-58,21,-64,21,-31,20,-22,26,-20,28,-15,
              28,-13,23,-14,22,-12,20,-2,20,5,13,5,2,4,-13,-3,-19,-17);
            curve(hair,0,-14,-5,-43,-31,-14,-66,15,-52,22,-49,26,-43,23,-36,
              19,-35,12,-39,8,-42,4,-31,-10,-34,-14,-5);
            curve(strand,2,-22,-21,-17,-43,2,-29,7,-49);
            curve(english?'#fff6de':strand,1.6,-21,-28,-14,-50,0,-37,6,-51);
            if(palace){
              line(gold,3,-25,-40,4,-29,21,-40);
              disk(gold,4,-29,5,7);disk('#39eed6',4,-29,3,5);
              for(let j=0;j<5;j++)disk(lit,-24+j*5,-37+j*2,1.8)
            }
            if(french)disk('#45141c',4,-12,1.2);
            disk(skin,-10,-15,5,7);
            at(-10,-10,-step*.24,()=>{line(gold,1.4,0,0,0,8);disk(lit,0,9,2.7,4)});
            const blink=sin(t*2.7)>.962||kiss>.88;
            curve('#613333',1.6,4,-31,9,-34-4*look,13,-35-3*look,18,-32);
            if(!blink){
              disk('#fff1d9',13,-24,5.5,2.3);
              disk(ink,15-3*look+4*glare,-24,2.3,2.6)
            }
            curve(ink,1.45,5,-27,9,blink?-21:-25,12,blink?-21:-30,19,-24);
            if(english){
            line('#795031',1.3,-10,-21,7,-20);
            c.strokeStyle='#815633';c.lineWidth=1.25;ovalRing(15,-20,9,6.8);
            curve(lit,.95,7,-23,10,-27,18,-28,22,-24);
            }else{
              for(let j=0;j<3;j++)line(ink,1,7+j*2,-26,4+j*2,-29);
              if(palace)line(ink,2.1,1,-29,12,-26)
            }
            halo(4,-13,9,'221,74,71',.32);
            const corner=-7.55-1.1*glare-.25*sin(t*1.6);
            curve('#a8404b',0,10,corner,15,-6,18,-9,22,-7,19,-3.8,15,-4.6,10,corner);
            curve('#762938',.85,10,corner,14,-6.2,18,-6.8,22,-7);
            curve('#bd765e',.65,9,corner+1,8,corner,9,corner-1,10,corner-1)
          });
          if(japan)line(robe,0,-21,-168,-44,-124,-36,-62,-10,-66,-12,-141);
          line(arm,16,-18,-163,-34,-130,-22-step*16,-101);
          disk(skin,-22-step*16,-97,7,9);
          if(kiss>0)c.translate(12*kiss,-12*kiss);
          const sweep=ease((q-4.3)/1.2);
          const snuff=room==='candle'||(room==='bed'&&french);
          const target=room==='fire'?329-77*ease((q-4.45)/1.4):snuff?196+21*Math.abs(2*sweep-1):reach(room);
          const hx=16+step*21+act*(snuff?36+64*sweep:54)+glare*17;
          const hy=-95+act*(target-354+95)-glare*32;
          const ex=17+act*21+step*15,ey=-125+act*((hy+162)*.48);
          line('#160f2277',22,4,-166,ex,ey,hx-6,hy);
          if(japan){
            line(robe,0,1,-168,ex+8,ey,hx-7,hy,hx-18,hy+48,ex-9,ey+56);
            blossom(ex,ey+25,5,'#f0918c')
          }
          line(arm,18,4,-166,ex,ey,hx-6,hy);disk(gold,hx-6,hy,8);disk(skin,hx,hy,7,6);
          if(kiss>0)c.restore();
          if(snuff&&act>.6){
            line(gold,2,hx,hy,hx+12,hy-12);
            line(gold,0,hx+8,hy-15,hx+16,hy-15,hx+22,hy-5,hx+2,hy-5)
          }
        })
      })
    }
    function ovalRing(x,y,a,b){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.stroke()}
    function dog(){
      at(464,365,0,()=>{
        disk('#1a0e1b99',5,0,80,10);
        const wag=sin(t*2.25)*(.6+bass);
        line('#bb7543',10,35,-11,60,-14,78,-23+wag*12,82,-34+wag*17);
        disk('#aa5c30',9,-16,46,22);disk('#dc985a',-3,-7,42,10);
        disk('#cb8346',-33,-19,23,20);disk('#e7c7a1',-49,-11,20,10);
        disk('#51291e',-20,-18,10,19);disk(ink,-66,-13,5);
        line(ink,2,-49,-23,-44,-21,-39,-23)
      })
    }
    function cat(q){
      const p=ease((q+.5)/3.3),step=sin(q*14);
      at(76+308*p,361-18*p,0,()=>{
        c.scale(1.38-p*.45,1.38-p*.45);
        line(ink,5,-11,-19,-29,-31,-28+7*step,-50,-21,-55);
        for(const d of [-1,1])line(ink,5,d*12,-14,d*(13+5*step),0);
        disk(ink,0,-19,23,12);disk(ink,21,-32,12);
        line(ink,0,11,-36,12,-50,21,-42,31,-50,32,-31);
        disk('#d4ef76',26,-33,1.7)
      })
    }
    function husband(){
      disk('#342536',499,294,57,51);
      disk('#916353',485,247,29,25);disk('#b1a9a0',493,235,26,13);
      disk('#d89b6e',463,247,9,6);line(ink,2,470,246,476,247,481,245);
      disk('#edcab5',485,280+sin(t*1.6)*2,22,10);
      if(russian){
        disk('#e7e2db',469,257,11,4);disk('#e7e2db',485,258,10,5);
        line(gold,2,529,277,528,292);disk(lit,529,281,6)
      }
      if(palace){
        disk('#27152e',482,260,21,13);disk('#efe3bd',493,227,35,16);
        disk(gold,467,227,7);disk('#d32935',467,227,4)
      }
      disk('#315466',502,315,77,43);box('#264257',414,294,159,57)
    }
    const index=Math.min(6,Math.floor(t/9)),q=t-index*9;
    const kiss=russian?cue(60,62)-cue(63,64.5):0;
    const pos=260+125*kiss+600*rooms.reduce((sum,_,j)=>sum+(j?ease((t-j*9+3)/6):0),0);
    const walk=Math.abs(sin(PI*ease((q-6)/6)))+Math.abs(sin(PI*ease((q+3)/6)));
    const home=cue(64,71),intro=1-cue(0,3.8);
    const wide=Math.max(home,intro);
    const close=(ease((q-2.1)/2.1)-ease((q-5.6)/2.1))*(1-wide);
    const scale=(1-wide)*Math.min(h/438,w/312)*(1+.37*close+.53*kiss)+wide*Math.min(w/4400,h/700);
    const cx=(pos+58)*(1-wide)+2100*wide,cy=211+close*17+kiss*30;
    box('#090e21',0,0,w,h);
    if(palace)fade(cue(57,74),()=>{
      const sunrise=c.createLinearGradient(0,0,0,h);
      sunrise.addColorStop(0,'#70557f');sunrise.addColorStop(.55,'#ffb273');sunrise.addColorStop(1,'#b75945');
      box(sunrise,0,0,w,h);disk(lit,w*.61,h*(.8-.48*cue(60,75)),h*.085)
    });
    for(let n=0;n<125;n++)disk('#fff2cd88',rnd(n)*w,rnd(n+3)*h,.5+rnd(n+7));
    disk('#ffeabc',w*.83,h*.14,Math.min(w,h)*.049);
    halo(w*.83,h*.14,h*.17,'177,204,255',.24);
    c.save();c.lineJoin='round';c.lineCap='round';
    c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-cx,-cy);
    for(let j=0;j<7;j++){
      if(Math.abs(j*600+300-cx)>w/(2*scale)+320)continue;
      const room=rooms[j],a=t-j*9;
      const relit=lights&&j===0?cue(70,70.3):0;
      const on=1-ease((a-4.85)/.45)+relit;
      at(j*600,0,0,()=>{
        if(palace||russian){
          dome(300,-7,122);
          for(const d of [60,540]){box(trim,d-19,-86,38,96);dome(d,-82,28)}
        }else if(japan){
          for(let n=0;n<3;n++)line(ink,0,-10+73*n,8-35*n,300,-78-38*n,610-73*n,8-35*n,300,-18-35*n)
        }else{
          line(ink,0,-5,6,300,-123,605,6);box(wood,43,-119,48,110)
        }
        box(wall,0,0,600,354);
        for(let n=0;n<26;n++)box('#ffde9830',n*24,0,2,260);
        box(trim,0,267,600,95);
        for(let n=0;n<12;n++){box('#110d2055',n*50+6,277,39,71);box(wall,n*50+10,281,32,63)}
        box(gold,0,264,600,4);box(wood,0,355,600,70);box(ink,0,425,600,26);
        for(let n=0;n<16;n++)line('#1d0d2099',2,300+(n-8)*42,356,300+(n-8)*67,425);
        disk('#7f4239',305,383,214,21);disk('#c58d5b',305,383,193,15);disk('#522338',305,383,185,12);
        architecture(j);
        vista(j);
        if(room==='record'||room==='tv'){
          frame(474,108,76,182);box(ink,478,112,68,174);
          for(const y of [152,241]){
            disk('#574248',512,y,29);disk(ink,512,y,22);disk(gold,512,y,9);
            disk('#a07551',512,y,4+2*bass*on)
          }
        }else if(room==='candle'){
          frame(463,87,94,157);box('#222c4a',467,91,86,149);
          disk('#f7be76',517,142,24);
          line('#182033',0,467,202,496,153,518,197,553,124,553,240,467,240)
        }else if(room!=='bed')ornament(room,on);
        if(specialRooms.includes(room))special(room,a,on);
        else if(room==='bed'&&!english){
          frame(416,226,147,111);disk('#f9daba',495,274,76,23);
          if(french)device('candle',a,on);
          else special(japan?'paper':'oil',a,on)
        }else if(room==='lock'){
          const open=ease((a+1)/1.5)-ease((a-2.65)/.8);
          device(room,a,on);
          if(open){
            c.save();c.beginPath();c.rect(302,69,141*open,286);c.clip();
            box('#304776',302,69,141,286);disk('#fff2cd',398,132,22);
            halo(398,132,84,'155,210,255',.5);
            box('#7091ac',302,260,141,95);
            for(let n=0;n<9;n++)box('#19233b',302+n*18,234,11,54);
            line('#253047',6,302,254,443,254);
            line('#abc9db',0,369,285,404,285,443,355,319,355);
            c.restore()
          }
          if(a<3&&a>-.5)fade(1-ease((a-2.4)/.5),()=>cat(a))
        }else device(room,a,on);
        if(room==='bed')husband();
        if(room==='fire')dog();
        if(palace||japan){
          line(ink,2,247,0,247,62);
          disk(japan?'#c23621':gold,247,76,21,32);
          disk(on?lit:trim,247,76,17,25);
          for(let n=-2;n<=2;n++)box(wood,228,76+n*10,38,2)
        }else{
        line(ink,2,247,0,247,68);disk(on?lit:wood,247,78,11);
        line('#352133',0,211,79,232,57,262,57,283,79);
        }
        halo(247,88,228,'255,171,74',on*(.43+.06*mid));
        box(ink,0,0,600,13);box(ink,0,0,15,425);box(gold,14,13,2,342);
        fade((1-on)*(room==='fire'?.48:.73),()=>box('#030d24',0,0,600,425));
        halo(118,180,161,'79,160,248',.17);
        if(room==='fire')halo(362,298,135,'255,94,18',.44+.09*bass);
        if(palace)halo(119,176,485,'255,189,102',cue(56,66)*.87)
      })
    }
    if(kiss>0){halo(4060,249,159,'255,172,78',.47*kiss);at(3600,0,0,()=>husband())}
    wife(pos,rooms[index],q,walk);
    if(russian&&t>62&&t<65)fade(sin((t-62)*PI/3),()=>{
      const y=216-30*(t-62);
      disk('#ec7782',4063,y,6);disk('#ec7782',4073,y,6);
      line('#ec7782',0,4057,y,4079,y,4068,y+13)
    });
    fade((russian||palace?.16:.55)*cue(60,61),()=>box('#030d24',3615,13,585,412));
    if(lights&&t>70)halo(240,110,330,'255,182,89',.42*cue(70,71));
    c.restore();
    fade(cue(76,78)+1-cue(0,1.2),()=>box(ink,0,0,w,h))
  }
  return {draw,forms,recipes}
})();
