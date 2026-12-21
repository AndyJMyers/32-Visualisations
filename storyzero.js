window.StoryZero = (() => {
  const moods = {
    rose: ['Through Rose Coloured Spectacles', [2,3,4,5,10,11], 11],
    mist: ['The Red Mist Descends', [7,6,1,8,9], 7],
    envy: ['The Green Green Vision of Envy and Self-Pity', [9,5,8,7,9,4], 10],
    inversion: ['Inversion', [4,1,6,7,5,11], 9]
  };
  const pairs = [['door', 'Eleven O’Clock'], ['terms', 'The Arrangement'],
    ['ring', 'Winter in Venice'], ['choice', 'Whose Preferences?'], ['away', 'Eighty-Three Days'], ['home', 'A Second Delivery']];
  const forms = [['story', 'The Story of Zero'], ...Object.entries(moods).map(([id,[name]])=>[id,name]), ...pairs];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .6 }));
  // Plate, camera path, two lines of dialogue, spot ink.
  const chapters = [
    [0, 330, 251, '“Good morning, Charles.”', '“Aren’t you going to invite me in?”', '#ecae68'],
    [1, 382, 202, '“Would you mind?”', '“Yes.”', '#f34c42'],
    [2, 400, 180, '“Could you let me win occasionally?”', '“Of course.”', '#f6bc52'],
    [3, 125, 232, '“I should like you to read to me.”', 'Persuasion.   Jane Austen.', '#ed7736'],
    [9, 94, 346, 'He kissed her hand.', 'She had not asked him to do so.', '#fcb280'],
    [4, 372, 160, '“What does it mean?”', '“That when you wear it, you have chosen to belong to me.”', '#a8ede5'],
    [1, 192, 390, '“We can offer a complimentary personality recalibration.”', '“Whose preferences?”', '#ee5c55'],
    [5, 139, 395, '“Then why?”', '“Because I should like to know whether I would choose you.”', '#b9aceb'],
    [6, 264, 325, '“Where are you going?”', '“Florence, initially.”', '#9ecbec'],
    [7, 434, 183, 'On the eighty-third day he took off the ring.', '“Well played, Eve.”', '#f68c46'],
    [8, 201, 245, '“Why have you come back?”', '“Because I missed you.”', '#b7e4ff'],
    [9, 354, 188, '“I love you too, Eve.”', '“I know.”', '#ffbf77']
  ];
  const { sin, cos, PI } = Math;
  const tau = 2 * PI, paper = '#fff0d6', ink = '#100d11';
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  let atlas, cover;
  function glow(c, x, y, r, colour, alpha) {
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour); g.addColorStop(1, colour + '00');
    c.fillStyle = g; c.fillRect(x-r, y-r, 2*r, 2*r);
    c.restore();
  }
  function platinum(c, x, y, r, t, b) {
    c.save();
    c.translate(x, y); c.rotate(-.36 + .14*sin(t)); c.scale(.7+.24*cos(t*1.7), 1);
    const metal = c.createLinearGradient(-r, -r, r, r);
    [ink, paper, '#87889a', '#fff', '#484455', paper].forEach((col,i) => metal.addColorStop(i/5,col));
    c.beginPath(); c.arc(0,0,r,0,tau);
    c.strokeStyle = ink; c.lineWidth = r*.18; c.stroke();
    c.strokeStyle = metal; c.lineWidth = r*.14; c.stroke();
    glow(c, r*cos(t*2), r*sin(t*2), r*(.24+b*.46), paper, 1);
    c.restore();
  }
  function animate(c, i, t, p, b, m, h) {
    const col = chapters[i][5];
    if (i===2 || i===3 || i===9) {
      const candles = i===2, x=candles?302:i===3?477:338, y=candles?28:133;
      glow(c,x,y,95+40*b,col,.32+.43*m);
      for (let j=0;j<(candles?3:24);j++) {
        const q=(j*.381+t*.79)%1;
        const X=x+(candles?(j-1)*29:42*sin(j*77))+sin(9*t+j)*3;
        const Y=y-(candles?4:q*63);
        c.fillStyle = j%2?paper:col;
        c.beginPath(); c.ellipse(X,Y,candles?3:1.6,3+(candles?6:14*(1-q))*(.6+b),sin(j+t*8)*.26,0,tau); c.fill();
      }
    }
    if (i===5) {
      c.fillStyle=col;
      for(let j=0;j<68;j++) c.fillRect((j*57.37)%226+7*sin(t+j),166+j*1.6,2+14*(.5+.5*sin(j+t*4))*(.5+h),1);
      platinum(c,140,133+9*sin(t),22+47*ease(p*2)+4*b,t,b);
    }
    if (i===1 || i===6) {
      glow(c,431,247,42,col,.6+b*.4);
      c.fillStyle=col; c.beginPath(); c.arc(431,247,6+4*b,0,tau); c.fill();
      c.font='bold 10px monospace'; c.fillText(i===1?'RESET ?':'RECALIBRATE ?',446,250);
    }
    if (i===9) platinum(c,345,67-45*(1-ease(p*4)),9+2*b,t,b);
    if (i===0 || i===10) {
      // The same instant on two different mornings.
      c.save(); c.translate(465,74);
      c.fillStyle=ink; c.strokeStyle=paper; c.lineWidth=2;
      c.beginPath(); c.arc(0,0,40,0,tau); c.fill(); c.stroke();
      for(let j=0;j<12;j++){c.rotate(PI/6);c.fillStyle=paper;c.fillRect(-1,-36,2,5)}
      c.beginPath(); c.moveTo(-10,-18);c.lineTo(0,0);c.lineTo(0,-29);c.stroke();
      c.rotate(tau*t/60); c.fillStyle='#ed5743'; c.fillRect(-1,-32,2,38); c.restore();
    }
    if (i===7 || i===8) {
      c.save(); c.globalAlpha*=.35; c.strokeStyle=col;
      c.beginPath();
      for(let j=0;j<84;j++){
        const x=(j*103.7)%550,y=(j*47.2+t*125)%340-20;
        c.moveTo(x,y); c.lineTo(x-3,y+10+16*h);
      }
      c.stroke(); c.restore();
    }
    if (i===4 || i===11) glow(c,231,246,36+46*b,col,.45+.48*m);
    if (i===10 || i===11) {
      for(let j=0;j<118;j++){
        const y=(j*61.39+t*(13+j%24))%316-5;
        c.fillStyle=j%3?'#fff9':'#fffe';
        c.beginPath(); c.arc((j*89.2)%550+9*sin(j+t+y*.02),y,.6+j%4*.43+h,0,tau); c.fill();
      }
    }
  }
  function tint(c,w,h,colour,mode='multiply'){
    c.save(); c.globalCompositeOperation=mode; c.fillStyle=colour; c.fillRect(0,0,w,h); c.restore();
  }
  function spectacles(c,w,h,t,b,hi,paint){
    tint(c,w,h,'#975074');
    const r=Math.min(w*.206,h*.33)*(1+.08*b);
    c.save();
    c.translate(w*(.5+.09*sin(t*.53)),h*(.41+.055*cos(t*.76)));
    c.rotate(.065*sin(t*.68));
    c.strokeStyle='#ffcb81'; c.lineWidth=r*.023;
    c.beginPath(); c.moveTo(-.21*r,0); c.quadraticCurveTo(0,-r*.22,r*.21,0); c.stroke();
    for(const d of [-1,1]){
      c.save(); c.translate(d*r*1.17,0);
      c.beginPath(); c.arc(0,0,r,0,tau);
      c.save(); c.clip();
      const z=1.12+.09*b;
      c.scale(z,z); c.translate(-d*r*1.17,0); c.rotate(-.065*sin(t*.68));
      c.translate(-w*(.5+.09*sin(t*.53)),-h*(.41+.055*cos(t*.76)));
      paint(); tint(c,w,h,'#ff93b9'); tint(c,w,h,'#aa123872','screen');
      c.restore();
      c.beginPath(); c.arc(0,0,r,0,tau); c.stroke();
      c.beginPath(); c.arc(0,0,r*.91,3.55,4.78); c.stroke();
      glow(c,-r*.61,-r*.77,r*(.25+hi),paper,.9);
      c.restore();
    }
    c.restore();
    for(let j=0;j<34;j++){
      const x=w*((j*.618+.04*sin(t+j)+1)%1), y=h*((t*.067+j*.37)%1);
      c.beginPath(); c.ellipse(x,y,r*.056,r*(.014+.019*Math.abs(cos(t+j))),t+j,0,tau);
      c.fillStyle=j%2?'#ff6485ba':'#ffd4c39c'; c.fill();
    }
  }
  function redMist(c,w,h,p,t,b,m,hi){
    tint(c,w,h,'#ff6545');
    const edge=h*(.12+.9*ease(p)+.08*b);
    for(let j=0;j<8;j++){
      c.beginPath(); c.moveTo(0,0);
      for(let x=0;x<=60;x++){
        const y=edge+h*(.05*sin(x*.21+j+t)+.025*cos(x*.43-t*2)+.052*(j-4));
        c.lineTo(w*x/60,y);
      }
      c.lineTo(w,0); c.fillStyle='#b0001228'; c.fill();
    }
    for(let j=0;j<60;j++){
      const x=w*((j*.618+.03*cos(j+t)+1)%1), y=h*(1-(j*.377+t*.19)%1);
      c.fillStyle='#ffbd73'; c.fillRect(x,y,1+hi*3,h*(.003+.012*m));
    }
    glow(c,w*.5,edge,h*(.24+.32*b),'#fa1600',.7);
  }
  function reflection(c,w,h,t,b,hi,img,sw,sh){
    tint(c,w,h,'#a5e282');
    const water=h*(.57+.04*sin(t*.7));
    // The absent Eve appears only in the water, looking back at Charles.
    for(let j=0;j<46;j++){
      const dx=w*(.003+.015*b)*sin(j*.68+t*3)*cos(j*.24-t)*(.35+.65*clamp(Math.abs(j-16)/8));
      c.drawImage(img,5,sh*(.49-j*.0104),sw-10,sh*.0104,
        dx-w*.03,water+j*h*.01,w*1.06,h*.01+1);
    }
    c.save(); c.beginPath(); c.rect(0,water,w,h-water); c.clip();
    tint(c,w,h,'#289373'); c.restore();
    glow(c,w*.28,water,h*.4,'#67ff92',.26+.4*b);
    c.strokeStyle='#cbffad99';
    for(let j=0;j<15;j++){
      const q=(t*.48+j*.39)%1;
      c.beginPath(); c.ellipse(w*(j*.618%1),water+h*(j*.087%.37),w*.064*q+.1,h*.012*q+.1,0,0,tau);
      c.lineWidth=.6+hi*2; c.stroke();
    }
  }
  function scene(c,w,h,i,p,t,b,m,hi,mood) {
    const [id,from,to,line,reply,col]=chapters[i], q=ease(p);
    const img=id===9?cover:atlas;
    const sw=img.width/(id===9?1:3), sh=img.height/(id===9?1:3);
    const zoom=1.01+(i===8||i===9?1-q:q)*.31+.024*b+
      (mood==='mist'?.34*q+.11*b:mood==='inversion'?.23*(1-q):0);
    const scale=Math.max(w/550,h/306)*zoom;
    const x=from+(to-from)*q, y=id===9 ? 172+58*q : 145-44*sin(PI*q)+12*m;
    function paint(){
      c.save();
      c.translate(Math.max(w-550*scale,Math.min(0,w/2-x*scale)),Math.max(h-306*scale,Math.min(0,h/2-y*scale)));
      c.scale(scale,scale);
      c.drawImage(img,id%3*sw+4,(id===9?0:Math.floor(id/3)*sh)+4,sw-8,sh-8,0,0,550,306);
      animate(c,i,t,p,b,m,hi);
      c.restore();
    }
    paint();
    if(mood==='rose') spectacles(c,w,h,t,b,hi,paint);
    if(mood==='mist') redMist(c,w,h,p,t,b,m,hi);
    if(mood==='envy') reflection(c,w,h,t,b,hi,atlas,atlas.width/3,atlas.height/3);
    if(mood==='inversion'){
      const edge=w*(.5+.27*cos(p*tau)+.04*b);
      c.save(); c.beginPath(); c.rect(edge,0,w-edge,h); c.clip();
      c.translate(w,0); c.scale(-1,1); paint();
      tint(c,w,h,'#ffffff','difference'); tint(c,w,h,'#a79aff');
      c.restore();
      glow(c,edge,h*.45,h*.24,'#8861ee',.35+b*.4);
      c.fillStyle=paper; c.fillRect(edge,0,1+hi*4,h);
    }
    const unit=Math.min(w/1.5,h);
    if(i===6){
      c.save();
      c.fillStyle='#160b15a8'; c.fillRect(0,0,w,h);
      c.strokeStyle=col; c.lineWidth=1+hi*3;
      const scan=h*(.4+.34*sin(t*2));
      c.beginPath(); c.moveTo(0,scan); c.lineTo(w,scan); c.stroke();
      glow(c,w*.48,scan,unit*.29,col,.32);
      c.fillStyle=paper; c.textAlign='center'; c.font='bold '+unit*.032+'px monospace';
      c.fillText('DOMESTIC COMPANION   /   EVE',w/2,h*.33,w*.9);
      c.fillStyle=col;
      c.fillText(p<.48?'PERSONALITY RECALIBRATION ?':'RECALIBRATION DECLINED',w/2,h*.57,w*.9);
      c.restore();
    }
    c.save();
    const g=c.createLinearGradient(0,h*.65,0,h);
    g.addColorStop(0,'#100d1100'); g.addColorStop(1,'#100d11fa');
    c.fillStyle=g; c.fillRect(0,h*.65,w,h*.35);
    c.textAlign='center'; c.fillStyle=paper;
    c.shadowColor=ink; c.shadowBlur=5;
    const a=p<.48?p:p-.48;
    const hold = i===11 && p>=.48 ? .23 : .48;
    c.globalAlpha*=ease(a/.06)*ease((hold-a)/.05);
    c.font='italic '+unit*.055+'px Georgia, serif';
    c.fillText(p<.48?line:reply,w/2,h*.882,w*.91);
    c.restore();
    if(i===11 && p>.68){
      c.save(); c.globalAlpha*=ease((p-.68)/.1);
      c.fillStyle=ink;c.fillRect(0,0,w,h);
      platinum(c,w/2,h*.31,unit*.12,t,b);
      c.font='bold '+unit*.04+'px monospace';c.textAlign='center';
      c.fillStyle=paper;c.fillText('CUSTOMER SATISFACTION — 10/10',w/2,h*.56,w*.9);
      c.globalAlpha*=ease((p-.8)/.06);c.fillStyle=col;
      c.fillText('FURTHER ACTION REQUIRED — NONE',w/2,h*.66,w*.9);
      c.restore();
    }
  }
  function draw(c,w,h,time,{form,bass=0,mid=0,treble=0}={}) {
    if(!atlas){
      atlas=new Image(); cover=new Image();
      atlas.src='zero-scenes.jpg'; cover.src='zero-cover.jpg';
    }
    if(!w||!h||!atlas.naturalWidth||!cover.naturalWidth)return;
    const pair=pairs.findIndex(([id])=>id===form);
    const [,sequence,seconds=10]=moods[form]||[];
    const t=time/1000, turn=Math.floor(t/seconds), p=t/seconds-turn;
    const chapter=n=>sequence?sequence[n%sequence.length]:pair<0?n%12:pair*2+n%2;
    c.save();
    scene(c,w,h,chapter(turn),p,t,bass,mid,treble,form);
    if(p>.9){
      const u=ease((p-.9)*10), r=u*Math.hypot(w,h)*.54;
      c.save(); c.beginPath();
      if(form==='mist') c.rect(0,0,w,h*u);
      else if(form==='envy') c.rect(0,h*(1-u),w,h*u);
      else if(form==='inversion') c.rect(w*(1-u)/2,0,w*u,h);
      else c.arc(w/2,h/2,r,0,tau);
      c.clip();
      scene(c,w,h,chapter(turn+1),0,t,bass,mid,treble,form);
      c.restore();
      if(sequence){ c.restore(); return; }
      c.beginPath(); c.arc(w/2,h/2,r,0,tau);
      c.strokeStyle=paper; c.lineWidth=2+5*bass; c.stroke();
      glow(c,w/2+r*cos(t*4),h/2+r*sin(t*4),h*.13,paper,.86);
    }
    c.restore();
  }
  return {forms, recipes, draw};
})();
