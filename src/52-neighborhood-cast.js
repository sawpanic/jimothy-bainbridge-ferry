/* ============================================================
   THE FOUR ANONYMOUS NEIGHBORHOOD SILHOUETTES

   One procedural renderer, four coat/hair rhythms. They are friendly,
   non-solid background characters and never gate progress.
   ============================================================ */
const NEIGHBOR_KID_STYLE={
  blueTall:{
    coat:'#2876ad',coatDark:'#183b58',trousers:'#283039',hair:'#5a402d',
    rhythm:2.7,twoHands:false,curls:false,straight:false,boot:'#36404a'
  },
  blueDark:{
    coat:'#1685c2',coatDark:'#202a36',trousers:'#252b33',hair:'#171719',
    rhythm:3.7,twoHands:false,curls:true,straight:false,boot:'#283d5b'
  },
  blueSandy:{
    coat:'#315f9f',coatDark:'#243951',trousers:'#333a4b',hair:'#a7865f',
    rhythm:4.4,twoHands:true,curls:false,straight:true,boot:'#31547a'
  },
  yellowCurls:{
    coat:'#e0a719',coatDark:'#222832',trousers:'#25324b',hair:'#c7aa77',
    rhythm:4.9,twoHands:false,curls:true,straight:false,boot:'#dce8e8',sailboats:true
  }
};

function updateNeighborKid(G,e,dt){
  const p=G.p;
  const dx=(p.x+p.w/2)-e.x;
  e.face=dx<0?-1:1;
  const close=Math.abs(dx)<270 && Math.abs((p.y+p.h)-(e.y+e.h))<250;
  const target=(e.tableau||close)?1:0.12;
  e.wave=lerp(e.wave||0,target,1-Math.pow(0.006,dt));
  if(e.tableau) return;

  if(close&&!e.greeted){
    e.greeted=true;
    G.say(e.greeting||'hello!',e.x,e.y-18,1.8);
    Sfx.wave&&Sfx.wave(Math.min(3,G.waveReturns||0));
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
  const H=e.h, K=H/100;
  g.scale(K,K);
  const t=G.time+(e.wavePhase||hash01(e.x)*3);
  const wave=(e.wave||0)*(0.52+Math.sin(t*st.rhythm)*0.22);
  const hop=e.tableau?Math.max(0,Math.sin(t*2.3+hash01(e.x)*4))*1.8:0;
  g.translate(0,-hop);

  /* small contact shadow */
  g.save(); g.globalAlpha=0.13; g.fillStyle=C.ink;
  g.beginPath(); g.ellipse(0,1,16,3.4,0,0,6.3); g.fill(); g.restore();

  /* legs and boots, feet anchored to one ground line */
  g.lineCap='round';
  g.strokeStyle=C.ink; g.lineWidth=8;
  g.beginPath(); g.moveTo(-6,-35); g.lineTo(-7,-9); g.stroke();
  g.beginPath(); g.moveTo(6,-35); g.lineTo(7,-9); g.stroke();
  g.strokeStyle=st.trousers; g.lineWidth=5.8;
  g.beginPath(); g.moveTo(-6,-35); g.lineTo(-7,-9); g.stroke();
  g.beginPath(); g.moveTo(6,-35); g.lineTo(7,-9); g.stroke();
  for(const bx of [-8,8]){
    g.fillStyle=st.boot; g.strokeStyle=C.ink; g.lineWidth=1.5;
    g.beginPath(); g.roundRect?g.roundRect(bx-5,-13,11,13,3):g.rect(bx-5,-13,11,13);
    g.fill(); g.stroke();
    if(st.sailboats){
      g.strokeStyle='#315b78'; g.lineWidth=0.7; g.globalAlpha=0.8;
      g.beginPath(); g.moveTo(bx-2,-6); g.lineTo(bx+2,-6); g.lineTo(bx,-9.3); g.closePath(); g.stroke();
      g.globalAlpha=1;
    }
  }

  /* coat silhouette: high collar, dark shoulders, readable color block */
  g.beginPath();
  g.moveTo(-16,-36); g.lineTo(-17,-72);
  g.quadraticCurveTo(-15,-80,-8,-82);
  g.lineTo(8,-82); g.quadraticCurveTo(15,-80,17,-72);
  g.lineTo(16,-36); g.quadraticCurveTo(0,-31,-16,-36); g.closePath();
  g.fillStyle=st.coat; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();
  g.fillStyle=st.coatDark; g.globalAlpha=0.96;
  g.beginPath(); g.moveTo(-15,-75); g.quadraticCurveTo(0,-87,15,-75);
  g.lineTo(14,-66); g.quadraticCurveTo(0,-72,-14,-66); g.closePath(); g.fill();
  g.globalAlpha=1;
  g.strokeStyle=C.ink; g.lineWidth=1.0; g.globalAlpha=0.5;
  g.beginPath(); g.moveTo(0,-76); g.lineTo(0,-38); g.stroke();
  g.beginPath(); g.moveTo(-14,-42); g.lineTo(14,-42); g.stroke(); g.globalAlpha=1;

  /* far arm stays relaxed or joins the quick two-hand wave */
  const arm=(side,up,far)=>{
    const sx=side*13, sy=-70;
    const ex=side*(up?21:19), ey=up?(-92-Math.abs(wave)*8):-48;
    const hx=side*(up?16:22), hy=up?(-108-Math.sin(t*st.rhythm)*4):-39;
    g.save(); if(far) g.globalAlpha=0.62;
    g.strokeStyle=C.ink; g.lineWidth=8.2; g.lineCap='round';
    g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(ex,ey,hx,hy); g.stroke();
    g.strokeStyle=st.coat; g.lineWidth=5.5;
    g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(ex,ey,hx,hy); g.stroke();
    g.strokeStyle='#dfb68f'; g.lineWidth=4.0;
    g.beginPath(); g.moveTo(hx,hy); g.lineTo(hx+side*1.5,hy-2); g.stroke();
    if(up){
      g.strokeStyle=C.ink; g.lineWidth=0.9; g.globalAlpha*=0.75;
      for(let i=-1;i<=1;i++){
        g.beginPath(); g.moveTo(hx,hy-1); g.lineTo(hx+side*(4.5+i),hy-5+i*1.4); g.stroke();
      }
    }
    g.restore();
  };
  arm(-1,st.twoHands&&wave>0.18,true);
  arm(1,wave>0.16,false);

  /* neck and simplified smiling face */
  g.strokeStyle='#dfb68f'; g.lineWidth=7;
  g.beginPath(); g.moveTo(0,-82); g.lineTo(0,-87); g.stroke();
  const hy=-96;
  g.beginPath();
  g.moveTo(-10,hy+4); g.quadraticCurveTo(-11,hy-9,-2,hy-13);
  g.quadraticCurveTo(9,hy-13,11,hy-3);
  g.quadraticCurveTo(11,hy+7,2,hy+12);
  g.quadraticCurveTo(-7,hy+11,-10,hy+4); g.closePath();
  g.fillStyle='#e3bd98'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(4,hy-1,1.25,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.1;
  g.beginPath(); g.arc(4,hy+3.2,3.6,0.2,2.7); g.stroke();

  /* Hair categories carry more identity than facial detail. */
  g.fillStyle=st.hair; g.strokeStyle=C.ink; g.lineWidth=1.6;
  if(st.curls){
    for(let i=0;i<7;i++){
      const a=Math.PI*1.05+i*Math.PI*0.15;
      const rx=Math.cos(a)*9, ry=hy-6+Math.sin(a)*7;
      g.beginPath(); g.arc(rx,ry,3.7+(i%2)*0.7,0,6.3); g.fill(); g.stroke();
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
  }

  g.restore();
}
