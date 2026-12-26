window.ShedSkin = (() => {
  const forms=[
    ['veil','Between Skins'],['silk','The Quick Change'],['alias','A Different Walk'],
    ['serpent','The Silver Casting'],['dragon','Emerald Armour'],['wings','Imago']
  ];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const {sin,cos,PI}=Math, ink='#090914',gold='#e4b776',ivory='#fff0c8';
  const frac=x=>x-Math.floor(x),rnd=n=>frac(5347*sin(73*n+1));
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const art={}, paths=new Map();
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const m=Math.max(0,forms.findIndex(([id])=>form===id));
    const t=time/1000,unit=Math.min(w/860,h/650),W=w/unit,H=h/unit;
    const cycle=[24,18,24,16,16,18][m],s=t%cycle;
    const cue=(a,b)=>ease((s-a)/(b-a));
    const color=['#704326','#852655','#143563','#214852','#105542','#472969'][m];
    function at(x,y,r,z,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore()
    }
    function fade(a,fn){
      if(a<=0)return;
      c.save();c.globalAlpha*=Math.min(1,a);fn();c.restore()
    }
    function oval(f,x,y,a,b=a){
      c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=f;c.fill()
    }
    function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b)}
    function line(f,n,...v){
      c.beginPath();c.lineWidth=n;c.strokeStyle=f;
      for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);
      c.stroke()
    }
    function path(f,d,n){
      if(!paths.has(d))paths.set(d,new Path2D(d));
      if(n){c.strokeStyle=f;c.lineWidth=n;c.stroke(paths.get(d))}
      else {c.fillStyle=f;c.fill(paths.get(d))}
    }
    function star(x,y,r){
      at(x,y,t*.32,r,()=>path(ivory,'M0 -1Q0 0 .76 0Q0 0 0 1Q0 0 -.76 0Q0 0 0 -1'))
    }
    function glow(x,y,r,f){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(g,x,y,r)
    }
    function image(key){
      if(!art[key]&&typeof Image!=='undefined'){
        const im=art[key]=new Image();im.src='shed-'+key+'.png'
      }
      return art[key]?.naturalWidth?art[key]:null
    }
    function veil(){
      const im=image('panels');
      if(!im)return;
      const focus=Math.floor(s/6),p=frac(s/6),zoom=ease(p*3)-ease((p-.69)*3.23);
      const size=Math.min(W/1550,H/1030);
      // Track one of the four panels as it steps out of the folding screen.
      const centre=(focus-1.5)*378;
      const z=size+(Math.min(W/530,H/610)-size)*zoom;
      at(-centre*z*zoom,zoom*(191-135*p),0,z,()=>{
        c.drawImage(im,-768,-512,1536,1024);
        for(let j=0;j<4;j++){
          const x=(j-1.5)*378;
          if(j!==focus)box('#120c09a8',x-185,-498,370,884);
          else{
            c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(x-185,-497,370,880);
            for(let k=0;k<32;k++){
              const v=frac(k*.062+t*.14);
              star(x+83*sin(v*8+k*.1),240-684*v,(1+treble*7)*sin(PI*v));
            }
          }
        }
      });
      const draw=ease(p*4);
      for(let j=0;j<22;j++){
        const x=W*(draw-.5)+j*9-119;
        c.beginPath();c.moveTo(x,-H/2);
        c.bezierCurveTo(x-150,0,x+130*sin(t+j*.07),75,x,H/2);
        c.strokeStyle='#ffdc9030';c.lineWidth=8;c.stroke()
      }
    }
    function model(k,phase){
      const skin=['#ffc69e','#ad6250','#f6bd92'][k],cloth=['#e0274b','#38e1cf','#ffcb63'][k];
      const sway=sin(phase),turn=cos(phase);
      for(const d of [-1,1]){
        const x=d*(15+26*sway),y=239-15*Math.max(0,d*turn);
        line(skin,24,d*19,25,x*.6,134,x,y-4);
        line(ink,17,x*.6,145,x,y);
        line(cloth,10,x,y,x+25,y+8);line(cloth,4,x,y,x-5,y+18)
      }
      at(0,0,.05*sway,1,()=>{
        const hair=['#201125','#110f22','#db7847'][k];
        oval(hair,-6,-189,41,53);
        if(k===1)oval(hair,-17,-231,34);
        if(k===2)oval(hair,-31,-149,36,68);
        line(skin,26,0,-169,0,-121);
        for(const d of [-1,1]){
          line(skin,17,0,-124,d*48,-122,d*(78+21*turn),-56,d*41,-23+16*sway);
          line(ink,18,d*(74+18*turn),-48,d*41,-23+16*sway);
        }
        at(0,-192,.16*sway,1,()=>{
          oval(skin,0,0,29,39);path(hair,'M-31 6Q-44 -52 6 -44Q37 -40 30 -9L15 -26Q9 -12 -31 6');
          for(const d of [-1,1]){
            line(ink,3,d*7,-1,d*16,-3,d*23,-6);
            oval(ink,d*14,0,3,4*(1-Math.pow(.5+.5*cos(t*2),35)));
            oval(gold,d*30,14,4,10);star(d*30,19,4+treble*6)
          }
          oval('#ac0d37',2,19,10-3*mid,4+3*mid)
        });
        path(cloth,[
          'M-44 -119Q-22 -140 0 -106Q24 -141 44 -119Q16 -67 28 -32Q66 9 44 66L122 248L-13 238L5 22L-41 142Q-72 6 -28 -32Q-16 -66 -44 -119',
          'M-51 -125L-15 -134L29 -86L44 -112L27 -37Q53 0 54 74L-60 61Q-52 2 -29 -36Z',
          'M-16 -158L-48 -108L-24 -44Q-49 -1 -131 106Q0 158 130 106L25 -44L45 -110L15 -157L0 -80Z'
        ][k]);
        path('#fff3cd6b','M-30 -113Q-9 -78 -20 -27L-37 47L-9 12L4 -57Z');
        line(gold,6,-25,-38,26,-38);
        for(let j=0;j<27;j++)star(51*sin(j*2.7),-20+j*3,1+treble*3);
      })
    }
    function runway(){
      for(let j=-4;j<=4;j++){
        line('#f4ba8944',2,j*76,-390,j*195,370);
        glow(j*153,250,120,'#ffb64955');
      }
      const p=frac(s/6),k=Math.floor(s/6);
      for(const side of [-1,1])at(side*277,-45,side*.08,.69,()=>fade(.44,()=>model((k+(side===1?1:2))%3,t*2+side)));
      const phase=t*3.1+.08*bass,peel=ease((p-.64)/.36);
      at(0,4*sin(phase),0,1.04+.06*sin(s*PI/3)+.02*bass,()=>{
        model(k,phase);
        if(peel){
          const y=-300+600*peel;
          c.save();c.beginPath();c.rect(-220,-340,440,y+340);c.clip();model((k+1)%3,phase);c.restore();
          for(let j=0;j<26;j++){
            const x=sin(j*3)*100+peel*230*cos(j);
            oval(j%2?gold:ivory,x,y+17*sin(j+t*5),2,7+mid*9)
          }
          line(gold,2,-105,y,105,y);
        }
      })
    }
    function transport(k,q){
      if(k<2){
        const body=k?'#c32939':'#e2ddcc';
        path(body,k?'M-212 7L-165 -28L-66 -66H44L137 -23L209 -9L199 29H-209Z':
          'M-215 29V-19L-99 -30L-52 -86H58L119 -22L205 -9V29Z');
        path(ink,k?'M-123 -28L-62 -60H37L109 -27Z':'M-83 -29L-48 -79H55L104 -27Z');
        line(body,5,-12,-28,-14,-61);
        line(gold,4,-202,14,202,14);glow(201,0,49,'#fff093c0');
        for(const d of [-1,1])at(d*136,24,q*17,1,()=>{
          oval(ink,0,0,38);oval('#938481',0,0,24);
          for(let j=0;j<6;j++)line(ink,3,0,0,21*sin(j*PI/3),21*cos(j*PI/3))
        });
      }else{
        path('#271b32','M-60 4L-152 -115L-91 -105L51 3Z');
        path('#eddcc5','M-243 -16L-270 -86L-235 -86L-176 -29L151 -29Q290 15 137 30L-191 13Z');
        path('#ac3239','M-200 -7H199L184 2H-186ZM-257 -72H-226L-189 -28H-240Z');
        for(let j=-6;j<=5;j++)oval(ink,j*24,-16,5,6);
        path('#8799aa','M-41 4L-162 104H-95L84 5Z');
        star(-142,102,12+12*treble)
      }
    }
    function alias(){
      const k=Math.floor(s/8),q=s%8,step=q*[4.6,7,3][k],stride=sin(step);
      for(let j=0;j<27;j++){
        const x=frac(j/27-s*.035)*W-W/2,y=-234+222*rnd(j);
        box('#0e172c',x,y,W/27+2,500);
        for(let n=0;n<8;n++)box(rnd(j+n)>.55?gold:'#395675',x+9,y+13+25*n,8,12)
      }
      box('#12101d',-W/2,125,W,500);
      for(let j=0;j<16;j++)box('#c8997866',frac(j/16-s*.24)*W-W/2,227,W/29,5);
      const leave=ease((q-5.3)/2.7),arrive=ease((q-2.5)/2.4);
      at(128-(1-arrive)*(W+530)+leave*(W+500),86-(k===2?leave*490:0),k===2?-.4*leave:0,1,()=>transport(k,q));
      const x=-W*.53+(W*.53+114)*ease(q/5.5),board=ease((q-4.85)/.57);
      fade(1-board,()=>at(x,145-7*Math.abs(stride)-31*board,[.08,.29,-.13][k],1.28-board*.92,()=>{
        const coat=['#b89665','#191427','#4c7a67'][k];
        for(const d of [-1,1]){
          const a=d*stride*[39,65,21][k];
          line(ink,17,d*11,-89,a*.7+11,-41,a,0,a+16,0);
          line(coat,13,0,-155,-a*.5,-108,-a,-91-Math.abs(a)*.5)
        }
        path(coat,'M-32 -160L0 -176L35 -160L27 -114L43 -64H-41Z');
        line(gold,3,-26,-109,24,-109);
        oval('#da8c62',4,-189,22,30);
        oval(ink,17,-191,11,6);
        if(!k){box(ink,-20,-229,42,23);box(ink,-37,-207,77,5)}
        if(k===1){oval('#ddd2b8',-2,-213,24,11);oval(ink,15,-174,10,3)}
        if(k===2){oval('#332434',-7,-198,17,27);line(gold,4,-12,-209,4,-223,24,-210);line(ink,4,9,-179,36,-168)}
      }));
      for(let j=0;j<5;j++)box(ink,frac(j/5-s*.18)*W-W/2,-H/2,8,H)
    }
    function reptile(lizard){
      const im=image('moon');
      if(!lizard&&im)fade(.76,()=>{
        const a=Math.max(W,H*.76)*(1+.12*cue(0,16));
        c.drawImage(im,-a*.5,-H*.5-a*(.04+.56*cue(0,16)),a,a*1.5)
      });
      if(lizard){
        for(let j=0;j<57;j++)at((rnd(j)-.5)*W,(rnd(j+27)-.5)*H,j+.12*sin(t+j),.4+rnd(j+1),()=>{
          path(j%2?'#16433c':'#052426','M0 0Q-48 -61 14 -143Q67 -44 0 0');
          line('#ffffff26',1,0,0,14,-133);
        })
      }
      const shed=cue(3,12);
      const left=-454+72*cue(0,3)+428*shed+(W*.5+80)*cue(12,16);
      function body(old){
        const x=old?-382:left;
        const phase=old?3:s;
        const head=x+432;
        const y=u=>lizard?47*sin(u*.008+phase*2)*(1-u/480):130*sin((x+u)*.013+1.6-.42*phase);
        const scale=u=>Math.max(1,lizard?8+68*ease((u-188)/145)-42*ease((u-340)/76):4+32*ease(u/165)+3*bass);
        if(lizard)for(const d of [-1,1])for(const u of [265,355]){
          const a=sin(phase*5+d*1.6+u*.035);
          const f=old?'#e7d8b8':'#39ad87';
          const X=x+u+37*a,Y=y(u)+d*114;
          line(f,19,x+u,y(u),x+u-41,y(u)+d*77,X,Y);
          for(let j=-2;j<=2;j++)line(f,4,X,Y,X+10+j*10,Y+d*(27-j*j*3))
        }
        for(let u=0;u<=420;u+=6){
          const a=x+u,b=y(u),r=scale(u);
          oval(old?'#c5af88':ink,a,b,r+2);
          oval(old?'#53453a':lizard?'#2d987e':'#564778',a,b,r);
          for(let j=-2;j<=2;j++){
            const wide=r*(1-j*j*.12);
            oval(old?'#f7d8ae':j%2?gold:lizard?'#74e6a3':'#d99ce0',a,b+r*j*.34,3,wide*.16);
            oval(old?'#53453a':lizard?'#09594d':'#3e2b63',a,b+r*j*.34,2,wide*.12);
          }
          if(lizard&&u>210)line(old?ivory:gold,5,a,b-r+3,a-10,b-r-14*rnd(u));
        }
        at(head,y(420),Math.atan((y(420)-y(408))/12)*.68,1,()=>{
          path(old?'#dbbd8a':lizard?'#66c484':'#9367aa','M-30 -30Q17 -68 67 -11L73 11Q46 40 -27 28Z');
          line(ink,3,14,14,68,9);
          if(!old){
            oval(gold,12,-16,13,12);oval(ink,12,-16,3,12);star(17,-22,4+treble*5);
            const reach=57*Math.pow(.5+.5*sin(t*6),3);
            for(const d of [-1,1])line('#fc4969',3,69,9,71+reach,9+4*sin(t*23),72+1.3*reach,9+d*reach*.17)
          }
        })
      }
      fade(.66*cue(3,5)*(1-cue(11,15)),()=>{
        c.beginPath();c.rect(-W/2,-H/2,W/2+68,H);c.clip();body(true);
      });
      body(false);
      for(let j=0;j<84;j++){
        const p=frac(t*.5+rnd(j));
        fade(cue(3,5)*(1-cue(11,14))*sin(p*PI),()=>at(48-p*205,55*sin(j)+p*176,p*9,1,()=>oval(ivory,0,0,4,10)));
      }
    }
    function imago(){
      const grow=cue(4,7),open=cue(8,12),fly=cue(13,18);
      const crawl=-370+370*cue(0,4);
      line('#96ba68',9,-610,-147,0,-120,570,-202);
      for(let j=-5;j<=5;j++)at(j*88,-121-Math.abs(j)*8,j*.31,1,()=>path('#47743c','M0 0Q-73 -55 0 -95Q48 -43 0 0'));
      fade(1-grow,()=>{
        for(let j=0;j<13;j++){
          const x=crawl+j*11-132,y=-146+x*.049-13*sin(j*.44-t*7);
          oval(j%2?gold:'#77be40',x,y,14);if(j===12)oval(ink,x+7,y-4,4);
        }
      });
      fade(grow,()=>{
        for(const d of [-1,1])at(0,-120,-d*open*.65,1,()=>{
          c.scale(d,1);
          path('#6a5938','M0 0Q88 83 0 194Z');
          for(let j=1;j<10;j++)line(gold,3,0,j*18,39*sin(j*.3),j*18-9)
        })
      });
      at(330*fly*sin(t*2),28+open*85-fly*(H*.5+340),fly*.3*sin(t*3),.02+open*(.94+.08*bass),()=>{
        for(const d of [-1,1])at(0,0,0,1,()=>{
          c.scale(d*(1-.63*open*(.5+.5*cos(t*5+mid))),1);
          path('#16132a','M0 0Q93 -171 303 -187Q286 3 138 9Q257 146 86 180Q26 150 0 0');
          for(let j=0;j<8;j++){
            const a=j<5?-1:1;
            at(18,0,a*(.19+(j%5)*.24),1,()=>{
              const r=j<5?123-10*Math.abs(j-2):77;
              oval(j%2?'#fb9257':'#4cbfd6',r+9,0,r,13+j%3);
              oval(gold,r*1.63,0,7);star(r*1.72,0,5+8*treble);
            });
          }
          oval(ink,108,98,38);oval('#b05df9',108,98,30);oval(ink,106,98,19);oval(ivory,101,93,7);
          line(gold,3,0,-55,19,-91,42,-101)
        });
        oval(ink,0,0,13,84);oval(gold,0,-69,10);
      })
    }
    c.save();c.lineCap='round';c.lineJoin='round';
    c.translate(w/2,h/2);c.scale(unit,unit);
    box(ink,-W/2,-H/2,W,H);glow(0,0,Math.max(600,H*.6),color);
    fade(Math.min(cue(0,.5),1-cue(cycle-.5,cycle)),()=>{
      if(m===0)veil();
      else if(m===1)runway();
      else if(m===2)alias();
      else if(m===3||m===4)reptile(m===4);
      else imago();
    });
    for(let j=0;j<113;j++){
      const p=frac(t*.068+rnd(j));
      fade(.58*sin(p*PI),()=>star(W*(rnd(j+317)-.5)+22*cos(t+j),H*(.5-p),1+treble*7+rnd(j)*3))
    }
    c.restore()
  }
  return {forms,recipes,draw}
})();
