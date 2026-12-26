window.NoSuchThing = (() => {
  const forms = [
    ['loop', 'The Unending Ascent'], ['trial', 'Trial by Starlight'],
    ['reverse', 'As Above, So Below'], ['orbit', 'Other People’s Universes'],
    ['return', 'I Turned Around']
  ];
  const recipes = forms.map(([form,name]) => ({
    form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3
  }));
  const {sin,cos,PI} = Math, tau=2*PI;
  const frac = x => x-Math.floor(x);
  const rand = i => frac(sin(i*47.171+7)*11942);
  const ease = x => { x=Math.min(1,Math.max(0,x)); return x*x*(3-2*x); };
  const wave = x => .5-.5*cos(x);
  const palettes = [
    ['#050d19','#173956','#edaf54','#ffefb5'],
    ['#180920','#6d1836','#fa7947','#fff2ba'],
    ['#080e28','#205372','#67efee','#eaffff'],
    ['#120d2a','#4e3176','#ff98d6','#fff0bc'],
    ['#130f18','#27524d','#fabe58','#fff5d5']
  ];
  let art;
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}) {
    if(!w || !h)return;
    if(!art && typeof Image!=='undefined'){
      art=new Image();
      art.src='npc.png';
    }
    const m=Math.max(0,forms.findIndex(row=>row[0]===form));
    const [ink,stone,brass,cream]=palettes[m];
    const period=[48,20,24,24,28][m],clock=time*.001%period;
    // Arrest the camera, stars and sound response together after the turn.
    const t=m===4?Math.min(clock,23):clock;
    if(m===4){
      const live=ease((23-clock)/2);
      bass*=live;mid*=live;treble*=live;
    }
    const unit=Math.min(w/990,h/690), W=w/unit,H=h/unit;
    const pulse=.5+bass*.5, shimmer=.35+.65*treble;
    function at(x,y,r,z,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore();
    }
    function fade(a,fn){
      if(a<=0)return;
      c.save();c.globalAlpha*=Math.min(1,a);fn();c.restore();
    }
    function disc(f,x,y,r,b=r){
      c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,b,0,0,tau);c.fill();
    }
    function poly(f,...v){
      c.fillStyle=f;c.beginPath();
      for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);
      c.fill();
    }
    function line(f,n,...v){
      c.beginPath();c.strokeStyle=f;c.lineWidth=n;
      for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);
      c.stroke();
    }
    function ring(x,y,r,f,n=1){
      c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=f;c.lineWidth=n;c.stroke();
    }
    function glow(x,y,r,f){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');disc(g,x,y,r);
    }
    function star(x,y,r){
      poly(cream,x,y-r*1.6,x+r*.16,y-r*.16,x+r,y,x+r*.16,y+r*.16,
        x,y+r*1.6,x-r*.16,y+r*.16,x-r,y,x-r*.16,y-r*.16);
    }
    function picture(x,y,width,height){
      if(!art?.naturalWidth)return;
      const z=Math.max(width/art.naturalWidth,height/art.naturalHeight);
      const sw=width/z,sh=height/z;
      c.drawImage(art,(art.naturalWidth-sw)*x,(art.naturalHeight-sh)*y,sw,sh,
        -width/2,-height/2,width,height);
    }
    function gate(x,y,r,focus){
      at(x,y,0,r/100,()=>{
        glow(0,0,172,brass+'70');
        disc(ink,0,0,105);
        c.save();c.beginPath();c.arc(0,0,98,0,tau);c.clip();
        // Centres of the galaxy, archway and garden on the album sleeve.
        const [u,v]=[[.22,.086],[.48,.398],[.45,.652]][focus];
        if(art?.naturalWidth){
          const z=(focus===0?620:800)+95*wave(t*.48)+9*bass;
          c.drawImage(art,-u*z,-v*z*1.5,z,z*1.5);
        }else glow(0,0,99,brass);
        c.restore();
        ring(0,0,99,cream,2);ring(0,0,106,brass);ring(0,0,118,brass+'99');
        at(0,0,t*.12,1,()=>{
          for(let j=0;j<48;j++){
            const a=j*tau/48,d=j%4?108:102;
            line(brass,j%4?1:2,d*cos(a),d*sin(a),114*cos(a),114*sin(a));
            if(!(j%12))star(118*cos(a),118*sin(a),4+5*shimmer);
          }
        });
      });
    }
    const cue=(a,b)=>ease((t-a)/(b-a));
    const hold=(a,b,d,e)=>cue(a,b)*(1-cue(d,e));
    const mix=(a,b,p)=>a+(b-a)*p;
    const silk='#df4352',blue='#45928e',skin='#ffce98';
    function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b);}
    function person(x,y,z,dir,phase,lady,reach=0,hang=0,customArm=false){
      at(x,y,0,z,()=>{
        c.scale(dir,1);
        const stride=sin(phase)*(1-reach), coat=lady?silk:blue;
        const bob=-Math.abs(stride)*2;
        for(const d of [-1,1]){
          const foot=d*13*stride+hang*9*sin(4*t+d),lift=Math.max(0,d*cos(phase))*6*(1-reach);
          line(ink,7,0,-34,foot*.6+4,-17,foot,-3-lift);
          line(lady?skin:ink,4,foot,-3-lift,foot+6,-2-lift);
        }
        at(0,bob,.04*stride,1,()=>{
          poly(coat,-11,-57,0,-63,10,-57,7,-42,14,-23,-17,-23,-8,-42);
          line(cream,1,0,-60,7,-42,14,-23);
          disc(skin,1,-69,9,11);poly(skin,8,-73,13,-68,8,-67);
          disc(ink,6,-71,1.3);
          if(lady){
            disc('#49182c',-5,-74,10,9);
            disc('#49182c',-13,-80,6);
            line(brass,2,-15,-76,-8,-81,1,-82,8,-77);
            disc(cream,-4,-66,2);
            poly(cream,-9,-59,6,-60,-14,-56,-35,-53+5*sin(5*t),-22,-59);
          }else{
            poly(ink,-10,-75,-7,-84,8,-84,11,-74);
            line(brass,2,-14,-75,16,-75);
          }
          if(!hang)line(coat,6,-6,-53,-10,-42,-7-stride*11,-29);
          const hx=mix(12+stride*9,31,reach),hy=-30-23*reach;
          if(!hang&&!customArm){
            line(coat,7,4,-54,hx*.52,hy-8,hx,hy);
            disc(skin,hx,hy,3);
          }
        });
      });
    }
    function memory(which,q){
      const open=ease(q/1.6)*(1-ease((q-5)/1.8));
      if(!open)return;
      const r=242*open;
      glow(0,-29,r*1.52,brass+'bb');
      c.save();c.beginPath();c.arc(0,-29,r,0,tau);c.clip();
      const sky=c.createLinearGradient(0,-215,0,156);
      sky.addColorStop(0,which?'#3e1735':'#2364b7');sky.addColorStop(1,which?'#e98d52':'#a2edff');
      box(sky,-260,-280,520,530);
      if(!which){
        disc('#fffbb9',64,-132,34);
        for(let i=0;i<10;i++){
          const x=-180+i*40;
          poly('#235577',x-70,16,x,-50-49*rand(i),x+80,16);
        }
        box('#227892',-250,12,500,220);
        for(let i=0;i<75;i++)box('#b0e6ea88',rand(i)*350-175+9*sin(i+t),16+139*rand(i+77),18,2);
        at(-36+6*q,43+4*sin(2*t),.04*sin(t*2),1,()=>{
          walker(-24,0,1.2,1,0,true,.8);
          poly('#853721',-135,-18,-71,-4,82,-4,126,-23,86,16,-81,16);
          line('#ffc371',4,-135,-18,-71,-4,82,-4,126,-23);
          line(ink,5,-45,-52,39,44);
          for(let j=0;j<7;j++)disc(cream,21+6*j,-58+8*j+4*sin(t*3+j),1.6);
        });
        for(let j=0;j<8;j++){
          const x=-182+frac(.21*q+j*.18)*364,y=-100+sin(j*3+t)*35+24*cos(j);
          const flap=sin(t*9+j)*13;
          disc('#242d52',x,y,9,4);disc(cream,x+7,y-4,4);
          poly('#deeaf9',x-7,y,x-17,y+flap,x+4,y);
          poly('#ffb15b',x+10,y-5,x+15,y-3,x+10,y-2);
        }
      }else{
        for(let j=-3;j<=3;j++){
          box(ink,57*j,-200,4,200);
          disc(cream,57*j,-102,11);glow(57*j,-102,40,'#ffb355aa');
        }
        person(-57,62,1.92,1,0,true,1,0,true);
        box('#401e2c',-250,14,500,210);box(brass,-250,14,500,8);
        box('#174045',10,-43,116,56);box(ink,31,-81,74,40);
        c.textAlign='center';c.font='20px monospace';c.fillStyle=cream;c.fillText('3:15',68,-54);
        for(let i=0;i<12;i++)disc(brass,29+i%4*24,-32+12*Math.floor(i/4),5);
        const x=8-59*ease((q-1)/2)+59*ease((q-3.5)/1.5);
        box(ink,x,-3,120,16);box(brass,x+7,2,18,4);
        line(silk,14,-49,-44,x-18,-18);line(skin,10,x-18,-18,x+7,-7);
        ring(x-3,-12,7,'#f3ffff',3);star(x-3,-17,5+15*wave(q*4));
      }
      c.restore();ring(0,-29,r,brass,4);ring(0,-29,r+6,cream);
    }
    function walker(x,y,size,dir,phase,hero,reach=0){
      at(x,y,0,size,()=>{
        c.scale(dir,1);
        const step=sin(phase)*(1-reach),bob=-2*Math.abs(step)-mid*1.8;
        const coat=hero?'#0c101c':stone,edge=hero?cream:brass;
        disc('#03051299',0,0,18,3);
        for(const side of [-1,1]){
          const dx=side*step*13,dy=-3-Math.max(0,side*cos(phase))*6*(1-reach);
          line(edge,7,0,-34+bob,dx*.6+3,-16,dx,dy);
          line(ink,5,-1,-34+bob,dx*.6+2,-16,dx-1,dy,dx+5,dy);
        }
        at(0,bob,.04*step,1,()=>{
          poly(edge,-10,-59,1,-65,11,-57,12,-23,-17,-24);
          poly(coat,-10,-58,0,-62,9,-57,10,-24,-17,-24);
          disc(edge,2,-69,8,10);disc(ink,0,-69,8,10);
          if(hero){
            poly(ink,-10,-75,-7,-84,8,-84,11,-74);
            line(brass,2,-14,-75,16,-75);
            poly('#e65538',7,-60,-8,-57,-31,-50-6*sin(phase),-9,-61);
          }
          const hx=13+10*step+26*reach,hy=-30-24*reach;
          line(edge,7,5,-54,hx*.5+4,hy-8,hx,hy);
          line(coat,5,4,-54,hx*.5+3,hy-8,hx-1,hy);
          if(hero){
            line(brass,1,hx,hy,hx,hy+8);
            glow(hx,hy+12,27+10*bass,brass+'aa');disc(cream,hx,hy+12,3,6);
          }
        });
      });
    }
    // A flight is drawn in screen space: the risers always climb, even
    // when the landings recede towards an apparently lower floor.
    function flight(x,y,X,Y,n,depth,breakAt=()=>0){
      const dx=(X-x)/n,dy=(Y-y)/n,side=Math.sign(dx),b=side*13;
      for(let i=0;i<n;i++){
        const a=x+i*dx,k=y+i*dy+breakAt(i),e=a+dx;
        poly(ink,a,k,e,k+dy,e,k+dy+depth,a,k+depth);
        poly(stone,a,k,e,k,e,k+depth*.32,a,k+depth*.32);
        poly(brass+'63',a,k,e,k,e,k+dy,a,k+dy);
        poly(stone,a,k,a-b,k-9,e-b,k-9,e,k);
        line(brass,1,a,k+depth,e,k+depth+dy);
        line(cream,1.8,a,k,e,k,e,k+dy);
        line(brass,1,a,k,a-b,k-9,e-b,k-9);
        if(depth>40){
          line(stone,2,a,k+12,a,k+depth-4);
          const cx=a+dx*.5;
          disc(stone,cx,k+depth*.58,Math.abs(dx)*.24,depth*.23);
          disc(ink,cx,k+depth*.62,Math.abs(dx)*.2,depth*.22);
          if(i%3===0)disc(brass,cx,k+depth*.54,1.5,4+treble*4);
        }
      }
    }
    function onFlight(a,b,p,hero,scale=1){
      const [x,y]=a,[X,Y]=b;
      walker(x+(X-x)*p,y+(Y-y)*p-3,scale,Math.sign(X-x),p*PI*14,hero);
    }
    const pts=[[-405,-8],[-23,-201],[398,-18],[18,195]];
    function ascent(crowd=true){
      for(let i=0;i<4;i++){
        const a=pts[i],b=pts[(i+1)%4];
        flight(...a,...b,17,86);
        if(!crowd)continue;
        for(let j=0;j<6;j++){
          const u=frac((j?-1:1)*t/24+(j===1 ? 1/3 : j===2 ? 1/6 : j/6))*4;
          if(Math.floor(u)!==i)continue;
          const p=frac(u);
          if(j>2)onFlight(b,a,1-p,false,.74);
          else person(mix(a[0],b[0],p),mix(a[1],b[1],p)-3,j?.86:1.28,
            Math.sign(b[0]-a[0])*(j?-1:1),u*14*PI,j!==1);
        }
      }
    }
    function trial(){
      const fall=cue(4,4.85),pull=cue(10,13),hang=fall-pull;
      const gap=cue(3.9,5)-cue(10,14);
      gate(352,-118,82,1);
      flight(-442,209,408,-63,34,81,i=>i>=16&&i<=23?gap*(550+rand(i)*340):0);
      const approach=cue(0,4),run=cue(4,8),away=cue(14,19);
      const x=-412+390*approach-74*pull+410*away;
      const y=70-.32*(x+22)+110*hang;
      const friend=-395+319*run-68*pull+399*away;
      const fy=74-.32*(friend+22);
      person(x,y,1.14,hang>.4?-1:1,approach*44+away*48,true,hang,hang);
      person(friend,fy,1.17,1,run*43+away*48,false,hold(7,8,10,13),0,hang>0);
      // Hands share an anchor throughout the pull up onto the surviving ledge.
      const grip=hold(4,4.85,12.5,13);
      if(grip){
        const hx=-43-78*pull,hy=80-32*pull;
        for(const d of [-1,1]){
          const tx=mix(x+16,hx+d*6,grip),ty=mix(y-35,hy,grip);
          line(silk,8,x+6*d,y-59,tx+8*d,(ty+y-59)/2,tx,ty);disc(skin,tx,ty,4);
        }
        const grab=hold(7,8,12.5,13);
        const tx=mix(friend+16,hx-6,grab),ty=mix(fy-37,hy,grab);
        line(blue,9,friend+4,fy-61,tx-6,ty-31,tx,ty);disc(skin,tx,ty,5);
        if(grab)glow(tx,ty,grab*(27+50*bass),cream+'bb');
      }
      for(let j=0;j<65;j++){
        const k=frac(t*.5+rand(j)),sx=-44+rand(j+84)*202;
        fade(gap*sin(PI*k),()=>star(sx,185-398*k,2+4*shimmer));
      }
    }
    function inversion(){
      at(0,0,PI*(cue(6,10)+cue(18,22)),1,()=>{
        gate(0,0,62,0);
        const p=wave(t*tau/24);
        flight(-480,282,445,8,37,62);
        const cross=hold(8,11,15,18);
        const x=mix(-456+795*p,348,cross),y=mix(272-235*p,-240,cross);
        at(x,y,PI*cross,1,()=>{
          c.scale(1,1-.34*hold(10.9,11.3,11.6,12.1));
          person(0,0,1.42,t<15?1:-1,p*89,true,cross);
        });
        at(0,0,PI,1,()=>{
          flight(-480,282,445,8,37,62);
          for(let k=0;k<8;k++){
            const x=-417+108*k,y=282-(x+480)*.296+76;
            line(brass+'77',1,x,y-18,x,y+76);
            star(x,y+76,5+5*shimmer);
          }
          at(-260,214,0,1.22,()=>{
            person(-21,4,1.08,1,0,true,.8+.2*sin(t*3));
            disc('#fffccf55',-21,-73,19,21);ring(-21,-73,19,cream,2);
            line(cream,4,-47,-86,4,-86);
            for(let j=0;j<6;j++)box(j%2?'#e1a34b':'#fed979',19+j*2,-j*10,66-j*4,10);
            disc(ink,48,3,7,3);
            for(let j=0;j<24;j++){
              const a=t*(1+rand(j))+j*6.2,b=50+38*rand(32+j);
              const x=45+b*cos(a),y=-51+sin(a*2)*(24+25*mid)-44*rand(j);
              disc(cream,x-2,y-3,3,1+3*wave(t*30+j));
              disc('#ffbb35',x,y,4,2.4);line(ink,1.5,x,y-2,x,y+2);
            }
          });
        });
      });
    }
    function duvet(){
      const meet=cue(12,17);
      at(0,0,0,.7+.41*meet,()=>{
        glow(0,0,330,'#ffc07988');
        box('#512038',-156,-142,312,281);
        for(const d of [-1,1]){
          line(brass,9,d*155,-151,d*155,142);disc(cream,d*155,-155,9);
          disc('#ece5ed',d*70,-76,73,53);
          at(d*(66-34*meet),-73+2*sin(2*t+d),0,1,()=>{
            c.scale(-d,1);
            disc(d<0?'#512038':ink,-6,-5,37,43);
            disc(skin,6,0,29,34);disc(skin,31,2,6,5);
            line(ink,3,12,-5,18,-2,24,-6);
            line(silk,2,18,14,24,17,29,14);
            disc(d<0?'#512038':ink,-12,-25,33,16);
          });
        }
        at(0,-36+4*sin(2*t)+3*mid,0,1,()=>{
          poly('#fffdf6',-172,4,-104,-16,0,10,93,-16,172,3,161,184,-163,184);
          for(let j=-3;j<=3;j++)poly('#dadce8',42*j,17,44*j+15,146,42*j-5,181);
          line('#e1cddc',7,-169,27,-104,9,0,32,93,9,169,26);
        });
      });
    }
    function orbit(){
      const shrink=hold(9,14,19,23);
      at(0,0,shrink*PI,1-.94*shrink,()=>machinery(t+shrink*12));
      fade(hold(12,14,19,21),duvet);
    }
    function machinery(t){
      gate(0,0,99,0);
      for(let j=0;j<3;j++){
        const r=174+j*102,sign=j%2?1:-1;
        ring(0,0,r,brass+'77');
        at(0,0,sign*t*(.14+j*.039)+j*2,1,()=>{
          for(let i=0;i<48;i++){
            const a=i*tau/48,b=a+.124,d=r+5*(i%8);
            poly(stone,d*cos(a),d*sin(a),d*cos(b),d*sin(b),(d+32)*cos(b),(d+32)*sin(b),(d+32)*cos(a),(d+32)*sin(a));
            line(brass,1.6,d*cos(a),d*sin(a),d*cos(b),d*sin(b),(d+32)*cos(b),(d+32)*sin(b));
          }
          for(let k=0;k<3;k++){
            const p=frac(t*.023+k/3);
            const tread=frac(p+.25)*48;
            at(0,0,tau*p,1,()=>walker(0,-r-5*(Math.floor(tread)%8),.94,1,p*PI*48,k===0));
          }
        });
      }
    }
    function redemption(){
      const meet=cue(0,6),contact=hold(5,6,9,10),returning=cue(10,14);
      const radius=84+68*meet+480*cue(7,11)-544*returning;
      gate(0,-65,radius,2);
      fade(returning,()=>gate(0,-65,radius,1));
      fade(hold(7,8,10,11),()=>{
        c.textAlign='center';c.fillStyle=cream;c.font='italic 53px Georgia';
        c.shadowBlur=14;c.shadowColor=ink;c.fillText('No such thing, baby.',0,160);
      });
      fade(1-cue(8,10),()=>{
        for(const d of [-1,1]){
          const end=404*(1-meet);
          flight(d*490,250,d*Math.max(.1,end),75+end*.357,21,75);
          const x=452-419*meet;
          person(d*x,72+x*.357,1.07,-d,meet*52,d<0,contact);
        }
        glow(0,27,135*contact+.1,brass+'bb');
      });
      fade(returning,()=>{
        ascent(false);
        const travel=cue(12,21);
        for(const d of [-1,1]){
          const turn=d<0?cue(20.8,21.5):cue(21.9,22.7);
          const p=d<0 ? .12+.61*travel : .88-.6*cue(12,22);
          const x=mix(18,398,p),y=mix(195,-18,p)-3;
          at(x,y,0,1,()=>{
            c.scale(Math.abs(1-2*turn),1);
            person(0,0,1.32,turn<.5?-d:d,(d<0?travel:cue(12,22))*12*PI,d<0,0);
          });
        }
      });
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    c.fillStyle=ink;c.fillRect(0,0,w,h);
    c.translate(w/2,h/2);c.scale(unit,unit);
    const focus=[.08,.38,.16,.03,.69][m];
    fade([.83,.48,.56,.45,.67][m],()=>picture(.5,focus+.05*wave(t*.21),W,H));
    glow(0,0,510,stone+'96');
    for(let i=0;i<260;i++){
      const v=rand(i+41),x=W*(frac(rand(i)+t*(.001+.005*v))-.5);
      const y=H*(frac(rand(i+523)-t*.006*v)-.5);
      if(i%11===0)star(x,y,1+6*wave(t*2+i)**6*shimmer);
      else disc(i%3?brass+'99':cream,x,y,.5+v*pulse);
    }
    const follow=m===0 ? .45*wave(t*tau/24)**2 : 0;
    const leg=frac(t/24)*4, i=Math.floor(leg);
    const aim=axis=>pts[i][axis]+(pts[(i+1)%4][axis]-pts[i][axis])*frac(leg);
    const z=1+.09*wave(t*.45)+bass*.021+1.22*follow+(m===3?.62*wave(t*.32):0);
    const rescue=m===1?hold(3,7,12,16):0;
    const turn=m===4?cue(15,22):0;
    at(-aim(0)*follow*1.65+158*rescue-475*turn,-(aim(1)-42)*follow*1.65-158*rescue-91*turn,
      .032*sin(t*.4),z+1.65*rescue+1.32*turn,()=>{
      if(m===0){
        gate(0,-4,88,1);
        fade(.34,()=>at(0,0,PI,1.67,ascent));
        ascent();
      }else if(m===1)trial();
      else if(m===2)inversion();
      else if(m===3)orbit();
      else redemption();
    });
    if(m===0){
      const q=t%12;
      if(q>4)memory(Math.floor(t/12)%2,q-4);
    }
    if(clock<1||clock>period-1){
      fade(1-Math.min(ease(clock),ease(period-clock)),()=>{
        c.fillStyle=ink;c.fillRect(-W/2,-H/2,W,H);picture(.5,focus,W,H);
      });
    }
    c.restore();
  }
  return {forms,recipes,draw};
})();
