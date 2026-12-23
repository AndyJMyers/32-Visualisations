window.SundayAfternoon = (() => {
  const chapters = [
    ['blind','Light Through the Blind','#59788b','#ffb374','#173d40'],
    ['coffee','Professional Diligence','#5a485e','#fc955e','#472231'],
    ['ceiling','Which Way Is Up?','#364676','#dca3be','#20223d'],
    ['close','A Matter of Perspective','#802b41','#f69668','#421827'],
    ['again','Repeat the Experiment','#192744','#bc655c','#122633']
  ];
  const forms=[['sunday','Everything Is Real • The complete duet'],...chapters.map(([key,title])=>[key,title])];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI}=Math,tau=2*PI,ink='#130f1d',gold='#e7a357',light='#ffe5af';
  const frac=x=>x-Math.floor(x),rnd=x=>frac(4688.3*sin(78.1*x));
  const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
  let sleeve;
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    if(!sleeve&&typeof Image!=='undefined'){sleeve=new Image();sleeve.src='sunday.png'}
    const t=time/1000,s=t%24,index=chapters.findIndex(([key])=>key===form);
    const i=index<0?Math.floor(t/24)%chapters.length:index;
    const [,,sky,horizon,wall]=chapters[i],W=w*720/h,L=W/2,k=Math.min(1,W/740);
    const cue=(a,b)=>ease((s-a)/(b-a)),breeze=sin(t*.72)+mid*.46;
    function at(x,y,z,r,paint){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);paint();c.restore()}
    function fade(a,paint){if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);paint();c.restore()}
    function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function oval(col,x,y,rx,ry=rx,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fillStyle=col;c.fill()}
    function path(col,n,...p){
      c.beginPath();c.moveTo(...p[0]);
      for(const q of p.slice(1))if(q.length===6)c.bezierCurveTo(...q);else c.lineTo(...q);
      if(n){c.strokeStyle=col;c.lineWidth=n;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
    }
    function gradient(y,z,...colors){
      const g=c.createLinearGradient(0,y,0,z);colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(g,x-r,y-r,2*r,2*r)
    }
    function glint(x,y,r){
      path(light,1.3,[x-r,y],[x+r,y]);path(light,1.3,[x,y-r*1.6],[x,y+r*1.6]);oval(light,x,y,2)
    }
    function dome(x,y,z){
      at(x,y,z,0,()=>{
        oval(wall,0,-49,66,64);
        rect(wall,-70,-50,140,51);
        for(let j=-2;j<=2;j++){
          path(gold,1,[0,-113],[j*21,-100,j*27,-78,j*29,-51]);
          rect(light,j*25-4,-40,8,19)
        }
        rect(ink,-6,-130,12,18);path(gold,3,[0,-147],[0,-126]);oval(light,0,-147,3)
      })
    }
    function paris(){
      at(-L*.29,90,.63+.37*k,0,()=>{
        for(const d of [-1,1]){
          const leg=u=>d*(5+19*u+93*u**4);
          for(let j=0;j<20;j++){
            const u=j/20,v=u+.05,y=-355+j*18;
            const a=leg(u),b=leg(v),m=d*(5+23*u);
            path(ink,4,[a,y],[b,y+18],[b-m,y+18],[a-m,y],[a,y],[b-m,y+18]);
            path(gold,1,[a-m,y],[b,y+18])
          }
          path(ink,10,[0,-67],[d*53,-67,d*65,-13,d*71,0])
        }
        for(const [y,r] of [[-350,11],[-158,43],[-83,79]])rect(ink,-r,y,r*2,11);
        path(ink,4,[0,-350],[0,-386]);glint(0,-386,6+lightness)
      })
    }
    function westminster(){
      at(L*.49,202,.68+.32*k,0,()=>{
        rect(wall,-41,-282,82,290);
        path(ink,0,[-43,-282],[0,-388],[43,-282]);
        for(let j=-3;j<=3;j++)rect(gold,j*11-1,-190,2,172);
        for(const y of [-284,-204,-35])rect(ink,-48,y,96,10);
        for(const d of [-1,1])path(ink,0,[d*45,-273],[d*40,-321],[d*32,-273]);
        oval(light,0,-241,34);glow(0,-241,66,'#ffb14266');
        for(let j=0;j<12;j++)oval(wall,29*sin(j*PI/6),-241+29*cos(j*PI/6),2);
        path(ink,4,[-14,-252],[0,-241],[23*sin(t*.4),-241-23*cos(t*.4)]);
        for(let j=0;j<13;j++){
          const x=-63-29*j;
          rect(wall,x,-88,30,95);path(wall,0,[x,-87],[x+10,-123],[x+17,-87]);
          rect(gold,x+8,-70,5,39)
        }
      })
    }
    function venice(){
      at(-L*.24,128,.6+.4*k,0,()=>{
        dome(96,0,.62);dome(-35,0,.74);dome(26,0,1.14);
        rect('#944737',-120,-215,40,220);rect(light,-125,-241,50,45);
        for(let j=0;j<4;j++)rect(ink,-121+11*j,-237,6,33);
        path('#214448',0,[-127,-241],[-100,-323],[-73,-241])
      });
      at(0,200,k,0,()=>{
        path(wall,0,[-263,0],[-260,-51],[0,-107],[260,-51],[263,0],[155,0],[134,-83,-134,-83,-155,0]);
        path(gold,5,[-260,-51],[0,-107],[260,-51]);
        for(let j=-9;j<=9;j++)rect(light,j*26-6,-90+Math.abs(j)*5.5,12,17)
      })
    }
    function bosphorus(){
      at(0,94,.48+.52*k,0,()=>{
        for(const d of [-1,1]){
          dome(d*120,0,.84);dome(d*74,-21,1.06);
          for(const j of [0,1]){
            const x=d*(192+j*74),y=-296+j*61;
            rect(wall,x-7,y,14,12-y);
            path(ink,0,[x-9,y],[x,y-61],[x+9,y]);
            for(let n=1;n<4;n++)rect(gold,x-13,y+n*39,26,5)
          }
        }
        dome(0,-42,1.55);rect(wall,-123,-57,246,60);
        for(let j=-8;j<=8;j++)rect(light,j*14-3,-36,6,25)
      })
    }
    function waterfront(radius){
      const bank=[0,90,202,200,94][i];
      rect(gradient(bank,bank+320,wall,sky,ink),-radius,bank,radius*2,radius-bank);
      for(let j=-Math.ceil(radius/56);j<=radius/56;j++){
        const x=j*56,y=bank-24-rnd(j)*56;
        rect(wall,x,y,57,bank-y+1);
        if(i===1){
          path(ink,0,[x-2,y],[x+7,y-28],[x+48,y-28],[x+58,y]);
          rect(ink,x+35,y-42,7,32)
        }else if(i===4)oval(wall,x+28,y,28,21);
        else path(wall,0,[x,y],[x+28,y-22],[x+56,y]);
        for(let n=0;n<3;n++)rect(n===1?gold:light,x+8+n*16,y+7,5,12)
      }
      if(i===1)paris();
      if(i===2)westminster();
      if(i===3){
        rect(wall,-radius,128,2*radius,72);
        rect(gradient(128,200,sky,wall),-175*k,128,350*k,72);
        venice()
      }
      if(i===4)bosphorus();
      for(let j=0;j<190;j++){
        const y=rnd(j+1)*Math.min(300,radius-bank);
        rect(j%3?'#ffc37266':'#ffe6c399',(rnd(j)-.5)*radius*2+9*sin(t+j),bank+y,7+34*rnd(j+9),1+beat*2)
      }
      if(i===3)at((s/24-.5)*L*1.6,247+4*sin(t*2),k,.04*sin(t),()=>{
        path(ink,0,[-105,-25],[-68,0,69,0,105,-25],[80,21,-80,21,-105,-25]);
        oval(ink,49,-58,7);path(ink,9,[49,-51],[46,-28],[56,-5]);path(ink,3,[30,-48],[83+18*sin(t),14])
      })
    }
    function skyline(){
      const radius=Math.hypot(L,360)+50;
      rect(gradient(-radius,radius,sky,horizon,light),-radius,-radius,2*radius,2*radius);
      oval(light,124,39,68);glow(124,39,225,'#ffd57e99');
      for(let j=0;j<35;j++)oval('#ffdec03a',(frac(rnd(j)+t*.008)-.5)*radius*2,160*rnd(j+1)-102,88,5+rnd(j+34)*13);
      if(i!==0)return waterfront(radius);
      for(let row=0;row<2;row++)for(let j=-Math.ceil(radius/69)-2;j<=Math.ceil(radius/69)+2;j++){
        const x=j*69+sin(t*.17)*(row+1)*32,y=120+row*85-197*rnd(j+18*row);
        rect(row?wall:'#48344d99',x,y,69,radius+120);
        rect(row?'#e68449':'#ffb65c88',x,y,8,radius+120);
        for(let n=0;n<27;n++){
          const a=x+14+n%4*13,b=y+10+Math.floor(n/4)*24;
          if(rnd(j*91+n)>.46)rect(n%3?gold:light,a,b,4,12+treble*4)
        }
      }
      at(12+55*sin(t*.17),260,1,0,()=>{
        for(let n=0;n<6;n++){
          const a=59-n*8,b=-210-n*36;
          rect(n%2?ink:wall,-a,b,a*2,550);
          for(let j=-2;j<=2;j++)rect(j===0?light:gold,j*a*.39,b+7,3,33)
        }
        path(gold,4,[0,-387],[0,-450]);glint(0,-450,4+treble*11)
      })
    }
    function curtains(){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        const edge=L*.67;
        rect(wall,edge,0,L+8,720);rect('#874f39',edge-12,0,24,720);rect(light,edge-12,0,3,720);
        for(let j=0;j<9;j++){
          const x=edge+j*13,p=35*breeze+32*sin(j*.46+t*.45);
          path(j%2?'#fff0c93d':'#fff0c978',0,[x,0],[x-85+p,184,x+p+97,334,x-106+p,708],
            [x-61+p,708],[x+99+p,360,x-26+p,181,x+29,0])
        }
        c.restore()
      }
    }
    function lamp(){
      glow(0,-256,281,'#ffb24688');
      path(gold,9,[0,-22],[0,-255]);oval(gold,0,-12,71,16);oval(light,0,-15,63,9);
      path(gradient(-339,-155,'#804022',gold,light),0,[-61,-342],[61,-342],[117,-171],[-117,-171]);
      for(let j=-7;j<=7;j++)path('#6436286b',3,[j*8,-337],[j*15,-175]);
      path(light,6,[-115,-171],[115,-171]);
      // A discarded lace strap slips down the pleats.
      const drop=i===0?cue(7,11):0;
      at(45+19*drop,-337+284*drop,1,.12*breeze+1.24*drop,()=>{
        path(ink,5,[-18,4],[-14,-19,8,-17,9,10],[14,82],[64,161],[55,263,112,192,87,152]);
        for(let j=0;j<2;j++)at(28+j*40,90+j*66,1,-.54,()=>{
          path('#130e21ce',0,[-27,15],[-32,-1,-6,-43,12,-46],[27,-32,41,21,0,29]);
          for(let n=0;n<9;n++)oval(ink,-23+n*6,16+7*sin(n*.4),5);
          for(let n=0;n<6;n++)oval('#e2ad8166',9*cos(n*tau/6),9*sin(n*tau/6),3,6,n)
        })
      })
    }
    function glass(x,y,z){
      at(x,y,z,0,()=>{
        oval(ink,0,0,57,9);oval(gold,0,-4,45,5);path(light,4,[0,-6],[0,-89]);
        path('#f7ab48cf',0,[-57,-133],[-39,-70,39,-70,57,-133]);
        path(light,3,[-63,-148],[-58,-67,58,-67,63,-148]);oval('#fff0c984',0,-147,63,6);
        for(let j=0;j<22;j++){
          const p=frac(t*.4+rnd(j));oval(light,(rnd(j+23)-.5)*(31+58*p),-99-34*p,1+treble*1.5)
        }
        glint(-47,-143,5+treble*13)
      })
    }
    function bed(){
      for(let j=0;j<6;j++){
        const y=542+j*36+bass*5+4*sin(t+j);
        for(let m=-3;m<=3;m++){
          const x=m*320+j*69-249;
          path(gradient(y-66,y+71,'#fff0cc','#d69362','#814439'),0,[x-224,y+16],
            [x-44,y-146+j*12,x+1,y+51,x+235,y-29],[x+235,799],[x-224,799]);
          path('#ffeacf99',3,[x-116,y-28],[x-45,y-86,x+44,y+7,x+132,y-12])
        }
      }
    }
    function table(){
      oval('#361522',0,8,508,78);oval('#99452c',0,0,508,72);oval('#512123',0,-6,503,68);
      oval(ink,-134,4,116,22);oval(light,-134,-3,109,20);
      oval(ink,-219,-61,47,38);oval(light,-219,-61,42,33);oval('#512123',-219,-61,32,23);
      path(gradient(-103,-4,light,'#d79869'),0,[-224,-100],[-209,30,-67,30,-41,-100]);
      oval(light,-133,-100,92,20);oval('#401b19',-133,-99,85,14);
      for(let j=-1;j<2;j++)fade(.68*(1-cue(2,16)),()=>{
        const x=-130+29*j;
        path('#fff8dd99',4,[x,-110],[x+70*breeze,-155,x-54,-190,x+15*wind(j),-255])
      });
      function wind(j){return sin(t+j)}
      const melt=cue(6,19);
      rect('#fdf4d934',73,-160,154,157);rect('#c35c21dc',77,-73-27*melt,146,69+27*melt);
      for(let j=0;j<3;j++)at(112+j*37,-59-25*melt+8*sin(t+j),1-.91*melt,j*.7+t*.13,()=>{
        rect('#c3f6ffaf',-22,-22,44,44);path(light,3,[-18,16],[-18,-18],[11,-18])
      });
      path(light,4,[73,-160],[78,-4],[222,-4],[227,-160]);oval('#ffddaf88',150,-160,77,8);
      glint(219,-155,5+treble*15)
    }
    function chandelier(){
      path(gold,5,[0,-315],[0,30]);
      for(let j=-3;j<=3;j++){
        const x=55*j,y=26-12*Math.abs(j);
        path(gold,7,[0,0],[x*.5,92,x,72,x,y]);
        oval(gold,x,y,19,6);rect(light,x-5,y-37,10,36);
        glow(x,y-42,50+beat*31,'#ffb0208a');oval(light,x,y-46,5,11+treble*8);
        for(let n=0;n<3;n++){
          const h=65+n*15;
          at(x+n*11-10,32,1,.12*sin(t+j+n),()=>{
            path(light,1,[0,0],[0,h]);path(n===0?light:gold,0,[0,h-4],[6,h+9],[0,h+25],[-6,h+9])
          })
        }
      }
    }
    function gentleman(){
      const stride=sin(t*3.4);
      for(const d of [-1,1]){
        path(ink,15,[d*7,-66],[d*24*stride,-36],[d*37*stride,-6],[d*37*stride+15,-5]);
        path(ink,10,[0,-115],[d*24*stride,-77])
      }
      path(ink,0,[-28,-45],[-19,-126],[16,-123],[24,-57]);
      oval(ink,0,-141,17,21);oval(ink,0,-156,31,5);rect(ink,-18,-185,36,31);
      path(light,3,[4,-115],[16,-112],[12,-120])
    }
    function profile(d){
      const lady=d===1;
      const ask=cue(1,7)-cue(8,12),answer=cue(13,18);
      const lean=lady?answer:ask;
      const mouth=2+lean*mid*13,blink=sin(t*1.76+d)>.965;
      const col=lady?'#dc8159':'#a45137';
      c.scale(-d,1);
      path(ink,0,[-331,493],[-311,219,-172,204,-145,109],[-131,23],[0,78],
        [-13,182,5,199,78,243],[122,493]);
      path(col,0,[-130,99],[-119,211,-66,245,49,231],[-22,174,-29,133,2,70]);
      if(lady){
        for(let n=0;n<11;n++)oval(ink,-183+68*sin(n),-124+27*n,68,95,n*.37);
        path('#751739',23,[-85,211],[-74,256,-11,295,91,291]);
        for(let j=0;j<20;j++)oval(light,-124+j*9,205+34*sin(j*.145),4)
      }else{
        path(light,0,[-128,158],[-19,215],[40,304],[-101,245]);
        path('#381e33',0,[-127,147],[-18,204],[-82,225],[-112,196])
      }
      at(-49,47,1,.08*sin(t*.71)+lean*.15,()=>{
        path(col,0,[-99,37],[-175,-68,-111,-241,13,-217],[116,-198,95,-133,95,-102],
          [121,-54],[101,-44],[104,-21],[96,-7],[101,14],[91,60,33,45,11,45],[-39,85]);
        path('#ffbd79',0,[60,-168],[94,-143],[93,-100],[119,-55],[91,-53],[63,-66],[77,-96]);
        oval(col,-54,-40,24,36);
        path(lady?ink:'#827971',0,[-103,35],[-153,6,-205,-221,-65,-242],
          [19,-269,92,-229,107,-161],[53,-168,17,-209,-32,-86],[-57,-81],[-71,-17]);
        path(ink,6,[30,-123-8*ask],[53,-137,68,-134,86,-124]);
        path(ink,4,[33,-95],[57,-88,68,-95,84,-101]);
        if(!blink&&!(lady&&s>20))oval(ink,72,-95,6,6);
        if(lady){
          for(let n=0;n<5;n++)path(ink,2,[42+n*7,-93],[34+n*7,-105]);
          at(-52,-16,1,.2*breeze,()=>{path(gold,2,[0,0],[0,48]);oval(light,0,58,8,13);glint(0,51,7+lightness)})
        }else path(ink,8,[60,-24],[80,-39,99,-36,105,-21]);
        path(lady?'#a00f36':'#63282a',0,[53,-16-16*answer],[79,-17,93,-30,105,-15],
          [94,-4+mouth,78,-3+mouth,53,-16-16*answer]);
        path(ink,2,[53,-16-16*answer],[82,-12],[102,-14]);
        if(mouth>3)oval(ink,91,-12,11,mouth*.4)
      })
    }
    function cameo(){
      const u=s-[6,9,13,5,10.5][i];
      if(u<=0||u>=8)return;
      const rise=ease(u/1.3),leave=ease((u-6.7)/1.3),show=rise-leave;
      const lift=ease((u-3.2)/1.3),blow=ease((u-4.9)/.95),flight=ease((u-5)/2.2);
      const [skin,hair,dress,trim,rouge]=[
        ['#bd6848','#291627','#222038','#ba9e8a','#df002b'],
        ['#f1ab80','#211423','#ffdfbb','#b31136','#c10f35'],
        ['#ffd0a0','#bc5426','#411b49','#ff8045','#cb2854'],
        ['#ed976c','#381527','#731435','#ffc462','#a10937'],
        ['#cd7950','#191024','#096766','#fec751','#960d37']
      ][i];
      const phase=u*[3,3.8,4.6,2.5,5.1][i],swing=sin(phase)*(1-.8*lift);
      const hip=swing*([19,24,30,20,37][i]+12*beat),shoulder=-hip*.49;
      const roll=(i===4?.1:.056)*sin(phase*2)*(1+beat)*(1-lift);
      const head=shoulder+9*sin(phase*.5)*(1-lift),tilt=-.09+.13*swing+.24*blow;
      const scale=(1+1.04*lift)*Math.min(1,W/570);
      const side=i===2||i===3?-1:1;
      const x=side*(Math.max(0,L-325)*.77*(1-lift)+(1-show)*(L+180));
      function lips(p){
        at(0,0,1-.42*p,0,()=>{
          path(rouge,0,[-21,-3+3*p],[-10,1,-9,-11,0,-5],[9,-11,12,0,21,-3+3*p],
            [10,12+5*p,-9,12+5*p,-21,-3+3*p]);
          path('#610f29',1.8,[-17,0],[0,2],[17,0]);oval('#ffc7af',4,5,5,1.3)
        })
      }
      fade(show,()=>{
        rect('#160c234f',-L,0,W,720);
        at(x,135+134*lift+7*swing,scale,0,()=>{
          glow(0,80,330,'#ffb96994');
          if(i>=3)for(let j=-3;j<=3;j++)oval(hair,j*23+10*swing,91,41,159,-.08*j);
          for(const d of [-1,1]){
            path(skin,44,[hip+d*42,295],[d*34+hip*.3,430],[d*44,618]);
            path('#492039',6,[d*44,523],[d*44,618])
          }
          at(hip,259,1,-swing*.08,()=>{
            const hem=[165,120,98,345,345][i],width=[67,124,111,245,216][i];
            path(i===1?ink:dress,0,[-52,-54],[-96,5,-72,45,-width,hem],[width,hem],
              [72,45,96,5,52,-54]);
            for(let j=-2;j<=2;j++)path('#ffe9ca39',3,[j*24,-12],[j*width*.4,hem]);
            if(i===2)path(trim,12,[-104,hem-6],[104,hem-6])
          });
          path(skin,42,[head,38],[shoulder,121]);
          // Opposing hip and shoulder motion keeps the waist anchored.
          at(shoulder,93,1,roll,()=>{
            const dx=hip-shoulder,cloth=i===4?skin:dress;
            {
              const reach=i===4||i===3;
              const elbow=reach?-151:-125,ey=reach?32+24*swing:85;
              path(i===0?dress:skin,31,[-76,6],[elbow,ey],reach?[-138,-70+18*swing]:[dx-60,151]);
              oval(skin,reach?-138:dx-60,reach?-80+18*swing:151,13,23,.32);
              if(reach)path(gold,8,[-152,-51+18*swing],[-124,-51+18*swing])
            }
            path(cloth,0,[-99,-4],[-41,-25],[43,-25],[99,-4],[67,50],[dx+53,117],
              [dx+76,164],[dx-76,164],[dx-53,117],[-67,50]);
            if(i===0){
              path(light,0,[-43,-20],[44,-20],[dx,104]);
              for(const d of [-1,1])path('#57536c',0,[d*43,-20],[d*65,15],[d*42,19],[d*54,32],[dx,106]);
              for(let j=0;j<3;j++)oval(gold,dx,100+j*20,4)
            }else if(i===1){
              for(let j=0;j<8;j++){
                const y=j*15,r=89-j*5;
                path(ink,7,[dx*j/8-r,y],[dx*j/8+r,y])
              }
              path(trim,14,[-42,-15],[8,7],[49,-14]);path(trim,0,[10,0],[53,63],[20,44])
            }else if(i===2){
              oval(trim,0,30,43);oval(dress,0,30,27);path(light,13,[-37,-17],[0,-3],[37,-17])
            }else{
              path(skin,0,[-70,-17],[0,42],[70,-17]);
              for(const d of [-1,1]){
                oval(dress,36*d,35,41,33,-d*.28);
                path(trim,4,[d*65,-13],[d*72,30],[0,54]);
                for(let j=0;j<7;j++)oval(trim,d*(6+j*10),58+12*sin(j*.49)+4*swing,3,6)
              }
              path(dress,16,[dx-64,130],[dx,148],[dx+64,130]);
              for(let j=-6;j<=6;j++)oval(gold,dx+j*10+4*swing,154-3*Math.abs(j)+4*sin(phase+j),4,8)
            }
          });
          at(head,0,1,tilt,()=>{
            oval(hair,0,-6,76,89);
            if(i===0)oval(hair,-53,-60,45,42);
            if(i===1||i===2)for(const d of [-1,1])oval(hair,d*57,6,23,61,-d*.23);
            path(skin,0,[-56,-35],[-63,23,-23,67,0,68],[26,67,61,19,56,-35],[24,-87,-39,-82,-56,-35]);
            path(hair,0,[-62,8],[-82,-102,74,-102,60,-4],[46,-20,42,-42,27,-48],[7,-14,-44,-27,-62,8]);
            if(i===1){oval(trim,-8,-65,86,30,-.24);path(trim,8,[-17,-83],[-25,-102])}
            if(i===2){path(hair,0,[-55,-35],[51,-51],[49,-20],[-54,-16]);path(trim,9,[-65,-28],[-50,-94,56,-100,66,-28])}
            if(i===4)for(let j=-5;j<=5;j++)oval(trim,j*12,-28-3*Math.abs(j),5,j===0?12:5);
            for(const d of [-1,1]){
              c.save();c.scale(d,1);
              if(i===3){
                path(dress,0,[0,-6],[77,-30],[45,31],[0,16]);
                path(trim,3,[0,-6],[77,-30],[45,24],[0,13]);
                for(let j=0;j<4;j++)oval(trim,59+j*4,-30-j*13,7,23,.5)
              }
              const wink=d===1&&u>4.5&&u<5.2;
              path(i===3?trim:ink,3,[10,-9],[21,-16,33,-14,43,-11]);
              if(!wink){oval(light,26,4,14,6,-.12);oval(ink,24,4,6);oval(light,22,2,1.6)}
              path(ink,i===4?5:3,[11,5],[21,wink?12:-6,36,wink?8:4,i===4?53:43,-4]);
              for(let j=0;j<3;j++)path(ink,1.5,[32+j*4,1],[36+j*5,-6]);
              at(57,24,1,.28*swing,()=>{
                oval(i===2?trim:gold,0,14,i===2?10:4,i===4?18:9);
                glint(0,13,3+lightness*.45)
              });
              c.restore()
            }
            path('#98422e',2,[0,8],[-5,22],[2,23]);
            at(0,39,1,0,()=>lips(lift-blow))
          });
          const hx=(shoulder+118)*(1-lift)+(head-39*sin(tilt)+6)*lift+102*blow;
          const hy=228*(1-lift)+57*lift+30*blow;
          const ex=shoulder+119+13*swing,ey=148-10*lift;
          const wrist=-.55+blow*2.08;
          path(i===0?dress:skin,32,[shoulder+80,95+roll*80],[ex,ey],[hx-22*sin(wrist),hy+22*cos(wrist)]);
          at(hx,hy,1,wrist,()=>{
            oval(skin,0,7,14,22);
            for(let j=-1;j<=2;j++){
              const tip=-18+3*j*j;
              path(skin,6,[j*6,1],[j*7,tip]);
              path('#842d324f',1,[j*6-3,3],[j*7-3,tip]);
              oval(rouge,j*7,tip,2,3)
            }
            path(gold,6,[-13,21],[14,21])
          });
          const kissX=head-8-Math.min(207,L/scale*.94)*Math.sqrt(flight),kissY=38-77*flight;
          fade(blow*(1-flight),()=>{
            at(kissX,kissY,1+3*flight,-.22,()=>lips(.3));
            for(let j=0;j<12;j++)glint(kissX+105*flight*cos(j*2.4),kissY+74*flight*sin(j*2.4),3+lightness)
          })
        })
      })
    }
    const beat=Math.min(1,bass+mid*.4),lightness=treble*11;
    function room(){
      const flip=i===2?cue(3,14):i===3?.025*breeze:i===4?1-cue(7,20):cue(4,20);
      at(0,360,1,PI*flip,skyline);
      curtains();
      if(i===2){
        at(0,360,k,PI*flip,()=>{
          at(0,-201,1,.12*breeze,chandelier);
          at(-341+675*s/24,282,1.3,0,gentleman)
        })
      }else if(i===1){
        rect('#22112277',-L,0,W,720);
        at(0,512,k*(1.02+.48*cue(4,17)),0,table);
        at(-70*k,664,k,0,()=>{
          path('#251820',26,[-132,-35],[170,12]);oval(gold,0,-12,48);oval(light,0,-12,42);
          for(let j=0;j<12;j++)oval(ink,35*sin(j*PI/6),-12+35*cos(j*PI/6),2);
          path(ink,3,[13,-27],[0,-12],[28*sin(t*.8),-12+28*cos(t*.8)])
        })
      }else if(i===3){
        const distance=211+(L/k+80)*(1-cue(12,15))-138*cue(15,22);
        for(const d of [-1,1])at(d*distance*k,343+10*sin(t*.63+d),k*(1+.13*cue(13,22)),0,()=>profile(d))
      }else{
        bed();
        const drift=cue(1,12),back=cue(14,22);
        at((-L*.55+74*k*drift),566,k*(.95+.19*drift),0,()=>{
          oval(ink,0,0,267,54);oval('#652f24',0,-11,264,49);
          at(-63,-15,1,0,lamp);
          if(i===0){glass(90,-12,.77);glass(174,1,.83)}
        });
        if(i===4){
          const toast=cue(2,9)-cue(12,21);
          for(const d of [-1,1])at(d*(232-161*toast)*k,562-148*toast+6*sin(t+d),k,d*.1*toast,()=>{
            path(d<0?'#ab583d':'#eb976b',41,[d*555,142],[d*92,-34],[d*17,-40]);
            glass(0,0,1.14);
            for(let j=0;j<3;j++)path(d<0?'#c16a47':'#ffb87b',10,[d*33,-61+j*12],[-d*6,-55+j*12])
          });
          fade((1-back)*cue(8,9),()=>glint(0,261,8+lightness))
        }
      }
      if(i===0||i===4)for(let j=0;j<9;j++){
        const y=178+j*63+26*breeze;
        path('#ffcf7233',0,[-L,y],[-L,y+24],[L,y-205],[L,y-231])
      }
    }
    c.save();c.scale(h/720,h/720);c.translate(L,0);c.lineJoin='round';c.lineCap='round';
    const zoom=1+.09*sin(s*PI/24)+.011*bass;
    at(0,360*(1-zoom),zoom,0,room);
    cameo();
    for(let j=0;j<117;j++)oval('#ffe8b557',(frac(rnd(j)+t*.007)-.5)*W,720*frac(rnd(j+52)-t*.013),.55+rnd(j+9)*(1+lightness*.18));
    rect(gradient(561,720,'#150c1600','#150c16a5'),-L,561,W,159);
    if((i===0||i===4)&&sleeve&&sleeve.width&&sleeve.complete!==false){
      fade(i===0?1-cue(2,5):cue(19,23),()=>{
        const z=Math.min(W,720);
        rect('#111920cc',-L,0,W,720);
        c.drawImage(sleeve,-z/2,360-z/2,z,z)
      })
    }
    fade(1-cue(0,1.5)+cue(22.5,24),()=>rect(ink,-L,0,W,720));
    c.restore()
  }
  return {forms,recipes,draw}
})();
