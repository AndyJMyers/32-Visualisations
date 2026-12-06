window.CharcoalLover = (() => {
  const forms=[['bath','At Her Bath'],['mirror','The Looking Glass'],['olympus','Apollo & Venus'],['fan','Behind the Fan'],['elegy','The Empty Place'],['romance','Lovers\' Measure']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.3}));
  const palettes={bath:['#e8dfcb','#383330','#9b8e79','#ac6654'],mirror:['#d9dce0','#272b34','#7e8795','#9d5262'],olympus:['#e7dfc8','#494137','#a6987b','#ad8753'],fan:['#e5cfc7','#382b32','#a17e80','#b55e64'],elegy:['#1e2b39','#e1dfd3','#738a9f','#adb7cf'],romance:['#dfd5cb','#3d3035','#9a7e83','#a65359']};
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const x=Math.sin(n*127.1+8.7)*43758.54;return x-Math.floor(x);};
  const anatomy={apollo:{shoulder:108,waist:60,hip:67},venus:{shoulder:74,waist:39,hip:98}};
  const poseNames={bath:['Water & Linen','Water in Her Hands','Gathering Her Hair'],mirror:['The Mascara Wand','A Touch of Lipstick','The Earring'],olympus:['Apollo & Aphrodite','The Lyre & the Rose','A Divine Confidence'],fan:['Behind the Fan','Over Her Shoulder','An Invitation Withdrawn'],elegy:['The Empty Chair','The Unsent Letter','A Face at the Window'],romance:['The First Touch','Almost a Kiss','Resting Together']};
  function viewAt(time,form='bath'){
    const t=Math.max(0,time/1000),local=t%18,index=Math.floor(t/18)%3;
    return{index,next:(index+1)%3,local,blend:ease((local-15)/3),name:(poseNames[form]||poseNames.bath)[index]};
  }
  function stateAt(time,form='bath',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),view=viewAt(time,form),phase=view.local;
    return{t,phase,form:palettes[form]?form:'bath',cycle:Math.floor(t/54),pose:view.index,poseName:view.name,blend:view.blend,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      line:.24+.76*ease(phase/5),shade:ease((phase-2)/6),erase:ease((phase-9)/3),blow:ease((phase-13)/3),opacity:1,
      blink:Math.sin(t*1.6)>.987?.1:1,meeting:ease((phase-2)/6)*(1-ease((phase-13)/5))};
  }
  function cubic(a,b,c,d){const points=[];for(let j=0;j<=32;j++){const t=j/32,q=1-t;points.push([q*q*q*a[0]+3*q*q*t*b[0]+3*q*t*t*c[0]+t*t*t*d[0],q*q*q*a[1]+3*q*q*t*b[1]+3*q*t*t*c[1]+t*t*t*d[1]]);}return points;}
  function drawing(){return{strokes:[],shadows:[],erasures:[],wash:[]};}
  function pen(d,x=0,y=0,scale=1,angle=0,flip=1){
    const tf=([a,b])=>[x+(Math.cos(angle)*a*flip-Math.sin(angle)*b)*scale,y+(Math.sin(angle)*a*flip+Math.cos(angle)*b)*scale];
    return{
      curve(a,b,c,e,width=1,alpha=1){d.strokes.push({points:cubic(a,b,c,e).map(tf),width:width*scale,alpha});},
      line(points,width=1,alpha=1){d.strokes.push({points:points.map(tf),width:width*scale,alpha});},
      oval(cx,cy,rx,ry,width=1,alpha=1){const points=[];for(let j=0;j<=64;j++){const a=j*tau/64;points.push(tf([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]));}d.strokes.push({points,width:width*scale,alpha});},
      shade(cx,cy,rx,ry,angle=0,alpha=.4){const point=tf([cx,cy]);d.shadows.push({x:point[0],y:point[1],rx:rx*scale,ry:ry*scale,angle,alpha});},
      erase(cx,cy,rx,ry,angle=0){const point=tf([cx,cy]);d.erasures.push({x:point[0],y:point[1],rx:rx*scale,ry:ry*scale,angle});}
    };
  }
  function face(d,x,y,scale,s,{angle=0,flip=1,male=false,closed=false,sad=false,aloof=false,threeQuarter=false}={}){
    const p=pen(d,x,y,scale,angle,flip),blink=closed?.18:s.blink,gaze=aloof?6:Math.sin(s.t*.43)*2;
    p.curve([-58,-98],[-100,-47],[-77,57],male?[-30,98]:[-17,102],male?2.5:2,.83);p.curve(male?[-30,98]:[-17,102],male?[8,111]:[8,118],male?[67,75]:[55,79],[64,29],male?2.3:1.7,.8);
    p.curve([64,29],[77,-12],[77,-86],[40,-111],2,.75);
    p.curve([-58,-98],[-27,-130],[13,-127],[40,-111],2.7,.8);
    p.curve([-28,96],[-24,122],[-39,148],[-66,164],1.5,.7);p.curve([30,96],[26,130],[53,146],[92,155],1.4,.75);
    for(const eyeX of [-31,32]){
      p.curve([eyeX-19,-12],[eyeX-10,-12-9*blink],[eyeX+9,-12-10*blink],[eyeX+19,-11],1.8,.85);
      if(blink>.5){p.curve([eyeX-18,-10],[eyeX-3,-4],[eyeX+11,-4],[eyeX+19,-11],.8,.5);p.oval(eyeX+gaze,-11,3.8,4.7*blink,1,.65);p.oval(eyeX+gaze,-11,1.2,2.4,.9,.9);}
      if(!male)for(let j=0;j<4;j++)p.line([[eyeX-15+j*9,-15],[eyeX-17+j*9,-22-j%2*4]],.9,.7);
      p.curve([eyeX-20,-35],[eyeX-3,-43+(sad?-9:0)],[eyeX+7,-40],[eyeX+18,-34],male?3:2,.65);
    }
    if(threeQuarter){p.curve([17,-12],[21,12],[43,26],[28,34],1.5,.75);p.curve([28,34],[23,40],[12,38],[10,34],1,.6);}
    else {p.curve([3,-7],[-2,11],[-12,30],[-6,35],1,.65);p.curve([-6,35],[0,41],[12,39],[17,33],1,.6);}
    const smile=sad?-7:aloof?0:Math.sin(s.t*.55)*4+3;
    p.curve([-26,62],[-9,55],[1,60],[5,58],1.6,.7);p.curve([5,58],[11,54],[18,57],[29,60],1.4,.75);
    p.curve([-26,62],[-9,63+smile*.55],[14,65+smile*.55],[29,60],1.5,.85);p.curve([-16,69],[-1,76],[16,72],[21,66],.8,.35);
    p.curve([-65,12],[-48,22],[-47,36],[-39,44],.8,.3);p.curve([43,36],[51,18],[61,12],[66,10],.8,.3);
    p.shade(-67,-10,18,77,.15,.38);p.shade(53,45,19,51,-.3,.3);p.shade(-3,87,29,12,0,.2);
    p.erase(-38,28,13,22,-.3);p.erase(24,-43,18,8);p.erase(-1,5,5,22);
    if(male){for(let j=0;j<10;j++){const a=j*.8;p.curve([-68+j*12,-102+Math.sin(a)*7],[-85+j*14,-148],[-43+j*13,-145],[-45+j*11,-111],2,.65);}}
    else{
      p.shade(-54,-104,46,43,-.3,.65);p.shade(30,-112,53,35,.3,.64);
      p.shade(-85,-8,17,89,-.12,.7);p.shade(78,-12,16,79,.14,.6);
      for(let j=0;j<14;j++)p.curve([-78+j*10,-91],[-104+j*12,-154],[-42+j*10,-159],[58+j*2,-94+j*7],1.1,.65);
      p.curve([-77,-62],[-125,-6],[-85,82],[-105,135],3,.68);p.curve([67,-78],[113,-18],[70,72],[96,108],2.7,.55);
      p.shade(2,63,23,5,0,.72);p.oval(-76,48,6,9,1.3,.7);p.oval(-76,65,4,8,1,.6);
      p.oval(47,40,1.5,1.5,1,.65);
      for(let j=0;j<5;j++)p.curve([-86-j*3,-68+j*29],[-113,-36+j*25],[-73,-15+j*25],[-102,11+j*25],1,.55);
    }
  }
  function profile(d,x,y,scale,s,{flip=1,male=false,angle=0,closed=false,jewellery=true}={}){
    const p=pen(d,x,y,scale,angle,flip),b=closed?.1:s.blink;
    p.curve([-37,-121],[5,-141],[45,-109],[43,-69],2.2,.8);
    p.curve([43,-69],[40,-43],[55,-27],[72,-7],1.8,.85);p.line([[72,-7],[57,1],[58,17],[66,23],[56,30]],1.5,.8);
    p.curve([56,30],[63,43],[46,46],[47,59],1.8,.8);p.curve([47,59],[29,84],male?[-8,89]:[5,91],male?[-33,62]:[-18,66],male?2.3:1.8,.8);
    p.curve([-33,62],[-36,93],[-61,115],[-79,125],1.6,.7);p.curve([5,81],[-4,104],[21,122],[45,128],1.5,.7);
    p.curve([20,-38],[31,-45*b],[42,-44*b],[48,-35],1.6,.8);if(b>.5)p.oval(37,-35,2.4,4,1,.7);
    p.curve([17,-57],[31,-65],[44,-61],[50,-54],male?3:1.7,.7);
    p.curve([-28,-21],[-51,-42],[-58,12],[-32,17],1.2,.65);p.curve([-33,-12],[-44,-20],[-41,2],[-33,6],1,.4);
    if(male){for(let j=0;j<8;j++)p.curve([-42+j*10,-109],[-63+j*15,-148],[-31+j*12,-142],[-27+j*10,-111],2,.7);p.shade(-35,34,13,35,0,.38);}
    else{p.shade(-41,-90,40,54,-.2,.8);p.shade(-63,6,25,78,-.2,.75);p.curve([-32,-121],[-104,-124],[-116,-28],[-86,73],2.5,.85);p.curve([-86,73],[-108,132],[-51,166],[-54,200],2,.7);
      for(let j=0;j<6;j++)p.curve([-47-j*6,-112],[-113,-73+j*18],[-71,3+j*17],[-93,40+j*18],1.1,.55);
      for(let j=0;j<4;j++)p.line([[22+j*7,-40],[21+j*7,-48-j%2*4]],1,.65);p.shade(59,25,8,3,0,.75);if(jewellery)p.oval(-34,29,5,9,1.3,.75);
    }
    p.shade(8,64,23,11,-.15,.22);p.erase(35,-5,9,19);p.erase(-11,-68,12,10);
  }
  function bath(s){
    const d=drawing(),p=pen(d,-15,25,1,Math.sin(s.t*.35)*.015);
    // The back, raised arm and bath linen suggest an adult figure without explicit detail.
    p.curve([-28,-181],[-80,-163],[-116,-106],[-107,-40],2,.9);
    p.curve([-107,-40],[-88,20],[-110,83],[-124,120],2,.8);
    p.curve([10,-177],[55,-158],[70,-98],[41,-42],2,.8);
    p.curve([41,-42],[22,3],[35,49],[62,84],2,.8);
    p.curve([62,84],[107,126],[64,171],[-4,166],2.4,.8);
    p.curve([-124,120],[-148,156],[-96,199],[-4,166],2,.85);
    p.curve([-74,159],[-31,204],[19,249],[106,256],2,.8);p.curve([106,256],[152,258],[160,282],[128,288],1.4,.7);
    p.curve([30,161],[46,209],[118,215],[162,230],1.8,.7);p.curve([162,230],[187,238],[192,258],[168,258],1.4,.7);
    p.curve([-79,-135],[-140,-166],[-153,-224],[-69,-260],2,.8);p.curve([-62,-118],[-104,-156],[-120,-209],[-57,-238],1.4,.65);
    p.curve([22,-151],[95,-188],[123,-147],[91,-79],2,.8);p.curve([91,-79],[68,-40],[72,-19],[109,-6],1.8,.8);
    p.curve([109,-6],[122,-5],[136,7],[135,14],1,.8);
    p.curve([-36,-143],[-57,-87],[-32,-11],[-41,49],1,.4);
    p.shade(-88,-56,26,89,.1,.4);p.shade(24,-89,25,67,-.3,.32);p.shade(-43,126,69,34,0,.5);p.shade(33,211,57,15,.5,.3);
    p.erase(-56,-46,13,52,-.1);p.erase(-18,137,35,10);p.erase(95,244,36,7);
    face(d,-21,-222,.44,s,{angle:-.28,flip:-1,closed:true});
    p.curve([-115,67],[-54,106],[20,65],[65,87],3,.6);p.curve([-115,67],[-149,108],[-119,198],[-50,217],3,.65);
    for(let j=0;j<9;j++)p.curve([-111+j*18,78],[-160+j*27,127],[-70+j*20,158],[-60+j*15,194],.9,.5);
    p.oval(115,70,100,23,2,.75);p.curve([15,70],[25,153],[190,155],[215,70],1.5,.7);
    for(let j=0;j<5;j++)p.oval(115+Math.sin(s.t*.8+j)*6,71,16+j*14,3+j*2,.7,.25);
    return d;
  }
  function mirror(s){
    const d=drawing(),p=pen(d);
    p.oval(0,-29,221,291,2,.6);p.oval(0,-29,231,303,1,.25);
    face(d,-13,-52,1.1,s,{angle:-.09+Math.sin(s.t*.28)*.035,aloof:Math.sin(s.t*.2)>.4,threeQuarter:true});
    p.curve([-97,129],[-157,143],[-198,194],[-201,259],2,.8);p.curve([88,126],[162,142],[182,198],[187,260],2,.8);
    p.curve([-116,155],[-31,199],[26,193],[105,153],1.6,.55);
    p.curve([-112,164],[-91,215],[-39,220],[-15,188],1.5,.65);p.curve([-15,188],[12,222],[64,211],[99,163],1.5,.65);
    p.line([[-151,172],[-124,201]],1.3,.55);p.line([[122,168],[101,200]],1.3,.55);
    p.shade(-74,212,37,11,.16,.28);p.shade(49,213,34,11,-.16,.27);
    const approach=.5+.5*Math.sin(s.t*.48),hx=42+(1-approach)*60,hy=80+(1-approach)*40;
    p.curve([171,257],[184,204],[hx+19,hy+45],[hx,hy],2,.8);
    p.curve([143,252],[140,198],[hx-24,hy+35],[hx-17,hy-8],1.6,.8);
    for(let j=0;j<4;j++)p.curve([hx-17+j*6,hy+3],[hx-31+j*6,hy-27],[hx-15+j*6,hy-30],[hx-8+j*6,hy-3],1,.8);
    p.line([[hx-7,hy-5],[hx-49,hy-60],[hx-55,hy-55],[hx-15,hy+1]],3,.9);
    p.shade(hx-51,hy-57,5,11,-.5,.8);
    p.line([[-252,274],[250,274]],2,.55);p.oval(-160,253,47,10,1.3,.6);p.oval(-160,250,42,29,1,.4);
    p.line([[95,273],[95,236],[111,236],[111,273]],2,.65);p.shade(150,217,27,38,-.2,.3);
    return d;
  }
  function torso(d,x,y,scale,s,male=false,flip=1,arm='rest'){
    const p=pen(d,x,y,scale,0,flip),shape=male?anatomy.apollo:anatomy.venus,h=shape.shoulder,w=shape.waist,hip=shape.hip;
    face(d,x,y-150*scale,.52*scale,s,{male,flip,angle:Math.sin(s.t*.3)*.035});
    if(male){
      p.line([[-29,-89],[-h,-73],[-h-6,-37]],2.8,.85);p.line([[29,-89],[h,-73],[h+5,-36]],2.8,.85);
      p.curve([-h-6,-37],[-91,8],[-w,43],[-w,68],2.4,.85);p.curve([h+5,-36],[91,7],[w,39],[w,68],2.4,.85);
      p.line([[-w,68],[-hip,109],[-hip+7,157]],2.3,.8);p.line([[w,68],[hip,109],[hip-8,157]],2.3,.8);
      p.curve([-79,-38],[-51,-22],[-25,-22],[-8,-31],1.5,.65);p.curve([8,-31],[29,-22],[54,-23],[80,-39],1.5,.65);
      p.line([[0,-31],[0,21]],1,.5);for(let j=0;j<3;j++)p.line([[-24,9+j*16],[0,14+j*16],[24,9+j*16]],.9,.4);
      p.curve([-h,-52],[-149,-19],[-142,48],[-112,84],2.8,.8);
      if(arm==='reach')p.curve([h,-52],[136,-30],[155,-7],[169-s.meeting*16,7],2.8,.8);
      else if(arm==='lyre')p.curve([h,-52],[h+20,0],[35,70],[16+Math.sin(s.t*2.7)*10,90],2.8,.8);
      else p.curve([h,-52],[151,-17],[145,44],[115,82],2.8,.8);
      p.line([[-hip-6,75],[hip+5,91],[-hip+5,151]],2.5,.7);p.line([[-hip+5,151],[hip-5,151]],1.7,.65);
      p.curve([-hip+8,151],[-61,188],[-46,218],[-49,255],2.3,.8);p.curve([-20,151],[-17,190],[-22,225],[-21,254],1.6,.65);
      p.curve([20,151],[22,187],[37,220],[33,254],1.8,.7);p.curve([hip-8,151],[71,188],[62,224],[62,255],2.3,.8);
      p.shade(-87,-1,18,57,.2,.45);p.shade(85,-3,19,55,-.2,.4);p.shade(-48,198,12,43,0,.32);p.erase(-47,-51,28,8);
    }else{
      p.curve([-25,-89],[-59,-88],[-h,-65],[-h-3,-29],1.9,.85);p.curve([25,-89],[62,-86],[h,-61],[h+3,-29],1.9,.85);
      p.curve([-h-3,-29],[-87,1],[-w-7,35],[-w,61],1.9,.85);p.curve([h+3,-29],[87,1],[w+7,35],[w,61],1.9,.85);
      p.curve([-w,61],[-64,83],[-hip-13,102],[-hip,151],2.2,.85);p.curve([w,61],[66,83],[hip+13,102],[hip,151],2.2,.85);
      p.curve([-hip,151],[-91,192],[-116,229],[-121,260],2,.75);p.curve([hip,151],[91,193],[116,229],[121,260],2,.75);
      p.curve([-h+4,-58],[-46,-25],[-15,-24],[0,-47],1.8,.75);p.curve([0,-47],[16,-24],[47,-25],[h-4,-58],1.8,.75);
      p.curve([-57,-35],[-45,-2],[-16,2],[-6,-15],1.2,.6);p.curve([6,-15],[18,2],[47,-2],[57,-35],1.2,.6);
      p.curve([-h,-54],[-113,-14],[-116,41],[-88,81],1.7,.75);
      if(arm==='reach')p.curve([h,-54],[120,-24],[144,-5],[169-s.meeting*16,7],1.7,.75);
      else p.curve([h,-54],[113,-14],[116,41],[88,81],1.7,.75);
      p.curve([-hip,113],[-40,142],[30,98],[hip,112],2.5,.65);
      for(let j=0;j<7;j++)p.curve([-85+j*28,119],[-92+j*29,161],[-93+j*31,213],[-114+j*38,259],1.2,.55);
      p.shade(-57,33,12,38,.15,.4);p.shade(60,37,12,39,-.15,.35);p.shade(-83,129,20,39,-.2,.4);p.shade(83,131,19,40,.2,.35);p.erase(-54,101,17,23);
    }
  }
  function olympus(s){
    const d=drawing(),p=pen(d),reach=s.meeting;
    torso(d,-149+reach*14,39,.88,s,true,1,'reach');torso(d,148-reach*14,39,.88,s,false,-1,'reach');
    for(let j=0;j<11;j++){const a=Math.PI+j*Math.PI/11;p.oval(-138+Math.cos(a)*46,-91+Math.sin(a)*33,7,3,1,.6);}
    p.oval(0,44,10,7,1,.7);
    p.curve([-274,48],[-322,151],[-223,171],[-236,57],3,.75);p.line([[-274,48],[-236,57]],2,.7);
    for(let j=0;j<6;j++)p.line([[-271+j*6,55],[-267+j*6,136]],.9,.6);
    for(let j=0;j<12;j++){const x=-265+j*46;p.line([[x,276],[x+10,281]],1,.3);}
    p.shade(-12,220,210,14,0,.22);return d;
  }
  function fan(s){
    const d=drawing(),p=pen(d),lift=.5+.5*Math.sin(s.t*.44);
    face(d,0,-94,.91,s,{angle:-.12+lift*.1,aloof:lift>.65});
    p.curve([-57,55],[-139,48],[-183,130],[-179,244],2,.8);p.curve([79,58],[157,86],[194,151],[211,256],2,.8);
    p.curve([-132,100],[-98,154],[49,161],[140,89],2,.7);p.curve([-179,244],[-42,232],[94,279],[211,256],2,.7);
    p.shade(-125,172,40,67,-.2,.38);p.shade(156,186,37,77,-.3,.35);
    const cy=154-lift*73,open=.75+lift*.22;
    const fp=pen(d,26,cy,1,-.15+Math.sin(s.t*.4)*.06);
    fp.curve([0,24],[-102,-59],[-97,-121],[-135,-138],2,.7);
    const rim=[];
    for(let j=0;j<=16;j++){const a=Math.PI*1.08+j*Math.PI*.84/16,x=Math.cos(a)*171*open,y=Math.sin(a)*171*open;rim.push([x,y]);fp.line([[0,24],[x,y]],j%4===0?2:1,.7);if(j%2===0)fp.shade(x*.68,y*.68+8,12,29,a,.22);}
    fp.line(rim,2.4,.8);fp.oval(0,24,8,7,1,.8);
    p.curve([114,238],[134,186],[82,cy+40],[41,cy+27],2,.7);return d;
  }
  function elegy(s){
    const d=drawing(),p=pen(d),turn=.12+Math.sin(s.t*.23)*.025;
    face(d,-119,-105,.8,s,{angle:turn,closed:true,sad:true});
    p.curve([-172,23],[-227,55],[-234,155],[-200,245],2,.8);p.curve([-42,28],[11,88],[-54,173],[-32,254],1.8,.8);
    p.curve([-202,246],[-153,277],[-76,239],[-32,254],2,.7);p.curve([-160,71],[-125,112],[-72,132],[-48,101],1.8,.8);
    p.curve([-48,101],[-31,74],[-80,46],[-101,54],1.5,.8);
    p.line([[118,-22],[257,-22],[270,252],[104,252],[118,-22]],2,.65);p.line([[113,104],[264,104]],1.5,.6);
    // A rubbed-out companion remains as a faint charcoal memory on the empty chair.
    const ghost=pen(d,188,47,1);ghost.oval(0,-126,39,52,1,.18*(1-s.erase));
    ghost.curve([-29,-72],[-69,-39],[-74,76],[-62,99],1.2,.18*(1-s.erase));ghost.curve([26,-72],[57,-31],[59,63],[76,99],1.2,.18*(1-s.erase));
    p.shade(-172,130,38,100,.1,.45);p.erase(-126,23,20,45);p.erase(183,-59,58,102);
    for(let j=0;j<8;j++){const y=((s.t*13+j*63)%530)-220,x=84+Math.sin(j*3+s.t*.3)*150;p.curve([x,y],[x+17,y+2],[x+23,y+16],[x+5,y+18],.9,.5);}
    return d;
  }
  function romance(s){
    const d=drawing(),near=s.meeting*48,tilt=s.meeting*.09;
    face(d,-128+near,-77,.85,s,{angle:.13+tilt,male:true,closed:s.meeting>.8});
    face(d,128-near,-77,.85,s,{angle:-.13-tilt,flip:-1,closed:s.meeting>.8});
    const p=pen(d);
    p.curve([-171,55],[-248,83],[-265,169],[-252,268],2,.8);p.curve([174,55],[247,85],[265,163],[251,268],2,.8);
    p.curve([-199,116],[-134,151],[-68,191],[-3,161],2,.8);p.curve([200,117],[130,153],[63,179],[3,161],1.8,.8);
    for(let j=0;j<4;j++)p.curve([-15+j*10,163],[-23+j*11,142],[-14+j*11,127],[-4+j*9,142],1,.7);
    p.shade(-210,190,43,78,-.2,.4);p.shade(210,190,43,78,.2,.4);p.erase(-154,81,18,38);p.erase(154,81,18,38);
    return d;
  }
  function hand(d,x,y,scale=1,angle=0){
    const p=pen(d,x,y,scale,angle);
    p.curve([-21,34],[-28,7],[-26,-13],[-15,-23],1.6,.75);p.curve([20,34],[32,5],[25,-13],[17,-25],1.5,.75);
    for(let j=0;j<4;j++){const xx=-14+j*10,tip=-44-(j===1?10:0);p.curve([xx-3,0],[xx-8,-21],[xx-4,tip],[xx,tip],1,.7);p.curve([xx,tip],[xx+5,tip],[xx+5,-20],[xx+4,-3],.9,.65);}
    p.curve([-18,13],[-50,-18],[-37,-29],[-18,-9],1.2,.7);p.shade(-13,10,9,23,0,.24);
  }
  function waterHands(s){
    const d=drawing(),p=pen(d),lift=.5+.5*Math.sin(s.t*.65),yy=126-lift*127;
    face(d,0,-103,1,s,{angle:.13,closed:lift>.65,threeQuarter:true});
    p.curve([-63,61],[-174,70],[-188,156],[-163,241],2,.8);p.curve([87,59],[177,81],[192,159],[164,241],2,.8);
    p.curve([-163,241],[-128,204],[-102,yy+58],[-48,yy+18],1.8,.8);p.curve([164,241],[125,201],[97,yy+52],[41,yy+15],1.8,.8);
    hand(d,-39,yy+22,.68,-.25);hand(d,39,yy+22,.68,.25);
    p.oval(0,264,218,35,2.4,.75);p.curve([-218,264],[-184,339],[179,339],[218,264],2,.65);
    for(let j=0;j<16;j++){const age=(s.t*.5+j/16)%1,x=(hash(j)-.5)*135,y=yy+20+age*130;p.oval(x,y,1.5,4+age*3,1,.4*lift);}
    p.shade(-143,163,26,70,.2,.4);p.shade(145,164,26,70,-.2,.4);return d;
  }
  function hairGathering(s){
    const d=drawing(),p=pen(d),pull=.5+.5*Math.sin(s.t*.45);
    profile(d,-20,-83,1.12,s,{flip:-1,angle:-.13,closed:true});
    p.curve([-70,65],[-154,49],[-185,136],[-175,255],2,.8);p.curve([43,56],[139,58],[184,171],[170,261],2,.8);
    p.curve([125,135],[211,38],[153,-113],[77,-160-pull*20],2,.8);p.curve([93,123],[168,32],[114,-97],[48,-153-pull*20],1.7,.75);
    hand(d,69,-140-pull*17,.57,-.8);
    p.curve([-135,137],[-200,5],[-134,-156],[24,-166-pull*12],2,.8);hand(d,22,-139-pull*12,.53,.9);
    for(let j=0;j<7;j++)p.curve([12+j*8,-196],[61,-162-pull*25],[111,3],[56+j*5,94],1.4,.6);
    p.curve([-172,202],[-31,252],[83,189],[171,210],3,.7);
    for(let j=0;j<7;j++)p.curve([-147+j*47,217],[-154+j*51,240],[-149+j*52,263],[-153+j*54,286],1,.5);
    p.shade(-126,150,26,74,.1,.4);p.shade(131,144,31,76,-.15,.42);return d;
  }
  function mascara(s){
    const d=drawing(),p=pen(d,0,0,1,-.08),blink=s.blink,brush=.5+.5*Math.sin(s.t*1.4);
    p.curve([-252,-80],[-164,-198],[40,-184],[134,-81],2.7,.75);
    p.curve([-247,-54],[-152,-126],[16,-139],[113,-57],3,.9);
    p.curve([-247,-54],[-152,15*blink],[26,19*blink],[113,-57],1.7,.7);
    p.oval(-57,-53,32,39*blink,1.5,.85);p.oval(-57,-53,10,23*blink,2,.8);p.shade(-57,-53,10,21,0,.65);
    for(let j=0;j<14;j++){const x=-222+j*23,y=-67-Math.sin(j/13*Math.PI)*47;p.curve([x,y],[x-11,y-15],[x-13,y-25],[x-9,y-37],1.8,.8);}
    p.curve([124,-107],[109,-31],[135,4],[174,30],1.5,.5);p.curve([-202,36],[-114,82],[7,83],[71,28],1,.35);
    const bx=35+brush*29,by=-142+brush*39;
    p.line([[bx+27,by+9],[bx+166,by+36]],6,.75);p.line([[bx-33,by-1],[bx+28,by+10]],4,.9);
    for(let j=0;j<13;j++)p.line([[bx-32+j*5,by-8+j*.14],[bx-32+j*5,by+8+j*.14]],1.7,.8);
    hand(d,bx+183,by+58,.64,-.7);
    p.shade(-112,-132,114,19,-.1,.4);p.shade(-228,-8,17,68,.4,.3);p.erase(-98,-53,12,17);return d;
  }
  function earring(s){
    const d=drawing(),p=pen(d),fasten=ease((.5+.5*Math.sin(s.t*.52))/.8),hx=-80,hy=64-fasten*112;
    profile(d,-27,-83,1.22,s,{angle:.08,jewellery:false});
    p.curve([-107,64],[-167,91],[-173,177],[-180,270],2,.8);p.curve([30,82],[143,101],[185,183],[178,268],2,.8);
    p.curve([149,250],[104,173],[hx+62,hy+52],[hx+10,hy+14],2,.8);p.curve([174,245],[139,154],[hx+74,hy+32],[hx+26,hy-8],1.7,.75);
    hand(d,hx+9,hy+33,.55,.3);p.oval(hx,hy,7,10,1.4,.9);p.oval(hx,hy+20,5,11,1.2,.85);p.erase(hx-2,hy+18,2,5);
    p.curve([-153,128],[-53,172],[54,158],[117,121],2,.65);p.shade(-129,179,25,72,-.1,.4);p.shade(132,182,29,79,-.3,.4);
    p.oval(69,286,54,10,1.4,.5);p.oval(64,278,8,7,1,.65);return d;
  }
  function lyreAndRose(s){
    const d=drawing(),p=pen(d),strum=Math.sin(s.t*2.7)*(6+s.mid*7);
    torso(d,-131,59,1.04,s,true,1,'lyre');profile(d,160,-101,.68,s,{flip:-1,angle:.08});
    p.curve([139,-13],[198,-8],[216,43],[204,72],2,.8);p.curve([204,72],[198,88],[181,104],[184,126],2,.8);
    p.curve([184,126],[232,150],[241,207],[246,266],2,.8);
    p.curve([120,2],[77,27],[63,67],[86,88],1.8,.75);p.curve([86,88],[108,100],[111,120],[106,130],1.8,.75);
    p.curve([106,130],[70,165],[80,220],[103,265],1.8,.75);
    p.curve([86,88],[124,127],[173,115],[204,72],2,.65);
    p.curve([-204,10],[-265,176],[-62,211],[-74,11],3,.85);p.line([[-204,10],[-74,11]],2,.8);
    for(let j=0;j<8;j++)p.line([[-194+j*15,18],[-179+j*11,160]],1,.65);
    hand(d,-114+strum,153,.43,.65);
    p.curve([219,69],[186,101],[119,95],[81,56],1.7,.7);p.line([[78,61],[68,-7]],1.4,.65);
    for(let j=0;j<6;j++)p.oval(68+Math.cos(j)*9,-12+Math.sin(j)*8,8,5,1,.6);
    for(let j=0;j<10;j++){const a=Math.PI+j*Math.PI/10;p.oval(-131+Math.cos(a)*49,-107+Math.sin(a)*34,7,3,1.2,.7);}
    p.shade(214,157,24,76,-.2,.4);return d;
  }
  function divineConfidence(s){
    const d=drawing(),p=pen(d),lean=Math.sin(s.t*.4)*5+s.meeting*20;
    profile(d,-125+lean,-87,.9,s,{male:true,angle:.1});profile(d,109-lean,-89,.83,s,{flip:-1,angle:-.12});
    p.line([[-166,32],[-254,56],[-260,96]],2.8,.85);p.curve([-260,96],[-224,144],[-210,204],[-211,269],2.6,.8);
    p.line([[-67,46],[-18,67],[-23,105]],2.6,.8);p.curve([-23,105],[-47,157],[-55,210],[-56,269],2.4,.75);
    p.curve([154,22],[202,32],[215,75],[194,100],2,.8);p.curve([194,100],[168,139],[227,177],[229,267],2,.8);
    p.curve([63,38],[18,72],[62,123],[68,149],1.8,.8);p.curve([68,149],[30,193],[35,235],[38,269],1.8,.8);
    p.line([[-224,87],[-40,217]],2.6,.7);p.curve([61,98],[110,151],[165,128],[204,84],2,.7);
    p.shade(183,167,18,42,-.2,.35);p.erase(177,134,11,20);
    p.curve([-188,118],[-103,151],[-49,178],[10,122],2,.8);hand(d,21,107,.5,.5);
    for(let j=0;j<9;j++){const a=Math.PI+j*Math.PI/9;p.oval(-147+lean+Math.cos(a)*36,-170+Math.sin(a)*24,6,3,1,.7);}
    p.shade(-185,165,25,83,-.2,.5);p.shade(191,167,29,84,.2,.35);return d;
  }
  function shoulderGlance(s){
    const d=drawing(),p=pen(d),turn=Math.sin(s.t*.45)*.045;
    profile(d,28,-95,1.05,s,{flip:-1,angle:.12+turn});
    p.curve([-64,68],[-155,74],[-215,166],[-196,276],2,.8);p.curve([65,60],[179,101],[184,186],[204,267],2,.8);
    p.curve([-111,108],[-62,145],[29,171],[114,106],2,.7);p.curve([-67,95],[-36,156],[-3,214],[-14,266],1.3,.5);
    const open=.5+.5*Math.sin(s.t*.6);for(let j=0;j<12;j++){const a=-Math.PI*.9+j*.16;p.line([[100,208],[100+Math.cos(a)*105*open,208+Math.sin(a)*105]],1.3,.6);}
    p.curve([163,187],[144,197],[118,211],[101,208],1.7,.7);p.shade(-152,183,33,79,-.2,.45);p.shade(138,177,31,72,.25,.35);return d;
  }
  function fanClose(s){
    const d=drawing(),p=pen(d),tap=Math.sin(s.t*.9)*8;
    face(d,-15,-40,1.5,s,{angle:-.08,aloof:Math.sin(s.t*.22)>.1,threeQuarter:true});
    p.curve([-132,193],[-92,228],[-29,254],[71,217],1.8,.6);
    p.line([[42,253],[26+tap,46],[47+tap,43],[65,250]],3,.75);
    for(let j=0;j<5;j++)p.line([[45+j*4,239],[29+j*3+tap,47]],1,.5);
    hand(d,67,252,.65,-.2);p.shade(40+tap,139,8,83,-.1,.45);return d;
  }
  function unsentLetter(s){
    const d=drawing(),p=pen(d),breath=Math.sin(s.t*.45)*3;
    profile(d,-74,-100,.98,s,{angle:.23,closed:true});
    p.curve([-147,24],[-209,76],[-195,188],[-200,275],2,.8);p.curve([-24,31],[66,67],[80,176],[67,269],1.8,.8);
    p.curve([-146,133],[-81,197],[22,177],[62,123+breath],1.8,.8);p.line([[34,64+breath],[150,87+breath],[127,179+breath],[15,153+breath],[34,64+breath]],1.3,.6);
    for(let j=0;j<5;j++)p.line([[46,90+j*13+breath],[123-j%2*20,104+j*13+breath]],.8,.35);
    hand(d,47,181+breath,.45,.5);p.shade(-154,166,28,91,-.1,.45);p.erase(-18,137,19,32);
    p.line([[190,-241],[273,-241],[273,270],[190,270],[190,-241]],1.4,.4);return d;
  }
  function windowFace(s){
    const d=drawing(),p=pen(d);
    face(d,-24,-34,1.37,s,{angle:.16,sad:true,threeQuarter:true});
    p.line([[184,-308],[184,290]],2,.5);p.line([[-279,109],[270,109]],1,.28);
    for(let j=0;j<19;j++){const x=-265+hash(j)*535,y=((s.t*22+j*47)%590)-300;p.line([[x,y],[x-4,y+28+hash(j+44)*25]],.8,.19);}
    hand(d,146,153,.82,-.22);p.curve([117,179],[88,218],[108,254],[90,292],1.5,.6);
    p.curve([-137,179],[-188,207],[-205,247],[-211,292],2,.7);p.shade(-156,230,31,73,-.2,.4);return d;
  }
  function almostKiss(s){
    const d=drawing(),p=pen(d),near=16+s.meeting*29;
    profile(d,-102+near,-77,1.05,s,{male:true,angle:.11,closed:s.meeting>.7});
    profile(d,99-near,-74,1.02,s,{flip:-1,angle:-.15,closed:s.meeting>.7});
    p.curve([-147,62],[-222,103],[-231,189],[-211,272],2.5,.8);p.curve([142,62],[223,115],[227,205],[214,272],2,.8);
    p.curve([179,143],[121,139],[68,79],[28,58],1.7,.7);hand(d,20,73,.52,-.65);
    p.shade(-182,199,33,78,.2,.45);p.shade(179,197,35,77,-.2,.37);return d;
  }
  function restingTogether(s){
    const d=drawing(),p=pen(d),settle=Math.sin(s.t*.4)*.025;
    face(d,-95,-83,.85,s,{male:true,angle:-.06,closed:true});face(d,62,-41,.85,s,{angle:-.42+settle,closed:true});
    p.curve([-147,51],[-214,69],[-229,201],[-205,275],2.5,.8);p.curve([111,82],[198,133],[217,215],[192,275],2,.8);
    p.curve([-181,119],[-152,233],[81,259],[150,176],2,.8);p.curve([-162,114],[-126,201],[58,226],[133,162],1.7,.75);
    hand(d,151,173,.5,.6);p.shade(-173,169,32,88,-.2,.45);p.shade(152,213,29,66,.2,.36);return d;
  }
  const builders={bath:[bath,waterHands,hairGathering],mirror:[mascara,mirror,earring],olympus:[olympus,lyreAndRose,divineConfidence],fan:[fan,shoulderGlance,fanClose],elegy:[elegy,unsentLetter,windowFace],romance:[romance,almostKiss,restingTogether]};
  function backdrop(s,pose){
    const d=drawing(),p=pen(d),shift=(pose-1)*11;
    // Lighter marks suggest a room or garden, leaving the central figure in charge.
    p.shade(-224,65,56,186,-.12,.14);p.shade(239,128,45,151,.13,.12);p.shade(0,296,271,20,0,.18);
    if(s.form==='bath'){
      for(let j=0;j<7;j++)p.line([[-300,-248+j*70],[297,-248+j*70]],.6,.2);
      for(let j=0;j<8;j++)p.line([[-296+j*85,-260],[-296+j*85,180]],.6,.18);
      p.line([[-285,-252],[-285,-68],[-184,-68],[-184,-252],[-285,-252]],1.6,.4);
      p.curve([-285,-252],[-273,-320],[-197,-320],[-184,-252],1.5,.4);p.line([[-235,-294],[-235,-68]],1,.3);
      for(let j=0;j<3;j++){p.line([[208,245+j*10],[290,245+j*10]],2,.4);p.curve([208,245+j*10],[198,248+j*10],[204,255+j*10],[210,255+j*10],1,.3);}
      p.oval(-251,242,22,6,1,.4);p.curve([-272,242],[-275,202],[-229,201],[-229,242],1.2,.4);
      for(let j=0;j<6;j++)p.oval(-210+hash(j)*390,307+Math.sin(j)*8,17+hash(j+50)*30,3,.6,.22);
    }else if(s.form==='mirror'){
      p.line([[-307,289],[310,289]],1.4,.4);p.line([[-302,301],[302,301]],.8,.25);
      p.line([[211,273],[211,226],[247,226],[247,273],[211,273]],1.3,.45);p.oval(229,219,8,7,1,.45);
      p.curve([237,216],[275,208],[280,227],[275,231],1,.45);p.oval(280,235,13,9,1,.45);
      p.oval(-250,268,22,7,1,.4);p.line([[-272,266],[-270,235],[-232,235],[-229,267]],1.3,.45);
      for(let j=0;j<5;j++)p.line([[-261+j*6,235],[-270+j*10,198-j%2*13]],1,.45);
      for(let j=0;j<5;j++)p.curve([260+j*10,-285],[245+j*10,-158],[284+j*8,6],[272+j*10,170],1,.2);
      p.shade(250,-165,31,104,-.12,.16);
    }else if(s.form==='olympus'){
      for(const x of [-289,284]){
        p.line([[x-22,-263],[x+22,-263],[x+22,252],[x-22,252],[x-22,-263]],1.5,.4);
        p.line([[x-33,-270],[x+33,-270]],2,.45);p.line([[x-31,260],[x+31,260]],2,.45);
        for(let j=0;j<4;j++)p.line([[x-15+j*10,-252],[x-15+j*10,243]],.8,.3);
        p.shade(x-12,0,9,241,0,.25);
      }
      for(let j=0;j<3;j++)p.line([[-327,273+j*15],[325,273+j*15]],1,.3);
      p.line([[-256,-284],[251,-284]],2,.35);
      for(let j=0;j<8;j++){const a=j*.45;p.oval(-252+j*17+shift,-279-Math.sin(a)*16,10,3,1,.35);}
    }else if(s.form==='fan'){
      for(let j=0;j<6;j++)p.curve([-300+j*9,-285],[-252+j*8,-127],[-305+j*11,117],[-271+j*8,260],1.4,.32);
      p.curve([-262,280],[-194,199],[172,230],[281,283],2,.4);p.curve([-261,280],[-152,317],[169,306],[281,283],1.3,.35);
      p.oval(254,209,22,8,1,.4);p.curve([233,209],[246,236],[244,263],[233,274],1,.35);p.curve([276,209],[263,236],[265,264],[276,274],1,.35);
      p.line([[253,208],[248,111]],1,.4);for(let j=0;j<5;j++)p.oval(247+Math.cos(j)*9,104+Math.sin(j)*7,8,5,1,.4);
      for(let j=0;j<10;j++){const xx=-207+(j%2)*432,yy=-263+Math.floor(j/2)*58;p.oval(xx,yy,7,13,.7,.18);}
    }else if(s.form==='elegy'){
      p.line([[206,-281],[292,-281],[292,89],[206,89],[206,-281]],1.2,.35);p.line([[249,-279],[249,89]],1,.3);
      for(let j=0;j<6;j++)p.line([[212,-247+j*52],[286,-247+j*52]],.8,.25);
      p.line([[-291,286],[293,286]],1.5,.35);p.oval(-259,269,17,5,1,.4);p.line([[-259,269],[-257,214]],1,.4);
      p.curve([-257,214],[-252,176],[-220,203],[-228,214],1,.4);for(let j=0;j<4;j++)p.oval(-226+j*4,216+j*4,7,2,1,.3);
    }else{
      p.line([[-312,261],[311,261]],2,.4);p.line([[-312,284],[311,284]],1.4,.35);
      for(let j=0;j<5;j++){const x=-302+j*150;p.curve([x,264],[x+18,273],[x-10,286],[x+4,301],1.5,.35);}
      p.oval(239,-228,29,29,1,.25);
      for(let j=0;j<8;j++){const x=-298+j*80,y=-131-hash(j)*55;p.line([[x,y+70],[x,y],[x+38,y-17],[x+72,y],[x+72,y+70]],.8,.22);}
      p.oval(-251,219,12,4,1,.4);p.line([[-258,219],[-258,168],[-244,168],[-244,219]],1.4,.4);
      p.curve([-251,164],[-267,143],[-246,132],[-251,119-Math.sin(s.t*1.6)*6],1,.35);
    }
    return d;
  }
  function texture(c,w,h,p){
    c.fillStyle=p[0];c.fillRect(0,0,w,h);const u=Math.min(w,h);
    const g=c.createRadialGradient(w*.49,h*.46,u*.1,w*.5,h*.5,Math.max(w,h)*.75);g.addColorStop(0,p[0]+'00');g.addColorStop(1,p[2]+'55');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();c.globalAlpha=.085;c.fillStyle=p[1];for(let j=0;j<1050;j++){const x=hash(j)*w,y=hash(j+1700)*h;c.fillRect(x,y,hash(j+3300)*1.6+.3,.45);}c.restore();
  }
  function shade(c,mark,s,p,seed){
    c.save();c.translate(mark.x,mark.y);c.rotate(mark.angle);c.beginPath();c.ellipse(0,0,mark.rx,mark.ry,0,0,tau);c.clip();
    c.save();c.scale(mark.rx,mark.ry);const gradient=c.createRadialGradient(0,0,0,0,0,1);gradient.addColorStop(0,p[1]+'eb');gradient.addColorStop(.58,p[1]+'a8');gradient.addColorStop(1,p[1]+'00');c.globalAlpha=Math.min(.92,s.shade*mark.alpha*1.8)*s.opacity;c.fillStyle=gradient;c.fillRect(-1,-1,2,2);c.restore();
    for(let j=0;j<68;j++){const x=(hash(seed+j*3)-.5)*mark.rx*2,y=(hash(seed+j*3+1)-.5)*mark.ry*2;c.globalAlpha=s.shade*mark.alpha*(.17+hash(j+2)*.35)*s.opacity;c.strokeStyle=p[1];c.lineWidth=.5+hash(j+3)*2.5*(1+s.bass*.25);c.beginPath();c.moveTo(x,y);c.lineTo(x+4+hash(j+8)*10,y-2-hash(j+9)*5);c.stroke();}c.restore();
  }
  function charcoalStroke(c,stroke,index,count,s,p){
    const amount=clamp(s.line*count-index),points=stroke.points;if(amount<=0)return;
    const end=Math.max(2,Math.ceil(points.length*amount));
    c.save();c.strokeStyle=p[1];c.lineCap='round';c.lineJoin='round';
    for(let pass=0;pass<3;pass++){
      c.beginPath();for(let j=0;j<end;j++){const [x,y]=points[Math.min(j,points.length-1)],jitter=(hash(index*53+j*7+pass)-.5)*(pass?2.3:.5);j?c.lineTo(x+jitter,y-jitter*.7):c.moveTo(x+jitter,y-jitter*.7);}
      c.globalAlpha=stroke.alpha*(pass?.19:.68)*s.opacity;c.lineWidth=stroke.width*(pass?1.5:1)*(1+s.mid*.2);c.stroke();
    }c.restore();
  }
  function liftedLight(c,mark,s,p){
    c.save();c.translate(mark.x,mark.y);c.rotate(mark.angle);c.globalAlpha=s.erase*.7*s.opacity;
    const g=c.createRadialGradient(0,0,0,0,0,Math.max(mark.rx,mark.ry));g.addColorStop(0,p[0]);g.addColorStop(1,p[0]+'00');c.scale(1,mark.ry/mark.rx);c.fillStyle=g;c.beginPath();c.arc(0,0,mark.rx,0,tau);c.fill();c.restore();
  }
  function drawStudy(c,w,h,base,p,pose,local,weight){
    const s={...base,pose,phase:local,line:.24+.76*ease(local/5),shade:ease((local-2)/6),erase:ease((local-9)/3),blow:ease((local-13)/3),opacity:weight,meeting:ease((local-2)/6)*(1-ease((local-13)/5))};
    const d=builders[s.form][pose](s),background=backdrop(s,pose),scale=Math.min(w/(h>w&&s.form!=='olympus'?560:680),h/790);
    const zoom=(s.form==='mirror'?1.06:1)+.025*Math.sin(s.t*.16+pose);
    c.save();c.translate(w*.5,h*.53);c.scale(scale*zoom,scale*zoom);
    background.shadows.forEach((mark,j)=>shade(c,mark,s,p,1901+j*71));
    background.strokes.forEach((stroke,j)=>charcoalStroke(c,stroke,j,background.strokes.length,s,p));
    d.shadows.forEach((mark,j)=>shade(c,mark,s,p,73+j*101));
    d.strokes.forEach((stroke,j)=>charcoalStroke(c,stroke,j,d.strokes.length,s,p));
    d.erasures.forEach(mark=>liftedLight(c,mark,s,p));
    // Excess carbon is carried off the page, rather than replaced by twinkling stars.
    for(let j=0;j<150;j++){
      const baseX=(hash(j+400)-.5)*520,baseY=(hash(j+900)-.5)*580,travel=s.blow*(100+hash(j+34)*460),x=baseX+travel,y=baseY-s.blow*(60+hash(j+80)*130)+Math.sin(s.t+j)*s.blow*14;
      c.save();c.globalAlpha=(.07+s.blow*.34)*(1-s.blow*.5)*s.opacity;c.fillStyle=p[1];c.translate(x,y);c.rotate(j+s.blow*2);const size=.6+hash(j+67)*2+s.treble*s.blow*1.5;c.fillRect(-size,-size,size*2,size*.8);c.restore();
    }
    c.restore();
    return d.strokes.length;
  }
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],view=viewAt(time,s.form),u=Math.min(w,h);
    c.save();texture(c,w,h,p);
    const strokes=drawStudy(c,w,h,s,p,view.index,view.local,1-view.blend);
    // The next pose is already present beneath the drifting carbon at the boundary.
    if(view.blend>0)drawStudy(c,w,h,s,p,view.next,0,view.blend);
    c.restore();
    if(options.showTitle!==false){c.save();c.textAlign='center';c.fillStyle=p[1];c.font=`${Math.max(14,u*.03)}px Georgia, serif`;c.fillText('CHARCOAL LOVER',w*.5,h*.055);c.globalAlpha=.65;c.font=`italic ${Math.max(11,u*.019)}px Georgia, serif`;c.fillText(forms.find(([id])=>id===s.form)[1],w*.5,h*.088);c.restore();}
    return{...s,scene:s.form,strokes};
  }
  return{forms,recipes,stateAt,viewAt,anatomy,backdrop,draw};
})();
