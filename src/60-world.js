/* ============================================================
   THE WORLD — sky, sea, a receding city, an arriving island
   ============================================================ */
const SURF={dock:1,steel:1,carpet:1,wetdeck:1,ramp:1,sand:1,deck:1,rampstep:1,
            moss:1,barkfloor:1,wildsand:1,leaves:1,sidewalk:1,stone:1,promenade:1};

function skyWindows(g,x,y,w,h,warmth){
  g.save(); g.globalAlpha=0.5;
  for(let wy=y+11;wy<336;wy+=16) for(let wx=x+6;wx<x+w-6;wx+=12){
    if(hash01(wx*wy)>0.5) continue;
    g.fillStyle= hash01(wx+wy)>(1-warmth)?C.warm:C.g1;
    g.fillRect(wx,wy,4,5);
  }
  g.restore();
}
function makeSkyline(){
  const c=document.createElement('canvas'); c.width=980; c.height=340;
  const g=c.getContext('2d'); g.lineJoin='round'; g.lineCap='round';
  const F=340;
  /* --- background filler towers --- */
  const B=[[24,52,118],[80,42,158],[300,54,168],[352,44,132],[398,58,196],
           [610,50,150],[660,64,196],[726,46,120],[860,58,150],[916,48,196]];
  for(const [x,w,h] of B){
    inkRect(g,x,F-h,w,h,x,C.g2,C.ink,2,1.1,1); skyWindows(g,x,F-h,w,h,0.2);
  }
  /* --- the SPACE NEEDLE --- */
  const nx=176;
  g.strokeStyle=C.ink; g.lineWidth=3.2; g.fillStyle=C.g1;
  // three tapering legs
  g.beginPath();
  g.moveTo(nx-26,F); g.quadraticCurveTo(nx-10,F-110,nx-7,F-186);
  g.lineTo(nx+7,F-186); g.quadraticCurveTo(nx+10,F-110,nx+26,F);
  g.lineTo(nx+13,F); g.quadraticCurveTo(nx+4,F-110,nx+3,F-186);
  g.lineTo(nx-3,F-186); g.quadraticCurveTo(nx-4,F-110,nx-13,F);
  g.closePath(); g.fill(); g.stroke();
  // the saucer
  g.beginPath();
  g.moveTo(nx-38,F-190); g.lineTo(nx+38,F-190);
  g.quadraticCurveTo(nx+30,F-176,nx+16,F-172);
  g.lineTo(nx-16,F-172); g.quadraticCurveTo(nx-30,F-176,nx-38,F-190);
  g.closePath(); g.fillStyle=C.g1; g.fill(); g.lineWidth=2.4; g.stroke();
  g.beginPath(); g.ellipse(nx,F-192,38,7,0,0,6.3); g.fillStyle=C.paper2; g.fill(); g.stroke();
  g.lineWidth=1.8; g.beginPath(); g.moveTo(nx-30,F-196); g.lineTo(nx+30,F-196); g.stroke();
  // halo ring + spire
  g.lineWidth=2.2; g.beginPath(); g.ellipse(nx,F-204,26,5,0,0,6.3); g.stroke();
  g.lineWidth=2.6; g.beginPath(); g.moveTo(nx,F-206); g.lineTo(nx,F-244); g.stroke();
  g.lineWidth=1.6; g.beginPath(); g.moveTo(nx-5,F-232); g.lineTo(nx+5,F-232); g.stroke();

  /* --- COLUMBIA CENTER: tallest, dark, three curved slabs --- */
  const cx=470;
  g.fillStyle=C.g3; g.strokeStyle=C.ink; g.lineWidth=2.4;
  g.beginPath(); g.moveTo(cx,F); g.lineTo(cx,F-244);
  g.quadraticCurveTo(cx+2,F-262,cx+22,F-262); g.lineTo(cx+22,F); g.closePath(); g.fill(); g.stroke();
  g.fillStyle=C.g4;
  g.beginPath(); g.moveTo(cx+22,F); g.lineTo(cx+22,F-292);
  g.quadraticCurveTo(cx+24,F-310,cx+46,F-310); g.lineTo(cx+46,F); g.closePath(); g.fill(); g.stroke();
  g.fillStyle=C.g3;
  g.beginPath(); g.moveTo(cx+46,F); g.lineTo(cx+46,F-256);
  g.quadraticCurveTo(cx+48,F-274,cx+68,F-274); g.lineTo(cx+68,F); g.closePath(); g.fill(); g.stroke();
  g.save(); g.globalAlpha=0.35;
  for(let wy=F-300;wy<F-20;wy+=15){ g.strokeStyle=C.ink; g.lineWidth=1;
    g.beginPath(); g.moveTo(cx+2,wy); g.lineTo(cx+66,wy); g.stroke(); }
  g.restore();

  /* --- 1201 Third Ave: pale, stepped crown --- */
  const tx=546;
  inkRect(g,tx,F-268,52,268,tx,C.paper2,C.ink,2.2,1.1,1); skyWindows(g,tx,F-268,52,268,0.15);
  inkRect(g,tx+8,F-290,36,24,tx+3,C.paper2,C.ink,2,1,1);
  inkRect(g,tx+18,F-306,16,18,tx+7,C.g1,C.ink,1.8,1,1);

  /* --- SMITH TOWER: white shaft, pyramid cap, lantern --- */
  const sx=776;
  inkRect(g,sx,F-176,30,176,sx,C.paper,C.ink,2.2,1.1,1); skyWindows(g,sx,F-176,30,176,0.25);
  g.beginPath(); g.moveTo(sx-4,F-176); g.lineTo(sx+15,F-216); g.lineTo(sx+34,F-176); g.closePath();
  g.fillStyle=C.g2; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();
  inkRect(g,sx+9,F-234,12,20,sx+5,C.paper2,C.ink,1.8,0.9,1);
  g.lineWidth=2; g.beginPath(); g.moveTo(sx+15,F-236); g.lineTo(sx+15,F-252); g.stroke();

  /* --- port gantry cranes, Harbor Island --- */
  for(const gx of [-6,64,930]){
    g.strokeStyle=C.ink; g.lineWidth=2.6; g.fillStyle=C.rust;
    g.save(); g.globalAlpha=0.75;
    g.beginPath(); g.moveTo(gx,F); g.lineTo(gx+8,F-96); g.lineTo(gx+40,F-96); g.lineTo(gx+48,F); g.stroke();
    g.beginPath(); g.moveTo(gx+8,F-96); g.lineTo(gx+24,F-128); g.lineTo(gx+40,F-96); g.stroke();
    g.beginPath(); g.moveTo(gx-22,F-104); g.lineTo(gx+72,F-104); g.stroke();
    g.beginPath(); g.moveTo(gx+24,F-128); g.lineTo(gx-16,F-106); g.moveTo(gx+24,F-128); g.lineTo(gx+66,F-106); g.stroke();
    g.restore();
  }
  return c;
}
/* nearer waterfront layer: the Great Wheel and the piers */
function makeWaterfront(){
  const c=document.createElement('canvas'); c.width=1100; c.height=240;
  const g=c.getContext('2d'); g.lineJoin='round'; g.lineCap='round';
  const F=240;
  // piers
  for(const [px,pw] of [[40,150],[250,120],[640,170],[880,130]]){
    inkRect(g,px,F-34,pw,12,px,C.g2,C.ink,2,1,1);
    g.strokeStyle=C.ink; g.lineWidth=2;
    for(let x=px+8;x<px+pw;x+=18){ g.beginPath(); g.moveTo(x,F-24); g.lineTo(x,F-2); g.stroke(); }
    inkRect(g,px+18,F-70,pw*0.45,38,px+5,C.paper2,C.ink,2,1,1);
    g.beginPath(); g.moveTo(px+12,F-70); g.lineTo(px+18+pw*0.22,F-88); g.lineTo(px+24+pw*0.45,F-70); g.closePath();
    g.fillStyle=C.g3; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2; g.stroke();
  }
  // THE GREAT WHEEL
  const wx=470, wy=F-104, R=64;
  g.strokeStyle=C.ink; g.lineWidth=2.6;
  g.beginPath(); g.moveTo(wx-34,F-6); g.lineTo(wx-4,wy); g.moveTo(wx+34,F-6); g.lineTo(wx+4,wy); g.stroke();
  g.lineWidth=1.4; g.globalAlpha=0.85;
  for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2;
    g.beginPath(); g.moveTo(wx,wy); g.lineTo(wx+Math.cos(a)*R,wy+Math.sin(a)*R); g.stroke();
  }
  g.globalAlpha=1; g.lineWidth=3;
  g.beginPath(); g.arc(wx,wy,R,0,6.3); g.stroke();
  g.lineWidth=2; g.beginPath(); g.arc(wx,wy,R-9,0,6.3); g.stroke();
  for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2;
    const gx=wx+Math.cos(a)*(R+1), gy=wy+Math.sin(a)*(R+1);
    g.fillStyle= i%2?C.paper:C.warm; g.strokeStyle=C.ink; g.lineWidth=1.4;
    g.beginPath(); g.roundRect ? g.roundRect(gx-4,gy-3,8,7,2) : g.rect(gx-4,gy-3,8,7);
    g.fill(); g.stroke();
  }
  g.fillStyle=C.g1; g.strokeStyle=C.ink; g.lineWidth=2;
  g.beginPath(); g.arc(wx,wy,7,0,6.3); g.fill(); g.stroke();
  return c;
}
function makeIsland(){
  const c=document.createElement('canvas'); c.width=980; c.height=260;
  const g=c.getContext('2d'); g.lineJoin='round';
  g.beginPath(); g.moveTo(0,260);
  g.lineTo(0,206);
  for(let x=0;x<=980;x+=42){
    const h=206 - 40*Math.sin(x/220) - 26*Math.sin(x/71+1.2) - 12*hash01(x);
    g.lineTo(x,h);
  }
  g.lineTo(980,260); g.closePath();
  g.fillStyle=C.moss; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();
  for(let i=0;i<44;i++){
    const x=hash01(i*3.1)*960+10, base=206-38*Math.sin(x/220)-24*Math.sin(x/71+1.2), hh=20+hash01(i*7.7)*26;
    inkFir(g,x,base+4,hh,i*7+3,
      {col:'#7f9268',col2:'#6f8259',w:hh*0.30,inkAlpha:0.30,lw:0.8,bark:'#5d5140'});
  }
  // dock + terminal
  inkRect(g,430,214,120,30,3,C.paper2,C.ink,2,1,2);
  g.beginPath(); g.moveTo(424,214); g.lineTo(490,192); g.lineTo(556,214); g.closePath();
  g.fillStyle=C.g2; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2; g.stroke();
  g.fillStyle=C.warm; g.fillRect(452,222,14,12); g.fillRect(500,222,14,12);
  g.strokeStyle=C.ink; g.lineWidth=1.4; g.strokeRect(452,222,14,12); g.strokeRect(500,222,14,12);
  for(let x=436;x<552;x+=22){ g.lineWidth=2; g.beginPath(); g.moveTo(x,244); g.lineTo(x,258); g.stroke(); }
  return c;
}
function makeRainier(){
  const c=document.createElement('canvas'); c.width=760; c.height=300;
  const g=c.getContext('2d'); g.lineJoin='round';
  const F=300, px=380;
  // broad volcano profile
  g.beginPath();
  g.moveTo(px-360,F);
  g.quadraticCurveTo(px-210,F-52,px-128,F-124);
  g.lineTo(px-74,F-176); g.lineTo(px-40,F-196);
  g.lineTo(px-8,F-206); g.lineTo(px+34,F-200); g.lineTo(px+72,F-178);
  g.quadraticCurveTo(px+150,F-116,px+250,F-46);
  g.quadraticCurveTo(px+310,F-16,px+360,F);
  g.closePath();
  g.fillStyle='#9fa8b4'; g.fill();
  g.strokeStyle=C.ink; g.lineWidth=2.2; g.globalAlpha=0.7; g.stroke(); g.globalAlpha=1;
  // snow cap
  g.save(); g.beginPath();
  g.moveTo(px-360,F); g.quadraticCurveTo(px-210,F-52,px-128,F-124);
  g.lineTo(px-74,F-176); g.lineTo(px-40,F-196);
  g.lineTo(px-8,F-206); g.lineTo(px+34,F-200); g.lineTo(px+72,F-178);
  g.quadraticCurveTo(px+150,F-116,px+250,F-46);
  g.quadraticCurveTo(px+310,F-16,px+360,F); g.closePath(); g.clip();
  g.fillStyle='#f4f6f7';
  g.beginPath(); g.moveTo(px-150,F-108);
  g.quadraticCurveTo(px-120,F-150,px-74,F-176);
  g.lineTo(px-40,F-196); g.lineTo(px-8,F-206); g.lineTo(px+34,F-200); g.lineTo(px+72,F-178);
  g.quadraticCurveTo(px+118,F-146,px+150,F-104);
  g.quadraticCurveTo(px+112,F-124,px+80,F-96);
  g.quadraticCurveTo(px+40,F-128,px+8,F-104);
  g.quadraticCurveTo(px-30,F-132,px-62,F-100);
  g.quadraticCurveTo(px-104,F-128,px-150,F-108); g.closePath(); g.fill();
  // glacier seams
  g.strokeStyle='#c3ccd4'; g.lineWidth=2; g.globalAlpha=0.8;
  for(let i=0;i<5;i++){
    const ox=px-96+i*48;
    g.beginPath(); g.moveTo(ox,F-190+i*6); g.quadraticCurveTo(ox-8,F-150,ox-16,F-102); g.stroke();
  }
  /* form hatching on the bare rock flanks — the same pen as the foreground,
     held very lightly */
  g.strokeStyle='#6d7684'; g.lineWidth=1.1; g.lineCap='round';
  for(let i=0;i<26;i++){
    const t=i/25, sx2=px-300+t*600;
    if(Math.abs(sx2-px)<130) continue;                 // not through the snow
    const sy=F-8-(1-Math.abs(sx2-px)/360)*120;
    g.globalAlpha=0.16+hash01(i*3.7)*0.14;
    g.beginPath(); g.moveTo(sx2,sy);
    g.lineTo(sx2+(sx2<px?-1:1)*(14+hash01(i)*10), sy+22+hash01(i*5)*10);
    g.stroke();
  }
  // a few ridge creases running down from the crater rim
  g.strokeStyle='#7d8694'; g.lineWidth=1.4;
  for(const q of [[-0.55,0.65],[-0.25,0.8],[0.3,0.75],[0.55,0.6]]){
    g.globalAlpha=0.30;
    g.beginPath(); g.moveTo(px+q[0]*140,F-170*q[1]-30);
    g.quadraticCurveTo(px+q[0]*220,F-90*q[1],px+q[0]*330,F-8);
    g.stroke();
  }
  g.globalAlpha=1;
  g.restore();
  return c;
}
const SKYLINE=makeSkyline(), ISLAND=makeIsland(), WATERFRONT=makeWaterfront(), RAINIER=makeRainier();

/* ---------- Chapter Two backdrop: Puget Sound + Mount Rainier ---------- */
/* ---- CHAPTER THREE: inside the forest ----------------------------------
   No horizon. Layered trunks receding into green haze, shafts of light
   coming down through the canopy, and a soft dark ceiling of boughs. */
/* the far trunk ranks, drawn ONCE per canvas size with the full pen —
   wobbled contours, bark furrows, moss — then blitted with parallax.
   Depth comes from contrast falling off, never from simpler geometry. */
let _fTiles=null,_fKey='';
function forestTrunkTiles(){
  const key=W+'x'+H;
  if(_fTiles && _fKey===key) return _fTiles;
  const ranks=[[0.13,'#4a5a41',0.55,150,34],[0.26,'#3f5039',0.72,118,44],[0.42,'#33422f',0.86,96,58]];
  _fTiles=ranks.map((rk,r)=>{
    const par=rk[0], col=rk[1], al=rk[2], step=rk[3], wid=rk[4];
    const P=step*6;
    const c=document.createElement('canvas'); c.width=P; c.height=H;
    const g2=c.getContext('2d'); g2.lineJoin='round'; g2.lineCap='round';
    for(let i=0;i<6;i++){
      const ww=wid*(0.5+hash01(i*3.1+r*11)*0.7);
      const bx=i*step+hash(i*7+r*3)*step*0.18+step*0.2;
      const top=-40+hash01(i*1.7+r*5)*90;
      // trunk body, tapering very slightly as it rises
      g2.fillStyle=col;
      g2.beginPath();
      g2.moveTo(bx+1.5,top); g2.lineTo(bx+ww-1,top);
      g2.lineTo(bx+ww+2.5,H); g2.lineTo(bx-2.5,H); g2.closePath(); g2.fill();
      // shaded side
      g2.globalAlpha=0.35; g2.fillStyle='#20291d';
      g2.beginPath(); g2.moveTo(bx+ww*0.62,top); g2.lineTo(bx+ww-1,top);
      g2.lineTo(bx+ww+2.5,H); g2.lineTo(bx+ww*0.60,H); g2.closePath(); g2.fill();
      g2.globalAlpha=1;
      // wobbled contours, texture weight, low contrast
      g2.strokeStyle='#1f2a1c'; g2.lineWidth=1.3; g2.globalAlpha=0.45;
      inkLine(g2,bx+0.5,top+6,bx-1.5,H-4,i*9+r,1.7);
      inkLine(g2,bx+ww-0.5,top+6,bx+ww+1.5,H-4,i*13+r*5,1.7);
      // bark furrows running the height of the bole
      g2.globalAlpha=0.28; g2.lineWidth=1.0;
      for(let k=0;k<3;k++){
        const fx2=bx+ww*(0.24+k*0.26)+hash(i+k*3)*2;
        inkLine(g2,fx2,top+30+hash01(i*3+k)*50,fx2+hash(i*3+k)*3.5,H-12-hash01(i+k*7)*70,i*17+k,2.2);
      }
      // moss low on the trunk
      g2.globalAlpha=0.25; g2.fillStyle='#6f7f4e';
      g2.beginPath();
      g2.ellipse(bx+ww*0.4,H-46-hash01(i*2+r)*90,ww*0.34,9+hash01(i*5+r)*9,0,0,6.3);
      g2.fill();
      g2.globalAlpha=1;
    }
    return {c:c,par:par,al:al,P:P};
  });
  _fKey=key;
  return _fTiles;
}
function drawForestSky(camx,camy,rock){
  const g=ctx;
  const tt=performance.now()*0.001;
  const gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#2f3f2c'); gr.addColorStop(0.34,'#54684a');
  gr.addColorStop(0.72,'#7f8f66'); gr.addColorStop(1,'#93a074');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  // three receding ranks of properly inked trunks, each slower than the last
  for(const T of forestTrunkTiles()){
    g.save(); g.globalAlpha=T.al;
    const off=((-camx*T.par)%T.P+T.P)%T.P-T.P;
    for(let x=off;x<W;x+=T.P) g.drawImage(T.c,Math.round(x),0);
    g.restore();
  }
  /* god-rays as HATCHING: bundles of pale diagonal strokes, alpha-gated
     and breathing slowly — nothing volumetric, just the pen held lightly.
     The strokes are parallel to the shaft, so no clipping is needed. */
  g.save(); g.lineCap='round'; g.strokeStyle='#f2f6cf';
  for(let i=0;i<5;i++){
    const bx=((i*276 - camx*0.06)%1440+1440)%1440-240;
    if(bx<-260||bx>W+40) continue;
    const breathe=0.65+0.35*Math.sin(tt*0.5+i*2.3);
    for(let k=0;k<6;k++){
      const q=k/5;
      g.globalAlpha=(0.035+0.075*Math.sin(q*Math.PI))*breathe;
      g.lineWidth=2.4+q*3.5;
      g.beginPath();
      g.moveTo(bx+4+q*44,-24); g.lineTo(bx+4+q*44+100,H+24);
      g.stroke();
    }
  }
  g.restore();
  // the dark ceiling of boughs, with needles fringing its underside
  g.save(); g.globalAlpha=0.85; g.fillStyle='#27331f';
  const ceilY=(x)=>{ const wx=x+camx*0.10;
    return 34+Math.sin(wx/120)*22+Math.sin(wx/47+1.2)*11 - camy*0.10 + rock*2; };
  g.beginPath(); g.moveTo(0,-10);
  for(let x=0;x<=W+30;x+=30) g.lineTo(x,ceilY(x));
  g.lineTo(W+30,-10); g.closePath(); g.fill();
  // fringe: short drooping needle strokes off the edge
  g.strokeStyle='#1f2a19'; g.lineWidth=1.6; g.lineCap='round'; g.globalAlpha=0.7;
  for(let x=-10;x<=W+10;x+=26){
    const wx=x+camx*0.10, y0=ceilY(x)-2;
    const len=5+hash01(Math.floor(wx/17)*1.3)*9;
    g.beginPath(); g.moveTo(x,y0);
    g.quadraticCurveTo(x+hash(Math.floor(wx/17))*3,y0+len*0.6,x+hash(Math.floor(wx/17)*3)*5,y0+len);
    g.stroke();
  }
  g.restore();
  // drifting motes
  g.save(); g.globalAlpha=0.30; g.fillStyle='#f4f7d8';
  for(let i=0;i<26;i++){
    const q=hash01(i*2.7);
    const mx=((i*97 - camx*0.22 + Math.sin(tt*0.4+i)*24)%1200+1200)%1200-60;
    const my=(60+q*400 + Math.sin(tt*0.7+i*1.3)*16) - camy*0.2;
    g.beginPath(); g.arc(mx,my,0.9+q*1.3,0,6.3); g.fill();
  }
  g.restore();
  if(!LOWQ) g.drawImage(skyTex(),0,0);
}

/* ---- CHAPTER FOUR: the open wild shore --------------------------------
   Bigger sky, more weather, a low wooded headland instead of a city. */
function drawWildSky(camx,camy,rock){
  const g=ctx;
  const hy = 292 - camy*0.16 + rock*4;
  const beachY=(FLOOR-camy)*ZOOM;
  const gr=g.createLinearGradient(0,0,0,hy+30);
  gr.addColorStop(0,'#7e9ab4'); gr.addColorStop(0.5,'#b0c4d2'); gr.addColorStop(1,'#e2ebee');
  g.fillStyle=gr; g.fillRect(0,0,W,hy+2);
  // weather: long low cloud banks
  g.save();
  for(let i=0;i<8;i++){
    const cx=((i*318 - camx*0.05)%1560+1560)%1560-280;
    const cy=26+hash01(i*4.1)*130 - camy*0.07 + rock*3;
    const sc=0.85+hash01(i*2.3)*0.95;
    g.globalAlpha=0.38; g.fillStyle='#fbfbf8';
    g.beginPath();
    for(let k=0;k<7;k++) g.ellipse(cx+k*29*sc,cy+Math.sin(k*1.1+i)*4*sc,(23+hash01(i+k)*15)*sc,(10+hash01(i*3+k)*7)*sc,0,0,6.3);
    g.fill();
  }
  g.restore();
  drawFarGulls(camx,camy,5,0.55);
  // a low forested headland running out into the strait — the baked tile
  g.save(); g.globalAlpha=0.46;
  const sx=-camx*0.024;
  {
    const tile=wildFarTile(), P=tile.width;
    const off=((sx)%P+P)%P-P;
    for(let x=off;x<W;x+=P) g.drawImage(tile,Math.round(x),Math.round(hy-72));
  }
  g.restore();
  /* Seattle across the Sound — drawn BEFORE the water and clipped to the land
     side of the horizon, so the city stands on the far shore instead of
     wading into the strait. It fades in toward the Fay end of the spit, so
     the summit of the driftwood pile has a view worth stopping for. */
  const seaA=clamp((camx-4200)/1400,0,1)*0.44;
  if(seaA>0.01){
    const sx2=W*0.30-camx*0.016, cityW=620, cityH=116;
    g.save();
    /* the low spit of land the city sits on */
    g.globalAlpha=seaA*0.75; g.fillStyle='#5b6a63';
    g.beginPath(); g.moveTo(sx2-40,hy-1);
    g.quadraticCurveTo(sx2+cityW*0.5,hy-12,sx2+cityW+40,hy-1);
    g.closePath(); g.fill();
    /* clip everything to above the waterline — nothing may cross it */
    g.beginPath(); g.rect(0,0,W,hy-1); g.clip();
    g.globalAlpha=seaA;
    g.drawImage(SKYLINE, sx2, hy-2-cityH, cityW, cityH);
    g.restore();
  }
  // the strait
  const sg=g.createLinearGradient(0,hy,0,Math.max(beachY,hy+20));
  sg.addColorStop(0,'#728c9c'); sg.addColorStop(0.5,'#86a0ab'); sg.addColorStop(1,'#a3b9bd');
  g.fillStyle=sg; g.fillRect(0,hy,W,Math.max(2,beachY-hy));
  g.strokeStyle=C.ink; g.lineWidth=1.8; g.globalAlpha=0.4;
  inkLine(g,-6,hy,W+6,hy,3,1); g.globalAlpha=1;
  const tt=performance.now()*0.001;
  g.save(); g.strokeStyle='#fff'; g.lineWidth=1.6;
  for(let i=0;i<26;i++){
    const q=hash01(i*1.9);
    const wx=((i*83 - camx*0.14)%1120+1120)%1120-60;
    const wyy=hy+8+q*(Math.max(24,beachY-hy-10));
    g.globalAlpha=0.10+0.16*Math.abs(Math.sin(tt*1.1+i));
    g.beginPath(); g.moveTo(wx,wyy); g.lineTo(wx+18+q*24,wyy); g.stroke();
  }
  g.restore();
  // a distant seal or two out on the water, just dots and ripples
  g.save(); g.globalAlpha=0.34; g.fillStyle='#5d5a54';
  for(let i=0;i<3;i++){
    const dx=((i*430 - camx*0.09)%1300+1300)%1300-120;
    const dy=hy+18+i*13+Math.sin(tt*0.8+i)*2;
    g.beginPath(); g.ellipse(dx,dy,4.2,2.2,0,0,6.3); g.fill();
    g.strokeStyle='#e6eeee'; g.lineWidth=1; g.globalAlpha=0.22;
    g.beginPath(); g.ellipse(dx,dy+2,13,2.4,0,0,6.3); g.stroke();
    g.globalAlpha=0.34; g.fillStyle='#5d5a54';
  }
  g.restore();
  seaContours(camx,hy,beachY,tt,0.12);
  drawSoundTraffic(g,camx,hy,beachY,tt,0.85);
  /* fog banks rolling in off the strait, swallowing the far band */
  const fog=(typeof fogAmt==='function')?fogAmt():0;
  if(fog>0.02){
    g.save();
    const fg2=g.createLinearGradient(0,hy-60,0,hy+44);
    fg2.addColorStop(0,'rgba(223,229,226,0)');
    fg2.addColorStop(0.45,'rgba(223,229,226,'+(0.62*fog)+')');
    fg2.addColorStop(1,'rgba(223,229,226,0)');
    g.fillStyle=fg2; g.fillRect(0,hy-60,W,104);
    // two long drifting smears with their own parallax
    g.fillStyle='#e4e9e6';
    for(let i=0;i<2;i++){
      const fx2=((i*700 - camx*0.05 - tt*(6+i*3))%1500+1500)%1500-250;
      g.globalAlpha=0.30*fog;
      g.beginPath(); g.ellipse(fx2,hy-14-i*17,290+i*80,15+i*6,0,0,6.3); g.fill();
    }
    g.restore();
  }
  /* wet sand below the tide line vaguely mirrors the sky */
  if(beachY>hy+30&&beachY<H+40){
    g.save();
    const rg=g.createLinearGradient(0,beachY,0,beachY+26);
    rg.addColorStop(0,'rgba(214,224,224,0.20)'); rg.addColorStop(1,'rgba(214,224,224,0)');
    g.fillStyle=rg; g.fillRect(0,beachY,W,26);
    g.strokeStyle='#d8e0de'; g.lineCap='round';
    for(let i=0;i<7;i++){
      const rx=((i*230+hash01(i*3.3)*140 - camx*0.5)%1400+1400)%1400-100;
      g.globalAlpha=0.10+hash01(i*1.9)*0.08; g.lineWidth=2+hash01(i)*2.5;
      g.beginPath(); g.moveTo(rx,beachY+2);
      g.lineTo(rx+hash(i*7)*3,beachY+8+hash01(i*5)*13); g.stroke();
    }
    g.restore();
  }
  if(!LOWQ) g.drawImage(skyTex(),0,0);
}

/* ---------- boats out on the Sound ------------------------------------
   Sailboats under way, a couple of small motorboats throwing a wake, and a
   ferry standing further off. Everything is parallax-scrolled and scaled by
   how far down the water it sits, so the near ones read bigger.          */
function drawSoundTraffic(g,camx,hy,beachY,tt,alpha){
  const band=Math.max(26,beachY-hy-14);
  const BOATS=[
    {k:'sail', lane:0.16, sp:0.030, gap:1180, off:  40, s:1.00},
    {k:'sail', lane:0.34, sp:0.045, gap:1460, off: 720, s:1.22},
    {k:'motor',lane:0.52, sp:0.075, gap:1260, off: 380, s:1.10},
    {k:'sail', lane:0.62, sp:0.062, gap:1620, off:1040, s:1.45},
    {k:'ferry',lane:0.10, sp:0.020, gap:2100, off: 250, s:1.30},
    {k:'motor',lane:0.78, sp:0.098, gap:1520, off: 900, s:1.34}
  ];
  g.save();
  for(let i=0;i<BOATS.length;i++){
    const b=BOATS[i];
    const bx=((b.off - camx*b.sp)%b.gap+b.gap)%b.gap-160;
    if(bx<-170||bx>W+170) continue;
    const by=hy+4+band*b.lane;
    const sc=b.s*(0.52+b.lane*0.72);
    const bob=Math.sin(tt*(0.7+i*0.13)+i)*0.9;
    g.save(); g.translate(bx,by+bob); g.scale(sc,sc);
    /* the ferry gets extra presence — she is the crossing itself */
    g.globalAlpha=(alpha===undefined?0.85:alpha)*(b.k==='ferry'?0.78:(0.42+b.lane*0.5));
    if(b.k==='sail'){
      g.fillStyle='#f2efe6'; g.strokeStyle=C.ink; g.lineWidth=1.3;
      g.beginPath(); g.moveTo(0,-3); g.lineTo(0,-30); g.lineTo(11,-4); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-1.4,-4); g.lineTo(-1.4,-24); g.lineTo(-9,-4); g.closePath();
      g.fillStyle='#e6e2d6'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-12,-3); g.quadraticCurveTo(0,4,13,-3);
      g.quadraticCurveTo(0,0.4,-12,-3); g.closePath();
      g.fillStyle='#5c6970'; g.fill(); g.stroke();
    } else if(b.k==='motor'){
      g.fillStyle='#e9e5db'; g.strokeStyle=C.ink; g.lineWidth=1.3;
      g.beginPath(); g.moveTo(-11,-2); g.lineTo(9,-2); g.lineTo(12,1.4);
      g.quadraticCurveTo(0,5,-11,1.4); g.closePath(); g.fill(); g.stroke();
      g.fillStyle='#8e9aa0';
      g.beginPath(); g.rect(-4,-7,9,5); g.fill(); g.stroke();
      g.globalAlpha*=0.5; g.strokeStyle='#ffffff'; g.lineWidth=1.6;   // the wake
      g.beginPath(); g.moveTo(-13,2.4); g.lineTo(-32,3.6); g.stroke();
      g.beginPath(); g.moveTo(-13,1.2); g.lineTo(-26,0.6); g.stroke();
    } else {
      /* the Bainbridge boat in miniature — a proper WSF Jumbo Mark II:
         white and double-ended, green sheer bands, two long window decks,
         a pilothouse at EACH end and the black-capped stack amidships */
      const GRN='#2e6b52';
      g.strokeStyle=C.ink; g.lineWidth=1.2; g.fillStyle='#f0ede4';
      g.beginPath();
      g.moveTo(-34,-8); g.lineTo(34,-8);
      g.quadraticCurveTo(38.5,-7.6,40,-4);
      g.lineTo(40,-1.4); g.quadraticCurveTo(20,3,0,3);
      g.quadraticCurveTo(-20,3,-40,-1.4); g.lineTo(-40,-4);
      g.quadraticCurveTo(-38.5,-7.6,-34,-8);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle=GRN; g.fillRect(-38.6,-3.0,77.2,1.7);      // hull band
      g.fillStyle='#f4f1e8'; g.strokeStyle=C.ink; g.lineWidth=1.1;
      g.beginPath(); g.rect(-30,-14,60,6); g.fill(); g.stroke();   // main cabin
      g.beginPath(); g.rect(-25,-19,50,5); g.fill(); g.stroke();   // upper deck
      g.strokeStyle='#5c6a66'; g.lineWidth=1.1;               // window rows
      g.beginPath(); g.moveTo(-27,-11); g.lineTo(27,-11); g.stroke();
      g.beginPath(); g.moveTo(-22,-16.4); g.lineTo(22,-16.4); g.stroke();
      g.strokeStyle=GRN; g.lineWidth=1.3;                     // green sheer line
      g.beginPath(); g.moveTo(-30,-8.6); g.lineTo(30,-8.6); g.stroke();
      g.strokeStyle=C.ink; g.lineWidth=1.0; g.fillStyle='#f4f1e8';
      g.beginPath(); g.rect(-27,-22.6,8,3.8); g.fill(); g.stroke(); // pilothouses
      g.beginPath(); g.rect(19,-22.6,8,3.8); g.fill(); g.stroke();
      g.fillStyle=GRN; g.fillRect(-27,-22.6,8,1.1); g.fillRect(19,-22.6,8,1.1);
      g.fillStyle='#e8e4d8'; g.strokeStyle=C.ink;             // the stack
      g.beginPath(); g.rect(-3,-26,6,7.4); g.fill(); g.stroke();
      g.fillStyle='#26262a'; g.fillRect(-3.7,-27.2,7.4,2.4);  // black cap
      g.fillStyle=GRN; g.fillRect(-2.3,-23.6,4.6,2.6);        // green mark
      g.globalAlpha*=0.5; g.strokeStyle='#fff'; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(-42,1.4); g.lineTo(-58,2.4); g.stroke();
      g.beginPath(); g.moveTo(42,1.4); g.lineTo(54,2.0); g.stroke();
    }
    g.restore();
  }
  g.restore();
}

/* far-shore bands baked once into parallax tiles — full pen, zero per-frame
   path cost. The ridge functions are periodic so the tiles wrap seamlessly. */
let _shoreTiles={};
function shoreTile(key,tw,th,builder){
  let t=_shoreTiles[key];
  if(!t){
    const c2=document.createElement('canvas'); c2.width=tw; c2.height=th;
    const g2=c2.getContext('2d'); g2.lineJoin='round'; g2.lineCap='round';
    builder(g2,tw,th);
    t=_shoreTiles[key]=c2;
  }
  return t;
}
function beachFarTile(){
  return shoreTile('beachfar',1200,92,(g2,tw,th)=>{
    const base=64;
    const ridge=(x)=>base-3-5*Math.sin(x*6.283/tw)-3*Math.sin(x*6.283*4/tw+1.4)-hash01(Math.floor(x/25))*3;
    g2.fillStyle='#5d6b5c';
    g2.beginPath(); g2.moveTo(0,base+2);
    for(let x=0;x<=tw;x+=25) g2.lineTo(x,ridge(x));
    g2.lineTo(tw,base+2); g2.closePath(); g2.fill();
    for(let i=0;i<26;i++){
      const x=i*(tw/26)+hash(i*3.1)*8;
      const hh=8+hash01(i*3.3)*13;
      inkFir(g2,x,ridge(x)+2,hh,i*11+5,
        {col:'#4d5a4d',col2:'#445142',w:hh*0.28,inkAlpha:0.10,lw:0.6,bark:'#4a4438',alpha:0.9});
    }
  });
}
function wildFarTile(){
  return shoreTile('wildfar',1400,100,(g2,tw,th)=>{
    const base=70;
    const ridge=(x)=>base-4-9*Math.sin(x*6.283/tw)-5*Math.sin(x*6.283*5/tw+0.7)-hash01(Math.floor(x/25))*4;
    g2.fillStyle='#4e5c4a';
    g2.beginPath(); g2.moveTo(0,base+2);
    for(let x=0;x<=tw;x+=22) g2.lineTo(x,ridge(x));
    g2.lineTo(tw,base+2); g2.closePath(); g2.fill();
    for(let i=0;i<34;i++){
      const x=i*(tw/34)+hash(i*5.1)*9;
      const hh=9+hash01(i*3.7)*15;
      inkFir(g2,x,ridge(x)+2,hh,i*17+9,
        {col:'#3f4d3d',col2:'#374436',w:hh*0.27,inkAlpha:0.10,lw:0.6,bark:'#443e30',alpha:0.92});
    }
  });
}
/* the animated ink contours that keep open water from reading as a band */
function seaContours(camx,hy,botY,tt,par){
  if(botY-hy<24) return;
  ctx.save(); ctx.strokeStyle=C.ink; ctx.lineCap='round';
  for(let i=0;i<3;i++){
    const yy=hy+(botY-hy)*(0.26+i*0.24)+Math.sin(tt*0.4+i*2.1)*1.6;
    ctx.globalAlpha=0.11-i*0.025; ctx.lineWidth=1.3-i*0.15;
    ctx.beginPath();
    const sx2=camx*(par||0.10)*(1+i*0.25), ph=tt*(7+i*4);
    let first=true;
    for(let x=-12;x<=W+12;x+=26){
      const y=yy+Math.sin((x+sx2)/95+ph*0.14+i*1.7)*2.3+Math.sin((x+sx2)/34+i*2.2)*1.1;
      first?ctx.moveTo(x,y):ctx.lineTo(x,y); first=false;
    }
    ctx.stroke();
  }
  ctx.restore();
}
/* distant gulls riding the wind — flecks of life in an empty sky */
function drawFarGulls(camx,camy,n,alpha){
  const tt=performance.now()*0.001;
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<n;i++){
    const drift=(14+hash01(i*1.9)*10);
    const gx=((i*430+hash01(i*7)*300 - camx*0.06 - tt*drift)%1600+1600)%1600-200;
    const gy=52+hash01(i*3.1)*98 - camy*0.07 + Math.sin(tt*0.9+i*2.2)*7;
    const fl=Math.sin(tt*(4.4+hash01(i)*2)+i*2.6);
    const s=3.0+hash01(i*1.3)*2.6;
    ctx.strokeStyle='#59616a'; ctx.globalAlpha=alpha*(0.55+hash01(i*2.3)*0.45);
    ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(gx-s,gy);
    ctx.quadraticCurveTo(gx-s*0.4,gy-fl*s*0.7,gx,gy);
    ctx.quadraticCurveTo(gx+s*0.4,gy-fl*s*0.7,gx+s,gy);
    ctx.stroke();
  }
  ctx.restore();
}
function drawBeachSky(camx,camy,rock){
  const hy = 300 - camy*0.16 + rock*4;
  const beachY = (FLOOR-camy)*ZOOM;
  const gr=ctx.createLinearGradient(0,0,0,hy+30);
  gr.addColorStop(0,'#8fa8bd'); gr.addColorStop(0.5,'#bccbd6'); gr.addColorStop(1,'#e8eef0');
  ctx.fillStyle=gr; ctx.fillRect(0,0,W,hy+2);
  // Mount Rainier — the anchor, furthest layer
  ctx.save(); ctx.globalAlpha=0.34;
  const mx=W*0.34-camx*0.005;
  ctx.translate(mx,hy+3); ctx.scale(0.46,0.46); ctx.drawImage(RAINIER,-380,-300);
  ctx.restore();
  // clouds
  ctx.save();
  for(let i=0;i<7;i++){
    const cx=((i*351 - camx*0.045)%1500+1500)%1500-260;
    const cy=32+hash01(i*5.3)*112 - camy*0.07 + rock*3;
    const sc=0.75+hash01(i*2.1)*0.85;
    ctx.globalAlpha=0.42; ctx.fillStyle='#fbfbf8';
    ctx.beginPath();
    for(let k=0;k<6;k++) ctx.ellipse(cx+k*27*sc,cy+Math.sin(k*1.3+i)*3.6*sc,(21+hash01(i+k)*13)*sc,(11+hash01(i*3+k)*7)*sc,0,0,6.3);
    ctx.fill();
  }
  ctx.restore();
  drawFarGulls(camx,camy,4,0.5);
  // far shoreline — the baked tile, wrapped
  ctx.save(); ctx.globalAlpha=0.42;
  const sx=-camx*0.02;
  {
    const tile=beachFarTile(), P=tile.width;
    const off=((sx)%P+P)%P-P;
    for(let x=off;x<W;x+=P) ctx.drawImage(tile,Math.round(x),Math.round(hy-65));
  }
  ctx.restore();
  /* The grey house, seen small down the spit — it is in view from the first
     frame and only fades as the real one comes up on its bank. */
  const farA=clamp((2700-camx)/700,0,1)*0.40;
  if(farA>0.01){
    ctx.save(); ctx.globalAlpha=farA;
    const fx=W*0.70-camx*0.055;
    // a stand of firs closing in behind it, so it reads as a home on the spit
    for(let i=0;i<9;i++){
      const tx=fx-30+i*20, th=15+hash01(i*4.7)*15;
      inkFir(ctx,tx,hy-12,th,i*13+7,
        {col:'#4a5849',col2:'#404e40',w:th*0.30,inkAlpha:0.12,lw:0.6,bark:'#48402f'});
    }
    const sp=sprite('house',108,28,3);
    ctx.drawImage(sp.cvs,fx-sp.ox,hy-26-sp.oy);
    ctx.fillStyle='#797569'; ctx.fillRect(fx-2,hy-8,112,4);    // the deck line
    ctx.fillStyle='#5f5b53'; ctx.fillRect(fx-4,hy-5,117,6);    // the rip-rap base
    ctx.restore();
  }
  // Puget Sound
  const sg=ctx.createLinearGradient(0,hy,0,Math.max(beachY,hy+20));
  sg.addColorStop(0,'#7d95a2'); sg.addColorStop(0.5,'#8fa6b0'); sg.addColorStop(1,'#a8bcc0');
  ctx.fillStyle=sg; ctx.fillRect(0,hy,W,Math.max(2,beachY-hy));
  ctx.strokeStyle=C.ink; ctx.lineWidth=1.8; ctx.globalAlpha=0.4;
  inkLine(ctx,-6,hy,W+6,hy,3,1); ctx.globalAlpha=1;
  const tt=performance.now()*0.001;
  ctx.save(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.6;
  for(let i=0;i<22;i++){
    const q=hash01(i*1.7);
    const yy=hy+6+Math.pow(q,1.5)*Math.max(10,beachY-hy-8);
    const spd=24+(yy-hy)*1.1;
    const xx=((hash01(i*3.3)*1300 - camx*0.09 - tt*spd)%1300+1300)%1300-160;
    const len=12+(yy-hy)*0.3;
    ctx.globalAlpha=0.18+0.34*((yy-hy)/Math.max(1,beachY-hy));
    ctx.beginPath(); ctx.moveTo(xx,yy); ctx.quadraticCurveTo(xx+len*0.5,yy-2.4,xx+len,yy); ctx.stroke();
  }
  ctx.restore();
  seaContours(camx,hy,beachY,tt,0.09);
  drawSoundTraffic(ctx,camx,hy,beachY,tt,0.9);
  // foam at the water's edge, right on the sand line
  if(beachY>hy+6 && beachY<H+40){
    ctx.save();
    for(let k=0;k<3;k++){
      const ph=tt*0.5+k*0.66;
      const reach=Math.sin(ph*2.1)*7+7;
      ctx.globalAlpha=0.62-k*0.15; ctx.strokeStyle='#fdfdfb'; ctx.lineWidth=3.6-k*0.8;
      ctx.beginPath();
      for(let x=-20;x<=W+20;x+=22){
        const y=beachY-8-reach-k*6+Math.sin((x+camx*0.6)/70+ph*3)*3.4;
        if(x<0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=0.30; ctx.fillStyle='#e9f0ef';
    ctx.fillRect(0,beachY-14,W,15);
    ctx.restore();
  }
  /* wet sand below the tide line vaguely mirrors the sky */
  if(beachY>hy+30&&beachY<H+40){
    ctx.save();
    const rg=ctx.createLinearGradient(0,beachY,0,beachY+24);
    rg.addColorStop(0,'rgba(216,226,226,0.18)'); rg.addColorStop(1,'rgba(216,226,226,0)');
    ctx.fillStyle=rg; ctx.fillRect(0,beachY,W,24);
    ctx.strokeStyle='#dae2e0'; ctx.lineCap='round';
    for(let i=0;i<6;i++){
      const rx=((i*260+hash01(i*3.3)*160 - camx*0.5)%1400+1400)%1400-100;
      ctx.globalAlpha=0.09+hash01(i*1.9)*0.08; ctx.lineWidth=2+hash01(i)*2.5;
      ctx.beginPath(); ctx.moveTo(rx,beachY+2);
      ctx.lineTo(rx+hash(i*7)*3,beachY+7+hash01(i*5)*12); ctx.stroke();
    }
    ctx.restore();
  }
  if(!LOWQ) ctx.drawImage(skyTex(),0,0);
}

function zoneAt(x){
  for(const z of LV.zones) if(x>=z.x0&&x<z.x1) return z;
  return LV.zones[LV.zones.length-1];
}
function zoneBlend(x){
  // returns {interior, rain, zone}
  const z=zoneAt(x); const F=170;
  let inter=z.interior?1:0, rain=z.rain;
  const dl=x-z.x0, dr=z.x1-x;
  if(dl<F){ const pz=zoneAt(z.x0-1); const t=dl/F;
    inter=lerp(pz.interior?1:0,inter,t); rain=lerp(pz.rain,rain,t); }
  else if(dr<F){ const nz=zoneAt(z.x1+1); const t=dr/F;
    inter=lerp(nz.interior?1:0,inter,t); rain=lerp(nz.rain,rain,t); }
  return {interior:inter,rain:rain,zone:z};
}

function drawSkyAndSea(camx,camy,voyage,rock){
  const hy = 296 - camy*0.16 + rock*7;
  const gr=ctx.createLinearGradient(0,0,0,hy+40);
  gr.addColorStop(0,C.sky3); gr.addColorStop(0.55,C.sky2); gr.addColorStop(1,'#e6e8e2');
  ctx.fillStyle=gr; ctx.fillRect(0,0,W,hy+2);
  // Rainier, far south
  ctx.save(); ctx.globalAlpha=0.16;
  const mx=W*0.14-camx*0.008-voyage*120;
  ctx.beginPath(); ctx.moveTo(mx-150,hy); ctx.lineTo(mx-32,hy-104); ctx.lineTo(mx-14,hy-96);
  ctx.lineTo(mx+6,hy-112); ctx.lineTo(mx+140,hy); ctx.closePath();
  ctx.fillStyle=C.ink2; ctx.fill(); ctx.restore();
  // clouds — soft, flat, storybook
  ctx.save();
  for(let i=0;i<8;i++){
    const cx=((i*337 - camx*0.05 - voyage*60)%1500+1500)%1500-260;
    const cy=40+hash01(i*5.3)*118 - camy*0.08 + rock*4;
    const s=0.7+hash01(i*2.1)*0.8;
    ctx.globalAlpha=0.42; ctx.fillStyle=C.white;
    ctx.beginPath();
    for(let k=0;k<6;k++) ctx.ellipse(cx+k*26*s,cy+Math.sin(k*1.3+i)*3.4*s,(20+hash01(i+k)*13)*s,(11+hash01(i*3+k)*7)*s,0,0,6.3);
    ctx.fill();
  }
  ctx.restore();
  drawFarGulls(camx,camy,3,0.4);
  // Seattle receding
  const sAl=clamp(1.05-voyage*0.95,0,1);
  if(sAl>0.02){
    ctx.save(); ctx.globalAlpha=sAl*0.9;
    const sc=1.02-voyage*0.5;
    const sx=W*0.52-camx*0.045-voyage*820;
    ctx.translate(sx,hy+2); ctx.scale(sc,sc); ctx.drawImage(SKYLINE,-490,-340);
    ctx.restore();
    ctx.save(); ctx.globalAlpha=sAl*0.92;
    const wsc=1.0-voyage*0.42, wxo=W*0.34-camx*0.105-voyage*1150;
    ctx.translate(wxo,hy+4); ctx.scale(wsc,wsc); ctx.drawImage(WATERFRONT,-550,-240);
    ctx.restore();
  }
  // Bainbridge approaching
  const iAl=clamp((voyage-0.16)*1.8,0,1);
  if(iAl>0.02){
    ctx.save(); ctx.globalAlpha=iAl*0.68;
    const sc=0.32+voyage*0.30;
    const ix=W*0.60+(1-voyage)*980-camx*0.03;
    ctx.translate(ix,hy+3); ctx.scale(sc,sc); ctx.drawImage(ISLAND,-490,-256);
    ctx.restore();
  }
  // sea
  const sg=ctx.createLinearGradient(0,hy,0,H);
  sg.addColorStop(0,C.sea2); sg.addColorStop(0.45,C.sea); sg.addColorStop(1,C.sea3);
  ctx.fillStyle=sg; ctx.fillRect(0,hy,W,H-hy);
  ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.globalAlpha=0.55;
  inkLine(ctx,-6,hy,W+6,hy,3,1.2); ctx.globalAlpha=1;
  // wave lines drifting left (we are moving right)
  ctx.save(); ctx.strokeStyle=C.white; ctx.lineWidth=1.7;
  for(let i=0;i<26;i++){
    const t=hash01(i*1.7);
    const yy=hy+8+Math.pow(t,1.6)*(H-hy);
    const spd=30+ (yy-hy)*0.9;
    const xx=((hash01(i*3.3)*1300 - camx*0.10 - performance.now()*0.001*spd)%1300+1300)%1300-160;
    const len=14+ (yy-hy)*0.28;
    ctx.globalAlpha=0.20+0.35*((yy-hy)/(H-hy));
    ctx.beginPath(); ctx.moveTo(xx,yy); ctx.quadraticCurveTo(xx+len*0.5,yy-2.6,xx+len,yy); ctx.stroke();
  }
  ctx.restore();
  seaContours(camx,hy,H,performance.now()*0.001,0.10);
  if(!LOWQ) ctx.drawImage(skyTex(),0,0);
}

function drawInterior(amount,zone){
  if(amount<=0.01) return;
  ctx.save(); ctx.globalAlpha=amount;
  const warm = zone && zone.name.indexOf('Cabin')>=0;
  const wall=ctx.createLinearGradient(0,0,0,H);
  if(warm){ wall.addColorStop(0,'#c6b79c'); wall.addColorStop(0.5,'#ddd0b6'); wall.addColorStop(1,'#b9ab90'); }
  else { wall.addColorStop(0,'#9aa09c'); wall.addColorStop(0.55,'#b9bcb5'); wall.addColorStop(1,'#8b908b'); }
  ctx.fillStyle=wall; ctx.fillRect(0,0,W,H);
  // the wall is painted steel / panelling, not a gradient: let the wash show
  if(!LOWQ){ ctx.globalAlpha=amount*0.9; ctx.drawImage(skyTex(),0,0); }
  ctx.restore();
}
/* a little sea view through a window / open side */
function drawWindowView(x,y,w,h,voyage,rock,openSide){
  ctx.save();
  ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
  const hy=y+h*(openSide?0.34:0.52)+rock*2.2;
  const sg=ctx.createLinearGradient(0,y,0,hy);
  sg.addColorStop(0,C.sky3); sg.addColorStop(1,'#e8eae4');
  ctx.fillStyle=sg; ctx.fillRect(x,y,w,hy-y);
  // far shore
  const cityS=(h*0.34)/340, cityX=x+w*0.45-voyage*w*2.1+ (x*0.05)%w;
  if(voyage<1.02){ ctx.save(); ctx.globalAlpha=clamp(1.1-voyage*1.05,0,0.85);
    ctx.translate(cityX,hy+1); ctx.scale(cityS,cityS); ctx.drawImage(SKYLINE,-490,-340); ctx.restore(); }
  const isS=(h*0.30)/260, isX=x+w*0.5+(1-voyage)*w*2.3;
  if(voyage>0.12){ ctx.save(); ctx.globalAlpha=clamp((voyage-0.12)*1.7,0,0.9);
    ctx.translate(isX,hy+1); ctx.scale(isS,isS); ctx.drawImage(ISLAND,-490,-256); ctx.restore(); }
  const wg=ctx.createLinearGradient(0,hy,0,y+h);
  wg.addColorStop(0,C.sea2); wg.addColorStop(1,C.sea3);
  ctx.fillStyle=wg; ctx.fillRect(x,hy,w,y+h-hy);
  ctx.strokeStyle=C.ink; ctx.globalAlpha=0.4; ctx.lineWidth=1.6;
  inkLine(ctx,x-2,hy,x+w+2,hy,x,0.8); ctx.globalAlpha=1;
  ctx.strokeStyle=C.white; ctx.lineWidth=1.6;
  const tt=performance.now()*0.001;
  for(let i=0;i<7;i++){
    const yy=hy+6+hash01(i*3.1+x)*(y+h-hy-6);
    const xx=x+((hash01(i*2.3+x)*w*2 - tt*(40+i*22))%(w+80)+w+80)%(w+80)-40;
    ctx.globalAlpha=0.30; ctx.beginPath();
    ctx.moveTo(xx,yy); ctx.quadraticCurveTo(xx+9,yy-2,xx+20,yy); ctx.stroke();
  }
  ctx.globalAlpha=1;
  if(!openSide){ // glass
    ctx.globalAlpha=0.13; ctx.fillStyle=C.white;
    ctx.beginPath(); ctx.moveTo(x,y+h); ctx.lineTo(x+w*0.45,y); ctx.lineTo(x+w*0.72,y); ctx.lineTo(x+w*0.28,y+h); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.34; ctx.strokeStyle=C.white; ctx.lineWidth=1.3;
    for(let i=0;i<9;i++){
      const rx=x+hash01(i*5.7+x)*w, ry=y+hash01(i*1.9+x)*h;
      ctx.beginPath(); ctx.moveTo(rx,ry); ctx.lineTo(rx-2,ry+9+hash01(i)*12); ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
/* wall furniture, drawn in world space */
function drawInteriorDeco(camx,amount,zone,voyage,rock){
  if(amount<=0.02||!zone) return;
  const warm=zone.name.indexOf('Cabin')>=0;
  ctx.save(); ctx.globalAlpha=amount;
  // seams
  ctx.strokeStyle=C.ink; ctx.lineWidth=1.6; ctx.globalAlpha=amount*0.16;
  const st=Math.floor(camx/160)*160;
  for(let x=st;x<camx+VW+160;x+=160) inkLine(ctx,x,60,x,FLOOR,x,1.2);
  ctx.globalAlpha=amount*0.30;
  inkLine(ctx,camx-10,warm?FLOOR-92:FLOOR-70,camx+VW+10,warm?FLOOR-92:FLOOR-70,7,1.3);
  ctx.globalAlpha=amount;
  // windows
  const wins=zone.windows||[];
  for(const wd of wins){
    if(wd.x>camx+VW+40||wd.x+wd.w<camx-40) continue;
    drawWindowView(wd.x,wd.y,wd.w,wd.h,voyage,rock,!warm);
    ctx.save();
    ctx.globalAlpha=amount*0.18; ctx.fillStyle=C.ink; ctx.fillRect(wd.x,wd.y,wd.w,wd.h*0.18);
    ctx.restore();
    ctx.strokeStyle=C.ink; ctx.lineWidth=3.4;
    inkRectPath(ctx,wd.x,wd.y,wd.w,wd.h,wd.x,1.3,3); ctx.stroke();
    if(warm){ ctx.lineWidth=2; inkLine(ctx,wd.x+wd.w/2,wd.y+2,wd.x+wd.w/2,wd.y+wd.h-2,wd.x+5,0.9); }
    else { ctx.lineWidth=2.4; for(let k=1;k<4;k++) inkLine(ctx,wd.x+wd.w*k/4,wd.y,wd.x+wd.w*k/4,wd.y+wd.h,wd.x+k,1); }
  }
  // lamps & wall furniture, keyed off the window rhythm
  for(let i=0;i<wins.length;i++){
    const wd=wins[i];
    if(wd.x>camx+VW+260||wd.x+wd.w<camx-260) continue;
    if(warm){
      const lx=wd.x+wd.w/2, gy=150;
      const gg=ctx.createRadialGradient(lx,gy,3,lx,gy,130);
      gg.addColorStop(0,'rgba(246,214,150,0.46)'); gg.addColorStop(1,'rgba(246,214,150,0)');
      ctx.save(); ctx.fillStyle=gg; ctx.fillRect(lx-130,gy-130,260,260); ctx.restore();
      ctx.strokeStyle=C.ink; ctx.lineWidth=2.2; inkLine(ctx,lx,98,lx,134,lx,0.6);
      inkEllipse(ctx,lx,144,17,13,lx,C.warm,C.ink,2.2);
      const px=wd.x+wd.w+38;
      if(i%2===0){
        inkRect(ctx,px,266,64,46,px,C.paper2,C.ink,2.4,1.1,2);
        ctx.save(); ctx.globalAlpha=amount*0.55;
        inkEllipse(ctx,px+32,292,22,11,px+3,C.sea,C.ink2,1.4);
        ctx.fillStyle=C.moss; ctx.beginPath(); ctx.moveTo(px+8,289); ctx.lineTo(px+18,274); ctx.lineTo(px+28,289); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else {
        drawSprite('lifering',px+8,262,44,44,px);
      }
    } else {
      ctx.save(); ctx.strokeStyle=C.ink; ctx.lineWidth=2.6; ctx.globalAlpha=amount*0.42;
      inkLine(ctx,wd.x-60,FLOOR-262,wd.x+wd.w+60,FLOOR-262,wd.x,1.4); ctx.restore();
      inkEllipse(ctx,wd.x+wd.w/2,FLOOR-248,13,9,wd.x,C.warm,C.ink,2);
      if(i%2===0) drawSprite('lifering',wd.x+wd.w+34,FLOOR-236,40,40,wd.x);
    }
  }
  // hazard stripe along the deck edge
  if(!warm){
    ctx.save(); ctx.globalAlpha=amount*0.55;
    for(let x=Math.floor(camx/26)*26;x<camx+VW+26;x+=26){
      ctx.fillStyle=(x/26)%2?C.warm2:C.paper2;
      ctx.beginPath(); ctx.moveTo(x,FLOOR-8); ctx.lineTo(x+13,FLOOR-8); ctx.lineTo(x+8,FLOOR-1); ctx.lineTo(x-5,FLOOR-1); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawWeather(G,rain,camx){
  if(rain>0.02){
    ctx.save();
    ctx.strokeStyle='#eef2f0'; ctx.lineWidth=1.4;
    const n=Math.round(rain*150);
    const tt=performance.now()*0.001;
    const spanX=W+560, spanY=H+240;
    for(let i=0;i<n;i++){
      const sp=520+hash01(i)*420;
      const x=((hash01(i*1.7)*spanX - camx*0.55 + tt*140)%spanX+spanX)%spanX-260;
      const y=((hash01(i*2.9)*spanY + tt*sp)%spanY+spanY)%spanY-60;
      const len=11+hash01(i*4.4)*14;
      ctx.globalAlpha=0.13+hash01(i*5.1)*0.30;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-4.5,y+len); ctx.stroke();
    }
    ctx.restore();
    // mist
    ctx.save(); ctx.globalAlpha=rain*0.16; ctx.fillStyle=C.white;
    ctx.fillRect(0,0,W,H); ctx.restore();
  }
}

/* ---- props & geometry ---- */
function drawProps(camx,front){
  for(const pr of LV.props){
    if(!!pr.front!==front) continue;
    if(pr.x>camx+VW+120||pr.x+pr.w<camx-120) continue;
    if(pr.type==='pier_gap'){ drawPilings(pr); continue; }
    if(pr.type==='puddleart'){ drawPuddle(pr); continue; }
    if(typeof isCityProp==='function'&&isCityProp(pr.type)){ drawCityProp(pr,G); continue; }
    if(pr.type==='pumpkintable'){
      const fl=0.78+Math.sin(performance.now()*0.0021)*0.10+Math.sin(performance.now()*0.0071)*0.05;
      ctx.save(); ctx.globalAlpha=0.30*fl;
      const gy=pr.y+pr.h*0.30;
      const gg=ctx.createRadialGradient(pr.x+pr.w/2,gy,6,pr.x+pr.w/2,gy,pr.w*0.85);
      gg.addColorStop(0,'rgba(255,163,60,0.9)'); gg.addColorStop(1,'rgba(255,163,60,0)');
      ctx.fillStyle=gg; ctx.fillRect(pr.x-pr.w*0.5,gy-pr.w*0.85,pr.w*2,pr.w*1.7);
      ctx.restore();
      drawSprite(pr.type,pr.x,pr.y,pr.w,pr.h,pr.seed);
      continue;
    }
    drawSprite(pr.type,pr.x,pr.y,pr.w,pr.h,pr.seed);
  }
}
function drawPilings(pr){
  ctx.save();
  for(let i=0;i<Math.max(2,Math.round(pr.w/44));i++){
    const x=pr.x+8+i*(pr.w-16)/Math.max(1,Math.round(pr.w/44)-0.001);
    ctx.globalAlpha=0.85;
    inkRect(ctx,x-8,pr.y-6,17,pr.h,x,C.g3,C.ink,2,1.1,2);
    hatch(ctx,x-8,pr.y+10,17,pr.h-16,7,C.ink,0.2,1);
  }
  ctx.restore();
}
function drawPuddle(pr){
  ctx.save();
  inkEllipse(ctx,pr.x+pr.w/2,pr.y+5,pr.w/2,7,pr.x,C.sea,C.ink2,1.6);
  ctx.globalAlpha=0.5; ctx.strokeStyle=C.white; ctx.lineWidth=1.4;
  inkLine(ctx,pr.x+12,pr.y+3,pr.x+pr.w*0.42,pr.y+3,3,0.6);
  ctx.restore();
}
function drawGeometry(camx){
  for(const s of LV.solids){
    if(s.type==='invis'||s.type==='logtop') continue;
    if(s.x>camx+VW+120||s.x+s.w<camx-120) continue;
    if(SURF[s.type]) drawSurface(s,camx);
    else drawSprite(s.type,s.x,s.y,s.w,s.h,s.seed);
  }
  for(const o of LV.oneways){
    if(o.x>camx+VW+80||o.x+o.w<camx-80) continue;
    if(o.type==='mossroof'){
      ctx.save();
      ctx.fillStyle='rgba(45,75,52,.22)';
      ctx.beginPath(); ctx.ellipse(o.x+o.w/2,o.y+o.h+5,o.w*.49,8,0,0,6.3); ctx.fill();
      inkRect(ctx,o.x,o.y,o.w,o.h,o.seed,'#58755d',C.ink,2,1,2);
      ctx.strokeStyle='#80a06f'; ctx.lineWidth=3.2; ctx.globalAlpha=.88;
      inkLine(ctx,o.x+5,o.y+2,o.x+o.w-5,o.y+2,o.seed+4,1.2);
      if(o.landing&&Math.abs((G.p.x+G.p.w/2)-o.x)<980){
        ctx.globalAlpha=.52+.24*Math.sin(G.time*5);
        ctx.strokeStyle='#f3d17c'; ctx.lineWidth=5.2;
        ctx.beginPath(); ctx.moveTo(o.x+18,o.y-2); ctx.lineTo(o.x+Math.min(240,o.w-18),o.y-2); ctx.stroke();
        ctx.fillStyle='#f7df9b';
        for(let i=0;i<4;i++){
          ctx.beginPath(); ctx.arc(o.x+42+i*52,o.y-7,2.5,0,6.3); ctx.fill();
        }
      }
      ctx.globalAlpha=.42; ctx.fillStyle='#789864';
      for(let x=o.x+12;x<o.x+o.w-8;x+=24){
        ctx.beginPath(); ctx.ellipse(x,o.y+2,9+hash01(x)*8,3.4,0,0,6.3); ctx.fill();
      }
      ctx.restore();
    }else{
      inkRect(ctx,o.x,o.y,o.w,o.h,o.seed,C.paper2,C.ink,2,1,2);
      hatch(ctx,o.x+1,o.y+5,o.w-2,o.h-5,7,C.ink,0.16,1);
    }
  }
  for(const b of LV.bars){
    if(b.x>camx+VW+80||b.x+b.w<camx-80) continue;
    drawSprite('pipe',b.x,b.y,b.w,b.h,b.seed);
  }
}
function drawSigns(camx,G){
  ctx.save();
  ctx.textAlign='center';
  for(const s of LV.signs){
    if(s.x>camx+VW+60||s.x<camx-260) continue;
    const lines=s.text.split('\n');
    const w=Math.max(120,Math.max.apply(null,lines.map(l=>l.length))*8.4+26);
    const h=22+lines.length*17;
    ctx.save(); ctx.translate(s.x+w/2,s.y); ctx.rotate(hash(s.x)*0.02);
    inkRect(ctx,-w/2,-h/2,w,h,s.x,C.paper,C.ink,2.4,1.3,3);
    ctx.strokeStyle=C.ink; ctx.lineWidth=1.2; ctx.globalAlpha=0.35;
    inkRectPath(ctx,-w/2+4,-h/2+4,w-8,h-8,s.x+3,1,2); ctx.stroke(); ctx.globalAlpha=1;
    ctx.fillStyle=C.ink; ctx.font='15px "Iowan Old Style",Gelasio,Georgia,serif';
    lines.forEach((l,i)=>ctx.fillText(l,0,-h/2+18+i*17));
    ctx.restore();
    // post — stops at the nearest surface below, never a full-screen line
    let base=FLOOR;
    for(const so of LV.solids){
      if(so.type==='invis') continue;
      if(s.x+w/2>so.x && s.x+w/2<so.x+so.w && so.y>=s.y+h/2-4 && so.y<base) base=so.y;
    }
    ctx.strokeStyle=C.ink; ctx.lineWidth=3.6;
    inkLine(ctx,s.x+w/2,s.y+h/2-2,s.x+w/2,Math.min(base,s.y+h/2+150),s.x,1.1);
  }
  ctx.restore();
}
function drawSays(G){
  for(const s of G.says){
    const k=clamp(s.t/0.3,0,1)*clamp(s.life/0.3,0,1);
    ctx.save(); ctx.globalAlpha=k;
    ctx.translate(s.x,s.y-(1-clamp(s.life/0.5,0,1))*10);
    ctx.font='bold 17px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.textAlign='center';
    const w=ctx.measureText(s.text).width+22;
    inkRect(ctx,-w/2,-15,w,26,s.x,C.paper,C.ink,2,1,6);
    ctx.beginPath(); ctx.moveTo(-5,10); ctx.lineTo(2,18); ctx.lineTo(6,10);
    ctx.fillStyle=C.paper; ctx.fill(); ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=C.ink; ctx.fillText(s.text,0,3);
    ctx.restore();
  }
}
function drawFields(G,camx){
  for(const f of LV.fields){
    if(f.x>camx+VW||f.x+f.w<camx) continue;
    if(f.kind==='wind'||f.kind==='sailgust'){
      ctx.save(); ctx.strokeStyle=C.white; ctx.lineWidth=2;
      for(let i=0;i<9;i++){
        const yy=f.y+hash01(i*2.3)*f.h;
        const tt=(performance.now()*0.001*(200+hash01(i)*180)+hash01(i*5)*600);
        const xx=f.x+f.w - (tt%(f.w+180));
        ctx.globalAlpha=0.30;
        ctx.beginPath(); ctx.moveTo(xx,yy);
        if(f.kind==='sailgust') ctx.quadraticCurveTo(xx+34,yy-18,xx+70,yy-32);
        else ctx.quadraticCurveTo(xx+34,yy-5,xx+70,yy);
        ctx.stroke();
      }
      ctx.restore();
    } else if(f.kind==='vent'){
      const on=(Math.sin(G.time*1.6+(f.phase||0))>-0.2);
      if(on){
        ctx.save(); ctx.globalAlpha=0.34; ctx.fillStyle=C.white;
        for(let i=0;i<5;i++){
          const t=((G.time*1.5+i*0.2)%1);
          ctx.beginPath(); ctx.arc(f.x+f.w/2+Math.sin(i*2+G.time*3)*13, f.y+f.h-t*f.h, 8+t*16,0,6.3); ctx.fill();
        }
        ctx.restore();
      }
    } else if(f.kind==='bubbleTarget'&&!f.hit){
      const cx=f.x+f.w/2,cy=f.y+f.h/2;
      ctx.save();
      ctx.globalAlpha=.48+.18*Math.sin(G.time*4+f.index);
      ctx.fillStyle='rgba(119,199,204,.18)'; ctx.strokeStyle='#d9f3ee'; ctx.lineWidth=2.2;
      ctx.beginPath(); ctx.arc(cx,cy,20+Math.sin(G.time*3+f.index)*2,0,6.3); ctx.fill(); ctx.stroke();
      ctx.globalAlpha=.72; ctx.strokeStyle='#5a9da5'; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.arc(cx-5,cy-6,7,3.45,5.8); ctx.stroke();
      for(let i=0;i<3;i++){
        ctx.globalAlpha=.45+i*.12;
        ctx.beginPath(); ctx.arc(cx+15+i*7,cy-17-i*8,3+i*.6,0,6.3); ctx.stroke();
      }
      ctx.restore();
    } else if(f.kind==='spray'){
      const on=Math.sin(G.time*1.85+(f.phase||0))>0.12;
      if(on){
        ctx.save(); ctx.strokeStyle='#d8f3f4'; ctx.fillStyle='#9ed5dd'; ctx.globalAlpha=.64;
        for(let i=0;i<10;i++){
          const t=((G.time*1.8+i*.13)%1), x=f.x+f.w*.5+Math.sin(i*2.4)*f.w*.28*t;
          const y=f.y+f.h-t*f.h;
          ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.sin(i)*6,y+12); ctx.stroke();
          ctx.beginPath(); ctx.arc(x,y,2.2+t*2.4,0,6.3); ctx.fill();
        }
        ctx.restore();
      }
    }
  }
}

/* ---- HUD & screens ---- */
function inkPanel(x,y,w,h,seed,alpha){
  ctx.save(); ctx.globalAlpha=alpha===undefined?0.92:alpha;
  inkRect(ctx,x,y,w,h,seed,C.paper,C.ink,2.4,1.2,5);
  ctx.restore();
}
const SILVER_TOTAL=12;
/* a rare silver dollar: heavier than a coin, a simple star struck into it */
function hudSilver(g,al){
  g.globalAlpha=al===undefined?1:al;
  g.beginPath(); g.arc(0,0,8.2,0,6.3);
  g.fillStyle='#c9cbcc'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
  g.beginPath(); g.arc(0,0,5.8,0,6.3); g.strokeStyle='#8d9092'; g.lineWidth=0.9; g.stroke();
  g.fillStyle='#8d9092';
  g.beginPath();
  for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?1.7:4.2;
    g.lineTo(Math.cos(a)*r,Math.sin(a)*r); }
  g.closePath(); g.fill();
  g.fillStyle='rgba(255,255,255,0.6)';
  g.beginPath(); g.arc(-2.6,-3.0,1.5,0,6.3); g.fill();
  g.globalAlpha=1;
}

/* small HUD glyphs shared by the nature chapters */
function hudCone(g){
  g.beginPath(); g.moveTo(0,-8); g.quadraticCurveTo(4.8,-2,3.6,6);
  g.quadraticCurveTo(0,8.2,-3.6,6); g.quadraticCurveTo(-4.8,-2,0,-8); g.closePath();
  g.fillStyle='#8a6a44'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
  g.strokeStyle='#5f472c'; g.lineWidth=0.9; g.globalAlpha=0.8;
  for(let i=0;i<3;i++){ const yy=-4.4+i*3.2;
    g.beginPath(); g.moveTo(-3.2,yy); g.quadraticCurveTo(0,yy+2,3.2,yy); g.stroke(); }
  g.globalAlpha=1;
}
function hudBerry(g){
  const bp=[[-3.0,1.4,3.0],[2.8,1.8,2.8],[0.2,-2.2,2.9]];
  for(let i=0;i<3;i++){
    g.beginPath(); g.ellipse(bp[i][0],bp[i][1],bp[i][2],bp[i][2]*0.94,0,0,6.3);
    g.fillStyle='#8a4a5e'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.3; g.stroke();
  }
}
function hudSlug(g){
  g.beginPath(); g.moveTo(-8,4); g.quadraticCurveTo(-9,-2,-3,-3.4);
  g.quadraticCurveTo(3,-5,7,-2.6); g.quadraticCurveTo(9,-1,8,4); g.closePath();
  g.fillStyle='#d8c264'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.4; g.stroke();
  g.strokeStyle='#c9b45a'; g.lineWidth=1.2; g.lineCap='round';
  g.beginPath(); g.moveTo(6,-2.6); g.lineTo(8.6,-6.4); g.moveTo(4.6,-3.2); g.lineTo(6.6,-7.0); g.stroke();
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(8.6,-6.4,0.8,0,6.3); g.fill();
  g.beginPath(); g.arc(6.6,-7.0,0.8,0,6.3); g.fill();
}
function hudPebble(g,col){
  g.beginPath(); g.ellipse(0,0,7.4,5.6,-0.2,0,6.3);
  g.fillStyle=col; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
}
function drawChapterOneCollectionHUD(G){
  const p=chapterOneProgress(),x=14+SAFE.l,y=14+SAFE.t;
  const pulse=(G.collectionPulseT||0)>0?.08+.07*Math.sin(G.time*12):0;
  ctx.save(); ctx.globalAlpha=1;
  inkPanel(x,y,258,42,31,0.92+pulse);

  /* Three tiny berries make the first find's partial progress readable before
     the complete cluster joins the six-find tally. */
  for(let i=0;i<3;i++){
    ctx.fillStyle=i<p.berryParts?'#5360a6':'rgba(83,96,166,.18)';
    ctx.strokeStyle=C.ink; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(x+27+i*8,y+18+(i%2)*2,4.3,0,6.3); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle=C.ink; ctx.font='bold 13px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(`${p.finds}/${CH1_FIND_IDS.length} finds`,x+56,y+25);

  ctx.save(); ctx.translate(x+143,y+21); ctx.rotate(-.08);
  ctx.fillStyle='#7ca59a'; ctx.strokeStyle=C.ink; ctx.lineWidth=1.3;
  ctx.beginPath(); ctx.arc(0,0,9,0,6.3); ctx.fill(); ctx.stroke();
  ctx.strokeStyle='#e9f0e7'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(-4,0); ctx.lineTo(-1,3); ctx.lineTo(5,-4); ctx.stroke();
  ctx.restore();
  ctx.fillStyle=C.ink; ctx.fillText(`${p.stamps}/${CH1_STAMP_IDS.length} moments`,x+159,y+25);

  if(p.reward){
    ctx.fillStyle='#70937e'; ctx.strokeStyle=C.ink; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.roundRect?ctx.roundRect(x+238,y+12,12,17,2):ctx.rect(x+238,y+12,12,17);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawHUD(G){
  ctx.save();
  ctx.textAlign='left';
  const bain = (G.chapter===2);
  const prologue=(G.chapter===1&&LV.theme!=='ferry');
  if(prologue) drawChapterOneCollectionHUD(G);
  /* keep everything out from under the notch / island */
  if(!prologue){
    ctx.save(); ctx.translate(SAFE.l,SAFE.t);
    inkPanel(14,14,bain?302:168,42,3);
    if(bain){
    /* one HUD for the whole Bainbridge adventure — it does not change
       between the beach, the spit and the forest */
    ctx.save(); ctx.translate(34,36);
    ctx.beginPath(); ctx.moveTo(-7.5,4.5); ctx.quadraticCurveTo(0,-9.5,7.5,4.5); ctx.closePath();
    ctx.fillStyle='#f3eddf'; ctx.fill(); ctx.strokeStyle=C.ink; ctx.lineWidth=1.6; ctx.stroke();
    ctx.lineWidth=0.9; ctx.globalAlpha=0.55;
    ctx.beginPath(); ctx.moveTo(0,4.5); ctx.lineTo(0,-5.6); ctx.stroke();
    ctx.restore();
    ctx.fillStyle=C.ink; ctx.font='20px "Iowan Old Style",Gelasio,Georgia,serif';
    ctx.fillText(String(G.shells),48,42);
    ctx.save(); ctx.translate(96,34);
    ctx.beginPath(); ctx.moveTo(-5.4,4.4); ctx.quadraticCurveTo(-6.6,-4,1,-6.4);
    ctx.quadraticCurveTo(6.4,-3,5.4,4.4); ctx.closePath();
    ctx.fillStyle='#a9cfc7'; ctx.fill(); ctx.strokeStyle=C.ink; ctx.lineWidth=1.5; ctx.stroke();
    ctx.restore();
    ctx.fillText(String(G.glass),110,42);
    ctx.save(); ctx.translate(158,34); ctx.scale(0.62,0.62);
    if(G.bread>0) drawBreadLocal(ctx);
    else { ctx.globalAlpha=0.28; drawBreadLocal(ctx); }
    ctx.restore();
    ctx.fillText(String(G.bread),176,42);
    ctx.save(); ctx.translate(222,34); hudSilver(ctx,G.silver>0?1:0.34); ctx.restore();
    ctx.fillText(G.silver+' / '+SILVER_TOTAL,238,42);
    } else {
    ctx.save(); ctx.translate(36,36);
    ctx.fillStyle=C.warm2; ctx.strokeStyle=C.ink; ctx.lineWidth=1.5;
    for(let i=0;i<3;i++){ ctx.save(); ctx.rotate(-0.3+i*0.3); ctx.beginPath(); ctx.rect(-2,-11,4,14); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    ctx.fillStyle=C.ink; ctx.font='20px "Iowan Old Style",Gelasio,Georgia,serif';
    ctx.fillText(String(G.snacks),52,42);
    ctx.save(); ctx.translate(112,34);
    inkEllipse(ctx,0,0,8,8,3,C.warm,C.ink,1.8);
    ctx.strokeStyle=C.ink; ctx.lineWidth=1.1; ctx.beginPath(); ctx.arc(0,0,4,0,6.3); ctx.stroke();
    ctx.restore();
    ctx.fillText(String(G.shinies),128,42);
    }
    ctx.restore();
  }

  if(G.objective){
    /* portrait: the objective drops below the counters instead of colliding */
    const objY=14+SAFE.t+((W<H||prologue)?52:0);
    ctx.textAlign='center';
    ctx.font='16px "Iowan Old Style",Gelasio,Georgia,serif';
    const w=Math.min(W-24,ctx.measureText(G.objective).width+34);
    inkPanel(W/2-w/2,objY,w,34,11,0.88);
    ctx.fillStyle=C.ink; ctx.fillText(G.objective,W/2,objY+22,w-20);
  }
  /* Title hierarchy: while the big episode card is on screen the bottom zone
     title is suppressed, and a zone whose name matches the card never doubles
     up with it. One location name at a time. */
  if(G.zoneT>0 && G.zoneName && !(G.cardT>0) && G.zoneName!==G.cardText){
    const a=clamp(G.zoneT,0,1)*clamp((3.2-G.zoneT)/0.6,0,1);
    ctx.save(); ctx.globalAlpha=a; ctx.textAlign='center';
    /* keep the title clear of the overlaid thumb buttons on phones */
    const ztY=H-56-SAFE.b-((padShown&&W<H)?130:0);
    ctx.fillStyle=C.ink; ctx.font='italic 30px "Iowan Old Style",Gelasio,Georgia,serif';
    ctx.fillText(G.zoneName,W/2,ztY);
    ctx.strokeStyle=C.ink; ctx.lineWidth=1.6; ctx.globalAlpha=a*0.6;
    const w=ctx.measureText(G.zoneName).width;
    inkLine(ctx,W/2-w/2,ztY+10,W/2+w/2,ztY+10,5,1.1);
    ctx.restore();
  }
  if(G.cardT>0 && G.cardText){
    /* the internal location card. The game keeps running underneath it —
       this is a place name, not a chapter break. */
    const T=3.0, t=G.cardT;
    const a=clamp(t/0.7,0,1)*clamp((T-t)/0.45,0,1);
    ctx.save(); ctx.globalAlpha=a*0.55; ctx.fillStyle=C.paper;
    ctx.fillRect(0,H*0.30,W,116); ctx.restore();
    ctx.save(); ctx.globalAlpha=a; ctx.textAlign='center'; ctx.fillStyle=C.ink;
    ctx.font='bold 46px "Iowan Old Style",Gelasio,Georgia,serif';
    ctx.fillText(G.cardText,W/2,H*0.30+64);
    ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.globalAlpha=a*0.6;
    const cw=ctx.measureText(G.cardText).width;
    inkLine(ctx,W/2-cw/2,H*0.30+82,W/2+cw/2,H*0.30+82,7,1.3);
    ctx.restore();
  }
  if(G.callT>0 && G.callText){
    /* the one shouted line in the game — bigger than incidental dialogue,
       kept clear of the HUD and clamped inside the frame on any screen */
    const a=clamp(G.callT/0.35,0,1)*clamp((G.callTMax-G.callT)/0.25,0,1);
    /* callX/callY are WORLD coordinates — put them on the screen before clamping,
       or the bubble pins itself to the right edge and the tail points at water */
    const sx=(G.callX-G.cam.x)*ZOOM, sy=(G.callY-G.cam.y)*ZOOM;
    ctx.save(); ctx.globalAlpha=a; ctx.textAlign='center';
    ctx.font='bold 40px "Iowan Old Style",Gelasio,Georgia,serif';
    const tw=ctx.measureText(G.callText).width;
    const bw=tw+58, bh=64;
    const bx=clamp(sx-bw/2, 16+SAFE.l, W-bw-16-SAFE.r);
    const by=clamp(sy-bh, 66+SAFE.t, H-bh-90-SAFE.b);
    inkPanel(bx,by,bw,bh,13,0.95);
    ctx.fillStyle=C.ink;
    ctx.fillText(G.callText,bx+bw/2,by+bh*0.68);
    /* the little tail pointing down at whoever is shouting */
    ctx.beginPath();
    ctx.moveTo(clamp(sx-9,bx+14,bx+bw-32),by+bh-2);
    ctx.lineTo(clamp(sx+9,bx+32,bx+bw-14),by+bh-2);
    ctx.lineTo(clamp(sx,bx+22,bx+bw-22),by+bh+15);
    ctx.closePath();
    ctx.fillStyle=C.paper; ctx.fill();
    ctx.strokeStyle=C.ink; ctx.lineWidth=2.4; ctx.stroke();
    ctx.restore();
  }
  if(G.bannerT>0){
    const a=clamp(G.bannerT/0.5,0,1);
    ctx.save(); ctx.globalAlpha=a; ctx.textAlign='center';
    ctx.font='italic 26px "Iowan Old Style",Gelasio,Georgia,serif';
    const w=ctx.measureText(G.bannerText).width+50;
    inkPanel(W/2-w/2,H*0.22,w,46,17,0.9*a);
    ctx.fillStyle=C.ink;
    ctx.fillText(G.bannerText,W/2,H*0.22+31);
    ctx.restore();
  }
  ctx.restore();
}

function drawPaper(){
  /* vignette first, then the paper grain multiplied over EVERYTHING —
     every layer has to sit in the paper, not on it */
  if(POST.vignette){
    const edge=(LV&&((LV.theme==='montlake')||(LV.theme==='waterfront')))?0.16:0.30;
    const v=ctx.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.95);
    v.addColorStop(0,'rgba(40,34,26,0)'); v.addColorStop(1,'rgba(40,34,26,'+edge+')');
    ctx.fillStyle=v; ctx.fillRect(0,0,W,H);
  }
  if(POST.paper){
    ctx.save();
    ctx.globalAlpha=0.5; ctx.fillStyle=paperPat; ctx.fillRect(0,0,W,H);
    const gt=gradeTint();                        // warm tint + palette drift in one fill
    ctx.globalAlpha=gt.a; ctx.fillStyle=gt.col; ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
}

function drawChapterCard(x,y,w,h,sel,title,sub,kind,t){
  ctx.save();
  if(sel){ ctx.translate(0,-5); }
  ctx.save(); ctx.globalAlpha=0.20; ctx.fillStyle=C.ink;
  inkRectPath(ctx,x+5,y+8,w,h,3,1.2,6); ctx.fill(); ctx.restore();
  inkRect(ctx,x,y,w,h,kind*17+3,C.paper,C.ink,sel?4:2.4,1.3,6);
  // little illustration
  ctx.save(); ctx.beginPath(); inkRectPath(ctx,x+10,y+10,w-20,h*0.52,7,1,4); ctx.clip();
  if(kind===0){
    const g2=ctx.createLinearGradient(0,y+10,0,y+10+h*0.52);
    g2.addColorStop(0,C.sky2); g2.addColorStop(1,C.sea);
    ctx.fillStyle=g2; ctx.fillRect(x+10,y+10,w-20,h*0.52);
    ctx.globalAlpha=0.72; ctx.drawImage(SKYLINE,x+8,y+8,w-16,h*0.5);
    ctx.globalAlpha=1; ctx.fillStyle=C.sea3; ctx.fillRect(x+10,y+10+h*0.40,w-20,h*0.13);
    ctx.fillStyle=C.paper2; ctx.strokeStyle=C.ink; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.roundRect? ctx.roundRect(x+w*0.34,y+10+h*0.33,w*0.34,h*0.10,3):ctx.rect(x+w*0.34,y+10+h*0.33,w*0.34,h*0.10);
    ctx.fill(); ctx.stroke();
    /* A tiny visual sentence: neighborhood dusk, then skyline and ferry. */
    ctx.fillStyle='#343a3a'; ctx.strokeStyle=C.ink; ctx.lineWidth=1.3;
    ctx.fillRect(x+w*0.08,y+10+h*0.26,w*0.22,h*0.15); ctx.strokeRect(x+w*0.08,y+10+h*0.26,w*0.22,h*0.15);
    ctx.beginPath(); ctx.moveTo(x+w*0.07,y+10+h*0.26); ctx.lineTo(x+w*0.19,y+10+h*0.18);
    ctx.lineTo(x+w*0.31,y+10+h*0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
    cityPumpkin(ctx,x+w*0.12,y+10+h*0.45,5,1,true);
    cityPumpkin(ctx,x+w*0.25,y+10+h*0.45,6,2,true);
  } else {
    /* Chapter Two: the island itself — Rainier, the grey house on its bank,
       the spit running out, and the big firs waiting at the far end */
    const g2=ctx.createLinearGradient(0,y+10,0,y+10+h*0.52);
    g2.addColorStop(0,'#a8bfd0'); g2.addColorStop(1,'#9db1b8');
    ctx.fillStyle=g2; ctx.fillRect(x+10,y+10,w-20,h*0.52);
    ctx.globalAlpha=0.55; ctx.drawImage(RAINIER,x+w*0.04,y+2,w*0.46,h*0.42);
    ctx.globalAlpha=1;
    ctx.fillStyle='#8fa6b0'; ctx.fillRect(x+10,y+10+h*0.34,w-20,h*0.16);
    ctx.fillStyle='#a8a294'; ctx.fillRect(x+10,y+10+h*0.46,w-20,h*0.08);
    // the grey house on its rip-rap
    ctx.fillStyle='#6f7370'; ctx.strokeStyle=C.ink; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.rect(x+w*0.30,y+10+h*0.22,w*0.26,h*0.15); ctx.fill(); ctx.stroke();
    ctx.fillStyle=C.warm;
    ctx.fillRect(x+w*0.335,y+10+h*0.26,w*0.055,h*0.055);
    ctx.fillRect(x+w*0.435,y+10+h*0.26,w*0.055,h*0.055);
    ctx.fillStyle='#5f5b53'; ctx.fillRect(x+w*0.29,y+10+h*0.37,w*0.28,h*0.035);
    // the firs at the right — Grand Forest waiting at the end of the journey
    for(let i=0;i<6;i++){
      const tx=x+w*0.62+i*w*0.065, th=h*(0.16+((i*3)%4)*0.035);
      inkFir(ctx,tx+th*0.36,y+10+h*0.46,th,i*19+3,
        {col:'#3f5039',col2:'#354532',w:th*0.32,inkAlpha:0.25,lw:0.7,bark:'#4a3f2e'});
    }
    // driftwood on the spit
    ctx.strokeStyle='#d8d2c1'; ctx.lineWidth=3; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(x+w*0.14,y+10+h*0.50); ctx.lineTo(x+w*0.26,y+10+h*0.485); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+w*0.60,y+10+h*0.505); ctx.lineTo(x+w*0.72,y+10+h*0.495); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle=C.ink; ctx.lineWidth=2; inkRectPath(ctx,x+10,y+10,w-20,h*0.52,7,1,4); ctx.stroke();
  ctx.textAlign='center'; ctx.fillStyle=C.ink;
  ctx.font='bold 17px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('Chapter '+['One','Two'][kind],x+w/2,y+h*0.68);
  ctx.font='bold 21px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(title,x+w/2,y+h*0.68+25);
  ctx.font='italic 13px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=0.72;
  const words=sub.split(' '); let line='', ln=0;
  for(let i=0;i<words.length;i++){
    const test=line?line+' '+words[i]:words[i];
    if(ctx.measureText(test).width>w-30 && line){
      ctx.fillText(line,x+w/2,y+h*0.68+46+ln*17); line=words[i]; ln++;
    } else line=test;
  }
  if(line) ctx.fillText(line,x+w/2,y+h*0.68+46+ln*17);
  ctx.globalAlpha=1;
  if(sel){
    ctx.strokeStyle=C.ink; ctx.lineWidth=2.2; ctx.globalAlpha=0.5+Math.sin(t*4)*0.3;
    inkRectPath(ctx,x-7,y-7,w+14,h+14,11,1.4,8); ctx.stroke(); ctx.globalAlpha=1;
  }
  ctx.restore();
}
/* the chapter cards lay themselves out for whatever screen this is:
   side by side on anything wide, stacked in portrait */
function menuCards(){
  const stacked = W<H;
  if(stacked){
    const cw=Math.min(W-72,352), chh=Math.min(226,(H-320)/2);
    const x=W/2-cw/2, y0=Math.max(SAFE.t+150,H*0.185);
    return [{x,y:y0,w:cw,h:chh},{x,y:y0+chh+30,w:cw,h:chh}];
  }
  const cw=346, chh=236, gap=(W-2*cw)/3;
  return [{x:gap,y:212,w:cw,h:chh},{x:gap*2+cw,y:212,w:cw,h:chh}];
}
function denMenuCard(cards){
  const stacked=W<H;
  if(stacked){
    const last=cards[1];
    return {x:last.x,y:last.y+last.h+24,w:last.w,h:64};
  }
  return {x:W/2-150,y:Math.min(H-SAFE.b-74,cards[0].y+cards[0].h+14),w:300,h:48};
}
function menuHit(px,py){
  const cards=menuCards();
  for(let i=0;i<cards.length;i++){ const c=cards[i];
    if(px>c.x-8&&px<c.x+c.w+8&&py>c.y-8&&py<c.y+c.h+8) return i; }
  const den=denMenuCard(cards);
  if(px>den.x-8&&px<den.x+den.w+8&&py>den.y-8&&py<den.y+den.h+8) return 2;
  return -1;
}
function drawMenu(G){
  const stacked = W<H;
  ctx.fillStyle=C.paper; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalAlpha=0.14;
  ctx.drawImage(SKYLINE,W/2-510,H-500,1020,354); ctx.restore();
  const ty0=Math.max(SAFE.t+40,stacked?H*0.06+40:96);
  ctx.save(); ctx.textAlign='center'; ctx.fillStyle=C.ink;
  ctx.font='bold 60px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('JIMOTHY',W/2,ty0);
  ctx.font='italic 19px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('the short-spine raccoon of Seattle',W/2,ty0+28);
  ctx.font='17px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=0.72;
  ctx.fillText('Choose an adventure, or visit the den',W/2,ty0+59);
  ctx.restore();
  const cards=menuCards();
  for(let i=0;i<cards.length;i++){
    const c=cards[i], d=CHAPTERS[i];
    drawChapterCard(c.x,c.y,c.w,c.h,G.menuSel===i,d.title,d.sub,i,G.time);
  }
  drawDenMenuCard(denMenuCard(cards),G.menuSel===2,G.time);
  ctx.save();
  if(stacked){ ctx.translate(W/2+126,ty0+88); ctx.scale(.62,.62); }
  else { ctx.translate(W-104,170); ctx.scale(.95,.95); }
  ctx.scale(-1,1);
  drawJimothy(ctx,{state:'idle',animT:G.time,facing:1,squash:1,stretch:1,chargeT:0,vx:0,vy:0,
    blink:(Math.sin(G.time*1.7)>0.985)?0.1:0,hasBag:false,hidden:false,invuln:0,wet:0});
  ctx.restore();
  ctx.save(); ctx.textAlign='center'; ctx.globalAlpha=0.62+Math.sin(G.time*3)*0.3;
  ctx.fillStyle=C.ink; ctx.font='16px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(Input.touch?'tap a chapter or the den':'\u2190 \u2192 to choose  \u00b7  SPACE to enter',
    W/2,H-14-SAFE.b-((padShown&&stacked)?120:0));
  ctx.restore();
}
function drawTitle(G){
  ctx.fillStyle=C.paper; ctx.fillRect(0,0,W,H);
  ctx.save();
  // soft sea band
  ctx.globalAlpha=0.5; ctx.fillStyle=C.sea; ctx.fillRect(0,H*0.68,W,H*0.32);
  ctx.globalAlpha=0.33; ctx.drawImage(SKYLINE,-40,H*0.68-320,980,340);
  ctx.restore();
  ctx.strokeStyle=C.ink; ctx.lineWidth=2.2; ctx.globalAlpha=0.6;
  inkLine(ctx,0,H*0.68,W,H*0.68,3,1.4); ctx.globalAlpha=1;

  ctx.save(); ctx.translate(W*0.5,H*0.30); ctx.textAlign='center';
  ctx.fillStyle=C.ink; ctx.font='bold 74px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('JIMOTHY',0,0);
  ctx.font='italic 21px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('the short-spine raccoon of Seattle',0,32);
  ctx.font='17px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=0.75;
  ctx.fillText('Chapter One  \u00b7  Montlake to the Bainbridge Ferry',0,62);
  ctx.restore();

  // Jimothy on the title
  ctx.save(); ctx.translate(W*0.5,H*0.68+2); ctx.scale(1.45,1.45);
  drawJimothy(ctx,{state:'idle',animT:G.time,facing:1,squash:1,stretch:1,chargeT:0,vx:0,vy:0,
                   blink:(Math.sin(G.time*1.7)>0.985)?0.1:0,hasBag:false,tailPhase:G.time,hidden:false,invuln:0,wet:0});
  ctx.restore();

  const pulse=0.65+Math.sin(G.time*3)*0.35;
  ctx.save(); ctx.textAlign='center'; ctx.globalAlpha=pulse;
  ctx.fillStyle=C.ink; ctx.font='20px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(Input.touch?'tap to begin':'press SPACE to begin',W/2,H-46);
  ctx.restore();

  ctx.save(); ctx.textAlign='left'; ctx.globalAlpha=0.8;
  ctx.fillStyle=C.ink; ctx.font='14px "Iowan Old Style",Gelasio,Georgia,serif';
  const help=['\u2190 \u2192   scurry','SPACE   hold to charge the Jimothy Hop','\u2193   loaf  \u00b7  run + \u2193   belly slide',
              'hang/swing: \u2190 \u2192 move or pump \u00b7 release HOP to launch'];
  help.forEach((l,i)=>ctx.fillText(l,26,H-118+i*20));
  ctx.restore();
}

function drawWin(G){
  const bain=(G.chapter===2);
  ctx.save();
  ctx.globalAlpha=0.86; ctx.fillStyle=C.paper; ctx.fillRect(0,0,W,H); ctx.restore();
  ctx.save(); ctx.textAlign='center'; ctx.fillStyle=C.ink;
  ctx.font='bold 44px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(bain?'All the way across the island.':'Jimothy is home.',W/2,H*0.24);
  ctx.font='italic 20px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(
    bain ? (G.silver>=SILVER_TOTAL ? 'A remarkably wealthy raccoon.'
                                   : (G.bread>0?'(bread, butter, and a long walk home)':'(he will be back for the bread)'))
         : (G.story>=3?'(fries and all)':'(the gull won this round)'), W/2,H*0.24+34);
  ctx.font='19px "Iowan Old Style",Gelasio,Georgia,serif';
  const mins=Math.floor(G.clock/60), secs=Math.floor(G.clock%60);
  const tstr=mins+'m '+(secs<10?'0':'')+secs+'s';
  const lines = bain ? [
    'silver dollars  \u00b7  '+G.silver+' / '+SILVER_TOTAL,
    'beach finds  \u00b7  '+(G.shells+G.glass),
    'apples eaten  \u00b7  '+(G.apples||0),
    'wildlife spotted  \u00b7  '+((G.seen||0)+(G.slugs||0)),
    'small mishaps  \u00b7  '+G.oops,
    'Bainbridge time  \u00b7  '+tstr
  ] : [
    'snacks recovered  \u00b7  '+G.snacks,
    'shiny things  \u00b7  '+G.shinies+' / '+LV.pickups.filter(k=>k.kind==='shiny').length,
    'small mishaps  \u00b7  '+G.oops,
    'Seattle journey  \u00b7  '+tstr
  ];
  lines.forEach((l,i)=>ctx.fillText(l,W/2,H*0.40+i*27));
  if(bain && G.silver>=SILVER_TOTAL){        // the medallion, for a complete set
    ctx.save(); ctx.translate(W*0.5-96,H*0.86); ctx.scale(2.4,2.4); hudSilver(ctx,1); ctx.restore();
  }
  ctx.save(); ctx.translate(W*0.5,H*0.86); ctx.scale(1.4,1.4);
  drawJimothy(ctx,{state:'eat',animT:G.time,facing:-1,squash:1,stretch:1,chargeT:0,vx:0,vy:0,
                   blink:0,hasBag:(G.chapter===1),hasBread:(G.chapter===2),hidden:false,invuln:0,wet:0});
  ctx.restore();
  ctx.globalAlpha=0.6+Math.sin(G.time*3)*0.3;
  ctx.font='17px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(
    G.chapter<2 ? (Input.touch?'tap to carry on to Bainbridge':'SPACE to carry on  \u00b7  \u2190 \u2192 for the chapter menu')
                : (Input.touch?'tap for the chapter menu':'press SPACE for the chapter menu'),
    W/2,H-24-SAFE.b-((padShown&&W<H)?120:0));
  ctx.restore();
}
