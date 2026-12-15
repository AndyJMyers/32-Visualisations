window.BarrySeal = (() => {
  const reels = [
    ['log','The Flight Log','jet call solo strip drop cash fleet file sting leak car broadcast memo wreck','#352150','#fa7050','#ffe895'],
    ['sun','Short Field Special','strip solo fleet drop jet fleet','#06436c','#32b9b1','#fff1a3'],
    ['green','The Colour of Money','cash drop cash file strip fleet','#0a202b','#198475','#d7fa98'],
    ['wire','Somebody Is Listening','call file sting leak car','#251330','#9b2655','#ff9a66'],
    ['dc','The Washington Cut','broadcast memo wreck file sting leak','#081737','#4368a5','#c1efff']
  ];
  const forms=reels.map(([id,name])=>[id,name]);
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.6}));
  const shots={
    jet:[8,'TRANS WORLD AIRLINES','1960s   /   THE GOOD JOB'],
    call:[7,'THE APPROACH','AIRPORT RECRUITMENT   /   DRAMATISED'],
    solo:[6,'FREELANCE','THE FIRST RUNS'],
    strip:[8,'OUT OF RUNWAY','THE SHORT STRIP'],
    drop:[8,'SPECIAL DELIVERY','LOUISIANA   /   CONTRABAND'],
    cash:[7,'CASH ONLY','THE MEDELLÍN ACCOUNT'],
    fleet:[8,'THE FLEET','MENA   /   ARKANSAS'],
    file:[10,'WHO OWNS THE FILE?','COMPETING INTERESTS   /   MONTAGE'],
    sting:[8,'THE HIDDEN CAMERA','NICARAGUA   /   JUNE 1984'],
    leak:[6,'THE LEAK','WASHINGTON   /   JULY 1984'],
    car:[8,'BARRY SEAL   1939–1986','BATON ROUGE   /   19 FEB 1986'],
    broadcast:[7,'THE WHITE HOUSE','RONALD REAGAN   /   16 MAR 1986'],
    memo:[7,'THE DIVERSION MEMO','OLIVER NORTH   /   04 APR 1986'],
    wreck:[8,'THE SAME C-123','NICARAGUA   /   OCT 1986']
  };
  const {sin,cos,PI}=Math, tau=2*PI, ink='#091321',paper='#fff0ce',red='#f54238';
  const unit=x=>Math.max(0,Math.min(x,1)), ease=x=>unit(x)**2*(3-2*unit(x));
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}){
    if(!w||!h)return;
    const reel=reels.find(r=>r[0]===form)||reels[0], [,,order,sky,haze,sun]=reel;
    const list=order.split(' '),t=time/1000;
    let age=t%list.reduce((sum,id)=>sum+shots[id][0],0);
    const shot=list.find(id=>{if(age<shots[id][0])return true;age-=shots[id][0];return false;});
    const [span,title,place]=shots[shot],u=age/span,B=unit(bass),M=unit(mid),T=unit(treble);
    const scale=Math.min(w/810,h/600),W=w/scale,H=h/scale;
    function rect(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b);}
    function oval(col,x,y,a,b=a){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=col;c.fill();}
    function path(col,n,...p){
      c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke();}else{c.fillStyle=col;c.fill();}
    }
    function label(str,x,y,size,col=paper,max=710,font='Arial'){
      c.fillStyle=col;c.font='bold '+size+'px '+font;c.textAlign='center';c.fillText(str,x,y,max);
    }
    function grad(y,len,...colors){
      const g=c.createLinearGradient(0,y,0,y+len);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function light(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
      rect(g,x-r,y-r,2*r,2*r);
    }
    function at(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();}
    function plane(x,y,s,r,jet=false){
      at(x,y,s,r,()=>{
        const cargo=['sting','broadcast','wreck'].includes(shot);
        const ground=shot==='strip'?ease((u-.52)*4):1;
        const stripe=jet?'#c62228':sun;
        if(cargo){
          path('#526657',0,-209,-7,-193,-101,-154,-101,-91,-35,96,-35,154,-9,171,13,150,41,-78,41);
          path('#899684',0,-113,-27,-51,-114,7,-114,17,-28);
          oval('#ffffff40',-31,-88,11,45);
          rect(ink,-64,-91,33,12);
        }
        path('#728a95',0,-32,-12,-103,-82,-70,-82,50,-7);
        path(paper,0,-160,4,-202,-74,-164,-74,-88,2);
        path(jet?red:sky,0,-168,-17,-194,-68,-165,-68,-119,-17);
        label(jet?'TWA':'N',-164,-38,14,paper,34);
        path(grad(-28,56,'#ffffff','#dee8dd','#576978'),0,-200,-4,-112,-24,119,-24,150,-17,174,2,169,12,120,23,-98,20);
        path(jet?red:sky,0,-179,-4,150,-9,171,2,-111,6);
        path(ink,0,122,-19,146,-15,157,-7,121,-8);
        for(let j=-102;j<110;j+=12)rect(ink,j,-14,7,5);
        if(jet)label('TWA',66,16,19,'#9b121b');
        else label('N36',-82,15,12,ink);
        path('#334657',0,-151,3,-213,24,-164,23,-115,3);
        c.save();c.scale(1,.27+.73*ground);
        path(grad(5,94,paper,'#7794a3'),0,-43,3,38,4,-86,101,-133,99);
        path(stripe,0,-114,85,-67,85,-86,101,-133,99);
        light(-108,96,10+19*T,red);oval(paper,-108,96,3);
        c.restore();
        if(jet){
          for(let j=0;j<2;j++){
            const a=-18-j*54,b=35+j*35;
            rect('#495866',a,b-9,48,20);oval('#acbfc2',a+48,b+1,7,11);oval(ink,a+50,b+1,4,8);
          }
        }else{
          rect('#354858',-17,1,71,26);oval(sun,54,14,12,13);
          at(65,14,.49+.51*ground,0,()=>{
            oval('#ffffff38',0,0,14,66);
            for(let j=0;j<3;j++){
              const q=t*36+j*tau/3;
              path('#172637',5,0,0,13*cos(q),62*sin(q));
              oval(paper,13*cos(q),62*sin(q),2,4);
            }
          });
          if(shot==='strip'&&u<.72)for(const d of [-60,108]){
            path(ink,5,d,18,d,39);oval(ink,d,41,9);oval(paper,d,41,4);
          }
        }
      });
    }
    function terrain(){
      rect(grad(-H/2,H/2+74,sky,haze,sun),-W/2,-H/2,W,H);
      const x=185-110*u;
      light(x,-112,205+B*55,sun);oval(sun,x,-112,78+4*B);
      for(let j=0;j<7;j++)rect(haze,x-89,-108+j*11,178,1+j*.6);
      for(let j=0;j<18;j++){
        const a=W/2+140-(t*32+j*153.6)%(W+280);
        oval('#ffefd532',a,-H*.42+(j*73)%170,55+j%4*29,3+j%3*3);
      }
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(-W/2,H/2);
        for(let i=-W/2;i<=W/2+12;i+=12){
          const q=i+t*(23+j*32);
          c.lineTo(i,56+j*49+35*sin(q*.013)+14*cos(q*.03)+5*sin(q*.14));
        }
        c.lineTo(W/2,H/2);c.fillStyle=[sky,'#192e39',ink][j];c.fill();
      }
    }
    function bill(x,y,s,r){
      at(x,y,s,r,()=>{
        rect('#c4dd9d',-58,-24,116,48);rect('#306658',-55,-21,110,42);
        rect('#aec891',-53,-19,106,38);oval('#335c50',0,0,16,18);
        label('$',0,8,24,paper);for(const d of [-1,1])label('100',d*34,5,12,ink);
      });
    }
    function office(){
      rect(grad(-H/2,H,sky,ink),-W/2,-H/2,W,H);
      light(90,-90,390+M*80,haze);
      for(let j=-6;j<=6;j++)path('#ffffff12',1,-W/2,j*76,W/2,j*76);
      if(shot==='cash'){
        for(let j=-4;j<=4;j++){
          const n=Math.floor((u*40+j*2+9)%27);
          for(let i=0;i<n;i++)bill(j*116,148-10*i,.97,.03*sin(i));
        }
        label('$'+Math.floor(u*2450000).toLocaleString('en-US'),0,-96,84,sun,670,'monospace');
        for(let i=0;i<34;i++){
          const p=(i*.382+t*(.16+i%4*.04))%1;
          bill(W*(.5-(i*.718%1))+48*sin(p*9+i),H*(p-.5),.44+i%6*.12,p*6+i+M*.25);
        }
        return;
      }
      const agencies=['POLICE','DEA','FBI','CIA','WHITE HOUSE'];
      const idx=Math.min(4,Math.floor(age/2)), phase=age%2;
      if(shot==='file')for(let j=0;j<5;j++){
        const on=j===idx&&shot==='file';
        rect(on?sun:ink,-354+j*143,-235,137,38);
        label(agencies[j],-285+j*143,-209,18,on?ink:paper,125);
      }
      const file=shot==='file',memo=shot==='memo';
      at(file?110*sin(age*PI/2):0,8,file?1:1+.12*u,file?.06*cos(age*PI):-.046,()=>{
        rect('#050916aa',-255,-149,541,342);rect('#bb803d',-270,-163,540,340);
        rect('#dfad64',-270,-183,166,35);rect(paper,-253,-150,506,307);
        label(file?'SEAL, BARRY':memo?'NATIONAL SECURITY COUNCIL':'THE WASHINGTON FILE',0,-98,32,ink,470,'Georgia');
        rect(ink,-230,-84,460,3);
        label(file?'INTERAGENCY FILE':memo?'04 APR 1986   /   O. NORTH':'JUL 1984   /   SPECIAL EDITION',0,-54,19,ink);
        for(let j=0;j<10;j++)rect('#5d584e',-221,-28+j*17,301+126*Math.abs(sin(j*11)),3);
        if(file){
          for(let j=0;j<=idx;j++){
            const k=j===idx?ease((phase-.16)*4):1;
            if(!k)continue;
            c.save();c.globalAlpha=k;
            at(-128+(j%2)*236,3+Math.floor(j/2)*58,2-k,.12*sin(2+j*8),()=>{
              rect(red,-96,-24,192,48);rect(paper,-92,-20,184,40);label(agencies[j],0,10,29,red,172);
            });c.restore();
          }
        }else{
          for(let j=0;j<4;j++)rect(ink,-214,3+j*35,406*ease(age*1.6-j*.55),12);
          at(0,45,1,-.12,()=>{
            rect(red,-241,-36,482,72);label(memo?'IRAN  /  CONTRAS':'STING EXPOSED',0,16,47,paper,450);
          });
        }
      });
    }
    function television(){
      rect(ink,-W/2,-H/2,W,H);light(0,-35,450,haze);
      at(0,-20,.89+.12*u,0,()=>{
        rect('#482c2b',-355,-219,710,438);rect('#ae7955',-348,-212,696,424);
        rect(ink,-334,-201,580,403);rect(sky,-321,-188,554,376);
        for(let j=0;j<2;j++){
          oval(ink,296,-136+j*85,33);oval(paper,296,-136+j*85,25);
          path(ink,4,296,-136+j*85,308,-151+j*85);
        }
        for(let j=0;j<15;j++)rect(ink,265,14+j*11,62,4);
        label('ADDRESS TO THE NATION',-44,-136,24);
        if(u<.55){
          const v=-43;
          path(paper,0,v-187,-17,v,-95,v+187,-17);
          for(let j=-3;j<=3;j++)rect(paper,v+j*47-11,-9,22,93);
          rect(paper,v-191,86,382,11);rect(paper,v-175,102,350,7);
          rect(paper,v-2,-127,3,39);rect(red,v,-128,32,16);
        }else{
          label('NICARAGUA',-44,-45,60,sun);
          plane(-36,29,.78,0);
        }
        rect(red,-320,123,550,48);label('RONALD REAGAN     /     1986',-45,156,27);
        for(let j=0;j<375;j+=5)rect('#00000046',-321,-188+j,554,2);
        rect('#ffffff24',-321,-188+(age*110)%355,554,18+M*7);
      });
    }
    c.save();c.scale(scale,scale);c.translate(W/2,H/2);c.lineJoin=c.lineCap='round';
    if(['cash','file','leak','memo'].includes(shot))office();
    else if(shot==='broadcast')television();
    else{
      terrain();
      switch(shot){
        case 'jet':
          plane(330*u-177,-34+10*sin(t*2),1.09+.49*u,-.09,true);break;
        case 'call':
          plane(440-960*u,60,.53,0,true);
          for(let x=-600;x<=600;x+=217)rect(ink,x,-H/2,20,H);
          rect(ink,-W/2,108,W,H/2);
          at(-152,58,1+.12*B,.04*sin(t*32)*B,()=>{
            path(ink,0,-128,64,-86,-36,86,-36,128,64);
            oval('#615358',0,12,57,38);oval(ink,0,12,26,19);
            for(let j=0;j<10;j++)oval(paper,42*cos(j*tau/10),12+27*sin(j*tau/10),6);
            const y=-52-109*ease((u-.35)*4);
            path(ink,30,-100,y,-89,y-31,89,y-31,100,y);
            for(let d of [-1,1])oval(ink,d*99,y,36,19);
            for(let j=0;j<48;j++)oval(ink,-124-12*sin(j*2),y+j*(93-y)/48,5);
          });
          at(540-400*ease(u*2),91,1,-.15,()=>{
            rect(paper,-126,-57,252,115);label('B. SEAL',0,-14,27,ink);
            label('CONFIDENTIAL',0,29,26,red);
          });break;
        case 'strip':{
          rect('#63514a',-W/2,121,W,H/2);
          const run=age*age*26;
          for(let i=0;i<W/150+1;i++)rect(paper,W/2-(run+i*150)%(W+150),136,79,6);
          const end=1040-run;
          rect(ink,end,121,1600,H/2);
          for(let j=0;j<8;j++){
            const x=end+110+j*88,y=31+sin(j*3)*34;
            path(ink,13,x,160,x-17,y);for(let k=-2;k<=2;k++)path(ink,11,x-17,y,x-17+24*k,y-27,x-17+k*45,y+6);
          }
          plane(-210+410*u,66-249*ease((u-.46)*1.8),1.1,-.31*ease((u-.46)*5));break;
        }
        case 'fleet':
          for(let i=4;i>=0;i--){
            const d=i%2?1:-1;
            plane(140-123*Math.ceil(i/2)+65*sin(t*1.5),-14+d*(62+12*B)*Math.ceil(i/2)+21*sin(t*2.7),.89-.079*i,.11*sin(t*1.6)+.14*M);
          }break;
        case 'drop':
          rect('#155263',-W/2,115,W,H/2);
          for(let j=0;j<60;j++)rect('#eddb9866',W/2-(j*31+t*111)%W,119+(j*47)%(H/2-120),37,2);
          for(let j=0;j<6;j++){
            const p=(age-1-j*.72)/1.82;
            if(p<0||p>1.3)continue;
            const x=-330+(1+j*.72)*90+p*60,y=-91+211*p*p;
            if(p<1)at(x,y,1,p*7,()=>{rect('#976431',-19,-12,38,24);rect(sun,-4,-12,8,24);});
            else for(let k=0;k<12;k++)oval(paper,x+150*(p-1)*cos(k),120-45*sin((p-1)*10)*Math.abs(sin(k)),3);
          }
          plane(-330+age*90,-109+6*sin(3*t),.88,-.03);break;
        case 'sting':
          plane(30,0,1.3+.38*u,0);
          rect('#07392566',-W/2,-H/2,W,H);
          for(const d of [-1,1])for(const e of [-1,1])path(paper,4,d*264,e*160,d*326,e*160,d*326,e*110);
          oval(red,-287,-129,6+T*5);label('DEA   /   CIA CAMERA',-113,-121,21);
          rect('#ffffff35',-W/2,-H/2+H*(age%1),W,5);
          if(age%2<.12)rect('#fff4daba',-W/2,-H/2,W,H);break;
        case 'car':
          rect('#04091bba',-W/2,-H/2,W,H);
          path(ink,12,205,154,205,-157,132,-157);light(132,-150,143,sun);
          path('#ffe58830',0,120,-150,144,-150,277,134,-13,134);
          at(-680+695*ease(u*2.3),88,1,0,()=>{
            rect(ink,-208,-41,416,79);path(ink,0,-151,-38,-92,-99,65,-99,144,-38);
            path('#647078',0,-128,-43,-85,-89,59,-89,116,-43);
            rect(ink,-16,-92,10,51);rect('#c5b3a5',-208,14,416,6);
            for(const d of [-1,1]){oval(ink,d*133,39,39);oval('#938575',d*133,39,22);}
            light(-198,-17,50,red);light(202,-20,67,sun);
          });
          if(u>.6)light(0,49,220,age%1<.5?'#254bb5':'#b71c29');
          rect('rgba(2,5,12,'+ease((u-.7)*4)+')',-W/2,-H/2,W,H);break;
        case 'wreck':
          plane(-260+530*u,-132+450*u*u,.92,u*.8);
          for(let i=0;i<42;i++){
            const p=(i+t*21)%42;
            oval('#14162799',-345+530*u-p*8,-155+450*u*u-p*4+10*sin(i),7+p*.7);
          }
          rect('rgba(2,5,12,'+ease((u-.78)*5)+')',-W/2,-H/2,W,H);break;
        default:plane(450*u-250,-23+48*sin(4*u),.58+u*1.15,.12*cos(t));
      }
    }
    const base=Math.min(H/2-48,395);
    for(let i=0;i<32;i++){
      const a=i/31, v=a<.5?B+(M-B)*2*a:M+(T-M)*(2*a-1);
      rect(sun,-155+i*10,base-66,6,-2-v*(6+9*Math.abs(sin(i*3.7+t*6))));
    }
    rect(grad(base-90,110,'#040b1600','#040b16ee'),-W/2,base-90,W,H);
    label(title,0,base-17,37,paper);
    label(place,0,base+13,18,sun,750,'monospace');
    const transition=unit(Math.min(age,span-age)*3.6);
    if(transition<1){
      const shutter=H*.5*(1-transition);
      rect(ink,-W/2,-H/2,W,shutter);rect(ink,-W/2,H/2-shutter,W,shutter);
    }
    c.restore();
  }
  return {forms,recipes,draw};
})();
