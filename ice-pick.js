window.IcePick = (() => {
  const sets = [
    ['splinter','The Ice Works','#113c68','#207ba2','#88f7fa','#ff5937'],
    ['clockwork','Between the Ears','#57172b','#a63528','#ffbe30','#61d8cc'],
    ['bloom','The Moustache Garden','#123c39','#216355','#ff7a96','#ffe354'],
    ['vinyl','His Master’s Teeth','#321340','#702968','#ffcd37','#26f3ce'],
    ['orbit','Spectacles in Orbit','#101637','#282c68','#63eff8','#ff477e']
  ];
  const forms=[['icepick','Ice Pick • The whole contraption'],...sets.map(([id,name])=>[id,name])];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI}=Math,tau=PI*2,ink='#190e22',paper='#fff1cf';
  const frac=x=>x-Math.floor(x),rnd=n=>frac(sin(n*64.71)*2947.1);
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  let photo,print;
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    if(!photo&&typeof Image!=='undefined'){
      photo=new Image();photo.src='ice-pick.webp'
    }
    // Shoot on twos. Sound still drives the jaw and the light between exposures.
    const t=Math.floor(time*.012)/12,idx=sets.findIndex(a=>a[0]===form);
    const reel=Math.floor(t/16),i=idx<0?reel%sets.length:idx,s=t%16;
    const [,,base,ray,a,b]=sets[i],W=800*w/h,L=W/2,k=Math.min(1,W/750);
    const beat=Math.min(1,bass*.75+mid*.9),open=.18+.69*beat+.13*sin(t*9);
    const rise=ease((s-1)/4),finale=ease((s-11)/4),wave=sin(PI*s/16);
    function at(x,y,z,r,paint){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);paint();c.restore()
    }
    function oval(color,x,y,rx,ry=rx,r=0){
      c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fillStyle=color;c.fill()
    }
    function path(color,n,...pts){
      c.beginPath();c.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
      if(n){c.strokeStyle=color;c.lineWidth=n;c.stroke()}
      else{c.closePath();c.fillStyle=color;c.fill()}
    }
    function star(x,y,z,color,points=6){
      const p=[];
      for(let j=0;j<points*2;j++){
        const r=j%2?z*.38:z;p.push(x+r*cos(j*PI/points),y+r*sin(j*PI/points))
      }
      path(color,0,...p)
    }
    function cog(x,y,z,r,col){
      at(x,y,z,r,()=>{
        for(let j=0;j<12;j++){
          c.rotate(PI/6);path(ink,0,-13,-69,-10,-106,10,-106,13,-69);
          path(col,0,-10,-69,-7,-101,7,-101,10,-69)
        }
        for(const [color,radius] of [[ink,89],[col,85],[ink,69],[base,64],[col,31],[ink,12]])oval(color,0,0,radius);
        for(let j=0;j<6;j++){c.rotate(PI/3);path(col,13,0,25,0,71);oval(paper,0,76,3)}
      })
    }
    function flower(x,y,z,r,col){
      at(x,y,z,r,()=>{
        for(let j=0;j<10;j++){c.rotate(PI/5);oval(ink,0,-36,15,32);oval(col,0,-36,13,30);oval(paper,0,-47,3,13)}
        oval(ink,0,0,26);oval('#ffbb18',0,0,22);
        for(let j=0;j<16;j++)oval(ink,15*cos(j*2.4)*j/16,15*sin(j*2.4)*j/16,2)
      })
    }
    function disc(x,y,z,r){
      at(x,y,z,r,()=>{
        oval(paper,0,0,105);oval(ink,0,0,101);
        for(let j=0;j<12;j++){oval('#50405a',0,0,97-j*5);oval(ink,0,0,96-j*5)}
        path('#fff3',0,0,0,51,-85,86,-49,0,0,-51,85,-86,49);
        oval(b,0,0,39);oval(ink,0,0,9);star(0,24,9,paper)
      })
    }
    function cube(x,y,z,r){
      at(x,y,z,r,()=>{
        path(paper,0,-39,-23,3,-40,40,-23,35,25,-5,42,-39,23);
        path('#bafaff',0,-35,-22,3,-36,34,-23,-5,-9);
        path('#3787c5',0,-35,-18,-8,-5,-7,36,-35,20);
        path('#6be3f8',0,-3,-5,36,-19,31,22,-3,36);
        path(paper,3,9,-4,23,-10,8,12);star(-34,-21,10+treble*18,paper,4)
      })
    }
    function eye(x,y,d){
      const shut=ease((sin(t*2.7+.13*d)-.85)/.14);
      at(x,y,1,.05*d,()=>{
        const look=12*sin(t*2.1)+d*7*sin(t*3);
        oval(ink,0,0,37,22-19*shut);
        if(shut<.9){
          c.scale(1,1-shut);
          oval(paper,0,0,34,19);
          oval(i===4?b:base,look,0,18);oval(a,look,0,14);oval(ink,look,0,8+beat*4);
          oval(paper,look+5,-6,4)
        }
      })
    }
    function face(){
      // Source coordinates are relative to the bridge of the cut-out portrait.
      const jaw=123*open,split=i===1?ease((s-2)/2)*(1-ease((s-12)/3)):0;
      if(photo&&photo.width&&photo.complete!==false){
        function slice(y,end,Y,dy){
          c.drawImage(photo,0,y*2,860,(end-y)*2,-213,Y,430,dy)
        }
        c.save();c.translate(62*split,-119*split);c.rotate(.33*split);
        slice(0,155,-330,155);c.restore();
        slice(155,428,-175,273);
        slice(428,550,98,jaw);
        slice(550,650,98+jaw,100);
        if(split){
          oval(ink,0,-176,145*split,15*split);
          for(let j=-1;j<2;j++)cog(j*83,-183-40*split,.43*split,t*(j?2:-2),j?a:b)
        }
      }else{
        oval(paper,0,0,174,246);oval(ink,0,122,80,jaw*.5)
      }
      eye(-81,-95,-1);eye(86,-84,1);
      if(i===2){
        for(const d of [-1,1]){
          for(let j=0;j<13;j++){
            const p=ease((s-1-j*.43)/2),x=d*(40+j*19),y=55+57*sin(j*.36)-p*j*10;
            if(!p)continue;
            path('#86b02f',6,d*21,54,x*.64,100,x,y);
            oval('#94cc39',x,y,p*35,p*12,d*(sin(j)*.83+.24));
            if(j%3===0)flower(x,y,p*(.48+.38*beat),d*t*.66,j%2?a:b)
          }
        }
      }
      if(i===3)disc(-12,96+jaw/2,.27+open*.36,t*3);
      if(i===4){
        for(const x of [-81,86]){
          at(x,x<0?-95:-84,.32+.33*rise,t*.67,()=>{
            oval(ink,0,0,93);oval(a,0,0,84);oval(base,0,0,76);
            for(let j=0;j<32;j++){const r=frac(t*.5+j*.31)*74;oval(paper,r*cos(j*3),r*sin(j*3),r*.04)}
            star(0,0,21+22*beat,b)
          })
        }
      }
    }
    function dinosaur(n){
      const p=(s-1.6-n*4)/5.2;
      if(p<0||p>1)return;
      const walk=sin(15*t),col=['#b5eb43','#ff9841','#ed67ac'][n];
      const jump=ease(p/.25),d=n===1?-1:1;
      const x=-64*k*(1-jump)+d*((L+190*k)*ease((p-.25)/.75)-60*k*sin(PI*p));
      const y=-211+484*jump+12*Math.abs(walk);
      at(x,y,k*ease(p/.17)*(1+.16*beat),.04*walk+d*tau*jump,()=>{
        c.scale(d,1);
        if(n===1)c.scale(-1,1);
        for(const d of [-1,1]){
          const X=d*(33+19*walk),Y=64-Math.max(0,d*walk)*24;
          path(ink,26,d*28,0,X,Y,X+25,Y);
          path(col,17,d*28,0,X,Y,X+25,Y)
        }
        path(ink,0,-34,-32,-166,-61+18*walk,-90,9,-19,27);
        path(col,0,-33,-25,-145,-49+18*walk,-88,3,-18,20);
        for(let j=-4;j<=3;j++)star(16*j,-31+1.5*j*j,n===1?32:17,b,4);
        oval(ink,0,0,79,44);oval(col,0,0,73,38);
        for(let j=-2;j<=2;j++)oval(ink,j*19,-13+6*sin(j),5);
        const h=n===2?157:72;
        path(ink,43,44,0,74,-h);path(col,33,44,0,74,-h);
        at(74,-h,1,.12*walk,()=>{
          const gap=13+beat*23;
          path(ink,20,-7,4,43,gap);path(col,12,-7,4,43,gap);
          oval(ink,16,-14,48,29);oval(col,16,-15,43,24);
          for(let j=0;j<4;j++)path(paper,0,11+j*11,6,16+j*11,16,21+j*11,6);
          oval(paper,0,-21,12);oval(ink,4,-21,6);oval(ink,49,-15,4)
        })
      })
    }
    function ghost(x,y,z,r){
      at(x,y,z,r,()=>{
        const sheet=[-55,0];
        for(let j=0;j<=16;j++)sheet.push(-55*cos(j*PI/16),-66*sin(j*PI/16));
        for(let j=0;j<=20;j++)sheet.push(55-5.5*j,68+11*sin(t*7+j*.85));
        path(ink,9,...sheet,-55,0);path(paper,0,...sheet);
        for(const d of [-1,1]){
          oval(ink,d*20,-18,9,16);oval(a,d*20,-23,3);
          oval(paper,d*54,20+15*sin(t*6+d),12,33,d*.85)
        }
        oval(ink,0,19,10+beat*5,4+open*23)
      })
    }
    function fairy(d){
      const x=d*(L*.61+56*k*cos(t*2)),y=-225+294*sin(s*.39+d*.57)**2;
      at(x,y,k*1.12,.13*sin(t*4),()=>{
        c.scale(-d,1);
        for(const j of [-1,1]){
          const angle=j*(.44+.38*sin(t*13));
          oval(ink,-38,0,52,19,angle);oval('#bafcff',-38,0,49,16,angle);
          oval(paper,-38,0,38,5,angle);
          path(paper,7,j*9,33,j*15,60,j*21,74+9*sin(t*5+j))
        }
        path(ink,0,-36,43,0,-21,36,43);path(a,0,-30,39,0,-16,30,39);
        oval(ink,-3,-30,27);oval(b,-14,-52,14);oval('#efac77',4,-27,20);
        oval(ink,11,-29,3);path(ink,2,6,-18,12,-16,16,-19);
        star(-7,-47,13,b);path(paper,7,0,0,38,9);
        at(38,9,1,.8*sin(t*3),()=>{
          path(ink,6,0,0,54,-38);path(b,3,0,0,54,-38);
          star(54,-38,19+treble*27,b,5);
          for(let j=0;j<24;j++){
            const p=frac(t*.92+j*.37);
            star(54+53*p*sin(j),-38+125*p,8*(1-p),paper,4)
          }
        })
      })
    }
    function saucer(x,y,z,r){
      at(x,y,z,r,()=>{
        oval(ink,0,0,125,39);oval(b,0,0,119,33);
        oval(ink,0,-21,73,58);oval(a,0,-21,68,53);
        oval(paper,-31,-54,19,7,-.45);
        oval(ink,0,-4,128,24);oval('#bdb5ce',0,-7,123,20);
        for(let j=-4;j<=4;j++)oval((Math.floor(t*6)+j)%3?base:paper,j*25,-4-j*j*.45,7+beat*2)
      })
    }
    function visitors(){
      const arrival=ease((s-1)/3),exit=ease((s-11)/3);
      const x=-L-160+(L+160)*arrival+(L+160)*exit;
      const y=-266+9*sin(t*4);
      const beam=ease((s-4)/.6)*(1-ease((s-10.6)/.6));
      if(beam){
        const land=ease((s-4.5)/1.6)*(1-ease((s-9.4)/1.2));
        const Y=y+beam*(212+58*k-y);
        path('#baff5845',0,-45*k,y,45*k,y,197*k,Y,-197*k,Y);
        oval('#dcff9a99',0,Y,197*k,14);
        for(const d of [-1,1])at(d*112*k*land,y+(212-y)*land,k*land,.1*d*sin(t*6),()=>{
          for(const j of [-1,1]){
            path(ink,12,j*14,22,j*25,58,j*37,58);
            path('#aff748',9,j*20,-7,j*44,-18,j*57,-41+17*sin(t*7+j))
          }
          oval(ink,0,4,32,39);oval(b,0,4,27,34);
          oval(ink,0,-58,54,49);oval('#aff748',0,-58,49,44);
          for(const j of [-1,1])oval(ink,j*22,-63,11,21,j*.68);
          oval(ink,0,-32,7,2+9*open)
        });
        const talk=ease((s-5.8)/.45)*(1-ease((s-9.2)/.4));
        if(talk)at(0,20,k*talk,-.025,()=>{
          path(ink,0,-110,43,-75,121,-32,45);oval(ink,0,0,248,86);
          path(paper,0,-98,49,-77,107,-45,49);oval(paper,0,0,240,78);
          c.fillStyle=ink;c.textAlign='center';c.font='bold 39px sans-serif';c.fillText('TAKE US TO',0,-10);
          c.font='bold 49px sans-serif';c.fillText('YOUR LEDER!',0,42,397)
        })
      }
      saucer(x,y,k*(1.12+.05*beat),.28*(1-arrival+exit))
    }
    // Two lino-cut inserts, drawn in the same paper palette as the puppet.
    function wolf(){
      const jaw=30*open;
      oval(ink,0,66,112,96+jaw);
      oval('#ae1844',0,127+jaw,61,24);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        path(ink,0,-1,-139,79,-122,189,-236,171,-56,224,13,170,7,212,87,139,65,123,167,70,94,0,63);
        path('#727993',0,0,-127,86,-99,171,-204,149,-51,193,-3,149,-12,176,57,121,27,118,111,55,47,0,29);
        path(ink,0,110,-87,160,-170,136,-45);
        path(paper,0,132,-44,67,15,51,-28,3,33,45,63,94,53,112,81,106,17,159,38,127,-5,169,-4);
        path(ink,0,17,-69,120,-91,80,-34,45,-29);
        path('#ffbf00',0,34,-53,97,-70,77,-44,48,-42);
        oval(ink,63,-54,5,13);oval(paper,69,-57,4);
        path(paper,0,51,57,87,51,71,112);
        path(paper,0,64,143+jaw,94,117+jaw,91,84+jaw);
        for(let m=0;m<3;m++)path(paper,0,18*m,66,19+18*m,64,10+18*m,87);
        path(ink,5,21,28,66,-16,116,-20);
        c.restore()
      }
      oval(ink,0,25,53,31);oval('#726880',-11,13,24,7);
      path(ink,0,-35,41,0,72,35,41)
    }
    function muse(d){
      c.scale(d,1);
      const flesh='#ffb888',shade='#dc4855',sway=12*sin(5*t);
      oval(ink,-23,-121,69,101,-.29);
      for(let j=0;j<7;j++)oval(ink,-42-j*9,-98+17*j,22,56,.6+.28*sin(5*t+j*.53));
      path(ink,42,-39,-86,-101,-145,-49+sway,-227);
      path(flesh,32,-39,-86,-101,-145,-49+sway,-227);
      path(ink,38,30,-84,104,-128,51+sway,-223);
      path(shade,28,30,-84,104,-128,51+sway,-223);
      path(ink,65,-33,81,-49,158,-15,275);
      path(shade,55,-33,81,-49,158,-15,275);
      path(ink,63,27,83,60,182,32,271);
      path(flesh,53,27,83,60,182,32,271);
      oval(ink,0,65,75,64);oval(flesh,0,66,70,56);
      path(flesh,0,-59,-95,47,-91,37,-4,65,48,-65,56,-42,-23);
      path(shade,0,-57,-62,-23,-27,-37,17,-62,68,-65,37,-43,-21);
      oval(ink,-24,-48,42,37);oval(flesh,-25,-51,40,36);
      oval(ink,37,-52,39,35);oval(flesh,36,-55,38,34);
      oval(shade,-9,-43,6);oval(shade,57,-50,6);
      oval(ink,11,12,3,6);path(shade,5,-25,64,21,110,38,83);
      path(flesh,35,-1,-77,4,-138);
      at(6,-153,1,-.28+.17*sin(t*4),()=>{
        oval(flesh,0,0,37,48);oval(ink,-15,-30,45,25,-.53);
        path(ink,5,6,-5,22,-4,30,-11);
        path(shade,0,12,19,30,14,24,24);
        oval(a,-31,17,8,16)
      })
    }
    function insert(x,y,width,height,beast,d,amount){
      if(amount<=0)return;
      c.save();c.beginPath();c.rect(x,y,width,height);c.clip();
      c.fillStyle=beast?'#e82b42':'#13bebb';c.fillRect(x,y,width,height);
      const size=Math.min(width/480,height/530);
      at(x+width/2,y+height/2,size,0,()=>{
        star(0,0,385,beast?'#ff8b38':'#ffdc45',21);
        at(0,0,beast?.94+.15*beat+.34*amount:.73+.06*beat+.09*amount,.12*d*sin(t*4),()=>beast?wolf():muse(d))
      });
      c.restore()
    }
    function splice(){
      const p=ease((s-3)/.6)-ease((s-5.3)/.7);
      const q=ease((s-10.9)/.54)-ease((s-13.6)/.7);
      const vertical=W>=800;
      if(p>0){
        const n=(vertical?W:800)*p*.31;
        for(const d of [-1,1]){
          const x=vertical?(d<0?-L:L-n):-L,y=vertical?-400:(d<0?-400:400-n);
          insert(x,y,vertical?n:W,vertical?800:n,(i%2===0)===(d<0),d,p);
          if(vertical)path(ink,9,d*(L-n),-400,d*(L-n),400);
          else path(ink,9,-L,d*(400-n),L,d*(400-n))
        }
      }
      // Take one print before the reframe so successive panels never sample each other.
      if(q>0||s<3.4){
        if(!print||print.width!==w||print.height!==h){
          print=typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(w,h);
          print.width=w;print.height=h
        }
        print.getContext('2d').drawImage(c.canvas,0,0);
        if(q>0){
          const shift=(1-q)*W;
          for(let j=0;j<4;j++){
            const d=j%2?1:-1,x=(j%2?0:-L)+d*shift,y=j<2?-400:0;
            if(j===0||j===3)insert(x,y,L,400,(j===0)===(i%2===1),d,q);
            else{
              c.save();c.translate(x+(j===2?L:0),y);if(j===2)c.scale(-1,1);
              c.drawImage(print,0,0,L,400);c.restore()
            }
            c.strokeStyle=ink;c.lineWidth=7;c.strokeRect(x,y,L,400)
          }
        }else{
          const cut=-L+W*ease((s-1.6)/1.8);
          c.save();c.beginPath();c.rect(cut,-400,L-cut,800);c.clip();
          c.filter='grayscale(1) contrast(1.38)';c.drawImage(print,-L,-400,W,800);c.restore();
          c.save();c.beginPath();c.rect(-L,-400,cut+L,800);c.clip();
          c.filter='saturate(2.6) contrast(1.14)';c.drawImage(print,-L,-400,W,800);c.restore();
          path(paper,6,cut,-400,cut,400)
        }
      }
      const flash=s-8.5;
      if(i!==4&&flash>=0&&flash<.58){
        const beast=(idx<0?reel:i+reel)%2===0;
        insert(-L,-400,W,800,beast,1,flash*1.7)
      }
    }
    function wipe(){
      const closing=s>15.3;
      if(!closing&&s>=.7)return;
      const n=(reel+(closing?0:4))%5;
      const p=closing?ease((s-15.3)/.7):1-ease(s/.7);
      const col=sets[n][4];
      c.fillStyle=col;
      if(n===0){
        for(let j=0;j<12;j++)c.fillRect(j%2?-L:L-W*p,-400+j*800/12,W*p,68)
      }else if(n===1){
        cog(0,0,(L+480)*p/63,t*2,col)
      }else if(n===2){
        for(let j=0;j<12;j++)oval(col,L*cos(j*PI/6),400*sin(j*PI/6),(L+420)*p)
      }else if(n===3){
        c.fillRect(-L,-400,L*p,800);c.fillRect(L-L*p,-400,L*p,800)
      }else star(0,0,(L+480)*p*3,col,14)
    }
    function stage(){
      const scale=[.87+.28*wave,.74+.21*finale,.81+.29*wave,.84+.22*sin(t*1.4),.84+1.6*finale][i];
      const y=[33,110,43,38,19+233*finale][i];
      const x=[0,-90*wave,0,131*sin(t*1.26),0][i]*k;
      for(let j=0;j<14;j++){
        const d=j%2?1:-1,r=t*.6+j*2.39,X=d*(239+180*rnd(j)+51*sin(r)),Y=380*cos(j*2.39+t*.28);
        if(i===0)cube(X,Y,.6+1.21*rnd(j),r);
        if(i===1)cog(X,Y,.47+rnd(j),r*d,j%3?a:b);
        if(i===2)flower(X,Y,.55+rnd(j)+beat*.37,r,j%3?a:b);
        if(i===3)disc(X,Y,.48+rnd(j),r*3);
        if(i===4&&j<5)saucer(d*(L*.73+60*k*sin(r)),Y,k*(.36+.3*rnd(j)),.36*sin(r));
        if(i===4&&j>=5)at(X,Y,.6+rnd(j),r,()=>{
          oval(b,0,0,57);oval(a,0,0,103,17);oval(b,0,-12,56,31);oval(paper,0,0,119,4)
        })
      }
      if(i===3){
        for(let j=0;j<6;j++){
          const d=j%2?1:-1,enter=ease((s-2-j*.85)/1.4);
          if(!enter)continue;
          at(d*(L+127-enter*(L*.28+127)),(Math.floor(j/2)-1)*250+25*sin(t*5+j),k*.36,d*.36+.14*sin(t*4+j),()=>{
            disc(0,0,3.8,t*d);
            face()
          })
        }
      }
      at(x,y,k*scale,.087*sin(4*t)+.06*mid,()=>{
        for(let j=0;j<24;j++){
          const r=j*PI/12,p=295+25*sin(t*3+j*5)+30*beat;
          path(j%2?a:b,0,0,0,p*cos(r),p*1.2*sin(r),213*cos(r+.19),271*sin(r+.19))
        }
        oval(ink,0,-17,224,317);oval(paper,0,-17,215,308);
        face();
        if(i===0){
          const p=frac(s/4),hit=ease((p-.28)/.12)*(1-ease((p-.56)/.32));
          const intact=1-ease((p-.39)/.08)+ease((p-.86)/.14);
          if(intact)at(-64,-244,intact*(.98-.42*hit),.21*hit,()=>cube(0,0,2,0));
          at(220,-216,1,1.81-1.54*hit,()=>{
            path(ink,31,0,0,-102,0);path(b,23,0,0,-102,0);path(paper,4,-94,-5,-19,-5);
            path(ink,0,-98,-10,-281,0,-98,10);path(paper,0,-99,-6,-273,0,-99,4)
          });
          if(p>.39){
            const u=(p-.39)/.61;
            for(let j=0;j<60;j++){
              const v=(j*2.4),speed=130+436*rnd(j);
              cube(-64+speed*u*cos(v),-244+speed*u*sin(v)+628*u*u,(1-u)*(.15+.31*rnd(j+1)),v+t*5)
            }
          }
        }
        if(i===1){
          const p=frac(s/3);
          for(let j=0;j<7;j++){
            const u=frac(p+j/7);
            cog(-14+430*u,115-453*u+650*u*u,.24+u*.44,7*t+j,j%2?a:b)
          }
        }
        if(i===2)for(let j=0;j<6;j++){
          const r=j*1.07+t*.81;
          at(288*sin(r),-138+160*cos(r*1.73),.9+mid,.55*cos(r),()=>{
            for(const d of [-1,1]){oval(ink,d*20,-8,21,30,d*.52);oval(j%2?b:a,d*20,-8,17,26,d*.52);oval(paper,d*23,-12,8+7*sin(t*14),14)}
            oval(ink,0,0,5,21)
          })
        }
        if(i===3)for(let j=0;j<18;j++){
          const u=frac(t*.6+j/18),d=j%2?1:-1;
          at(d*460*u,148+87*sin(u*6)-345*u,u*(1.1+beat),d*u*5,()=>{
            const col=j%3?paper:a;
            oval(col,0,0,18,12,-.42);path(col,6,14,-4,14,-59,37,-47)
          })
        }
      });
      if(i===4)for(let j=0;j<44;j++){
        const p=frac(t*.51+j*.618),r=j*2.39+t*.44;
        star(L*p*cos(r),450*p*sin(r),p*(19+treble*16),j%3?paper:b,5)
      }
    }
    c.save();c.scale(h/800,h/800);c.translate(L,400);c.lineJoin='round';c.lineCap='round';
    c.fillStyle=base;c.fillRect(-L,-400,W,800);
    for(let j=0;j<26;j++){
      const r=j*tau/26+t*.063,R=L+850;
      path(ray,0,0,0,R*cos(r),R*sin(r),R*cos(r+.119),R*sin(r+.119))
    }
    c.globalAlpha=.18;
    for(let j=0;j<620;j++)oval(paper,L*(2*rnd(j)-1),800*rnd(j+51)-400,1+3*rnd(j+72));
    c.globalAlpha=1;
    stage();
    if(i===0)for(let n=0;n<3;n++)dinosaur(n);
    if(i===1||i===3)for(let n=0;n<5;n++){
      const p=frac(s/6+n*.2),d=n%2?1:-1;
      const x=i===1?-90*k*wave+d*p*L:d*(.61*L+48*k*sin(t*3+n));
      const y=i===1?-33-p*460:468-p*980;
      ghost(x,y,k*sin(p*PI)*(1+.23*beat),.27*sin(t*4+n))
    }
    if(i===2){fairy(-1);fairy(1)}
    if(i===4)visitors();
    splice();
    wipe();
    c.restore()
  }
  return {forms,recipes,draw}
})();
