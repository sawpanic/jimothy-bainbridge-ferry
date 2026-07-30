/* ============================================================
   CITY INK — MONTLAKE DUSK AND THE PUBLIC WATERFRONT

   These are original procedural interpretations. No private raster,
   official logo, map, mural, or photographic texture enters the build.
   ============================================================ */
const CITY_PROPS=new Set([
  'heroCraftsman','fernBank','utilityWires','leafPile','smallStoop',
  'pumpkinLamp','bluePumpkinHouse','webbedStair','swingHedge',
  'piratePorch','porchSwingHouse','stationWagon',
  'oceanPavilion','waterRail','nativeBed','waterfrontBollard',
  'historicAquarium','pierPilings','waterfrontBench','jellyPlay',
  'ferryGateway'
]);
function isCityProp(type){ return CITY_PROPS.has(type); }

function drawMontlakeSky(camx,camy,rock){
  const gy=(FLOOR-camy)*ZOOM;
  const gr=ctx.createLinearGradient(0,0,0,Math.max(gy,320));
  gr.addColorStop(0,'#7a8291'); gr.addColorStop(0.58,'#a79491'); gr.addColorStop(1,'#d0ad88');
  ctx.fillStyle=gr; ctx.fillRect(0,0,W,Math.max(gy,0));
  ctx.fillStyle='#6a6f69'; ctx.globalAlpha=0.42;
  ctx.beginPath(); ctx.moveTo(0,gy);
  for(let x=0;x<=W+80;x+=70){
    const wx=x+camx*0.035;
    ctx.lineTo(x,gy-76-Math.sin(wx*0.009)*22-hash01(Math.floor(wx/70))*28);
  }
  ctx.lineTo(W,gy); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;

  /* far roofline and canopy, deliberately indistinct */
  ctx.save(); ctx.translate(-((camx*0.08)%540),0);
  for(let tile=-1;tile<Math.ceil(W/540)+2;tile++){
    const ox=tile*540;
    for(let i=0;i<5;i++){
      const x=ox+40+i*112, base=gy-18, hh=64+hash01(i*11+tile*7)*66;
      ctx.fillStyle=i%2?'#465348':'#536051'; ctx.globalAlpha=0.55;
      ctx.beginPath(); ctx.arc(x,base-hh*0.62,hh*0.42,0,6.3); ctx.fill();
      ctx.beginPath(); ctx.arc(x+24,base-hh*0.48,hh*0.34,0,6.3); ctx.fill();
      ctx.fillStyle='#3e4141'; ctx.globalAlpha=0.35;
      ctx.beginPath(); ctx.moveTo(x-46,base); ctx.lineTo(x,base-hh*0.58);
      ctx.lineTo(x+54,base); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha=1;

  /* blue-grey wet street beneath the world ground */
  const sg=ctx.createLinearGradient(0,gy,0,H);
  sg.addColorStop(0,'#626b70'); sg.addColorStop(1,'#353a3d');
  ctx.fillStyle=sg; ctx.fillRect(0,Math.max(0,gy),W,H-Math.max(0,gy));
  ctx.save(); ctx.globalAlpha=0.18; ctx.fillStyle='#f0d2a2';
  for(let i=0;i<8;i++){
    const x=((i*211-camx*0.12)%1400+1400)%1400-100;
    ctx.beginPath(); ctx.ellipse(x,gy+22,42+hash01(i)*34,3.4,0,0,6.3); ctx.fill();
  }
  ctx.restore();
}

function drawGreatWheelBackdrop(cx,cy,R,t){
  ctx.save(); ctx.translate(cx,cy); ctx.strokeStyle='#263944'; ctx.globalAlpha=0.44;
  ctx.lineWidth=2.1;
  ctx.beginPath(); ctx.moveTo(-R*0.48,R*1.38); ctx.lineTo(-3,0);
  ctx.moveTo(R*0.48,R*1.38); ctx.lineTo(3,0); ctx.stroke();
  ctx.beginPath(); ctx.arc(0,0,R,0,6.3); ctx.stroke();
  ctx.lineWidth=1;
  for(let i=0;i<14;i++){
    const a=i/14*TAU+t*0.025;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R); ctx.stroke();
    const gx=Math.cos(a)*(R+1), gy=Math.sin(a)*(R+1);
    ctx.fillStyle=i%2?'#e4d0ac':'#b7d0d0';
    ctx.beginPath(); ctx.roundRect?ctx.roundRect(gx-3.6,gy-3,7.2,6,1.8):ctx.rect(gx-3.6,gy-3,7.2,6);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawWaterfrontSky(camx,camy,rock){
  const gy=(FLOOR-camy)*ZOOM;
  const hy=Math.min(300,gy-48);
  const gr=ctx.createLinearGradient(0,0,0,hy+30);
  gr.addColorStop(0,'#49657c'); gr.addColorStop(0.58,'#7893a2'); gr.addColorStop(1,'#b0a6a0');
  ctx.fillStyle=gr; ctx.fillRect(0,0,W,hy+2);

  ctx.save(); ctx.globalAlpha=0.30;
  ctx.fillStyle='#354856';
  for(let i=0;i<9;i++){
    const x=((i*190-camx*0.035)%1700+1700)%1700-180;
    const h=42+hash01(i*7)*94;
    ctx.fillRect(x,hy-h,74+hash01(i)*64,h);
  }
  ctx.restore();

  const wheelX=W*0.76-camx*0.035;
  drawGreatWheelBackdrop(wheelX,hy-54,62,G.time);

  /* ferries sit low on the horizon and become more numerous to the south */
  ctx.save(); ctx.globalAlpha=0.38; ctx.fillStyle='#e2dfd5'; ctx.strokeStyle='#263944'; ctx.lineWidth=1.4;
  for(let i=0;i<3;i++){
    const x=((i*520-camx*0.07)%1900+1900)%1900-260;
    ctx.beginPath(); ctx.moveTo(x,hy+4); ctx.lineTo(x+104,hy+4);
    ctx.lineTo(x+92,hy-15); ctx.lineTo(x+23,hy-15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#344956'; ctx.fillRect(x+38,hy-24,38,9); ctx.fillStyle='#e2dfd5';
  }
  ctx.restore();

  const sea=ctx.createLinearGradient(0,hy,0,Math.max(gy,hy+20));
  sea.addColorStop(0,'#416a7d'); sea.addColorStop(1,'#63818a');
  ctx.fillStyle=sea; ctx.fillRect(0,hy,W,Math.max(2,gy-hy));
  seaContours(camx,hy,gy,G.time,0.12);
  drawFarGulls(camx,camy,5,0.48);
  ctx.fillStyle='#535b5e'; ctx.fillRect(0,Math.max(gy,hy),W,H-Math.max(gy,hy));
}

function cityPumpkin(g,x,y,r,seed,glow){
  if(glow){
    g.save(); g.globalAlpha=0.22;
    const gg=g.createRadialGradient(x,y,2,x,y,r*2.5);
    gg.addColorStop(0,'#ffc45a'); gg.addColorStop(1,'rgba(255,180,70,0)');
    g.fillStyle=gg; g.fillRect(x-r*2.5,y-r*2.5,r*5,r*5); g.restore();
  }
  g.fillStyle='#cf6d2b'; g.strokeStyle=C.ink; g.lineWidth=1.8;
  g.beginPath(); g.ellipse(x,y,r,r*0.82,0,0,6.3); g.fill(); g.stroke();
  g.strokeStyle='#93451f'; g.lineWidth=0.9; g.globalAlpha=0.7;
  g.beginPath(); g.ellipse(x,y,r*0.48,r*0.80,0,0,6.3); g.stroke(); g.globalAlpha=1;
  g.strokeStyle='#40503a'; g.lineWidth=2.2;
  g.beginPath(); g.moveTo(x,y-r*0.74); g.lineTo(x+hash(seed)*2,y-r*1.18); g.stroke();
}
function cityFern(g,x,y,s,seed){
  g.save(); g.translate(x,y); g.strokeStyle=seed%2?'#49613f':'#58744a'; g.lineCap='round';
  for(let i=0;i<7;i++){
    const a=-2.7+i*0.34+hash(seed+i)*0.08, L=s*(0.72+hash01(seed+i*3)*0.4);
    g.lineWidth=2.0; g.beginPath(); g.moveTo(0,0);
    g.quadraticCurveTo(Math.cos(a)*L*0.45,Math.sin(a)*L*0.55,Math.cos(a)*L,Math.sin(a)*L); g.stroke();
    g.lineWidth=1;
    for(let k=2;k<7;k++){
      const q=k/7, mx=Math.cos(a)*L*q, my=Math.sin(a)*L*q;
      g.beginPath(); g.moveTo(mx,my); g.lineTo(mx+Math.cos(a-1.1)*s*0.16*(1-q),my+Math.sin(a-1.1)*s*0.16*(1-q)); g.stroke();
      g.beginPath(); g.moveTo(mx,my); g.lineTo(mx+Math.cos(a+1.1)*s*0.16*(1-q),my+Math.sin(a+1.1)*s*0.16*(1-q)); g.stroke();
    }
  }
  g.restore();
}
function citySkeleton(g,x,y,s,pose){
  g.save(); g.translate(x,y); g.scale(s,s); g.strokeStyle='#e4e1d7'; g.lineWidth=3.4; g.lineCap='round';
  g.beginPath(); g.arc(0,-30,8,0,6.3); g.stroke();
  g.fillStyle='#e4e1d7';
  for(const ex of [-2.6,2.6]){ g.beginPath(); g.arc(ex,-31,1.2,0,6.3); g.fill(); }
  g.strokeStyle=C.ink; g.lineWidth=0.8; g.beginPath(); g.moveTo(-2,-26); g.lineTo(2,-26); g.stroke();
  g.strokeStyle='#e4e1d7'; g.lineWidth=3;
  g.beginPath(); g.moveTo(0,-22); g.lineTo(0,0); g.stroke();
  for(let i=0;i<4;i++){
    g.beginPath(); g.ellipse(0,-18+i*4,7-i*0.7,2.7,0,0,6.3); g.stroke();
  }
  const wa=pose||0;
  g.beginPath(); g.moveTo(0,-18); g.lineTo(-13,-8); g.lineTo(-18,8); g.stroke();
  g.beginPath(); g.moveTo(0,-18); g.lineTo(12,-12); g.lineTo(18,-22-wa*3); g.stroke();
  g.beginPath(); g.moveTo(0,0); g.lineTo(-9,16); g.lineTo(-18,18); g.stroke();
  g.beginPath(); g.moveTo(0,0); g.lineTo(10,14); g.lineTo(18,28); g.stroke();
  g.restore();
}
function drawRayInk(g,x,y,s,phase){
  g.save(); g.translate(x,y); g.scale(s,s);
  g.fillStyle='#6da6aa'; g.strokeStyle='#1d3c46'; g.lineWidth=1.7;
  g.beginPath(); g.moveTo(-42,0);
  g.quadraticCurveTo(-18,-23,0,-7);
  g.quadraticCurveTo(18,-23,42,0);
  g.quadraticCurveTo(18,10,2,6);
  g.quadraticCurveTo(-18,10,-42,0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0,2); g.quadraticCurveTo(18,16+phase*2,48,22+phase*3); g.stroke();
  g.fillStyle='#dbe7e2'; g.globalAlpha=0.72;
  for(let i=0;i<7;i++){
    const px=-24+hash01(i*7)*48, py=-8+hash01(i*11)*12;
    g.beginPath(); g.arc(px,py,1.5+hash01(i)*1.2,0,6.3); g.fill();
  }
  g.restore();
}

function drawHeroCraftsman(pr,G){
  const g=ctx; g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/2100,pr.h/410);
  /* terraced retaining walls */
  g.fillStyle='#56564f'; g.strokeStyle=C.ink; g.lineWidth=3;
  for(const r of [[80,326,780,50],[340,275,830,54],[910,320,850,48]]){
    g.beginPath(); g.rect(r[0],r[1],r[2],r[3]); g.fill(); g.stroke();
    g.strokeStyle='#77776c'; g.lineWidth=1.2;
    for(let x=r[0]+18;x<r[0]+r[2];x+=42){ g.beginPath(); g.moveTo(x,r[1]+4); g.lineTo(x-8,r[1]+r[3]-3); g.stroke(); }
    g.strokeStyle=C.ink; g.lineWidth=3;
  }
  /* left stone chimney */
  g.fillStyle='#625f56'; g.beginPath(); g.rect(292,42,100,232); g.fill(); g.stroke();
  g.lineWidth=1; g.strokeStyle='#888173';
  for(let y=58;y<260;y+=22) for(let x=304+(y%44?0:14);x<382;x+=28){ g.strokeRect(x,y,24,15); }
  /* broad charcoal body */
  g.fillStyle='#343a3a'; g.strokeStyle=C.ink; g.lineWidth=4;
  g.beginPath(); g.rect(390,98,1030,220); g.fill(); g.stroke();
  for(let y=118;y<310;y+=17){ g.strokeStyle='#606766'; g.lineWidth=1; g.beginPath(); g.moveTo(394,y); g.lineTo(1416,y); g.stroke(); }
  /* front gable and recessed balcony */
  g.fillStyle='#2c3131'; g.strokeStyle=C.ink; g.lineWidth=4;
  g.beginPath(); g.moveTo(520,102); g.lineTo(890,20); g.lineTo(1260,102); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#171b1b'; g.beginPath(); g.rect(718,84,350,105); g.fill(); g.stroke();
  g.strokeStyle='#777d79'; g.lineWidth=3;
  g.beginPath(); g.moveTo(700,184); g.lineTo(1082,184); g.stroke();
  for(let x=722;x<1070;x+=32){ g.beginPath(); g.moveTo(x,184); g.lineTo(x,142); g.stroke(); }
  /* deep porch, columns, warm multipane windows */
  g.fillStyle='#1d2222'; g.fillRect(520,207,710,108);
  g.strokeStyle='#545a58'; g.lineWidth=13;
  for(const x of [548,786,1010,1202]){ g.beginPath(); g.moveTo(x,206); g.lineTo(x,316); g.stroke(); }
  for(const [x,y,w,h] of [[430,146,150,84],[1100,139,170,90],[760,103,110,62]]){
    g.fillStyle='#d6ad72'; g.globalAlpha=0.68; g.fillRect(x,y,w,h); g.globalAlpha=1;
    g.strokeStyle=C.ink; g.lineWidth=3; g.strokeRect(x,y,w,h);
    g.lineWidth=1.2; g.beginPath(); g.moveTo(x+w/2,y); g.lineTo(x+w/2,y+h); g.moveTo(x,y+h/2); g.lineTo(x+w,y+h/2); g.stroke();
  }
  /* one restrained paper ghost */
  g.fillStyle='#e9e5dc'; g.strokeStyle=C.ink; g.lineWidth=1.6;
  g.beginPath(); g.arc(661,237,14,Math.PI,0); g.lineTo(675,276); g.lineTo(665,268); g.lineTo(656,276); g.lineTo(647,268); g.lineTo(647,237); g.closePath(); g.fill(); g.stroke();
  /* enormous pine obscuring the right facade */
  g.strokeStyle='#40372d'; g.lineWidth=34; g.beginPath(); g.moveTo(1510,374); g.quadraticCurveTo(1450,205,1540,16); g.stroke();
  for(let i=0;i<14;i++){
    const y=50+i*20, side=i%2?-1:1, len=190+hash01(i*9)*230;
    g.strokeStyle='#283c32'; g.lineWidth=16-i*0.45;
    g.beginPath(); g.moveTo(1530,y); g.quadraticCurveTo(1530+side*len*0.35,y-18,1530+side*len,y+hash(i)*30); g.stroke();
    g.strokeStyle='#52634f'; g.lineWidth=4;
    for(let k=1;k<7;k++){ const q=k/7; g.beginPath(); g.moveTo(1530+side*len*q,y); g.lineTo(1530+side*len*q+side*35,y+22); g.stroke(); }
  }
  /* overgrown lower silhouette */
  for(let i=0;i<28;i++) cityFern(g,80+i*64,382,34+hash01(i*4)*34,i);
  g.fillStyle='#3d5140'; g.globalAlpha=0.82;
  for(let i=0;i<17;i++){ g.beginPath(); g.arc(110+i*107,330-hash01(i)*44,42+hash01(i*3)*40,0,6.3); g.fill(); }
  g.globalAlpha=1;
  g.restore();
}

function drawBluePumpkinHouse(pr,G){
  const g=ctx; g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/1900,pr.h/350);
  g.fillStyle='#6ea2b8'; g.strokeStyle=C.ink; g.lineWidth=4;
  g.fillRect(620,20,1120,300); g.strokeRect(620,20,1120,300);
  for(let y=42;y<320;y+=22){ g.strokeStyle='#9dc1cf'; g.lineWidth=1.2; g.beginPath(); g.moveTo(624,y); g.lineTo(1736,y); g.stroke(); }
  g.fillStyle='#e7e5de'; g.strokeStyle=C.ink; g.lineWidth=3;
  for(const x of [760,1020,1280]){ g.fillRect(x,80,180,124); g.strokeRect(x,80,180,124);
    g.lineWidth=1; g.beginPath(); g.moveTo(x+90,80); g.lineTo(x+90,204); g.moveTo(x,142); g.lineTo(x+180,142); g.stroke(); }
  g.strokeStyle='#262b2d'; g.lineWidth=6; g.beginPath(); g.moveTo(230,316); g.lineTo(610,154); g.lineTo(890,154); g.stroke();
  for(let i=0;i<8;i++){ const x=230+i*80,y=316-i*24; g.fillStyle='#77766f'; g.strokeStyle=C.ink; g.lineWidth=2; g.fillRect(x,y-18,104,22); g.strokeRect(x,y-18,104,22); }
  for(let i=0;i<7;i++) cityPumpkin(g,720+i*116,140-(i%2)*8,31+(i%3)*4,i,(G.waveReturns||0)>0);
  /* Two complete little owl skeletons perch visibly on the pumpkins. Their
     heads turn toward Jimothy, but they remain a harmless decoration. */
  for(const q of [[836,112],[1300,112]]){
    const look=clamp(((G.p?.x||0)-(pr.x+q[0]))/360,-0.55,0.55);
    g.save(); g.translate(q[0],q[1]);
    g.strokeStyle='#eee9dc'; g.fillStyle='#eee9dc'; g.lineCap='round';
    /* legs and talons keep both birds seated on the pumpkin crown */
    g.lineWidth=3.2;
    g.beginPath(); g.moveTo(-4,-2); g.lineTo(-7,13); g.lineTo(-14,17);
    g.moveTo(4,-2); g.lineTo(7,13); g.lineTo(14,17); g.stroke();
    for(const x of [-14,14]){
      g.beginPath(); g.moveTo(x,17); g.lineTo(x-5,20);
      g.moveTo(x,17); g.lineTo(x+5,20); g.stroke();
    }
    /* breastbone, four open ribs, and angular folded wings */
    g.beginPath(); g.moveTo(0,-30); g.lineTo(0,1); g.stroke();
    g.lineWidth=2.2;
    for(let r=0;r<4;r++){ g.beginPath(); g.ellipse(0,-21+r*5,8-r*.6,3.2,0,0,6.3); g.stroke(); }
    g.lineWidth=3;
    g.beginPath(); g.moveTo(-4,-22); g.lineTo(-17,-11); g.lineTo(-10,2);
    g.moveTo(4,-22); g.lineTo(17,-11); g.lineTo(10,2); g.stroke();
    /* skull and ear tufts rotate independently toward the player */
    g.save(); g.translate(0,-39); g.rotate(look);
    g.lineWidth=3.4;
    g.beginPath(); g.ellipse(0,0,14,13,0,0,6.3); g.stroke();
    g.beginPath(); g.moveTo(-11,-8); g.lineTo(-16,-17); g.lineTo(-4,-12);
    g.moveTo(11,-8); g.lineTo(16,-17); g.lineTo(4,-12); g.stroke();
    g.fillStyle=C.ink;
    for(const x of [-5,5]){ g.beginPath(); g.arc(x,-1,3.2,0,6.3); g.fill(); }
    g.strokeStyle='#eee9dc'; g.lineWidth=2;
    g.beginPath(); g.moveTo(-3,7); g.lineTo(0,10); g.lineTo(3,7); g.stroke();
    g.restore();
    g.restore();
  }
  for(let i=0;i<12;i++) cityFern(g,80+i*140,340,28+hash01(i)*30,i+20);
  g.restore();
}

function drawWebbedStair(pr){
  const g=ctx; g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/2100,pr.h/338);
  g.fillStyle='#46503f'; g.globalAlpha=0.75;
  for(let i=0;i<16;i++){ g.beginPath(); g.arc(80+i*136,250-hash01(i)*110,65+hash01(i*3)*50,0,6.3); g.fill(); }
  g.globalAlpha=1;
  for(let i=0;i<8;i++){
    const x=180+i*205,y=310-i*34;
    g.fillStyle='#77776e'; g.strokeStyle=C.ink; g.lineWidth=2.5;
    g.fillRect(x,y-24,270,30); g.strokeRect(x,y-24,270,30);
  }
  g.strokeStyle='#77634d'; g.lineWidth=11; g.beginPath(); g.moveTo(160,286); g.lineTo(1760,20); g.stroke();
  for(let i=0;i<7;i++){ const x=190+i*250,y=280-i*40; g.beginPath(); g.moveTo(x,y+32); g.lineTo(x,y-40); g.stroke(); }
  /* decorative webbing */
  g.strokeStyle='#f1eee5'; g.lineWidth=2.2; g.globalAlpha=0.82;
  const hubs=[[520,142],[1040,106],[1510,70]];
  for(const h of hubs){
    for(let i=0;i<7;i++){ const a=i/7*TAU; g.beginPath(); g.moveTo(h[0],h[1]); g.lineTo(h[0]+Math.cos(a)*190,h[1]+Math.sin(a)*90); g.stroke(); }
    for(let r=0.28;r<1;r+=0.22){ g.beginPath(); g.ellipse(h[0],h[1],190*r,90*r,0,0,6.3); g.stroke(); }
  }
  g.globalAlpha=1;
  /* thin caution ribbon without text */
  g.strokeStyle='#d8b52b'; g.lineWidth=7; g.setLineDash([20,14]);
  g.beginPath(); g.moveTo(160,224); g.lineTo(1720,32); g.stroke(); g.setLineDash([]);
  g.restore();
}

function drawPiratePorch(pr,G){
  const g=ctx; g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/2350,pr.h/394);
  const gust=clamp((Math.sin(G.time*1.5+0.4)+0.15)*1.2,0,1);
  /* shaded carport and stored bicycle silhouettes */
  g.fillStyle='#343b3e'; g.fillRect(420,218,1510,170);
  g.strokeStyle='#171b1d'; g.lineWidth=5;
  for(const bx of [690,870]){ g.beginPath(); g.arc(bx,330,43,0,6.3); g.arc(bx+92,330,43,0,6.3); g.stroke();
    g.beginPath(); g.moveTo(bx,330); g.lineTo(bx+48,270); g.lineTo(bx+92,330); g.lineTo(bx+36,326); g.closePath(); g.stroke(); }
  /* elevated deck */
  g.fillStyle='#e6e3d9'; g.strokeStyle=C.ink; g.lineWidth=4;
  g.fillRect(280,190,1800,32); g.strokeRect(280,190,1800,32);
  for(const x of [360,740,1120,1500,1880]){ g.fillRect(x,216,34,172); g.strokeRect(x,216,34,172); }
  g.lineWidth=3; g.beginPath(); g.moveTo(300,116); g.lineTo(2060,116); g.stroke();
  for(let x=320;x<2050;x+=72){ g.beginPath(); g.moveTo(x,116); g.lineTo(x,190); g.stroke(); }
  /* billowing sheet sails */
  g.fillStyle='#efede5'; g.strokeStyle=C.ink; g.lineWidth=3;
  for(const sail of [[520,10,640,166],[1110,0,720,176]]){
    const [x,y,w,h]=sail;
    g.beginPath(); g.moveTo(x,y+20);
    g.quadraticCurveTo(x+w*0.48+gust*42,y+h*0.28,x+w,y+8);
    g.quadraticCurveTo(x+w*0.72-gust*30,y+h*0.88,x+w*0.08,y+h);
    g.closePath(); g.fill(); g.stroke();
  }
  g.strokeStyle='#4b3d2f'; g.lineWidth=8;
  for(const x of [500,1130,1830]){ g.beginPath(); g.moveTo(x,10); g.lineTo(x,190); g.stroke(); }
  for(let i=0;i<7;i++) cityPumpkin(g,420+i*230,100-(i%2)*10,27+i%3*4,i,true);
  citySkeleton(g,760,178,1.05,Math.sin(G.time*2)*0.4);
  citySkeleton(g,1450,174,1.02,-Math.sin(G.time*1.7)*0.3);
  /* black bird silhouette */
  g.fillStyle='#171a1c'; g.beginPath(); g.moveTo(1700,78); g.quadraticCurveTo(1730,50,1760,78); g.quadraticCurveTo(1730,68,1700,78); g.fill();
  g.restore();
}

function drawSkeletonTreeSwing(e,G){
  const g=ctx; g.save();
  /* hedge and fence are separate props; this is the leaning tree itself */
  g.strokeStyle=C.ink; g.lineCap='round'; g.lineWidth=24;
  g.beginPath(); g.moveTo(e.x-150,FLOOR); g.quadraticCurveTo(e.x-130,250,e.x-36,e.y-18); g.stroke();
  g.strokeStyle='#5b4a37'; g.lineWidth=18;
  g.beginPath(); g.moveTo(e.x-150,FLOOR); g.quadraticCurveTo(e.x-130,250,e.x-36,e.y-18); g.stroke();
  g.strokeStyle=C.ink; g.lineWidth=18;
  g.beginPath(); g.moveTo(e.x-78,e.y+8); g.quadraticCurveTo(e.x+34,e.y-24,e.x+118,e.y+8); g.stroke();
  g.strokeStyle='#5b4a37'; g.lineWidth=13;
  g.beginPath(); g.moveTo(e.x-78,e.y+8); g.quadraticCurveTo(e.x+34,e.y-24,e.x+118,e.y+8); g.stroke();
  const s=swingSeat(e);
  for(const rx of [e.x-22,e.x+22]){
    g.strokeStyle=C.ink; g.lineWidth=4.2; g.beginPath(); g.moveTo(rx,e.y); g.lineTo(s[0]+(rx-e.x),s[1]); g.stroke();
    g.strokeStyle='#c9b98f'; g.lineWidth=2.4; g.beginPath(); g.moveTo(rx,e.y); g.lineTo(s[0]+(rx-e.x),s[1]); g.stroke();
  }
  g.save(); g.translate(s[0],s[1]); g.rotate(e.ang*0.55);
  inkRect(g,-34,-6,68,12,7+BOIL(),'#6f5b43',C.ink,2.3,1.1,2);
  /* the seated skeleton keeps one long leg near the ground */
  citySkeleton(g,-16,-2,0.67,Math.sin(G.time*2.2)*0.4);
  if(e.rider){ g.strokeStyle='#e4e1d7'; g.lineWidth=2.4; g.beginPath(); g.moveTo(-16,0); g.lineTo(-4,28); g.lineTo(-18,58); g.stroke(); }
  g.restore();
  if(e.rider&&Math.abs(e.av)>0.55){
    g.save(); g.globalAlpha=0.65; g.fillStyle=C.ink; g.font='italic 18px Gelasio,Georgia,serif';
    g.fillText('clack',s[0]+34,s[1]-42); g.restore();
  }
  g.restore();
}

function drawCityProp(pr,G){
  const g=ctx;
  switch(pr.type){
    case 'heroCraftsman': drawHeroCraftsman(pr,G); break;
    case 'bluePumpkinHouse': drawBluePumpkinHouse(pr,G); break;
    case 'webbedStair': drawWebbedStair(pr); break;
    case 'piratePorch': drawPiratePorch(pr,G); break;
    case 'fernBank':
      g.save(); g.fillStyle='#344a39'; g.globalAlpha=0.8;
      for(let i=0;i<Math.max(4,pr.w/62);i++){ const x=pr.x+i*62+hash(i+pr.seed)*18, y=pr.y+pr.h;
        cityFern(g,x,y,24+hash01(i+pr.seed)*36,i+pr.seed); }
      g.restore(); break;
    case 'utilityWires':
      g.save(); g.strokeStyle='#242729'; g.lineWidth=3.2; g.globalAlpha=0.86;
      for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(pr.x,pr.y+i*16);
        g.quadraticCurveTo(pr.x+pr.w/2,pr.y+34+i*16,pr.x+pr.w,pr.y+4+i*16); g.stroke(); }
      g.restore(); break;
    case 'leafPile':
      g.save();
      for(let i=0;i<Math.max(14,pr.w/5);i++){
        const x=pr.x+hash01(i*7+pr.seed)*pr.w, y=pr.y+pr.h-hash01(i*11+pr.seed)*pr.h*0.72;
        const col=['#a9562c','#c37b2f','#8f3e30','#d0a044','#72513b'][i%5];
        g.fillStyle=col; g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.88;
        g.beginPath(); g.ellipse(x,y,5+hash01(i)*5,2.4+hash01(i*3)*3,hash(i)*1.8,0,6.3); g.fill(); g.stroke();
      }
      g.restore(); break;
    case 'smallStoop':
      g.save(); g.fillStyle='#43494a'; g.strokeStyle=C.ink; g.lineWidth=3;
      g.fillRect(pr.x,pr.y,pr.w,pr.h); g.strokeRect(pr.x,pr.y,pr.w,pr.h);
      g.fillStyle='#272c2d'; g.fillRect(pr.x+pr.w*0.58,pr.y+32,pr.w*0.24,pr.h-32);
      g.strokeStyle='#6f7775'; for(let x=pr.x+18;x<pr.x+pr.w-18;x+=38){ g.beginPath(); g.moveTo(x,pr.y+22); g.lineTo(x,pr.y+pr.h); g.stroke(); }
      cityPumpkin(g,pr.x+80,pr.y+pr.h-20,25,pr.seed,(G.waveReturns||0)>0);
      g.restore(); break;
    case 'pumpkinLamp':
      g.save(); cityPumpkin(g,pr.x+pr.w/2,pr.y+pr.h*0.62,pr.w*0.34,pr.seed,true); g.restore(); break;
    case 'swingHedge':
      g.save(); g.fillStyle='#354638'; g.globalAlpha=0.92;
      for(let i=0;i<Math.max(8,pr.w/90);i++){ g.beginPath(); g.arc(pr.x+i*90,pr.y+82-hash01(i)*42,82+hash01(i*4)*35,0,6.3); g.fill(); }
      g.globalAlpha=1; g.fillStyle='#565a56'; g.strokeStyle=C.ink; g.lineWidth=2.2;
      for(let x=pr.x;x<pr.x+pr.w;x+=74){ g.fillRect(x,pr.y+112,68,pr.h-112); g.strokeRect(x,pr.y+112,68,pr.h-112); }
      g.restore(); break;
    case 'porchSwingHouse':
      g.save(); g.fillStyle='#3d4140'; g.strokeStyle=C.ink; g.lineWidth=3;
      g.fillRect(pr.x,pr.y,pr.w,pr.h); g.strokeRect(pr.x,pr.y,pr.w,pr.h);
      for(let y=pr.y+18;y<pr.y+pr.h;y+=18){ g.strokeStyle='#666b68'; g.lineWidth=1; g.beginPath(); g.moveTo(pr.x,y); g.lineTo(pr.x+pr.w,y); g.stroke(); }
      g.fillStyle='#c9b17f'; g.globalAlpha=0.56;
      for(let i=0;i<3;i++){ const x=pr.x+110+i*220; g.fillRect(x,pr.y+68,160,112); g.globalAlpha=1; g.strokeStyle=C.ink; g.lineWidth=2; g.strokeRect(x,pr.y+68,160,112);
        g.beginPath(); g.moveTo(x+80,pr.y+68); g.lineTo(x+80,pr.y+180); g.moveTo(x,pr.y+124); g.lineTo(x+160,pr.y+124); g.stroke(); g.globalAlpha=0.56; }
      g.globalAlpha=1;
      const swx=pr.x+pr.w*0.72, swy=pr.y+pr.h*0.62+Math.sin(G.time*1.2)*2;
      g.strokeStyle='#b9b2a3'; g.lineWidth=2.4;
      g.beginPath(); g.moveTo(swx-64,pr.y+24); g.lineTo(swx-54,swy); g.moveTo(swx+64,pr.y+24); g.lineTo(swx+54,swy); g.stroke();
      inkRect(g,swx-76,swy,152,20,pr.seed,'#5b5043',C.ink,2.2,1,3);
      g.restore(); break;
    case 'stationWagon':
      g.save(); g.translate(pr.x,pr.y);
      g.fillStyle='#6c7f78'; g.strokeStyle=C.ink; g.lineWidth=3;
      g.beginPath(); g.moveTo(40,pr.h-24); g.lineTo(80,30); g.lineTo(pr.w-126,24); g.lineTo(pr.w-38,pr.h-24); g.closePath(); g.fill(); g.stroke();
      g.fillStyle='#87a5ad'; g.fillRect(110,36,pr.w-270,42); g.strokeRect(110,36,pr.w-270,42);
      g.strokeStyle=C.ink; g.beginPath(); g.moveTo(pr.w-36,pr.h-26); g.lineTo(pr.w+16,-18); g.lineTo(pr.w-82,-22); g.stroke();
      g.fillStyle='#d9c4a0'; g.fillRect(pr.w-112,24,72,54);
      for(const x of [108,pr.w-118]){ g.fillStyle='#2f3332'; g.beginPath(); g.arc(x,pr.h-18,28,0,6.3); g.fill(); g.stroke(); }
      cityPumpkin(g,pr.w-75,pr.h-48,19,pr.seed,true);
      g.restore(); break;
    case 'oceanPavilion':
      g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/2280,pr.h/382);
      g.fillStyle='#8a8d88'; g.strokeStyle=C.ink; g.lineWidth=4;
      g.beginPath(); g.moveTo(120,330); g.quadraticCurveTo(180,50,820,34);
      g.quadraticCurveTo(1560,16,2110,180); g.lineTo(2110,330); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle='#755d42'; g.lineWidth=5; g.globalAlpha=0.7;
      for(let x=350;x<1900;x+=48){ g.beginPath(); g.moveTo(x,70+Math.sin(x*.004)*25); g.lineTo(x+25,320); g.stroke(); }
      g.globalAlpha=1;
      /* public circular window */
      g.fillStyle='#204c5a'; g.strokeStyle=C.ink; g.lineWidth=7;
      g.beginPath(); g.arc(1120,190,128,0,6.3); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.arc(1120,190,118,0,6.3); g.clip();
      const rg=g.createRadialGradient(1080,150,4,1120,190,150); rg.addColorStop(0,'#5ea7a5'); rg.addColorStop(1,'#163a49');
      g.fillStyle=rg; g.fillRect(990,60,260,260);
      drawRayInk(g,1120+Math.sin(G.time*.7)*48,176+Math.sin(G.time*.9)*22,1.25,Math.sin(G.time));
      g.restore();
      /* public ramps/steps */
      g.fillStyle='#767b79'; g.strokeStyle=C.ink; g.lineWidth=2.5;
      for(let i=0;i<6;i++){ g.fillRect(80+i*165,330-i*18,780,18); g.strokeRect(80+i*165,330-i*18,780,18); }
      g.restore(); break;
    case 'waterRail':
      g.save(); g.strokeStyle=C.ink; g.lineWidth=4;
      g.beginPath(); g.moveTo(pr.x,pr.y+10); g.lineTo(pr.x+pr.w,pr.y+10); g.stroke();
      for(let x=pr.x;x<=pr.x+pr.w;x+=48){ g.beginPath(); g.moveTo(x,pr.y+10); g.lineTo(x,pr.y+pr.h); g.stroke(); }
      g.strokeStyle='#95a5a5'; g.lineWidth=1.8; g.beginPath(); g.moveTo(pr.x,pr.y+7); g.lineTo(pr.x+pr.w,pr.y+7); g.stroke(); g.restore(); break;
    case 'nativeBed':
      g.save(); g.fillStyle='#405c4d'; g.strokeStyle=C.ink; g.lineWidth=1.4;
      for(let i=0;i<Math.max(7,pr.w/26);i++){ const x=pr.x+hash01(i*5+pr.seed)*pr.w, y=pr.y+pr.h;
        g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+hash(i)*12,y-pr.h*.55,x+hash(i*3)*16,y-pr.h*(.6+hash01(i)*.45)); g.stroke();
        g.fillStyle=i%3?'#58765f':'#9a7c5d'; g.beginPath(); g.ellipse(x+hash(i)*16,y-pr.h*.52,8,3,hash(i),0,6.3); g.fill(); }
      g.restore(); break;
    case 'waterfrontBollard':
      g.save(); inkRect(g,pr.x,pr.y,pr.w,pr.h,pr.seed,'#526268',C.ink,2.1,1,4); g.restore(); break;
    case 'historicAquarium':
      g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/2040,pr.h/358);
      g.fillStyle='#5b686b'; g.strokeStyle=C.ink; g.lineWidth=4;
      g.fillRect(120,82,1770,236); g.strokeRect(120,82,1770,236);
      g.fillStyle='#3e4a4e'; g.beginPath(); g.moveTo(80,82); g.lineTo(560,12); g.lineTo(1940,82); g.closePath(); g.fill(); g.stroke();
      g.fillStyle='#b6c7c3'; g.globalAlpha=0.72;
      for(let x=210;x<1820;x+=140){ g.fillRect(x,140,82,74); g.globalAlpha=1; g.strokeRect(x,140,82,74); g.globalAlpha=0.72; }
      g.globalAlpha=1;
      g.fillStyle='#725b43'; g.fillRect(80,300,1860,38); g.strokeRect(80,300,1860,38);
      g.restore(); break;
    case 'pierPilings':
      g.save(); g.strokeStyle=C.ink; g.lineWidth=17;
      for(let x=pr.x;x<pr.x+pr.w;x+=74){ g.beginPath(); g.moveTo(x,pr.y); g.lineTo(x+hash(x)*8,pr.y+pr.h); g.stroke();
        g.strokeStyle='#55483b'; g.lineWidth=12; g.stroke(); g.strokeStyle=C.ink; g.lineWidth=17; }
      g.restore(); break;
    case 'waterfrontBench':
      g.save(); inkRect(g,pr.x,pr.y,pr.w,18,pr.seed,'#806d58',C.ink,2.2,1,3);
      g.strokeStyle=C.ink; g.lineWidth=5; g.beginPath(); g.moveTo(pr.x+22,pr.y+16); g.lineTo(pr.x+16,pr.y+pr.h); g.moveTo(pr.x+pr.w-22,pr.y+16); g.lineTo(pr.x+pr.w-16,pr.y+pr.h); g.stroke(); g.restore(); break;
    case 'jellyPlay':
      g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/1560,pr.h/336);
      g.fillStyle='#718da2'; g.strokeStyle=C.ink; g.lineWidth=4;
      g.beginPath(); g.moveTo(260,116); g.quadraticCurveTo(470,-22,690,116); g.quadraticCurveTo(620,190,475,176); g.quadraticCurveTo(330,190,260,116); g.closePath(); g.fill(); g.stroke();
      for(let i=0;i<7;i++){
        const x=310+i*62; g.strokeStyle=i%2?'#526f87':'#728da1'; g.lineWidth=16;
        g.beginPath(); g.moveTo(x,166); g.quadraticCurveTo(x-80+Math.sin(G.time+i)*20,244,x+(i-3)*30,326); g.stroke();
        g.strokeStyle=C.ink; g.lineWidth=2.4; g.stroke();
      }
      for(const x of [860,1020,1190,1370]){ g.strokeStyle='#527b68'; g.lineWidth=14; g.beginPath(); g.moveTo(x,330); g.quadraticCurveTo(x-30,190,x+hash(x)*24,62); g.stroke(); }
      g.restore(); break;
    case 'ferryGateway':
      g.save(); g.fillStyle='#565f62'; g.strokeStyle=C.ink; g.lineWidth=4;
      g.fillRect(pr.x,pr.y,pr.w,pr.h); g.strokeRect(pr.x,pr.y,pr.w,pr.h);
      g.fillStyle='#242c30'; g.fillRect(pr.x+90,pr.y+110,pr.w-180,pr.h-110);
      g.strokeStyle='#c7a85d'; g.lineWidth=3; g.beginPath(); g.moveTo(pr.x+36,pr.y+48); g.lineTo(pr.x+pr.w-36,pr.y+48); g.stroke();
      g.restore(); break;
  }
}
