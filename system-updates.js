window.SystemUpdates = (() => {
  const forms=[['disk','Insert Disk'],['eula','Terms of Surrender'],['candy','Candy-Coated Catastrophe'],['hr','Human Resources'],['blue','Blue Screen Rhapsody'],['progress','Progress Without Purpose']];
  const recipes=forms.map(([form,name])=>({form,name,theme:0,speed:1,size:1,count:8,grasp:.5,smiles:0,insanity:.7}));
  const palettes={disk:['#071d16','#12372a','#a0e8a4','#eed58b'],eula:['#207c82','#c9c6bd','#16286a','#191f2a'],candy:['#251438','#753a89','#fa98c7','#77e8df'],hr:['#ece4de','#d6c3c6','#98485a','#354456'],blue:['#061789','#102a9c','#e9f3ff','#a9d4f0'],progress:['#101827','#243c54','#74e8cf','#e8ad66']};
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const hash=n=>{const x=Math.sin(n*127.1+19)*43758.54;return x-Math.floor(x);};
  const percentages=[1,88,14,63,99,2,100,41,97,3,88,14,99];
  const messages=[
    ['SYNTAX ERROR','Unexpected optimism at line 1.','RETRY / REGRET'],
    ['INSERT DISK','Insert disk 4. Now insert disk 2.','THE OTHER DRIVE'],
    ['ERROR','Restart in progress. Restart unavailable.','RESTART RESTART'],
    ['CONNECTION REFUSED','Your patience could not be authenticated.','WAIT HARDER'],
    ['BACKUP CHECK','I hope you made a backup first?','PROBABLY'],
    ['DO NOT UNPLUG','Please do not unplug your computer. Ever.','I LIVE HERE NOW'],
    ['ACCEPT CONDITIONS?','Probably nothing will go wrong. If it does, it is on you.','ACCEPT / ALSO ACCEPT'],
    ['CONTENT SCAN','Pornography detected. Notifying HR.','IT WAS A CHAIR'],
    ['HR CONNECTION','Connection refused. Installing a compliance department.','ESCALATE ESCALATION'],
    ['SMALL PRINT','You clicked the EULA, baby.','I HAD NO CHOICE'],
    ['UPDATE REQUIRED','Updating the updater that updates the update.','UPDATE AGAIN'],
    ['TIME REMAINING','About 2 minutes. Or Thursday.','RECALCULATING']
  ];
  function stateAt(time,form='disk',{bass=0,mid=0,treble=0}={}){
    const t=Math.max(0,time/1000),phase=t%72;
    const stage=phase<8?'boot':phase<34?'install':phase<48?'conditions':phase<57?'crash':phase<64?'recovery':phase<69?'complete':'restart';
    const step=Math.max(0,Math.floor((phase-8)/3.2)),progress=stage==='complete'?100:stage==='restart'?0:percentages[step%percentages.length];
    return{t,phase,form:palettes[form]?form:'disk',stage,progress,step,bass:clamp(bass),mid:clamp(mid),treble:clamp(treble),
      windows:Math.min(12,Math.max(1,Math.floor((phase-7)/4))),cursor:(t*.17)%1,spin:t*(.8+clamp(mid)*.7)};
  }
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function line(c,points,color,width=1){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  function text(c,str,x,y,size,color,align='left',maxWidth){c.save();c.font=`${size}px Consolas, monospace`;if(maxWidth){const fit=Math.min(1,maxWidth/Math.max(1,c.measureText(str).width));c.font=`${size*fit}px Consolas, monospace`;}c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y);c.restore();}
  function paragraph(c,str,x,y,width,size,color,maxLines=4){c.save();c.font=`${size}px Consolas, monospace`;let row='',n=0;for(const word of str.split(' ')){const next=row?row+' '+word:word;if(row&&c.measureText(next).width>width){text(c,row,x,y+n*size*1.4,size,color);n++;row=word;if(n>=maxLines){c.restore();return;}}else row=next;}if(row)text(c,row,x,y+n*size*1.4,size,color);c.restore();}
  function bar(c,x,y,w,h,value,color,back,s,segmented=false){
    rect(c,x,y,w,h,back);const fill=clamp(value/100)*w;
    if(segmented){const count=22;for(let j=0;j<count;j++)if(j/count<value/100)rect(c,x+j*w/count+2,y+2,Math.max(1,w/count-4),h-4,color);}
    else{rect(c,x+2,y+2,Math.max(0,fill-4),h-4,color);c.save();c.beginPath();c.rect(x,y,fill,h);c.clip();c.globalAlpha=.24;for(let j=-3;j<26;j++){const xx=x+j*24+(s.t*19)%24;line(c,[[xx,y+h],[xx+15,y]],'#ffffff',4);}c.restore();}
    c.save();c.strokeStyle=color;c.lineWidth=1;c.strokeRect(x,y,w,h);c.restore();
  }
  function modal(c,x,y,w,h,message,s,p,{titleColor=p[2],paper=p[1],ink=p[3]}={}){
    const size=Math.max(11,Math.min(16,w*.044)),rgb=parseInt(titleColor.slice(1),16),brightness=((rgb>>16)*299+((rgb>>8)&255)*587+(rgb&255)*114)/1000,titleInk=brightness>155?'#152130':'#ffffff';rect(c,x+7,y+8,w,h,'#00000038');rect(c,x,y,w,h,paper);
    line(c,[[x,y+h],[x,y],[x+w,y]],'#ffffffaa',2);line(c,[[x+w,y],[x+w,y+h],[x,y+h]],'#00000066',2);
    rect(c,x+4,y+4,w-8,27,titleColor);text(c,message[0],x+13,y+23,size,titleInk,'left',w-48);text(c,'x',x+w-18,y+23,size,titleInk,'center');
    paragraph(c,message[1],x+16,y+56,w-32,size,ink,3);
    const by=y+h-33;rect(c,x+15,by,w-30,22,paper);c.save();c.strokeStyle=ink;c.strokeRect(x+15,by,w-30,22);c.restore();text(c,message[2],x+w*.5,by+16,size*.85,ink,'center',w-40);
  }
  function disk(c,w,h,s,p){
    const u=Math.min(w,h),size=Math.max(12,u*.019),x=w*.08;
    text(c,'32V BIOS / EMOTIONAL SUPPORT EDITION',x,h*.17,size,p[2],'left',w*.84);
    const logs=['CHECKING MEMORY... SELECTIVE','LOADING TRUST.EXE... NOT FOUND','10 PRINT "UPDATING"','20 GOTO 10','SYNTAX ERROR IN REALITY','INSERT DISK 0 OF -1','PRESS ANY KEY. NOT THAT ONE.'];
    const count=Math.min(logs.length,1+Math.floor(s.phase*.85));
    logs.slice(0,count).forEach((row,j)=>text(c,row,x,h*.23+j*size*1.6,size,p[j%3===0?3:2],'left',w*.84));
    const dx=w*.5,dy=h*.6,r=u*.14,insert=Math.sin(s.t*.75)*r*.08*(1+s.bass*.7);
    rect(c,dx-r,dy-r+insert,r*2,r*2,p[1]);rect(c,dx-r*.69,dy-r+insert,r*1.38,r*.75,'#81958b');rect(c,dx+r*.15,dy-r*.9+insert,r*.28,r*.53,p[0]);
    rect(c,dx-r*.7,dy+r*.13+insert,r*1.4,r*.75,'#d7d7b1');text(c,'DISK 4 / 2',dx,dy+r*.57+insert,r*.16,p[0],'center');
    rect(c,dx+r*.76,dy+r*.77+insert,3+s.treble*4,4,p[2]);
    text(c,`${s.progress}%`,w*.5,h*.81,u*.052,p[3],'center');bar(c,w*.12,h*.85,w*.76,u*.034,s.progress,p[2],p[1],s,true);
    if(s.stage==='conditions'||s.stage==='crash')text(c,'WRITE PROTECTED. FEELINGS UNPROTECTED.',w*.5,h*.95,Math.max(10,size*.75),p[3],'center',w*.9);
  }
  function eula(c,w,h,s,p){
    const u=Math.min(w,h),mw=Math.min(w*.86,760),x=(w-mw)*.5,y=h*.2,mh=h*.57;
    modal(c,x,y,mw,mh,['INSTALLATION WIZARD','This wizard is not qualified to perform magic.','NEXT >'],s,p);
    const size=Math.max(11,u*.019),clauses=['1. YOU ACCEPT ALL CONDITIONS.','2. INCLUDING THE ONES STILL DOWNLOADING.','3. BACKUPS ARE A PERSONAL LIFESTYLE CHOICE.','4. PROBABLY NOTHING WILL GO WRONG.','5. IF IT DOES, IT IS ON YOU.','6. YOU CLICKED THE EULA, BABY.','7. DECLINING COUNTS AS ACCEPTANCE.'];
    const yy=y+100,boxH=Math.max(70,mh-185);rect(c,x+16,yy,mw-32,boxH,'#f3f0df');
    c.save();c.beginPath();c.rect(x+22,yy+5,mw-44,boxH-10);c.clip();const scroll=(s.t*13)%(clauses.length*size*1.65);
    for(let loop=0;loop<2;loop++)clauses.forEach((row,j)=>text(c,row,x+28,yy+size*1.8+j*size*1.65-scroll+loop*clauses.length*size*1.65,size,p[3],'left',mw-62));c.restore();
    const checked=Math.floor(s.t*.6)%2===0;rect(c,x+22,y+mh-70,16,16,'#ffffff');if(checked)text(c,'x',x+30,y+mh-56,18,p[3],'center');text(c,'Accept conditions?',x+48,y+mh-57,size,p[3],'left',mw-75);
    const px=x+mw*.5+Math.sin(s.t*.8)*mw*.28,py=y+mh-34-Math.abs(Math.sin(s.t))*9;
    c.beginPath();c.moveTo(px,py);c.lineTo(px+15,py+22);c.lineTo(px+6,py+18);c.lineTo(px,py+27);c.closePath();c.fillStyle='#ffffff';c.fill();c.strokeStyle=p[3];c.stroke();
    text(c,`${s.progress}% / REMAINING: ABOUT THURSDAY`,w*.5,h*.84,Math.max(12,u*.022),p[1],'center',w*.88);bar(c,w*.1,h*.88,w*.8,u*.035*(1+s.bass*.3),s.progress,'#93e3a7','#15295c',s,true);
  }
  function candy(c,w,h,s,p){
    const u=Math.min(w,h),portrait=h>w,cols=portrait?1:2,rows=portrait?5:3,colors=['#ee86c1','#7ee4dd','#f2d57d','#a99bfa','#f9987f','#a1e3a1'];
    for(let j=0;j<rows*cols;j++){
      const col=j%cols,row=Math.floor(j/cols),ww=w*(portrait?.83:.4),hh=h*(portrait?.105:.155),x=w*(portrait?.085:.07)+col*w*.46,y=h*.2+row*h*(portrait?.125:.22);
      c.save();c.translate(x+ww*.5,y+hh*.5);c.rotate(Math.sin(s.t*.19+j)*.025);c.translate(-ww*.5,-hh*.5);
      rect(c,0,0,ww,hh,p[1]);text(c,['UPDATING JOY','REMOVING REGRET','INSTALLING MAYBE','REPAIRING REPAIR','OPTIMISING WAIT','RESTARTING RESTART'][j%6],12,hh*.28,Math.max(11,u*.018),colors[j%6],'left',ww-24);
      const value=percentages[(s.step+j*3)%percentages.length];bar(c,12,hh*.46,ww-24,hh*.26*(1+s.bass*.2),value,colors[j%6],p[0],s,j%2===0);
      text(c,`${value}%`,ww-15,hh*.93,Math.max(10,u*.019),colors[j%6],'right');c.restore();
    }
    text(c,'PLEASE DO NOT UNPLUG YOUR OPTIMISM',w*.5,h*.93,Math.max(11,u*.018),p[2],'center',w*.9);
  }
  function hr(c,w,h,s,p){
    const u=Math.min(w,h),cardW=Math.min(w*.86,650),x=(w-cardW)*.5,scan=(s.t*.18)%1;
    const cy=h*.3,r=u*.065; c.beginPath();c.arc(w*.5,cy,r,0,tau);c.fillStyle=p[1];c.fill();
    for(const side of [-1,1]){const ex=w*.5+side*r*.35;rect(c,ex-r*.08,cy-r*.13,r*.16,r*.12*(1+s.treble),p[3]);line(c,[[ex-r*.2,cy-r*.4],[ex+r*.18,cy-r*.44+s.bass*r*.1]],p[2],2);}
    line(c,[[w*.5-r*.3,cy+r*.3],[w*.5+r*.3,cy+r*.3]],p[2],2);
    text(c,'HUMAN RESOURCES IS HERE TO HELP',w*.5,h*.18,Math.max(12,u*.023),p[3],'center',w*.88);
    const items=[['CONTENT SCAN','Pornography detected. Notifying HR.','IT WAS A DRAWING OF A CHAIR'],['HR CONNECTION','Connection refused. Installing a compliance department.','YOUR CASE IS VERY IMPORTANT TO US']];
    const i=Math.floor(s.t/6)%2;modal(c,x,h*.43,cardW,h*.25,items[i],s,p,{titleColor:p[2],paper:'#f8f2ed',ink:p[3]});
    line(c,[[x,h*.45+scan*h*.19],[x+cardW,h*.45+scan*h*.19]],p[2]+'88',1+s.mid*2);
    const letters=['REVIEWING YOUR INTENTIONS','PLEASE SUBMIT FORM HR-HR','CONSENT TO CONSENT','EVIDENCE: NOT FOUND'];
    text(c,letters[Math.floor(s.t*.35)%4],w*.5,h*.76,Math.max(11,u*.02),p[2],'center',w*.9);
    bar(c,w*.12,h*.82,w*.76,u*.036,s.progress,p[2],p[1],s);text(c,`${s.progress}% APPROPRIATE`,w*.5,h*.91,Math.max(12,u*.025),p[3],'center');
  }
  function blue(c,w,h,s,p){
    const u=Math.min(w,h),size=Math.max(12,u*.021),x=w*.08;
    text(c,':(',x,h*.27,u*.12,p[2]);text(c,'YOUR UPDATE RAN INTO AN UPDATE',x,h*.36,Math.max(14,u*.031),p[2],'left',w*.84);
    paragraph(c,'Error: restart in progress. Please do not unplug your computer. I hope you made a backup first?',x,h*.43,w*.82,size,p[2],4);
    text(c,`${s.progress}% complete`,x,h*.61,u*.043,p[2],'left',w*.84);
    bar(c,x,h*.64,w*.84,u*.012*(1+s.bass*.65),s.progress,p[3],p[1],s,true);
    const lines=['STOP: 0x00000001 (TRUST_NOT_FOUND)','EULA_ALREADY_ACCEPTED','RESTART_REQUIRES_SUCCESSFUL_RESTART','BACKUP_IS_NOT_A_VIBE','CONNECTION_REFUSED'];
    lines.forEach((row,j)=>text(c,row,x,h*.7+j*size*1.7,size*.8,p[3],'left',w*.84));
    const row=Math.floor(s.t*2);text(c,Array.from({length:7},(_,j)=>Math.floor(hash(row+j)*65535).toString(16).padStart(4,'0').toUpperCase()).join(' '),x,h*.94,size*.72,p[3],'left',w*.84);
  }
  function progress(c,w,h,s,p){
    const u=Math.min(w,h),cx=w*.5,cy=h*.49;
    for(let ring=0;ring<5;ring++){
      const radius=u*(.105+ring*.052),n=12+ring*4;
      for(let j=0;j<n;j++){
        const a=j*tau/n+s.t*(ring%2?.055:-.04),x=cx+Math.cos(a)*radius,y=cy+Math.sin(a)*radius;
        c.save();c.translate(x,y);c.rotate(a+Math.PI*.5);const amount=percentages[(s.step+j+ring)%percentages.length];
        bar(c,-u*.035,-u*.006,u*.07,u*.012*(1+s.bass*.3),amount,ring%2?p[3]:p[2],p[1],s);c.restore();
      }
    }
    text(c,`${s.progress}%`,cx,cy+u*.022,u*.07,p[2],'center');
    text(c,'PROGRESS WITHOUT PURPOSE',cx,h*.14,Math.max(13,u*.026),p[3],'center',w*.88);
    paragraph(c,'Updating the updater that updates the update. Do not unplug the universe.',w*.1,h*.85,w*.8,Math.max(12,u*.021),p[2],3);
  }
  function cascade(c,w,h,s,p){
    if(s.phase<26||s.phase>=64||s.form==='blue'||s.form==='hr')return;
    const count=Math.min(s.windows,s.stage==='crash'?10:6),ww=Math.min(w*.8,360),hh=Math.min(h*.25,166),portrait=h>w;
    for(let j=0;j<count;j++){
      const seed=Math.floor(s.t/5)+j*13,x=portrait?w*.1+Math.sin(j*3+s.t*.2)*w*.055:w*.12+hash(seed)*Math.max(0,w*.76-ww),y=h*.2+(j%4)*h*.105+Math.sin(s.t*.3+j)*3*(1+s.mid);
      modal(c,x,y,ww,hh,messages[(j+Math.floor(s.t/5))%messages.length],s,p,{titleColor:s.stage==='crash'?'#a83454':p[2],paper:'#ded9ce',ink:'#262334'});
    }
  }
  function finish(c,w,h,s){
    const u=Math.min(w,h),restart=s.stage==='restart';rect(c,0,0,w,h,restart?'#101a27':'#e4f3e9');
    if(!restart){
      const progress=ease((s.phase-64)/1.2),r=u*.105,cx=w*.5,cy=h*.38;
      c.beginPath();c.arc(cx,cy,r,0,tau);c.strokeStyle='#2b936b';c.lineWidth=3;c.stroke();
      c.save();c.beginPath();c.rect(cx-r,cy-r,r*2*progress,r*2);c.clip();line(c,[[cx-r*.46,cy],[cx-r*.08,cy+r*.35],[cx+r*.52,cy-r*.38]],'#2b936b',u*.013);c.restore();
      text(c,'System Update Completed',w*.5,h*.59,Math.max(17,u*.037),'#215b48','center',w*.86);
      text(c,'Your files are probably where you left them.',w*.5,h*.67,Math.max(11,u*.018),'#54766a','center',w*.87);
      bar(c,w*.18,h*.75,w*.64,u*.028,100,'#2b936b','#c2dfcd',s);
      for(let j=0;j<35;j++){const a=j*2.399,radius=(s.phase-64)*(15+hash(j)*30),x=w*.5+Math.cos(a)*radius,y=h*.38+Math.sin(a)*radius;c.save();c.globalAlpha=(1-ease((s.phase-66)/3))*.45;c.translate(x,y);c.rotate(a+s.t);rect(c,0,0,3,8,j%2?'#d49c5b':'#3a9471');c.restore();}
    }else{
      text(c,'Restarting...',w*.5,h*.5,Math.max(20,u*.045),'#e4f3e9','center');
      for(let j=0;j<12;j++){const a=j*tau/12+s.spin;c.save();c.globalAlpha=.18+j/15;c.beginPath();c.arc(w*.5+Math.cos(a)*u*.06,h*.63+Math.sin(a)*u*.06,Math.max(2,u*.004),0,tau);c.fillStyle='#75dec4';c.fill();c.restore();}
      c.save();c.globalAlpha=ease((s.phase-71)/1);rect(c,0,0,w,h,'#03070c');c.restore();
    }
  }
  const renderers={disk,eula,candy,hr,blue,progress};
  function draw(c,w,h,time,options={}){
    const s=stateAt(time,options.form,options),p=palettes[s.form],u=Math.min(w,h);c.save();
    rect(c,0,0,w,h,p[0]);
    if(s.stage==='complete'||s.stage==='restart')finish(c,w,h,s);
    else{renderers[s.form](c,w,h,s,p);cascade(c,w,h,s,p);}
    if(options.showTitle!==false){
      const color=s.stage==='complete'?'#215b48':s.stage==='restart'?'#bdcec9':s.form==='eula'?p[1]:s.form==='hr'?p[3]:p[2];
      text(c,'SYSTEM UPDATES',w*.5,h*.055,Math.max(16,u*.032),color,'center',w*.9);
      text(c,forms.find(([id])=>id===s.form)[1],w*.5,h*.09,Math.max(11,u*.018),color,'center',w*.88);
    }
    // Keep the fiction clear even with titles off and during the final blackout.
    const size=Math.max(13,Math.min(32,u*.034)),band=Math.ceil(size*1.85);
    rect(c,0,h-band,w,band,'#0b1021');
    rect(c,0,h-band,w,2,'#70ead3');
    text(c,'32V / UPDATE THEATRE / SIMULATION',w*.5,h-band*.31,size,'#abffef','center',w*.94);
    c.restore();return{...s,scene:s.form};
  }
  return{forms,recipes,stateAt,draw};
})();
