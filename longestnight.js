window.LongestNight = (() => {
  const forms = [['solstice','The Longest Night'], ['dusk','The Last of the Light'], ['salt','Salt and Smoke'],
    ['feast','The Fellowship of the Fire'], ['love','The Fertility of Winter'], ['stones','The Old Gods'],
    ['sun','The New Gods'], ['dawn','The Return of the Sun']];
  const recipes = forms.map(([form,name]) => ({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI,abs} = Math, tau=2*PI;
  const ink='#170f21', ivory='#ffedc5', gold='#ffc35e', rust='#b6312a', moss='#277168';
  const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
  const frac=x=>x-Math.floor(x), rand=i=>frac(sin(i*234.71)*3851.17);

  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}) {
    if(!w||!h)return;
    const t=time/1000, index=forms.findIndex(([id])=>id===form)-1;
    const beat=sin(t*5.2), stomp=abs(beat)*.55+bass*.67;
    function at(x,y,s,r,fn,sy=s){
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore();
    }
    function box(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
    function oval(col,x,y,a,b=a,r=0){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fill();
    }
    function path(col,width,pts){
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
      if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
      else{c.closePath();c.fillStyle=col;c.fill()}
    }
    const poly=(col,...p)=>path(col,0,p), line=(col,n,...p)=>path(col,n,p);
    function arc(col,n,x,y,r,a=0,b=tau){
      c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=n;c.stroke();
    }
    function sky(a,b,d){
      const g=c.createLinearGradient(0,0,0,540);g.addColorStop(0,a);g.addColorStop(.58,b);g.addColorStop(1,d);box(g,0,0,960,540);
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(g,x-r,y-r,2*r,2*r)
    }
    function star(x,y,r,col=ivory){
      poly(col,x,y-r,x+r*.16,y-r*.16,x+r*.73,y,x+r*.16,y+r*.16,x,y+r,x-r*.16,y+r*.16,x-r*.73,y,x-r*.16,y-r*.16);
    }
    function halo(x,y,r,col,n=36){
      at(x,y,1,t*.07,()=>{
        for(let j=0;j<n;j++){
          c.rotate(tau/n);
          poly(col,-3,-r,0,-r*(1.15+.15*sin(t*2+j)+bass*.24),3,-r);
        }
        arc(col,2,0,0,r);arc(col,.9,0,0,r-6);
      })
    }
    function sparks(x,y,s){
      for(let j=0;j<39;j++){
        const a=frac(t*(.29+rand(j)*.42)+j*.618);
        oval(j%3?gold:ivory,x+s*(sin(j*3)*31+sin(7*a+j)*a*33),y-s*a*191,s*(1-a)*1.8,s*(2+3*treble),a)
      }
    }
    function fire(x,y,s){
      at(x,y,s,0,()=>{
        glow(0,-29,163+40*bass,'#ff630694');
        for(let j=0;j<12;j++){
          const a=j*7-39, height=(39+25*sin(t*7+j)+45*bass)*(1-.011*abs(a))+19;
          const tip=a+13*sin(t*4+j);
          poly(j%3?'#eb4821':gold,a-15,0,a-9,-height*.55,tip,-height,a+4,-height*.6,a+16,0);
          poly(ivory,a-7,1,a,-height*.48,a+7,1)
        }
        line(ink,15,-52,-8,46,6);line('#613227',10,-46,6,49,-6);
        sparks(0,-12,1)
      })
    }
    function smoke(x,y,s){
      for(let j=0;j<26;j++){
        const f=frac(j/26+t*.13);
        oval('#ffedd015',x+s*(f*56+10*sin(7*f-t)),y-144*s*f,s*(4+22*f),s*(5+14*f));
      }
    }
    function snow(){
      for(let j=0;j<195;j++){
        const a=.27+rand(j)*.73;
        const x=frac(j*.618+t*.017*a+sin(j+t*.8)*.008)*960,y=frac(rand(j+12)+t*.105*a)*540;
        if(j%19===0)star(x,y,3+treble*5);else oval('#fffbebcd',x,y,2.4*a,2.9*a)
      }
    }
    function tree(x,y,s,bare=false){
      at(x,y,s,0,()=>{
        poly(ink,-8,0,-2,-170,6,0);
        for(let j=0;j<10;j++){
          const d=j%2?1:-1,Y=-33-j*11,X=d*(65-j*4);
          if(bare){
            line(ink,5-j*.36,0,Y,X*.72,Y-25,X,Y-64);
            line(ink,2,X*.6,Y-21,X*1.35,Y-38);
            line(ink,1.4,X*.86,Y-45,X*.65,Y-72);
          }else{
            poly(ink,0,Y-59,X,Y,0,Y-4);
            line('#b0c9d0',2,0,Y-52,X*.64,Y-19,X*.42,Y-23)
          }
        }
      })
    }
    function house(x,y,s){
      at(x,y,s,0,()=>{
        box(ink,30,-112,17,60);smoke(38,-113,.72);
        box('#552f37',-65,-52,128,56);
        poly(ink,-83,-47,-36,-99,47,-98,78,-47);
        poly(ivory,-85,-47,-37,-104,49,-102,81,-46,45,-92,-33,-92);
        for(let j=-1;j<=1;j++){
          const X=j*38;
          glow(X,-27,34+12*mid,'#ff76259a');box(gold,X-10,-41,20,28);
          box(ink,X,-41,2,28);box(ink,X-10,-28,20,2)
        }
      })
    }
    function landscape(p,dawn){
      sky(...(dawn?['#402651','#ffb46b','#fff5cd']:['#101733','#646895','#ffad75']));
      const X=490+96*sin(p*PI),Y=dawn?300-180*ease(p):150+143*ease(p);
      glow(X,Y,226+40*bass,dawn?'#ffea97ed':'#ff716373');
      halo(X,Y,53,dawn?'#ffe89a':'#ffa276');oval(dawn?ivory:'#ff875b',X,Y,48);
      if(!dawn){
        oval(ivory,723,88,26);oval('#272c50',733,79,26);
        for(let j=0;j<66;j++)star(rand(j)*960,rand(j+1)*198,1.8+1.6*sin(j+3*t)+treble*3);
      }
      for(let j=0;j<4;j++){
        const points=[0,540];
        for(let x=0;x<=960;x+=8)points.push(x,232+65*j+28*sin(x*.009+j*2)+11*cos(x*.021+j));
        poly(['#353952','#777590','#b1c6d2',dawn?'#ffdfb6':'#d5e0dc'][j],...points,960,540);
        if(j===0)for(let k=0;k<40;k++)tree(k*25,275+14*sin(k),.24+rand(k)*.35);
        if(j===1)for(let k=0;k<5;k++)house(284+123*k,321+sin(k*3)*28,.6+.26*rand(k))
      }
      poly(dawn?'#da8765':'#8188a2',475,338,589,395,406,474,620,540,373,540,341,466,554,390);
      for(let j=0;j<8;j++)tree(j%2?910-j*20:32+j*18,380+j*25,1.6+rand(j),!dawn);
      if(!dawn){
        for(let j=0;j<8;j++){
          const x=1100-frac(t*.067+j*.041)*1290,y=117+38*sin(j*4)+13*sin(t+j);
          at(x,y,.5+rand(j)*.72,-.1,()=>{
            const a=sin(6*t+j)*24;
            poly(ink,-36,a,-14,a*.8,0,0,16,a*.8,34,a,12,a*.8+6,0,5,-12,a*.8+6);
            oval(ink,0,1,9,4)
          })
        }
      }else{
        const y=514-152*p,x=y>470?374+(y-470)*1.84:y>393?374+(470-y)*2.56:571-(393-y)*1.78;
        for(let d of [-1,1])at(x+32*d,y+8*d,1-.6*p,0,()=>{
          for(let k of [-1,1])line(ink,6,k*5,-18,k*(6+7*sin(t*5)),0);
          poly(d===1?rust:ink,-19,-12,0,-66,18,-14);oval(ink,0,-66,9);
          if(d===1)poly(gold,-10,-72,-13,-86,-4,-79,0,-88,5,-79,12,-86,10,-72);
          box('#71372a',-19,-53,18,18);line(ink,3,13,-63,21,0)
        })
      }
      snow()
    }
    function hall(){
      sky('#170e23','#7f3023','#3c1826');
      for(let j=0;j<25;j++)line('#1a0e2380',3,j*41,0,j*41,540);
      for(let j=0;j<6;j++)line(ink,13,j*193,0,480,275);
      box(ink,0,66,960,25);box('#984534',0,72,960,3);
      box(ink,348,142,264,296);box('#a34c32',317,126,326,22);
      fire(480,402,2.1);
      for(let x of [108,853]){
        box('#364674',x-45,135,90,150);oval('#364674',x,135,45);
        for(let k=0;k<14;k++)star(x+38*sin(k),140+rand(k)*133,2+treble*4);
        line(ink,7,x,89,x,292);line(ink,6,x-47,199,x+47,199)
      }
      box('#301620',0,438,960,110);
      for(let j=0;j<16;j++)line(ink,2,480+(j-8)*53,438,480+(j-8)*94,540)
    }
    function face(x,y,s,d,hat,hair,joy,tilt){
      at(x,y,s*d,tilt,()=>{
        oval(ink,-4,-7,44,55);oval(hair,-9,-3,39,49);
        poly('#f9b779',-20,-30,26,-32,34,-4,45,9,33,10,24,36,-10,34,-23,14);
        poly('#c46b48',-19,-26,1,-17,-5,18,14,34,-17,31);
        oval(hair,-10,-34,38,18,.25);oval(hair,-27,-14,13,28,.26);
        oval('#ee8358',8,9,11,6);
        line(ink,3,4,-13,22,-16+joy*5);
        if(joy===2)arc(ink,2,14,-5,7,0,PI);
        else if(joy>0||sin(t*2.7+s)>.984)arc(ink,2,14,-1,6,PI,tau);else oval(ink,17,-4,3,4);
        if(joy===2)arc('#9b1a2a',3,24,12,10,.2,2.4);
        else if(joy>0){oval(ink,22,20,9,4+5*stomp);line(ivory,2,15,17,29,17)}
        else line('#8d221d',3,15,23,24,18,32,19);
        if(hat){
          poly(hat,-43,-21,-37,-63,0,-89,38,-56,42,-26,5,-34);
          line(gold,5,-42,-23,4,-35,41,-26);
          poly(hair,-25,7,0,27,32,26,13,66,-16,48)
        }
      },s)
    }
    function person(x,y,s,d,col,action,joy=1){
      at(x,y,s*d,0,()=>{
        const sway=sin(5*t+x),z=stomp*9;
        for(let k of [-1,1])line(ink,16,k*17,-62,k*(23+10*sway),-9,k*(21+9*sway)+14,-6);
        at(0,-57+z,1,sway*.055,()=>{
          poly(ink,-67,22,-45,-116,0,-151,42,-120,62,18);
          poly(col,-59,13,-40,-114,1,-143,37,-117,52,10);
          for(let j=0;j<6;j++)line('#170f2159',3,-44+j*9,8,-20+j*6,-97);
          line(gold,5,-52,-37,47,-39);
          face(0,-169,1,1,action==='dance'?null:col,action==='dance'?'#f7b14b':'#512638',joy,sway*.09);
          function arm(k,X,Y){
            line(ink,29,k*33,-103,k*65,-63,X,Y);line(col,21,k*33,-103,k*65,-63,X,Y);oval('#ffc084',X,Y,12)
          }
          if(action==='fiddle'){
            arm(1,109,-117);oval('#eb8334',44,-114,40,19);line(ink,7,45,-114,135,-121);
            arm(-1,15,-52+sway*25);line(ivory,4,15,-52+sway*25,83,-196+sway*25)
          }else if(action==='fight'){
            arm(1,129+55*sway,-132+18*beat);arm(-1,22,-111)
          }else if(action==='knife'){
            arm(-1,47,-61);arm(1,92+30*sway,-84);
            poly(ivory,47,-61,171,-79,135,-52,46,-46);
            line(ink,7,92+30*sway,-84,125+30*sway,-25)
          }else{
            arm(-1,-93,-113+23*sway);arm(1,94,-123-32*stomp);
            if(action==='drink'){
              box('#bc6722',85,-157-32*stomp,38,46);box(gold,85,-123-32*stomp,38,5);
              for(let j=0;j<4;j++)oval(ivory,90+j*9,-156-32*stomp,8);
              arc(gold,4,124,-138-32*stomp,12,-PI/2,PI/2)
            }
          }
        })
      },s)
    }
    function labour(){
      hall();
      person(333,471,1.14,1,moss,'knife',0);
      person(685,468,.98,-1,rust,'dance');
      for(let j=0;j<7;j++)at(175+j*97,74,j===2||j===5?.45:.87,.08*sin(t+j),()=>{
        line(gold,2,0,0,0,47);
        if(j%2){
          for(let k=0;k<3;k++)oval('#a63b29',0,53+k*28,10,15,k*.14)
        }else{
          poly('#d8834e',-6,43,6,43,21,89,-17,90);
          oval('#86282b',0,96,28,38);oval('#e89364',4,111,21,16);oval(ivory,6,110,6)
        }
      });
      box('#562a23',138,405,401,42);box(gold,136,405,406,4);
      smoke(452,272,1.3);
      at(626,373,1,2*t+mid*.28,()=>{
        arc(ink,18,0,0,109);arc('#e99b47',9,0,0,109);
        for(let j=0;j<12;j++){c.rotate(PI/6);line('#d18244',6,0,0,0,108)}
        oval(gold,0,0,14)
      });
      line(ivory,1.6,626,373,711,299+beat*12);
      line(ink,12,580,511,626,373,679,511)
    }
    function feast(p){
      hall();
      const fight=p>.39&&p<.69;
      for(let j=0;j<7;j++)person(127+j*120,365+20*sin(j),.57,j%2?-1:1,[rust,moss,'#9b542a'][j%3],'drink');
      person(138,502,1.21,1,'#ac552c','fiddle');
      const spin=p<.39?sin(p*PI*5):0;
      const guest=d=>person(480+d*(138+spin*117),488+d*25*cos(p*PI*5),1.25+d*.1*cos(p*PI*5),-d,d<0?moss:rust,
        fight?'fight':p<.39?'dance':'drink',fight?-1:1);
      const front=cos(p*PI*5)>0?1:-1;guest(-front);guest(front);
      if(fight){
        for(let j=0;j<7;j++)star(480+55*sin(j+4*t),279+35*cos(j+4*t),5+14*stomp,gold)
      }else if(p>.69){
        for(let j=0;j<28;j++){
          const q=frac(j*.28+t*1.6);
          oval(gold,480+109*sin(j*91)*q,243-100*sin(PI*q)+90*q,2,4)
        }
      }
    }
    function chamber(p){
      sky('#29132e','#b03d4a','#531d37');
      const sway=sin(5*t)*stomp*ease((p-.45)*5);
      at(480,380,1,sway*.033,()=>{
        box(ink,-280,-238,560,351);box('#773144',-251,-211,502,299);
        for(let d of [-1,1]){
          box('#8b4936',d*280-17,-284,34,385);oval(gold,d*280,-284,24);
          oval(ivory,d*114,-35,118,52,d*.14);
        }
        const lean=54*ease(p*3);
        for(let d of [-1,1]){
          const x=d*(121-lean);
          oval(d===1?'#702047':moss,x,0,102,126);
          face(x,-123,1.58,-d,null,d===1?'#35172a':'#a05529',2,-d*.18)
        }
        oval('#a52d42',0,66-8*sway,278,117);
        for(let j=0;j<14;j++)line('#651634',4,-238+j*36,20,-219+j*34,114)
      });
      for(let d of [-1,1]){
        const edge=480+d*(351-337*ease((p-.43)/.34)+sway*10);
        for(let j=0;j<17;j++){
          const x=edge+d*j*39;
          box(j%2?'#601232':'#861b39',x-24,0,47,540);
          line('#bb3d44',3,x-16,0,x-16,540)
        }
        line(gold,6,edge,0,edge,540)
      }
      at(480,0,1,.17*sin(2*t),()=>{
        line(ink,4,0,0,0,111);
        for(let j=0;j<8;j++){
          const d=j%2?1:-1;oval(moss,20*d,26+10*j,27,10,d*.6);oval(ivory,d*6,39+j*10,5)
        }
      });
      for(let j=0;j<12;j++){
        const q=frac(t*.23+j*.618);
        at(480+q*140*sin(j*8),343-288*q,1-q,.21*sin(t+j),()=>{
          oval(gold,-6,0,8);oval(gold,6,0,8);poly(gold,-14,2,14,2,0,19)
        })
      }
    }
    function ritual(){
      sky('#0e1728','#19716a','#112036');
      for(let j=0;j<36;j++){
        const pts=[];
        for(let x=0;x<=960;x+=16)pts.push(x,95+j*2+46*sin(x*.008+t+j*.034)+23*sin(x*.017-t*.6)+bass*j);
        path('#7bffca29',1.8,pts)
      }
      for(let j=0;j<29;j++)tree(j*36,410,1.1+.75*rand(j),true);
      oval('#182332',480,540,799,208);
      for(let j=0;j<8;j++){
        const x=84+110*j,y=410+70*cos(j*.91);
        poly(ink,x-31,y,x-36,y-161,x-4,y-185,x+34,y-161,x+26,y);
        line('#59867e',3,x-29,y,x-32,y-155,x-4,y-179);
        line(gold,2,x-14,y-98,x+11,y-126,x-8,y-142,x-8,y-79,x+13,y-111)
      }
      halo(480,189,107,'#8bd2ab');
      at(480,210+6*beat,1+mid*.06,0,()=>{
        poly(ink,-99,203,-49,39,0,-12,49,39,99,203);
        for(let d of [-1,1])at(0,0,d,.036*beat*d,()=>{
          line(ink,13,16,-22,69,-55,93,-131);line(ivory,3,16,-22,69,-55,93,-131);
          for(let j=0;j<4;j++)line(ivory,4,68+6*j,-55-18*j,113+10*j,-69-18*j,127+9*j,-98-17*j);
          line(ink,22,32,63,90,77,151,13-43*stomp);
          poly(ivory,0,-38,42,-20,19,29,0,64);
          oval(ink,19,1,12,6,-.52);oval(gold,21,1,3+bass)
        },1)
      });
      fire(480,464,1.44);snow()
    }
    function icons(p){
      sky('#121738','#703849','#211638');
      for(let j=0;j<138;j++)star(rand(j)*960,rand(j+4)*378,2+3*sin(j+t)**2+treble*4,gold);
      const a=ease((p-.34)/.29);
      for(let d of [-1,1]){
        const x=480+d*(123+38*a);
        halo(x,207,105,d===1?gold:'#db9346');
        poly(d<0?rust:'#24497b',x-145,520,x-76,231,x+56,206,x+136,520);
        for(let j=0;j<8;j++)line('#ffd79d65',2,x-105+28*j,513,x-33+9*j,262);
        face(x,210,1.66,-d,d<0?rust:null,d>0?'#ab5d29':'#402439',0,-d*.21);
        if(d>0){
          c.save();c.globalAlpha=a;
          poly('#29569e',x-46,141,x-79,162,x-47,111,x+4,98,x+78,144,x+105,358,x+13,236,x+36,176);
          line(gold,6,x-69,148,x-3,106,x+49,157,x+81,318);
          c.restore()
        }
      }
      glow(480,350,195,'#ffb835aa');
      c.save();c.globalAlpha=1-a;halo(480,352,55,gold);oval(gold,480,352,47);c.restore();
      c.save();c.globalAlpha=a;
      at(480,359+4*beat,1,.2+.06*beat,()=>{
        oval(ink,0,5,111,47);oval(ivory,0,0,103,41);
        for(let j=0;j<5;j++)line('#bf9264',2,-22+22*j,-34,3+22*j,30);
        halo(-65,-14,47,gold);oval('#ffbb7a',-65,-14,28);
        for(let d of [-1,1])arc(ink,2,-65+10*d,-17,5,0,PI)
      });
      star(480,71,42+18*stomp);c.restore()
    }
    function shot(id,p){
      c.save();
      const focus=[490+145*sin(p*tau),476+140*sin(p*tau),480+108*sin(p*tau),480,480,480,490][id];
      const z=Math.max(w/960,h/540)*(1+.117*sin(PI*p)**2+.02*bass);
      c.translate(Math.max(w-960*z,Math.min(0,w/2-focus*z)),(h-540*z)*.5);
      c.scale(z,z);c.beginPath();c.rect(0,0,960,540);c.clip();
      switch(id){
        case 0: landscape(p,false);break;
        case 1: labour();break;
        case 2: feast(p);break;
        case 3: chamber(p);break;
        case 4: ritual();break;
        case 5: icons(p);break;
        case 6: landscape(p,true);break;
      }
      // Short, broken hatch marks give the shadows the texture of printed blocks.
      for(let j=0;j<420;j++){
        const x=rand(j)*960,y=rand(j+781)*540;
        line('#190d2129',1,x,y,x+7+rand(j)*11,y-5)
      }
      c.restore()
    }
    const turn=Math.floor(t/16),p=frac(t/16),id=index<0?turn%7:index;
    c.save();c.lineJoin='round';c.lineCap='round';
    shot(id,p);
    if(p>.89){
      const r=ease((p-.89)/.11)*Math.hypot(w,h)*.51;
      c.save();c.beginPath();c.arc(w/2,h/2,r,0,tau);c.clip();
      shot(index<0?(id+1)%7:id,0);c.restore();
      arc(gold,2+treble*4,w/2,h/2,r)
    }
    const pad=Math.min(w,h)*.026;
    c.strokeStyle='#ffdc8caa';c.lineWidth=1.5;
    c.strokeRect(pad,pad,w-2*pad,h-2*pad);
    for(let x of [pad,w-pad])for(let y of [pad,h-pad])star(x,y,pad*.88,gold);
    c.restore()
  }
  return {forms,recipes,draw}
})();
