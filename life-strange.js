window.StrangeLife = (() => {
  const forms = [['study','The Carbon Gentleman'],['sphinx',"Cha'at • The Riddle"],['raven','Codex • The Clockmaker'],['song','Suno • The Display'],['letter','The Simple Pronoun'],['street','Meanwhile, Outside']];
  const recipes = forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const {sin,cos,PI}=Math, tau=2*PI, ink='#100e24', gold='#efad51', pearl='#fff1bc', jade='#37e6ca', pink='#ff4667';
  const frac=x=>x-Math.floor(x), rand=i=>frac(7124*sin(14*i+43));
  const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
  const paths=new Map();
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    const t=time/1000, scene=Math.max(0,forms.findIndex(([id])=>id===form));
    const scale=Math.min(w/900,h/630), W=w/scale,H=h/scale;
    const pulse=.5+.5*sin(t*2), beat=bass*.75+.25*pulse, twinkle=.3+treble;
    function at(x,y,r,z,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore();
    }
    function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b)}
    function oval(f,x,y,a,b=a){
      c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();
    }
    function line(f,n,...v){
      c.strokeStyle=f;c.lineWidth=n;c.beginPath();
      for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);
      c.stroke()
    }
    function path(f,d,n){
      if(!paths.has(d))paths.set(d,new Path2D(d));
      if(n){c.lineWidth=n;c.strokeStyle=f;c.stroke(paths.get(d))}
      else{c.fillStyle=f;c.fill(paths.get(d))}
    }
    function ring(f,x,y,r,n=1){
      c.strokeStyle=f;c.lineWidth=n;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
    }
    function wash(a,b,y=-H/2,end=H/2){
      const g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g
    }
    function glow(f,x,y,r){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(g,x,y,r)
    }
    function spark(x,y,z,f=pearl){
      at(x,y,t*.24,z,()=>path(f,'M0 -1Q0 0 .7 0Q0 0 0 1Q0 0 -.7 0Q0 0 0 -1'))
    }
    function eye(x,y,r){
      const open=1-Math.pow(Math.max(0,cos(t*1.65+x)),100);
      oval(ink,x,y,r+3,r*.82);oval(pearl,x,y,r,.74*r*open);
      oval('#128882',x+sin(t)*r*.24,y,r*.54,r*.68*open);
      oval(ink,x+sin(t)*r*.24,y,r*.26,r*.61*open);oval('white',x-1,y-r*.25,1.9,1.9*open)
    }
    function sphinx(){
      const nod=sin(t*1.6)*.07+beat*.06;
      path(gold,'M-41 64Q-156 112 -114 21Q-91 -12 -102 24Q-134 103 -42 50Z');
      path('#bc572b','M-84 78Q-108 4 -14 5L35 -11L53 64L87 77Z');
      for(const x of [-21,18])at(x,0,0,1,()=>{
        path('#ffc568','M-9 5L-7 78H52Q58 60 17 58L14 0Z');
        for(let i=0;i<4;i++)line('#a94e37',2,27+i*6,76,25+i*6,70)
      });
      at(0,-37+3*sin(t),nod,1,()=>{
        path('#182443','M-82 89L-61 -40Q-11 -105 59 -46L78 86L40 67L0 93L-40 65Z');
        for(const d of [-1,1])for(let i=0;i<10;i++)line(i%2?jade:gold,5,d*(58+i*1.8),-25+i*11,d*36,-33+i*11);
        path('#aa462f','M-44 -29Q-57 23 0 53Q53 28 44 -34Z');
        path('#f5a159','M-38 -28L39 -28Q42 29 1 50L-4 18L-12 11L-3 -18Z');
        for(const d of [-1,1]){
          line(ink,4,d*10,-6,d*28,-11,d*45,-20);eye(d*21,-6,9)
        }
        line('#6e2030',3,-10,25,1,27,11,23-mid*6);
        line(gold,8,-53,-31,0,-23,53,-31);
        oval(gold,0,-38,17);oval('#b52342',0,-38,12);spark(0,-38,6+beat*10)
      })
    }
    function gear(x,y,r,s){
      at(x,y,t*s,r,()=>{
        for(let i=0;i<16;i++)at(0,0,i*tau/16,1,()=>{
          box(gold,-.086,-1,.172,.2);if(!(i%2))box('#bc7636',-.05,-.86,.1,.79)
        });
        ring(gold,0,0,.81,.13);ring(pearl,0,0,.75,.02);oval(gold,0,0,.21);oval(ink,0,0,.12)
      })
    }
    function raven(){
      const flap=.42+.31*sin(3*t)+beat*.37;
      line(gold,5,-11,32,-21,77,-4,77,8,35,13,77,30,77);
      path(ink,'M-18 -60Q-99 -5 -126 89L-49 57Q42 65 29 -41Z');
      at(-13,-12,flap,1,()=>{
        for(let i=0;i<10;i++)at(0,0,-.8+i*.153,1-i*.035,()=>{
          path(wash('#94e7ff','#132446',-33,13),'M0 0Q-75 -48 -159 6Q-75 29 0 0');
          line('#7bdae8',1,0,0,-143,6)
        })
      });
      gear(-19,12,29,.7);
      at(6,-55,.14*sin(2*t)+mid*.12,1,()=>{
        path('#191734','M-50 24Q-48 -61 26 -32L44 0L17 39Z');
        path('#86b9ce','M-44 -9Q-14 -59 30 -28L11 -17Z');
        path(gold,'M24 -26Q79 -22 91 5L23 -2Z');
        at(28,0,mid*.31,1,()=>path('#b47235','M0 0L57 7L-8 12Z'));
        ring(gold,7,-9,16,3);eye(7,-9,10);glow('#42eaff77',7,-9,24+20*beat)
      })
    }
    function suno(){
      for(let j=-10;j<=10;j++){
        const a=j*(.128+.022*beat)+.035*sin(t*3+j*.52);
        at(0,37,a,1-.043*Math.abs(j)+mid*.13,()=>{
          const f=[pink,gold,jade,'#ab76fe'][Math.abs(j)%4];
          path(f,'M0 0Q-33 -177 0 -207Q35 -171 0 0');
          line(ink,2,0,0,0,-175);
          oval(ink,0,-166,10,21);oval(f,0,-170,6,14);oval(pearl,0,-172,3,7+treble*4)
        })
      }
      path('#162742','M-44 17Q-27 -17 0 -60Q60 -5 25 72Q-8 112 -44 17');
      for(let i=0;i<7;i++)oval(i%2?jade:'#087889',-13+i,10+i*8,23-i*2,9);
      at(1,-38,sin(t*3)*.14,1,()=>{
        oval('#035e69',0,0,29);eye(-9,-5,9);
        path(gold,'M-26 -6L-66 7L-26 4');
        at(-24,4,-.37*mid,1,()=>path(pink,'M0 0L-39 6L0 10'));
        for(let j=-1;j<2;j++){line(gold,2,4,-22,13+j*15,-53);oval(pink,13+j*15,-53,6)}
      })
    }
    function gentleman(){
      path('#261b30','M-170 300L-140 90Q-133 24 -41 22L37 39L94 288Z');
      for(let i=0;i<12;i++)line('#72424d',2,-134+i*10,89,-153+i*12,275);
      path('#bb6837','M-91 29L-20 142L19 44L-33 10Z');
      at(-27,-41,.06*sin(t*2)-.08*beat,1,()=>{
        path('#d78355','M-65 -43Q-3 -113 44 -62L54 -13L76 9L55 13L50 57Q1 87 -42 49Z');
        path('#b6a49a','M-55 14Q-111 -111 29 -86L48 -66Q-34 -73 -27 -1Z');
        oval('#e89c6c',-28,6,14,20);eye(32,-14,8);
        ring(gold,31,-12,21,3);line(gold,3,10,-16,-36,-13);
        path(pearl,'M12 43Q16 12 49 16Q63 16 69 36Q43 24 12 43');
        at(52,36,.07*sin(2*t),1,()=>{
          line(ink,7,0,0,55,26,87,27);oval('#853429',86,19,21,22);
          oval(gold,86,3,23,8);oval('#ff6643',86,3,19,6);
          for(let j=0;j<20;j++){const v=frac(t*.23+j/20);oval('#fbe0bf16',86+v*39*sin(t-6*v),-165*v,3+19*v)}
        })
      });
      line('#774052',44,-95,93,-49,165,78,149);oval('#d78355',85,145,27,14)
    }
    function glass(x,y,z,fill){
      at(x,y,0,z,()=>{
        oval('#100e2444',16,4,52,9);
        oval('#fffadd88',0,0,34,6);line(pearl,4,0,0,0,-66);
        const bowl='M-34 -161Q-60 -70 0 -66Q60 -70 34 -161Z';
        path('#fffbed34',bowl);
        c.save();c.clip(paths.get(bowl));
        const level=-67-56*fill;
        box('#ffd85faa',-48,level,96,60);oval('#fff48a',0,level,45,5);c.restore();
        path('#fffde1cc',bowl,2);oval('#fffce466',0,-161,34,5);
        line(pearl,3,-29,-148,-32,-120,-30,-112);spark(32,-159,4+10*treble)
      })
    }
    function letter(){
      const p=t%32,sun=218-105*sin(PI*p/32);
      box(wash('#36355e','#ff9965',-320,-65),-W/2,-H/2,W,H);
      glow('#ffc063',sun,-116,204);oval(pearl,sun,-116,65);
      box(wash('#965774','#1a3055',-97,50),-W/2,-97,W,200);
      for(let j=0;j<68;j++){
        const y=-95+j*2;
        box('#ffdf8d99',sun-45+35*sin(j*6.71+t),y,22+72*rand(j),1+beat)
      }
      for(const d of [-1,1])at(d*383,24,d*.14,1,()=>{
        path(ink,'M-19 0Q15 -134 -5 -226Q28 -134 9 0');
        for(let j=0;j<9;j++)at(-4,-215,j*.7+.07*sin(t+j),1,()=>path(ink,'M0 0Q65 -64 134 14Q77 -23 0 0'))
      });
      box(wash('#aa5335','#27122b',0,300),-W/2,0,W,H/2);
      for(let j=0;j<44;j++)line('#ffbb6426',1,-W/2,j*9,W/2,j*9-6*sin(j));
      glass(-309,163,1.48,.95);glass(311,157,1.44,ease((p-10)/3));
      const fade=ease((32-p)/2);
      c.save();c.globalAlpha*=fade;
      at(0,128,-.06+.02*sin(t*.4),1,()=>{
        box('#1c102699',-212,-113,460,258);box('#ffe4ae',-225,-126,450,252);
        c.fillStyle='#542535';c.font='italic 25px Georgia';
        const rows=['My dear old friend,','I was telling you about her.','And then I noticed I had written'];
        rows.forEach((s,j)=>c.fillText(s.slice(0,Math.floor(s.length*ease((p-j*2.1)/2))),-193,-80+43*j,390));
        c.font='italic 72px Georgia';c.fillStyle='#a32732';
        c.fillText('she'.slice(0,Math.floor(3*ease((p-6.7)/1.9))),-61,83);
        line('#a32732',2,-68,95,-68+130*ease((p-9)/.8),91);
        at(94+57*sin(Math.min(9,p)*3),77-145*(1-ease(p/9)),-.8,1,()=>{
          box(ink,0,-8,173,16);box(gold,8,-8,5,16);path(gold,'M0 -8L-26 0L0 8Z')
        })
      });
      c.globalAlpha*=ease((p-13)/2);
      c.textAlign='center';c.font='italic 38px Georgia';c.fillStyle=ink;
      const reply=p>21;
      c.globalAlpha*=reply?ease((p-21)/2):1-ease((p-17)/1.5);
      c.fillText(reply?'Would you like me to?':'Do you ever get lonely?',0,-187);
      c.restore()
    }
    function study(){
      for(let i=0;i<5;i++){
        for(let j=0;j<Math.ceil(W/21);j++){
          const a=53+rand(j+i*32)*61,x=-W/2+j*21,y=-220+i*125;
          box(['#773b32','#513249','#234349','#60412e'][j%4],x,y-a,19,a);box('#cc864d',x,y-a+9,19,2)
        }
        box('#391c27',-W/2,-220+i*125,W,12)
      }
      const sunset=(1+cos(t*.19))*.5;
      box('#121c3d',-182,-H/2,519,H);
      c.save();c.globalAlpha*=sunset;box(wash('#643c69','#ffa644',-260,100),-182,-H/2,519,H);c.restore();
      oval(pearl,142,-169,64);glow('#87dfef66',142,-169,177);
      for(let i=0;i<85;i++)oval('#ffffff88',-178+511*rand(i),-340+570*frac(rand(i+20)+t*.1),1.8);
      glow('#ff9f3d9a',-204,126,334);
      at(-252,11,0,1.13,gentleman);
      box(wash('#77402c',ink,203,309),-W/2,202,W,H);
      oval(ink,38,227,144,36);
      for(let i=0;i<8;i++)oval(i%2?ink:'#50405c',38,227,138-i*6,32-i*1.45);
      oval(pink,38,227,39,10);oval(pearl,38+25*cos(t*4),227+6*sin(t*4),5,2);
      line(gold,7,194,190,126,203,100,226);
      glass(-159,238,.66,.9);
      for(let j=0;j<3;j++){
        const a=t*.35+tau*j/3,z=.58+.38*cos(a),x=116+192*sin(a),y=145-(210+87*cos(a))*z;
        glow(['#ff804a77','#68bdff88','#ff307877'][j],x,y,160*z);
        at(x,y+sin(t*3+j)*8,0,.18+.85*z,[sphinx,raven,suno][j])
      }
    }
    function street(){
      oval(pearl,-247,-198,64);glow('#fff7ab55',-247,-198,147);
      box('#b1c6e4',-W/2,149,W,H);
      for(let j=-Math.ceil(W/384);j<=Math.ceil(W/384);j++){
        at(j*192,-7,0,1,()=>{
          box('#301f39',-95,-87,190,252);box(ink,39,-194,30,99);
          path(ink,'M-104 -86L0 -176L104 -86Z');line('#cfdffc',10,-103,-88,0,-178,104,-88);
          box(ink,18,44,50,121);
          for(const y of [-54,49])for(const x of [-66,18]){
            if(y>0&&x>0)continue;
            box(j===0&&y<0?gold:'#42516d',x,y,49,66);
            line(ink,4,x+24,y,x+24,y+66);line(ink,4,x,y+30,x+49,y+30)
          }
        })
      }
      const p=frac(t/24),x=-W*.6+W*1.2*ease(p*1.55);
      at(x,206,0,1,()=>{
        const step=15*sin(t*6);
        for(const d of [-1,1])line(ink,9,0,-39,d*step,0,d*step+6,0);
        box('#7a2842',-13,-71,26,46);oval(ink,0,-78,12);line(ink,7,0,-63,-27,-37);
        at(-27,-37,-.31,1,()=>{box('#155149',-33,0,34,41);box(ink,-36,-3,40,5);oval(ink,-3,41,6)})
      });
      const rise=ease((p-.14)*3)*(1-ease((p-.82)*6));
      glow('#ffc647ba',0,-54,74+231*rise);
      at(0,-45-115*rise,0,.05+rise*.78,()=>{
        oval(ink,0,0,112);ring(gold,0,0,114,3);
        for(let i=0;i<260;i++){
          const r=107*rand(i),a=t*.45+r*.054+i*PI+rand(i+9)*.56;
          oval(i%3?pearl:jade,r*cos(a),r*sin(a),.6+beat*1.7)
        }
        glow('#fff5cc',0,0,44+24*beat)
      });
      for(let i=0;i<180;i++)oval('#f4f6ffba',W*(rand(i)-.5)+18*sin(i+t),H*(frac(rand(i+43)+t*.081)-.5),1+i%3)
    }
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.lineCap='round';
    box(wash(ink,['#873b2a','#fb613f','#116690','#970663','#ff9965','#4e6798'][scene]),-W/2,-H/2,W,H);
    if(scene===0)study();
    else if(scene===4)letter();
    else if(scene===5)street();
    else{
      const cycle=t/19,zoom=.5-.5*cos(tau*cycle);
      glow([ink,'#ffb642bb','#3cdfff99','#fa346799'][scene],0,-60,365+65*beat);
      if(scene===1){
        oval('#ffc665',0,-63,180+beat*15);
        for(let i=-1;i<=1;i++)at(298*i,130,0,1,()=>{
          path('#472039','M-179 0L0 -232L179 0Z');path('#a54835','M0 -232L179 0L-19 0Z')
        });
        for(let i=0;i<10;i++)oval(i%2?'#853735':'#65283c',sin(t*.36+i)*312,203+i*24,W*.75,96);
        const words=['EURASIA','A BRIDE','A BORDER','A RECORD','FORTY YEARS','A SECOND LISTEN'];
        for(let i=0;i<6;i++){
          const p=frac(t/12+i/6);
          at((i%2?1:-1)*(258+33*sin(t+i)),250-p*520,.08*sin(i+t),1,()=>{
            c.globalAlpha*=sin(PI*p);c.fillStyle=pearl;c.textAlign='center';c.font='italic 22px Georgia';c.fillText(words[i],0,0)
          })
        }
        at(0,73-zoom*15,0,1.56+zoom*.82,sphinx)
      }else if(scene===2){
        for(let j=-3;j<=3;j++)for(const d of [-1,1])gear(j*202,d*234,106,.17*(j%2?-1:1));
        for(let i=0;i<3;i++)at(0,0,i*PI/3+t*.09,1,()=>{
          c.scale(1,.38);ring(jade,0,0,292);oval(pearl,292*cos(t+i),292*sin(t+i),10,23)
        });
        at(87*sin(t*.5),14+24*cos(t*2),-.09,1.55+zoom*.91,raven)
      }else{
        for(let k=0;k<5;k++){
          c.beginPath();
          for(let x=-W/2;x<=W/2;x+=10)c.lineTo(x,70+k*17+(33+56*mid)*sin(.009*x+t*2+k*.13));
          c.strokeStyle='#ffcb7899';c.lineWidth=2;c.stroke()
        }
        for(let i=0;i<30;i++){
          const p=frac(t*.16+rand(i)),x=(i%2?1:-1)*p*W*.55,y=42-p*258+sin(i+t*2)*77;
          oval(pearl,x,y,8,5);line(pearl,2,x+7,y,x+7,y-28,x+16,y-20)
        }
        at(0,101+16*sin(t*2),.12*sin(t),1.37+.72*zoom,suno)
      }
    }
    for(let i=0;i<70;i++){
      const p=frac(t*.082+rand(i));
      spark(W*(rand(i+56)-.5)+15*sin(i+t),H*(.5-p),(.8+twinkle*rand(i+3)*8)*sin(PI*p))
    }
    c.restore()
  }
  return {forms,recipes,draw}
})();
