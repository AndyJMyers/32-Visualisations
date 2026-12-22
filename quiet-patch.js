window.QuietPatch = (() => {
  const chapters = [
    ['channel','The Indifferent Channel','55 BC  /  THE CHANNEL','The Channel quite indifferent to his maritime traditions.'],
    ['thatch','An Interruption','THE MARSHES  /  ALFRED’S ENGLAND','An interruption to their quiet patch.'],
    ['latch','The Lifting of a Latch','1066  /  THE SUSSEX DOWNS','And the sparrows in the evening in the thatch.'],
    ['roses','Roses in the Snow','1461  /  TOWTON','Which particular variety of Englishman was right,'],
    ['lane','Half a Pint of Bitter','1651  /  WIGAN LANE','Over half a pint of bitter and a chat.'],
    ['space','An Abundance of Space','THE HEATHER  /  DUBLIN  /  KENT','And a terrible abundance of space.'],
    ['kin','The Family Tree','THE BRIDGE','Before the men on either side are kin?'],
    ['cotton','March, Nineteen Sixty-Six','1966  /  LANCASHIRE','The outcome of the afternoon’s match.'],
    ['garden','Sixty Years of Sundays','A GARDEN OF MY OWN','And a reasonably sympathetic cat,'],
    ['rye','The Road to Rye','THE SUSSEX DOWNS  /  NINE HUNDRED YEARS ON','And I raise a little glass to him']
  ];
  const forms=[['quietpatch','A Quiet Patch • All ten movements'],...chapters.map(a=>a.slice(0,2))];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI}=Math, tau=2*PI, ink='#17212a', cream='#fff1ca', gold='#efb457', red='#af3e31';
  const frac=x=>x-Math.floor(x), rand=x=>frac(sin(x*71.73)*4378.23);
  const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
  const skies=['#386378','#153d47','#994838','#647588','#8b4937','#557788','#142839','#945346','#4d9996','#2581a2'];
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const t=time/1000,duration=22,phase=t/duration,choice=chapters.findIndex(a=>a[0]===form);
    const i=choice<0?Math.floor(phase)%chapters.length:choice,u=frac(phase),s=u*duration;
    const span=640*w/h,L=span/2,k=Math.min(1,span/740);
    const width=span/k,left=-width/2,top=437-437/k;
    const wind=sin(t*2.7)+mid,light=3*treble;
    const progress=(start,end)=>smooth((s-start)/(end-start));
    // Follow the subject between successive shots without moving the lyric rail.
    function camera(){
      const arrive=progress(2,9),leave=progress(11,21),push=arrive-leave;
      const [x,y,amount]=[
        [0,318,.53*push+.28*leave],[-185+360*progress(7,14),310,.8*arrive+.7*leave],
        [99,335,.47*arrive+1.32*leave],[0,391,.54*arrive+1.55*leave],
        [0,308,.34*arrive+.49*leave],[0,355,.22*push+.69*leave],
        [0,205,.27*push+.23*leave],[-127+236*progress(5,15),427,.47*arrive+.57*leave],
        [-98+160*progress(6,16),410,.4*arrive+.76*leave],[0,437,.54*push+.18*leave]
      ][i];
      const move=amount*(i===4||i===8||i===1?k:1);
      const zoom=1+move;
      c.translate(-x*k*move,-(437+(y-437)*k)*move);
      c.scale(zoom,zoom)
    }
    function at(x,y,z,r,paint){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);paint();c.restore()}
    function alpha(a,paint){if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);paint();c.restore()}
    function box(col,x,y,b,d){c.fillStyle=col;c.fillRect(x,y,b,d)}
    function oval(col,x,y,b,d=b,r=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,b,d,r,0,tau);c.fill()}
    function path(col,n,...p){
      c.beginPath();c.moveTo(p[0],p[1]);for(let a=2;a<p.length;a+=2)c.lineTo(p[a],p[a+1]);
      if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
    }
    function grad(y,b,...cols){const g=c.createLinearGradient(0,y,0,b);cols.forEach((v,a)=>g.addColorStop(a/(cols.length-1),v));return g}
    function text(str,y,size,col,style='italic'){
      c.font=style+' '+size+'px Georgia, serif';c.textAlign='center';c.fillStyle=col;c.fillText(str,0,y,span*.91)
    }
    function bird(x,y,z){
      const flap=sin(t*6+x*.009)*z;
      path(ink,2,x-z,y-flap,x,y,x+z,y-flap)
    }
    function tree(x,y,z){
      at(x,y,z,0,()=>{
        path(ink,6,0,0,-6,-64,4,-125);
        for(let a=-3;a<=3;a++){
          const X=a*19+wind*2,Y=-133+4*a*a;
          path(ink,3,-4,-47,X*.4,-85,X,Y);
          for(let b=0;b<6;b++)oval(b%2?'#254238':'#3e5a3d',X+18*sin(b*5),Y+17*cos(b*5),20,22)
        }
      })
    }
    function hill(x){return 342+50*sin(x*.006+.5)+22*cos(x*.012)}
    function country(){
      const sky=skies[i],dusk=i===6||i===1;
      box(grad(0,340,sky,dusk?'#6a6970':i===3?'#d3dadd':'#e2af75',dusk?'#d39567':cream),-L,0,span,640);
      const sunX=L*(.5-.29*u);
      c.save();c.translate(0,(i===2||i===8?146:48)*u);
      oval('#ffeeb833',sunX,143,93+bass*12);oval(cream,sunX,143,60);c.restore();
      for(let a=0;a<68;a++){
        const x=(frac(rand(a)+t*.004)-.5)*(span+280);
        oval('#ffedd23a',x,50+rand(a+42)*215,35+rand(a+51)*131,2+rand(a+70)*8)
      }
      for(let a=0;a<6;a++)bird(L*(frac(t*.032+a*.029)-.5)*2,109+21*sin(a+u*4),8+a);
      for(let j=0;j<4;j++){
        const ridge=[];
        for(let x=-L;x<L+10;x+=9)ridge.push(x,j===3?hill(x):261+32*j+37*sin(.007*x+j*2)+11*cos(.019*x+j));
        path((i===3?['#8a949d','#87959d','#b0bec3','#d6dedd']:['#837c63','#646f56','#435b46','#2a483e'])[j],0,...ridge,L+10,642,-L,642)
      }
      for(let a=0;a<90;a++){
        const x=(rand(a)-.5)*span,y=hill(x)+100*rand(a+31);
        path('#fff1ca35',1,x,y,x+rand(a+4)*45,y+3)
      }
    }
    function galley(x,y,z){
      at(x,y,z,-.08*sin(t*2+x*.001),()=>{
        c.scale(-1,1);
        path(ink,6,0,-10,0,-193);path(gold,3,-89,-166,89,-166);
        for(let n=-4;n<4;n++){
          const a=n*21,b=wind*4+10;
          path(n%2?cream:'#cb8240',0,a,-164,a+22,-164,a+22+b,-110,a+22,-57,a,-57,a+b,-110)
        }
        path(ink,0,-134,-82,-93,-40,91,-40,134,-87,114,-12,75,3,-89,3,-119,-29);
        path(gold,3,-130,-77,-95,-36,94,-36,129,-76);
        for(let n=-5;n<=5;n++){
          oval(n%2?red:gold,n*18,-28,9);oval(ink,n*18,-28,3);
          path('#c68f56',3,n*18,-16,n*18+27*sin(4*t),22+9*cos(t*4))
        }
      })
    }
    function water(){
      box(grad(292,510,'#698a8b','#163848',ink),left,292,width,350/k);
      for(let a=0;a<135;a++){
        const x=(rand(a)-.5)*width,y=296+rand(a+33)*203;
        oval('#ffedc888',x+9*sin(t+a),y,6+rand(a+5)*27,1+light*.33)
      }
    }
    function house(x,y,z){
      at(x,y,z,0,()=>{
        box('#d89759',-94,-115,188,115);box(ink,41,-176,20,61);
        path('#59372a',0,-123,-100,-69,-178,62,-178,116,-100);
        for(let a=-12;a<12;a++)path('#d29556',2,a*5,-174,a*9,-98+rand(a)*9);
        box(ink,-23,-91,54,91);box(gold,-80,-80,38,47);
        path(ink,4,-61,-81,-61,-32);path(ink,4,-81,-58,-40,-58)
      })
    }
    function person(x,y,z,col,walk,skirt=false,reach=0){
      at(x,y,z,0,()=>{
        const a=walk*sin(t*6+x*.007);
        for(const d of [-1,1])path(ink,8,d*8,-37,d*8+d*16*a,0,d*8+d*16*a+5,0);
        c.translate(0,-Math.abs(a)*4);
        path(col,0,-13,-86,14,-86,skirt?32:21,-16,skirt?-33:-20,-16);
        oval('#d38c61',1,-97,13,16);oval(ink,-3,-108,17,9);oval(ink,9,-98,1.9);
        if(skirt)path(cream,0,-22,-76,-13,-113,2,-119,16,-106,-5,-104,-5,-83);
        const hand=13-17*a+35*reach;
        path(col,11,-7,-75,4+19*reach,-58,hand,-47-25*reach);oval('#e7ab73',hand,-46-25*reach,5)
      })
    }
    function march(y,side,colour,count){
      for(let n=0;n<count;n++){
        const advance=progress(0,i===3?10:7),rout=i===3?progress(11,18):0;
        const fall=i===3&&n<7?progress(7+n*.82+(side+1)*.52,8+n*.82+(side+1)*.52):0;
        const x=side*(243-218*advance+n*47+11*sin(t+n)*(1-fall)+(n>=7?354*rout:0));
        const Y=y+8*sin(n*3)+4*sin(t*6+n)*(1-fall);
        at(x,Y,1,side*1.52*fall,()=>{
          path(ink,4,0,-12,-side*47,-146+wind*6);
          if(n%5===1)path(colour,0,-side*45,-144,side*46,-150+wind*7,side*26,-125,-side*32,-112);
          oval(ink,0,-77,14,18);oval('#9c9786',0,-84,15,10);
          path(ink,7,-5,-31,-14+sin(t*6+n)*9,0);path(ink,7,5,-31,11-sin(t*6+n)*9,0);
          oval(ink,0,-39,26,34);oval(colour,0,-39,22,30);
          path(gold,3,0,-66,0,-11);path(gold,3,-21,-41,21,-41);oval(ink,0,-41,6)
        })
      }
    }
    function candle(x,y){
      box(cream,x-9,y-63,18,63);oval('#ffbb4134',x,y-83,59+light*4);
      oval(gold,x,y-80,10,21+bass*7,wind*.18);oval(cream,x,y-76,4,11)
    }
    function hearth(){
      box('#392224',left,top,width,640/k);
      for(let a=-7;a<=7;a++)box('#462b25',a*100,top,94,550-top);
      box('#bc7641',left,444,width,92);
      for(let a=0;a<22;a++)box('#613524',left,445+a*4,width,2);
      candle(-223,442)
    }
    function mills(){
      for(let j=-4;j<=4;j++){
        const x=145*j,y=259+39*sin(31*j);
        box('#673932',x,y,140,188);box(ink,x,y,140,9);
        if(j%2){
          box('#563333',x+34,99,22,220);box(ink,x+30,94,30,13);
          for(let n=0;n<16;n++)oval('#42394060',x+41+n*9,85-4*n+wind*3*cos(n),11+n*1.6,12+n*.5)
        }
        for(let a=0;a<6;a++)for(let b=0;b<3;b++)
          box((j+a+b)%3?ink:gold,x+6+a*22,y+17+b*34,14,24)
      }
      box('#4f4239',left,404,width,160/k);
      for(let n=-4;n<=4;n++){
        const x=n*139;
        box('#a35c44',x,298,137,123);box(ink,x,293,137,15);box(ink,x+21,334,30,87);
        box(gold,x+73,333,42,46);box(ink,x+92,333,4,46)
      }
    }
    function family(){
      const branch=(x,y,len,angle,n,sign)=>{
        const growth=progress((6-n)*1.12,(6-n)*1.12+2.6);
        if(!growth)return;
        const X=x+growth*len*sin(angle),Y=y-growth*len*cos(angle);
        path(sign<0?'#ec9a78':'#f1dab0',n+1,x,y,X,Y);
        if(n===0){
          const drift=progress(13+rand(X)*2,21.5);
          oval(sign>0?cream:gold,X+drift*(sin(Y)*65-X*.55),Y+(475-Y)*drift,3+light);
          return
        }
        for(const d of [-1,1])branch(X,Y,len*.75,angle+d*(.44+.04*wind),n-1,sign)
      };
      for(let d of [-1,1]){
        const X=d*238*(1-progress(6,14));
        branch(X,473,118,d*.11,6,d);
        oval(gold,X,474,7+bass*6)
      }
    }
    function road(){
      const away=progress(12,19),bend=sin(t*.6),cx=110*bend;
      for(const edge of [1.15,1]){
        const strip=[];
        for(const d of [-1,1])for(let n=0;n<=36;n++){
          const p=d<0?n/36:1-n/36;
          strip.push(cx*sin(PI*p)+d*(3+284*p**1.4)*edge,350+220*p)
        }
        path(edge>1?'#bca972':'#474649',0,...strip)
      }
      for(let a=0;a<9;a++){
        const p=frac(a/9+Math.min(s,14)*.33)**2;
        for(const d of [-1,1])tree(cx*sin(p*PI)+d*(48+p*508),368+191*p,.09+1.47*p)
      }
      at(cx*sin(PI*.47*(1-away)),453-103*away+3*sin(t*9),(.98+.19*sin(t*.71))*(1-.96*away),-.08*bend,()=>{
        for(const d of [-1,1]){
          box(ink,d*75-14,-14,28,44);oval(ink,d*30,-52,23,26)
        }
        oval('#deb787',32,-64,15,16);oval('#b3b0a7',32,-73,15,9);
        path('#8ad7e7aa',6,-76,-34,-56,-81,57,-81,76,-34);
        path('#881f26',0,-101,-31,-74,-51,-50,-37,54,-37,77,-51,101,-28,92,12,-92,12);
        path('#ff6645',5,-95,-32,-53,-22,58,-22,96,-32);
        for(const d of [-1,1]){oval('#fa4534',d*72,-15,14,8);oval(gold,d*75,-17,5)}
        box(gold,-30,-16,60,21);text('TREV',0,16,ink,'bold')
      })
    }
    function marshRaid(){
      water();
      oval('#3d5033',-118,374,507,61);
      oval('#253c32',210,430,538,58);
      house(-185,373,1.08);
      // A bell breaks the quiet before the scribe hears the raiders.
      box('#955332',-227,106,84,86);
      box(ink,-213,118,56,62);
      path(ink,0,-243,108,-185,60,-127,108);
      path(cream,5,-185,36,-185,78);path(cream,5,-197,50,-173,50);
      at(-185,119,1,.65*sin(s*7)*progress(2,4),()=>{
        path(gold,0,-9,4,9,4,13,35,21,41,-21,41,-13,35);
        oval(cream,0,45,5)
      });
      for(let n=0;n<6;n++){
        const p=progress(2+n*.32,7+n*.32);
        bird(-167+450*p+n*9,108-91*p+15*sin(n),10)
      }
      for(let n=0;n<3;n++){
        const run=progress(2+n*1.35,9+n*1.35);
        if(!run)continue;
        at(-184+760*run,395+n*24+5*sin(s*9+n),(.55+.58*progress(2+n*1.35,4+n*1.35)),0,()=>{
          person(0,0,1,n===1?red:ink,1,false,.86);
          oval('#a7b3b0',0,-109,17,12);path(gold,3,-17,-103,17,-103);
          path('#85412b',0,-10,-94,14,-89,4,-72,-9,-79);
          oval('#77362d',-14,-52,26);oval(gold,-14,-52,22);oval(ink,-14,-52,6);
          const metal=n===1?gold:'#edeedc';
          if(n===2){
            path(metal,7,43,-55,43,-122);path(metal,7,27,-104,59,-104)
          }else{
            path(metal,0,24,-108,64,-108,57,-89,44,-81,31,-89);
            path(metal,5,44,-83,44,-59);path(metal,5,32,-59,56,-59)
          }
          path(cream,2,55,-116-light,55,-101,55,-109,48,-109,62,-109)
        })
      }
      for(let a=0;a<74;a++){
        const x=a*18-670,y=414+72*rand(a);
        path(ink,3,x,541,x+wind*8,y);oval('#74402a',x+wind*8,y,4,13)
      }
    }
    function scene(){
      if(i===0){
        water();
        path(cream,0,-700,192,-412,196,-244,222,-194,288,-700,325);
        // The anthology takes the Britons' view; the standalone chapter sails with Rome.
        if(choice<0){
          const retreat=progress(5,9);
          for(let n=0;n<3;n++){
            const x=-358+n*69-retreat*(width+80),y=196+(x+412)*.155;
            person(x,y,.76, n===1?red:ink,retreat, false,n===2?progress(2,5):0);
            path(ink,3,x-16,y,x-9,y-122);
            oval('#995226',x-11,y-34,16,24);oval(gold,x-11,y-34,6)
          }
        }else if(s<9){
          alpha(1-progress(7,9),()=>{
            galley(326-110*s,333+sin(t*3)*(4+8*bass),.76);
            galley(605-115*s,410+sin(t*3+1)*(4+8*bass),1.28)
          })
        }
        const storm=progress(2,5)*(1-progress(8,11));
        alpha(storm,()=>{
          box('#13263c66',left,top,width,640/k);
          for(let a=0;a<210;a++){
            const x=left+width*frac(rand(a)-s*.38),y=490*frac(rand(a+20)+s*1.24);
            path('#fff9',1,x,y,x-9,y+19)
          }
        });
        const tide=progress(5,9);
        if(tide){
          at(0,240*(1-tide),1,0,()=>{
            path('#cead76',0,left,293,0,368,-59,377,width/2,393,width/2,665,left,665);
            path(cream,5,left,293,0,368,-59,377,width/2,393);
            for(let n=0;n<8;n++){
              const x=left+(n+.5)*width/8;
              oval('#79664a',x,452+8*sin(n),17,6)
            }
            for(let n=0;n<7;n++){
              const x=495-96*(s-5)+n*79,y=414+13*sin(n)-Math.max(0,-x)*.12;
              at(x,y,1,0,()=>{
                c.scale(-1,1);person(0,0,1,red,1);
                path(ink,4,26,-9,35,-139);path(cream,0,30,-136,36,-158,40,-136);
                oval('#8b8b7b',0,-108,18,11);oval(red,-5,-120,19,6);
                box('#852726',-20,-76,39,58);path(gold,3,0,-74,0,-19);oval(gold,0,-48,7)
              })
            }
          })
        }
        at(0,905-581*progress(12,17),1,-.07,()=>{
          box('#f0d7a4',-201,-135,402,256);
          for(const d of [-1,1])box('#955522',d*197-10,-146,20,280);
          text('S P Q R',-76,32,ink,'bold');
          for(let n=0;n<5;n++)path('#73352c',3,-141,-40+n*20,-141+271*progress(15+n*.8,16+n*.8),-40+n*20);
          const seal=progress(19,20.5);
          oval(red,109,66,34*seal);oval(gold,109,66,17*seal);
          const pen=Math.min(4.79,Math.max(0,s-15)),stroke=frac(pen);
          at(-141+271*(smooth(stroke/.8)-smooth((stroke-.8)/.2)),-40+20*(Math.floor(pen)+smooth((stroke-.8)/.2))-290*progress(19.8,21),1,.13*sin(t*9),()=>{
            path(cream,0,0,0,13,-111,89,-183,74,-77);path(ink,2,0,0,61,-147)
          })
        })
      }else if(i===1){
        marshRaid();
        alpha(smooth((s-9)/3),()=>{
          hearth();
          path(cream,0,-190,438,-132,351,3,378,171,345,202,436);
          for(let a=0;a<6;a++)path('#8f694b',2,-119,375+a*10,-19,390+a*8);
          const look=progress(14,17),qx=63+38*sin(t*3)*(1-look)-65*look,qy=402-61*look;
          at(qx,qy,.96,.25*sin(s*4)*(1-look)-.7*look,()=>{
            path(cream,0,0,0,13,-111,89,-183,74,-77);
            path(ink,2,0,0,61,-147)
          });
        path('#704332',0,134,419,163,335,253,308,321,353,358,441);
        oval('#e59969',211,267,71,87);oval('#643c28',219,231,84,38);
          oval('#fabd86',220,213,57,23);oval(ink,163,276-17*smooth((s-15)/2),6,9);
          path(ink,5,148,316,177,319);path('#805037',56,262,353,217,402,qx+26,qy-38);oval('#db955e',qx+23,qy-40,26,17);
          alpha(progress(17,19),()=>{
            path(ink,4,150,247,172,239);oval(ink,163,318,10,7);
            for(let a=0;a<3;a++)path(gold,3,121,247+a*15,88,228+a*31)
          })
        })
      }else if(i===2){
        alpha(1-smooth((s-7)/3),()=>{march(405,-1,red,14);march(394,1,'#426280',14)});
        alpha(smooth((s-6)/3),()=>{
          house(98,451,1.94);
          const approach=progress(8,13),reach=progress(12,14)-progress(16,18);
          const x=-171+214*approach-99*progress(17,21);
          person(x,453,1.32,'#334956',sin(PI*approach)+sin(PI*progress(17,21)),true,reach);
          box(gold,106,362,59,6);oval(ink,149,366,5);
          for(let a=0;a<4;a++)bird(14+a*41+progress(13,17)*420,100-13*sin(t+a)-80*progress(13,17),10);
          for(let a=0;a<3;a++)person(-530+105*(s-8)-a*69,484,1.15,ink,1)
        })
      }else if(i===3){
        march(405,-1,red,15);march(437,1,cream,15);
        alpha(progress(3,6)-progress(11,14),()=>{for(let a=0;a<53;a++){
          const p=frac(t*.52+a*.327);
          at(p*1100-550,366+60*rand(a)-880*p*(1-p),1,Math.atan(1.6*p-.8),()=>{
            box(ink,-31,-1,47,2);path(ink,0,11,-4,23,0,11,4)
          })
        }});
        const burial=progress(11,20);
        box('#e0eef2'+Math.floor(25+u*156).toString(16),left,top,width,640/k);
        for(let n=0;n<27;n++)oval('#e4e6df',left+n*width/26,481-47*burial+9*sin(n),95,48*burial);
        for(const d of [-1,1])at(d*(232-176*burial),329+59*burial,progress(9,13),d*(2.5*burial),()=>{
          for(let a=0;a<5;a++)oval(d===1?cream:red,27*cos(a*tau/5),27*sin(a*tau/5),23);
          oval(gold,0,0,14);
          for(let a=0;a<70;a++)oval('#f5f6ef',74*rand(a)-37,32-65*rand(a+35),9*progress(16+rand(a)*4,21))
        });
        for(let a=0;a<420;a++)oval(cream,left+width*frac(rand(a)+t*.19),top+640/k*frac(rand(a+99)+t*.26),1+a%4)
      }else if(i===4||i===7){
        if(i===4){
          for(let a=-3;a<=3;a++)house(a*211,368+14*sin(a),1.05);
          for(let a=-3;a<=3;a++){
            const x=a*211,Y=368+14*sin(a);
            path(ink,6,x-87,Y-93,x-87,Y,x-28,Y-93,x-28,Y,x-87,Y-93,x+86,Y-93,x+86,Y)
          }
          alpha(1-progress(9,12),()=>{march(463,-1,red,12);march(439,1,'#547373',12)});
          for(let a=0;a<22;a++){
            const p=progress(6+rand(a)*3,13+rand(a)*3);
            oval('#dbc6a091',sin(a*25)*(77+241*p),387-p*254,89*sin(PI*p))
          }
          alpha(smooth((s-9)/3),()=>{
            box('#3a2322',left,top,width,640/k);
            for(let d of [-1,1])at(d*216,404,1,0,()=>{
              c.scale(-d,1);
              person(0,0,1.81,d===1?'#435563':'#8c3933',0,false,.7);
              oval(ink,-3,-199,65,10);
              if(d===1)box(ink,-35,-254,68,54);
              else path(cream,5,0,-203,-24,-255,-61,-261)
            });
            box('#754732',left,389,width,143/k);candle(0,389);
            for(const d of [-1,1]){
              const x=d*(152-111*progress(12,15)+86*progress(15,18));
              const y=389-70*sin(PI*progress(11,20)),r=d*(.12-.12*progress(12,15)+.43*sin(PI*progress(15,20)));
              const hx=x+47*d*cos(r)+64*sin(r),hy=y+47*d*sin(r)-64*cos(r);
              path(d===1?'#435563':'#8c3933',23,d*207,275,d*161,309,hx,hy);
              at(x,y,1,r,()=>{
                oval(cream,d*47,-64,26,43);oval('#532619',d*47,-64,18,33);
                box('#cb7524',-42,-121,84,118);box(cream,-42,-131,84,26);box('#ffde93',-35,-103,8,90);
                oval('#eab180',d*67,-64,13,16)
              })
            }
          })
        }else{
          mills();
          const chase=progress(9,14),kick=progress(14,17);
          const x=-413+358*progress(0,10)+392*progress(16,22);
          person(x,461,1.4,'#265561',.83,true);person(x+49-8*chase+43*kick,459,.8,red,1);
          box('#bc8341',x-45,391,37,43);
          for(let a=0;a<4;a++)person(286-a*68+32*sin(t+a),435,.78,a%2?ink:red,1);
          const stray=progress(7,12);
          const bx=(182+104*sin(t*2))*(1-stray)-3*stray+569*kick;
          const by=421-44*Math.abs(cos(t*2))*(1-stray)+28*stray-163*sin(PI*kick);
          at(bx,by,1,9*kick+t,()=>{
            oval(cream,0,0,12);path(ink,3,-11,0,11,0);path(ink,3,0,-11,0,11)
          });
          alpha(progress(15,17),()=>{
            for(let j=0;j<4;j++)path(cream,4,158+j*41,311,166+j*41,297,179+j*41,311)
          })
        }
      }else if(i===5){
        alpha(1-progress(4,6),()=>{
          for(let n=0;n<100;n++)oval('#994672',rand(n)*width+left,380+rand(n+78)*90,12,7);
          march(392,-1,'#4e696b',13)
        });
        alpha(progress(4,6)*(1-progress(9,11)),()=>{
          mills();
          for(let j=0;j<5;j++)person(-352+j*82+progress(4,9)*289,410,1.1,ink,1);
          for(let j=-9;j<=9;j++)at(j*76,432,1,.4*sin(j),()=>{
            box(ink,-53,-56,106,56);box('#a66a44',-49,-52,98,45)
          })
        });
        for(let j=0;j<3;j++)at(794-(s-9)*246+j*166,99+j*62+30*sin(t)+(j===1?238*progress(12,15):0),1-j*.12,j===1?-progress(12,15):-.17,()=>{
          if(j===1&&s>12)for(let a=0;a<19;a++)oval('#28233199',47+18*a,8*sin(a),6+a);
          path('#fff8',2,43,0,700,17);path(ink,0,-90,0,-56,-13,-10,-14,32,-78,51,-76,18,-9,73,-4,94,-35,96,10,12,12,39,67,10,68,-19,16,-59,13)
        });
        alpha(smooth((s-14)/2),()=>{
          hearth();at(0,0,1,-.12*(1-progress(16,20)),()=>{box(gold,-113,214,178,225);box(ink,-104,224,160,206);box('#b3a38e',-92,236,136,182);
          person(-26,413,1.4,'#393837',0)});
          const touch=sin(PI*progress(15,21));
          path('#343543',49,-411,522,-321+176*touch,441-56*touch);
          oval('#e3ab80',-296+172*touch,430-54*touch,38,19,-.4);
          oval(ink,169,383,47,56);box(ink,131,328,76,15);oval(gold,169,326,14,8)
        })
      }else if(i===6){
        box('#121828bc',left,top,width,640/k);family()
      }else if(i===8){
        tree(-249,415,2.38);house(295,382,.83);
        for(let a=0;a<7;a++){box('#e4bd8a',-299+a*93,367,16,94);box('#d8ad74',-299+a*93,385,95,9)}
        for(let a=0;a<111;a++)oval([red,cream,gold][a%3],rand(a)*900-450+wind*4,427+rand(a+53)*50,6,9);
        const pounce=progress(8,9.3),settle=progress(13,19);
        const bx=-208+270*progress(1,8)+500*progress(8,13);
        const by=300+36*sin(s*3)-210*progress(8,11);
        for(const d of [-1,1])oval(gold,bx+d*9,by,6+5*sin(t*19),12,d*.65);
        const stalk=progress(3,8);
        at(-209+126*stalk+181*pounce,419-91*sin(PI*pounce),1.18,0,()=>{
          c.scale(-1,1-.34*settle);
          c.rotate(.09*sin(s*8)*stalk*(1-pounce));
          path(ink,16,54,10,101,15,127,-22,129+wind*12,-51);
          oval(ink,16,-17,62,35+bass*3);oval(ink,-37,-59,34,32);
          path(ink,0,-69,-63,-65,-105,-36,-78,-8,-101,-6,-53);
          for(const d of [-1,1])oval(gold,-37+d*14,-63,6,1+(1-settle)*(3+3*cos(t*3)));
          path(ink,10,-32,-21,-68-22*settle,-12-55*sin(PI*pounce));
          for(let a=0;a<3;a++)path(cream,1,-45,-48,-89,-57+9*a)
        })
      }else{
        alpha(1-smooth((s-2)/4),()=>{march(405,-1,red,14);march(394,1,'#426280',14)});
        alpha(smooth((s-2)/4),road);
        alpha(progress(15,18),()=>at(0,534-218*progress(15,20),1.25,.04*wind-.2*progress(19,21),()=>{
          path('#395350',48,152,196,47,51);
          oval('#d39366',21,9,37,17,.57);
          oval('#fff1ca70',0,-118,52,61);oval('#983339',0,-100,45,33);
          path(cream,4,0,-60,0,0,-34,3,34,3);oval(cream,-32,-128,5,21)
        }))
      }
    }
    c.save();c.scale(h/640,h/640);c.translate(L,0);c.lineCap='round';c.lineJoin='round';
    c.save();camera();country();
    at(0,437*(1-k),k,0,scene);c.restore();
    box(grad(439,627,'#10141c00','#10141cf0',ink),-L,439,span,201);
    for(let n=0;n<510;n++)box(n%2?'#fff5cd1b':'#12091a1e',rand(n)*span-L,rand(n+7)*640,rand(n+8)*12,1.1);
    const row=chapters[i];
    text(row[2],521,20,gold,'bold');
    let phrase=row[3];
    if(i===0&&s>7)phrase='He found the natives troublesome, the weather rather queer,';
    if(i===0&&s>13)phrase='He wrote a little history and sent it back to Rome,';
    if(i===1&&s<12)phrase='The gentlemen from Scandinavia came to take the air,';
    if(i===2&&s<10)phrase='Harold had a busy week, or rather nearly three,';
    if(i===4&&s<10)phrase='They were fighting up in Wigan Lane in sixteen fifty-one,';
    if(i===5&&s<14)phrase=s<5?'There were boys upon the heather with a ribbon in their hair,':
      s<10?'There were boys behind the barricades in Dublin,':'There were boys above the hop fields in the summer Kentish air';
    if(i===7&&s<9)phrase='Well, I came along in March of nineteen sixty-six,';
    if(i===8&&s<8)phrase='I’ve had sixty years of Sundays,';
    if(i===9&&s<14)phrase='And I sometimes think of Harold';
    if(i===3&&s>11)phrase='Or which particular variety had fell.';
    if(i===6&&s<9)phrase='And how far back does anybody go';
    if(i===9&&s>15)phrase='Who never got to see a quiet patch.';
    if(span<600&&phrase.length>29){
      const split=phrase.lastIndexOf(' ',Math.ceil(phrase.length/2)+4);
      text(phrase.slice(0,split),561,24,cream);
      text(phrase.slice(split+1),591,24,cream)
    }else text(phrase,571,22+10*k,cream);
    if(s<3.6)alpha(1-smooth((s-2)/1.6),()=>{
      box('#10141c92',-L,0,span,640);text(i===0?'A Quiet Patch':row[1],274,60,cream);
      path(gold,2,-122*k,306,122*k,306)
    });
    box('rgba(18,18,24,'+(1-smooth(s/.7)*smooth((duration-s)/.9))+')',-L,0,span,640);
    c.restore()
  }
  return {forms,recipes,draw}
})();
