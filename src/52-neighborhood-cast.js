/* ============================================================
   THE FOUR ANONYMOUS NEIGHBORHOOD SILHOUETTES

   One procedural renderer, four coat/hair rhythms. They are friendly,
   non-solid background characters and never gate progress.
   ============================================================ */
const NEIGHBOR_KID_STYLE={
  blueTall:{
    coat:'#2876ad',coatDark:'#183b58',trousers:'#283039',hair:'#5a402d',
    rhythm:2.7,twoHands:false,curls:false,straight:false,boot:'#36404a',gesture:'point'
  },
  blueDark:{
    coat:'#1685c2',coatDark:'#202a36',trousers:'#252b33',hair:'#171719',
    rhythm:3.7,twoHands:false,curls:true,straight:false,boot:'#283d5b',gesture:'bounce'
  },
  blueSandy:{
    coat:'#315f9f',coatDark:'#243951',trousers:'#333a4b',hair:'#8e6c4d',
    hairLight:'#d3ad68',hairLight2:'#efd08a',
    rhythm:4.4,twoHands:true,curls:false,straight:true,boot:'#31547a',gesture:'toss'
  },
  yellowCurls:{
    coat:'#e0a719',coatDark:'#222832',trousers:'#25324b',hair:'#c7aa77',
    rhythm:4.9,twoHands:false,curls:true,straight:false,boot:'#dce8e8',
    sailboats:true,toddler:true,gesture:'stomp'
  }
};

function updateNeighborKid(G,e,dt){
  const p=G.p;
  const dx=(p.x+p.w/2)-e.x;
  e.face=dx<0?-1:1;
  const close=Math.abs(dx)<270 && Math.abs((p.y+p.h)-(e.y+e.h))<250;
  const target=(e.tableau||close)?1:0.12;
  e.wave=lerp(e.wave||0,target,1-Math.pow(0.006,dt));
  e.actionT=Math.max(0,(e.actionT||0)-dt);
  e.actionDelay=Math.max(0,(e.actionDelay||0)-dt);
  if(e.tableau) return;

  if(close&&!e.greeted){
    e.greeted=true;
    e.actionDelay=1.25;
    G.say(e.greeting||'hello!',e.x,e.y-18,1.8);
    Sfx.wave&&Sfx.wave(Math.min(3,G.waveReturns||0));
  }
  if(close&&e.greeted&&!e.actionDone&&e.actionDelay<=0){
    if(e.action==='stomp'&&p.wet>.15&&p.onGround){
      e.actionDone=true; e.actionT=2.4;
      G.say('splash!',e.x,e.y-24,1.25); Sfx.bump();
      spawnP('splash',e.x,e.y+e.h,7,{ry:-90,rx:54,life:.55,r:3});
    }else if(e.action==='toss'){
      e.actionDone=true; e.actionT=2.7;
      G.say('a spinner is caught ahead!',e.x,e.y-24,1.8); Sfx.gust();
    }else if(e.action==='bounce'){
      e.actionDone=true; e.actionT=2.5;
      G.say('boing!',e.x,e.y-24,1.15); Sfx.bump();
    }else if(e.action==='point'){
      e.actionDone=true; e.actionT=2.8;
      G.say('one... two... release!',e.x,e.y-24,1.8); Sfx.gust();
    }
  }
  if(e.greeted&&!e.returned&&close&&p.onGround&&
     (p.state==='loaf'||Math.abs(p.vx)<8)&&p.lockT<=0){
    e.returned=true;
    G.waveReturns=(G.waveReturns||0)+1;
    p.waveT=1.65; p.waveBig=G.waveReturns>1; p.facing=dx<0?-1:1;
    spawnP('heart',p.x+p.w/2,p.y-8,3,{ry:-58,rx:36,life:1.0,r:3.8,col:'#e5a23b'});
    Sfx.wave&&Sfx.wave(G.waveReturns);
  }
}

function drawNeighborKid(e,G){
  const st=NEIGHBOR_KID_STYLE[e.variant]||NEIGHBOR_KID_STYLE.blueDark;
  const g=ctx; g.save();
  g.translate(e.x,e.y+e.h);
  g.scale(e.face<0?-1:1,1);
  const toddler=!!st.toddler, active=(e.actionT||0)>0;
  const H=e.h, K=H/100;
  g.scale(K,K);
  const t=G.time+(e.wavePhase||hash01(e.x)*3);
  const wave=(e.wave||0)*(0.52+Math.sin(t*st.rhythm)*0.22);
  let hop=e.tableau?Math.max(0,Math.sin(t*2.3+hash01(e.x)*4))*1.8:0;
  if(active&&st.gesture==='bounce') hop+=Math.max(0,Math.sin(t*5.4))*5.0;
  if(active&&st.gesture==='stomp') hop+=Math.max(0,Math.sin(t*7.2))*2.8;
  g.translate(0,-hop);

  /* small contact shadow */
  g.save(); g.globalAlpha=0.13; g.fillStyle=C.ink;
  g.beginPath(); g.ellipse(0,1,toddler?20:16,toddler?4.2:3.4,0,0,6.3); g.fill(); g.restore();

  /* legs and boots, feet anchored to one ground line */
  const legTop=toddler?-30:-35,legX=toddler?8:6,footX=toddler?10:8;
  g.lineCap='round';
  g.strokeStyle=C.ink; g.lineWidth=toddler?10.5:8;
  g.beginPath(); g.moveTo(-legX,legTop); g.lineTo(-footX+1,-9); g.stroke();
  g.beginPath(); g.moveTo(legX,legTop); g.lineTo(footX-1,-9); g.stroke();
  g.strokeStyle=st.trousers; g.lineWidth=toddler?7.7:5.8;
  g.beginPath(); g.moveTo(-legX,legTop); g.lineTo(-footX+1,-9); g.stroke();
  g.beginPath(); g.moveTo(legX,legTop); g.lineTo(footX-1,-9); g.stroke();
  for(const bx of [-footX,footX]){
    g.fillStyle=st.boot; g.strokeStyle=C.ink; g.lineWidth=1.5;
    const bw=toddler?14:11,bh=toddler?14:13;
    g.beginPath(); g.roundRect?g.roundRect(bx-bw/2,-bh,bw,bh,toddler?4:3):g.rect(bx-bw/2,-bh,bw,bh);
    g.fill(); g.stroke();
    if(st.sailboats){
      g.strokeStyle='#315b78'; g.lineWidth=0.7; g.globalAlpha=0.8;
      g.beginPath(); g.moveTo(bx-2,-6); g.lineTo(bx+2,-6); g.lineTo(bx,-9.3); g.closePath(); g.stroke();
      g.globalAlpha=1;
    }
  }

  /* coat silhouette: high collar, dark shoulders, readable color block */
  const coatBottom=toddler?-30:-36,coatTop=toddler?-72:-82,coatW=toddler?21:17;
  g.beginPath();
  g.moveTo(-(coatW+1),coatBottom); g.lineTo(-coatW,coatTop+9);
  g.quadraticCurveTo(-coatW+2,coatTop+1,-9,coatTop);
  g.lineTo(9,coatTop); g.quadraticCurveTo(coatW-2,coatTop+1,coatW,coatTop+9);
  g.lineTo(coatW+1,coatBottom);
  g.quadraticCurveTo(toddler?5:0,coatBottom+8,-(coatW+1),coatBottom); g.closePath();
  g.fillStyle=st.coat; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();
  g.fillStyle=st.coatDark; g.globalAlpha=0.96;
  g.beginPath(); g.moveTo(-coatW+2,coatTop+7); g.quadraticCurveTo(0,coatTop-5,coatW-2,coatTop+7);
  g.lineTo(coatW-3,coatTop+16); g.quadraticCurveTo(0,coatTop+10,-coatW+3,coatTop+16); g.closePath(); g.fill();
  g.globalAlpha=1;
  g.strokeStyle=C.ink; g.lineWidth=1.0; g.globalAlpha=0.5;
  g.beginPath(); g.moveTo(0,coatTop+6); g.lineTo(0,coatBottom-2); g.stroke();
  g.beginPath(); g.moveTo(-coatW+3,coatBottom-6); g.lineTo(coatW-3,coatBottom-6); g.stroke(); g.globalAlpha=1;

  /* far arm stays relaxed or joins the quick two-hand wave */
  const arm=(side,up,far,point)=>{
    const sx=side*(toddler?16:13), sy=toddler?-62:-70;
    let ex=side*(up?(toddler?22:21):(toddler?23:19));
    let ey=up?(toddler?-78:-92)-Math.abs(wave)*(toddler?5:8):(toddler?-43:-48);
    let hx=side*(up?(toddler?18:16):(toddler?25:22));
    let hy=up?(toddler?-91:-108)-Math.sin(t*st.rhythm)*(toddler?3:4):(toddler?-36:-39);
    if(point){ ex=side*25; ey=toddler?-61:-69; hx=side*36; hy=toddler?-63:-71; }
    g.save(); if(far) g.globalAlpha=0.62;
    g.strokeStyle=C.ink; g.lineWidth=toddler?10.2:8.2; g.lineCap='round';
    g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(ex,ey,hx,hy); g.stroke();
    g.strokeStyle=st.coat; g.lineWidth=toddler?7.1:5.5;
    g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(ex,ey,hx,hy); g.stroke();
    g.strokeStyle='#dfb68f'; g.lineWidth=toddler?4.8:4.0;
    g.beginPath(); g.moveTo(hx,hy); g.lineTo(hx+side*1.5,hy-2); g.stroke();
    if(up||point){
      g.strokeStyle=C.ink; g.lineWidth=0.9; g.globalAlpha*=0.75;
      for(let i=-1;i<=1;i++){
        g.beginPath(); g.moveTo(hx,hy-1); g.lineTo(hx+side*(4.5+i),hy-5+i*1.4); g.stroke();
      }
    }
    g.restore();
  };
  const toss=active&&st.gesture==='toss',clap=active&&st.gesture==='stomp';
  const point=active&&st.gesture==='point';
  arm(-1,(st.twoHands&&wave>0.18)||toss||clap,true,false);
  arm(1,(!point&&wave>0.16)||toss||clap,false,point);

  /* neck and simplified smiling face */
  const neckY=coatTop,hy=toddler?-90:-96,headW=toddler?13:10;
  g.strokeStyle='#dfb68f'; g.lineWidth=toddler?8.5:7;
  g.beginPath(); g.moveTo(0,neckY); g.lineTo(0,neckY-5); g.stroke();
  g.beginPath();
  g.moveTo(-headW,hy+5); g.quadraticCurveTo(-headW-1,hy-(toddler?11:9),-2,hy-(toddler?15:13));
  g.quadraticCurveTo(headW-1,hy-(toddler?14:13),headW+1,hy-3);
  g.quadraticCurveTo(headW+1,hy+(toddler?10:7),2,hy+(toddler?14:12));
  g.quadraticCurveTo(-headW+3,hy+(toddler?13:11),-headW,hy+5); g.closePath();
  g.fillStyle='#e3bd98'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(toddler?5:4,hy-1,toddler?1.45:1.25,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.1;
  g.beginPath(); g.arc(toddler?5:4,hy+(toddler?4:3.2),toddler?4.2:3.6,0.2,2.7); g.stroke();

  /* Hair categories carry more identity than facial detail. */
  g.fillStyle=st.hair; g.strokeStyle=C.ink; g.lineWidth=1.6;
  if(st.curls){
    const count=toddler?9:7;
    for(let i=0;i<count;i++){
      const a=Math.PI*1.02+i*Math.PI*(toddler?.125:.15);
      const rx=Math.cos(a)*(toddler?11:9), ry=hy-(toddler?7:6)+Math.sin(a)*(toddler?8:7);
      g.beginPath(); g.arc(rx,ry,(toddler?4.3:3.7)+(i%2)*0.7,0,6.3); g.fill(); g.stroke();
    }
  }else{
    g.beginPath();
    g.moveTo(-10,hy-4); g.quadraticCurveTo(-9,hy-15,0,hy-15);
    g.quadraticCurveTo(9,hy-14,10,hy-5);
    if(st.straight){
      g.lineTo(7,hy-1); g.lineTo(4,hy-7); g.lineTo(1,hy-2);
      g.lineTo(-2,hy-8); g.lineTo(-6,hy-2);
    }else{
      g.quadraticCurveTo(5,hy-9,1,hy-6);
      g.quadraticCurveTo(-4,hy-10,-8,hy-3);
    }
    g.closePath(); g.fill(); g.stroke();
    if(st.hairLight){
      const locks=[[-7,-12,-5,-3],[-4,-14,-2,-5],[-1,-15,1,-4],[2,-14,4,-3],[5,-11,7,-2]];
      g.lineCap='round'; g.lineWidth=1.45;
      for(let i=0;i<locks.length;i++){
        const q=locks[i]; g.strokeStyle=i===2?st.hairLight2:st.hairLight;
        g.beginPath(); g.moveTo(q[0],hy+q[1]);
        g.quadraticCurveTo(q[0]+1.5,hy+q[1]+5,q[2],hy+q[3]); g.stroke();
      }
      g.strokeStyle=st.hairLight2; g.globalAlpha=.75; g.lineWidth=1.1;
      g.beginPath(); g.arc(1,hy-11,5.2,3.5,5.65); g.stroke(); g.globalAlpha=1;
    }
  }

  if(toss){
    const q=clamp((e.actionT||0)/2.7,0,1),a=(1-q)*Math.PI*1.1;
    const sx=18+Math.cos(a)*18,sy=hy-22-Math.sin(a)*18;
    g.save(); g.translate(sx,sy); g.rotate(t*5);
    g.strokeStyle='#6d5635'; g.lineWidth=1.1;
    g.beginPath(); g.moveTo(0,5); g.lineTo(1,-5); g.stroke();
    g.fillStyle='#dba14e'; g.globalAlpha=.92;
    for(const side of [-1,1]){
      g.beginPath(); g.moveTo(1,-4); g.quadraticCurveTo(side*7,-8,side*6,1);
      g.quadraticCurveTo(side*3,4,0,0); g.closePath(); g.fill();
    }
    g.restore();
  }

  g.restore();
}
