window.GalacticPost = (() => {
  const forms = [['mail','The Hundredth Beat'],['radio','Three Little Clicks'],['chess','Chess Imperium'],
    ['time','Four Dimensions, Darling'],['ocean','The Song Beneath'],['queue','Special Delivery']];
  const recipes = forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const {sin,cos,PI}=Math, tau=2*PI, ink='#090d26', paper='#fff0c4', gold='#ffc166', rose='#ff5261', ice='#71fff1';
  const frac=x=>x-Math.floor(x), rand=i=>frac(7623*sin(92*i+7));
  const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
  const paths=new Map();
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const t=time/1000,b=t*108/60, count=b%100, pulse=Math.exp(-5*frac(b)), kick=.54*pulse+.78*bass;
    const selection=Math.max(0,forms.findIndex(([id])=>id===form));
    const scene=selection||1+Math.floor(count/20), p=(b%20)/20;
    const scale=Math.min(w/900,h/630), W=w/scale,H=h/scale;
    const bg=['','#52274c','#24246b','#762755','#006378','#552159'][scene];
    function at(x,y,r,z,fn){
      c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore()
    }
    function box(f,x,y,a,d){c.fillStyle=f;c.fillRect(x,y,a,d)}
    function oval(f,x,y,a,d=a){c.beginPath();c.ellipse(x,y,a,d,0,0,tau);c.fillStyle=f;c.fill()}
    function ring(f,x,y,r,n=1){c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=n;c.strokeStyle=f;c.stroke()}
    function line(f,n,...v){
      c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);
      c.lineWidth=n;c.strokeStyle=f;c.stroke()
    }
    function path(f,d,n){
      if(!paths.has(d))paths.set(d,new Path2D(d));
      if(n){c.strokeStyle=f;c.lineWidth=n;c.stroke(paths.get(d))}
      else{c.fillStyle=f;c.fill(paths.get(d))}
    }
    function label(s,x,y,size,f=paper){
      c.fillStyle=f;c.font='bold '+size+'px Georgia';c.textAlign='center';c.fillText(s,x,y)
    }
    function wash(y,end,a,d){
      const g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,a);g.addColorStop(1,d);return g
    }
    function glow(f,x,y,r){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(g,x,y,r)
    }
    function star(x,y,z,f=paper){
      at(x,y,0,z,()=>path(f,'M0 -1Q0 0 .68 0Q0 0 0 1Q0 0 -.68 0Q0 0 0 -1'))
    }
    function beacon(x,y,z){
      at(x,y,b*.15,z,()=>{
        glow('#ff817a99',0,0,126+kick*46);
        for(let i=0;i<2;i++){
          c.rotate(PI);path('#99ffff44','M0 0L-29 -480H29Z');line(ice,1+2*kick,0,0,0,-410)
        }
        ring('#ffeaa066',0,0,17+frac(b)*65,2);oval(paper,0,0,11+kick*7);star(0,0,51+kick*43)
      })
    }
    function galaxy(x,y,r,z){
      at(x,y,r,z,()=>{
        c.scale(1,.46);glow('#ffbCA999',0,0,236);
        for(let i=0;i<440;i++){
          const d=226*rand(i),a=t*.23+d*.027+(i%3)*tau/3+rand(i+678)*.65;
          oval([paper,'#ff838a',ice,'#b796ff'][i%4],d*cos(a),d*sin(a),.75+rand(i+1)*2+treble,1.9+mid*3)
        }
        glow('#fff5cc',0,0,70+kick*36)
      })
    }
    function letter(x,y,z,r){
      at(x,y,r,z,()=>{
        box(paper,-31,-19,62,38);line('#b25144',2,-31,-18,0,4,31,-18);oval(rose,0,3,6);star(0,3,4)
      })
    }
    function parcel(x,y,z){
      at(x,y,.08*sin(t*3),z,()=>{
        glow('#54efff66',0,0,87);box(gold,-36,-22,72,48);box(paper,-39,-27,78,13);
        box('#1365cb',-6,-27,12,53);box('#39afff',-36,-4,72,8);
        path('#46cbff','M0 -26C-60 -34 -19 -72 0 -26C18 -72 58 -36 0 -26',6)
      })
    }
    function radio(){
      galaxy(212,-121,-.35,1.19);beacon(205,-132,.84);
      const zoom=1+.22*ease(p*1.6);
      at(-206,2+14*sin(t*.9),-.035*sin(t),zoom,()=>{
        path('#14122c','M-165 236Q-88 44 -126 -39Q-188 -227 -44 -213Q47 -255 88 -122L57 13L96 163Z');
        for(let j=0;j<7;j++)oval('#351731',-76+14*j,-128-j*4,68,80);
        path('#f59a69','M-56 -114L60 -127L73 -56L96 -30L72 -25Q75 40 14 26L0 77L-83 55L-47 -25Z');
        path('#26142c','M-121 -10Q-43 -54 27 -142L78 -104Q65 -207 -48 -186Z');
        line(ink,5,21,-80,44,-86,58,-81);
        const open=1-Math.max(0,cos(t*2.35))**84;
        oval(paper,45,-59,16,8*open);oval('#175150',51,-59,7,8*open);
        line(ink,4,18,-70,32,-64,58,-63);line(ink,2,24,-76,32,-65);
        oval('#a82044',55,-4,17,5+7*mid);line(rose,4,37,-9+sin(t)*5,57,-9,73,-7);
        path('#d63649','M-163 225Q-143 40 -64 25L2 75L45 51Q131 111 131 225Z');
        path(gold,'M-86 40L11 103L47 53L8 127Z');
        for(let j=0;j<13;j++)oval(paper,-64+9*j,44+47*sin(j*.24),5);
        path(gold,'M-74 -60Q-87 -243 54 -150',8);
        oval(ink,-63,-52,35,48);ring(gold,-63,-52,30,4);oval('#b34b44',-63,-52,22);star(-63,-52,13+kick*11);
        line(gold,2,-63,-7,-63,8);oval(ice,-63,17,6,10)
      });
      const send=ease((p-.38)*2);
      letter(91+111*send,86-217*send-88*sin(PI*send),1.2-send,.23*sin(t));
      box('#371b32',-W/2,179,W,H);
      box(wash(141,251,'#dc8149','#74323b'),-364,141,728,110);box(ink,-350,151,700,89);
      label('1969',-278,207,31,gold);
      for(let j=0;j<57;j++){
        const a=4+Math.abs(sin(j*.19+t*4))*mid*24;
        line(ice,2,j*6-197,195-a,j*6-197,195+a)
      }
      for(let j=0;j<3;j++){
        const x=184+j*31;oval('#6c3435',x,195,10);
        if(b%5>=j&&b%5<j+.63){oval(paper,x,195,9);glow('#ffca53',x,195,38)}
      }
      oval(gold,298,195,33);oval(ink,298,195,26);line(paper,3,298,195,298+22*sin(t),179-5*cos(t))
    }
    function chess(){
      galaxy(-244,-137,.26,.88);galaxy(244,-137,-.26,.88);beacon(0,-123,.9);
      const drift=sin(t*.48)*83;
      // Project a repeating board, keeping each file continuous across the horizon.
      function point(i,j){
        const z=1/(1+j*.29);return [(i*148+drift)*z, -93+(H*.5+116)*z]
      }
      const offset=frac(b*.33);
      for(let j=30;j>=0;j--){
        const v=j-offset,span=Math.ceil(W*(1+(v+1)*.29)/296)+2;
        for(let i=-span;i<span;i++){
          const lit=(i+j+Math.floor(b*.33))%2===0;
          c.beginPath();c.moveTo(...point(i,v));c.lineTo(...point(i+1,v));c.lineTo(...point(i+1,v+1));c.lineTo(...point(i,v+1));c.closePath();
          c.fillStyle=lit?'#7264ad':'#15163e';c.fill();c.strokeStyle='#88fffa40';c.lineWidth=.85;c.stroke()
        }
      }
      for(let i=8;i>=0;i--){
        const d=frac(i/9+t*.052),z=.19+1.6*d*d;
        const x=(i%2?1:-1)*z*(154+49*sin(i*8)),y=-57+z*193;
        at(x,y,0,z,()=>{
          const f=i%2?paper:'#261337';
          oval(ink,0,0,51,10);
          const body='M-42 0L-36 -14Q-9 -31 -16 -88H16Q10 -31 36 -14L42 0Z';
          path(f,body);path(gold,body,2);oval(f,0,-95,22);ring(gold,0,-95,22,2);
          if(!(i%3)){line(gold,6,0,-112,0,-146);line(gold,6,-13,-135,13,-135)}
          line(rose,5,-18,-73,18,-73)
        })
      }
      const q=frac(b/10);
      letter(115*sin(q*tau),222-318*q-45*sin(q*PI),1.65-1.42*q,.37*cos(q*tau))
    }
    function clocks(){
      const sync=ease((p-.26)*2);
      for(let i=0;i<3;i++){
        const x=(i-1)*(265-66*sync),y=78*cos(i*PI)*(1-sync);
        at(x,y,0,1-.21*sync,()=>{
          glow(i===1?'#ffc56566':'#5acfff77',0,0,202);
          oval(ink,0,0,120);ring(gold,0,0,119,4);ring(paper,0,0,108);
          for(let k=0;k<60;k++)at(0,0,tau*k/60,1,()=>line(k%5?gold:paper,k%5?1:4,0,-102,0,k%5?-97:-86));
          for(let k=0;k<2;k++)at(0,0,(1-sync)*(i*3.1+t*(.3+i*.37)*(k+1))+sync*(k?PI:tau*9.5/12),1,()=>line(k?ice:paper,6,0,0,0,k?-80:-55));
          oval(rose,0,0,9);label(['YESTERDAY','LOCAL','TOMORROW'][i],0,160,20)
        })
      }
      if(sync>.9)for(let j=0;j<3;j++)ring('#ffedacaa',0,0,120+frac(b*.3+j/3)*326,2);
      label(['LONGITUDE','LATITUDE','ALTITUDE','TIME','CHEMISTRY ?'][Math.floor(p*5)],0,-208,27);
      beacon(0,206,.46)
    }
    function ocean(){
      galaxy(0,-199,.05,1.4);
      box(wash(-165,H/2,'#21a6ae','#021330'),-W/2,-165,W,H/2+165);
      for(let i=0;i<13;i++)at((rand(i)-.5)*W,-165,.22+.18*sin(t+i),1,()=>path('#baffed11','M0 0L-66 760H96Z'));
      for(let j=0;j<3;j++){
        c.beginPath();
        for(let x=-W/2;x<=W/2;x+=6)c.lineTo(x,-166+9*j+(4+mid*16)*sin(x*.021+t*3+j));
        c.strokeStyle=ice;c.lineWidth=2;c.stroke()
      }
      for(let i=0;i<2;i++){
        const x=(frac(p+.86-i*.16)-.5)*(W+560);
        at(x,55+i*99+38*sin(t+i),.14*cos(t+i),i?.49:1,()=>{
          at(-121,4,.37*sin(t*2),1,()=>path(ink,'M18 18Q-58 17 -104 -65Q-118 -29 -80 1Q-140 -12 -143 31Q-96 12 -46 32Z'));
          path(ink,'M-151 0Q-25 -37 11 -83L24 -55Q160 -100 186 -15Q189 62 76 60Q-52 57 -151 18Z');
          path('#74c5c6','M-114 21Q87 44 185 -7Q183 55 95 59Q-6 69 -114 21');
          for(let j=0;j<8;j++)line('#1a5977',2,96+j*10,26-j*3,101+j*9,55-j*j*.45);
          at(16,23,.32*sin(t),1,()=>path('#103152','M0 0Q-12 68 -92 82L-34 2Z'));
          oval(paper,103,7,5);oval(ink,105,6,3);
          for(let j=0;j<3;j++){
            const a=frac(t*.5+j/3);c.strokeStyle='#ccfffda0';c.lineWidth=1+mid*4;
            c.beginPath();c.arc(165,0,30+98*a,-1.1,.37);c.stroke()
          }
        })
      }
      for(let i=0;i<55;i++)ring('#dbffff85',W*(rand(i)-.5),-146+frac(rand(i+6)-t*.14)*(H/2+146),2+rand(i+2)*6)
    }
    function queue(){
      galaxy(-248,-187,.38,.84);galaxy(238,-189,-.38,.81);beacon(0,-212,.7);
      oval('#231636',0,350,W,345);oval('#4a3465',0,340,W,299);
      box(ink,92,-111,296,235);box('#e48b51',101,-98,277,177);
      oval(ink,238,-112,195,44);oval('#af3850',238,-120,197,38);label('GALACTIC POST',238,-109,29);
      oval('#16736f',239,8,66,74);oval(ink,239,-13,50,27);
      for(let i=-1;i<=1;i++)oval(ice,239+27*i,-13,7,5+kick*6);
      box('#a33353',60,50,355,98);box(paper,51,46,372,10);
      box('#133641',340,-11,25,57);box('#133641',348,-38,9,32);
      box(gold,347,-38,11,8);box(paper,340,2,25,28);oval(rose,352,16,7);
      const arrive=ease((p-.62)/.33);
      for(let j=0;j<7;j++){
        const x=38-113*j+12*sin(b*PI/2),y=169+j*9+5*sin(b*PI+j);
        at(x,y,.045*sin(t*2+j),.84+j*.035,()=>{
          const f=[ice,rose,gold,'#a391fb','#99cb5a'][j%5];
          for(let k=-1;k<=1;k++)line(ink,12,k*16,-38,k*25+6*sin(b*PI+k),0);
          oval(f,0,-72,43,61);
          for(let k=0;k<=j%3;k++){
            const u=18+(k-j%3*.5)*28;
            line(f,7,u*.6,-111,u,-151);oval(paper,u,-151,14);oval(ink,u+6,-151,7)
          }
          if(j)letter(32,-55,.64,-.18);
          else line(f,11,15,-78,58,-87-35*arrive)
        })
      }
      parcel(230-131*arrive,14-92*sin(PI*arrive)+47*arrive,1+.32*sin(PI*arrive));
      if(p>=.95){
        glow('#fff3ab99',100,55,96+kick*88);
        at(-200,-91,-.21,1+.6*(1-ease((p-.95)*95)),()=>{
          ring(ice,0,0,83,4);ring(ice,0,0,76,1);
          label('DELIVERED',0,6,22,ice);label('100',0,41,20);star(0,-37,17)
        })
      }
    }
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.lineCap='round';
    box(wash(-H/2,H/2,ink,bg),-W/2,-H/2,W,H);
    for(let i=0;i<235;i++){
      const x=W*(frac(rand(i)+t*(.004+.009*rand(i+33)))-.5),y=H*(rand(i+404)-.5);
      if(i%11)oval('#fffafaab',x,y,.6+rand(i)*1.25);
      else star(x,y,3+(1+sin(t*3+i))*3+treble*7)
    }
    [null,radio,chess,clocks,ocean,queue][scene]();
    const n=Math.floor(count)+1;
    at(0,H/2-36,0,1,()=>{
      box(ink,-135,-18,270,36);line(gold,1,-135,-18,135,-18);line(gold,1,-135,18,135,18);
      label('PULSAR     '+String(n).padStart(3,'0')+'   /   100',0,6,17,n===100?ice:paper);
      star(-114,0,6+kick*7);star(114,0,6+kick*7)
    });
    if(!selection&&p<.04&&b>=20){
      c.globalAlpha=1-ease(p/.04);box('#ffedc5',-W/2,-H/2,W,H)
    }
    c.restore()
  }
  return {forms,recipes,draw}
})();
