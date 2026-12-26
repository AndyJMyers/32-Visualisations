window.LovelyGirls = (() => {
  const stops = [
    ['jamaica','Jamaica','A trade wind','#067882',397,102],
    ['venice','Venezia','The night train','#ac2934',321,279],
    ['tokyo','Tokyo','After the rain','#b22068',162,88],
    ['alps','Zermatt','The last cable car','#5d7297',335,105],
    ['lake','Udaipur','Palace on the lake','#006454',458,260],
    ['paris','Paris','Make it two','#993951',472,207]
  ];
  const forms=stops.map(([id,city,name])=>[id,city+' · '+name]);
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const {sin,cos,PI}=Math,ink='#100d18',paper='#fff0cc',gold='#eabe70';
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const frac=x=>x-Math.floor(x),rnd=i=>frac(7631*sin(i*43+11));
  let sheet;
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    if(!sheet&&typeof Image!=='undefined'){
      sheet=new Image();
      sheet.src='lovely-posters.png';
    }
    const t=time/1000, start=Math.max(0,forms.findIndex(([id])=>form===id));
    const leg=Math.floor(t/24)%6, s=t%24, i=(start+leg)%6;
    const [,city,,accent,gx,gy]=stops[i];
    const cue=(a,b)=>ease((s-a)/(b-a)), age=(leg+cue(16,23))/6;
    const zoom=cue(2,7)-cue(12,16), last=leg===5;
    const scale=Math.min(w/680,h/680), W=w/scale,H=h/scale;
    const tall=W<H, beat=.45+.55*treble;
    function at(x,y,r,z,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore();
    }
    function box(f,x,y,b,d){c.fillStyle=f;c.fillRect(x,y,b,d)}
    function spot(f,x,y,a,b=a){c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=f;c.fill()}
    function path(f,d,n){
      const p=new Path2D(d);
      if(n){c.lineWidth=n;c.strokeStyle=f;c.stroke(p)}
      else {c.fillStyle=f;c.fill(p)}
    }
    function line(f,n,...v){
      c.strokeStyle=f;c.lineWidth=n;c.beginPath();
      for(let k=0;k<v.length;k+=2)c.lineTo(v[k],v[k+1]);c.stroke()
    }
    function text(f,label,y,font,width){
      c.font=font;c.fillStyle=f;c.textAlign='center';c.fillText(label,0,y,width)
    }
    function flash(x,y,r){
      at(x,y,.23*sin(t+x),r,()=>path(paper,'M0 -1Q.05 0 .76 0Q0 .05 0 1Q-.04 0 -.76 0Q0 -.06 0 -1'));
    }
    // Feature anchors in the untrimmed 512px poster cells, with local tilt.
    const faces=[
      [[313,196,39,-.23]],
      [[392,181,37,-.25],[328,132,31,-.39],[423,104,34,-.16]],
      [[337,200,32,-.32],[299,142,21,-.4],[380,111,32,-.28]],
      [[279,197,25,.07],[350,120,24,-.05]],
      [[304,195,37,-.28],[262,137,19,-.45],[353,111,35,-.18]],
      [[333,196,37,-.29],[286,143,23,-.47],[373,116,31,-.19]]
    ];
    function expression(sw,sh){
      const blink=cue(4.1,4.62)-cue(4.74,5.25)+cue(9.6,10.22)-cue(10.43,11.13);
      const kiss=(cue(10.7,11.62)-cue(12.05,13.18))*(.86+.14*mid);
      const imageArgs=[(i%2)*sw+3,Math.floor(i/2)*sh+3,sw-6,sh-6,0,0,512,512];
      c.drawImage(sheet,...imageArgs);
      faces[i].forEach(([x,y,r,angle],j)=>{
        const strength=j?blink:kiss;
        if(!strength)return;
        x=(x-3)*512/506;y=(y-3)*512/506;
        // Nested patches taper the deformation into the surrounding print.
        at(x,y,angle,1,()=>{
          if(j){
            // Compress the eye between two stretching bands of skin.
            c.save();c.beginPath();c.ellipse(0,0,r*1.09,21,0,0,2*PI);c.clip();
            const shut=12*blink;
            const source=[-23,-12,12,23],target=[-23,-12+shut,12-shut,23];
            for(let k=0;k<3;k++){
              const scaleY=(target[k+1]-target[k])/(source[k+1]-source[k]);
              if(scaleY<.01)continue;
              c.save();c.beginPath();c.rect(-r*1.2,target[k]-.35,2.4*r,target[k+1]-target[k]+.7);c.clip();
              c.translate(0,target[k]-source[k]*scaleY);c.scale(1,scaleY);
              c.rotate(-angle);c.translate(-x,-y);
              c.drawImage(sheet,...imageArgs);c.restore();
            }
            c.restore();
          }else for(let k=1;k<=12;k++){
            const f=k/12, amount=strength*f;
            c.save();c.beginPath();
            c.ellipse(0,0,r*(1.72-.88*f),31-12*f,0,0,2*PI);c.clip();
            c.translate(-6*amount,0);
            c.scale(1-.31*amount,1+.21*amount);
            c.rotate(-angle);c.translate(-x,-y);
            c.drawImage(sheet,...imageArgs);c.restore();
          }
          if(j){
            c.globalAlpha*=blink;
            c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,7,r,0);
            c.strokeStyle=ink;c.lineWidth=3;c.stroke();
            const side=j===1&&i!==3?-1:1;
            for(let a=0;a<5;a++)line(ink,1.3,side*(r-a*3),2,side*(r+6-a*3),5+a*.55);
          }else{
            c.globalAlpha*=kiss;
            spot('#541326',-6,1,r*.18,4);
            spot('#fff1d2',-10,9,3,1.3);
          }
        });
      });
    }
    function plane(x,y,a,z,prop){
      at(x,y,a,z,()=>{
        if(!prop){
          for(const d of [-1,1])line('#ffffff85',2,-28,d*5,-520,d*15);
          path(ink,'M-24 0L-61 -43L-42 -43L21 -4L14 3L-47 32L-60 31Z');
          path(paper,'M-77 -4L-88 -27L-77 -27L-55 -7L43 -7Q78 2 44 6L-66 6Z');
          path(accent,'M-78 -5H39L34 -1H-71ZM-77 -25L-58 -8H-80Z');
          path(gold,'M16 3L-41 38H-55L-23 3Z');
          for(let j=0;j<11;j++)spot(ink,-46+j*7,-3,1.7);
          flash(-44,36,3+6*beat);
        }else{
          path(ink,'M-58 -1L-66 -21H-57L-42 -9L31 -9L38 4L-31 6Z');
          path('#eb4338','M-55 -5L33 -5V5L-43 4Z');
          path(paper,'M-34 -9H6Q-7 -32 -23 -19Z M18 1L-13 28H-27L-10 1Z');
          line(ink,2,43,-30*sin(t*47),43,30*sin(t*47));spot('#ffffff70',43,0,3,30);
        }
      });
    }
    function road(){
      const progress=(s-15)/8;
      const turn=sin(progress*PI*4);
      const size=Math.max(W/1000,H/690);
      at(0,0,turn*.045,size*1.1,()=>{
        box('#d7b6af',-600,-420,1200,820);
        if(sheet?.naturalWidth){
          const a=sheet.naturalWidth/2,b=sheet.naturalHeight/3;
          c.drawImage(sheet,a+4+12*(1+turn),b+4,a*.425,b*.42,-560,-398,1120,690);
        }
        plane(-750+progress*1700,-195+48*turn,-.13,.77,false);
        for(let j=-1;j<2;j+=2){
          c.save();c.scale(j,1);
          path('#344660','M95 -27L250 -117L304 -88L461 -256L620 -224V400H75Z');
          path('#f0e2d5','M95 -27L250 -117L304 -88L461 -256L620 -224L432 -201L414 -159L387 -161L307 -63L241 -84Z');
          c.restore();
        }
        box('#dddcea',-600,-33,1200,450);
        const point=p=>[turn*340*(1-p)**2+104*sin(p*6+t*1.75)*(1-p),-34+465*p*p,14+460*p];
        // Continuous asphalt avoids seams between the perspective strips.
        c.beginPath();
        for(const d of [-1,1])for(let n=0;n<=85;n++){
          const [x,y,b]=point(d<0?n/85:1-n/85);
          c.lineTo(x+d*b*1.12,y);
        }
        c.fillStyle='#312e42';c.fill();
        for(let j=0;j<85;j++){
          const [x,y,b]=point(j/85),[X,Y,B]=point((j+1)/85);
          const stripe=Math.floor(j/4-t*10)%2===0;
          for(const d of [-1,1]){
            c.fillStyle=stripe?'#a52829':paper;c.beginPath();c.moveTo(x+d*b,y);
            c.lineTo(x+d*b*1.12,y);c.lineTo(X+d*B*1.12,Y+1);c.lineTo(X+d*B,Y+1);c.fill();
          }
          if(stripe)line(paper,b*.013,x,y,X,Y);
          if((j+Math.floor(t*40))%8===0)for(const d of [-1,1]){
            const a=x+d*b*1.15;
            line(ink,1+b*.021,a,y,a,y-b*.28);spot(gold,a,y-b*.27,2+b*.014);
          }
        }
        function car(p,color,lane){
          const [x,y,b]=point(p);
          const fit=Math.min(1,W/(size*800));
          at((x+b*lane)*fit,y+beat*2,-.08*turn,b/290*Math.sqrt(fit),()=>{
            box(ink,-101,-41,202,44);spot(ink,0,0,125,8);
            path(color,'M-113 -17V-66L-83 -79L-56 -119H56L83 -79L113 -66V-17Z');
            path(ink,'M-72 -78L-51 -112H51L72 -78Z');
            path('#788591','M-65 -81L-49 -108H-17L-41 -81Z');
            line(paper,3,-102,-65,102,-65);
            box(ink,-108,-56,216,32);
            for(const a of [-87,-62,62,87])spot(Math.abs(turn)>.66?'#ff6434':'#c71a24',a,-40,10);
            box('#ffdc82',-35,-48,70,20);text(ink,'32 V',-32,'bold 17px Georgia',56);
          });
        }
        car(.26+.13*sin(t*2),'#ddd5c7',.38);
        car(.68+.08*cos(t*1.6),'#ed3723',-.22-.21*turn);
        for(let j=0;j<100;j++){
          const k=frac(rnd(j)+t*1.4);
          const x=(rnd(j+23)-.5)*(540+k*900);
          line('#ffffffae',.6+2*k,x,-280+690*k,x+turn*6,-280+710*k);
        }
      });
    }
    function bottle(x,y,z){
      at(x,y,0,z,()=>{
        path('#0a302b','M-29 0V-116Q-30 -135 -11 -157V-223H11V-157Q30 -135 29 -116V0Z');
        path('#477753','M-19 -5V-124L-8 -145L-14 -111V-5Z');
        box(gold,-12,-224,24,71);box(ink,-13,-215,26,4);
        box(paper,-29,-106,58,66);spot('#8c2734',0,-93,9);
        text(ink,'BRUT',-66,'bold 14px Georgia',44);flash(9,-192,6+beat*10);
      });
    }
    function baccarat(){
      box('#08483f',-W/2,-H/2,W,H);
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(0,-120,380+j*11,356+j*9,0,0,2*PI);
        c.strokeStyle=gold;c.lineWidth=j===1?4:1;c.stroke();
      }
      text(gold,'B A C C A R A T',-236,'bold 34px Georgia',385);
      bottle(-W*.39,120,1.35);bottle(W*.4,33,1);
      const playerWins=i===1;
      const hand=playerWins?['8','4','A','3']:['2','6','5','3'];
      const q=s-15;
      for(let j=0;j<4;j++){
        const d=j%2?1:-1, land= ease((q-j*.52)/.67);
        const turn=ease((q-2.33-j*.25)/.43);
        at(375*(1-land)+(d*149+(j<2?-43:43))*land,-H*(1-land)-33,
          (1-land)*1.6+(j<2?-.08:.11),1,()=>{
          c.scale(Math.max(.01,Math.abs(1-2*turn)),1);
          box(ink,-48,-74,108,161);box(paper,-54,-80,108,160);
          if(turn<.5){
            box('#98233a',-49,-75,98,150);
            for(let k=-4;k<=4;k++)for(let l=-6;l<=6;l++)spot(gold,k*10,l*11,1);
          }else{
            const f=j%2?ink:'#ac1533';
            if(j===0)path(f,'M0 25C-63 -16 -18 -40 0 -16C18 -40 63 -16 0 25Z');
            if(j===1)path(f,'M0 -28C-60 12 -14 28 -3 10L-9 26H9L3 10C14 28 60 12 0 -28Z');
            if(j===2)path(f,'M0 -28L20 0L0 28L-20 0Z');
            if(j===3){
              spot(f,0,-13,13);spot(f,-13,5,13);spot(f,13,5,13);
              path(f,'M0 -6L-8 26H8Z');
            }
            for(const r of [0,PI])at(0,0,r,1,()=>at(-35,-47,0,1,()=>text(f,hand[j],0,'bold 30px Georgia',34)));
          }
        });
      }
      for(const d of [-1,1])at(d*145,92,0,1,()=>{
        const result=playerWins?d<0?9:7:d<0?7:9;
        text(gold,d<0?'PLAYER':'BANKER',0,'bold 21px Georgia',130);
        if(q>3.64)text(result===9?paper:gold,String(result),69,'italic 60px Georgia',80);
      });
      const slide=ease((q-3.85)/1.2);
      for(let j=0;j<12;j++){
        const x=(playerWins?-1:1)*144*slide+60*(j%3-1),y=316-12*Math.floor(j/3)-66*slide;
        spot(ink,x,y,27,13);spot(j%2?'#b21e2e':'#4459ab',x,y-6,27,13);
        spot(paper,x,y-6,17,8);
      }
    }
    function weather(){
      if(i===0||i===1||i===4){
        for(let j=0;j<90;j++){
          const x=rnd(j)*185,y=(i===4?360:306)+rnd(j+23)*(i===0?55:132);
          box('#fff9dc88',x+sin(t+j)*8,y,2+(1+sin(t*3+j))*9,1+treble);
        }
      }
      if(i===0){
        at(-80+s*20,328+3*sin(2*t),.08*sin(2*t),.68,()=>{
          path(paper,'M0 -75L-30 -6H0ZM4 -59V-6H43Z');
          path(ink,'M-41 -3H53L34 7H-32Z');
          line('#ffffff99',2,-97,8,-33,6);
        });
      }else if(i===1){
        for(let j=0;j<4;j++)at(-20+((j*91+12*t)%260),115+21*sin(j+t*.78),0,.7,()=>{
          const a=9*sin(6*t+j);
          line(ink,3,-12,a,0,3,12,a);
        });
        for(let j=0;j<9;j++)flash(15+17*j,253+rnd(j)*30,3+6*beat*(1+sin(j+t*3)));
      }else if(i===2||i===3){
        if(i===3){
          line(ink,1,0,139,240,265);
          const x=s*15-16;
          at(x,139+x*.525,.08*sin(t*3),1,()=>{
            box(ink,-1,0,2,14);box('#a51c2b',-18,12,36,23);
            box(ink,-16,14,32,12);box(paper,-1,14,2,12);
          });
        }
        for(let j=0;j<108;j++){
          const x=frac(rnd(j)+t*(.018+rnd(j+1)*.025))*540-12;
          const y=frac(rnd(j+44)+t*(.045+rnd(j+7)*.075))*540-12;
          if(i===3)spot('#fff9f0cf',x,y,1+rnd(j+12)*2+treble);
          else at(x,y,t+j,.5+rnd(j+9),()=>spot('#ffbdcbbb',0,0,5,2));
        }
      }else if(i===4){
        for(let j=0;j<17;j++){
          const y=460-frac(t*.07+rnd(j))*432;
          at(10+175*rnd(j+75)+10*sin(j+t),y,.1*sin(j+t),.4+rnd(j+2),()=>{
            spot('#ffbb4626',0,0,19);box('#ffad36',-4,-6,8,11);spot(paper,0,3,2,3+mid);
          });
        }
      }else{
        for(let j=0;j<62;j++)flash(7+231*rnd(j),296+85*rnd(j+2),beat*11*Math.pow(.5+.5*cos(t*4+j),7));
        const x=108+150*sin(t*.71);
        c.beginPath();c.moveTo(108,43);c.lineTo(x,-15);c.lineTo(x+45,-15);c.fillStyle='#ffebb084';c.fill();
      }
      flash(gx,gy,5+beat*23*Math.pow(.5+.5*sin(t*3),5));
    }
    function poster(){
      box(paper,-267,-267,534,534);
      c.save();c.translate(-256,-256);c.beginPath();c.rect(0,0,512,512);c.clip();
      box(accent,0,0,512,512);
      if(sheet?.naturalWidth){
        const sw=sheet.naturalWidth/2,sh=sheet.naturalHeight/3;
        expression(sw,sh);
      }
      weather();
      if(s<8){
        plane(-110+s*98,166-15*s,-.16,.62+.035*s,i%2===0);
        if(i%2)plane(-195+s*98,166-15*s+36,-.16,.46,false);
      }
      const shade=c.createLinearGradient(0,347,0,512);
      shade.addColorStop(0,'#100d1800');shade.addColorStop(1,'#100d18df');box(shade,0,347,512,165);
      c.translate(256,0);
      text(paper,city.toUpperCase().split('').join(' '),464,'bold 53px Georgia',459);
      const year=1962+i*6;
      text(gold,String(year).split('').join(' ')+'     /     '+ 'I II III IV V VI'.split(' ')[i],495,'bold 16px Georgia',410);
      c.restore()
    }
    function gentleman(){
      const hair='rgb('+[32+age*194,25+age*194,36+age*174].map(Math.round).join(',')+')';
      path(ink,'M-223 197Q-204 34 -143 12L-48 -31L46 31L93 218Z');
      path(paper,'M-66 -38L11 -5L52 147Z');
      path('#352737','M-65 -36L-147 39L-89 45L-111 73L48 172Z');
      path(ink,'M-31 -6L5 10L32 -3L30 35L6 19L-29 31Z');
      at(-24,-12,.14*age+.055*sin(t*1.6)+.025*mid,1,()=>{
        path('#db875c','M-43 4L-59 -111L41 -119L48 -72L68 -44L50 -41L54 -23L46 -4L13 -8L8 16Z');
        path('#ffce8b','M-9 -105L41 -118L48 -72L68 -44L50 -41L52 -20L45 -5L17 -8L-5 -39Z');
        path(hair,'M-47 -5Q-113 -114 -51 -137Q-28 -148 33 -151L67 -157Q65 -103 3 -104L-14 -73L-29 -48Z');
        path('#fff0cb80','M-65 -97Q-46 -118 8 -116L43 -135Q5 -126 -42 -126Z');
        spot('#df9565',-27,-52,10,16);
        line(ink,5,8,-78,31,-81,41,-77);
        const blink=1-Math.pow(.5+.5*cos(t*1.47),95);
        spot(paper,28,-68,12,5*blink);spot(ink,33,-68,4,5*blink);
        line(ink,2,15,-69,28,-74,41,-69);
        line('#692635',2,27,-29+7*age,43,-25,54,-26);
        if(i%2===1){
          line(paper,5,45,-25,115,-14);line('#b26e3c',5,46,-25,63,-22);
          spot('#ff5133',115,-14,3+beat*2);
          for(let j=0;j<3;j++){
            c.beginPath();
            for(let k=0;k<38;k++)c.lineTo(115+k*.8+sin(k*.24-2*t+j*.3)*k*.53,-14-6*k);
            c.lineWidth=2+j*4;c.strokeStyle='#ffedda35';c.stroke();
          }
        }
        for(let j=0;j<4*age;j++)line('#ab5844',1,5,-69+j*4,15,-68+j*2);
      });
    }
    function martini(x,y,z){
      at(x,y,0,z,()=>{
        path('#ffedbf44','M-63 -173L0 -110L63 -173Z');
        path('#dee4c880','M-46 -159L0 -111L47 -159Z');
        line(paper,2,-63,-173,0,-109,63,-173,-63,-173);
        line(paper,3,0,-109,0,0);spot(paper,0,0,34,2);
        line(gold,2,39,-196,-14,-129);
        spot('#858635',-3,-144,11,8);spot('#ee5238',-7,-145,3);
        flash(62,-173,6+beat*16);
      });
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    c.translate(w/2,h/2);c.scale(scale,scale);
    box(ink,-W/2,-H/2,W,H);
    const light=c.createRadialGradient(-180,50,5,-180,50,720);
    light.addColorStop(0,accent);light.addColorStop(1,ink);
    box(light,-W/2,-H/2,W,H);
    for(let j=0;j<90;j++){
      const x=(rnd(j)-.5)*W,y=(rnd(j+83)-.5)*H;
      spot('#ffe29926',x,y,4+12*rnd(j+1));
      if(j%5===0)flash(x,y,3+6*beat);
    }
    const barY=tall?Math.min(390,H*.29):26;
    at(tall?-65:-Math.min(386,W*.32),barY,0,tall?.86:1.04,()=>{
      gentleman();
      box(ink,-W,167,W*2,H);
      box(gold,-W,166,W*2,3);
      bottle(-133,194,.88);
      martini(144,198,.88);
      if(last){
        at(268+410*(1-cue(19,21)),198,0,1,()=>martini(0,0,.88));
        c.save();c.globalAlpha=cue(20,21);
        c.translate(100,0);text(paper,s<22?'“Make it two.”':'“I’m expecting someone.”',260,'italic 35px Georgia',370);c.restore();
      }else{
        for(let j=0;j<6;j++){
          spot(j%2?paper:'#9b192a',-66,215-j*6,27,6);
          line(gold,2,-68,215-j*6,-68,210-j*6);
        }
        c.translate(3,0);text(gold,'M O N T E   C A R L O',266,'18px Georgia',290);
      }
    });
    const fold=cue(14,16);
    const intro=t<1.4?0:1-cue(0,1.4);
    const rest=tall?0:Math.min(213,W*.215);
    const size=(tall?.86:1.02)+zoom*(Math.max(1.34,W/510-.36))+bass*.024;
    const gaze=cue(6,11);
    const x=rest*(1-zoom)+zoom*size*(68-149*gaze)+(intro-fold)*(W+300);
    const y=(tall?-Math.min(257,H*.2):-7)*(1-zoom)+zoom*size*(-16+139*gaze);
    at(x,y,.045*sin(t*.76)*(1-zoom)+.41*(intro+fold),size,poster);
    const insert=cue(14.5,15.4)-cue(last?19.5:21.3,last?20.5:22.3);
    if(insert>0){
      c.save();c.globalAlpha=insert;
      if(i===3)road();
      else if(i===1||i===5)baccarat();
      else{
        const dir=i===4?-1:1;
        for(let j=0;j<3;j++){
          c.save();c.scale(dir,1);
          plane(-W*.65+(s-15-j*.61)*W*.31,-199+60*j+44*sin(t*1.6+j),.24*cos(t+j),1.6-j*.35,i===0);
          c.restore();
        }
      }
      c.restore();
    }
    // A rotating strand of pearls sweeps across the change of destination.
    c.globalAlpha*=(1-insert)*(1-zoom);
    if(last)c.globalAlpha*=1-cue(12,14);
    for(let j=0;j<36;j++){
      const a=frac(t*.09-j*.019);
      const px=W*(a-.5),py=H*.49-83*sin(a*PI)-52*sin(5*a+t)-bass*13;
      const r=4+5*sin(PI*a);
      spot('#98724f',px,py,r);spot(paper,px-1,py-2,r*.76);
      if(j%8===0)flash(px,py,11*treble);
    }
    c.restore()
  }
  return {forms,recipes,draw};
})();
