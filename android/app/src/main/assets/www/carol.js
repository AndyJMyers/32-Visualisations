window.ChristmasCarol = (() => {
  // The request, the remembered kindness, the cost today, the miser's future, the reply.
  const tales = [
    ['athens','Athens • The Ferryman','#6adce5','“A berth? Not without a drachma.”','A stranger once rowed you home.','His ship is gone. His family waits.','Your own boat drifts without a crew.','“Cast off! We sail together.”'],
    ['nile','Egypt • The Granary','#ffb742','“The grain is mine.”','A farmer fed you through a flood.','He has nothing left to sow.','Your grain rots. The fields lie bare.','“Take seed for every field.”'],
    ['persia','Persia • The Last Cup','#d899ff','“Even water has its price.”','You drank from a shepherd’s cup.','A traveller thirsts at your gate.','Your well runs dry. No one calls.','“Drink first. Then fill your flask.”'],
    ['steppe','Mongolia • The Felt Door','#99ceff','“No room by my fire.”','A herdsman took you in one winter.','His son is outside in the snow.','The wind tears your own tent away.','“Come in. Bring the horses.”'],
    ['london','Britain • The Coal Scuttle','#ee9950','“Another coal? Humbug!”','Fezziwig kept a roaring fire.','Your clerk writes with frozen hands.','No one mourns you, Ebenezer.','“Two scuttles, Bob. And a raise!”'],
    ['paris','France • The Last Loaf','#ff97a8','“Let them wait till morning.”','A baker gave you the heel of a loaf.','His widow queues for crumbs.','Your banquet is laid for one.','“Bread for the whole street!”'],
    ['russia','Russia • The Empty Seat','#a6b1ff','“Walk. The sleigh is full.”','You rode wrapped in another’s coat.','She cannot outrun the storm.','You fall. The sleighs pass by.','“Here, take my seat. I’ll drive.”'],
    ['china','China • The Lantern','#ff6350','“Oil costs silver.”','A lamp once guided you through fog.','The last boat cannot find the shore.','Your own window stays dark.','“Light every lantern on the quay!”']
  ];
  const forms=[['carol','A Christmas Carol • Both Acts'],...tales.map(([id,name])=>[id,name])];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,PI}=Math,tau=PI*2,ink='#130e20',paper='#fff2d6',gold='#ffd078';
  const frac=x=>x-Math.floor(x),cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x));
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const t=time/1000,chosen=tales.findIndex(([key])=>key===form);
    const i=chosen<0?Math.floor(t/24)%8:chosen,s=t%24,tale=tales[i],accent=tale[2];
    const W=540*w/h,half=W/2,unit=Math.min(1,W/680);
    const future=ease((s-13)/1.1)*(1-ease((s-17.4)/1.8)),charity=ease((s-18)/2);
    function poly(col,...p){
      c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
      for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
      c.closePath();c.fill()
    }
    function line(col,n,...p){
      c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.moveTo(p[0],p[1]);
      for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
      c.stroke()
    }
    function oval(col,x,y,a,b=a,r=0){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fill()
    }
    function rect(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
    function fade(y,z,...colors){
      const g=c.createLinearGradient(0,y,0,z);
      colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(g,x-r,y-r,2*r,2*r)
    }
    function star(x,y,r,col){
      poly(col,x,y-r,x+.15*r,y-.14*r,x+.76*r,y,x+.15*r,y+.14*r,x,y+r,x-.15*r,y+.14*r,x-.76*r,y,x-.15*r,y-.14*r)
    }
    function at(x,y,k,r,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()
    }
    function city(){
      const sky=['#164571','#9a382a','#36255e','#17385e','#343048','#813553','#2d2754','#561837'][i];
      rect(fade(0,427,sky,accent,gold),-half,0,W,540);
      const moonX=half*.36+sin(t*.19)*half*.19;
      glow(moonX,111,125,gold+'66');oval(paper,moonX,111,35+bass*3);
      for(let j=0;j<90;j++)star((frac(j*.618)-.5)*W,frac(j*.397)*196,1.5+sin(t*3+j)+treble*3,paper);
      for(let k=0;k<2;k++){
        for(let j=-12;j<=12;j++){
          const x=j*92+24*sin(k+t*.15);
          if(i===1){
            oval(k?'#b75627':'#e98e3e',x,297,138,29+18*sin(j))
          }else if(i===4||i===5){
            const y=188+46*sin(j*6.7+k);
            rect(sky,x,y,93,305-y);rect(sky,x+11,y-29,12,30);
            poly(sky,x-7,y,x+14,y-28,x+72,y-28,x+99,y);
            for(let n=0;n<5;n++)rect(n%3?ink:gold,x+6+n*18,y+12,9,23)
          }else if(i===7){
            oval(sky+'88',x,281,70,113+52*sin(j),.24)
          }else if(i===2){
            rect('#6b3964',x,170+26*sin(j),94,144)
          }else poly(k?sky:sky+'88',x-115,315,x,156+54*k+34*sin(j*4+k),x+114,315)
        }
      }
      at(0,304,Math.min(1,W/456),0,()=>{
        function windows(x,y,n){
          for(let j=0;j<n;j++){
            const X=x+j*14;
            rect(j%4===0||charity>.5?gold:sky,X,y,6,16);
            poly(ink,X,y,X+3,y-6,X+6,y)
          }
        }
        if(i===0){
          rect(ink,-154,-17,308,17);rect(ink,-141,-30,282,13);
          for(let j=-4;j<=4;j++){rect(ink,j*30-7,-114,14,86);rect(ink,j*30-10,-113,20,7);line(accent,1,j*30-3,-106,j*30-3,-30)}
          poly(ink,-156,-113,0,-169,156,-113);line(gold,2,-157,-114,0,-171,157,-114)
        }else if(i===1){
          for(let j=-1;j<2;j++){
            const X=j*147,Y=j?-103:-181;
            poly('#713123',X-130,0,X,Y,X+130,0);poly('#c96b32',X-130,0,X,Y,X-25,0);
            poly(gold,X-11,Y+16,X,Y,X+11,Y+16)
          }
        }else if(i===2||i===6){
          for(let j=-2;j<=2;j++){
            const X=j*65,Y=-138+Math.abs(j)*29;
            rect(ink,X-28,Y,56,-Y);windows(X-18,Y+14,3);
            oval(i===2?'#136676':j%2?ink:'#ac303e',X,Y-10,32,28);
            poly(i===2?'#136676':j%2?ink:'#ac303e',X-31,Y-16,X,Y-59,X+31,Y-16);
            line(gold,2,X,Y-43,X,Y-77);oval(gold,X,Y-64,4);
            if(i===6)line(gold,2,X-7,Y-73,X+7,Y-73);
            for(let d=-1;d<=1;d++)line(gold,1,X+d*17,Y,X+d*11,Y-26,X,Y-52)
          }
        }else if(i===3){
          for(let j=-1;j<=1;j++){
            const X=j*165;
            rect('#886066',X-74,-49,148,49);poly(paper,X-84,-50,X-19,-86,X+19,-86,X+84,-50);
            rect(ink,X-77,-54,154,9);rect(gold,X-14,-41,28,41);
            for(let k=0;k<14;k++)oval('#ffecd324',X+k*3+9*sin(t+k*.35),-88-k*7,4+k)
          }
        }else if(i===4){
          for(let j=-8;j<9;j++){
            const X=j*34,Y=-72+24*cos(j*6.8);
            rect(ink,X,Y,35,-Y);rect(ink,X+19,Y-34,8,36);windows(X+6,Y+7,2)
          }
          rect(ink,-30,-155,60,155);poly(ink,-34,-151,0,-234,34,-151);
          oval(gold,0,-124,23);line(ink,3,-7,-141,0,-124,16*sin(t),-124-16*cos(t))
        }else if(i===5){
          rect(ink,-104,-109,208,109);
          for(let d of [-1,1]){
            rect(ink,76*d-31,-182,62,182);windows(76*d-23,-163,4);
            for(let k=0;k<5;k++)rect(ink,76*d-30+13*k,-191,7,10)
          }
          oval(accent,0,-66,32);oval(ink,0,-66,26);
          for(let j=0;j<12;j++)line(gold,2,0,-66,28*cos(j*PI/6),-66+28*sin(j*PI/6));
        }else{
          for(let j=0;j<4;j++){
            const X=105-j*18,Y=-j*43;
            rect(ink,-X,Y-38,2*X,38);windows(-X+9,Y-27,Math.floor(X/7));
            poly(ink,-X-32,Y-53,-X,Y-42,0,Y-71,X,Y-42,X+32,Y-53,X,Y-36,-X,Y-36);
            line(gold,2,-X-32,Y-53,-X,Y-36,X,Y-36,X+32,Y-53)
          }
        }
      });
      rect(fade(299,437,sky,ink),-half,299,W,245);
      for(let j=0;j<50;j++){
        const X=sin(j*48)*half+13*sin(t+j);
        line(accent+'75',1,X,302+j*2,X+30,302+j*2)
      }
    }

    function actor(d){
      const lord=d<0, coat=lord?'#29293f':'#715056';
      const hair=lord?'#d7c2ac':'#402834';
      const warm=charity+future*.4;
      const ask=sin(PI*cl(s/4)),take=ease((s-18)/2);
      const reach=lord?take:ask*.8+.9*take;
      const nod=sin(t*2.7+d)*.033;
      const tilt=(lord?-.26*ask-.21*future+.25*take:.13+.12*future-.12*take)+nod;
      c.save();c.translate(d*151,387);c.scale(-d,1);c.rotate(tilt);
      const edge=lord?gold:'#c39980';
      poly(ink,-170,154,-132,-80,-55,-148,5,-162,54,-109,85,154);
      poly(coat,-162,154,-125,-75,-51,-139,-1,-150,44,-106,73,154);
      for(let j=0;j<10;j++)line('#100b2180',4,-113+14*j,94,-74+10*j,-93);
      poly(edge,-58,-151,3,-168,53,-110,28,-57,-11,-106);
      poly(ink,-50,-144,-1,-154,40,-114,28,-77);
      for(let j=0;j<6;j++)oval(edge,33+j*3,-43+j*18,3);
      at(-2,-189+mid*3,1,nod+.1*warm,()=>{
        oval(ink,-16,-8,57,69);oval(hair,-14,-13,55,61);
        poly('#c2805b',-38,-34,3,-62,43,-35,46,-7,63,12,48,15,42,44,13,57,-27,34);
        poly('#f6ba80',-14,-38,26,-42,40,-30,44,-6,57,10,37,8,34,32,16,41,-3,25);
        oval('#da9166',-18,9,12,17);
        poly(hair,-55,19,-69,-38,-36,-66,10,-70,43,-41,16,-45,-16,-17,-30,4);
        const blink=sin(t*1.95+d)>.985;
        line(ink,3,7,-13-8*future,33,-11+(lord?5:-5)-7*charity);
        oval(ink,24,-3,8,blink?1:4+future*3);oval(paper,27,-4,blink?0:1.9);
        line('#69262a',3,22,29-13*charity,35,25,43,24);
        if(lord){
          poly(ink,-56,-46,-70,-139,38,-139,33,-44);rect('#773359',-58,-69,95,20);
          oval(ink,-8,-46,78,10);line(gold,2,0,1,42,1);oval('#ffeeb56b',25,1,14)
        }else{
          poly(coat,-75,29,-67,-59,1,-89,48,-45,-15,-36,-37,6)
        }
      });
      const release=lord?ease((s-19.4)/1.8):ease((s-20.2)/1.5);
      const X=46+reach*83-release*(lord?88:63),Y=-32-43*reach+5*sin(3*t)+6*mid+release*(lord?60:14);
      line(ink,47,-62,-100,-42,-23,X,Y);line(coat,37,-62,-100,-42,-23,X,Y);
      line(edge,7,X-9,Y-16,X-4,Y+15);
      oval('#edaa78',X+18,Y,23,10,-.13);
      line('#f5bc88',6,X+8,Y,X+24,Y-13);
      c.restore()
    }
    function spirit(j,u){
      const col=[accent,gold,'#a8a4ff'][j];
      const strength=ease(u*5)*ease((1-u)*5);
      if(!strength)return;
      c.save();c.globalAlpha=strength;
      const X=sin(u*tau)*half*.14,Y=182+12*sin(2*t)-20*bass;
      glow(X,Y,226,col+'91');
      at(X,Y,(.68+.46*sin(u*PI))*Math.min(1,W/384),.06*sin(t*2),()=>{
        const cloth=fade(-50,209,j===2?ink:col,j===2?'#151025e8':col+'cd',col+'00');
        for(let d of [-1,1]){
          c.save();c.scale(d,1);
          const tip=124+16*sin(t);
          poly(cloth,0,-13,62,18,tip,54,143,20-41*mid,145,85,81,120,128,216,0,180);
          line(col,2,12,-2,67,25,tip,54,143,20-41*mid);
          if(j===2)line(paper,5,142,24-41*mid,156,-3-41*mid,175,-17-41*mid);
          c.restore()
        }
        if(j===2){
          poly(ink,-63,38,-55,-49,-19,-94,19,-87,59,-40,64,43,0,82);
          line(col,3,-58,2,-33,-48,2,-70,38,-36,53,8);
          for(let d of [-1,1])oval(col,17*d,-8,8,2+3*bass,-d*.24)
        }else{
          oval(paper,0,-21,39,49);
          for(let d of [-1,1]){oval(ink,d*14,-27,6,3);line('#754539',2,d*14,-1,d*6,4,0,4)}
          if(!j){
            poly(paper,-19,-60,-31,-101,-5,-92,13+17*sin(t*4),-148-40*mid,28,-79,19,-51);
            glow(0,-95,96,col+'db');star(0,-101,23+treble*40,paper)
          }else{
            poly(paper,-42,-3,0,16,42,-3,23,56,0,81,-29,46);
            for(let k=-4;k<=4;k++){
              const y=-71+Math.abs(k)*4;
              oval('#157157',k*12,y,18,8,k*.42);oval('#dc3038',k*12,y,5)
            }
          }
        }
        for(let k=0;k<33;k++){
          const a=frac(t*.23+k*.631);
          star(141*sin(k*9+a*1.6),204-302*a,1+(4+7*treble)*sin(PI*a),paper)
        }
      });
      c.restore()
    }
    function reckoning(){
      const p=cl((s-13.2)/4.3);
      at(0,346,Math.min(W/450,1)*(.74+.32*p),0,()=>{
        glow(0,-18,132,'#9483f4bb');
        oval(ink,0,17,137,14);
        if(i===0){
          at(-77+p*155,9*sin(t*4),1,.25*sin(t*4),()=>{
            poly(ink,-65,-29,-42,6,36,6,60,-29);
            line(paper,2,-65,-29,60,-29);line(ink,6,0,-18,0,-112);
            poly('#baa6da',-4,-107,-46,-37,-5,-49)
          });
          for(let j=0;j<12;j++)line(accent,2,-132+j*21,10*sin(j+t*4),-115+j*21,10*cos(j+t*4))
        }else if(i===1){
          for(let j=-5;j<=5;j++){
            const x=j*22,k=p*(.5+.45*cos(j));
            line(ink,4,x,12,x,-45,x+39*k,-97+83*k);
            oval('#7f6850',x+39*k,-97+83*k,6,19,k*2)
          }
        }else if(i===2){
          rect(ink,-69,-27,138,46);
          for(let d of [-1,1])line(ink,7,60*d,-26,60*d,-94,0,-120);
          line(paper,1,0,-94,0,-32-55*p);rect('#4e3651',-13,-32-55*p,26,21);
          line(accent,2,-67,-28,67,-28)
        }else if(i===3){
          rect(ink,-60,-37,120,52);line(paper,3,-60,-39,60,-39);
          at(p*87,-37-p*117,1,-1.7*p,()=>poly('#ccbce3',-75,0,0,-47,75,0));
          for(let j=0;j<30;j++)rect(paper,260*frac(t+j*.618)-130,-j*4,17,1)
        }else if(i===4){
          oval(ink,0,-73,52);rect(ink,-52,-73,104,89);
          line('#9a8aad',3,-37,12,-37,-65);
          lettering('SCROOGE',-50,16,paper);
          for(let j=0;j<22;j++)line(ink,3,j*10-105,16,j*10-118+12*sin(t+j),-17+13*sin(j))
        }else if(i===5){
          rect(ink,-115,-28,230,41);rect(ink,-45,-89,90,56);
          oval(paper,0,-25,41,4);
          for(let d of [-1,1]){
            rect(paper,77*d,-71,5,45);
            if(p<.64)oval(gold,77*d,-80,5,10+mid*7)
          }
        }else if(i===6){
          at(p*330-165,-31,1,0,()=>{
            poly(ink,-65,-42,-37,-16,48,-16,62,-29,48,1,-54,1);
            line(paper,3,-63,8,47,8,65,-5);
            oval(ink,-14,-44,17);rect(ink,-28,-42,29,30)
          })
        }else{
          rect(ink,-77,-101,154,120);
          rect('rgba(255,176,55,'+(1-ease(p*1.6))+')',-54,-80,108,74);
          line(ink,7,0,-80,0,0);line(ink,7,-54,-44,54,-44)
        }
      })
    }
    // The feet of the players share a baseline with their vehicle or street.
    const dawn=ease((s-18)/4.9),memory=ease((s-4)/.8)*(1-ease((s-8)/.6));
    const beat=sin(t*4)+mid,red='#b42d35',jade='#107572';
    function player(x,y,k,dir,rich,reach=0,walk=0,variant=0){
      const cloth=variant?['#a24449','#396453','#935125','#4f4770','#156482','#59344b','#71443c'][variant]:rich?[paper,jade,'#892752',rust,ink,'#315291','#6d2148',red][i]:['#cc6037',paper,'#358b99','#284676',ink,'#99304a',jade,'#406883'][i];
      const skin=['#d89462','#99502e','#ba754b','#de9765','#feb686','#f2ae87','#f6bc99','#df9366'][i];
      at(x,y,k,0,()=>{
        c.scale(dir,1);
        for(const d of [-1,1])line(ink,10,0,-38,d*walk*20+7*d,-5,d*walk*20+7*d+6,-5);
        c.translate(0,-Math.abs(walk)*5+beat*1.6);
        c.rotate(reach*.12);
        const hem=[23,27,36,32,28,rich||variant%2?26:44,37,29][i];
        poly(ink,-18,-81,14,-81,hem,-13,-hem,-13);
        poly(cloth,-15,-79,12,-79,hem-4,-17,4-hem,-17);
        line(rich?gold:paper,4,-16,-74,15,-52,-20,-42);
        oval(ink,-4,-93,19,23);oval(skin,3,-94,15,19);
        poly(skin,14,-98,22,-89,12,-88);
        if(i===0){
          for(let j=0;j<7;j++)oval(rich?'#59372e':ink,-16+j*5,-103-8*sin(j*.47),7);
          poly(ink,-10,-87,17,-83,9,-66,-6,-74);
          line(gold,3,-20,-99,14,-107)
        }else if(i===1){
          poly(ink,-24,-65,-20,-110,0,-121,17,-109,-6,-102,-5,-65);
          if(rich){line(gold,5,-18,-107,17,-107);oval(gold,10,-122,10);for(let j=0;j<3;j++)line(gold,2,-18+j*5,-99,-21+j*6,-68)}
        }else if(i===2){
          poly(ink,-10,-91,19,-83,7,-53,-9,-72);
          for(let j=0;j<4;j++)oval(paper,-5,-105-j*5,25-j*3,8,j*.18-.3);
          oval(gold,12,-111,5)
        }else if(i===3){
          poly(cloth,-24,-107,0,-135,23,-107);line(ink,9,-20,-105,19,-105);
          oval(gold,0,-134,4);line(ink,5,-14,-102,-21,-73,-36,-66+beat*4)
        }else if(i===5){
          if(rich){
            for(let j=0;j<8;j++)oval(paper,-17*cos(j*.4)-6,-88-27*sin(j*.4),9);
            poly(ink,-31,-111,-42,-132,-5,-122,30,-133,19,-110)
          }else if(variant%2){
            oval(cloth,-4,-112,24,10);line(ink,4,-21,-104,20,-104);
            if(variant===3)poly('#ba9975',-11,-86,17,-84,8,-66,-9,-74)
          }else{oval(paper,-9,-111,21,13);poly(paper,-21,-75,-15,-109,17,-109,-6,-94)}
        }else if(i===6){
          oval(cloth,-4,-98,24,29);oval(skin,8,-95,11,15);
          line(paper,10,-21,-80,1,-70,18,-79);
          if(rich){rect(ink,-22,-130,40,25);oval('#744338',-3,-108,28,9)}
        }else{
          oval(ink,-9,-110,17,10);oval(ink,-15,-123,11);
          line(gold,2,-28,-111,10,-121);oval(red,-18,-118,6);
          line(ink,5,-16,-104,-19,-74)
        }
        oval(ink,11,-95,2.7);line(ink,2,7,-101-4*reach,14,-100);
        line('#702435',1.8,9,-88-4*charity,13,-87,16,-88);
        const X=16+reach*29,Y=-35-45*reach+beat*3;
        line(ink,18,-10,-68,2,-49,X,Y);line(cloth,13,-10,-68,2,-49,X,Y);oval(skin,X+4,Y,6)
      })
    }
    function horse(x,y,k,run){
      at(x,y,k,0,()=>{
        const stride=sin(t*11)*run;
        for(const d of [-1,1])for(const e of [-1,1]){
          const a=d*35+e*stride*26;
          line(e<0?ink:'#743832',8,d*34,-56,a,-29,a+e*stride*12,-4)
        }
        c.translate(0,5*Math.abs(stride));
        oval('#8d4530',0,-65,55,26);
        poly('#8d4530',12,-79,49,-123,56,-139,62,-117,90,-94,78,-84,57,-92,48,-53);
        poly(ink,17,-80,35,-118,49,-122,32,-77);
        line(ink,10,-44,-73,-65,-62,-85,-34+stride*13);
        line(gold,3,77,-102,69,-90,0,-75);oval(paper,60,-106,3);
        rect(red,-23,-91,46,26);line(gold,3,-23,-66,23,-66)
      })
    }
    function voyage(){
      const depart=ease((s-20)/3),swell=sin(t*2)*5;
      for(let j=0;j<6;j++){
        const x=-390+50*j;
        rect(ink,x,323,16,101);oval(gold,x+8,322,9,3)
      }
      rect('#603432',-495,312,379,17);
      at(49+depart*181,358+swell,1,.028*sin(t*2),()=>{
        line(ink,7,0,-18,0,-271);line(gold,4,-99,-239,99,-239);
        const sail=81+91*(dawn+memory)+bass*9;
        for(let j=-4;j<4;j++){
          const a=j*24;
          poly(j%2?paper:'#ead3a3',a,-238,a+25,-238,a+17+beat*3,-238+sail,a-8+beat*3,-238+sail)
        }
        oval(red,0,-237+sail*.5,27,sail*.22);
        oval(gold,0,-237+sail*.5,17,sail*.145);
        player(110,-32,.94,-1,true,charity+.3*beat);
        poly('#642732',-205,-76,-157,-43,139,-43,185,-81,206,-95,161,4,-157,4);
        line(gold,5,-204,-75,-151,-36,144,-36,186,-81);
        oval(paper,161,-40,12,7);oval(ink,165,-40,5);
        for(let j=-4;j<=4;j++)line('#db9243',4,j*32,-21,j*32+39*sin(t*4+j*.13),25+12*cos(t*4))
      });
      const step=ease((s-18)/2);
      player(-179+158*step+depart*181,312-26*sin(step*PI)+step*swell,.86,1,false,.7,step<1?sin(t*7)*step:0);
      for(let j=0;j<38;j++)oval(accent+'99',sin(j*38+t*.17)*475,367+j*1.45+swell,12+9*cos(j),2)
    }
    function granary(){
      for(let j=0;j<4;j++){
        const x=-370+76*j;
        rect('#ad5429',x,164,72,218);oval('#dc8336',x+36,166,36,67);
        rect('#f1b250',x,158,72,10);rect(ink,x+12,195,46,49);
        rect(jade,x+12,195,46,49*(1-charity));
        for(let n=0;n<40*charity;n++)oval(gold,x+18+frac(n*.61)*35,199+frac(t*1.5+n*.327)*147,2,5);
        oval(gold,x+36,348,42,4+21*dawn)
      }
      player(-49,365,1.76,-1,true,charity+.25*beat);
      for(let j=0;j<3;j++)player(107+j*77-54*dawn,377,.83+j*.16,-1,false,.7+.2*beat,sin(t*6)*charity);
      for(let j=0;j<46;j++){
        const x=12+j*10,y=425-(58+19*sin(j*13))*ease((s-19-j*.038)/2);
        line(jade,4,x,430,x+beat*7,y);oval(gold,x+beat*7,y,5,16,.25)
      }
    }
    function garden(){
      for(const d of [-1,1])for(let n=0;n<3;n++){
        const x=d*(181+n*113);
        rect('#113953',x-24,0,48,382);
        for(let j=0;j<15;j++)poly(j%2?gold:jade,x-19,j*24,x,j*24-12,x+19,j*24,x,j*24+12);
        poly('#14415a',x-73,0,x+72,0,x+72,173,x,68,x-73,173)
      }
      oval(jade,0,387,199,31);oval(accent,0,383,181,20);
      player(-119,368,1.52,1,true,charity);player(117,371,1.2,-1,false,.8+.15*beat);
      rect('#246284',-21,286,42,97);oval(gold,0,284,64,16);oval(jade,0,278,56,11);
      for(let j=-5;j<=5;j++)for(let n=0;n<18;n++){
        const p=frac(t*.76+n/18);
        oval('#91feff',j*29*p*(charity+memory),278+100*p-4*p*(1-p)*(charity+memory)*(156+28*bass-10*Math.abs(j)),2,4)
      }
    }
    function steppe(){
      const ride=ease(s/4)*153+205*dawn;
      oval('#d6e5ec',0,395,560,60);
      rect('#d3aa8b',-395,231,350,146);
      poly(paper,-426,229,-252,125,-180,125,-24,229);
      for(let j=0;j<12;j++)line(rust,3,-395+j*31,226,-250+j*6,130);
      rect(rust,-406,227,376,17);rect(ink,-195,248,112,129);
      rect('#a4382b',-194,248,111,125*(1-charity));
      if(charity){
        glow(-142,350,145,gold+'d0');
        for(let j=-3;j<=3;j++)poly(j%2?gold:rust,-155+j*7,368,-144+j*7+6*sin(t*9+j),320+14*sin(t*8+j),-133+j*7,368)
      }
      player(-212,372,1.19,1,true,charity+.18*beat);
      at(323-ride,388,1,0,()=>{
        c.scale(-1,1);horse(0,0,1.21,s<4||s>18?1:.08);
        player(-7,-77+5*sin(t*11),.99,1,false,.5)
      });
      for(let j=0;j<75;j++){
        const x=970*frac(j*.618-t*.65)-485;
        line('#f4ffff88',2,x,j*6,x+22+40*future,j*6-7)
      }
    }
    function bakery(){
      rect('#723537',-421,55,323,324);
      rect(ink,-367,109,245,206);oval(ink,-245,114,122,66);
      glow(-237,247,143,'#ff912cdd');
      for(let j=0;j<12;j++)poly(j%2?gold:rust,-357+j*17,305,-340+j*17+10*beat,224+22*sin(9*t+j),-321+j*17,305);
      for(let j=0;j<14;j++){
        const x=j*40-451;
        rect(j%2?paper:red,x,43,40,47);oval(j%2?paper:red,x+20,90,20,19)
      }
      player(-131,369,1.58,1,true,charity+.3*beat);
      rect('#563037',-426,307,390,77);rect(gold,-426,303,391,8);
      const heights=[1.29,.8,1.08,1.33,.68,1.03,1.18];
      for(let j=6;j>=0;j--)player(56+j*65-58*dawn,378+12*cos(j),heights[j],-1,false,.55+.26*sin(t*4+j),dawn*sin(t*8+j),j);
      for(let n=0;n<7;n++){
        const p=cl((s-18-n*.46)/1.44),x=-365+65*(n%4);
        const reach=.55+.26*sin(t*4+n),handX=56+n*65-58*dawn-(20+reach*34)*heights[n];
        const handY=378+12*cos(n)-(44+45*reach)*heights[n];
        const startY=288-28*Math.floor(n/4);
        at(x+(handX-x)*p,startY+(handY-startY)*p-137*sin(p*PI),1-.32*p,p*tau,()=>{
          oval('#dd7626',0,0,32,14);for(let j=-1;j<=1;j++)line(gold,4,j*13-4,-10,j*13+3,-1)
        })
      }
    }
    function sleigh(){
      const run=1-ease((s-1)/2)+ease((s-20)/2);
      const x=-64+102*ease(s/3)+352*ease((s-20)/3.7);
      oval(paper,0,410,660,82);
      for(let j=0;j<17;j++){
        const X=1050*frac(j*.617-.35*cl(s/3)-.7*dawn)-525;
        const Y=146+97*sin(j*12);
        for(let n=0;n<4;n++){
          const a=24+10*n;
          poly(n%2?ink:'#204454',X-a,Y+n*32+74,X,Y+n*32,X+a,Y+n*32+74);
          line(paper,3,X-a,Y+n*32+74,X,Y+n*32)
        }
      }
      at(x,373,1,0,()=>{
        horse(148,0,1.35,run);
        line(ink,3,-17,-103,115,-76,238,-129);
        player(-65+91*charity,-48,1.23,1,true,.59);
        const board=ease((s-18)/2);
        player(-236+124*board,12-62*board-33*sin(PI*board),1.06,1,false,.53,sin(7*t)*(1-board));
        poly(red,-195,-107,-145,-76,35,-76,66,-112,48,-19,-152,-19);
        line(gold,6,-191,-104,-142,-73,34,-73,64,-110);
        line(ink,6,-174,-6,57,-6,80,-25,73,-36);
        for(let j=0;j<6;j++)star(j*30-136,-46,13,gold)
      })
    }
    function quay(){
      const boat=206-75*ease(s/5)-182*dawn;
      rect('#202340',-467,332,359,78);
      player(-171,332,1.19,1,true,charity+.2*beat);
      at(boat,375+6*sin(2*t),1,.045*cos(2*t),()=>{
        player(-74,-28,.83,-1,false,.7);
        line(gold,4,-83,-96,-125+21*sin(t*3),28);
        rect('#84363a',-24,-85,123,62);
        for(let j=0;j<6;j++)rect(charity?gold:ink,-19+j*20,-79,13,51);
        poly(ink,-55,-112,-19,-93,38,-133,99,-93,129,-112,99,-80,-23,-80);
        poly('#502132',-164,-59,-103,-29,115,-29,165,-51,119,1,-108,1);
        line(gold,3,-164,-59,-103,-29,115,-29,165,-51)
      });
      for(let j=-5;j<=5;j++){
        const x=j*82,y=124-j*j*3+9*sin(t+j),lit=ease((s-18-(j+5)*.34)/.8)+memory;
        line(ink,2,x,0,x,y);
        if(lit)glow(x,y,lit*(100+21*bass),'#ffb32eda');
        oval(red,x,y,27,34);oval(lit?gold:'#832331',x,y,16,33);
        rect(ink,x-16,y-34,32,6);rect(ink,x-16,y+29,32,6);line(red,4,x,y+34,x+4*sin(t*3),y+53);
        for(let n=0;n<6*lit;n++)oval(gold,x+9*sin(n+t*4),384+n*6,14-n,1)
      }
    }
    function stage(){
      const scenes=[voyage,granary,garden,steppe,null,bakery,sleigh,quay];
      const zoom=Math.min(1,W/[530,685,460,655,565,636,610,585][i])*(1+.065*sin(s*.45)+bass*.012);
      at(0,366,zoom,0,()=>{c.translate(0,-366);scenes[i]()})
    }
    function coal(){
      const u=ease((s-18.6)/2.9);
      at(-44+113*u,302-65*sin(u*PI)+3*sin(3*t),1+.12*bass,.06*sin(t*3),()=>{
        glow(0,0,81+32*bass,gold+'87');
        for(let k=-2;k<=2;k++)oval(ink,k*7,-35-8*cos(k),10,10);
        poly('#706476',-35,-34,35,-34,24,1,-24,1);rect(gold,-36,-34,72,5)
      })
    }
    function lettering(str,y,size,col,style=''){
      c.fillStyle=col;c.font=style+' '+size+'px Georgia, serif';c.textAlign='center';
      c.shadowColor=ink;c.shadowBlur=6;c.fillText(str,0,y,W*.9);c.shadowBlur=0
    }
    const rust='#a74130';
    c.save();c.scale(h/540,h/540);c.translate(half,0);c.lineJoin='round';c.lineCap='round';
    city();
    const scale=Math.min(1.12,W/565)*(1+.12*sin(PI*s/24)+.024*bass);
    if(i===4)at(0,375-375*scale,scale,0,()=>{actor(-1);actor(1)});
    else stage();
    const ghost=Math.floor((s-4)/4.6),u=frac((s-4)/4.6);
    if(ghost>=0&&ghost<3){
      rect('rgba(10,6,24,'+(.55*ease(u*5)*ease((1-u)*5))+')',-half,0,W,540);
      if(i===4||ghost===2)spirit(ghost,u);
      else at(half*[.56,.54,0,.55,0,.49,-.53,.39][i],i===7?83:34,.54,0,()=>spirit(ghost,u))
    }
    if(future){
      c.save();c.globalAlpha=future;
      for(let d of [-1,1])for(let j=0;j<21;j++){
        const X=d*(half-j*half/23),Y=75+j*14+15*sin(j*.26+t*3);
        oval(ink,X,Y,half/29,12,d*.65);oval('#726783',X,Y,half/34,9,d*.65);oval(ink,X,Y,half/42,5,d*.65)
      }
      reckoning();c.restore()
    }
    if(i===4&&s>=17.8){
      c.save();c.globalAlpha=ease((s-17.8)/1.4);
      glow(0,268,318,'#ffb1428c');
      at(0,375-375*scale,scale,0,coal);
      c.restore()
    }
    for(let j=0;j<65;j++){
      const winter=i>=3&&i!==7;
      const a=frac(j*.631+t*(.046+.032*frac(j*.23)));
      const X=half*sin(j*91)+15*sin(t+j);
      if(winter&&!charity)oval('#fff9',X,540*a,1+j%2);
      else star(X,480*(1-a),(.8+treble*5+j%3)*sin(PI*a),gold);
    }
    rect(fade(365,536,'#10081400','#110b1ae8',ink),-half,365,W,175);
    const label=ghost<0?tale[1].split(' • ')[0]:ghost>2?'CHRISTMAS MORNING':['THE PAST','THE PRESENT','YET TO COME'][ghost];
    const caption=tale[3+Math.max(0,Math.min(4,ghost+1))];
    lettering(label.toUpperCase(),440,16,accent,'bold');
    lettering(caption,483,Math.min(30,18+unit*13),paper,'italic');
    if(s<2.35){
      c.save();c.globalAlpha=1-ease((s-1.28)/1.07);
      rect('#110a1bba',-half,0,W,540);
      lettering(i<4?'ACT I     /     A CHRISTMAS CAROL':'ACT II     /     A CHRISTMAS CAROL',201,21,gold);
      lettering(tale[1],280,Math.min(W*.059,53),paper,'italic');
      line(gold,1,-W*.24,323,W*.24,323);star(0,323,11,accent);c.restore()
    }
    c.strokeStyle=gold+'ae';c.lineWidth=1.3;c.strokeRect(-half+13,13,W-26,514);
    for(let d of [-1,1])for(let j of [16,524])star(d*(half-16),j,11,gold);
    if(s>23)rect('rgba(15,9,23,'+ease(s-23)+')',-half,0,W,540);
    c.restore()
  }
  return {forms,recipes,draw}
})();
