/* ============================================================
   CITY INK - DAYLIGHT MONTLAKE AND THE PUBLIC WATERFRONT

   These are original procedural interpretations. No private raster,
   official logo, map, mural, or photographic texture enters the build.
   ============================================================ */
const CITY_PROPS=new Set([
  'heroCraftsman','fernBank','utilityWires','leafPile','smallStoop',
  'pumpkinLamp','bluePumpkinHouse','webbedStair','swingHedge',
  'piratePorch','porchSwingHouse','stationWagon',
  'mapleCanopy','lushBank','mossTerrace','blueberryBush',
  'porchSwingBackdrop','adjacentRoofHouse','roofLeaves','downspoutRun',
  'pinwheelGarden','sheetGhostGarden','webBounce','leafGust',
  'oceanPavilion','waterRail','nativeBed','waterfrontBollard',
  'historicAquarium','pierPilings','waterfrontBench','jellyPlay',
  'ferryGateway','bubbleCurtain','tideLife','salmonShadows','waterJet'
]);
function isCityProp(type){ return CITY_PROPS.has(type); }

function drawMontlakeSky(camx,camy,rock){
  const gy=(FLOOR-camy)*ZOOM;
  const gr=ctx.createLinearGradient(0,0,0,Math.max(gy,320));
  gr.addColorStop(0,'#72acd2'); gr.addColorStop(0.56,'#b8d7dc'); gr.addColorStop(1,'#ead4a7');
  ctx.fillStyle=gr; ctx.fillRect(0,0,W,Math.max(gy,0));
  /* Pearl-grey clouds leave broad blue openings: daylight, not blue hour. */
  ctx.save(); ctx.globalAlpha=0.42; ctx.fillStyle='#eef0e9';
  for(let i=0;i<7;i++){
    const x=((i*290-camx*0.018)%1900+1900)%1900-260;
    const y=52+hash01(i*7)*88;
    ctx.beginPath(); ctx.ellipse(x,y,150+hash01(i)*80,31+hash01(i*3)*18,0,0,6.3); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x+96,y-16,92,36,0,0,6.3); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle='#4c6452'; ctx.globalAlpha=0.54;
  ctx.beginPath(); ctx.moveTo(0,gy);
  for(let x=0;x<=W+80;x+=70){
    const wx=x+camx*0.035;
    ctx.lineTo(x,gy-94-Math.sin(wx*0.009)*25-hash01(Math.floor(wx/70))*42);
  }
  ctx.lineTo(W,gy); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;

  /* Far Craftsman roofline and a tall, varied Seattle canopy. */
  ctx.save(); ctx.translate(-((camx*0.08)%540),0);
  for(let tile=-1;tile<Math.ceil(W/540)+2;tile++){
    const ox=tile*540;
    for(let i=0;i<5;i++){
      const x=ox+40+i*112, base=gy-18, hh=64+hash01(i*11+tile*7)*66;
      ctx.fillStyle=i%2?'#315b42':'#426d4a'; ctx.globalAlpha=0.66;
      ctx.beginPath(); ctx.arc(x,base-hh*0.62,hh*0.42,0,6.3); ctx.fill();
      ctx.beginPath(); ctx.arc(x+24,base-hh*0.48,hh*0.34,0,6.3); ctx.fill();
      ctx.fillStyle='#48504e'; ctx.globalAlpha=0.42;
      ctx.beginPath(); ctx.moveTo(x-46,base); ctx.lineTo(x,base-hh*0.58);
      ctx.lineTo(x+54,base); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha=1;

  /* Wet blue-grey street catches broken patches of late-morning sun. */
  const sg=ctx.createLinearGradient(0,gy,0,H);
  sg.addColorStop(0,'#78868a'); sg.addColorStop(1,'#4c595d');
  ctx.fillStyle=sg; ctx.fillRect(0,Math.max(0,gy),W,H-Math.max(0,gy));
  ctx.save(); ctx.globalAlpha=0.30; ctx.fillStyle='#ffe1a6';
  for(let i=0;i<8;i++){
    const x=((i*211-camx*0.12)%1400+1400)%1400-100, yy=gy+18+hash01(i*13)*52;
    ctx.beginPath(); ctx.ellipse(x,yy,52+hash01(i)*42,3.2,0,0,6.3); ctx.fill();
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
  gr.addColorStop(0,'#5f9fc8'); gr.addColorStop(0.58,'#a8cbd8'); gr.addColorStop(1,'#e0d5bd');
  ctx.fillStyle=gr; ctx.fillRect(0,0,W,hy+2);

  ctx.save(); ctx.globalAlpha=0.38;
  ctx.fillStyle='#536d76';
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
  sea.addColorStop(0,'#367a91'); sea.addColorStop(1,'#68a0aa');
  ctx.fillStyle=sea; ctx.fillRect(0,hy,W,Math.max(2,gy-hy));
  seaContours(camx,hy,gy,G.time,0.12);
  drawFarGulls(camx,camy,5,0.48);
  ctx.fillStyle='#68787b'; ctx.fillRect(0,Math.max(gy,hy),W,H-Math.max(gy,hy));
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
function cityLeafCluster(g,x,y,s,seed,col){
  g.save(); g.translate(x,y); g.fillStyle=col||'#496f47'; g.strokeStyle='#29402f'; g.lineWidth=0.8;
  for(let i=0;i<9;i++){
    const a=i/9*TAU+hash(seed+i)*0.35, r=s*(0.20+hash01(seed+i*5)*0.44);
    g.beginPath(); g.ellipse(Math.cos(a)*r,Math.sin(a)*r*0.58,s*0.18,s*0.09,a,0,6.3); g.fill(); g.stroke();
  }
  g.restore();
}
function cityHydrangea(g,x,y,s,seed){
  g.save(); g.translate(x,y);
  g.strokeStyle='#315438'; g.lineWidth=2;
  for(let i=0;i<7;i++){
    const a=-2.7+i*0.35, L=s*(0.62+hash01(seed+i)*0.3);
    g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a)*L,Math.sin(a)*L); g.stroke();
    cityLeafCluster(g,Math.cos(a)*L*0.72,Math.sin(a)*L*0.72,s*0.44,seed+i,'#527f52');
  }
  g.globalAlpha=0.80;
  for(let i=0;i<4;i++){
    const xx=(i-1.5)*s*0.22, yy=-s*(0.62+hash01(seed+i)*0.18);
    g.fillStyle=i%2?'#96abc5':'#b8aac7';
    for(let k=0;k<9;k++){ const a=k/9*TAU; g.beginPath(); g.arc(xx+Math.cos(a)*s*.12,yy+Math.sin(a)*s*.09,s*.055,0,6.3); g.fill(); }
  }
  g.restore();
}
function cityPinwheel(g,x,y,r,phase,colours){
  g.save(); g.translate(x,y); g.strokeStyle='#4a514d'; g.lineWidth=2.2;
  g.beginPath(); g.moveTo(0,0); g.lineTo(0,r*2.8); g.stroke();
  g.rotate(phase);
  const cols=colours||['#e1b82f','#db6845','#3d8fb0','#6caa62'];
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    g.save(); g.rotate(a); g.fillStyle=cols[i%cols.length]; g.strokeStyle=C.ink; g.lineWidth=1;
    g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(r*.85,-r*.16,r*.92,-r*.76);
    g.quadraticCurveTo(r*.20,-r*.66,0,0); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  g.fillStyle='#eee7d5'; g.strokeStyle=C.ink; g.beginPath(); g.arc(0,0,r*.11,0,6.3); g.fill(); g.stroke();
  g.restore();
}
function citySkeletonCritter(g,x,y,s){
  g.save(); g.translate(x,y); g.scale(s,s); g.strokeStyle='#eee9dc'; g.fillStyle='#eee9dc';
  g.lineWidth=2.5; g.lineCap='round';
  g.beginPath(); g.ellipse(0,-12,17,8,0,0,6.3); g.stroke();
  for(let i=-1;i<=1;i++){ g.beginPath(); g.ellipse(i*7,-12,4.5,7,0,0,6.3); g.stroke(); }
  g.beginPath(); g.moveTo(-12,-6); g.lineTo(-15,10); g.moveTo(10,-6); g.lineTo(14,10); g.stroke();
  g.beginPath(); g.moveTo(-17,-13); g.lineTo(-28,-23); g.stroke();
  g.beginPath(); g.ellipse(20,-19,8,7,-.1,0,6.3); g.stroke();
  g.beginPath(); g.moveTo(16,-25); g.lineTo(14,-32); g.lineTo(20,-27);
  g.moveTo(23,-25); g.lineTo(28,-31); g.lineTo(27,-23); g.stroke();
  g.fillStyle=C.ink; g.beginPath(); g.arc(23,-20,1.3,0,6.3); g.fill();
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

function drawMapleCanopy(pr,G){
  const g=ctx, base=pr.y+pr.h;
  g.save(); g.strokeStyle=C.ink; g.lineCap='round';
  const tx=pr.x+pr.w*0.46;
  g.lineWidth=30; g.beginPath(); g.moveTo(tx,base+70); g.quadraticCurveTo(tx-34,base-110,tx+14,pr.y+32); g.stroke();
  g.strokeStyle='#65513b'; g.lineWidth=23; g.beginPath(); g.moveTo(tx,base+70); g.quadraticCurveTo(tx-34,base-110,tx+14,pr.y+32); g.stroke();
  for(let i=0;i<10;i++){
    const y=pr.y+58+i*25, dir=i%2?-1:1, len=110+hash01(pr.seed+i)*180;
    g.strokeStyle='#65513b'; g.lineWidth=9-i*.35;
    g.beginPath(); g.moveTo(tx,y+90); g.quadraticCurveTo(tx+dir*len*.36,y+34,tx+dir*len,y); g.stroke();
  }
  for(let i=0;i<34;i++){
    const xx=pr.x+hash01(pr.seed+i*13)*pr.w;
    const yy=pr.y+24+hash01(pr.seed+i*19)*pr.h*.68;
    const s=42+hash01(pr.seed+i*5)*52;
    const autumn=hash01(pr.seed+i*31)>.76;
    cityLeafCluster(g,xx,yy,s,pr.seed+i,autumn?(i%2?'#b36d37':'#d29a3c'):(i%3?'#477848':'#5c8a4f'));
  }
  /* droplets hold still until the player arrives, then tremble in sunlight */
  g.fillStyle='#eaf8f4'; g.globalAlpha=.72;
  const near=clamp(1-Math.abs((G.p.x+G.p.w/2)-(pr.x+pr.w/2))/(pr.w*.72),0,1);
  for(let i=0;i<14;i++){
    const x=pr.x+hash01(i*17+pr.seed)*pr.w, y=pr.y+hash01(i*23+pr.seed)*pr.h*.72;
    g.beginPath(); g.arc(x,y+Math.sin(G.time*7+i)*near*1.4,1.3+hash01(i)*1.4,0,6.3); g.fill();
  }
  g.restore();
}

function drawLushBank(pr,G){
  const g=ctx, base=pr.y+pr.h;
  g.save();
  for(let i=0;i<Math.max(5,Math.floor(pr.w/74));i++){
    const x=pr.x+i*74+hash(i+pr.seed)*16;
    const s=34+hash01(i*7+pr.seed)*40;
    if(i%4===0) cityHydrangea(g,x,base,s*.9,pr.seed+i);
    else if(i%3===0) cityLeafCluster(g,x,base-s*.56,s,pr.seed+i,'#3f7043');
    else cityFern(g,x,base,s,pr.seed+i);
  }
  g.fillStyle='#31563d'; g.globalAlpha=.84;
  for(let i=0;i<Math.max(5,Math.floor(pr.w/96));i++){
    const x=pr.x+30+i*96, y=base-26-hash01(pr.seed+i)*34, r=28+hash01(i*5)*24;
    g.beginPath(); g.ellipse(x,y,r,r*.72,0,0,6.3); g.fill();
    cityLeafCluster(g,x,y,r*.9,pr.seed+i,'#4d7d4e');
  }
  g.restore();
}

function drawMossTerrace(pr){
  const g=ctx; g.save(); g.translate(pr.x,pr.y);
  const tiers=[[0,pr.h*.66,pr.w*.54,pr.h*.34],[pr.w*.22,pr.h*.30,pr.w*.56,pr.h*.31],[pr.w*.62,pr.h*.56,pr.w*.38,pr.h*.31]];
  for(let q=0;q<tiers.length;q++){
    const [x,y,w,h]=tiers[q];
    g.fillStyle=q%2?'#6d7469':'#626b62'; g.strokeStyle=C.ink; g.lineWidth=2.2;
    g.fillRect(x,y,w,h); g.strokeRect(x,y,w,h);
    g.strokeStyle='#8c9184'; g.lineWidth=.9;
    for(let yy=y+11;yy<y+h;yy+=16) for(let xx=x+(yy%32?0:13);xx<x+w;xx+=34) g.strokeRect(xx,yy,29,11);
    g.fillStyle='#3f6e45'; g.globalAlpha=.78;
    for(let i=0;i<Math.max(4,w/90);i++){ g.beginPath(); g.ellipse(x+i*88+20,y+3,34,6,0,0,6.3); g.fill(); }
    g.globalAlpha=1;
  }
  g.restore();
}

function drawBlueberryBush(pr,G){
  const g=ctx, base=pr.y+pr.h, picked=!!(pr.field&&pr.field.picked);
  const near=clamp(1-Math.abs((G.p.x+G.p.w/2)-(pr.x+pr.w/2))/(pr.w*.68),0,1);
  const sway=Math.sin(G.time*8+pr.seed)*near*4.2;
  g.save(); g.strokeStyle='#4d5d35'; g.lineCap='round';
  for(let i=0;i<Math.max(8,Math.floor(pr.w/44));i++){
    const x=pr.x+18+hash01(pr.seed+i*9)*(pr.w-36);
    const h=pr.h*(.54+hash01(pr.seed+i*7)*.44), lean=hash(pr.seed+i)*28+sway;
    g.lineWidth=1.6+hash01(i)*1.4;
    g.beginPath(); g.moveTo(x,base); g.quadraticCurveTo(x+lean*.32,base-h*.55,x+lean,base-h); g.stroke();
    for(let k=2;k<7;k++){
      const q=k/7, lx=x+lean*q, ly=base-h*q, side=(k%2?1:-1);
      g.fillStyle=k%3?'#46734b':'#5c8756'; g.strokeStyle='#294832'; g.lineWidth=.7;
      g.beginPath(); g.ellipse(lx+side*10,ly,12,5.3,side*.22,0,6.3); g.fill(); g.stroke();
      if((i+k)%3===0 && (!picked||hash01(i*13+k)>.48)){
        const ripe=(i+k)%4!==0;
        g.fillStyle=ripe?'#46538c':'#a07379'; g.strokeStyle='#293454'; g.lineWidth=.8;
        g.beginPath(); g.arc(lx-side*4,ly+8,ripe?4.8:3.8,0,6.3); g.fill(); g.stroke();
        g.fillStyle='rgba(235,245,244,.55)'; g.beginPath(); g.arc(lx-side*5.2,ly+6.8,1.1,0,6.3); g.fill();
      }
    }
  }
  g.restore();
}

function drawPorchSwingBackdrop(pr){
  const g=ctx; g.save();
  g.fillStyle='#424b48'; g.strokeStyle=C.ink; g.lineWidth=3;
  g.fillRect(pr.x,pr.y,pr.w,pr.h); g.strokeRect(pr.x,pr.y,pr.w,pr.h);
  for(let y=pr.y+14;y<pr.y+pr.h;y+=17){ g.strokeStyle='#68716d'; g.lineWidth=1; g.beginPath(); g.moveTo(pr.x,y); g.lineTo(pr.x+pr.w,y); g.stroke(); }
  g.fillStyle='#c9d7d0'; g.strokeStyle=C.ink; g.lineWidth=2.5;
  for(let i=0;i<3;i++){
    const x=pr.x+54+i*178, y=pr.y+60, w=142, h=146;
    g.fillRect(x,y,w,h); g.strokeRect(x,y,w,h);
    g.lineWidth=1.2; g.beginPath(); g.moveTo(x+w/2,y); g.lineTo(x+w/2,y+h);
    g.moveTo(x,y+h/2); g.lineTo(x+w,y+h/2); g.stroke();
  }
  g.fillStyle='#303735'; g.strokeStyle=C.ink; g.lineWidth=5;
  g.fillRect(pr.x,pr.y,pr.w,32); g.strokeRect(pr.x,pr.y,pr.w,32);
  for(const x of [pr.x+18,pr.x+pr.w-24]){ g.fillRect(x,pr.y+28,24,pr.h-28); g.strokeRect(x,pr.y+28,24,pr.h-28); }
  g.restore();
}

function drawAdjacentRoofHouse(pr,G){
  const g=ctx; g.save(); g.translate(pr.x,pr.y);
  const W2=pr.w, H2=pr.h;
  g.fillStyle='#6c8179'; g.strokeStyle=C.ink; g.lineWidth=3.2;
  g.fillRect(40,H2*.48,W2*.91,H2*.52); g.strokeRect(40,H2*.48,W2*.91,H2*.52);
  for(let y=H2*.52;y<H2;y+=17){ g.strokeStyle='#92a49d'; g.lineWidth=1; g.beginPath(); g.moveTo(44,y); g.lineTo(W2*.95,y); g.stroke(); }
  const roofs=[
    [0,H2*.48,W2*.38,H2*.12,W2*.18,H2*.12],
    [W2*.30,H2*.35,W2*.36,H2*.13,W2*.48,H2*.02],
    [W2*.59,H2*.44,W2*.37,H2*.12,W2*.76,H2*.18]
  ];
  for(const r of roofs){
    g.fillStyle='#3e5049'; g.strokeStyle=C.ink; g.lineWidth=4;
    g.beginPath(); g.moveTo(r[0],r[1]); g.lineTo(r[4],r[5]); g.lineTo(r[0]+r[2],r[1]); g.lineTo(r[0]+r[2]-18,r[1]+r[3]); g.lineTo(r[0]+18,r[1]+r[3]); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle='#688064'; g.lineWidth=5; g.globalAlpha=.86;
    g.beginPath(); g.moveTo(r[0]+12,r[1]+2); g.lineTo(r[0]+r[2]-12,r[1]+2); g.stroke(); g.globalAlpha=1;
  }
  g.fillStyle='#5d5c53'; g.strokeStyle=C.ink; g.lineWidth=3;
  g.fillRect(W2*.48,H2*.01,70,H2*.25); g.strokeRect(W2*.48,H2*.01,70,H2*.25);
  for(let i=0;i<3;i++){
    const x=[W2*.13,W2*.40,W2*.70][i];
    g.fillStyle=['#b7d0cc','#c9d2c4','#afc8c7'][i]; g.fillRect(x,H2*.61,145,98); g.strokeRect(x,H2*.61,145,98);
    g.beginPath(); g.moveTo(x+72,H2*.61); g.lineTo(x+72,H2*.61+98); g.stroke();
    g.save(); g.globalAlpha=.34; g.fillStyle='#eef1d9';
    g.beginPath(); g.moveTo(x+8,H2*.63); g.lineTo(x+56,H2*.63); g.lineTo(x+18,H2*.86); g.closePath(); g.fill();
    g.restore();
  }
  /* Rain-dark gutters, moss tufts, and ivy keep the optional roof route
     recognisably lush even where the player is moving quickly. */
  g.strokeStyle='#303a38'; g.lineWidth=7; g.lineCap='round';
  for(const r of roofs){
    g.beginPath(); g.moveTo(r[0]+12,r[1]+r[3]); g.lineTo(r[0]+r[2]-12,r[1]+r[3]); g.stroke();
  }
  for(const x of [W2*.10,W2*.57,W2*.91]){
    g.lineWidth=8; g.beginPath(); g.moveTo(x,H2*.56); g.lineTo(x,H2*.96); g.stroke();
    g.strokeStyle='#51685a'; g.lineWidth=3;
    for(let y=H2*.58;y<H2*.96;y+=25){
      g.beginPath(); g.moveTo(x-2,y); g.quadraticCurveTo(x-22,y-13,x-34,y+5); g.stroke();
      g.beginPath(); g.moveTo(x+2,y+8); g.quadraticCurveTo(x+21,y-6,x+30,y+14); g.stroke();
    }
    g.strokeStyle='#303a38';
  }
  for(let i=0;i<38;i++){
    const x=26+hash01(i*17+pr.seed)*(W2-70);
    const roofY=H2*(.20+.20*hash01(i*5+4));
    g.strokeStyle=i%4?'#5f805d':'#91a360'; g.lineWidth=2.2;
    g.beginPath(); g.moveTo(x,roofY+20); g.quadraticCurveTo(x+hash(i)*9,roofY+6,x+hash(i*3)*13,roofY); g.stroke();
    if(i%5===0){
      g.fillStyle='#93a867'; g.beginPath(); g.ellipse(x+hash(i)*8,roofY+4,8,3,hash(i),0,6.3); g.fill();
    }
  }
  /* A small grey squirrel watches Jimothy, then flicks its tail as he nears. */
  const sx=W2*.73, sy=H2*.39;
  const near=clamp(1-Math.abs((G.p.x+G.p.w/2)-(pr.x+sx))/260,0,1);
  g.save(); g.translate(sx,sy-near*7);
  g.fillStyle='#6a6d63'; g.strokeStyle=C.ink; g.lineWidth=2;
  g.beginPath(); g.ellipse(0,8,15,10,-.15,0,6.3); g.fill(); g.stroke();
  g.beginPath(); g.arc(13,-1,8,0,6.3); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(14,-7); g.lineTo(17,-16); g.lineTo(21,-6); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-19,-1,11,25,-1.0-near*Math.sin(G.time*7)*.35,0,6.3); g.fill(); g.stroke();
  g.fillStyle=C.ink; g.beginPath(); g.arc(16,-2,1.5,0,6.3); g.fill();
  g.restore();
  g.restore();
}

function drawRoofLeaves(pr,G){
  const g=ctx; g.save();
  const rush=clamp(Math.abs(G.p.vx||0)/RUN,0,1);
  for(let i=0;i<Math.max(18,pr.w/18);i++){
    const baseX=pr.x+hash01(i*7+pr.seed)*pr.w;
    const near=Math.abs((G.p.x+G.p.w/2)-baseX)<90?rush:0;
    const x=baseX+Math.sin(G.time*8+i)*near*18;
    const y=pr.y+pr.h-hash01(i*11+pr.seed)*pr.h*.75-near*Math.abs(Math.sin(G.time*7+i))*18;
    g.fillStyle=['#c17c35','#d8a342','#9f5933','#745f38'][i%4]; g.strokeStyle=C.ink; g.lineWidth=.7;
    g.beginPath(); g.ellipse(x,y,6+hash01(i)*4,3,hash(i)*2,0,6.3); g.fill(); g.stroke();
  }
  g.restore();
}

function drawDownspoutRun(pr,G){
  const g=ctx; g.save(); g.strokeStyle=C.ink; g.lineCap='round';
  const x=pr.x+pr.w*.34;
  g.lineWidth=10; g.beginPath(); g.moveTo(pr.x,pr.y+22); g.lineTo(x,pr.y+22); g.lineTo(x,pr.y+pr.h*.72); g.quadraticCurveTo(x+38,pr.y+pr.h*.82,pr.x+pr.w*.84,pr.y+pr.h*.86); g.stroke();
  g.strokeStyle='#9aa6a1'; g.lineWidth=6; g.stroke();
  g.strokeStyle='#dff0ef'; g.globalAlpha=.7; g.lineWidth=2;
  for(let i=0;i<5;i++){ const t=(G.time*.42+i*.21)%1; g.beginPath(); g.moveTo(x+2,pr.y+36+t*pr.h*.55); g.lineTo(x+2,pr.y+48+t*pr.h*.55); g.stroke(); }
  g.globalAlpha=1;
  cityHydrangea(g,pr.x+pr.w*.74,pr.y+pr.h,72,pr.seed);
  /* A dry maple leaf becomes a tiny boat and keeps pace through the gutter,
     turning the existing current into a legible little race. */
  const playerX=G.p.x+G.p.w/2;
  if(playerX>pr.x-180&&playerX<pr.x+pr.w+220){
    const q=clamp((playerX-pr.x)/pr.w,0,1);
    const lx=lerp(x+4,pr.x+pr.w*.84,q),ly=lerp(pr.y+pr.h*.72,pr.y+pr.h*.86,q);
    g.save(); g.translate(lx,ly-5); g.rotate(.24+Math.sin(G.time*5)*.08);
    g.fillStyle='#d18a3d'; g.strokeStyle=C.ink; g.lineWidth=1;
    g.beginPath(); g.moveTo(0,-7); g.lineTo(5,-1); g.lineTo(2,7);
    g.lineTo(-5,3); g.lineTo(-4,-3); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  g.restore();
}

function drawPinwheelGarden(pr,G){
  const near=clamp(1-Math.abs((G.p.x+G.p.w/2)-(pr.x+pr.w/2))/(pr.w*.76),0,1);
  const g=ctx; g.save();
  for(let i=0;i<Math.max(5,Math.floor(pr.w/108));i++){
    const x=pr.x+44+i*(pr.w-88)/Math.max(1,Math.floor(pr.w/108)-1);
    const r=17+hash01(pr.seed+i)*9, y=pr.y+18+hash01(i*9)*26;
    cityPinwheel(g,x,y,r,G.time*(1.0+near*5.4)+i*.82);
  }
  g.restore();
}

function drawSheetGhostGarden(pr,G){
  const g=ctx, near=clamp(1-Math.abs((G.p.x+G.p.w/2)-(pr.x+pr.w/2))/(pr.w*.72),0,1);
  const peek=clamp((G.ghostPeekT||0)/.6,0,1);
  const lift=near*(18+Math.sin(G.time*5)*7)+peek*42;
  g.save(); g.strokeStyle='#5f4b36'; g.lineWidth=9; g.lineCap='round';
  g.beginPath(); g.moveTo(pr.x+pr.w*.50,pr.y+pr.h); g.lineTo(pr.x+pr.w*.53,pr.y+18); g.stroke();
  g.fillStyle='#f1eee5'; g.strokeStyle=C.ink; g.lineWidth=2.3;
  g.beginPath(); g.moveTo(pr.x+pr.w*.22,pr.y+62-lift);
  g.quadraticCurveTo(pr.x+pr.w*.48,pr.y+18-lift,pr.x+pr.w*.78,pr.y+58-lift);
  g.lineTo(pr.x+pr.w*.74,pr.y+pr.h*.76-lift);
  g.quadraticCurveTo(pr.x+pr.w*.57,pr.y+pr.h*.66-lift,pr.x+pr.w*.40,pr.y+pr.h*.78-lift);
  g.lineTo(pr.x+pr.w*.20,pr.y+pr.h*.72-lift); g.closePath(); g.fill(); g.stroke();
  g.fillStyle=C.ink; g.globalAlpha=.7;
  for(const dx of [-18,18]){ g.beginPath(); g.ellipse(pr.x+pr.w*.49+dx,pr.y+72-lift,4.2,6,0,0,6.3); g.fill(); }
  g.globalAlpha=1;
  if(near>.18||peek>0) citySkeletonCritter(g,pr.x+pr.w*.56,pr.y+pr.h-8,Math.max(near*.78,peek));
  g.restore();
}

function drawWebBounce(pr,G){
  const g=ctx, field=pr.field||{}, pulse=(field.cool||0)>0?Math.sin((field.cool||0)*20)*12:Math.sin(G.time*1.4)*2;
  const jelly=!!pr.jelly;
  g.save(); g.strokeStyle=jelly?'#74bfd0':'#f0eee5'; g.lineWidth=jelly?5.2:2.2; g.globalAlpha=jelly?.78:.80;
  const cy=pr.y+pr.h*.72+pulse;
  for(let i=0;i<7;i++){ const x=pr.x+i*pr.w/6; g.beginPath(); g.moveTo(pr.x+pr.w/2,cy); g.lineTo(x,pr.y+pr.h); g.stroke(); }
  for(let r=.25;r<=1;r+=.25){ g.beginPath(); g.ellipse(pr.x+pr.w/2,cy,pr.w*.48*r,pr.h*.19*r,0,0,6.3); g.stroke(); }
  if(jelly){
    g.globalAlpha=.54; g.fillStyle='#a9e1df';
    g.beginPath(); g.ellipse(pr.x+pr.w/2,cy-9,pr.w*.20,pr.h*.13,0,Math.PI,Math.PI*2); g.fill();
    for(let i=0;i<5;i++){
      const x=pr.x+pr.w*(.34+i*.08);
      g.strokeStyle=i%2?'#8874b3':'#5ba8bd'; g.lineWidth=4;
      g.beginPath(); g.moveTo(x,cy-8); g.quadraticCurveTo(x+Math.sin(G.time*2+i)*14,cy+pr.h*.13,x+(i-2)*5,cy+pr.h*.24); g.stroke();
    }
    g.restore(); return;
  }
  /* the little spider retreats along the upper strand as Jimothy arrives */
  const near=clamp(1-Math.abs((G.p.x+G.p.w/2)-(pr.x+pr.w/2))/(pr.w*.7),0,1);
  const sx=pr.x+pr.w*.70+near*pr.w*.20, sy=pr.y+pr.h*.28;
  g.fillStyle='#242526'; g.globalAlpha=.9; g.beginPath(); g.arc(sx,sy,5,0,6.3); g.fill();
  for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(sx,sy); g.lineTo(sx+(i-1.5)*6,sy+(i%2?8:-8)); g.stroke(); }
  g.restore();
}

function drawBubbleCurtain(pr,G){
  const g=ctx, center=G.p.x+G.p.w/2;
  g.save();
  g.beginPath(); g.rect(pr.x,pr.y,pr.w,pr.h); g.clip();
  g.fillStyle='#4f9fa4'; g.globalAlpha=.12;
  g.fillRect(pr.x,pr.y,pr.w,pr.h);
  for(let i=0;i<34;i++){
    const lane=hash01(pr.seed+i*19), speed=.10+hash01(i*7)*.12;
    const y=pr.y+pr.h-((G.time*speed+hash01(i*13))*pr.h*1.22)%(pr.h*1.22);
    const baseX=pr.x+lane*pr.w;
    const near=clamp(1-Math.abs(center-baseX)/180,0,1);
    const x=baseX+Math.sin(G.time*2.4+i)*7+sign(center-baseX)*near*22;
    const r=2.2+hash01(i*23)*7+near*2;
    g.fillStyle=i%3?'rgba(218,248,244,.45)':'rgba(132,213,215,.58)';
    g.strokeStyle='rgba(35,82,91,.55)'; g.lineWidth=.8;
    g.beginPath(); g.arc(x,y,r,0,6.3); g.fill(); g.stroke();
  }
  g.globalAlpha=.56; g.strokeStyle='#d7f2ec'; g.lineWidth=2;
  for(let i=0;i<7;i++){
    const x=pr.x+(i+.5)*pr.w/7;
    g.beginPath(); g.moveTo(x,pr.y+pr.h);
    g.bezierCurveTo(x-12,pr.y+pr.h*.66,x+14,pr.y+pr.h*.35,x+Math.sin(G.time+i)*8,pr.y); g.stroke();
  }
  g.restore();
}

function drawTideLife(pr,G){
  const g=ctx, base=pr.y+pr.h, center=G.p.x+G.p.w/2;
  g.save();
  g.fillStyle='#486c66'; g.globalAlpha=.70;
  g.beginPath(); g.moveTo(pr.x,base);
  for(let x=0;x<=pr.w;x+=24) g.lineTo(pr.x+x,base-pr.h*.22-Math.sin(x*.05+G.time*.8)*5);
  g.lineTo(pr.x+pr.w,base); g.closePath(); g.fill();
  g.globalAlpha=1;
  for(let i=0;i<Math.max(6,Math.floor(pr.w/62));i++){
    const x=pr.x+28+i*(pr.w-56)/Math.max(1,Math.floor(pr.w/62)-1);
    const near=clamp(1-Math.abs(center-x)/115,0,1);
    const y=base-16-hash01(pr.seed+i*7)*pr.h*.30;
    if(i%3===0){
      g.save(); g.translate(x,y); g.rotate(i*.7+near*Math.sin(G.time*5)*.16);
      g.fillStyle=i%2?'#d98255':'#b95f55'; g.strokeStyle=C.ink; g.lineWidth=1;
      g.beginPath();
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5, r=k%2?5:13+near*3;
        g.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      g.closePath(); g.fill(); g.stroke(); g.restore();
    }else{
      g.strokeStyle=i%2?'#c78b59':'#8e6c9b'; g.lineWidth=3.2; g.lineCap='round';
      for(let k=0;k<7;k++){
        const a=-Math.PI*.9+k*Math.PI*.3+Math.sin(G.time*4+i)*near*.08;
        g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(a)*8,y+Math.sin(a)*8,x+Math.cos(a)*(13+near*5),y+Math.sin(a)*(13+near*5)); g.stroke();
      }
      g.fillStyle='#d7aa71'; g.beginPath(); g.arc(x,y,5.2,0,6.3); g.fill();
    }
  }
  g.restore();
}

function drawSalmonShadows(pr,G){
  const g=ctx;
  g.save(); g.globalAlpha=.28;
  for(let i=0;i<9;i++){
    const dir=i%3===0?-1:1;
    const lane=(G.time*(18+hash01(i)*17)*dir+hash01(pr.seed+i*29)*pr.w);
    const x=pr.x+((lane%pr.w)+pr.w)%pr.w;
    const y=pr.y+18+hash01(i*11)*Math.max(20,pr.h-32);
    g.save(); g.translate(x,y); g.scale(dir,1);
    g.fillStyle=i%2?'#245c68':'#394f5b';
    g.beginPath(); g.ellipse(0,0,22+hash01(i)*14,6+hash01(i*5)*3,0,0,6.3); g.fill();
    g.beginPath(); g.moveTo(-20,0); g.lineTo(-35,-10); g.lineTo(-32,9); g.closePath(); g.fill();
    g.restore();
  }
  g.restore();
}

function drawWaterJet(pr,G){
  const g=ctx, field=pr.field||{},
        active=Math.sin(G.time*1.85+(field.phase||0))>0.12;
  g.save();
  g.fillStyle='#536c6d'; g.strokeStyle=C.ink; g.lineWidth=2.3;
  g.beginPath(); g.ellipse(pr.x+pr.w/2,pr.y+pr.h*.62,pr.w*.43,pr.h*.32,0,0,6.3); g.fill(); g.stroke();
  g.strokeStyle='#9eb9b5'; g.lineWidth=1.4;
  for(let i=-4;i<=4;i++){ g.beginPath(); g.moveTo(pr.x+pr.w/2+i*18,pr.y+pr.h*.48); g.lineTo(pr.x+pr.w/2+i*15,pr.y+pr.h*.79); g.stroke(); }
  if(active){
    const top=pr.y-(160+Math.sin(G.time*4)*36);
    g.strokeStyle='rgba(221,248,245,.72)'; g.lineWidth=6; g.lineCap='round';
    for(let i=-2;i<=2;i++){
      g.beginPath(); g.moveTo(pr.x+pr.w/2+i*15,pr.y+8);
      g.quadraticCurveTo(pr.x+pr.w/2+i*24,top+55,pr.x+pr.w/2+i*6,top); g.stroke();
    }
    g.fillStyle='rgba(231,251,247,.66)';
    for(let i=0;i<10;i++){
      const a=G.time*5+i, x=pr.x+pr.w/2+Math.sin(a*1.7)*64, y=top+hash01(i*13)*86;
      g.beginPath(); g.arc(x,y,2+hash01(i)*3.5,0,6.3); g.fill();
    }
  }
  g.restore();
}

function drawLeafGust(pr,G){
  const g=ctx; g.save();
  for(let i=0;i<24;i++){
    const t=(G.time*(.16+hash01(i)*.12)+hash01(i*17+pr.seed))%1;
    const x=pr.x+t*pr.w, y=pr.y+hash01(i*13)*pr.h+Math.sin(G.time*4+i)*15;
    g.save(); g.translate(x,y); g.rotate(G.time*2+i); g.fillStyle=['#d8a13d','#b65f35','#7d8b3f','#d4803e'][i%4]; g.strokeStyle=C.ink; g.lineWidth=.6;
    g.beginPath(); g.ellipse(0,0,7,3.2,.4,0,6.3); g.fill(); g.stroke();
    g.restore();
  }
  g.restore();
}

function drawHeroCraftsman(pr,G){
  const g=ctx; g.save(); g.translate(pr.x,pr.y); g.scale(pr.w/2100,pr.h/410);
  /* terraced retaining walls */
  g.fillStyle='#6b7168'; g.strokeStyle=C.ink; g.lineWidth=3;
  for(const r of [[80,326,780,50],[340,275,830,54],[910,320,850,48]]){
    g.beginPath(); g.rect(r[0],r[1],r[2],r[3]); g.fill(); g.stroke();
    g.strokeStyle='#92958a'; g.lineWidth=1.2;
    for(let x=r[0]+18;x<r[0]+r[2];x+=42){ g.beginPath(); g.moveTo(x,r[1]+4); g.lineTo(x-8,r[1]+r[3]-3); g.stroke(); }
    g.strokeStyle=C.ink; g.lineWidth=3;
    g.fillStyle='#416d45'; g.globalAlpha=.65;
    for(let x=r[0]+24;x<r[0]+r[2];x+=76){ g.beginPath(); g.ellipse(x,r[1]+3,31,6,0,0,6.3); g.fill(); }
    g.globalAlpha=1; g.fillStyle='#6b7168';
  }
  /* left stone chimney */
  g.fillStyle='#625f56'; g.beginPath(); g.rect(292,42,100,232); g.fill(); g.stroke();
  g.lineWidth=1; g.strokeStyle='#888173';
  for(let y=58;y<260;y+=22) for(let x=304+(y%44?0:14);x<382;x+=28){ g.strokeRect(x,y,24,15); }
  /* broad charcoal body */
  g.fillStyle='#3c4946'; g.strokeStyle=C.ink; g.lineWidth=4;
  g.beginPath(); g.rect(390,98,1030,220); g.fill(); g.stroke();
  for(let y=118;y<310;y+=17){ g.strokeStyle='#6f7b76'; g.lineWidth=1; g.beginPath(); g.moveTo(394,y); g.lineTo(1416,y); g.stroke(); }
  /* front gable and recessed balcony */
  g.fillStyle='#34413e'; g.strokeStyle=C.ink; g.lineWidth=4;
  g.beginPath(); g.moveTo(520,102); g.lineTo(890,20); g.lineTo(1260,102); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#26312f'; g.beginPath(); g.rect(718,84,350,105); g.fill(); g.stroke();
  g.strokeStyle='#777d79'; g.lineWidth=3;
  g.beginPath(); g.moveTo(700,184); g.lineTo(1082,184); g.stroke();
  for(let x=722;x<1070;x+=32){ g.beginPath(); g.moveTo(x,184); g.lineTo(x,142); g.stroke(); }
  /* deep porch, columns, warm multipane windows */
  g.fillStyle='#1d2222'; g.fillRect(520,207,710,108);
  g.strokeStyle='#545a58'; g.lineWidth=13;
  for(const x of [548,786,1010,1202]){ g.beginPath(); g.moveTo(x,206); g.lineTo(x,316); g.stroke(); }
  for(const [x,y,w,h] of [[430,146,150,84],[1100,139,170,90],[760,103,110,62]]){
    g.fillStyle='#b8ced0'; g.globalAlpha=0.78; g.fillRect(x,y,w,h); g.globalAlpha=1;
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
    g.strokeStyle='#2b4d37'; g.lineWidth=16-i*0.45;
    g.beginPath(); g.moveTo(1530,y); g.quadraticCurveTo(1530+side*len*0.35,y-18,1530+side*len,y+hash(i)*30); g.stroke();
    g.strokeStyle='#5e7c56'; g.lineWidth=4;
    for(let k=1;k<7;k++){ const q=k/7; g.beginPath(); g.moveTo(1530+side*len*q,y); g.lineTo(1530+side*len*q+side*35,y+22); g.stroke(); }
  }
  /* overgrown lower silhouette */
  for(let i=0;i<28;i++) cityFern(g,80+i*64,382,34+hash01(i*4)*34,i);
  for(let i=0;i<17;i++){
    const x=110+i*107, y=330-hash01(i)*44, s=48+hash01(i*3)*34;
    cityLeafCluster(g,x,y,s,i,i%4===0?'#376d46':'#4c7a4c');
  }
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

function drawPorchSwing(e,G){
  const g=ctx, s=swingSeat(e);
  g.save();
  const spread=44;
  for(const side of [-1,1]){
    const ax=e.x+side*spread, sx=s[0]+side*spread;
    g.strokeStyle=C.ink; g.lineWidth=4.2;
    g.beginPath(); g.moveTo(ax,e.y); g.lineTo(sx,s[1]); g.stroke();
    g.strokeStyle='#c7c7bb'; g.lineWidth=2.3;
    g.beginPath(); g.moveTo(ax,e.y); g.lineTo(sx,s[1]); g.stroke();
    g.fillStyle='#d8d4c8'; g.strokeStyle=C.ink; g.lineWidth=1.2;
    for(let k=1;k<9;k++){ const q=k/9, x=lerp(ax,sx,q), y=lerp(e.y,s[1],q); g.beginPath(); g.arc(x,y,2.4,0,6.3); g.fill(); g.stroke(); }
  }
  g.save(); g.translate(s[0],s[1]); g.rotate(e.ang*.62);
  g.fillStyle='#4f5752'; g.strokeStyle=C.ink; g.lineWidth=2.8;
  g.beginPath(); g.roundRect?g.roundRect(-66,-19,132,36,5):g.rect(-66,-19,132,36); g.fill(); g.stroke();
  g.strokeStyle='#7b8580'; g.lineWidth=2;
  for(let x=-54;x<=54;x+=18){ g.beginPath(); g.moveTo(x,-16); g.lineTo(x,14); g.stroke(); }
  g.strokeStyle=C.ink; g.lineWidth=4; g.beginPath(); g.moveTo(-66,-17); g.lineTo(-78,-42); g.moveTo(66,-17); g.lineTo(78,-42); g.stroke();
  g.restore();
  const close=Math.abs((G.p.x+G.p.w/2)-e.x)<520;
  if(close&&e.targetX!==undefined){
    g.save();
    g.globalAlpha=.42+.16*Math.sin(G.time*5);
    g.strokeStyle='#f4d98d'; g.lineWidth=2.6; g.setLineDash([10,9]);
    g.beginPath(); g.moveTo(s[0]+24,s[1]-30);
    g.quadraticCurveTo((s[0]+e.targetX)/2,s[1]-190,e.targetX,e.targetY-18); g.stroke();
    g.setLineDash([]);
    g.fillStyle='#f6dea0'; g.strokeStyle=C.ink; g.lineWidth=1.2;
    g.beginPath(); g.arc(e.targetX,e.targetY-18,7+Math.sin(G.time*4)*1.4,0,6.3); g.fill(); g.stroke();
    g.restore();
  }
  if(e.rider&&e.av>.45&&e.ang>.16){
    g.save(); g.globalAlpha=.62+.25*Math.sin(G.time*11); g.strokeStyle='#f5e6b8'; g.lineWidth=3;
    const ax=s[0]+78, ay=s[1]-58;
    g.beginPath(); g.moveTo(ax-18,ay+16); g.lineTo(ax+17,ay-13);
    g.moveTo(ax+17,ay-13); g.lineTo(ax+6,ay-12);
    g.moveTo(ax+17,ay-13); g.lineTo(ax+15,ay-2); g.stroke(); g.restore();
  }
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
    case 'mapleCanopy': drawMapleCanopy(pr,G); break;
    case 'lushBank': drawLushBank(pr,G); break;
    case 'mossTerrace': drawMossTerrace(pr); break;
    case 'blueberryBush': drawBlueberryBush(pr,G); break;
    case 'porchSwingBackdrop': drawPorchSwingBackdrop(pr); break;
    case 'adjacentRoofHouse': drawAdjacentRoofHouse(pr,G); break;
    case 'roofLeaves': drawRoofLeaves(pr,G); break;
    case 'downspoutRun': drawDownspoutRun(pr,G); break;
    case 'pinwheelGarden': drawPinwheelGarden(pr,G); break;
    case 'sheetGhostGarden': drawSheetGhostGarden(pr,G); break;
    case 'webBounce': drawWebBounce(pr,G); break;
    case 'bubbleCurtain': drawBubbleCurtain(pr,G); break;
    case 'tideLife': drawTideLife(pr,G); break;
    case 'salmonShadows': drawSalmonShadows(pr,G); break;
    case 'waterJet': drawWaterJet(pr,G); break;
    case 'leafGust': drawLeafGust(pr,G); break;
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
      const localJimothy=((G.p.x+G.p.w/2)-pr.x)*(2280/pr.w);
      const rayFollow=clamp((localJimothy-1120)*.16,-62,62);
      drawRayInk(g,1120+rayFollow+Math.sin(G.time*.7)*14,176+Math.sin(G.time*.9)*18,1.25,Math.sin(G.time));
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
      g.fillStyle='#59676a'; g.strokeStyle=C.ink; g.lineWidth=4;
      g.fillRect(120,82,1770,236); g.strokeRect(120,82,1770,236);
      g.fillStyle='#3e4a4e'; g.beginPath(); g.moveTo(80,82); g.lineTo(560,12); g.lineTo(1940,82); g.closePath(); g.fill(); g.stroke();
      /* Exposed pier ribs and rain streaks give the long public facade a
         handmade waterfront cadence without copying signage or branding. */
      g.strokeStyle='#242d30'; g.lineWidth=5;
      for(let x=160;x<1900;x+=154){
        g.beginPath(); g.moveTo(x,82); g.lineTo(x+34,28); g.lineTo(x+76,82); g.stroke();
      }
      g.strokeStyle='rgba(212,229,224,.28)'; g.lineWidth=2;
      for(let x=145;x<1880;x+=92){
        const drift=10+hash01(x)*45; g.beginPath(); g.moveTo(x,94); g.lineTo(x+3,94+drift); g.stroke();
      }
      for(let i=0,x=190;x<1835;x+=134,i++){
        g.fillStyle=['#9abfbe','#b9cbc2','#89adb1','#c5d3c6'][i%4]; g.globalAlpha=.82;
        g.fillRect(x,132,88,82); g.globalAlpha=1; g.strokeStyle=C.ink; g.lineWidth=3; g.strokeRect(x,132,88,82);
        g.save(); g.globalAlpha=.36; g.fillStyle='#eef1d9';
        g.beginPath(); g.moveTo(x+7,137); g.lineTo(x+53,137); g.lineTo(x+18,204); g.closePath(); g.fill(); g.restore();
        g.strokeStyle='#596e6e'; g.lineWidth=2; g.beginPath(); g.moveTo(x+44,134); g.lineTo(x+44,212); g.stroke();
      }
      g.globalAlpha=1;
      /* Ropes, buoys, and tide-life silhouettes add small readable events
         along the route while leaving every collision surface unobscured. */
      g.strokeStyle='#4c4035'; g.lineWidth=4;
      for(let i=0;i<6;i++){
        const x=250+i*292, len=28+(i%3)*13;
        g.beginPath(); g.moveTo(x,89); g.quadraticCurveTo(x+19,105,x+7,113+len); g.stroke();
        g.fillStyle=i%2?'#d19a48':'#b65f43'; g.beginPath(); g.ellipse(x+7,118+len,10,14,.1,0,6.3); g.fill(); g.stroke();
      }
      g.fillStyle='#304d49'; g.globalAlpha=.65;
      for(let i=0;i<9;i++){
        const x=170+i*205, y=263+(i%2)*9;
        g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+26,y-20,x+52,y);
        g.quadraticCurveTo(x+26,y+11,x,y); g.fill();
      }
      g.globalAlpha=1;
      g.fillStyle='#725b43'; g.fillRect(80,300,1860,38); g.strokeRect(80,300,1860,38);
      g.strokeStyle='#3e332b'; g.lineWidth=5;
      for(let x=110;x<1940;x+=92){ g.beginPath(); g.moveTo(x,302); g.lineTo(x+hash(x)*8,356); g.stroke(); }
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
