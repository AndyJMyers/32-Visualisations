window.WingSuit = (() => {
  // Sky, haze, sun, shaded rock, rock, lit edge, valley, water, flight suit.
  const routes = [
    ['hanging','The Hanging Alps','#45378d','#ffb8ad','#fff6a1','#232557','#6c629e','#fff6ec','#98baff','#62f8ff','#ff495f'],
    ['keep','The Earl’s Labyrinth','#292345','#f49364','#ffeaab','#201b31','#65415a','#de9061','#362a39','#844657','#52f5e1'],
    ['chase','The Baron’s Men','#111532','#be4665','#ffbd87','#120f28','#472039','#883047','#241124','#d33445','#ffd54d'],
    ['alps','The White Silence','#21539d','#fce0c5','#fffbd9','#243658','#557ca3','#eafaff','#a4cbdf','#408abe','#ff4319'],
    ['mesa','Needle’s Eye','#661747','#ffac54','#ffed95','#481b34','#ad3e28','#ff9650','#e4733f','#ffd261','#1eedf4'],
    ['storm','Thunder in the Pines','#141837','#91b8be','#f5efff','#0d1729','#214350','#62958a','#193f44','#6ca9ad','#ffcd18'],
    ['polar','Aurora Narrows','#070629','#444a91','#a1fff1','#100e32','#343268','#82eee1','#423b8c','#15597a','#ff377c'],
    ['ember','Caldera Run','#210d2b','#df4a24','#ffc041','#140e20','#412036','#c84731','#291525','#ff7321','#adff47']
  ];
  const forms=[['tour','Into Thin Air'],...routes.map(([id,title])=>[id,title])];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const {sin,cos,abs,PI}=Math,tau=2*PI,ink='#090f22',white='#f3fcff';
  const frac=x=>x-Math.floor(x),cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x));
  const noise=Array.from({length:1024},(_,i)=>frac(sin(i*48.64+4)*7864.36));
  const rnd=i=>noise[i&1023];

  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const t=time*.001, chosen=routes.findIndex(([id])=>id===form);
    const tour=chosen<0, lap=Math.floor(t/32), s=t%32;
    const id=tour?lap%routes.length:chosen;
    const [route,,sky,haze,sun,shade,rock,rim,land,river,suit]=routes[id];
    const alpine=route==='alps',mesa=route==='mesa',storm=route==='storm',polar=route==='polar',lava=route==='ember';
    const hanging=route==='hanging',keep=route==='keep',chase=route==='chase';
    const rear=chase&&s>=13&&s<20, direction=rear?-1:1;
    const width=540*w/h, span=Math.max(width*.7+260,850);
    const dive=sin(PI*cl((s-7.6)/4.4)), open=ease((s-9.2)/2.2);
    const chute=ease((s-28.3)/1.25), pull=ease((s-26)/3);
    const speed=[17,19,32,22,25,23,20,27][id];
    const flight=Math.max(0,s-7.4);
    const distance=flight<3?flight*flight/6:flight-1.5;
    const travel=speed*(distance-.4*Math.max(0,s-28.3)*chute);
    const turn=travel*.045+id*1.1;
    const cockpit=chase||hanging?0:keep?ease(s-12)*(1-ease(s-22)):ease((s-16)/1.1)*(1-ease((s-20.7)/1.25));
    const overhead=(polar||mesa)?ease((s-21)/2)*(1-ease((s-25)/2)):0;
    const bank=(.27*sin(turn)+.125*sin(turn*1.83))*open*(1-pull)*direction*(keep?.63:1);
    const horizon=205-405*dive+54*pull+14*mid*open+34*cockpit-370*overhead;
    const height=5.1+23*(1-open)+2*cos(turn*.79)+8*pull;
    const breath=sin(t*3.1);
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
    function world(){
      rect(fade(-390,70,sky,haze),-span,-1100,span*2,2200);
      if(polar){
        for(let j=0;j<125;j++)oval(white,(rnd(j)-.5)*span*2,-rnd(j+15)*420,.4+rnd(j+18)*.9);
        for(let j=0;j<36;j++){
          const pts=[];
          for(let x=-span;x<=span;x+=17)pts.push(x,-137+68*sin(x*.008+t*.8)+28*sin(x*.022+j*.035+t*.4)+j*(1.9+bass));
          line(j<18?'#60ffbf38':'#a66cff25',3,...pts)
        }
      }
      const x=(mesa?-185:147)-75*sin(turn*.43),y=-100+24*cos(turn*.15);
      glow(x,y,196+53*bass,sun+'9c');
      oval(sun,x,y,polar?21:mesa?64:32);
      for(let j=0;j<19;j++){
        const X=(frac(rnd(j)+t*.004)-.5)*span*2,Y=-240+187*rnd(j+5);
        poly(storm?'#201a35ad':'#fff9ec2b',X-230,Y,X-35,Y-18,X+109,Y-11,X+161,Y)
      }
      for(let k=0;k<3;k++){
        for(let j=-9;j<=10;j++){
          const X=j*154+90*sin(turn*.32+k),Y=-18-(50+113*rnd(j+k*76))*(1-k*.26)+32*k;
          const base=135, snow=alpine||polar||hanging;
          poly(k===0?rock:k===1?shade:land,X-210,base,X-66,Y+68,X,Y,X+129,base);
          poly(k===0?rim:rock,X,Y,X+42,Y+89,X+25,Y+82,X+113,base,X+198,base);
          if(snow)poly(rim,X-63,Y+65,X,Y,X+62,Y+66,X+14,Y+35,X+7,Y+52,X-22,Y+34)
        }
        rect(fade(-245,-60,haze+'00',haze+(k?'39':'80')),-span,-245,span*2,433)
      }
      rect(fade(4,240,haze+'00',rock,shade),-span,4,span*2,1100);
      if(keep){
        for(let j=0;j<39;j++)tower((j-19)*44+70*sin(turn*.3),90,2+rnd(j)*3,j)
      }
      if(storm){
        const bolt=Math.pow(Math.max(0,cos(t*1.72)),115);
        if(bolt>.04){
          const X=sin(Math.round(t*1.72/tau)*63)*210;
          c.save();c.globalAlpha=bolt;glow(X,-121,360,'#d7eaffd0');
          line(white,4,X,-410,X-46,-206,X-11,-226,X-72,-97,X-20,-121,X-69,12);
          line(white,1.2,X-65,-104,X-128,-80,X-134,-51);c.restore()
        }
      }
    }
    function tower(x,y,f,j){
      if(abs(x)>span+5*f)return;
      c.save();c.translate(x,y);c.scale(f,f);
      const top=-20-18*rnd(j);
      rect(shade,-3,top,6,-top);rect(rock,-3,top,2,-top);
      for(let k=top+2;k<-1;k+=3.4){
        for(let d of [-1,1]){
          const X=d*1.28;
          poly(rnd(j+Math.floor(k)*d)>.56?sun:ink,X-.41,k+1.6,X-.41,k,X,k-.68,X+.41,k,X+.41,k+1.6)
        }
      }
      rect(rim,-3.6,top,7.2,.35);
      if(j%3){
        poly(ink,-3.7,top,0,top-12,3.7,top);poly(rock,-3.7,top,0,top-12,-1,top);
        line(ink,.16,0,top-11,0,top-16);
        poly('#ca2437',0,top-16,3,top-16+sin(t*5)*.4,6,top-15+sin(t*5+2)*.6,3,top-14,0,top-14)
      }else{
        for(let k=-3;k<=3;k+=1.5)rect(shade,k-.4,top-1.6,.9,1.6);
        oval(ink,0,top+3,2.55);oval(sun,0,top+3,2.15);
        line(shade,.27,-1,top+2,0,top+3,1.75*sin(t),top+3-1.75*cos(t))
      }
      c.restore()
    }
    function island(x,y,f,j){
      if(abs(x)>span+6*f)return;
      c.save();c.translate(x,y);c.scale(f,f);
      const peak=5+7*rnd(j);
      poly(shade,-5,0,5,0,3,5,1,7,0,12,-2,5);
      poly(rock,-5,0,0,1,0,12,-2,5);
      poly(rock,-5,0,.7,-peak,5,0);
      poly(rim,-3,-peak*.35,.7,-peak,3,-peak*.44,1,-peak*.58,0,-peak*.32,-.6,-peak*.54);
      poly('#bcf7ff',-5,0,-1,-1,5,0,0,1);
      const length=11+4*sin(j);
      rect(fade(0,length,river,'#a8ffff00'),-3,0,1.35,length);
      for(let k=0;k<8;k++)rect('#e4ffffa0',-3+k*.16,frac(t*.92+k*.27)*length,.07,1);
      c.restore()
    }
    function arch(x,y,f){
      c.save();c.translate(x,y);c.scale(f,f);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        poly(shade,0,-16,13,-16,13,0,8,0,8,-6,6,-9,0,-13);
        line(rim,.36,0,-13,6,-9,8,-6,8,0);
        for(let k=0;k<9;k++)rect(ink,.4+k*1.42,-17,.7,1);
        for(let k=0;k<6;k++)rect(sun,1+2*k,-15.3,.55,1.32);
        c.restore()
      }
      c.restore()
    }
    // Project successive cross sections of the valley, furthest first. The camera
    // follows the same bend as the terrain; only the stretch ahead moves sideways.
    function section(j){
      const z=Math.max(.6,direction*(j*3-travel)),f=455/z;
      const a=j*.135+id*1.1;
      const x=direction*(6*(sin(a)-sin(turn))+2*(sin(a*1.83)-sin(turn*1.83)))*f;
      const y=height*f;
      const R=(polar?15:lava?3.5+2.6*sin(a):2+.9*cos(a*.87))*f;
      const side=d=>{
        const seed=13*j+d*91;
        const radius=((polar?21:10)+3.2*cos(a*.8+d)+rnd(seed)*2+8*pull)*f;
        const cliff=mesa?16+Math.floor(rnd(Math.floor(j/6)+d)*3)*5:
          (polar?4:storm?6:11)+(polar?3:storm?4:9)*sin(a*.6+d)+rnd(seed+9)*5;
        return [x+d*radius,x+d*radius*(mesa?1.14:1.45+rnd(seed+5)*.8),y-cliff*f]
      };
      return {x,y,f,R,left:side(-1),right:side(1)}
    }
    function valley(){
      const near=Math.floor(travel/3);
      let far=section(near+direction*59);
      for(let k=58;k>=0;k--){
        const j=near+direction*k;
        const v=section(j),{x,y,f,R}=v;
        if(hanging){
          if(rnd(j+82)<.4){
            const d=rnd(j+43)>.5?1:-1;
            island(x+d*(8+17*rnd(j))*f,(height+10-26*rnd(j+9))*f,f*(.64+.81*rnd(j+73)),j)
          }
          far=v;continue
        }
        poly(land,far.left[0]-2,far.y-1,far.right[0]+2,far.y-1,v.right[0]+2,y+2,v.left[0]-2,y+2);
        poly(river,far.x-far.R,far.y-1,far.x+far.R,far.y-1,x+R,y+1,x-R,y+1);
        line(lava?'#ffde5c':rim,.3+f*.023,x-R*.78,y,far.x-far.R*.82,far.y);
        if(j%2===0)line('#ffffff65',.5+f*.017,x-R*.6,y,x+R*rnd(j),y);
        for(let d of [-1,1]){
          const [l,hx,hy]=d<0?v.left:v.right,[L,H,Y]=d<0?far.left:far.right;
          if(keep){
            poly(shade,l,y,L,far.y,L,far.y-14*far.f,l,y-14*f);
            if(j%2===0)tower(l,y,f,j+d);
            continue
          }
          const lit=rnd(j*3+d)>(d===1?.44:.78);
          poly(lit?rock:shade,L,far.y+1,H,Y,hx,hy,l,y+1);
          poly(lit?shade:rock,H,Y,hx,hy,l,y);
          const cap=(alpine?.12:.025)*(1+1.9*rnd(j+d));
          poly(rim,H,Y,hx,hy,l*cap+hx*(1-cap),hy+(y-hy)*cap);
          if(mesa)for(let k=1;k<5;k++){
            const r=k*.19;
            line(k%2?shade:rim,1+f*.04,H+(L-H)*r,Y+(far.y-Y)*r,hx+(l-hx)*r,hy+(y-hy)*r)
          }
          if(storm||alpine){
            const X=l-d*f*1.1,S=f*(1.3+2.6*rnd(j+d));
            if(abs(X)<span+S)for(let k=0;k<3;k++)poly(k===1?shade:ink,X-S*.25,y-k*S*.21,X,y-S*(.63+k*.21),X+S*.25,y-k*S*.21)
          }
          if(polar||lava){
            const X=polar?x+d*(6+7*rnd(j+d))*f:l-d*f*2;
            if(j%5===0){
              poly(rock,X-f,y,X-f*.44,y-6*f,X+f*.57,y-3*f,X+f,y);
              poly(rim,X-f,y,X-f*.44,y-6*f,X+f*.12,y-2*f)
            }
            if(lava&&j%4===0)glow(X,y,f*2.7,'#ff4328af')
          }
        }
        if(keep&&j%19===9&&!pull)arch(x,y,f);
        if(j%29===16 && !pull){
          const L=v.left[0],R=v.right[0],Y=y-10*f;
          if(mesa){
            poly(shade,L,Y-4*f,R,Y-4*f,R,y,R-3*f,Y+3*f,x,Y,L+3*f,Y+3*f,L,y);
            line(rim,f*.27,L,Y-4*f,R,Y-4*f)
          }else if(storm){
            line(ink,f*.42,L,Y,R,Y);
            for(let d of [-1,1]){
              const X=d<0?L:R;
              line(shade,f*.6,X,y,X,Y-6*f);
              line(ink,f*.08,X,Y-6*f,(X+x)/2,Y-2*f,x,Y-.5*f)
            }
          }else if(alpine){
            line(ink,.07*f,L,Y,R,Y);
            const X=x+5*f*sin(t*.7);
            line(ink,.12*f,X,Y,X,Y+f);rect('#c02825',X-f,Y+f,2*f,1.3*f);
            rect(ink,X-f*.9,Y+1.1*f,1.8*f,.56*f)
          }
        }
        far=v
      }
      rect(fade(-84,83,haze+'00',haze+'83',haze+'00'),-span,-84,span*2,167)
    }
    function helmet(front){
      oval(ink,0,0,34,36);
      oval(suit,0,-6,32,31);
      poly(white,-7,-37,1,-37,-11,-13,-18,-8);
      oval(ink,0,4,34,25);
      oval(fade(-18,24,sky,rim,shade),0,1,31,20);
      if(front){
        const blink=1-ease((s-4.25)/.29)+ease((s-4.69)/.19);
        const visor=rear?.44:ease((s-4.68)/.34);
        oval(ink,0,1,31,34);
        poly('#d7966b',-25,-14,-13,-23,19,-22,27,-10,23,17,11,32,-11,32,-23,17);
        poly('#ffdab7',-21,-16,16,-21,18,7,9,21,-8,26,-22,9);
        poly('#bc712f',-24,0,-15,14,0,17,16,12,24,-2,22,22,8,35,-7,35,-21,23);
        poly('#efb45e',-18,15,-9,24,2,33,-11,29);
        poly('#f4ba65',-26,-1,-28,-16,-15,-28,8,-31,25,-20,26,-3,17,-16,1,-10,6,-17,-17,-10);
        line('#fff0ad',2,-22,-13,-13,-22,7,-26);
        for(let d of [-1,1]){
          oval(white,11*d,0,6.8,3.2*blink);
          const pupil=11*d+(rear?3*sin(3*t):2*cos(3*s));
          oval('#1976ae',pupil,0,3.2,3.3*blink);oval(ink,pupil,0,1.65,2.4*blink);
          oval(white,pupil-1,-blink,.8,blink);
          line('#855028',2.4,d*4,-4,d*15,-7,d*20,-5);
          line('#c18141',3,d,13,d*12,16)
        }
        poly('#cb7958',0,-2,-4,9,3,10,5,7);
        line('#5c3029',1.6,-7,19,0,18+breath,7,19);
        if(visor>0){
          c.save();c.globalAlpha=.72*visor;
          oval(fade(-16,18,'#09284d','#4ac6df99','#18314d'),0,-14+14*visor,31,16);
          line(white,2,-23,-10,0,-15,19,-12);c.restore()
        }
        return
      }
      poly(ink,-31,-10,-15,-17,18,-17,31,-10,30,17,0,30,-30,17);
      poly('#efb655',-22,22,-9,31,11,31,23,20,15,37,8,32,-1,39,-4,32,-16,36);
      line(suit,4,-13,-4,0,9,13,-4);
      line('#c4f7ffbf',1.8,-23,-10,0,-16,16,-14);
      line(ink,7,-24,24,0,32,24,24)
    }
    function zip(){
      rect(fade(0,540,sky,haze,shade),-width/2,0,width,540);
      c.save();c.translate(0,154+5*breath);c.scale(3.55,3.55);
      poly(ink,-116,155,-87,58,-32,31,34,31,92,60,115,155);
      for(let d of [-1,1]){
        poly(suit,d*22,39,d*72,55,d*95,151,d*50,151);
        line('#353a50',11,d*31,45,d*61,138);
        line(white,2,d*41,46,d*74,138);
      }
      const y=114-76*ease((s-3.05)/1.14);
      for(let k=39;k<130;k+=2){
        const x=1+Math.max(0,y-k)*.25;
        for(let d of [-1,1])rect('#c7d7de',d*x-1,k,2,1.3)
      }
      helmet(true);
      const hand=1-ease((s-4.21)/.62),X=114*(1-hand);
      rect(white,-3,y,6,9);
      line('#24293b',24,88,124,70,y+40,X+5,y+6);
      oval(ink,X+8,y+7,15,12);line(suit,3,X+7,y+3,X+13,y+11);
      c.restore()
    }
    function approach(){
      const step=ease(s/3),away=ease((s-7.4)/.92);
      const edge=443-68*step+284*away;
      poly(shade,-span,edge-63,-146,edge-23,36,edge-10,187,edge+24,span,edge+49,span,650,-span,650);
      poly(rim,-span,edge-63,-146,edge-23,36,edge-10,187,edge+24,span,edge+49,span,edge+81,32,edge+2,-149,edge-11);
      for(let j=0;j<52;j++){
        const X=(rnd(j)-.5)*1030,Y=edge+51+93*rnd(j+35),r=5+23*rnd(j+37);
        poly(rock,X-r,Y,X,Y-r*.6,X+r,Y+3,X-r*.3,Y+9)
      }
      if(s>2.8&&s<5.12){zip();return}
      if(s>7.69)return;
      const walk=s<3?sin(9*s):0, crouch=ease((s-6.64)/.61);
      const z=1.5-.56*step;
      c.save();c.translate(-54*(1-step),edge+32-220*away);c.scale(z,z);
      oval('#06081287',0,0,65,11);
      for(let d of [-1,1]){
        const Y=walk*d*21;
        line(ink,25,11*d,-100+23*crouch,22*d,-49+Y*.6,21*d,Y);
        line(suit,6,22*d,-84,29*d,-37+Y);
        oval(ink,20*d,Y,17,9)
      }
      c.translate(0,-95+23*crouch+4*abs(walk)+2*breath);
      poly(suit,-46,-100,0,-124,46,-100,29,11,-29,11);
      for(let d of [-1,1]){
        const X=d*(55+26*crouch+80*away),Y=-18-d*walk*23-89*away;
        line(ink,21,36*d,-92,51*d,-57,X,Y);
        line(suit,12,36*d,-92,51*d,-57,X,Y);
        oval(ink,X,Y,11,14)
      }
      rect(ink,-27,-98,54,94);rect('#2d374a',-20,-89,40,56);
      line(white,3,-15,-79,0,-64,15,-79);
      c.translate(3*breath,-127+4*crouch);c.rotate(.14*sin(2*t));helmet(false);c.restore();
      if(s>5.2&&s<7.36){
        const a=sin((s-5.2)*PI/2.16);
        glow(38+30*a,edge-198-22*a,43*a,white+'60')
      }
    }
    function fly(){
      const lean=sin(turn)*open, X=-lean*Math.min(87,width*.19),Y=287+95*dive+43*open+11*breath-25*chute;
      const scale=Math.min(1,width/431)*(1.12-.49*dive-.33*open-.23*chute+.51*rear-.32*overhead);
      c.save();c.translate(X,Y);c.rotate(-bank*.56);c.scale(scale,scale);
      if(chute>0){
        const W=318*chute,H=388*chute;
        for(let j=-5;j<=5;j++){
          const x=j*W/5,y=-H+101*(j/5)**2;
          line(white,1.3,j*4,-18,x,y);
          if(j<5){
            const x1=(j+1)*W/5,y1=-H+101*((j+1)/5)**2;
            poly(j%3===0?white:suit,x,y,x1,y1,x1,y1-107*chute,x,y-107*chute);
            line(ink,2,x,y,x,y-107*chute)
          }
        }
      }
      const spread=open*(1-chute);
      for(let d of [-1,1]){
        c.save();c.scale(d,1);
        const X=57+127*spread,Y=23-55*spread+9*beat*spread-127*chute+d*bank*69;
        const foot=35+48*spread;
        if(spread>.3&&!rear){
          line('#ffffff60',2,X,Y,X+25,124,X+79,389);
          line('#ffffff4a',1,X-12,Y,X+18,146,X+63,380)
        }
        poly(ink,0,-65,X,Y,foot,128,0,97);
        poly(suit,14,-56,X-6,Y+4,foot-4,115,12,84);
        poly('#0c1a3388',25,-15,X-15,Y+6,44,74);
        line(white,5,27,-38,X-10,Y+4,foot,104);
        line(ink,14,24,-58,X,Y);
        line(suit,8,27,-58,X-8,Y);
        oval(ink,X,Y,10,8);
        line(ink,19,18,38,foot,122);oval(ink,foot,126,13,16);
        c.restore()
      }
      poly(ink,-38,-56,0,-84,38,-56,23,48,-23,48);
      rect('#28314a',-20,-49,40,77);
      line(white,4,-16,-31,0,-15,16,-31);line(suit,4,-16,-18,0,-2,16,-18);
      c.translate(0,-71);c.scale(rear?1.13:.79,rear?1.13:.79);helmet(rear);c.restore()
    }
    function pursuit(){
      const close=ease((s-9.6)/3)*(1-ease((s-24)/2.8));
      for(let j=0;j<3;j++){
        const d=j===0?-1:j===1?1:0;
        const escape=ease((s-22-j*.61)/2.3);
        const X=d*(Math.min(width*.32,244)+width*escape)+sin(t*1.8+j)*Math.min(width*.12,87);
        const Y=rear?151+39*sin(t*2+j)+d*d*40:
          d===0?550+26*cos(t*2)-630*escape:515+70*cos(t*2+j)-close*115+ease((s-21)/3)*d*120;
        const size=Math.min(1,width/480)*(rear?.41+.17*sin(t*2+j):.82+.27*cos(t+j))*close;
        if(size<.02)continue;
        c.save();c.translate(X,Y);c.rotate(.42*sin(t*2+j));c.scale(size,size);
        for(const side of [-1,1]){
          c.save();c.scale(side,1);
          line('#e7494580',5,131,-36,172,rear?-280:300);
          poly(ink,0,-50,134,-42,89,13,87,-3,52,55,47,37,21,98,0,66);
          poly('#881530',16,-37,116,-35,31,-8);
          line('#fc3446',3,20,-42,133,-40);
          c.restore()
        }
        oval(ink,0,-49,29,31);
        line('#ff5652',5,-20,-54,0,-47,20,-54);
        glow(0,-50,26+11*bass,'#ff080980');
        c.restore()
      }
    }
    const beat=sin(t*6.7);
    function air(){
      const force=storm?1:.42;
      for(let j=0;j<100;j++){
        const a=tau*rnd(j),p=frac(t*(.67+rnd(j+9))+.618*j);
        if(s>7.6&&j<55){
          const x=cos(a)*width*p,y=sin(a)*540*p;
          const len=.9-.17*treble;
          line('#ffffff54',.55+treble, x,251+y,x*len,251+y*len)
        }
        const X=(frac(rnd(j)+t*.03)-.5)*width,Y=540*frac(rnd(j+9)+t*force);
        if(storm)line('#c9f1ff88',1.2,X,Y,X-8,Y+26);
        if(alpine||hanging)oval('#ffffffba',X,Y,1.1+treble);
        if(lava)line('#ffbf43',1+mid,X,540-Y,X+2,550-Y)
      }
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    c.scale(h/540,h/540);c.translate(width/2,0);
    c.save();c.translate(0,horizon);c.rotate(bank);
    world();valley();c.restore();
    if(s<8.4)approach();
    if(chase&&rear)pursuit();
    if(s>=7.69&&cockpit<1){
      c.save();c.translate(0,cockpit*310);fly();c.restore()
    }
    if(cockpit>0){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        const y=540-137*cockpit+27*d*bank+5*breath;
        poly(ink,width*.18,540,width*.46,y,width*.53,y+19,width*.53,540);
        poly(suit,width*.22,540,width*.46,y+8,width*.53,y+31,width*.53,540);
        line(white,3,width*.31,540,width*.48,y+31);
        c.restore()
      }
    }
    if(chase&&!rear)pursuit();
    air();
    const shadeEdge=c.createRadialGradient(0,260,134,0,260,Math.hypot(width/2,280));
    shadeEdge.addColorStop(0,'#06112300');shadeEdge.addColorStop(1,'#06112383');
    rect(shadeEdge,-width/2,0,width,540);
    const cut=Math.min(lap?ease(s/.57):1,ease((32-s)/1.2),ease(abs(s-2.8)/.23),ease(abs(s-5.12)/.23));
    if(cut<1)rect('rgba(5,9,20,'+(1-cut)+')',-width/2,0,width,540);
    c.restore()
  }
  return {forms,recipes,draw}
})();
