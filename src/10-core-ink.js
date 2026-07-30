/* ============================================================
   JIMOTHY — core: math, ink rendering, sprites, audio, input
   ============================================================ */
/* The picture is no longer a fixed 960x540 card: the logical canvas adopts
   the shape of whatever screen it is on and fills it completely. Landscape
   keeps the designed world-height and widens; portrait keeps a designed
   world-width and shows more sky. fit() recomputes all four. */
let W = 960, H = 540;
const ZOOM = 1.18;
let VW = W/ZOOM, VH = H/ZOOM;
/* safe-area insets in logical canvas units — the HUD keeps clear of the
   notch and the home indicator */
const SAFE = {t:0,r:0,b:0,l:0};
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
ctx.lineJoin = 'round'; ctx.lineCap = 'round';

const C = {
  paper:'#f2ead6', paper2:'#e8dec5', paperDk:'#dbd0b6',
  ink:'#2b2723', ink2:'#4f483f', ink3:'#7d7566',
  g1:'#d8cfbb', g2:'#b5ac98', g3:'#8d8574', g4:'#635c51',
  white:'#fbf7ec', warm:'#f2d59d', warm2:'#dfa964', rust:'#bd7d5c',
  sea:'#adbbbc', sea2:'#82969a', sea3:'#61767b', sea4:'#48595e',
  sky:'#e2e5df', sky2:'#cbd2cc', sky3:'#b3bdb9',
  teal:'#84a09a', berry:'#8e7189', moss:'#889a78', dusk:'#c9c0cf'
};

/* ---------- math ---------- */
const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const lerp=(a,b,t)=>a+(b-a)*t;
const sign=v=>v<0?-1:(v>0?1:0);
const rnd=(a,b)=>a+Math.random()*(b-a);
const rndi=(a,b)=>Math.floor(rnd(a,b+1));
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
function hash(n){ const x=Math.sin(n*127.1+11.7)*43758.5453; return (x-Math.floor(x))*2-1; }
function hash01(n){ const x=Math.sin(n*269.5+7.3)*43758.5453; return x-Math.floor(x); }
function rectHit(a,b){ return a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y; }
function within(x,y,r){ const t=r; return Math.abs(x-y)<t; }

/* ---------- hand-drawn ink helpers ---------- */
function inkLine(g,x1,y1,x2,y2,seed,amp){
  amp = amp===undefined?1.1:amp;
  const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||1;
  const nx=-dy/L, ny=dx/L, n=Math.max(2,Math.min(5,Math.round(L/26)));
  g.beginPath(); g.moveTo(x1,y1);
  for(let i=1;i<=n;i++){
    const t=i/n, o = i<n ? hash(seed+i*3.7)*amp : 0;
    g.lineTo(x1+dx*t+nx*o, y1+dy*t+ny*o);
  }
  g.stroke();
}
function inkRectPath(g,x,y,w,h,seed,amp,r){
  amp = amp===undefined?1.1:amp; r = r||0;
  const pts=[], per=[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]];
  for(let i=0;i<per.length;i++){
    pts.push([per[i][0]+hash(seed+i*2.3)*amp, per[i][1]+hash(seed+i*5.1+9)*amp]);
  }
  g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1], b=pts[i];
    const mx=(a[0]+b[0])/2+hash(seed+i*7.7)*amp*0.8, my=(a[1]+b[1])/2+hash(seed+i*3.3+4)*amp*0.8;
    g.quadraticCurveTo(mx,my,b[0],b[1]);
  }
  g.closePath();
}
function inkRect(g,x,y,w,h,seed,fill,stroke,lw,amp,r){
  inkRectPath(g,x,y,w,h,seed,amp,r);
  if(fill){ g.fillStyle=fill; g.fill(); }
  if(stroke){ g.strokeStyle=stroke; g.lineWidth=lw||2; g.stroke(); }
}
function inkEllipse(g,cx,cy,rx,ry,seed,fill,stroke,lw){
  g.beginPath();
  const n=14;
  for(let i=0;i<=n;i++){
    const a=i/n*Math.PI*2, w=1+hash(seed+i*1.9)*0.045;
    const px=cx+Math.cos(a)*rx*w, py=cy+Math.sin(a)*ry*w;
    if(i===0) g.moveTo(px,py); else g.lineTo(px,py);
  }
  g.closePath();
  if(fill){ g.fillStyle=fill; g.fill(); }
  if(stroke){ g.strokeStyle=stroke; g.lineWidth=lw||2; g.stroke(); }
}
function hatch(g,x,y,w,h,step,color,alpha,lw,dir){
  g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip();
  g.strokeStyle=color; g.globalAlpha=alpha; g.lineWidth=lw||1;
  const d = dir===undefined?1:dir;
  for(let i=-h;i<w+h;i+=step){
    g.beginPath(); g.moveTo(x+i,y+h); g.lineTo(x+i+h*d,y); g.stroke();
  }
  g.restore();
}
/* ---------- M1 ink kit: the background speaks the same language ---------- */
/* A conifer drawn the way the foreground props are drawn — wobbled spine,
   layered drooping bough-skirts, ragged under-edges — legible from ten
   pixels to three hundred. Depth is expressed with contrast and detail
   density, never by falling back to a triangle. */
function inkFir(g,x,base,hgt,seed,o){
  o=o||{};
  const hw0=(o.w!==undefined?o.w:hgt*0.30);
  const tiers=Math.max(3,Math.min(9,Math.round(hgt/26)+3));
  const al=(o.alpha===undefined?1:o.alpha)*g.globalAlpha;   // compose with ambient
  const c1=o.col||'#42553d', c2=o.col2||'#37472f';
  const lw=(o.lw===undefined?Math.min(1.2,0.5+hgt*0.004):o.lw);
  const detail=hgt>70;
  g.save(); g.globalAlpha=al;
  // the trunk, visible through the bottom skirts
  g.strokeStyle=o.bark||'#4c3f30'; g.lineCap='round';
  g.lineWidth=Math.max(1,hgt*0.022);
  inkLine(g,x+hash(seed)*1.5,base,x+hash(seed+3)*2.2,base-hgt*0.55,seed*1.7,Math.min(1.5,hgt*0.012));
  for(let i=0;i<tiers;i++){
    const u=i/(tiers-1);                        // 0 = leader, 1 = lowest skirt
    const ty=base-hgt*(0.96-u*0.78);
    const hwv=hw0*(0.14+u*0.86)*(1+hash(seed+i*7)*0.12);
    const sag=hgt*(0.05+u*0.055);
    const j1=hash(seed+i*3)*hwv*0.14, j2=hash(seed+i*5)*hwv*0.14;
    g.beginPath();
    g.moveTo(x+hash(seed+i)*2, ty-hgt*0.025);
    g.quadraticCurveTo(x+hwv*0.55, ty+sag*0.30, x+hwv+j1, ty+sag);        // right tip
    g.quadraticCurveTo(x+hwv*0.62, ty+sag*0.60, x+hwv*0.46, ty+sag*0.92); // ragged under-edge
    g.quadraticCurveTo(x+hwv*0.24, ty+sag*0.62, x+hash(seed+i*11)*2, ty+sag*0.98);
    g.quadraticCurveTo(x-hwv*0.24, ty+sag*0.62, x-hwv*0.46, ty+sag*0.92);
    g.quadraticCurveTo(x-hwv*0.62, ty+sag*0.60, x-hwv-j2, ty+sag);        // left tip
    g.quadraticCurveTo(x-hwv*0.55, ty+sag*0.30, x+hash(seed+i)*2, ty-hgt*0.025);
    g.closePath();
    g.fillStyle=(i%2)?c1:c2; g.fill();
    if(lw>0){
      g.strokeStyle=o.ink||C.ink; g.lineWidth=lw;
      g.globalAlpha=al*(o.inkAlpha===undefined?0.34:o.inkAlpha); g.stroke(); g.globalAlpha=al;
    }
    // needle ticks along the under-edge of the bigger skirts
    if(detail && u>0.3){
      g.strokeStyle=(i%2)?c2:c1; g.lineWidth=Math.max(0.8,hgt*0.006);
      g.globalAlpha=al*0.7;
      for(let k=0;k<4;k++){
        const q=0.25+k*0.18, px=x+(k%2?1:-1)*hwv*q, py=ty+sag*(0.55+hash01(seed+i*13+k)*0.4);
        g.beginPath(); g.moveTo(px,py);
        g.lineTo(px+hash(seed+i+k*5)*3, py+hgt*0.018+hash01(seed+k*3)*hgt*0.012);
        g.stroke();
      }
      g.globalAlpha=al;
    }
  }
  g.restore();
}
/* the sky/wall tonal overlay: a big cached sheet of paper-tone hatching and
   soft blotches so no band is ever a flat digital fill. Screen-space, like
   the paper grain it works with. Rebuilt when the canvas changes size. */
let _skyTex=null, _skyTexKey='';
function skyTex(){
  const key=W+'x'+H;
  if(_skyTex && _skyTexKey===key) return _skyTex;
  const s=document.createElement('canvas'); s.width=W; s.height=H;
  const g=s.getContext('2d'); g.lineCap='round';
  // sparse diagonal hatching, hand-spaced
  g.strokeStyle='#8a8066'; g.lineWidth=1;
  for(let x=-H;x<W+H;x+=26+((x*7)%9)){
    g.globalAlpha=0.028+hash01(x*0.37)*0.022;
    g.beginPath(); g.moveTo(x,H); g.lineTo(x+H*0.7,0); g.stroke();
  }
  // a few broad soft tonal blotches, like uneven wash
  for(let i=0;i<8;i++){
    g.globalAlpha=0.022+hash01(i*3.1)*0.02;
    g.fillStyle=(i%2)?'#7d7566':'#b3a98f';
    g.beginPath();
    g.ellipse(hash01(i*1.7)*W, hash01(i*2.9)*H, W*(0.12+hash01(i*5.3)*0.16), H*(0.07+hash01(i*7.7)*0.08), hash(i)*0.7, 0, 6.3);
    g.fill();
  }
  // faint long horizontal strokes — the hand levelling the wash
  g.strokeStyle='#7d7566';
  for(let i=0;i<10;i++){
    const y=hash01(i*4.3)*H;
    g.globalAlpha=0.02+hash01(i*1.9)*0.018; g.lineWidth=2+hash01(i)*3;
    g.beginPath(); g.moveTo(-10,y); g.quadraticCurveTo(W/2,y+hash(i*2.7)*6,W+10,y+hash(i*3.3)*4); g.stroke();
  }
  _skyTex=s; _skyTexKey=key;
  return s;
}
/* line boil — hero linework re-seeds its wobble a few times a second.
   Backgrounds and cached sprites never boil. */
function BOIL(){ return (Math.floor((typeof G!=='undefined'?G.time:0)*7)%6)*131; }
/* adaptive quality: if a device truly cannot hold the frame budget, the
   soft washes go first and the ink stays. Set by the main loop. */
let LOWQ=false;
/* paper texture, generated once */
const paperTex = (function(){
  const s=document.createElement('canvas'); s.width=s.height=200;
  const g=s.getContext('2d'); const id=g.createImageData(200,200); const d=id.data;
  for(let i=0;i<d.length;i+=4){
    const v=Math.random(); const a=v<0.965?0:(v-0.965)*3400;
    d[i]=90;d[i+1]=80;d[i+2]=66;d[i+3]=Math.min(46,a);
  }
  g.putImageData(id,0,0);
  g.globalAlpha=0.05; g.fillStyle='#8a7f66';
  for(let i=0;i<70;i++){ g.beginPath(); g.arc(Math.random()*200,Math.random()*200,Math.random()*22+4,0,7); g.fill(); }
  return s;
})();
const paperPat = ctx.createPattern(paperTex,'repeat');

/* ---------- sprite cache ---------- */
const PADX=16, PADT=18, PADB=32;
/* Some props deliberately draw outside their own box — driftwood spilling past
   the heap, an apple bough reaching sideways, the tractor's loader arm. Those
   get their own generous margin so the sprite canvas never slices them off. */
const PROP_PAD = {
  logtangle:{x:145,t:110,b:40}, driftpile:{x:60,t:50,b:34},
  tractor:{x:80,t:90,b:40},     appletree:{x:70,t:60,b:34},
  bramble:{x:50,t:50,b:34},     eaglesnag:{x:90,t:70,b:40},
  greenhouse:{x:60,t:70,b:40},  extstair:{x:40,t:44,b:36},
  tidedebris:{x:50,t:40,b:34},  kelppile:{x:50,t:40,b:34},
  bullkelp:{x:60,t:40,b:34},    heron:{x:40,t:50,b:34},
  /* the wide foliage pieces used to slice their own branches off at the
     sprite edge — every one now gets margin to finish its limbs */
  giantfir:{x:175,t:70,b:40},   canopy:{x:155,t:70,b:40},
  firwall:{x:175,t:60,b:40},    frogrock:{x:60,t:40,b:36},
  rockbank:{x:85,t:40,b:36},    ramp_deck:{x:40,t:64,b:36},
  hidebox:{x:30,t:22,b:32}
};
/* The dead eagle tree's branch layout, shared between the artwork and the
   level files: [height up the trunk, side, length]. snagLimb() returns a
   point q of the way along limb i, in the prop's own coordinates, so an
   eagle can be perched exactly on a branch that actually exists. */
const SNAG_LIMBS=[[0.30,-1,0.34],[0.42,1,0.30],[0.52,-1,0.26],
                  [0.60,1,0.22],[0.70,-1,0.19],[0.78,1,0.16],[0.88,-1,0.12]];
function snagLimb(w,h,i,q){
  const L=SNAG_LIMBS[i], t=L[0], dir=L[1], len=L[2];
  const x0=w*0.46, y0=h*(1-t);
  const x1=x0+dir*w*0.62, y1=y0-h*len*0.62;
  return [x0+(x1-x0)*q, y0+(y1-y0)*q*(1.45-q*0.45)];
}
const spriteCache = new Map();
function sprite(type,w,h,seed){
  w=Math.round(w); h=Math.round(h); const s=(seed|0)&3;
  const key=type+'|'+w+'|'+h+'|'+s;
  let sp=spriteCache.get(key);
  if(!sp){
    const pd=PROP_PAD[type], px=pd?pd.x:PADX, pt=pd?pd.t:PADT, pb=pd?pd.b:PADB;
    const cvs=document.createElement('canvas');
    cvs.width=w+px*2; cvs.height=h+pt+pb;
    const g=cvs.getContext('2d');
    g.lineJoin='round'; g.lineCap='round';
    g.translate(px,pt);
    try{ makeProp(g,type,w,h,s*97+13); }catch(e){ }
    sp={cvs:cvs,ox:px,oy:pt};
    spriteCache.set(key,sp);
    if(spriteCache.size>420){ const k=spriteCache.keys().next().value; spriteCache.delete(k); }
  }
  return sp;
}
function drawSprite(type,x,y,w,h,seed){
  const sp=sprite(type,w,h,seed);
  ctx.drawImage(sp.cvs, Math.round(x)-sp.ox, Math.round(y)-sp.oy);
}

/* ---------- prop / solid artwork ---------- */
function makeProp(g,type,w,h,sd){
  const I=C.ink, lw=2.1;
  switch(type){

  case 'crate': {
    inkRect(g,0,0,w,h,sd,C.g1,I,lw,1.2,2);
    g.strokeStyle=I; g.lineWidth=1.5;
    inkLine(g,3,4,w-3,h-4,sd+3,1.3); inkLine(g,w-3,4,3,h-4,sd+8,1.3);
    inkLine(g,0,6,w,6,sd+12,1); inkLine(g,0,h-6,w,h-6,sd+16,1);
    hatch(g,2,h*0.55,w-4,h*0.45,7,I,0.17,1);
    break; }

  case 'crate2': {
    inkRect(g,0,0,w,h,sd,C.paper2,I,lw,1.2,2);
    g.strokeStyle=I; g.lineWidth=1.4;
    inkLine(g,0,h*0.4,w,h*0.4,sd+3,1);
    hatch(g,2,2,w-4,h-4,9,I,0.12,1);
    break; }

  case 'hidebox': {
    // open cardboard box (drawn in front of Jimothy)
    inkRect(g,0,0,w,h,sd,C.g1,I,lw,1.3,2);
    g.strokeStyle=I; g.lineWidth=1.5;
    inkLine(g,0,7,w,7,sd+2,1.2);
    hatch(g,2,h*0.4,w-4,h*0.6,8,I,0.16,1);
    // flap
    g.save(); g.translate(w-4,4); g.rotate(-0.5);
    inkRect(g,0,0,20,7,sd+21,C.paper2,I,1.7,1,1); g.restore();
    g.save(); g.translate(4,4); g.rotate(0.5+Math.PI);
    inkRect(g,0,0,20,7,sd+31,C.paper2,I,1.7,1,1); g.restore();
    break; }

  case 'trashcan': {
    const t=w*0.1;
    inkRect(g,t,6,w-t*2,h-6,sd,C.g2,I,lw,1.2,3);
    hatch(g,t+2,h*0.4,w-t*2-4,h*0.6,7,I,0.2,1);
    g.strokeStyle=I; g.lineWidth=1.4;
    for(let i=1;i<4;i++) inkLine(g,t+2,6+ (h-8)*i/4, w-t-2, 6+(h-8)*i/4, sd+i*4,0.9);
    inkEllipse(g,w/2,6,w/2,5,sd+9,C.g1,I,2);
    inkEllipse(g,w/2,3,4,3,sd+13,C.paper2,I,1.6);
    break; }

  case 'car': {
    const roof=h*0.42;
    // cabin
    g.beginPath(); g.moveTo(w*0.20,roof);
    g.quadraticCurveTo(w*0.34,2,w*0.52,2); g.quadraticCurveTo(w*0.70,2,w*0.80,roof);
    g.closePath(); g.fillStyle=C.g2; g.fill(); g.strokeStyle=I; g.lineWidth=lw; g.stroke();
    // windows
    g.save(); g.globalAlpha=0.85;
    inkRect(g,w*0.26,roof-h*0.26,w*0.20,h*0.24,sd+4,C.sky,I,1.5,0.8,2);
    inkRect(g,w*0.52,roof-h*0.26,w*0.20,h*0.24,sd+7,C.sky,I,1.5,0.8,2); g.restore();
    // body
    inkRect(g,0,roof,w,h-roof,sd,C.g1,I,lw,1.2,5);
    hatch(g,2,roof+h*0.22,w-4,h-roof-h*0.2,8,I,0.16,1);
    // lights + handle
    inkEllipse(g,w-6,roof+h*0.20,4,3.4,sd+11,C.warm,I,1.4);
    inkEllipse(g,6,roof+h*0.20,4,3.4,sd+15,C.paper2,I,1.4);
    g.strokeStyle=I; g.lineWidth=1.5; inkLine(g,w*0.42,roof+h*0.26,w*0.52,roof+h*0.26,sd+19,0.6);
    // wheels reach the ground below the collision box
    const wy=h+13, wr=13;
    for(const wx of [w*0.22,w*0.78]){
      inkEllipse(g,wx,wy,wr,wr,sd+wx,C.ink2,I,2);
      inkEllipse(g,wx,wy,wr*0.44,wr*0.44,sd+wx+3,C.paper2,I,1.4);
    }
    break; }

  case 'truck': {
    inkRect(g,0,0,w*0.62,h,sd,C.g1,I,lw,1.3,4);
    hatch(g,2,h*0.4,w*0.6,h*0.6,8,I,0.15,1);
    const nose=w*0.62;
    inkRect(g,nose,h*0.30,w-nose,h*0.70,sd+5,C.g2,I,lw,1.2,4);
    inkRect(g,nose+3,h*0.36,(w-nose)*0.66,h*0.26,sd+9,C.sky,I,1.5,0.8,2);
    g.strokeStyle=I; g.lineWidth=1.4;
    inkLine(g,4,h*0.22,w*0.60,h*0.22,sd+13,1);
    const wy=h+13,wr=13;
    for(const wx of [w*0.16,w*0.46,w*0.82]){
      inkEllipse(g,wx,wy,wr,wr,sd+wx,C.ink2,I,2);
      inkEllipse(g,wx,wy,wr*0.42,wr*0.42,sd+wx+2,C.paper2,I,1.4);
    }
    break; }

  case 'bench': {
    inkRect(g,0,0,w,h*0.42,sd,C.g1,I,lw,1.2,3);
    g.strokeStyle=I; g.lineWidth=1.3;
    inkLine(g,2,h*0.20,w-2,h*0.20,sd+3,0.8);
    for(const lx of [w*0.12,w*0.88]){
      inkRect(g,lx-4,h*0.42,8,h*0.58,sd+lx,C.g2,I,1.8,0.9,1);
    }
    hatch(g,0,h*0.42,w,h*0.5,9,I,0.1,1);
    break; }

  case 'boothback': {
    inkRect(g,0,0,w,h,sd,C.rust,I,lw,1.2,5);
    g.globalAlpha=0.35; hatch(g,2,2,w-4,h-4,7,I,0.4,1); g.globalAlpha=1;
    g.strokeStyle=I; g.lineWidth=1.3;
    for(let i=1;i<3;i++) inkLine(g,w*i/3,3,w*i/3,h-3,sd+i*5,0.9);
    break; }

  case 'table': {
    inkRect(g,0,0,w,h*0.30,sd,C.paper2,I,lw,1.2,3);
    inkRect(g,w*0.42,h*0.30,w*0.16,h*0.70,sd+4,C.g2,I,1.8,0.9,1);
    inkRect(g,w*0.22,h*0.92,w*0.56,h*0.10,sd+8,C.g2,I,1.6,0.9,1);
    break; }

  case 'counter': {
    inkRect(g,0,0,w,h,sd,C.g1,I,lw,1.2,3);
    inkRect(g,0,0,w,7,sd+3,C.paper2,I,1.7,1,2);
    hatch(g,2,10,w-4,h-12,10,I,0.13,1);
    g.strokeStyle=I; g.lineWidth=1.3;
    for(let i=1;i<Math.max(2,Math.round(w/44));i++) inkLine(g,w*i/Math.round(w/44),10,w*i/Math.round(w/44),h-3,sd+i*4,0.9);
    break; }

  case 'vending': {
    inkRect(g,0,0,w,h,sd,C.g2,I,lw,1.2,3);
    inkRect(g,4,5,w*0.62,h*0.66,sd+4,C.sky,I,1.7,0.9,2);
    g.strokeStyle=I; g.lineWidth=1.2;
    for(let r=0;r<3;r++) inkLine(g,5,5+(h*0.66)*(r+1)/3,4+w*0.62,5+(h*0.66)*(r+1)/3,sd+r*3,0.7);
    for(let r=0;r<3;r++) for(let cc=0;cc<3;cc++){
      inkEllipse(g,9+cc*(w*0.62-10)/2.6,11+r*(h*0.62)/3,4,4,sd+r*7+cc,pick2(sd+r+cc),I,1.2);
    }
    inkRect(g,w*0.70,h*0.12,w*0.24,h*0.30,sd+21,C.paper2,I,1.6,0.9,2);
    break; }

  case 'pipe': {
    inkRect(g,0,0,w,h,sd,C.g2,I,lw,1,h/2);
    g.strokeStyle=I; g.lineWidth=1.2; g.globalAlpha=0.5;
    inkLine(g,3,h*0.32,w-3,h*0.32,sd+3,0.7); g.globalAlpha=1;
    for(let i=0;i<=Math.round(w/70);i++){
      const x=6+i*(w-12)/Math.max(1,Math.round(w/70));
      inkRect(g,x-3,-2,6,h+4,sd+i*5,C.g1,I,1.5,0.7,2);
    }
    break; }

  case 'rope': {
    g.strokeStyle=C.g3; g.lineWidth=h; g.lineCap='round';
    g.beginPath(); g.moveTo(2,h/2); g.lineTo(w-2,h/2); g.stroke();
    g.strokeStyle=I; g.lineWidth=1.6;
    inkLine(g,0,0,w,0,sd,0.8); inkLine(g,0,h,w,h,sd+5,0.8);
    g.lineWidth=1.1; g.globalAlpha=0.6;
    for(let x=2;x<w-2;x+=7){ g.beginPath(); g.moveTo(x,h); g.lineTo(x+5,0); g.stroke(); }
    g.globalAlpha=1;
    break; }

  case 'railing': {
    /* ferry railings are sea-green over white steel — ink underlay,
       green paint over */
    const GRN='#3f7259';
    g.strokeStyle=I; g.lineWidth=3.2; inkLine(g,0,3,w,3,sd,1.1);
    g.strokeStyle=GRN; g.lineWidth=1.9; inkLine(g,0,3,w,3,sd,1.1);
    g.globalAlpha=0.85;
    g.strokeStyle=I; g.lineWidth=2.2; inkLine(g,0,h*0.5,w,h*0.5,sd+4,1);
    g.strokeStyle=GRN; g.lineWidth=1.1; inkLine(g,0,h*0.5,w,h*0.5,sd+4,1);
    g.globalAlpha=1;
    for(let x=4;x<w;x+=Math.max(24,w/Math.round(w/34))){
      g.strokeStyle=I; g.lineWidth=2.6; inkLine(g,x,2,x,h,sd+x,0.7);
      g.strokeStyle=GRN; g.lineWidth=1.3; inkLine(g,x,2,x,h,sd+x,0.7);
    }
    break; }

  case 'bollard': {
    inkRect(g,0,4,w,h-4,sd,C.g2,I,lw,1,4);
    inkEllipse(g,w/2,5,w/2,4,sd+4,C.g1,I,1.8);
    hatch(g,1,h*0.4,w-2,h*0.6,6,I,0.18,1);
    break; }

  case 'pillar': {
    inkRect(g,0,0,w,h,sd,C.g1,I,lw,1.1,2);
    hatch(g,2,2,w-4,h-4,10,I,0.12,1);
    inkRect(g,-3,0,w+6,10,sd+6,C.g2,I,1.8,0.9,2);
    inkRect(g,-3,h-10,w+6,10,sd+9,C.g2,I,1.8,0.9,2);
    break; }

  case 'beam': {   // low overhead structure you must slide under
    inkRect(g,0,0,w,h,sd,C.g2,I,lw,1.2,2);
    hatch(g,2,2,w-4,h-4,11,I,0.14,1);
    g.strokeStyle=I; g.lineWidth=1.5;
    inkLine(g,0,h-7,w,h-7,sd+3,1);
    for(let i=0;i<Math.round(w/50)+1;i++){ const x=8+i*(w-16)/Math.max(1,Math.round(w/50));
      inkEllipse(g,x,h-3.5,2.4,2.4,sd+i*3,C.g1,I,1.2); }
    break; }

  case 'awning': {  // ticket booth roof / canopy
    inkRect(g,0,0,w,h,sd,C.paper2,I,lw,1.2,2);
    const n=Math.max(3,Math.round(w/26));
    for(let i=0;i<n;i++){
      if(i%2) { g.save(); inkRectPath(g,i*w/n,0,w/n,h,sd+i*3,1,0); g.fillStyle=C.rust; g.globalAlpha=.55; g.fill(); g.restore(); }
    }
    g.strokeStyle=I; g.lineWidth=1.8; inkLine(g,0,h,w,h,sd+7,1.1);
    break; }

  case 'stairs': {
    const n=Math.max(2,Math.round(h/12));
    for(let i=0;i<n;i++){
      const sw=w*(i+1)/n;
      inkRect(g,0,h-(i+1)*h/n,sw,h/n,sd+i*4,i%2?C.g1:C.paper2,I,1.7,0.9,1);
    }
    break; }

  case 'lifering': {
    inkEllipse(g,w/2,h/2,w/2,h/2,sd,C.paper2,I,2.2);
    inkEllipse(g,w/2,h/2,w/4.4,h/4.4,sd+4,'rgba(0,0,0,0)',I,1.9);
    g.save(); inkRectPath(g,w*0.12,h*0.1,w*0.24,h*0.3,sd+8,0.9,0); g.fillStyle=C.rust; g.globalAlpha=0.7; g.fill(); g.restore();
    g.save(); inkRectPath(g,w*0.64,h*0.6,w*0.24,h*0.3,sd+11,0.9,0); g.fillStyle=C.rust; g.globalAlpha=0.7; g.fill(); g.restore();
    break; }

  case 'coil': {
    for(let i=0;i<4;i++){
      inkEllipse(g,w/2,h-4-i*3.2,w/2-i*2.6,h*0.26-i*1.2,sd+i*5,'rgba(0,0,0,0)',C.g3,2.4);
      inkEllipse(g,w/2,h-4-i*3.2,w/2-i*2.6,h*0.26-i*1.2,sd+i*5+1,'rgba(0,0,0,0)',I,1.2);
    }
    break; }

  case 'mast': {
    inkRect(g,w*0.34,0,w*0.32,h,sd,C.g1,I,lw,1,2);
    hatch(g,w*0.34,0,w*0.32,h,9,I,0.14,1);
    inkRect(g,0,h*0.06,w,7,sd+5,C.g2,I,1.9,0.9,2);
    g.strokeStyle=I; g.lineWidth=1.4;
    inkLine(g,w*0.5,h*0.09,w*0.06,h*0.42,sd+9,1.1);
    inkLine(g,w*0.5,h*0.09,w*0.94,h*0.42,sd+12,1.1);
    break; }

  case 'signpost': {
    inkRect(g,w*0.44,h*0.30,w*0.12,h*0.70,sd,C.g2,I,1.9,0.8,1);
    inkRect(g,0,0,w,h*0.34,sd+4,C.paper,I,2.2,1.1,2);
    break; }

  case 'luggage': {
    inkRect(g,0,4,w,h-4,sd,pick2(sd),I,lw,1.1,3);
    g.strokeStyle=I; g.lineWidth=1.4;
    inkLine(g,0,h*0.42,w,h*0.42,sd+3,0.9);
    inkRect(g,w*0.34,0,w*0.32,5,sd+7,'rgba(0,0,0,0)',I,1.7,0.7,2);
    hatch(g,2,h*0.5,w-4,h*0.5,8,I,0.13,1);
    break; }

  case 'barrel': {
    inkRect(g,0,0,w,h,sd,C.g2,I,lw,1.1,5);
    g.strokeStyle=I; g.lineWidth=1.6;
    inkLine(g,0,h*0.24,w,h*0.24,sd+3,0.8); inkLine(g,0,h*0.76,w,h*0.76,sd+6,0.8);
    hatch(g,2,2,w-4,h-4,9,I,0.12,1);
    break; }

  case 'cone': {
    g.beginPath(); g.moveTo(w/2,0); g.lineTo(w*0.88,h-5); g.lineTo(w*0.12,h-5); g.closePath();
    g.fillStyle=C.rust; g.globalAlpha=0.75; g.fill(); g.globalAlpha=1; g.strokeStyle=I; g.lineWidth=lw; g.stroke();
    inkRect(g,0,h-5,w,5,sd,C.g1,I,1.7,0.7,1);
    g.strokeStyle=C.paper; g.lineWidth=3; g.globalAlpha=.8;
    g.beginPath(); g.moveTo(w*0.26,h*0.5); g.lineTo(w*0.74,h*0.5); g.stroke(); g.globalAlpha=1;
    break; }

  case 'vent': {
    inkRect(g,0,0,w,h,sd,C.g2,I,lw,1,2);
    g.strokeStyle=I; g.lineWidth=1.5;
    for(let i=1;i<5;i++) inkLine(g,3,h*i/5,w-3,h*i/5,sd+i*3,0.7);
    break; }

  case 'lantern': {
    inkRect(g,w*0.42,h*0.34,w*0.16,h*0.66,sd,C.g3,I,1.8,0.8,1);
    g.save(); g.globalAlpha=0.5;
    inkEllipse(g,w/2,h*0.2,w*0.62,h*0.24,sd+3,C.warm,null,0); g.restore();
    inkRect(g,w*0.24,h*0.06,w*0.52,h*0.26,sd+6,C.warm,I,2,0.9,2);
    break; }

  case 'tree': { // madrona-ish, loose storybook canopy
    g.strokeStyle=I; g.lineWidth=4; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.5,h); g.quadraticCurveTo(w*0.44,h*0.6,w*0.52,h*0.4); g.stroke();
    g.lineWidth=2.4;
    g.beginPath(); g.moveTo(w*0.5,h*0.62); g.quadraticCurveTo(w*0.34,h*0.5,w*0.28,h*0.36); g.stroke();
    g.beginPath(); g.moveTo(w*0.51,h*0.55); g.quadraticCurveTo(w*0.68,h*0.45,w*0.74,h*0.32); g.stroke();
    for(let i=0;i<7;i++){
      const a=i/7*Math.PI*2, rx=w*0.36*(0.5+hash01(sd+i)*0.6);
      inkEllipse(g,w*0.5+Math.cos(a)*w*0.22, h*0.30+Math.sin(a)*h*0.16, rx*0.7, rx*0.55, sd+i*7, C.moss, I, 1.8);
    }
    break; }

  case 'fir': {
    /* one full fir at play-band scale — full ink treatment */
    inkFir(g,w/2,h,h*0.98,sd,
      {col:'#4c6242',col2:'#3d5136',w:w*0.46,alpha:1,inkAlpha:0.45,lw:1.3,bark:'#4a3c2c'});
    g.save(); g.globalAlpha=0.16; g.fillStyle=C.ink;
    g.beginPath(); g.ellipse(w/2,h+2,w*0.42,5,0,0,6.3); g.fill(); g.restore();
    break; }

  case 'shrub': {
    for(let i=0;i<5;i++){
      inkEllipse(g,w*(0.2+i*0.15), h*(0.5+hash01(sd+i)*0.25), w*0.22, h*0.42, sd+i*4, C.moss, I, 1.7);
    }
    break; }

  case 'terminal': {
    inkRect(g,0,h*0.22,w,h*0.78,sd,C.paper2,I,2.2,1.3,2);
    g.beginPath(); g.moveTo(-6,h*0.22); g.lineTo(w*0.5,0); g.lineTo(w+6,h*0.22); g.closePath();
    g.fillStyle=C.g2; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    const n=Math.max(2,Math.round(w/64));
    for(let i=0;i<n;i++){
      inkRect(g,w*(i+0.32)/n,h*0.38,w*0.4/n,h*0.28,sd+i*5,C.warm,I,1.7,0.9,2);
    }
    hatch(g,0,h*0.7,w,h*0.3,12,I,0.1,1);
    break; }

  case 'shed': {
    inkRect(g,0,h*0.26,w,h*0.74,sd,C.g1,I,2.1,1.2,2);
    g.beginPath(); g.moveTo(-5,h*0.28); g.lineTo(w*0.5,0); g.lineTo(w+5,h*0.28); g.closePath();
    g.fillStyle=C.g3; g.fill(); g.strokeStyle=I; g.lineWidth=2.1; g.stroke();
    inkRect(g,w*0.36,h*0.46,w*0.28,h*0.32,sd+6,C.warm,I,1.7,0.9,2);
    break; }

  case 'window': {
    inkRect(g,0,0,w,h,sd,'rgba(0,0,0,0)',I,2.6,1.2,3);
    g.strokeStyle=I; g.lineWidth=1.6; inkLine(g,w/2,2,w/2,h-2,sd+4,0.8);
    break; }

  case 'arch': {
    inkRect(g,0,0,w,h*0.22,sd,C.g2,I,2.3,1.2,2);
    hatch(g,2,2,w-4,h*0.22-4,10,I,0.14,1);
    inkRect(g,0,h*0.22,w*0.13,h*0.78,sd+4,C.g1,I,2.1,1.1,2);
    inkRect(g,w*0.87,h*0.22,w*0.13,h*0.78,sd+8,C.g1,I,2.1,1.1,2);
    inkRect(g,w*0.18,h*0.05,w*0.64,h*0.13,sd+12,C.paper,I,2,1,2);
    for(let i=0;i<3;i++) inkEllipse(g,w*(0.3+i*0.2),h*0.30,4,4,sd+i*5,C.warm,I,1.5);
    break; }

  case 'pipe_ceil': {
    inkRect(g,0,0,w,h,sd,C.g3,I,1.8,0.9,h/2);
    g.strokeStyle=I; g.lineWidth=1.2; g.globalAlpha=0.55;
    inkLine(g,2,h*0.3,w-2,h*0.3,sd+3,0.6); g.globalAlpha=1;
    break; }

  case 'tableleg': {
    inkRect(g,w*0.3,0,w*0.4,h,sd,C.g2,I,1.8,0.8,1);
    inkRect(g,0,h-6,w,6,sd+3,C.g2,I,1.6,0.8,1);
    break; }

  case 'pot': {
    inkRect(g,0,h*0.24,w,h*0.76,sd,C.g3,I,2.1,1.1,4);
    inkEllipse(g,w/2,h*0.24,w/2,5,sd+4,C.g1,I,1.9);
    g.strokeStyle=I; g.lineWidth=1.7;
    g.beginPath(); g.arc(-1,h*0.5,4,-1.2,1.2); g.stroke();
    g.beginPath(); g.arc(w+1,h*0.5,4,2.0,4.3); g.stroke();
    g.save(); g.globalAlpha=0.45; g.strokeStyle=C.white; g.lineWidth=2.4;
    for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(w*(0.3+i*0.2),h*0.18);
      g.quadraticCurveTo(w*(0.24+i*0.2),h*0.02,w*(0.34+i*0.2),-h*0.16); g.stroke(); }
    g.restore();
    break; }

  case 'door': {
    inkRect(g,0,0,w,h,sd,C.g2,I,2.4,1.2,3);
    inkRect(g,5,6,w-10,h*0.46,sd+4,C.warm,I,2,1,3);
    g.save(); g.globalAlpha=0.4; g.fillStyle=C.warm; g.fillRect(-8,4,w+16,h*0.55); g.restore();
    inkEllipse(g,w-11,h*0.62,3.4,3.4,sd+9,C.g1,I,1.6);
    break; }

  case 'bench_deco': {
    inkRect(g,0,0,w,h*0.34,sd,C.g1,I,1.9,1,2);
    inkRect(g,w*0.1,h*0.34,5,h*0.66,sd+3,C.g2,I,1.6,0.8,1);
    inkRect(g,w*0.8,h*0.34,5,h*0.66,sd+6,C.g2,I,1.6,0.8,1);
    break; }

  /* ---------------- Point Monroe beach ---------------- */
  case 'driftlog': {   // bleached log, split ends, worn grain
    const r=Math.min(h/2,16);
    // organic tapering barrel rather than a plank
    const logPath=()=>{
      g.beginPath();
      g.moveTo(2,h*0.5);
      g.quadraticCurveTo(1,2, r*0.9, 1.5);
      g.quadraticCurveTo(w*0.5, -2.5+hash(sd)*2, w-r*0.8, 2.5);
      g.quadraticCurveTo(w-1, h*0.5, w-r*0.7, h-2);
      g.quadraticCurveTo(w*0.5, h+2.5, r*0.8, h-1.5);
      g.quadraticCurveTo(1, h*0.5, 2, h*0.5);
      g.closePath();
    };
    logPath(); g.fillStyle='#d2cab6'; g.fill();
    g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    g.save(); logPath(); g.clip();
    g.globalAlpha=0.5; g.strokeStyle='#a79f8c'; g.lineWidth=1.5;
    for(let i=1;i<4;i++){ inkLine(g,-4,h*i/4,w+4,h*i/4+hash(sd+i)*2,sd+i*3,1.6); }
    g.globalAlpha=0.26; hatch(g,0,h*0.55,w,h*0.45,8,I,1,1);
    g.globalAlpha=0.35; g.fillStyle='#b8b09b';
    g.beginPath(); g.ellipse(w*0.5,h*0.86,w*0.46,h*0.2,0,0,6.3); g.fill();
    g.restore();
    // end grain rings
    inkEllipse(g,4.5,h/2,4.4,h*0.42,sd+9,'#cdc5b1',I,1.8);
    inkEllipse(g,3,h/2,2,h*0.2,sd+11,null,I,1.1);
    // knot + a broken stub
    inkEllipse(g,w*0.62,h*0.42,3.4,2.6,sd+13,'#b7ae99',I,1.4);
    g.strokeStyle=I; g.lineWidth=3.4;
    inkLine(g,w*0.36,3,w*0.28,-8,sd+17,1);
    break; }

  case 'driftpile': {  // a tangle of branches
    g.strokeStyle=I;
    for(let i=0;i<7;i++){
      const y0=h-4-hash01(sd+i)*h*0.7, x0=hash01(sd+i*3)*w*0.5;
      const x1=x0+w*0.35+hash01(sd+i*5)*w*0.4, y1=h-2-hash01(sd+i*7)*h*0.5;
      g.lineWidth=7-hash01(sd+i)*3.4;
      g.strokeStyle=I; g.lineCap='round';
      g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-8,x1,y1); g.stroke();
      g.strokeStyle='#dcd6c6'; g.lineWidth=(7-hash01(sd+i)*3.4)-2.4;
      g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-8,x1,y1); g.stroke();
    }
    break; }

  case 'rock': {
    const pts=[];
    for(let i=0;i<9;i++){ const a=i/9*Math.PI*2;
      pts.push([w/2+Math.cos(a)*w*0.5*(0.82+hash01(sd+i)*0.3), h/2+Math.sin(a)*h*0.5*(0.82+hash01(sd+i*2)*0.3)]); }
    g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<=pts.length;i++){ const a=pts[i%pts.length], b=pts[(i+1)%pts.length];
      g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); }
    g.closePath();
    g.fillStyle='#8d8a83'; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.3; hatch(g,0,h*0.4,w,h*0.6,6,I,1,1);
    g.globalAlpha=0.35; g.fillStyle='#b9b6ad';
    g.beginPath(); g.ellipse(w*0.38,h*0.30,w*0.26,h*0.18,-0.3,0,6.3); g.fill();
    g.globalAlpha=0.62; g.fillStyle='#4f4b44';                 // wet dark base
    g.beginPath(); g.ellipse(w*0.5,h*1.02,w*0.62,h*0.34,0,0,6.3); g.fill();
    g.globalAlpha=0.55; g.fillStyle='#55673f';                 // green-brown growth
    for(let i=0;i<5;i++){
      g.beginPath(); g.ellipse(w*(0.15+i*0.18)+hash(sd+i)*4,h*(0.66+hash01(sd+i)*0.2),
                               w*0.13,h*0.11,hash(sd+i),0,6.3); g.fill();
    }
    g.globalAlpha=0.7; g.fillStyle='#e4dccb';                  // barnacle specks
    for(let i=0;i<10;i++){
      g.beginPath(); g.arc(hash01(sd+i*3)*w,h*(0.42+hash01(sd+i*5)*0.5),0.9+hash01(sd+i)*0.9,0,6.3); g.fill();
    }
    g.restore();
    break; }

  case 'rockpile': {  // rip-rap under the house
    for(let i=0;i<18;i++){
      const rx=hash01(sd+i*3)*w*0.94, ry=hash01(sd+i*7)*h*0.78;
      const rw=w*0.075+hash01(sd+i)*w*0.07;
      g.save(); g.translate(rx,ry);
      const pp=[];
      for(let k=0;k<7;k++){ const a=k/7*Math.PI*2;
        pp.push([Math.cos(a)*rw*0.5*(0.8+hash01(sd+i+k)*0.4), Math.sin(a)*rw*0.38*(0.8+hash01(sd+i*k+1)*0.4)]); }
      g.beginPath(); g.moveTo(pp[0][0],pp[0][1]);
      for(let k=1;k<=pp.length;k++){ const a=pp[k%pp.length], b=pp[(k+1)%pp.length];
        g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); }
      g.closePath(); g.fillStyle= i%3?'#6b6862':'#7c7972'; g.fill();
      g.strokeStyle=I; g.lineWidth=1.8; g.stroke();
      g.save(); g.clip();
      g.globalAlpha=0.55; g.fillStyle='#3f3b35';
      g.beginPath(); g.ellipse(0,rw*0.30,rw*0.6,rw*0.20,0,0,6.3); g.fill();   // wet base
      g.globalAlpha=0.45; g.fillStyle='#4e5f3b';
      g.beginPath(); g.ellipse(-rw*0.12,rw*0.10,rw*0.26,rw*0.11,0.3,0,6.3); g.fill();
      g.globalAlpha=0.6; g.fillStyle='#ded6c4';
      for(let k=0;k<4;k++) { g.beginPath(); g.arc(-rw*0.3+k*rw*0.2,rw*0.02+hash(sd+k)*3,0.8,0,6.3); g.fill(); }
      g.restore();
      g.restore();
    }
    break; }

  case 'seaweed': {
    g.strokeStyle='#5c6b4e'; g.lineCap='round';
    for(let i=0;i<6;i++){
      const x0=hash01(sd+i)*w;
      g.lineWidth=2.4+hash01(sd+i*3)*2;
      g.beginPath(); g.moveTo(x0,h);
      g.quadraticCurveTo(x0+hash(sd+i*5)*10,h*0.4,x0+hash(sd+i*7)*18,2); g.stroke();
    }
    g.strokeStyle=I; g.globalAlpha=0.4; g.lineWidth=1;
    for(let i=0;i<3;i++){ const x0=hash01(sd+i*9)*w;
      g.beginPath(); g.moveTo(x0,h); g.lineTo(x0+hash(sd+i)*10,h*0.3); g.stroke(); }
    break; }

  case 'beachgrass': {
    g.lineCap='round';
    for(let i=0;i<11;i++){
      const x0=w*0.5+hash(sd+i)*w*0.45, lean=hash(sd+i*3)*0.5+0.25;
      g.strokeStyle=I; g.lineWidth=2.4;
      g.beginPath(); g.moveTo(x0,h); g.quadraticCurveTo(x0+lean*10,h*0.4,x0+lean*24,2+hash01(sd+i)*h*0.2); g.stroke();
      g.strokeStyle= i%2?'#9aa37c':'#b3ab86'; g.lineWidth=1.3;
      g.beginPath(); g.moveTo(x0,h); g.quadraticCurveTo(x0+lean*10,h*0.4,x0+lean*24,2+hash01(sd+i)*h*0.2); g.stroke();
    }
    break; }

  case 'shellpile': {
    for(let i=0;i<6;i++){
      const x0=4+hash01(sd+i)*(w-8), y0=h-3-hash01(sd+i*3)*(h-6);
      g.save(); g.translate(x0,y0); g.rotate(hash(sd+i)*0.8);
      g.beginPath(); g.moveTo(-4,2); g.quadraticCurveTo(0,-5,4,2); g.closePath();
      g.fillStyle= i%2?'#f0ebdd':'#ded7c4'; g.fill();
      g.strokeStyle=I; g.lineWidth=1.2; g.stroke();
      g.lineWidth=0.7; g.globalAlpha=0.55;
      g.beginPath(); g.moveTo(0,2); g.lineTo(0,-3.4); g.moveTo(-2,2); g.lineTo(-1,-2.6);
      g.moveTo(2,2); g.lineTo(1,-2.6); g.stroke();
      g.restore();
    }
    break; }

  case 'house': {   // low grey waterfront house, water-facing glass
    const roof=h*0.26;
    // shallow asymmetric shed roof
    g.beginPath(); g.moveTo(-8,roof+10); g.lineTo(w*0.52,0); g.lineTo(w+8,roof-6);
    g.lineTo(w+8,roof+8); g.lineTo(w*0.52,roof*0.6+6); g.lineTo(-8,roof+22); g.closePath();
    g.fillStyle='#4a4b4a'; g.fill(); g.strokeStyle=I; g.lineWidth=2.4; g.stroke();
    /* two grey cats asleep on the warm roof — loaf on the left of the ridge,
       stretched out on the right. They sit ON the roof line, which runs from
       (-8, roof+10) up to (w*0.52, 0) and back down to (w+8, roof-6). */
    {
      const ridgeY=(fx)=> fx<w*0.52 ? (roof+10)+(0-(roof+10))*((fx+8)/(w*0.52+8))
                                    : 0+((roof-6)-0)*((fx-w*0.52)/(w*0.52+8));
      const CATG='#8d8b86', CATD='#6e6c67';
      /* --- cat one: a loaf --- */
      (function(){
        const cx=w*0.30, cy=ridgeY(cx)+1, s=Math.max(9,h*0.052);
        g.save(); g.translate(cx,cy); g.rotate(-0.30);
        g.beginPath();                                   // body: a rounded loaf
        g.moveTo(-s*1.5,0);
        g.quadraticCurveTo(-s*1.55,-s*0.95,-s*0.5,-s*1.0);
        g.quadraticCurveTo(s*0.75,-s*1.05,s*1.25,-s*0.55);
        g.quadraticCurveTo(s*1.6,-s*0.1,s*1.5,0);
        g.closePath();
        g.fillStyle=CATG; g.fill(); g.strokeStyle=I; g.lineWidth=1.7; g.stroke();
        g.beginPath();                                   // head tucked at the front
        g.ellipse(s*1.05,-s*0.92,s*0.52,s*0.46,0,0,6.3);
        g.fillStyle=CATG; g.fill(); g.stroke();
        g.beginPath();                                   // two little ears
        g.moveTo(s*0.72,-s*1.22); g.lineTo(s*0.78,-s*1.62); g.lineTo(s*1.02,-s*1.26);
        g.moveTo(s*1.16,-s*1.30); g.lineTo(s*1.36,-s*1.60); g.lineTo(s*1.42,-s*1.18);
        g.fillStyle=CATD; g.fill(); g.stroke();
        g.strokeStyle=I; g.lineWidth=1.2; g.globalAlpha=0.85;   // eyes closed
        g.beginPath(); g.moveTo(s*0.86,-s*0.92); g.lineTo(s*1.04,-s*0.92); g.stroke();
        g.globalAlpha=1;
        g.strokeStyle=I; g.lineWidth=2.6; g.lineCap='round'; // tail curled round
        g.beginPath(); g.moveTo(-s*1.4,-s*0.15);
        g.quadraticCurveTo(-s*2.1,-s*0.1,-s*1.9,-s*0.75); g.stroke();
        g.strokeStyle=CATD; g.lineWidth=1.5;
        g.beginPath(); g.moveTo(-s*1.4,-s*0.15);
        g.quadraticCurveTo(-s*2.1,-s*0.1,-s*1.9,-s*0.75); g.stroke();
        g.restore();
      })();
      /* --- cat two: stretched out flat on the far slope --- */
      (function(){
        const cx=w*0.68, cy=ridgeY(cx)+1, s=Math.max(9,h*0.050);
        g.save(); g.translate(cx,cy); g.rotate(0.18); g.scale(-1,1);
        g.beginPath();                                   // a long low body
        g.moveTo(-s*1.9,0);
        g.quadraticCurveTo(-s*1.9,-s*0.72,-s*0.8,-s*0.80);
        g.quadraticCurveTo(s*0.9,-s*0.86,s*1.5,-s*0.44);
        g.quadraticCurveTo(s*1.8,-s*0.08,s*1.7,0);
        g.closePath();
        g.fillStyle=CATG; g.fill(); g.strokeStyle=I; g.lineWidth=1.7; g.stroke();
        g.beginPath(); g.ellipse(s*1.45,-s*0.74,s*0.46,s*0.40,0.15,0,6.3);
        g.fillStyle=CATG; g.fill(); g.stroke();
        g.beginPath();
        g.moveTo(s*1.14,-s*1.00); g.lineTo(s*1.18,-s*1.38); g.lineTo(s*1.42,-s*1.04);
        g.moveTo(s*1.56,-s*1.06); g.lineTo(s*1.76,-s*1.34); g.lineTo(s*1.80,-s*0.94);
        g.fillStyle=CATD; g.fill(); g.stroke();
        g.strokeStyle=I; g.lineWidth=1.2; g.globalAlpha=0.85;
        g.beginPath(); g.moveTo(s*1.28,-s*0.74); g.lineTo(s*1.46,-s*0.76); g.stroke();
        g.globalAlpha=1;
        g.strokeStyle=I; g.lineWidth=2.6; g.lineCap='round';  // tail trailing away
        g.beginPath(); g.moveTo(-s*1.8,-s*0.16);
        g.quadraticCurveTo(-s*2.8,-s*0.28,-s*3.0,s*0.10); g.stroke();
        g.strokeStyle=CATD; g.lineWidth=1.5;
        g.beginPath(); g.moveTo(-s*1.8,-s*0.16);
        g.quadraticCurveTo(-s*2.8,-s*0.28,-s*3.0,s*0.10); g.stroke();
        g.restore();
      })();
    }
    // body — dark slate vertical-plank siding
    inkRect(g,0,roof+8,w,h-roof-8,sd,'#585c5b',I,2.4,1.2,2);
    g.save(); inkRectPath(g,0,roof+8,w,h-roof-8,sd,1.2,2); g.clip();
    g.globalAlpha=0.35; g.strokeStyle=I; g.lineWidth=1.2;
    for(let x=6;x<w;x+=13) { g.beginPath(); g.moveTo(x,roof+8); g.lineTo(x,h); g.stroke(); }
    g.globalAlpha=0.16; g.strokeStyle='#9aa09c'; g.lineWidth=1.0;
    for(let x=12;x<w;x+=13) { g.beginPath(); g.moveTo(x,roof+8); g.lineTo(x,h); g.stroke(); }
    g.restore();
    /* pale fascia between the dark roof and dark wall */
    g.strokeStyle='#d9d4c8'; g.lineWidth=3.2; g.lineCap='round';
    g.beginPath(); g.moveTo(-8,roof+20); g.lineTo(w*0.52,roof*0.6+5); g.lineTo(w+8,roof+6.5); g.stroke();
    // big water-facing windows in dark charcoal frames
    const wy=roof+26, wh=(h-roof-40)*0.62;
    const spans=[[0.04,0.22],[0.29,0.20],[0.55,0.13],[0.72,0.11],[0.86,0.10]];
    for(let i=0;i<spans.length;i++){
      const x=w*spans[i][0], ww=w*spans[i][1];
      inkRect(g,x,wy,ww,wh,sd+i*7,'#3a3d3d',I,2.2,1,1);
      const inx=x+2.4, iny=wy+2.4, inw=ww-4.8, inh=wh-4.8;
      g.save(); g.beginPath(); g.rect(inx,iny,inw,inh); g.clip();
      const gr=g.createLinearGradient(x,wy,x,wy+wh);
      gr.addColorStop(0,'#e7ecea'); gr.addColorStop(0.55,'#c2cbc8'); gr.addColorStop(1,'#f3e2bd');
      g.fillStyle=gr; g.fillRect(inx,iny,inw,inh);
      g.globalAlpha=0.30; g.fillStyle='#fff';
      g.beginPath(); g.moveTo(x,wy+wh); g.lineTo(x+ww*0.5,wy); g.lineTo(x+ww*0.78,wy); g.lineTo(x+ww*0.28,wy+wh); g.closePath(); g.fill();
      g.globalAlpha=0.5; g.fillStyle='#6b6357';
      if(i===1){ g.fillRect(x+ww*0.2,wy+wh*0.5,ww*0.22,wh*0.5); g.fillRect(x+ww*0.55,wy+wh*0.62,ww*0.18,wh*0.38); }
      g.restore();
      /* a slim charcoal mullion splitting the wide panes */
      if(ww>w*0.16){ g.strokeStyle='#3a3d3d'; g.lineWidth=2.2;
        g.beginPath(); g.moveTo(x+ww*0.52,wy+2); g.lineTo(x+ww*0.52,wy+wh-2); g.stroke(); }
    }
    // door
    inkRect(g,w*0.44,wy,w*0.08,wh+18,sd+31,'#b98d55',I,2.2,1,1);
    g.save(); g.globalAlpha=0.35; g.fillStyle=C.warm;
    g.fillRect(w*0.42,wy,w*0.12,wh+22); g.restore();
    break; }

  case 'housepiles': {  /* a beam under the deck edge with stout timber
       posts marching down into the rip-rap */
    const WD='#6b5236', WD2='#57422a';
    inkRect(g,0,0,w,9,sd,WD2,I,2.2,1,1);                     // the carrying beam
    g.save(); g.globalAlpha=0.5; g.strokeStyle=I; g.lineWidth=1;
    g.beginPath(); g.moveTo(2,4.5); g.lineTo(w-2,4.5); g.stroke(); g.restore();
    const n=Math.max(4,Math.round(w/95));
    for(let i=0;i<n;i++){
      const px=10+i*(w-26)/(n-1)+hash(sd+i*7)*6;
      const tilt=hash(sd+i*3)*2.2;
      const ph=h*(0.82+hash01(sd+i*5)*0.18);
      inkRect(g,px+tilt*0.2,8,13,ph,sd+i*11,WD,I,2.0,1.1,1);
      g.save(); g.globalAlpha=0.4; g.strokeStyle=WD2; g.lineWidth=1.2;   // grain
      g.beginPath(); g.moveTo(px+4,12); g.lineTo(px+3.4+tilt,8+ph*0.9); g.stroke();
      g.beginPath(); g.moveTo(px+9,12); g.lineTo(px+9.6+tilt,8+ph*0.8); g.stroke();
      g.restore();
      g.save(); g.globalAlpha=0.5; g.strokeStyle=I; g.lineWidth=1.6;     // tide stain
      g.beginPath(); g.moveTo(px+0.5,8+ph*0.62); g.lineTo(px+12.5,8+ph*0.60); g.stroke();
      g.restore();
    }
    break; }

  case 'playpail': {  /* a toddler's duckling pail with a little red scoop
       half-buried beside it */
    const MINT='#b7dcc9', MINT2='#8fc0aa';
    // the pail: a mint trapezoid with a rolled rim and a wire handle
    g.beginPath();
    g.moveTo(w*0.10,h*0.22); g.lineTo(w*0.62,h*0.22);
    g.lineTo(w*0.55,h*0.98); g.lineTo(w*0.17,h*0.98); g.closePath();
    g.fillStyle=MINT; g.fill(); g.strokeStyle=I; g.lineWidth=2.0; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.45; g.fillStyle=MINT2;                     // shading
    g.fillRect(w*0.42,h*0.1,w*0.24,h);
    g.globalAlpha=1;
    /* the duckling print */
    const dx=w*0.335,dy=h*0.62,s2=w*0.085;
    g.fillStyle='#e8c245'; g.strokeStyle=I; g.lineWidth=1.1;
    g.beginPath(); g.ellipse(dx,dy,s2*1.25,s2*0.95,0,0,6.3); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(dx+s2*1.05,dy-s2*1.0,s2*0.72,s2*0.66,0,0,6.3); g.fill(); g.stroke();
    g.fillStyle='#e08a3c';
    g.beginPath(); g.moveTo(dx+s2*1.7,dy-s2*1.05); g.lineTo(dx+s2*2.3,dy-s2*0.8); g.lineTo(dx+s2*1.66,dy-s2*0.62); g.closePath(); g.fill();
    g.fillStyle=I; g.beginPath(); g.arc(dx+s2*1.15,dy-s2*1.15,1.1,0,6.3); g.fill();
    g.restore();
    inkRect(g,w*0.07,h*0.16,w*0.58,h*0.13,sd+3,MINT2,I,1.8,0.8,2);   // rolled rim
    g.strokeStyle=I; g.lineWidth=2.0;                          // wire handle at rest
    g.beginPath(); g.arc(w*0.36,h*0.24,w*0.30,3.35,6.0); g.stroke();
    // the little red scoop, half in the sand
    g.save(); g.translate(w*0.92,h*0.96); g.rotate(0.35);
    g.fillStyle='#c85b45'; g.strokeStyle=I; g.lineWidth=1.4;
    g.beginPath(); g.moveTo(-6,0); g.quadraticCurveTo(0,-5,7,-2.4);
    g.lineTo(6,2.2); g.quadraticCurveTo(0,3.6,-6,2.4); g.closePath(); g.fill(); g.stroke();
    g.restore();
    break; }

  case 'playrake': {  /* the matching yellow play rake, on its own — head
       stuck in the sand at a jaunty angle, handle up */
    // a little kicked-up mound of sand where the head bit in
    g.save(); g.globalAlpha=0.55; g.fillStyle='#b3a992';
    g.beginPath(); g.ellipse(w*0.30,h*0.97,w*0.30,h*0.10,0,0,6.3); g.fill(); g.restore();
    g.save(); g.translate(w*0.30,h*0.92); g.rotate(0.62);
    g.strokeStyle=I; g.lineWidth=4.6; g.lineCap='round';        // the shaft
    g.beginPath(); g.moveTo(0,0); g.lineTo(0,-h*1.26); g.stroke();
    g.strokeStyle='#e3b93c'; g.lineWidth=2.8;
    g.beginPath(); g.moveTo(0,0); g.lineTo(0,-h*1.26); g.stroke();
    g.save(); g.globalAlpha=0.5; g.strokeStyle='#b8902a'; g.lineWidth=1.0;
    g.beginPath(); g.moveTo(-0.8,-3); g.lineTo(-0.8,-h*1.2); g.stroke(); g.restore();
    g.fillStyle='#e08a3c'; g.strokeStyle=I; g.lineWidth=1.6;    // the head
    g.beginPath(); g.rect(-8.5,-2.4,17,5.6); g.fill(); g.stroke();
    g.strokeStyle=I; g.lineWidth=1.5;                           // tines, in the sand
    for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(-6.6+i*3.3,3.2); g.lineTo(-6.6+i*3.3,8.4); g.stroke(); }
    // the wee grip at the top of the handle
    g.fillStyle='#e08a3c';
    g.beginPath(); g.rect(-2.6,-h*1.26-4,5.2,6); g.fill(); g.strokeStyle=I; g.lineWidth=1.3; g.stroke();
    g.restore();
    break; }

  case 'deckrail': {  // dark thin metal railing, cable infill
    g.strokeStyle='#33322f'; g.lineWidth=3;
    inkLine(g,0,3,w,3,sd,0.8);
    g.lineWidth=1.1; g.globalAlpha=0.8;
    for(let i=1;i<5;i++) inkLine(g,0,3+i*(h-6)/5,w,3+i*(h-6)/5,sd+i*3,0.6);
    g.globalAlpha=1; g.lineWidth=2.6;
    for(let x=6;x<w;x+=54) inkLine(g,x,1,x,h,sd+x,0.6);
    break; }

  case 'ramp_deck': {  // a diagonal walkway with railings, drawn over stepped collision
    g.save();
    g.beginPath(); g.moveTo(0,h); g.lineTo(w,h-(h-16)); g.lineTo(w,h-(h-16)+16); g.lineTo(0,h+16); g.closePath();
    g.fillStyle='#7d7468'; g.fill(); g.strokeStyle=I; g.lineWidth=2.4; g.stroke();
    g.globalAlpha=0.4; g.strokeStyle=I; g.lineWidth=1.1;
    for(let i=0;i<w;i+=26){ const yy=h-(h-16)*(i/w);
      g.beginPath(); g.moveTo(i,yy); g.lineTo(i,yy+16); g.stroke(); }
    g.restore();
    // railing following the slope
    g.strokeStyle='#33322f'; g.lineWidth=3;
    g.beginPath(); g.moveTo(0,h-34); g.lineTo(w,h-(h-16)-34); g.stroke();
    g.lineWidth=1.1; g.globalAlpha=0.75;
    for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(0,h-34+k*8); g.lineTo(w,h-(h-16)-34+k*8); g.stroke(); }
    g.globalAlpha=1; g.lineWidth=2.4;
    for(let i=0;i<=w;i+=58){ const yy=h-(h-16)*(i/w);
      g.beginPath(); g.moveTo(i,yy); g.lineTo(i,yy-34); g.stroke(); }
    break; }

  case 'market': {   // Pike Place-ish: brick face, neon sign, clock
    inkRect(g,0,h*0.20,w,h*0.80,sd,C.paper2,I,2.3,1.2,2);
    hatch(g,3,h*0.30,w-6,h*0.68,9,I,0.10,1);
    g.beginPath(); g.moveTo(-6,h*0.20); g.lineTo(w*0.5,h*0.02); g.lineTo(w+6,h*0.20); g.closePath();
    g.fillStyle=C.g3; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    // the big sign
    const sw=w*0.86, sx=w*0.07, sy=h*0.24, sh=h*0.19;
    inkRect(g,sx,sy,sw,sh,sd+4,C.rust,I,2.2,1.1,2);
    g.save(); g.globalAlpha=0.9; g.fillStyle=C.paper; g.textAlign='center';
    g.font='bold '+Math.round(sh*0.52)+'px Georgia,serif';
    g.fillText('PUBLIC MARKET',sx+sw/2,sy+sh*0.68);
    g.restore();
    for(let i=0;i<9;i++){ inkEllipse(g,sx+4+i*(sw-8)/8,sy-3,2.2,2.2,sd+i,C.warm,I,1.1); }
    // clock
    inkEllipse(g,w*0.5,h*0.56,h*0.10,h*0.10,sd+9,C.paper,I,2.2);
    g.strokeStyle=I; g.lineWidth=1.6;
    g.beginPath(); g.moveTo(w*0.5,h*0.56); g.lineTo(w*0.5,h*0.50);
    g.moveTo(w*0.5,h*0.56); g.lineTo(w*0.545,h*0.585); g.stroke();
    // stalls below
    for(let i=0;i<3;i++){
      inkRect(g,w*(0.10+i*0.28),h*0.72,w*0.20,h*0.26,sd+i*7,C.warm,I,1.9,1,2);
    }
    break; }

  /* ---- Halloween on the deck ---- */
  case 'pumpkintable': {
    const tt=h*0.44;                       // tabletop line
    // weathered picnic table
    inkRect(g,0,tt,w,10,sd,'#9a917f',I,2.2,1.2,2);
    g.save(); inkRectPath(g,0,tt,w,10,sd,1.2,2); g.clip();
    g.globalAlpha=0.35; g.strokeStyle=I; g.lineWidth=1;
    for(let x=4;x<w;x+=9){ g.beginPath(); g.moveTo(x,tt); g.lineTo(x,tt+10); g.stroke(); }
    g.restore();
    inkRect(g,4,tt+10,w-8,5,sd+3,'#8d8472',I,1.8,1,1);           // bench
    g.strokeStyle=I; g.lineWidth=5.4;
    g.beginPath(); g.moveTo(w*0.16,tt+12); g.lineTo(w*0.08,h); g.stroke();
    g.beginPath(); g.moveTo(w*0.28,tt+12); g.lineTo(w*0.36,h); g.stroke();
    g.beginPath(); g.moveTo(w*0.72,tt+12); g.lineTo(w*0.64,h); g.stroke();
    g.beginPath(); g.moveTo(w*0.84,tt+12); g.lineTo(w*0.92,h); g.stroke();
    g.strokeStyle='#9a917f'; g.lineWidth=3.4;
    g.beginPath(); g.moveTo(w*0.16,tt+12); g.lineTo(w*0.08,h);
    g.moveTo(w*0.28,tt+12); g.lineTo(w*0.36,h);
    g.moveTo(w*0.72,tt+12); g.lineTo(w*0.64,h);
    g.moveTo(w*0.84,tt+12); g.lineTo(w*0.92,h); g.stroke();
    // three carved pumpkins
    const pr=tt*0.52;
    const draw1=(cx,cy,r,kind,seed)=>{
      g.save();
      // glow behind
      const gl=g.createRadialGradient(cx,cy,2,cx,cy,r*1.35);
      gl.addColorStop(0,'rgba(255,170,60,0.42)'); gl.addColorStop(1,'rgba(255,170,60,0)');
      g.fillStyle=gl; g.fillRect(cx-r*1.35,cy-r*1.35,r*2.7,r*2.7);
      // body
      inkEllipse(g,cx,cy,r,r*0.92,seed,'#d1783a',I,2.2);
      g.save(); inkEllipse(g,cx,cy,r,r*0.92,seed,null,null,0); g.clip();
      g.strokeStyle=I; g.globalAlpha=0.30; g.lineWidth=1.5;
      for(const o of [-0.55,-0.2,0.2,0.55]){
        g.beginPath(); g.ellipse(cx+o*r*0.9,cy,r*0.30,r*0.92,0,0,6.3); g.stroke();
      }
      g.restore();
      // stalk
      g.strokeStyle=I; g.lineWidth=4.4; g.lineCap='round';
      g.beginPath(); g.moveTo(cx,cy-r*0.86); g.lineTo(cx-1.6,cy-r*1.34); g.stroke();
      g.strokeStyle='#6f7a4a'; g.lineWidth=2.6;
      g.beginPath(); g.moveTo(cx,cy-r*0.86); g.lineTo(cx-1.6,cy-r*1.34); g.stroke();
      // the carving, glowing from inside
      g.fillStyle='#ffca69';
      if(kind===0){            // cat face + whiskers
        g.beginPath(); g.moveTo(cx-r*0.46,cy-r*0.06); g.lineTo(cx-r*0.20,cy-r*0.34); g.lineTo(cx-r*0.20,cy+r*0.02); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx+r*0.46,cy-r*0.06); g.lineTo(cx+r*0.20,cy-r*0.34); g.lineTo(cx+r*0.20,cy+r*0.02); g.closePath(); g.fill();
        g.beginPath(); g.ellipse(cx,cy+r*0.24,r*0.13,r*0.10,0,0,6.3); g.fill();
        g.strokeStyle='#ffca69'; g.lineWidth=1.7;
        for(let k=-1;k<=1;k+=2) for(let j=0;j<2;j++){
          g.beginPath(); g.moveTo(cx+k*r*0.20,cy+r*0.26+j*r*0.13);
          g.lineTo(cx+k*r*0.62,cy+r*0.18+j*r*0.20); g.stroke();
        }
      } else if(kind===1){     // bat silhouette
        g.beginPath();
        g.moveTo(cx,cy-r*0.10);
        g.quadraticCurveTo(cx-r*0.16,cy-r*0.34,cx-r*0.34,cy-r*0.24);
        g.quadraticCurveTo(cx-r*0.44,cy-r*0.44,cx-r*0.62,cy-r*0.30);
        g.quadraticCurveTo(cx-r*0.50,cy+r*0.06,cx-r*0.30,cy+r*0.14);
        g.quadraticCurveTo(cx-r*0.14,cy+r*0.30,cx,cy+r*0.34);
        g.quadraticCurveTo(cx+r*0.14,cy+r*0.30,cx+r*0.30,cy+r*0.14);
        g.quadraticCurveTo(cx+r*0.50,cy+r*0.06,cx+r*0.62,cy-r*0.30);
        g.quadraticCurveTo(cx+r*0.44,cy-r*0.44,cx+r*0.34,cy-r*0.24);
        g.quadraticCurveTo(cx+r*0.16,cy-r*0.34,cx,cy-r*0.10);
        g.closePath(); g.fill();
      } else {                 // classic angular jack-o'-lantern
        g.beginPath(); g.moveTo(cx-r*0.50,cy-r*0.28); g.lineTo(cx-r*0.16,cy-r*0.10); g.lineTo(cx-r*0.50,cy+r*0.04); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx+r*0.50,cy-r*0.28); g.lineTo(cx+r*0.16,cy-r*0.10); g.lineTo(cx+r*0.50,cy+r*0.04); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx,cy+r*0.02); g.lineTo(cx+r*0.14,cy+r*0.20); g.lineTo(cx-r*0.14,cy+r*0.20); g.closePath(); g.fill();
        g.beginPath();
        g.moveTo(cx-r*0.56,cy+r*0.32);
        for(let k=0;k<7;k++){
          const xx=cx-r*0.56+ (k+1)*(r*1.12/7);
          g.lineTo(xx-(r*0.56/7), cy+r*(k%2?0.56:0.32));
          g.lineTo(xx, cy+r*(k%2?0.32:0.56));
        }
        g.lineTo(cx+r*0.56,cy+r*0.32); g.closePath(); g.fill();
      }
      g.restore();
    };
    draw1(w*0.22, tt-pr*0.86, pr, 0, sd+3);
    draw1(w*0.50, tt-pr*0.90, pr*1.06, 1, sd+9);
    draw1(w*0.78, tt-pr*0.86, pr, 2, sd+15);
    break; }

  /* ---- intertidal ---- */
  case 'algaemat': {           // flat mat of algae on damp sand
    for(let i=0;i<7;i++){
      const cx=w*(0.10+0.13*i)+hash(sd+i)*7, cy=h*0.55+hash(sd+i*3)*h*0.32;
      g.globalAlpha=0.72;
      inkEllipse(g,cx,cy,w*0.11+hash01(sd+i)*w*0.06,h*0.24+hash01(sd+i*5)*h*0.16,
                 sd+i*7, i%2?'#4d6142':'#5d6b45',C.ink,1.3);
    }
    g.globalAlpha=0.5; g.strokeStyle='#3d5136'; g.lineWidth=1.2;
    for(let i=0;i<9;i++){
      const x0=hash01(sd+i*2)*w;
      g.beginPath(); g.moveTo(x0,h*0.8); g.quadraticCurveTo(x0+8,h*0.5,x0+16+hash(sd+i)*8,h*0.62); g.stroke();
    }
    g.globalAlpha=1;
    break; }

  case 'kelppile': {           // tangled ribbons with bulbs
    g.lineCap='round';
    for(let i=0;i<6;i++){
      const y0=h-3-hash01(sd+i)*h*0.55;
      const x0=hash01(sd+i*3)*w*0.4, x1=x0+w*0.35+hash01(sd+i*5)*w*0.45;
      g.strokeStyle=C.ink; g.lineWidth=6.4;
      g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+x1)/2,y0-11-hash01(sd+i)*9,x1,y0+2); g.stroke();
      g.strokeStyle= i%2?'#4a5a35':'#63603a'; g.lineWidth=4.2;
      g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+x1)/2,y0-11-hash01(sd+i)*9,x1,y0+2); g.stroke();
      inkEllipse(g,x1,y0+2,4.0,3.2,sd+i*9,'#6b6a3c',C.ink,1.4);      // bulb
    }
    break; }

  case 'tidedebris': {         // the wrack line: fragments and bits
    for(let i=0;i<Math.max(6,Math.round(w/16));i++){
      const x0=hash01(sd+i*3)*w, y0=h*0.35+hash01(sd+i*7)*h*0.6;
      const r=hash01(sd+i);
      g.globalAlpha=0.8;
      if(r>0.72){ inkEllipse(g,x0,y0,3.2,1.8,sd+i,'#efe9da',C.ink,1.1); }
      else if(r>0.42){ g.fillStyle='#5d6b45'; g.strokeStyle=C.ink; g.lineWidth=1;
        g.beginPath(); g.ellipse(x0,y0,3.4,1.5,hash(sd+i),0,6.3); g.fill(); g.stroke(); }
      else { g.strokeStyle='#8d8474'; g.lineWidth=1.6;
        g.beginPath(); g.moveTo(x0,y0); g.lineTo(x0+4+r*5,y0-1.4); g.stroke(); }
    }
    g.globalAlpha=1;
    break; }

  /* ---- lived-in details around the house ---- */
  case 'sidetable': {
    inkRect(g,0,0,w,6,sd,'#8f7f6a',C.ink,2,1,2);
    g.strokeStyle=C.ink; g.lineWidth=2.6;
    g.beginPath(); g.moveTo(w*0.22,6); g.lineTo(w*0.16,h);
    g.moveTo(w*0.78,6); g.lineTo(w*0.84,h); g.stroke();
    inkEllipse(g,w*0.5,-3,5,4,sd+5,'#cfcabc',C.ink,1.4);
    break; }

  case 'chair': {
    g.strokeStyle=C.ink; g.lineWidth=3.2; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.16,h); g.lineTo(w*0.22,h*0.55);
    g.moveTo(w*0.82,h); g.lineTo(w*0.72,h*0.55); g.stroke();
    inkRect(g,w*0.14,h*0.48,w*0.72,h*0.14,sd,'#8f7f6a',C.ink,2,1,2);
    g.save(); g.translate(w*0.20,h*0.48); g.rotate(-0.13);
    inkRect(g,0,-h*0.46,w*0.16,h*0.48,sd+5,'#8f7f6a',C.ink,2,1,2); g.restore();
    break; }

  case 'plantpot': {
    inkRect(g,w*0.22,h*0.55,w*0.56,h*0.45,sd,'#b07a58',C.ink,2,1,2);
    g.strokeStyle=C.ink; g.lineWidth=1.5;
    inkLine(g,w*0.20,h*0.62,w*0.80,h*0.62,sd+3,0.7);
    for(let i=0;i<6;i++){
      const a=-1.9+i*0.42;
      g.strokeStyle=C.ink; g.lineWidth=3.4;
      g.beginPath(); g.moveTo(w*0.5,h*0.56);
      g.lineTo(w*0.5+Math.cos(a)*w*0.42,h*0.56+Math.sin(a)*h*0.5); g.stroke();
      g.strokeStyle= i%2?'#6f8a58':'#87a06a'; g.lineWidth=2;
      g.beginPath(); g.moveTo(w*0.5,h*0.56);
      g.lineTo(w*0.5+Math.cos(a)*w*0.42,h*0.56+Math.sin(a)*h*0.5); g.stroke();
    }
    break; }

  case 'kayak': {
    g.save(); g.translate(w*0.5,h*0.5); g.rotate(-1.16);
    g.beginPath(); g.moveTo(-h*0.46,0);
    g.quadraticCurveTo(0,-w*0.30,h*0.46,0);
    g.quadraticCurveTo(0,w*0.30,-h*0.46,0); g.closePath();
    g.fillStyle='#c8794a'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();
    g.beginPath(); g.ellipse(0,0,h*0.12,w*0.12,0,0,6.3);
    g.fillStyle='#4c4740'; g.fill(); g.stroke();
    g.restore();
    break; }

  case 'rockbank': {          // low rip-rap seawall behind the beach
    for(let i=0;i<Math.max(6,Math.round(w/34));i++){
      const rx=hash01(sd+i*3)*w, ry=h*(0.18+hash01(sd+i*7)*0.66);
      const rw=w*0.055+hash01(sd+i)*w*0.05;
      g.save(); g.translate(rx,ry);
      const pp=[];
      for(let k=0;k<7;k++){ const a=k/7*Math.PI*2;
        pp.push([Math.cos(a)*rw*(0.8+hash01(sd+i+k)*0.4), Math.sin(a)*rw*0.7*(0.8+hash01(sd+i*k+1)*0.4)]); }
      g.beginPath(); g.moveTo(pp[0][0],pp[0][1]);
      for(let k=1;k<=pp.length;k++){ const a=pp[k%pp.length], b=pp[(k+1)%pp.length];
        g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); }
      g.closePath(); g.fillStyle= i%3?'#6f6c66':'#7e7b74'; g.fill();
      g.strokeStyle=I; g.lineWidth=1.7; g.stroke();
      g.save(); g.clip();
      g.globalAlpha=0.5; g.fillStyle='#3f3b35';
      g.beginPath(); g.ellipse(0,rw*0.28,rw*0.7,rw*0.22,0,0,6.3); g.fill();
      g.globalAlpha=0.42; g.fillStyle='#4e5f3b';
      g.beginPath(); g.ellipse(-rw*0.15,rw*0.05,rw*0.3,rw*0.12,0.3,0,6.3); g.fill();
      g.restore(); g.restore();
    }
    break; }

  case 'extstair': {          // weathered exterior stair climbing the bank
    /* A real flight: a raking stringer that lands on the ground at one end and
       runs into the bank at the other, treads sitting ON it, and a landing at
       the top so the stair visibly arrives somewhere instead of stopping in
       mid-air. Everything is built off the same two end points. */
    const n=7, x0=w*0.04, y0=h, x1=w*0.86, y1=2;
    const dx=(x1-x0)/n, dy=(y1-y0)/n, tw=Math.max(20,dx*1.55), th=Math.max(5,h*0.055);
    /* the earth wedge underneath — the stair is cut into the bank, not floating */
    g.beginPath();
    g.moveTo(x0-6,h+8); g.lineTo(x1+10,y1+4); g.lineTo(x1+10,h+8); g.closePath();
    g.fillStyle='#8a8072'; g.globalAlpha=0.5; g.fill(); g.globalAlpha=1;
    /* two stringers, the near one darker */
    for(let s2=0;s2<2;s2++){
      const off=s2*7;
      g.strokeStyle=I; g.lineWidth=6.2;
      g.beginPath(); g.moveTo(x0+off,y0+2+off*0.2); g.lineTo(x1+off,y1+2+off*0.2); g.stroke();
      g.strokeStyle= s2?'#5d5449':'#736958'; g.lineWidth=4.0;
      g.beginPath(); g.moveTo(x0+off,y0+2+off*0.2); g.lineTo(x1+off,y1+2+off*0.2); g.stroke();
    }
    /* treads — each one sits on the stringer line, stepping up to the right */
    for(let i=0;i<n;i++){
      const tx=x0+dx*i-2, ty=y0+dy*(i+1)-th*0.5;
      inkRect(g, tx, ty, tw, th, sd+i*5, i%2?'#a49a86':'#948a77', I, 1.7, 0.9, 1);
      /* the riser face below each tread, so it reads as a step not a shelf */
      g.globalAlpha=0.30; g.fillStyle='#4a443b';
      g.fillRect(tx+1, ty+th, dx+2, -dy-th*0.4);
      g.globalAlpha=1;
    }
    /* the landing at the top, tying the flight into the bank */
    inkRect(g, x1-8, y1-4, w*0.26, th+1, sd+91, '#a49a86', I, 1.8, 0.9, 1);
    /* handrail: posts standing on the stringer, a rail raking above them */
    const RH=26;
    g.strokeStyle='#3b3833'; g.lineCap='round';
    for(let k=0;k<=n;k+=(n>4?2:1)){
      const px2=x0+dx*k+3, py=y0+dy*k;
      g.lineWidth=2.4;
      g.beginPath(); g.moveTo(px2,py+1); g.lineTo(px2,py-RH); g.stroke();
    }
    g.lineWidth=2.2;
    g.beginPath(); g.moveTo(x0+3,y0-RH); g.lineTo(x1+3,y1-RH); g.stroke();
    g.globalAlpha=0.5; g.lineWidth=1.2;
    g.beginPath(); g.moveTo(x0+3,y0-RH*0.5); g.lineTo(x1+3,y1-RH*0.5); g.stroke();
    g.globalAlpha=1;
    break; }

  case 'shallowart': {
    inkEllipse(g,w/2,h/2+1,w/2,h/2,sd,'#9fb6b8',C.ink2,1.5);
    g.globalAlpha=0.55; g.strokeStyle=C.white; g.lineWidth=1.4;
    inkLine(g,10,h*0.4,w*0.44,h*0.4,3,0.6);
    inkLine(g,w*0.56,h*0.62,w-12,h*0.62,7,0.6);
    break; }

  case 'branchprop': {
    g.strokeStyle=C.ink; g.lineWidth=13; g.lineCap='round';
    g.beginPath(); g.moveTo(4,h*0.7); g.quadraticCurveTo(w*0.5,h*0.1,w-4,h*0.5); g.stroke();
    g.strokeStyle='#d3ccbb'; g.lineWidth=9.4;
    g.beginPath(); g.moveTo(4,h*0.7); g.quadraticCurveTo(w*0.5,h*0.1,w-4,h*0.5); g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=5;
    g.beginPath(); g.moveTo(w*0.3,h*0.3); g.lineTo(w*0.22,h*0.9); g.stroke();
    g.strokeStyle='#d3ccbb'; g.lineWidth=2.6;
    g.beginPath(); g.moveTo(w*0.3,h*0.3); g.lineTo(w*0.22,h*0.9); g.stroke();
    break; }

  case 'chain': {
    g.strokeStyle=I; g.lineWidth=1.9;
    for(let y=0;y<h-6;y+=9){
      g.beginPath(); g.ellipse(w/2+hash(sd+y)*0.7,y+4.5,3.4,5,0,0,6.3); g.stroke();
    }
    inkRect(g,w/2-9,h-8,18,8,sd,C.g2,I,1.8,0.8,2);
    break; }

  case 'plank': {
    inkRect(g,0,0,w,h,sd,C.paper2,I,2,1,2);
    hatch(g,1,4,w-2,h-4,7,I,0.16,1);
    break; }

  /* ================= CHAPTER THREE — the evergreen forest ================ */

  case 'trunk': {              // a Douglas fir: deep furrowed bark, moss up one side
    const bark='#5b4b3c', bark2='#6d5c4a', mossc='#6f7f4e';
    g.beginPath();
    g.moveTo(w*0.10,h); g.quadraticCurveTo(w*0.20,h*0.45,w*0.26,0);
    g.lineTo(w*0.76,0); g.quadraticCurveTo(w*0.82,h*0.45,w*0.94,h);
    g.closePath();
    g.fillStyle=bark; g.fill(); g.strokeStyle=I; g.lineWidth=2.4; g.stroke();
    g.save(); g.clip();
    g.strokeStyle=bark2; g.lineWidth=3.2; g.globalAlpha=0.85;
    for(let i=0;i<7;i++){
      const x0=w*(0.16+i*0.11)+hash(sd+i)*3;
      g.beginPath(); g.moveTo(x0,h);
      g.quadraticCurveTo(x0+hash(sd+i*3)*7,h*0.5,x0+hash(sd+i*5)*5,-4); g.stroke();
    }
    g.strokeStyle='#3f3327'; g.lineWidth=1.5; g.globalAlpha=0.7;
    for(let i=0;i<6;i++){
      const x0=w*(0.20+i*0.12)+hash(sd+i*7)*4;
      g.beginPath(); g.moveTo(x0,h); g.quadraticCurveTo(x0+hash(sd+i)*6,h*0.5,x0+hash(sd+i*9)*4,-4); g.stroke();
    }
    g.globalAlpha=0.55; g.fillStyle=mossc;                 // moss creeping up the north side
    for(let i=0;i<9;i++){
      const yy=h-hash01(sd+i*2.3)*h*0.62;
      g.beginPath(); g.ellipse(w*0.16+hash01(sd+i)*w*0.24, yy, 5+hash01(sd+i*5)*6, 3+hash01(sd+i*3)*4,0,0,6.3); g.fill();
    }
    g.restore(); g.globalAlpha=1;
    break; }

  case 'canopy': {             // dark boughs overhead — the far layer
    const dark='#3d5138', mid='#4a6142', deep='#31422c';
    for(let i=0;i<7;i++){
      const cx=w*(0.06+i*0.15)+hash(sd+i)*10, cy=h*(0.20+hash01(sd+i*3)*0.55);
      const mass=()=>{ g.beginPath();
        for(let k=0;k<9;k++){
          const a=k/9*6.283, r=(0.5+hash01(sd+i+k)*0.5);
          g.lineTo(cx+Math.cos(a)*w*0.11*r*2, cy+Math.sin(a)*h*0.17*r*2);
        }
        g.closePath(); };
      g.fillStyle= i%2?dark:mid; g.globalAlpha=0.9;
      mass(); g.fill();
      // needle-cluster texture inside the mass, and a soft ink edge below
      g.save(); mass(); g.clip();
      g.strokeStyle=deep; g.lineWidth=1.2; g.lineCap='round'; g.globalAlpha=0.55;
      for(let k=0;k<10;k++){
        const px2=cx+hash(sd+i*5+k)*w*0.16, py=cy+hash(sd+i*9+k*3)*h*0.24;
        g.beginPath(); g.moveTo(px2,py);
        g.lineTo(px2+3+hash(sd+k)*2, py+4+hash01(sd+i+k)*4); g.stroke();
      }
      g.globalAlpha=0.30; g.fillStyle=deep;
      g.beginPath(); g.ellipse(cx,cy+h*0.14,w*0.13,h*0.10,0,0,6.3); g.fill();
      g.restore();
      g.strokeStyle=I; g.lineWidth=1.1; g.globalAlpha=0.22;
      mass(); g.stroke();
      g.globalAlpha=1;
    }
    break; }

  case 'boughs': {             // a fringe of needles hanging into frame
    g.strokeStyle='#42583c'; g.lineCap='round';
    for(let i=0;i<Math.max(5,Math.round(w/26));i++){
      const x0=hash01(sd+i*3)*w, len=h*(0.4+hash01(sd+i)*0.6);
      g.lineWidth=3.0;
      g.beginPath(); g.moveTo(x0,0); g.quadraticCurveTo(x0+hash(sd+i*5)*12,len*0.6,x0+hash(sd+i*7)*20,len); g.stroke();
      g.lineWidth=1.4; g.strokeStyle='#546b49';
      for(let k=1;k<5;k++){
        const t=k/5, px=x0+hash(sd+i*5)*12*t, py=len*t;
        g.beginPath(); g.moveTo(px,py); g.lineTo(px-7,py+5); g.moveTo(px,py); g.lineTo(px+7,py+5); g.stroke();
      }
      g.strokeStyle='#42583c';
    }
    break; }

  case 'fern': {               // sword fern: arching fronds from a central crown
    g.lineCap='round';
    const n=Math.max(5,Math.round(w/16));
    for(let i=0;i<n;i++){
      const t=(i/(n-1))*2-1;
      const tipx=w*0.5+t*w*0.52, tipy=h*(0.06+Math.abs(t)*0.36);
      g.strokeStyle=I; g.lineWidth=2.6;
      g.beginPath(); g.moveTo(w*0.5,h); g.quadraticCurveTo(w*0.5+t*w*0.24,h*0.42,tipx,tipy); g.stroke();
      g.strokeStyle= i%2?'#5c7a41':'#6b8a4c'; g.lineWidth=1.6;
      g.beginPath(); g.moveTo(w*0.5,h); g.quadraticCurveTo(w*0.5+t*w*0.24,h*0.42,tipx,tipy); g.stroke();
      for(let k=1;k<6;k++){                       // pinnae
        const u=k/6;
        const px=lerp(w*0.5, tipx, u)+ (w*0.5+t*w*0.24-w*0.5)*(1-u)*u*2;
        const py=lerp(h, tipy, u);
        g.lineWidth=1.2;
        g.beginPath(); g.moveTo(px,py); g.lineTo(px-4*Math.sign(t||1),py-4); g.stroke();
        g.beginPath(); g.moveTo(px,py); g.lineTo(px+3*Math.sign(t||1),py+3); g.stroke();
      }
    }
    break; }

  case 'salal': {              // low glossy shrub
    for(let i=0;i<7;i++){
      const x0=w*(0.08+i*0.13)+hash(sd+i)*4, y0=h-hash01(sd+i*3)*h*0.6;
      inkEllipse(g,x0,y0,w*0.11,h*0.24,sd+i*3,i%2?'#4d6740':'#5b7648',I,1.5);
    }
    break; }

  case 'mosslog': {            // fallen log, thick moss along the top
    inkRect(g,0,h*0.24,w,h*0.76,sd,'#6b5a48',I,2.3,1.1,3);
    g.save(); g.beginPath(); inkRectPath(g,0,h*0.24,w,h*0.76,sd,1.1,3); g.clip();
    g.strokeStyle='#54473a'; g.lineWidth=1.4; g.globalAlpha=0.7;
    for(let i=0;i<Math.round(w/22);i++){
      const x0=i*22+hash(sd+i)*6;
      g.beginPath(); g.moveTo(x0,h*0.3); g.lineTo(x0+hash(sd+i*3)*6,h); g.stroke();
    }
    g.restore(); g.globalAlpha=1;
    // the moss cap
    g.beginPath(); g.moveTo(0,h*0.30);
    for(let x=0;x<=w;x+=13) g.lineTo(x, h*0.30-6-Math.abs(Math.sin(x*0.07+sd))*7-hash01(sd+x)*4);
    g.lineTo(w,h*0.34); g.lineTo(0,h*0.34); g.closePath();
    g.fillStyle='#6f8a4b'; g.fill(); g.strokeStyle=I; g.lineWidth=1.8; g.stroke();
    g.globalAlpha=0.4; g.fillStyle='#8aa35f';
    for(let i=0;i<Math.round(w/18);i++){
      g.beginPath(); g.ellipse(i*18+hash01(sd+i)*10,h*0.27,6,3,0,0,6.3); g.fill();
    }
    g.globalAlpha=1;
    // end grain
    inkEllipse(g,3,h*0.62,5,h*0.30,sd+7,'#8a7358',I,2);
    break; }

  case 'stump': {              // broken stump with a mossy crown
    g.beginPath();
    g.moveTo(w*0.06,h); g.lineTo(w*0.14,h*0.16); g.lineTo(w*0.86,h*0.12); g.lineTo(w*0.94,h);
    g.closePath(); g.fillStyle='#5f5041'; g.fill(); g.strokeStyle=I; g.lineWidth=2.3; g.stroke();
    g.strokeStyle='#493d31'; g.lineWidth=1.6; g.globalAlpha=0.7;
    for(let i=0;i<5;i++){ const x0=w*(0.2+i*0.15);
      g.beginPath(); g.moveTo(x0,h); g.lineTo(x0+hash(sd+i)*5,h*0.18); g.stroke(); }
    g.globalAlpha=1;
    inkEllipse(g,w*0.5,h*0.14,w*0.40,h*0.10,sd,'#7d8f52',I,2);
    g.globalAlpha=0.45; g.fillStyle='#95a663';
    for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(w*(0.24+i*0.13),h*0.12,5,2.6,0,0,6.3); g.fill(); }
    g.globalAlpha=1;
    break; }

  case 'snag': {               // a bleached standing dead tree
    g.strokeStyle=I; g.lineWidth=w*0.5;
    g.beginPath(); g.moveTo(w*0.5,h); g.lineTo(w*0.42,0); g.stroke();
    g.strokeStyle='#9c907e'; g.lineWidth=w*0.5-3.4;
    g.beginPath(); g.moveTo(w*0.5,h); g.lineTo(w*0.42,0); g.stroke();
    g.strokeStyle=I; g.lineWidth=4.4; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.46,h*0.22); g.lineTo(w*1.3,h*0.06); g.stroke();
    g.strokeStyle='#9c907e'; g.lineWidth=2.6;
    g.beginPath(); g.moveTo(w*0.46,h*0.22); g.lineTo(w*1.3,h*0.06); g.stroke();
    break; }

  case 'eaglenest': {          // a big stick nest wedged in a crotch of branches
    g.strokeStyle=I; g.lineWidth=5.2;
    g.beginPath(); g.moveTo(w*0.5,h); g.lineTo(w*0.16,h*0.42); g.moveTo(w*0.5,h); g.lineTo(w*0.88,h*0.40); g.stroke();
    g.strokeStyle='#6b5a45'; g.lineWidth=3.2;
    g.beginPath(); g.moveTo(w*0.5,h); g.lineTo(w*0.16,h*0.42); g.moveTo(w*0.5,h); g.lineTo(w*0.88,h*0.40); g.stroke();
    // loose sticks bristling out all round the rim, before the bowl itself
    g.strokeStyle=I; g.lineWidth=2.6; g.lineCap='round';
    for(let i=0;i<26;i++){
      const a=(i/26)*Math.PI*2, r0=0.86+hash01(sd+i)*0.5;
      const cx=w*0.5+Math.cos(a)*w*0.44, cy=h*0.46+Math.sin(a)*h*0.28;
      g.beginPath(); g.moveTo(cx,cy);
      g.lineTo(cx+Math.cos(a+hash(sd+i)*0.7)*w*0.13*r0, cy+Math.sin(a+hash(sd+i*3)*0.7)*h*0.13*r0);
      g.stroke();
    }
    // the nest bowl — a lumpy mass, not a disc
    const bowl=()=>{
      g.beginPath();
      for(let i=0;i<=22;i++){
        const a=(i/22)*Math.PI*2, r=1+Math.sin(a*3.4+sd)*0.09+hash01(sd+i)*0.10;
        const px=w*0.5+Math.cos(a)*w*0.46*r, py=h*0.46+Math.sin(a)*h*0.30*r;
        i?g.lineTo(px,py):g.moveTo(px,py);
      }
      g.closePath();
    };
    bowl();
    g.fillStyle='#7a6748'; g.fill(); g.strokeStyle=I; g.lineWidth=2.4; g.stroke();
    g.save(); bowl(); g.clip();
    g.strokeStyle='#5b4a35'; g.lineWidth=1.7; g.lineCap='round';
    for(let i=0;i<20;i++){
      const y0=h*(0.20+hash01(sd+i)*0.52), x0=hash01(sd+i*3)*w;
      g.beginPath(); g.moveTo(x0-14,y0+hash(sd+i)*4); g.lineTo(x0+16,y0-hash(sd+i*5)*4); g.stroke();
    }
    g.strokeStyle='#93805f'; g.lineWidth=1.2;
    for(let i=0;i<14;i++){
      const y0=h*(0.22+hash01(sd+i*7)*0.46), x0=hash01(sd+i*11)*w;
      g.beginPath(); g.moveTo(x0-12,y0); g.lineTo(x0+13,y0-hash(sd+i)*5); g.stroke();
    }
    g.restore();
    // the hollow of the bowl, and a rim highlight
    g.globalAlpha=0.42; g.fillStyle='#4c3f2c';
    g.beginPath(); g.ellipse(w*0.5,h*0.34,w*0.30,h*0.10,0,0,6.3); g.fill();
    g.strokeStyle='#a08a66'; g.lineWidth=2; g.globalAlpha=0.6;
    g.beginPath(); g.ellipse(w*0.5,h*0.30,w*0.40,h*0.12,0,3.4,6.1); g.stroke(); g.globalAlpha=1;
    break; }

  case 'roots': {              // a mossy earth bank with roots breaking out of it
    const top=Math.min(h*0.30,14);   // the cap sits a fixed depth below the top edge,
                                     // so a tall bank still lines up with its step
    // the bank itself
    g.beginPath();
    g.moveTo(0,h);
    g.quadraticCurveTo(w*0.04,top+7,w*0.14,top+3);
    for(let x=w*0.14;x<=w*0.86;x+=w*0.12)
      g.lineTo(x, top+2+Math.sin(x*0.08+sd)*2.4);
    g.quadraticCurveTo(w*0.96,top+4,w,h);
    g.closePath();
    g.fillStyle='#5e5240'; g.fill(); g.strokeStyle=I; g.lineWidth=2.3; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.42; g.fillStyle='#463c2e';                 // damp earth under the lip
    g.fillRect(0,h*0.62,w,h);
    // roots breaking out of the face and running down
    g.globalAlpha=1; g.lineCap='round';
    for(let i=0;i<5;i++){
      const x0=w*(0.08+i*0.20)+hash(sd+i)*7;
      g.strokeStyle=I; g.lineWidth=5.2;
      g.beginPath(); g.moveTo(x0,top+2);
      g.quadraticCurveTo(x0+hash(sd+i*3)*16,h*0.62,x0+hash(sd+i*5)*26,h+3); g.stroke();
      g.strokeStyle='#7a6449'; g.lineWidth=3.2;
      g.beginPath(); g.moveTo(x0,top+2);
      g.quadraticCurveTo(x0+hash(sd+i*3)*16,h*0.62,x0+hash(sd+i*5)*26,h+3); g.stroke();
    }
    g.globalAlpha=0.5; g.fillStyle='#8f8877';                  // pebbles in the soil
    for(let i=0;i<9;i++){
      g.beginPath(); g.ellipse(hash01(sd+i*7)*w,top+8+hash01(sd+i*2)*(h-top-10),2.4,1.7,0,0,6.3); g.fill();
    }
    g.restore(); g.globalAlpha=1;
    // the moss cap along the top edge
    g.beginPath(); g.moveTo(0,top+6);
    for(let x=0;x<=w;x+=11) g.lineTo(x, top+2-Math.abs(Math.sin(x*0.06+sd))*5-hash01(sd+x)*3);
    g.lineTo(w,top+7); g.closePath();
    g.fillStyle='#6f8a4b'; g.fill(); g.strokeStyle=I; g.lineWidth=1.8; g.stroke();
    g.globalAlpha=0.42; g.fillStyle='#93ab66';
    for(let i=0;i<Math.max(3,Math.round(w/20));i++){
      g.beginPath(); g.ellipse(i*20+hash01(sd+i)*12,top-1,6,2.6,0,0,6.3); g.fill();
    }
    g.globalAlpha=1;
    break; }

  case 'mossrock': {
    inkEllipse(g,w*0.5,h*0.62,w*0.5,h*0.46,sd,'#77726a',I,2.2);
    g.save(); g.beginPath(); g.ellipse(w*0.5,h*0.62,w*0.5,h*0.46,0,0,6.3); g.clip();
    g.fillStyle='#6f8a4b'; g.globalAlpha=0.75;
    g.beginPath(); g.ellipse(w*0.48,h*0.24,w*0.44,h*0.20,0,0,6.3); g.fill();
    g.globalAlpha=0.30; g.fillStyle='#3a352d';
    g.beginPath(); g.ellipse(w*0.5,h*1.0,w*0.5,h*0.26,0,0,6.3); g.fill();
    g.restore(); g.globalAlpha=1;
    break; }

  case 'toadstool': {
    for(let i=0;i<3;i++){
      const x0=w*(0.2+i*0.3), hh=h*(0.5+hash01(sd+i)*0.5);
      g.strokeStyle=I; g.lineWidth=3.6; g.beginPath(); g.moveTo(x0,h); g.lineTo(x0,h-hh*0.6); g.stroke();
      g.strokeStyle='#efe7d6'; g.lineWidth=2.0; g.beginPath(); g.moveTo(x0,h); g.lineTo(x0,h-hh*0.6); g.stroke();
      inkEllipse(g,x0,h-hh*0.62,w*0.13,hh*0.22,sd+i,'#a86a4a',I,1.6);
    }
    break; }

  /* ================= CHAPTER FOUR — the wildlife beach =================== */

  case 'dune': {               // a low sand mound crowned with dune grass
    g.beginPath(); g.moveTo(0,h);
    for(let x=0;x<=w;x+=12){
      const u=x/w;
      g.lineTo(x, h - Math.sin(u*Math.PI)*h*0.92 - hash01(sd+x)*4);
    }
    g.lineTo(w,h); g.closePath();
    g.fillStyle='#bdb49f'; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    g.save(); g.beginPath(); g.moveTo(0,h);
    for(let x=0;x<=w;x+=12){ const u=x/w; g.lineTo(x, h-Math.sin(u*Math.PI)*h*0.92-hash01(sd+x)*4); }
    g.lineTo(w,h); g.closePath(); g.clip();
    g.fillStyle='#a49b86'; g.globalAlpha=0.5;
    g.beginPath(); g.ellipse(w*0.5,h*1.3,w*0.6,h*0.7,0,0,6.3); g.fill();
    g.restore(); g.globalAlpha=1;
    g.lineCap='round';
    for(let i=0;i<Math.round(w/13);i++){
      const x0=hash01(sd+i*3)*w, u=x0/w;
      const base=h-Math.sin(u*Math.PI)*h*0.92;
      const lean=hash(sd+i)*0.7;
      g.strokeStyle=I; g.lineWidth=2.0;
      g.beginPath(); g.moveTo(x0,base); g.quadraticCurveTo(x0+lean*8,base-11,x0+lean*20,base-19); g.stroke();
      g.strokeStyle= i%2?'#9fa87e':'#b6ae8a'; g.lineWidth=1.1;
      g.beginPath(); g.moveTo(x0,base); g.quadraticCurveTo(x0+lean*8,base-11,x0+lean*20,base-19); g.stroke();
    }
    break; }

  case 'haulrock': {           // a big smooth boulder seals lie on
    g.beginPath();
    g.moveTo(0,h);
    g.quadraticCurveTo(w*0.06,h*0.36,w*0.34,h*0.10);
    g.quadraticCurveTo(w*0.66,h*-0.04,w*0.90,h*0.28);
    g.quadraticCurveTo(w*1.02,h*0.56,w,h);
    g.closePath();
    g.fillStyle='#8c877d'; g.fill(); g.strokeStyle=I; g.lineWidth=2.6; g.stroke();
    g.save(); g.clip();
    g.fillStyle='#5f5a51'; g.globalAlpha=0.75;                // wet lower half
    g.fillRect(0,h*0.60,w,h*0.5);
    g.globalAlpha=0.42; g.fillStyle='#4d5b39';                // algae staining
    for(let i=0;i<7;i++) { g.beginPath(); g.ellipse(hash01(sd+i)*w,h*(0.55+hash01(sd+i*3)*0.3),w*0.12,h*0.07,0,0,6.3); g.fill(); }
    g.globalAlpha=0.55; g.fillStyle='#e8e2d2';                // barnacle flecks
    for(let i=0;i<26;i++) { g.beginPath(); g.arc(hash01(sd+i*5)*w,h*(0.5+hash01(sd+i*7)*0.45),0.9+hash01(sd+i)*1.1,0,6.3); g.fill(); }
    g.globalAlpha=0.20; g.fillStyle='#fff';
    g.beginPath(); g.ellipse(w*0.42,h*0.22,w*0.22,h*0.09,-0.2,0,6.3); g.fill();
    g.restore(); g.globalAlpha=1;
    break; }

  case 'tidepool': {
    g.beginPath(); g.ellipse(w*0.5,h*0.5,w*0.5,h*0.5,0,0,6.3);
    g.fillStyle='#7d97a0'; g.fill(); g.strokeStyle=C.ink2; g.lineWidth=1.7; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.5; g.strokeStyle='#e7efee'; g.lineWidth=1.3;
    for(let i=0;i<4;i++){ g.beginPath(); g.ellipse(w*0.5,h*0.5,w*(0.16+i*0.11),h*(0.14+i*0.10),0,0,6.3); g.stroke(); }
    g.globalAlpha=0.55; g.fillStyle='#4e6540';
    for(let i=0;i<6;i++) { g.beginPath(); g.ellipse(hash01(sd+i)*w,h*(0.3+hash01(sd+i*3)*0.6),w*0.09,h*0.13,0,0,6.3); g.fill(); }
    g.restore(); g.globalAlpha=1;
    break; }

  case 'bullkelp': {           // bull kelp washed up: a long stipe and a round bulb
    g.strokeStyle=I; g.lineWidth=5.2; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.03,h*0.92); g.quadraticCurveTo(w*0.5,h*0.62,w*0.80,h*0.42); g.stroke();
    g.strokeStyle='#5a4a33'; g.lineWidth=3.2;
    g.beginPath(); g.moveTo(w*0.03,h*0.92); g.quadraticCurveTo(w*0.5,h*0.62,w*0.80,h*0.42); g.stroke();
    inkEllipse(g,w*0.84,h*0.36,w*0.10,h*0.26,sd,'#6d5a3c',I,2);
    g.strokeStyle='#4e4028'; g.lineWidth=2.4;
    for(let i=0;i<5;i++){
      g.beginPath(); g.moveTo(w*0.86,h*0.14);
      g.quadraticCurveTo(w*(0.92+i*0.02),h*(0.02+i*0.05),w*(0.99),h*(0.10+i*0.14)); g.stroke();
    }
    break; }

  case 'logtangle': {          // a heap of bleached driftwood
    for(let i=0;i<7;i++){
      const ang=-0.5+hash01(sd+i)*1.0;
      const len=w*(0.42+hash01(sd+i*3)*0.5), th=5+hash01(sd+i*5)*5;
      const x0=w*(0.08+hash01(sd+i*7)*0.5), y0=h-3-hash01(sd+i*2)*(h-10);
      g.save(); g.translate(x0,y0); g.rotate(ang);
      g.strokeStyle=I; g.lineCap='round'; g.lineWidth=th+2.6;
      g.beginPath(); g.moveTo(0,0); g.lineTo(len,0); g.stroke();
      g.strokeStyle= i%2?'#d8d2c1':'#c6bfae'; g.lineWidth=th;
      g.beginPath(); g.moveTo(0,0); g.lineTo(len,0); g.stroke();
      g.strokeStyle='#a79e8b'; g.lineWidth=0.9; g.globalAlpha=0.7;
      for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(len*k/4,-th*0.3); g.lineTo(len*k/4+5,th*0.3); g.stroke(); }
      g.globalAlpha=1; g.restore();
    }
    break; }

  /* ================= FROG ROCK and its companion ========================= */

  case 'frogrock': {          // the painted boulder on the corner, since 1971
    const GRN='#3ea23f', GRN2='#2f7f31', GRNL='#5cbb56', RED='#c8322c', RED2='#a5241f';
    const STONE='#8f897c', STONE2='#6f695e', STONE3='#a8a294';
    /* the two boulders as PATHS, reused for stone, paint and weathering */
    const lower=()=>{ g.beginPath();
      g.moveTo(w*0.02,h);
      g.quadraticCurveTo(w*0.00,h*0.72,w*0.14,h*0.60);
      g.quadraticCurveTo(w*0.44,h*0.50,w*0.74,h*0.56);
      g.quadraticCurveTo(w*1.00,h*0.62,w*0.98,h);
      g.closePath(); };
    const upper=()=>{ g.beginPath();
      g.moveTo(w*0.10,h*0.60);
      g.quadraticCurveTo(w*0.06,h*0.28,w*0.26,h*0.12);
      g.quadraticCurveTo(w*0.50,h*-0.02,w*0.74,h*0.10);
      g.quadraticCurveTo(w*0.94,h*0.22,w*0.90,h*0.58);
      g.quadraticCurveTo(w*0.50,h*0.68,w*0.10,h*0.60);
      g.closePath(); };
    /* --- 1. the STONE first: a real glacial erratic under everything --- */
    for(const path of [lower,upper]){
      path(); g.fillStyle=STONE; g.fill();
      g.save(); path(); g.clip();
      // granite speckle
      g.fillStyle=STONE2;
      for(let i=0;i<40;i++){
        g.globalAlpha=0.20+hash01(sd+i*3)*0.25;
        g.beginPath();
        g.ellipse(w*hash01(sd+i*1.7),h*hash01(sd+i*2.9),1.2+hash01(sd+i)*2.2,0.9+hash01(sd+i*5)*1.6,hash(sd+i),0,6.3);
        g.fill();
      }
      g.globalAlpha=1; g.restore();
    }
    /* --- 2. the PAINT: brushed on, not printed. It stops short of the
       ground and the deepest hollows, and the coats do not quite agree --- */
    const paint=(path,base,lite,dark)=>{
      g.save(); path(); g.clip();
      g.globalAlpha=0.94; g.fillStyle=base;
      path(); g.fill();
      // the paint never reaches the dirt: a wavering margin of bare stone,
      // higher where the brush gave up, with a run or two of drips
      g.globalAlpha=1; g.fillStyle=STONE;
      g.beginPath(); g.moveTo(-4,h+4);
      for(let x2=-4;x2<=w+4;x2+=9)
        g.lineTo(x2,h*(0.930+hash01(sd+x2*0.7)*0.045+Math.sin(x2/34+sd)*0.012));
      g.lineTo(w+4,h+4); g.closePath(); g.fill();
      g.fillStyle=STONE2; g.globalAlpha=0.45;
      g.beginPath(); g.moveTo(-4,h+4);
      for(let x2=-4;x2<=w+4;x2+=11)
        g.lineTo(x2,h*(0.958+hash01(sd+x2*1.3)*0.03));
      g.lineTo(w+4,h+4); g.closePath(); g.fill();
      // two drips of paint reaching down into the bare margin
      g.globalAlpha=0.85; g.strokeStyle=base; g.lineWidth=2.2; g.lineCap='round';
      for(const dq of [0.30,0.68]){
        const dx2=w*dq+hash(sd+dq*31)*4;
        g.beginPath(); g.moveTo(dx2,h*0.93);
        g.quadraticCurveTo(dx2+hash(sd+dq)*2,h*0.955,dx2+hash(sd+dq*7)*3,h*0.975); g.stroke();
      }
      // brush direction: broad strokes following the dome
      g.globalAlpha=0.30; g.strokeStyle=lite; g.lineWidth=w*0.02; g.lineCap='round';
      for(let i=0;i<6;i++){
        const t2=i/5, yy=h*(0.10+t2*0.5);
        g.beginPath(); g.moveTo(w*(0.16+t2*0.06),yy+h*0.06);
        g.quadraticCurveTo(w*0.5,yy-h*0.05,w*(0.84-t2*0.05),yy+h*0.06); g.stroke();
      }
      // form shadow in the paint itself
      g.globalAlpha=0.25; g.fillStyle=dark;
      g.beginPath(); g.ellipse(w*0.62,h*0.58,w*0.36,h*0.11,0.06,0,6.3); g.fill();
      g.globalAlpha=0.22;
      g.beginPath(); g.ellipse(w*0.5,h*1.0,w*0.55,h*0.22,0,0,6.3); g.fill();
      g.restore();
    };
    paint(lower,GRN2,GRNL,'#1f5a22');
    paint(upper,GRN,GRNL,GRN2);
    /* --- 3. CHIPS: nicks where decades of repaints flaked to bare stone --- */
    const chips=[[0.13,0.55,2.8],[0.31,0.10,3.4],[0.58,0.02,2.6],[0.83,0.30,3.0],
                 [0.90,0.55,2.4],[0.07,0.82,3.2],[0.93,0.80,2.6],[0.47,0.63,2.2]];
    for(let i=0;i<chips.length;i++){
      const cx2=w*chips[i][0]+hash(sd+i*7)*3, cy2=h*chips[i][1]+hash(sd+i*3)*3, r2=chips[i][2];
      g.fillStyle=STONE3;
      g.beginPath();
      for(let k=0;k<6;k++){ const a=k/6*6.283, rr=r2*(0.7+hash01(sd+i*9+k)*0.6);
        k?g.lineTo(cx2+Math.cos(a)*rr,cy2+Math.sin(a)*rr):g.moveTo(cx2+Math.cos(a)*rr,cy2+Math.sin(a)*rr); }
      g.closePath(); g.fill();
      g.strokeStyle=STONE2; g.lineWidth=0.8; g.globalAlpha=0.7; g.stroke(); g.globalAlpha=1;
    }
    /* --- 4. WEATHERING: rain streaks and a hatch of grime over the paint --- */
    g.save(); upper(); g.clip();
    g.strokeStyle='#24501f'; g.globalAlpha=0.20; g.lineWidth=1.2; g.lineCap='round';
    for(let i=0;i<5;i++){
      const x0=w*(0.2+i*0.15)+hash(sd+i*5)*4;
      g.beginPath(); g.moveTo(x0,h*0.16); g.quadraticCurveTo(x0+hash(sd+i)*3,h*0.38,x0+hash(sd+i*3)*5,h*0.56); g.stroke();
    }
    hatch(g,w*0.06,h*0.30,w*0.88,h*0.34,9,I,0.07,1);
    g.restore();
    g.save(); lower(); g.clip();
    hatch(g,w*0.02,h*0.66,w*0.96,h*0.34,10,I,0.07,1);
    g.restore(); g.globalAlpha=1;
    /* --- 5. the INK: wobbled contours over everything, two weights --- */
    g.strokeStyle=I; g.lineWidth=2.6;
    lower(); g.stroke();
    g.strokeStyle=I; g.lineWidth=2.8;
    upper(); g.stroke();
    // interior stone crease lines, texture weight
    g.strokeStyle=I; g.lineWidth=1.0; g.globalAlpha=0.4;
    inkLine(g,w*0.14,h*0.60,w*0.44,h*0.545,sd+31,1.4);
    inkLine(g,w*0.55,h*0.545,w*0.86,h*0.585,sd+37,1.4);
    g.globalAlpha=1;
    /* the eyes — oversized, white with heavy painted rims. Painted by hand
       on a boulder: the two rims are not quite the same thickness, the
       whites carry a little grime, and thin ink holds the edges. */
    const ey=h*0.19, er=w*0.115;
    for(let i=0;i<2;i++){
      const ex=w*(0.33+i*0.34)+hash(sd+i)*2;
      inkEllipse(g,ex,ey,er,er*0.96,sd+i*9,'#f0eddf','#17263f',w*(0.028+i*0.005));
      g.strokeStyle=I; g.lineWidth=1.0; g.globalAlpha=0.5;
      g.beginPath(); g.ellipse(ex,ey,er+w*0.017,er*0.96+w*0.017,0,0,6.3); g.stroke();
      g.globalAlpha=1;
      // grime settling in the lower half of the white
      g.save(); g.globalAlpha=0.10; g.fillStyle='#7d7566';
      g.beginPath(); g.ellipse(ex,ey+er*0.45,er*0.8,er*0.4,0,0,6.3); g.fill(); g.restore();
      g.fillStyle='#14161a';
      g.beginPath(); g.ellipse(ex+ (i?1.5:-1.0), ey+er*0.10, er*0.40, er*0.52,0,0,6.3); g.fill();
      g.fillStyle='rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(ex-er*0.16,ey-er*0.22,er*0.14,0,6.3); g.fill();
    }
    /* the big red lips, and the tongue lolling off to one side */
    g.beginPath();
    g.moveTo(w*0.20,h*0.40);
    g.quadraticCurveTo(w*0.34,h*0.30,w*0.50,h*0.35);
    g.quadraticCurveTo(w*0.66,h*0.40,w*0.80,h*0.36);
    g.quadraticCurveTo(w*0.70,h*0.52,w*0.50,h*0.53);
    g.quadraticCurveTo(w*0.30,h*0.52,w*0.20,h*0.40);
    g.closePath();
    g.fillStyle=RED; g.fill(); g.strokeStyle=RED2; g.lineWidth=2.0; g.stroke();
    g.strokeStyle=I; g.lineWidth=1.1; g.globalAlpha=0.55; g.stroke(); g.globalAlpha=1;
    g.globalAlpha=0.35; g.strokeStyle='#f0c0b6'; g.lineWidth=1.6;
    g.beginPath(); g.moveTo(w*0.28,h*0.40); g.quadraticCurveTo(w*0.50,h*0.36,w*0.72,h*0.39); g.stroke();
    g.globalAlpha=1;
    /* the tongue — it doubles as a little platform in the level */
    g.beginPath();
    g.moveTo(w*0.74,h*0.40);
    g.quadraticCurveTo(w*0.98,h*0.36,w*1.10,h*0.44);
    g.quadraticCurveTo(w*1.16,h*0.50,w*1.06,h*0.54);
    g.quadraticCurveTo(w*0.90,h*0.58,w*0.74,h*0.50);
    g.closePath();
    g.fillStyle=RED; g.fill(); g.strokeStyle=RED2; g.lineWidth=2.2; g.stroke();
    g.strokeStyle=I; g.lineWidth=1.1; g.globalAlpha=0.55; g.stroke(); g.globalAlpha=1;
    g.globalAlpha=0.3; g.strokeStyle='#f0c0b6'; g.lineWidth=1.4;
    g.beginPath(); g.moveTo(w*0.82,h*0.46); g.lineTo(w*1.06,h*0.46); g.stroke();
    // paint wearing thin along the tongue's top edge
    g.globalAlpha=0.30; g.fillStyle='#8f897c';
    g.beginPath(); g.ellipse(w*0.92,h*0.415,w*0.045,h*0.010,-0.1,0,6.3); g.fill();
    g.globalAlpha=1;
    break; }

  case 'ladybugrock': {       // the small painted companion beside the frog
    const RED='#bf2f2b';
    const shape=()=>{ g.beginPath();
      g.moveTo(w*0.04,h);
      g.quadraticCurveTo(w*0.00,h*0.44,w*0.28,h*0.16);
      g.quadraticCurveTo(w*0.58,h*-0.06,w*0.84,h*0.22);
      g.quadraticCurveTo(w*1.02,h*0.44,w*0.96,h);
      g.closePath(); };
    /* stone first */
    shape(); g.fillStyle='#8f897c'; g.fill();
    g.save(); shape(); g.clip();
    g.fillStyle='#6f695e';
    for(let i=0;i<14;i++){
      g.globalAlpha=0.2+hash01(sd+i*3)*0.25;
      g.beginPath(); g.ellipse(w*hash01(sd+i*1.7),h*hash01(sd+i*2.3),1.1+hash01(sd+i)*1.6,0.8+hash01(sd+i*5)*1.2,0,0,6.3); g.fill();
    }
    /* the red coat, brushed, stopping shy of the dirt */
    g.globalAlpha=0.94; g.fillStyle=RED; shape(); g.fill();
    g.globalAlpha=1; g.fillStyle='#8f897c';
    g.beginPath(); g.ellipse(w*0.5,h*1.03,w*0.56,h*0.09,0,0,6.3); g.fill();
    g.fillStyle='#1c1b1a';                       // the head band and the spots
    g.beginPath(); g.moveTo(w*0.02,h*0.62); g.quadraticCurveTo(w*0.24,h*0.34,w*0.40,h*0.30);
    g.lineTo(w*0.36,h); g.lineTo(w*0.00,h); g.closePath(); g.fill();
    for(let i=0;i<4;i++){
      g.beginPath(); g.ellipse(w*(0.52+ (i%2)*0.24), h*(0.36+Math.floor(i/2)*0.30), w*0.075, h*0.10,0,0,6.3); g.fill();
    }
    // brush sheen + form shadow in the paint
    g.globalAlpha=0.16; g.strokeStyle='#e8867e'; g.lineWidth=w*0.03; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.30,h*0.30); g.quadraticCurveTo(w*0.55,h*0.16,w*0.76,h*0.30); g.stroke();
    g.globalAlpha=0.28; g.fillStyle='#000';
    g.beginPath(); g.ellipse(w*0.5,h*1.06,w*0.55,h*0.24,0,0,6.3); g.fill();
    // grime hatch
    hatch(g,0,h*0.5,w,h*0.5,8,I,0.08,1);
    g.restore(); g.globalAlpha=1;
    /* chips to bare stone */
    for(const c of [[0.30,0.14],[0.78,0.26],[0.10,0.72],[0.60,0.05]]){
      const cx2=w*c[0]+hash(sd+c[0]*9)*2, cy2=h*c[1];
      g.fillStyle='#a8a294';
      g.beginPath();
      for(let k=0;k<6;k++){ const a=k/6*6.283, rr=2.0*(0.7+hash01(sd+cx2+k)*0.6);
        k?g.lineTo(cx2+Math.cos(a)*rr,cy2+Math.sin(a)*rr):g.moveTo(cx2+Math.cos(a)*rr,cy2+Math.sin(a)*rr); }
      g.closePath(); g.fill();
    }
    shape(); g.strokeStyle=I; g.lineWidth=2.4; g.stroke();
    inkEllipse(g,w*0.16,h*0.52,w*0.075,h*0.10,sd,'#f4f2ea',I,1.5);   // the little white eye
    g.fillStyle='#14161a';
    g.beginPath(); g.arc(w*0.17,h*0.53,w*0.030,0,6.3); g.fill();
    break; }

  case 'firwall': {           // a dense stand of firs closing off the corner
    /* three ranks of properly drawn firs: the far rank pale and simple, the
       near rank darker with visible boughs — same ink at every depth */
    const RANKS=[
      {n:6, col:'#576850', col2:'#4c5d46', al:0.55, ink:0.14, hs:0.72},
      {n:7, col:'#485942', col2:'#3e4f3a', al:0.78, ink:0.22, hs:0.86},
      {n:7, col:'#3c4c37', col2:'#31402c', al:0.95, ink:0.30, hs:1.00}
    ];
    for(let r=0;r<3;r++){
      const R=RANKS[r], step=w/R.n;
      for(let i=0;i<=R.n;i++){
        const tx=i*step-step/2+hash(sd+i+r*9)*step*0.28;
        const th=h*(0.44+hash01(sd+i*3+r)*0.50)*R.hs;
        inkFir(g,tx,h+2,th,sd+i*17+r*53,
          {col:R.col,col2:R.col2,alpha:R.al,inkAlpha:R.ink,w:th*0.26,
           bark:'#453a2c',lw:r===0?0.7:1.0});
      }
    }
    /* a soft shadow band where the stand meets the ground */
    g.save(); g.globalAlpha=0.20; g.fillStyle='#26301f';
    g.beginPath(); g.ellipse(w*0.5,h+3,w*0.58,7,0,0,6.3); g.fill(); g.restore();
    break; }

  /* ================= the apple tree behind the house ===================== */

  case 'appletree': {
    const BARK='#6b573f', LEAF='#4e7038', LEAF2='#5f8543';
    g.strokeStyle=I; g.lineWidth=w*0.10; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.50,h); g.quadraticCurveTo(w*0.46,h*0.66,w*0.48,h*0.50); g.stroke();
    g.strokeStyle=BARK; g.lineWidth=w*0.10-3.4;
    g.beginPath(); g.moveTo(w*0.50,h); g.quadraticCurveTo(w*0.46,h*0.66,w*0.48,h*0.50); g.stroke();
    // three limbs out of the crotch
    const limbs=[[-0.30,-0.16],[0.28,-0.20],[0.02,-0.28]];
    for(let i=0;i<3;i++){
      const dx=limbs[i][0], dy=limbs[i][1];
      g.strokeStyle=I; g.lineWidth=w*0.055;
      g.beginPath(); g.moveTo(w*0.48,h*0.50);
      g.quadraticCurveTo(w*(0.48+dx*0.6),h*(0.50+dy*0.6),w*(0.48+dx),h*(0.50+dy)); g.stroke();
      g.strokeStyle=BARK; g.lineWidth=w*0.055-2.2;
      g.beginPath(); g.moveTo(w*0.48,h*0.50);
      g.quadraticCurveTo(w*(0.48+dx*0.6),h*(0.50+dy*0.6),w*(0.48+dx),h*(0.50+dy)); g.stroke();
    }
    // canopy — several overlapping leafy masses, wind-leaned
    const blobs=[[0.24,0.26,0.24,0.16],[0.50,0.16,0.30,0.19],[0.76,0.26,0.24,0.16],
                 [0.38,0.34,0.22,0.13],[0.64,0.35,0.22,0.13]];
    for(let i=0;i<blobs.length;i++){
      const b=blobs[i];
      g.beginPath();
      for(let k=0;k<=12;k++){
        const a=k/12*6.283, r=1+Math.sin(a*3+sd+i)*0.10+hash01(sd+i*7+k)*0.10;
        const px=w*b[0]+Math.cos(a)*w*b[2]*r, py=h*b[1]+Math.sin(a)*h*b[3]*r;
        k?g.lineTo(px,py):g.moveTo(px,py);
      }
      g.closePath();
      g.fillStyle=i%2?LEAF:LEAF2; g.fill(); g.strokeStyle=I; g.lineWidth=2.0; g.stroke();
    }
    /* Wild apples, not orchard apples: small, mostly green-gold, a few with a
       rusty blush on one cheek only. More of them, and half-hidden in leaves. */
    const ap=[[0.26,0.31],[0.35,0.22],[0.44,0.27],[0.52,0.19],[0.60,0.29],
              [0.68,0.22],[0.75,0.30],[0.32,0.39],[0.48,0.36],[0.64,0.40],
              [0.22,0.24],[0.80,0.24],[0.40,0.44],[0.72,0.36]];
    const APG=['#9aa653','#8f9d4c','#a7ad5b'];
    for(let i=0;i<ap.length;i++){
      const px2=w*ap[i][0], py=h*ap[i][1];
      const rx=w*0.020+hash01(sd+i*11)*w*0.006, ry=h*0.018+hash01(sd+i*13)*h*0.005;
      inkEllipse(g,px2,py,rx,ry, sd+i*5, APG[i%3], I,1.2);
      /* the blush: a small crescent on one side, never the whole fruit */
      if(i%3!==2){
        g.save(); g.globalAlpha=0.55; g.fillStyle='#a8552f';
        g.beginPath(); g.ellipse(px2+rx*0.42,py-ry*0.10,rx*0.52,ry*0.72,0.2,0,6.3); g.fill();
        g.restore();
      }
      g.strokeStyle='#4c5f33'; g.lineWidth=1.0;
      g.beginPath(); g.moveTo(px2,py-ry); g.lineTo(px2+1.6,py-ry-h*0.020); g.stroke();
    }
    break; }

  case 'gardenedge': {        // a low fence / garden edge under the tree
    g.strokeStyle=I; g.lineCap='round';
    for(let i=0;i*26<w;i++){
      const x0=i*26+4;
      g.lineWidth=5.0; g.beginPath(); g.moveTo(x0,h); g.lineTo(x0+hash(sd+i)*2,h*0.18); g.stroke();
      g.strokeStyle='#8a7a5f'; g.lineWidth=2.8;
      g.beginPath(); g.moveTo(x0,h); g.lineTo(x0+hash(sd+i)*2,h*0.18); g.stroke();
      g.strokeStyle=I;
    }
    g.lineWidth=4.2; g.beginPath(); g.moveTo(0,h*0.44); g.lineTo(w,h*0.40); g.stroke();
    g.strokeStyle='#8a7a5f'; g.lineWidth=2.2;
    g.beginPath(); g.moveTo(0,h*0.44); g.lineTo(w,h*0.40); g.stroke();
    break; }

  /* ================= GRAND FOREST — the big timber ======================= */

  case 'giantfir': {          // a western red cedar / Douglas fir at real scale
    const bark='#5b4b3c', bark2='#705d49', bark3='#3d3125', mossc='#6f7f4e';
    /* the trunk swells into a broad root flare at the bottom */
    const fl=w*0.42;                       // how far the flare spreads
    g.beginPath();
    g.moveTo(-fl,h);
    g.quadraticCurveTo(w*0.06,h*0.86,w*0.13,h*0.55);
    g.quadraticCurveTo(w*0.17,h*0.24,w*0.19,0);
    g.lineTo(w*0.81,0);
    g.quadraticCurveTo(w*0.83,h*0.24,w*0.87,h*0.55);
    g.quadraticCurveTo(w*0.94,h*0.86,w+fl,h);
    g.closePath();
    g.fillStyle=bark; g.fill(); g.strokeStyle=I; g.lineWidth=3.0; g.stroke();
    g.save(); g.clip();
    /* deep vertical furrows — the signature of old cedar bark */
    for(let i=0;i<11;i++){
      const u=i/10;
      const x0=w*(0.16+u*0.68)+hash(sd+i)*4;
      const spread=1+u*0.0;
      g.strokeStyle=(i%3)?bark2:bark3; g.lineWidth=(i%3)?w*0.055:w*0.030;
      g.globalAlpha=(i%3)?0.75:0.85;
      g.beginPath(); g.moveTo(x0+(x0-w*0.5)*0.9,h);
      g.quadraticCurveTo(x0+(x0-w*0.5)*0.35,h*0.55,x0+hash(sd+i*5)*5,-6);
      g.stroke();
    }
    g.globalAlpha=1;
    /* moss creeping up the base and into the flare */
    g.fillStyle=mossc;
    for(let i=0;i<16;i++){
      const yy=h-hash01(sd+i*2.3)*h*0.34;
      const xx=w*(0.02+hash01(sd+i)*0.96)+(hash(sd+i*3)*fl*0.7);
      g.globalAlpha=0.30+hash01(sd+i*7)*0.30;
      g.beginPath(); g.ellipse(xx,yy,7+hash01(sd+i*5)*11,4+hash01(sd+i*3)*5,0,0,6.3); g.fill();
    }
    g.globalAlpha=0.22; g.fillStyle='#1f1a13';
    g.beginPath(); g.ellipse(w*0.5,h*1.04,w*1.1,h*0.10,0,0,6.3); g.fill();
    g.restore(); g.globalAlpha=1;
    break; }

  case 'roothollow': {        // the hollow under a big root flare
    g.beginPath();
    g.moveTo(0,h);
    g.quadraticCurveTo(w*0.04,h*0.30,w*0.30,h*0.10);
    g.quadraticCurveTo(w*0.62,h*-0.06,w*0.86,h*0.22);
    g.quadraticCurveTo(w*1.02,h*0.48,w,h);
    g.closePath();
    g.fillStyle='#5b4b3c'; g.fill(); g.strokeStyle=I; g.lineWidth=2.6; g.stroke();
    /* the dark opening */
    g.beginPath();
    g.moveTo(w*0.24,h);
    g.quadraticCurveTo(w*0.26,h*0.42,w*0.50,h*0.30);
    g.quadraticCurveTo(w*0.76,h*0.42,w*0.78,h);
    g.closePath();
    g.fillStyle='#221c14'; g.fill();
    g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    g.globalAlpha=0.5; g.fillStyle='#6f7f4e';
    for(let i=0;i<7;i++){
      g.beginPath(); g.ellipse(w*(0.06+hash01(sd+i)*0.9),h*(0.14+hash01(sd+i*3)*0.2),8,3.4,0,0,6.3); g.fill();
    }
    g.globalAlpha=1;
    break; }

  case 'seawall': {           // the solid rip-rap bank the house stands on.
    /* Loose boulders drawn straight onto the water read as rocks floating in
       the sea. This fills the whole face first, so the rip-rap is armour on
       a bank rather than a heap suspended in mid-water. */
    const toe=(fx)=> h - (h*0.30)*clamp((fx+12)/(w+24),0,1);
    const crest=(fx)=> -2 + Math.sin(fx*0.031+sd)*2.2 + Math.sin(fx*0.083+sd*0.5)*1.4;
    g.beginPath();
    for(let fx=-12;fx<=w+12;fx+=14) (fx<0?g.moveTo(fx,crest(fx)):g.lineTo(fx,crest(fx)));
    for(let fx=w+12;fx>=-12;fx-=14) g.lineTo(fx,toe(fx)+6);
    g.closePath();
    g.fillStyle='#6e6a62'; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.30; g.fillStyle='#413d37';
    for(let fx=-12;fx<w+12;fx+=16) g.fillRect(fx,toe(fx)-24,18,38);
    g.globalAlpha=1;
    /* the armour itself — sized to the face and packed edge to edge */
    const rr=Math.max(9,Math.min(w,h)*0.13);
    const n=clamp(Math.round(w*h/(rr*rr*1.5)),18,140);
    for(let i=0;i<n;i++){
      const rx=-8+hash01(sd+i*3.1)*(w+16);
      const ry=crest(rx)+hash01(sd+i*7.3)*Math.max(18,toe(rx)-crest(rx));
      const rw=rr*(0.72+hash01(sd+i*1.7)*0.72);
      g.save(); g.translate(rx,ry);
      const pp=[];
      for(let k=0;k<7;k++){ const a=k/7*Math.PI*2;
        pp.push([Math.cos(a)*rw*(0.8+hash01(sd+i+k)*0.4),
                 Math.sin(a)*rw*0.78*(0.8+hash01(sd+i*k+1)*0.4)]); }
      g.beginPath(); g.moveTo(pp[0][0],pp[0][1]);
      for(let k=1;k<=pp.length;k++){ const a=pp[k%pp.length], b=pp[(k+1)%pp.length];
        g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); }
      g.closePath(); g.fillStyle= i%3?'#6b6862':'#7c7972'; g.fill();
      g.strokeStyle=I; g.lineWidth=1.8; g.stroke();
      g.save(); g.clip();
      g.globalAlpha=0.5; g.fillStyle='#3f3b35';
      g.beginPath(); g.ellipse(0,rw*0.42,rw*1.1,rw*0.34,0,0,6.3); g.fill();
      g.globalAlpha=0.42; g.fillStyle='#4e5f3b';
      g.beginPath(); g.ellipse(-rw*0.18,rw*0.10,rw*0.46,rw*0.19,0.3,0,6.3); g.fill();
      g.globalAlpha=0.5; g.fillStyle='#ded6c4';
      for(let k=0;k<3;k++){ g.beginPath(); g.arc(-rw*0.4+k*rw*0.36,rw*0.02+hash(sd+k+i)*3,0.9,0,6.3); g.fill(); }
      g.restore(); g.restore();
    }
    /* weed along the waterline */
    g.globalAlpha=0.42; g.fillStyle='#4e5f3b';
    for(let i=0;i<Math.round(w/22);i++){
      const fx=hash01(sd+i*5)*w;
      g.beginPath(); g.ellipse(fx,toe(fx)-6+hash(sd+i)*4,9,3.0,0,0,6.3); g.fill();
    }
    g.globalAlpha=1;
    g.restore();
    break; }

  case 'rampbank': {          // the rip-rap bank the house ramp climbs.
    /* Without this the boulders under the ramp hang in the water and the
       walkway slices through the top one. The wedge fills everything from
       the sand up to the underside of the ramp, then wears rip-rap. */
    const topL=h*0.40;
    g.beginPath();
    g.moveTo(-14,h+10); g.lineTo(-14,topL+16);
    g.lineTo(w+14,-6); g.lineTo(w+14,h+10);
    g.closePath();
    g.fillStyle='#6e6a62'; g.fill();
    g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    /* damp shadow along the foot */
    g.save(); g.clip();
    g.globalAlpha=0.35; g.fillStyle='#413d37';
    g.fillRect(-14,h-26,w+28,36);
    g.globalAlpha=1;
    /* boulders, all of them sitting inside the wedge */
    const rr2=Math.max(10,Math.min(w,h)*0.11);
    const n2=clamp(Math.round(w*h/(rr2*rr2*2.6)),24,140);
    for(let i=0;i<n2;i++){
      const q=hash01(sd+i*3.1);
      const rx=-6+q*(w+12);
      const top=topL+16 + (0-(topL+16))*(rx/(w||1));
      const ry=top+10+hash01(sd+i*7.3)*Math.max(20,(h-top)*0.92);
      const rw=rr2*(0.78+hash01(sd+i*1.7)*0.66);
      g.save(); g.translate(rx,ry);
      const pp=[];
      for(let k=0;k<7;k++){ const a=k/7*Math.PI*2;
        pp.push([Math.cos(a)*rw*(0.8+hash01(sd+i+k)*0.4),
                 Math.sin(a)*rw*0.78*(0.8+hash01(sd+i*k+1)*0.4)]); }
      g.beginPath(); g.moveTo(pp[0][0],pp[0][1]);
      for(let k=1;k<=pp.length;k++){ const a=pp[k%pp.length], b=pp[(k+1)%pp.length];
        g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); }
      g.closePath(); g.fillStyle= i%3?'#6b6862':'#7c7972'; g.fill();
      g.strokeStyle=I; g.lineWidth=1.8; g.stroke();
      g.save(); g.clip();
      g.globalAlpha=0.5; g.fillStyle='#3f3b35';
      g.beginPath(); g.ellipse(0,rw*0.42,rw*1.1,rw*0.34,0,0,6.3); g.fill();
      g.globalAlpha=0.42; g.fillStyle='#4e5f3b';
      g.beginPath(); g.ellipse(-rw*0.18,rw*0.10,rw*0.46,rw*0.19,0.3,0,6.3); g.fill();
      g.restore(); g.restore();
    }
    g.restore();
    break; }

  case 'bramble': {           // Himalayan blackberry: arching canes, big leaves,
                              // fruit at every stage from green to jet black
    const CANE='#7a5f4e', LEAFA='#4f6b3e', LEAFB='#5f7d47', LEAFC='#7c8c4a';
    /* the arching canes — they spring from the base and bend over */
    const nc=Math.max(5,Math.round(w/34));
    for(let i=0;i<nc;i++){
      const bx=w*(0.06+0.88*(i/(nc-1||1)))+hash(sd+i)*5;
      const arc=h*(0.62+hash01(sd+i*3)*0.42), lean=hash(sd+i*5)*w*0.30;
      g.strokeStyle=I; g.lineWidth=3.4; g.lineCap='round';
      g.beginPath(); g.moveTo(bx,h);
      g.quadraticCurveTo(bx+lean*0.4,h-arc*0.9,bx+lean,h-arc*0.55); g.stroke();
      g.strokeStyle=CANE; g.lineWidth=2.0;
      g.beginPath(); g.moveTo(bx,h);
      g.quadraticCurveTo(bx+lean*0.4,h-arc*0.9,bx+lean,h-arc*0.55); g.stroke();
      /* thorns along the cane */
      g.strokeStyle=I; g.lineWidth=0.9; g.globalAlpha=0.75;
      for(let k=1;k<4;k++){
        const t=k/4, px2=bx+lean*t*0.9, py=h-arc*(0.9*t*(2-t))*0.92;
        g.beginPath(); g.moveTo(px2,py); g.lineTo(px2-2.6,py-2.2); g.stroke();
      }
      g.globalAlpha=1;
    }
    /* palmate leaves — five lobes, drawn as fat rounded blades */
    const nl=Math.max(7,Math.round(w/17));
    for(let i=0;i<nl;i++){
      const lx=w*(0.03+hash01(sd+i*7)*0.94), ly=h*(0.10+hash01(sd+i*11)*0.80);
      const r=w*0.055+hash01(sd+i*13)*w*0.030, rot=hash(sd+i*3)*1.4;
      g.save(); g.translate(lx,ly); g.rotate(rot);
      g.fillStyle=[LEAFA,LEAFB,LEAFC][i%3];
      g.strokeStyle=I; g.lineWidth=1.3;
      for(let k=0;k<5;k++){
        const a=-1.5+k*0.72;
        g.beginPath(); g.moveTo(0,0);
        g.quadraticCurveTo(Math.cos(a-0.3)*r*0.9,Math.sin(a-0.3)*r*0.9,Math.cos(a)*r,Math.sin(a)*r);
        g.quadraticCurveTo(Math.cos(a+0.3)*r*0.9,Math.sin(a+0.3)*r*0.9,0,0);
        g.closePath(); g.fill(); g.stroke();
      }
      g.restore();
    }
    /* the fruit: black, ripening red, and hard green, in loose clusters */
    const nb=Math.max(9,Math.round(w/9));
    for(let i=0;i<nb;i++){
      const bx=w*(0.05+hash01(sd+i*17)*0.90), by=h*(0.14+hash01(sd+i*19)*0.74);
      const st=i%5, r=2.0+hash01(sd+i*23)*1.1;
      const col= st<2?'#1d1a22' : st<4?'#6d1f2c' : '#8b9a55';
      /* a druplet cluster rather than a smooth berry */
      g.fillStyle=col; g.strokeStyle=I; g.lineWidth=0.9;
      g.beginPath(); g.arc(bx,by,r*1.35,0,6.3); g.fill(); g.stroke();
      g.globalAlpha=0.55; g.fillStyle= st<2?'#413c4c':'#93a05f';
      for(let k=0;k<4;k++){
        const a=k/4*6.283+hash01(sd+i)*2;
        g.beginPath(); g.arc(bx+Math.cos(a)*r*0.55,by+Math.sin(a)*r*0.55,r*0.42,0,6.3); g.fill();
      }
      g.globalAlpha=1;
    }
    break; }

  case 'eaglesnag': {         // the bare dead conifer from the photograph:
                              // a pale trunk, stubs all the way up, and a few
                              // long angular limbs reaching out into the sky
    const TR='#a9a294', TRD='#7d7568';
    /* the trunk, tapering and slightly kinked */
    g.strokeStyle=I; g.lineWidth=w*0.19; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.44,h);
    g.quadraticCurveTo(w*0.50,h*0.60,w*0.46,h*0.20); g.stroke();
    g.strokeStyle=TR; g.lineWidth=w*0.19-4.0;
    g.beginPath(); g.moveTo(w*0.44,h);
    g.quadraticCurveTo(w*0.50,h*0.60,w*0.46,h*0.20); g.stroke();
    /* bark scars down one side */
    g.strokeStyle=TRD; g.lineWidth=1.3; g.globalAlpha=0.6;
    for(let i=0;i<8;i++){
      const t=0.12+i*0.10, ty=h*(1-t);
      g.beginPath(); g.moveTo(w*0.42,ty); g.lineTo(w*0.44,ty-h*0.05); g.stroke();
    }
    g.globalAlpha=1;
    /* the big limbs — long, straight, forking upward at hard angles.
       SNAG_LIMBS is shared with the level files so eagles can be perched at
       real points on real branches instead of guessed at. */
    for(let i=0;i<SNAG_LIMBS.length;i++){
      const a=snagLimb(w,h,i,1.0), b0=snagLimb(w,h,i,0);
      const dir=SNAG_LIMBS[i][1];
      const mid=snagLimb(w,h,i,0.5);
      g.strokeStyle=I; g.lineWidth=Math.max(3.2,w*0.055);
      g.beginPath(); g.moveTo(b0[0],b0[1]); g.quadraticCurveTo(mid[0],mid[1]+h*0.012,a[0],a[1]); g.stroke();
      g.strokeStyle=TR; g.lineWidth=Math.max(1.8,w*0.055-2.6);
      g.beginPath(); g.moveTo(b0[0],b0[1]); g.quadraticCurveTo(mid[0],mid[1]+h*0.012,a[0],a[1]); g.stroke();
      /* the fine twigs bristling off each limb, as in the photograph */
      g.strokeStyle=TRD; g.lineWidth=1.5; g.lineCap='round';
      for(let k=1;k<=5;k++){
        const q=k/6, pt=snagLimb(w,h,i,q);
        const up=(k%2)?1:-1;
        g.beginPath(); g.moveTo(pt[0],pt[1]);
        g.lineTo(pt[0]+dir*w*0.11, pt[1]-up*h*0.055); g.stroke();
      }
    }
    /* short broken stubs on the bare upper trunk */
    g.strokeStyle=TRD; g.lineWidth=2.2;
    for(let i=0;i<7;i++){
      const ty=h*(0.10+i*0.10), dir=(i%2)?1:-1;
      g.beginPath(); g.moveTo(w*0.46,ty); g.lineTo(w*0.46+dir*w*0.22,ty-h*0.030); g.stroke();
    }
    break; }

  case 'greenhouse': {        // the tractor driver's place: green clapboard,
                              // white trim, grey composition roof, a flagpole
    const GRN='#5c7a55', GRN2='#4e6a48', TRIM='#ece7dc', ROOF='#7d7f7c';
    const bodyY=h*0.42, bodyH=h-bodyY;
    /* the main gable roof — a filled plane, not an outline */
    g.beginPath();
    g.moveTo(-12,bodyY+22); g.lineTo(w*0.46,h*0.06); g.lineTo(w+12,bodyY+14);
    g.lineTo(w+12,bodyY+26); g.lineTo(-12,bodyY+34);
    g.closePath();
    g.fillStyle=ROOF; g.fill(); g.strokeStyle=I; g.lineWidth=2.4; g.stroke();
    g.save(); g.clip();                                  // shingle courses
    g.strokeStyle='#6a6c69'; g.lineWidth=1.1; g.globalAlpha=0.55;
    for(let k=1;k<9;k++){
      const t2=k/9;
      g.beginPath();
      g.moveTo(-12,bodyY+22+(h*0.06-(bodyY+22))*t2*0.0-t2*0);
      g.lineTo(-12+ (w*0.46+12)*t2, bodyY+22+(h*0.06-bodyY-22)*t2);
      g.lineTo(w+12-(w*0.54+12)*t2, bodyY+14+(h*0.06-bodyY-14)*t2);
      g.stroke();
    }
    g.globalAlpha=1; g.restore();
    /* the cross gable over the left end */
    g.beginPath();
    g.moveTo(w*0.00,bodyY+30); g.lineTo(w*0.20,h*0.13); g.lineTo(w*0.42,bodyY+24);
    g.lineTo(w*0.42,bodyY+36); g.lineTo(w*0.00,bodyY+42);
    g.closePath();
    g.fillStyle='#8a8c88'; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    /* the gable end wall showing under the cross gable */
    g.beginPath();
    g.moveTo(w*0.04,bodyY+30); g.lineTo(w*0.20,h*0.15); g.lineTo(w*0.38,bodyY+26);
    g.closePath();
    g.fillStyle=GRN2; g.fill(); g.strokeStyle=I; g.lineWidth=1.8; g.stroke();
    /* the body, in horizontal lap siding */
    inkRect(g,0,bodyY+14,w,bodyH-14,sd,GRN,I,2.4,1.2,2);
    g.save(); inkRectPath(g,0,bodyY+14,w,bodyH-14,sd,1.2,2); g.clip();
    g.strokeStyle=GRN2; g.lineWidth=1.3; g.globalAlpha=0.6;
    for(let y=bodyY+20;y<h;y+=7){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); }
    g.globalAlpha=1; g.restore();
    /* white-trimmed windows */
    const win=[[0.09,0.16],[0.31,0.13],[0.56,0.12],[0.76,0.12]];
    for(let i=0;i<win.length;i++){
      const x=w*win[i][0], ww=w*win[i][1], wy=bodyY+30, wh=bodyH*0.40;
      inkRect(g,x-3,wy-3,ww+6,wh+6,sd+i*3,TRIM,I,1.8,1,1);
      inkRect(g,x,wy,ww,wh,sd+i*5,'#cfd8d4',I,1.6,1,1);
      g.strokeStyle=TRIM; g.lineWidth=1.8;
      g.beginPath(); g.moveTo(x+ww/2,wy); g.lineTo(x+ww/2,wy+wh);
      g.moveTo(x,wy+wh*0.5); g.lineTo(x+ww,wy+wh*0.5); g.stroke();
    }
    /* the porch steps and rail on the right end */
    g.strokeStyle=TRIM; g.lineWidth=2.2;
    for(let i=0;i<3;i++){
      g.beginPath(); g.moveTo(w*0.90,h-4-i*6); g.lineTo(w*1.02+i*6,h-4-i*6); g.stroke();
    }
    g.beginPath(); g.moveTo(w*0.90,h-22); g.lineTo(w*1.10,h-22); g.stroke();
    /* the rose and hydrangea bed along the front */
    for(let i=0;i<Math.round(w/18);i++){
      const bx=w*0.02+i*18+hash(sd+i)*5, bh=10+hash01(sd+i*3)*11;
      g.fillStyle= i%3?'#4a6b3f':'#3f5c39';
      g.beginPath(); g.ellipse(bx,h-2,10,bh*0.55,0,0,6.3); g.fill();
      g.strokeStyle=I; g.lineWidth=1.1; g.globalAlpha=0.5; g.stroke(); g.globalAlpha=1;
      if(i%2===0){
        g.fillStyle= (i%4===0)?'#c9788f':'#e0dfe8';
        for(let k=0;k<3;k++){
          g.beginPath(); g.arc(bx-4+k*4,h-4-bh*0.35+hash(sd+i+k)*3,1.9,0,6.3); g.fill();
        }
      }
    }
    /* the flagpole, leaning very slightly, with the flag hanging slack */
    g.strokeStyle=I; g.lineWidth=3.4; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.06,h); g.lineTo(w*0.02,-h*0.30); g.stroke();
    g.strokeStyle='#e6e3da'; g.lineWidth=1.8;
    g.beginPath(); g.moveTo(w*0.06,h); g.lineTo(w*0.02,-h*0.30); g.stroke();
    g.save(); g.translate(w*0.025,-h*0.26);
    g.beginPath(); g.moveTo(0,0); g.lineTo(w*0.13,h*0.03);
    g.lineTo(w*0.12,h*0.15); g.lineTo(-1,h*0.13); g.closePath();
    g.fillStyle='#c4c9d2'; g.fill(); g.strokeStyle=I; g.lineWidth=1.4; g.stroke();
    g.fillStyle='#b0473f';
    for(let i=0;i<3;i++) g.fillRect(0,h*0.028*i*1.5+h*0.004,w*0.13,h*0.012);
    g.fillStyle='#3b4a6b'; g.fillRect(0,0,w*0.055,h*0.062);
    g.restore();
    break; }

  case 'trailmarker': {       // a simple park trail post
    g.strokeStyle=I; g.lineWidth=7.4; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.5,h); g.lineTo(w*0.5,h*0.16); g.stroke();
    g.strokeStyle='#7c6a4f'; g.lineWidth=4.6;
    g.beginPath(); g.moveTo(w*0.5,h); g.lineTo(w*0.5,h*0.16); g.stroke();
    inkRect(g,w*0.10,h*0.06,w*0.80,h*0.20,sd,'#8d7c5e',I,2.0,1,2);
    g.strokeStyle='#4b4030'; g.lineWidth=1.6; g.globalAlpha=0.7;
    g.beginPath(); g.moveTo(w*0.22,h*0.14); g.lineTo(w*0.72,h*0.14); g.stroke();
    g.beginPath(); g.moveTo(w*0.22,h*0.19); g.lineTo(w*0.60,h*0.19); g.stroke();
    g.globalAlpha=1;
    break; }

  case 'streamart': {         // a shallow run of water across the trail
    g.beginPath(); g.ellipse(w/2,h*0.55,w/2,h*0.45,0,0,6.3);
    g.fillStyle='#6e8388'; g.fill(); g.strokeStyle=C.ink2; g.lineWidth=1.6; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.45; g.strokeStyle='#dfeae8'; g.lineWidth=1.4;
    for(let i=0;i<6;i++){
      const yy=h*(0.2+i*0.13);
      g.beginPath(); g.moveTo(0,yy); g.quadraticCurveTo(w*0.5,yy+ (i%2?3:-3),w,yy); g.stroke();
    }
    g.globalAlpha=0.55; g.fillStyle='#7d786c';         // pebbles in the bed
    for(let i=0;i<16;i++){
      g.beginPath(); g.ellipse(hash01(sd+i*3)*w,h*(0.25+hash01(sd+i)*0.6),3.4,2.2,0,0,6.3); g.fill();
    }
    g.restore(); g.globalAlpha=1;
    break; }

  case 'huckleberry': {       // evergreen huckleberry — small glossy leaves
    for(let i=0;i<9;i++){
      const x0=w*(0.06+i*0.105)+hash(sd+i)*4, y0=h-hash01(sd+i*3)*h*0.72;
      inkEllipse(g,x0,y0,w*0.075,h*0.20,sd+i*3,i%2?'#3f5b34':'#4c6b3d',I,1.4);
    }
    g.fillStyle='#2f3550';
    for(let i=0;i<5;i++){
      g.beginPath(); g.arc(w*(0.14+i*0.18),h*(0.30+hash01(sd+i)*0.4),2.0,0,6.3); g.fill();
    }
    break; }

  /* ================= the red tractor ==================================== */

  case 'tractor': {
    const RED='#c8392a', RED2='#a02c1f', REDH='#da5a44', BLK='#26262a',
          RIM='#d8d0be', HUB='#c8392a', STL='#5a5c60';
    /* ---- rear wheel: deep-lugged tyre on a pale rim ---- */
    const rw=h*0.34, rx=w*0.72, ry=h*0.72;
    g.beginPath(); g.arc(rx,ry,rw,0,6.3); g.fillStyle=BLK; g.fill();
    g.strokeStyle=I; g.lineWidth=2.6; g.stroke();
    g.strokeStyle='#404046'; g.lineWidth=3.4;                 // chevron lugs
    for(let i=0;i<12;i++){ const a=i/12*6.283;
      g.beginPath(); g.moveTo(rx+Math.cos(a)*rw*0.70,ry+Math.sin(a)*rw*0.70);
      g.lineTo(rx+Math.cos(a+0.26)*rw*0.99,ry+Math.sin(a+0.26)*rw*0.99); g.stroke(); }
    g.beginPath(); g.arc(rx,ry,rw*0.52,0,6.3); g.fillStyle=RIM; g.fill();
    g.strokeStyle=I; g.lineWidth=2; g.stroke();
    g.beginPath(); g.arc(rx,ry,rw*0.20,0,6.3); g.fillStyle=HUB; g.fill();
    g.strokeStyle=I; g.lineWidth=1.6; g.stroke();
    g.fillStyle=I;                                            // hub bolts
    for(let i=0;i<6;i++){ const a=i/6*6.283+0.3;
      g.beginPath(); g.arc(rx+Math.cos(a)*rw*0.34,ry+Math.sin(a)*rw*0.34,1.9,0,6.3); g.fill(); }
    /* ---- front wheel ---- */
    const fw=h*0.21, fx=w*0.24, fy=h*0.85;
    g.beginPath(); g.arc(fx,fy,fw,0,6.3); g.fillStyle=BLK; g.fill();
    g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    g.strokeStyle='#404046'; g.lineWidth=2.4;
    for(let i=0;i<9;i++){ const a=i/9*6.283;
      g.beginPath(); g.moveTo(fx+Math.cos(a)*fw*0.66,fy+Math.sin(a)*fw*0.66);
      g.lineTo(fx+Math.cos(a+0.3)*fw*0.98,fy+Math.sin(a+0.3)*fw*0.98); g.stroke(); }
    g.beginPath(); g.arc(fx,fy,fw*0.46,0,6.3); g.fillStyle=RIM; g.fill();
    g.strokeStyle=I; g.lineWidth=1.6; g.stroke();
    g.beginPath(); g.arc(fx,fy,fw*0.16,0,6.3); g.fillStyle=HUB; g.fill();
    /* ---- chassis / transmission run between the wheels ---- */
    inkRect(g,w*0.30,h*0.62,w*0.34,h*0.13,sd+11,'#3c3c40',I,2,1,2);
    /* ---- the rear fender arching over the big tyre ---- */
    g.beginPath();
    g.moveTo(w*0.58,h*0.52);
    g.quadraticCurveTo(w*0.60,h*0.34,w*0.72,h*0.32);
    g.quadraticCurveTo(w*0.85,h*0.34,w*0.88,h*0.52);
    g.lineTo(w*0.83,h*0.52);
    g.quadraticCurveTo(w*0.81,h*0.40,w*0.72,h*0.385);
    g.quadraticCurveTo(w*0.64,h*0.40,w*0.63,h*0.52);
    g.closePath();
    g.fillStyle=RED; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    /* ---- bonnet: long nose with grille, headlamp and louvres ---- */
    g.beginPath();
    g.moveTo(w*0.155,h*0.70); g.lineTo(w*0.155,h*0.52);
    g.quadraticCurveTo(w*0.155,h*0.475,w*0.20,h*0.47);        // blunt nose
    g.lineTo(w*0.50,h*0.44);                                  // hood line rising aft
    g.lineTo(w*0.56,h*0.44); g.lineTo(w*0.58,h*0.72);
    g.lineTo(w*0.34,h*0.72); g.lineTo(w*0.155,h*0.70);
    g.closePath();
    g.fillStyle=RED; g.fill(); g.strokeStyle=I; g.lineWidth=2.6; g.stroke();
    // hood top highlight + lower shadow
    g.save();
    g.globalAlpha=0.5; g.strokeStyle=REDH; g.lineWidth=3;
    g.beginPath(); g.moveTo(w*0.175,h*0.505); g.lineTo(w*0.50,h*0.475); g.stroke();
    g.globalAlpha=0.30; g.fillStyle=RED2;
    g.fillRect(w*0.16,h*0.62,w*0.41,h*0.09);
    g.restore();
    // grille + headlamp on the nose
    inkRect(g,w*0.165,h*0.545,w*0.045,h*0.115,sd+7,'#8c8c8a',I,1.6,0.7,1);
    g.strokeStyle=I; g.lineWidth=1; g.globalAlpha=0.7;
    for(let i=1;i<4;i++){ const yy=h*(0.545+0.115*i/4);
      g.beginPath(); g.moveTo(w*0.168,yy); g.lineTo(w*0.208,yy); g.stroke(); }
    g.globalAlpha=1;
    g.beginPath(); g.arc(w*0.19,h*0.515,h*0.022,0,6.3);
    g.fillStyle='#e8d9a0'; g.fill(); g.strokeStyle=I; g.lineWidth=1.4; g.stroke();
    // louvres punched down the side of the bonnet
    g.strokeStyle=RED2; g.lineWidth=2; g.globalAlpha=0.85;
    for(let i=0;i<4;i++){ const xx=w*(0.30+i*0.05);
      g.beginPath(); g.moveTo(xx,h*0.52); g.lineTo(xx,h*0.60); g.stroke(); }
    g.globalAlpha=1;
    // badge stripe
    g.fillStyle='#e8d9a0';
    g.fillRect(w*0.235,h*0.560,w*0.043,h*0.017);
    /* ---- exhaust stack with a rain cap, up from the bonnet ---- */
    g.strokeStyle=I; g.lineWidth=5.2;
    g.beginPath(); g.moveTo(w*0.335,h*0.47); g.lineTo(w*0.335,h*0.22); g.stroke();
    g.strokeStyle=STL; g.lineWidth=3.2;
    g.beginPath(); g.moveTo(w*0.335,h*0.47); g.lineTo(w*0.335,h*0.22); g.stroke();
    g.save(); g.translate(w*0.335,h*0.215); g.rotate(-0.35);
    inkRect(g,-4.5,-3.5,11,6,sd+17,STL,I,1.6,0.7,2); g.restore();
    /* ---- steering wheel + column ---- */
    g.strokeStyle=I; g.lineWidth=2.6;
    g.beginPath(); g.moveTo(w*0.545,h*0.44); g.lineTo(w*0.575,h*0.345); g.stroke();
    g.beginPath(); g.ellipse(w*0.578,h*0.335,w*0.028,h*0.014,-0.45,0,6.3);
    g.fillStyle=BLK; g.fill(); g.stroke();
    /* ---- operator platform, seat and roll bar ---- */
    inkRect(g,w*0.58,h*0.70,w*0.30,h*0.05,sd+13,'#3c3c40',I,2,1,1);
    g.strokeStyle=I; g.lineWidth=6.4; g.lineCap='round';       // roll bar
    g.beginPath(); g.moveTo(w*0.60,h*0.44); g.lineTo(w*0.60,h*0.05)
    ; g.lineTo(w*0.80,h*0.05); g.lineTo(w*0.80,h*0.46); g.stroke();
    g.strokeStyle=BLK; g.lineWidth=3.8;
    g.beginPath(); g.moveTo(w*0.60,h*0.44); g.lineTo(w*0.60,h*0.05);
    g.lineTo(w*0.80,h*0.05); g.lineTo(w*0.80,h*0.46); g.stroke();
    // sprung seat
    inkRect(g,w*0.615,h*0.315,w*0.115,h*0.115,sd+5,BLK,I,2,1,3);
    g.strokeStyle=I; g.lineWidth=2;
    g.beginPath(); g.moveTo(w*0.67,h*0.43); g.lineTo(w*0.67,h*0.47); g.stroke();
    /* ---- loader arm: box-section boom + hydraulic ram + proper bucket ---- */
    g.strokeStyle=I; g.lineWidth=9.4; g.lineCap='round';
    g.beginPath(); g.moveTo(w*0.545,h*0.42); g.lineTo(w*0.20,h*0.20); g.lineTo(w*0.035,h*0.25); g.stroke();
    g.strokeStyle=RED; g.lineWidth=6.0;
    g.beginPath(); g.moveTo(w*0.545,h*0.42); g.lineTo(w*0.20,h*0.20); g.lineTo(w*0.035,h*0.25); g.stroke();
    g.strokeStyle=REDH; g.lineWidth=1.6; g.globalAlpha=0.7;
    g.beginPath(); g.moveTo(w*0.53,h*0.405); g.lineTo(w*0.21,h*0.195); g.stroke(); g.globalAlpha=1;
    // pivot pins
    for(const px of [[0.545,0.42],[0.20,0.20]]){
      g.beginPath(); g.arc(w*px[0],h*px[1],3.4,0,6.3);
      g.fillStyle=STL; g.fill(); g.strokeStyle=I; g.lineWidth=1.4; g.stroke();
    }
    // hydraulic ram bracing the boom from the chassis
    g.strokeStyle=I; g.lineWidth=4.6;
    g.beginPath(); g.moveTo(w*0.42,h*0.52); g.lineTo(w*0.255,h*0.29); g.stroke();
    g.strokeStyle='#9ea0a2'; g.lineWidth=2.6;
    g.beginPath(); g.moveTo(w*0.42,h*0.52); g.lineTo(w*0.325,h*0.39); g.stroke();
    g.strokeStyle=STL; g.lineWidth=3.6;
    g.beginPath(); g.moveTo(w*0.325,h*0.39); g.lineTo(w*0.255,h*0.29); g.stroke();
    /* the bucket: an open scoop with a wear edge */
    g.beginPath();
    g.moveTo(w*-0.055,h*0.185);                               // back top corner
    g.lineTo(w*0.125,h*0.20);                                 // hinge top
    g.lineTo(w*0.135,h*0.42);                                 // hinge bottom
    g.quadraticCurveTo(w*0.04,h*0.485,w*-0.075,h*0.44);       // curved belly
    g.quadraticCurveTo(w*-0.095,h*0.32,w*-0.055,h*0.185);     // back face
    g.closePath();
    g.fillStyle=RED; g.fill(); g.strokeStyle=I; g.lineWidth=2.6; g.stroke();
    g.save();                                                 // inner shadow of the scoop
    g.globalAlpha=0.35; g.fillStyle=RED2;
    g.beginPath();
    g.moveTo(w*-0.05,h*0.20); g.lineTo(w*-0.01,h*0.21);
    g.quadraticCurveTo(w*-0.03,h*0.33,w*-0.005,h*0.44);
    g.lineTo(w*-0.06,h*0.43);
    g.quadraticCurveTo(w*-0.085,h*0.32,w*-0.05,h*0.20);
    g.closePath(); g.fill(); g.restore();
    g.strokeStyle=STL; g.lineWidth=2.6; g.globalAlpha=0.9;    // steel wear edge
    g.beginPath(); g.moveTo(w*-0.075,h*0.445); g.quadraticCurveTo(w*0.04,h*0.49,w*0.135,h*0.425); g.stroke();
    g.globalAlpha=1;
    /* ---- the little backhoe arm folded at the rear ---- */
    g.strokeStyle=I; g.lineWidth=6.4;
    g.beginPath(); g.moveTo(w*0.86,h*0.46); g.lineTo(w*1.00,h*0.24); g.lineTo(w*1.10,h*0.52); g.stroke();
    g.strokeStyle=RED; g.lineWidth=3.8;
    g.beginPath(); g.moveTo(w*0.86,h*0.46); g.lineTo(w*1.00,h*0.24); g.lineTo(w*1.10,h*0.52); g.stroke();
    for(const px of [[1.00,0.24]]){
      g.beginPath(); g.arc(w*px[0],h*px[1],3.0,0,6.3);
      g.fillStyle=STL; g.fill(); g.strokeStyle=I; g.lineWidth=1.3; g.stroke();
    }
    // backhoe bucket, curled in
    g.beginPath();
    g.moveTo(w*1.065,h*0.50);
    g.quadraticCurveTo(w*1.145,h*0.52,w*1.135,h*0.62);
    g.quadraticCurveTo(w*1.10,h*0.70,w*1.045,h*0.66);
    g.quadraticCurveTo(w*1.075,h*0.60,w*1.065,h*0.50);
    g.closePath();
    g.fillStyle=RED; g.fill(); g.strokeStyle=I; g.lineWidth=2.2; g.stroke();
    break; }

  default: {
    inkRect(g,0,0,w,h,sd,C.g1,I,lw,1.2,2);
  }}
}
function pick2(sd){ const arr=[C.rust,C.teal,C.berry,C.warm2,C.moss]; return arr[Math.abs(Math.round(sd))%arr.length]; }

/* ---------- ground / long surfaces (drawn per visible slice) ---------- */
function drawSurface(s,camx){
  const x0=Math.max(s.x,camx-40), x1=Math.min(s.x+s.w,camx+W+40);
  if(x1<=x0) return;
  const y=s.y, h=s.h;
  let fill=C.g1, top=C.paper2;
  if(s.type==='sand'||s.type==='wildsand'){ fill='#a8a294'; top='#c4bdab'; }
  else if(s.type==='moss'){ fill='#4e4a3c'; top='#6f8a4b'; }
  else if(s.type==='barkfloor'){ fill='#5a4b3b'; top='#7d6a52'; }
  else if(s.type==='leaves'){ fill='#4d4942'; top='#8b5b38'; }
  else if(s.type==='sidewalk'){ fill='#626568'; top='#8e9291'; }
  else if(s.type==='stone'){ fill='#555650'; top='#77786f'; }
  else if(s.type==='promenade'){ fill='#596266'; top='#899597'; }
  else if(s.type==='deck'||s.type==='rampstep'){ fill='#6d6458'; top='#8f8574'; }
  else if(s.type==='steel'){ fill=C.g2; top=C.g1; }
  else if(s.type==='carpet'){ fill=C.g3; top=C.rust; }
  else if(s.type==='wetdeck'){ fill=C.g2; top=C.sea; }
  else if(s.type==='dock'){ fill=C.g2; top=C.g1; }
  ctx.save();
  ctx.beginPath(); ctx.rect(x0,y,x1-x0,h); ctx.clip();
  ctx.fillStyle=fill; ctx.fillRect(x0-2,y,x1-x0+4,h);
  const shade=ctx.createLinearGradient(0,y,0,y+Math.min(h,190));
  shade.addColorStop(0,'rgba(46,40,30,0)'); shade.addColorStop(1,'rgba(46,40,30,0.30)');
  ctx.fillStyle=shade; ctx.fillRect(x0-2,y,x1-x0+4,h);
  ctx.fillStyle=top; ctx.fillRect(x0-2,y,x1-x0+4,7);
  ctx.strokeStyle=C.ink; ctx.lineWidth=2.4;
  inkLine(ctx,x0-4,y+1,x1+4,y+1,(s.x*0.07)|0,1.2);
  ctx.lineWidth=1.3; ctx.globalAlpha=0.55;
  ctx.strokeStyle=C.ink;
  const NATURAL = (s.type==='sand'||s.type==='wildsand'||s.type==='moss'||s.type==='leaves');
  const step = s.type==='carpet'?46:(s.type==='steel'?74:(NATURAL?300:58));
  const st=Math.floor(x0/step)*step;
  for(let x=st;x<x1+step;x+=step){
    if(x<s.x||x>s.x+s.w||NATURAL) continue;
    if(s.type==='carpet'){ ctx.globalAlpha=0.18; inkLine(ctx,x,y+9,x+16,y+9,x,0.6); }
    else inkLine(ctx,x,y+7,x,y+Math.min(h,46+hash01(x)*22),x*0.3,1.1);
  }
  ctx.globalAlpha=1;
  if(s.type==='sand'||s.type==='wildsand'){
    /* Three shoreline zones — wet edge, damp middle, dry upper beach — with
       boundaries that wander instead of ruling three straight stripes. */
    const wetAt=(x)=>16+Math.sin(x*0.006)*5+Math.sin(x*0.017+1.7)*3+hash01(Math.floor(x/40))*2.5;
    const midAt=(x)=>54+Math.sin(x*0.0042+0.9)*11+Math.sin(x*0.013+2.4)*5;
    const WET=wetAt(s.x), MID=midAt(s.x);
    const band=(fn,col,al)=>{
      ctx.fillStyle=col; ctx.globalAlpha=al;
      ctx.beginPath(); ctx.moveTo(x0-2,y);
      for(let x=x0-2;x<=x1+2;x+=9) ctx.lineTo(x,y+fn(x));
      ctx.lineTo(x1+2,y); ctx.closePath(); ctx.fill();
    };
    band(midAt,'#8a8478',0.55);                                   // damp middle
    band(wetAt,'#6f6f68',0.80);                                   // wet edge
    ctx.globalAlpha=1;
    // reflective sheen on the wet strip
    ctx.globalAlpha=0.16; ctx.fillStyle='#e6eeee';
    for(let x=Math.floor(x0/70)*70;x<x1+70;x+=70){
      ctx.beginPath(); ctx.ellipse(x+hash(x)*20,y+5+hash01(x)*6,24+hash01(x*3)*18,3.4,0,0,6.3); ctx.fill();
    }
    // algae flecks and wrack right at the water line
    for(let x=Math.floor(x0/17)*17;x<x1+17;x+=17){
      const r=hash01(x*1.3);
      if(r>0.55){ ctx.globalAlpha=0.5+r*0.3; ctx.fillStyle= r>0.82?'#455a38':'#54613f';
        ctx.beginPath(); ctx.ellipse(x+hash(x)*5,y+3+hash01(x*2.7)*11,3.4+r*3,1.5+r,hash(x),0,6.3); ctx.fill(); }
    }
    // damp-zone shell fragments + footprint dapple
    for(let x=Math.floor(x0/15)*15;x<x1+15;x+=15){
      const r=hash01(x*0.7);
      ctx.globalAlpha=0.34+r*0.36;
      ctx.fillStyle= r>0.78?'#efe9da':(r>0.46?'#7c776c':'#a49d8d');
      const yy=y+WET+hash01(x*1.9)*(MID-WET-4), rr=0.9+hash01(x*3.1)*1.8;
      ctx.beginPath(); ctx.ellipse(x+hash(x)*4,yy,rr*1.5,rr,0,0,6.3); ctx.fill();
    }
    // dry upper beach: bigger pebbles and shells
    for(let x=Math.floor(x0/13)*13;x<x1+13;x+=13){
      const r=hash01(x*2.1);
      ctx.globalAlpha=0.40+r*0.40;
      ctx.fillStyle= r>0.74?'#f2ece0':(r>0.42?'#8f8a7d':'#c0b9a7');
      const yy=y+MID+hash01(x*1.4)*44, rr=1.2+hash01(x*3.7)*2.6;
      ctx.beginPath(); ctx.ellipse(x+hash(x)*5,yy,rr*1.5,rr,0,0,6.3); ctx.fill();
    }
    ctx.globalAlpha=0.30; ctx.strokeStyle='#5c5a52'; ctx.lineWidth=1.4;
    inkLine(ctx,x0-4,y+WET,x1+4,y+WET,(s.x*0.2)|0,1.6);
    ctx.globalAlpha=1;
  } else if(s.type==='moss'){
    /* forest floor: moss hummocks, needle litter and small ferns at the edge */
    ctx.globalAlpha=0.55; ctx.fillStyle='#5d7442';
    for(let x=Math.floor(x0/26)*26;x<x1+26;x+=26){
      ctx.beginPath(); ctx.ellipse(x+hash(x)*8,y+4+hash01(x)*5,15+hash01(x*3)*12,5.5,0,0,6.3); ctx.fill();
    }
    ctx.globalAlpha=0.42; ctx.fillStyle='#8aa35f';
    for(let x=Math.floor(x0/19)*19;x<x1+19;x+=19){
      ctx.beginPath(); ctx.ellipse(x+hash(x*1.7)*7,y+2+hash01(x*2.3)*4,6+hash01(x)*5,2.6,0,0,6.3); ctx.fill();
    }
    ctx.globalAlpha=0.5; ctx.strokeStyle='#4a3f2f'; ctx.lineWidth=1.1;   // needle litter
    for(let x=Math.floor(x0/11)*11;x<x1+11;x+=11){
      const yy=y+9+hash01(x*0.9)*26;
      ctx.beginPath(); ctx.moveTo(x,yy); ctx.lineTo(x+4+hash01(x*3)*5,yy+1.6+hash(x)*2); ctx.stroke();
    }
    ctx.globalAlpha=0.30; ctx.fillStyle='#2f2a20';
    for(let x=Math.floor(x0/33)*33;x<x1+33;x+=33){
      ctx.beginPath(); ctx.ellipse(x+hash(x)*12,y+20+hash01(x*1.3)*24,14,5,0,0,6.3); ctx.fill();
    }
    ctx.globalAlpha=1;
  } else hatch(ctx,x0,y+8,x1-x0,Math.min(h-8,40),9,C.ink,0.16,1);
  if(s.type==='dock'||s.type==='wetdeck'){
    ctx.globalAlpha=0.34; ctx.strokeStyle=C.ink; ctx.lineWidth=2.2;
    inkLine(ctx,x0-4,y+56,x1+4,y+56,(s.x*0.11)|0,1.1);
    ctx.lineWidth=1.6; ctx.globalAlpha=0.24;
    const bst=Math.floor(x0/130)*130;
    for(let x=bst;x<x1+130;x+=130){
      inkLine(ctx,x,y+56,x+58,y+112,x,1); inkLine(ctx,x+58,y+56,x,y+112,x+2,1);
      inkLine(ctx,x+58,y+10,x+58,y+150,x+5,1.4);
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
}

/* ---------- audio ---------- */
const Sfx = (function(){
  let ac=null, master=null, amb=null, ambFilt=null, eng=null, engGain=null, ready=false, muted=false;
  let noise=null;
  function ensure(){
    if(ac) return;
    try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
    master=ac.createGain(); master.gain.value=0.55; master.connect(ac.destination);
    const len=ac.sampleRate*2; noise=ac.createBuffer(1,len,ac.sampleRate);
    const d=noise.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    // sea / rain ambience
    const src=ac.createBufferSource(); src.buffer=noise; src.loop=true;
    ambFilt=ac.createBiquadFilter(); ambFilt.type='lowpass'; ambFilt.frequency.value=560; ambFilt.Q.value=0.6;
    amb=ac.createGain(); amb.gain.value=0.0;
    src.connect(ambFilt); ambFilt.connect(amb); amb.connect(master); src.start();
    // engine rumble
    engGain=ac.createGain(); engGain.gain.value=0.0;
    const lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=130;
    eng=ac.createOscillator(); eng.type='sawtooth'; eng.frequency.value=47;
    const eng2=ac.createOscillator(); eng2.type='sine'; eng2.frequency.value=31.5;
    eng.connect(lp); eng2.connect(lp); lp.connect(engGain); engGain.connect(master);
    eng.start(); eng2.start();
    ready=true;
  }
  function tone(freq,dur,type,vol,slideTo,delay){
    if(!ready||muted) return;
    const t0=ac.currentTime+(delay||0);
    const o=ac.createOscillator(), g=ac.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t0);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t0+dur);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(vol||0.16,t0+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0+dur+0.05);
  }
  function nzAt(dur,vol,f0,f1,q,delay){
    if(!ready||muted) return;
    const t0=ac.currentTime+(delay||0);
    const s=ac.createBufferSource(); s.buffer=noise;
    const f=ac.createBiquadFilter(); f.type='bandpass'; f.Q.value=q||1.2;
    f.frequency.setValueAtTime(f0,t0); f.frequency.exponentialRampToValueAtTime(Math.max(60,f1||f0),t0+dur);
    const g=ac.createGain(); g.gain.setValueAtTime(vol||0.2,t0);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0+dur+0.05);
  }
  function nz(dur,vol,f0,f1,q){
    if(!ready||muted) return;
    const t0=ac.currentTime;
    const s=ac.createBufferSource(); s.buffer=noise;
    const f=ac.createBiquadFilter(); f.type='bandpass'; f.Q.value=q||1.2;
    f.frequency.setValueAtTime(f0,t0); f.frequency.exponentialRampToValueAtTime(Math.max(60,f1||f0),t0+dur);
    const g=ac.createGain(); g.gain.setValueAtTime(vol||0.2,t0);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0+dur+0.05);
  }
  /* mute survives closing the tab */
  try{ muted = localStorage.getItem('jimothy_mute')==='1'; }catch(e){}
  return {
    start(){ ensure(); if(ac&&ac.state==='suspended') ac.resume(); },
    setMute(m){ muted=m; if(master) master.gain.value=m?0:0.55;
      try{ localStorage.setItem('jimothy_mute',m?'1':'0'); }catch(e){} },
    isMuted(){ return muted; },
    ambience(rain,engine){
      if(!ready) return;
      amb.gain.value = lerp(amb.gain.value, 0.020+rain*0.075, 0.05);
      ambFilt.frequency.value = lerp(ambFilt.frequency.value, 460+rain*2100, 0.05);
      engGain.gain.value = lerp(engGain.gain.value, engine*0.10, 0.03);
    },
    /* footfalls, tuned per surface, driven by real stride events */
    step(surf,v){
      if(!ready||muted) return;
      v=v===undefined?0.5:v;
      if(surf==='sand'||surf==='wildsand') nz(0.045,0.012+v*0.018,650,280,0.8);
      else if(surf==='leaves') { nz(0.055,0.014+v*0.020,1700,520,0.75); tone(210+v*55,0.035,'triangle',0.006+v*0.008,150); }
      else if(surf==='shallow'||surf==='wetdeck') nz(0.06,0.018+v*0.02,1500,600,1.0);
      else if(surf==='moss'||surf==='barkfloor') nz(0.05,0.009+v*0.013,420,200,0.9);
      else if(surf==='carpet') nz(0.04,0.005+v*0.008,380,200,0.9);
      else { nz(0.035,0.011+v*0.016,320,150,1.2); tone(120+v*40,0.05,'sine',0.009+v*0.011,90); }
    },
    hop(p){ tone(300+p*220,0.16,'sine',0.13,700+p*520); nz(0.07,0.05,900,300); },
    charge(){ },
    land(v){ nz(0.10,0.05+Math.min(0.10,v/2600),260,120,1.0); },
    slide(){ nz(0.34,0.055,1500,420,0.7); },
    snack(){ tone(660,0.09,'triangle',0.11); tone(880,0.11,'triangle',0.10,null,0.07); nz(0.06,0.03,2000,900); },
    shiny(){ tone(1320,0.13,'triangle',0.09); tone(1760,0.20,'triangle',0.07,null,0.06); },
    gull(){ nz(0.10,0.10,1400,2400,3.4); nz(0.13,0.09,2200,1100,3.0); tone(1500,0.12,'sawtooth',0.03,900,0.02); },
    /* a gull two coves away */
    gullFar(){ nz(0.09,0.028,1200,2000,3.2); nz(0.12,0.022,1900,1000,2.8); },
    /* wind leaning through the dune grass */
    gust(){ if(!ready||muted) return;
      const t0=ac.currentTime;
      const s=ac.createBufferSource(); s.buffer=noise; s.loop=true;
      const f=ac.createBiquadFilter(); f.type='bandpass'; f.Q.value=0.7;
      f.frequency.setValueAtTime(260,t0);
      f.frequency.linearRampToValueAtTime(820,t0+1.1);
      f.frequency.linearRampToValueAtTime(240,t0+2.4);
      const g2=ac.createGain(); g2.gain.setValueAtTime(0.0001,t0);
      g2.gain.linearRampToValueAtTime(0.045,t0+0.9);
      g2.gain.linearRampToValueAtTime(0.0001,t0+2.4);
      s.connect(f); f.connect(g2); g2.connect(master); s.start(t0); s.stop(t0+2.5); },
    creak(){ tone(122,0.34,'sawtooth',0.026,82); tone(188,0.22,'triangle',0.018,126,0.08); },
    bones(){ tone(880,0.06,'triangle',0.028,620); tone(610,0.08,'triangle',0.022,430,0.05); },
    wave(n){
      const notes=[523,587,659,784,880], k=clamp(n|0,0,4);
      for(let i=0;i<=k;i++) tone(notes[i],0.16,'triangle',0.032,null,i*0.045);
    },
    ray(){ tone(196,0.85,'sine',0.032,246); tone(392,0.72,'triangle',0.024,523,0.12); },
    /* a woodpecker somewhere back in the timber */
    woodpecker(){ if(!ready||muted) return;
      const n2=6+Math.floor(Math.random()*3);
      for(let i=0;i<n2;i++){
        const d=i*0.052+Math.random()*0.006;
        nzAt(0.028,0.030,700,320,1.4,d); tone(190,0.03,'square',0.012,150,d);
      } },
    /* the little travelling theme — chapter cards and the rowboat home */
    motif(soft){
      const v=soft?0.045:0.065;
      const N=[[392,0.00,0.34],[523,0.18,0.34],[659,0.36,0.34],[587,0.60,0.30],[784,0.82,0.62]];
      for(const q of N){ tone(q[0],q[2],'triangle',v,null,q[1]); tone(q[0]/2,q[2]*1.1,'sine',v*0.5,null,q[1]+0.01); } },
    horn(){ tone(112,1.5,'sawtooth',0.10,108); tone(84,1.6,'sine',0.11,82); tone(168,1.3,'sine',0.04,166,0.05); },
    splash(){ nz(0.42,0.20,1700,220,0.8); tone(220,0.2,'sine',0.05,90); },
    bump(){ nz(0.10,0.10,420,160,1.2); tone(180,0.14,'square',0.05,110); },
    fluster(){ tone(520,0.2,'square',0.06,180); nz(0.16,0.07,900,300); },
    door(){ nz(0.24,0.08,700,180,1.0); },
    bark(){ nz(0.09,0.13,700,280,2.0); tone(240,0.1,'square',0.05,160); },
    chime(){ [523,659,784,1046].forEach((f,i)=>tone(f,0.5,'triangle',0.075,null,i*0.10)); },
    win(){ [392,523,659,784,1046].forEach((f,i)=>tone(f,0.6,'triangle',0.09,null,i*0.13)); }
  };
})();

/* ---------- input ---------- */
const Input = { left:false,right:false,up:false,down:false, jumpHeld:false, jumpPressed:false, anyPressed:false, touch:false };
const keymap = {
  ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
  ArrowDown:'down', KeyS:'down', ArrowUp:'jump', KeyW:'jump', Space:'jump', KeyZ:'jump', KeyK:'jump'
};
addEventListener('keydown',e=>{
  const k=keymap[e.code];
  if(k){ e.preventDefault();
    if(k==='jump'){ if(!Input.jumpHeld) Input.jumpPressed=true; Input.jumpHeld=true; }
    else { Input[k]=true; if(k==='left') Input.navL=true; if(k==='right') Input.navR=true; }
  }
  if(e.code==='KeyM'){ Sfx.setMute(!Sfx.isMuted()); syncMute(); }
  Input.anyPressed=true;
},{passive:false});
addEventListener('keyup',e=>{
  const k=keymap[e.code];
  if(k){ e.preventDefault(); if(k==='jump') Input.jumpHeld=false; else Input[k]=false; }
},{passive:false});
function clearHeldInput(){
  Input.left=Input.right=Input.down=false;
  Input.jumpHeld=Input.jumpPressed=false;
  Input.navL=Input.navR=false;
}
addEventListener('blur',clearHeldInput);
addEventListener('pagehide',clearHeldInput);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) clearHeldInput(); });

function bindBtn(id,fn){
  const el=document.getElementById(id);
  /* Each button remembers WHICH finger pressed it. The old code released on
     ANY pointerup anywhere — so lifting the HOP thumb also released a held
     direction button, making run-and-hop impossible on a phone. Now a
     button only lets go when ITS OWN pointer ends (or the window blurs). */
  let activeId=null;
  const on=e=>{ e.preventDefault();
    if(activeId!==null) return;
    if(el.setPointerCapture&&e.pointerId!==undefined){ try{el.setPointerCapture(e.pointerId);}catch(_){} }
    activeId=(e.pointerId!==undefined)?e.pointerId:'mouse';
    el.classList.add('press'); fn(true); Input.anyPressed=true; Input.touch=true; showPad(); };
  /* no preventDefault here: this also runs as a passive window listener */
  const off=e=>{
    if(activeId===null) return;
    if(e && e.pointerId!==undefined && e.pointerId!==activeId) return;   // someone else's finger
    activeId=null; el.classList.remove('press'); fn(false); };
  el.addEventListener('pointerdown',on,{passive:false});
  el.addEventListener('pointerup',off,{passive:false});
  el.addEventListener('pointercancel',off,{passive:false});
  el.addEventListener('lostpointercapture',off);
  /* a finger that slides off the button, or a gesture the OS steals, must not
     leave Jimothy running forever — but only if it is the SAME finger */
  addEventListener('pointerup',off,{passive:true});
  addEventListener('pointercancel',off,{passive:true});
  addEventListener('blur',()=>off());
  addEventListener('pagehide',()=>off());
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) off(); });
}
bindBtn('bJ',v=>{ if(v&&!Input.jumpHeld) Input.jumpPressed=true; Input.jumpHeld=v; });

/* Gazit-style floating DIGITAL stick: the left half of the game is the touch
   target, but no chrome is visible until a thumb lands. The ring appears
   beneath that thumb; displacement still feeds the same digital booleans as
   the keyboard, so the movement model itself does not change. */
function bindMoveZone(){
  const el=document.getElementById('moveZone');
  const knob=document.getElementById('moveKnob');
  let activeId=null, originX=0, originY=0;
  let wasLeft=false, wasRight=false;
  const setState=(left,right,down)=>{
    Input.left=left; Input.right=right; Input.down=down;
    if(left&&!wasLeft) Input.navL=true;
    if(right&&!wasRight) Input.navR=true;
    wasLeft=left; wasRight=right;
  };
  const move=e=>{
    if(activeId===null || (e.pointerId!==undefined&&e.pointerId!==activeId)) return;
    e.preventDefault();
    const r=el.getBoundingClientRect();
    const dx=e.clientX-originX, dy=e.clientY-originY;
    const deadX=Math.max(12,r.width*0.105);
    const deadDown=Math.max(18,r.height*0.16);
    const left=dx<-deadX, right=dx>deadX, down=dy>deadDown;
    setState(left,right,down);
    const reach=r.width*0.455;
    const d=Math.hypot(dx,dy);
    const scale=d>reach?reach/d:1;
    knob.style.transform=`translate(-50%,-50%) translate(${(dx*scale).toFixed(1)}px,${(dy*scale).toFixed(1)}px)`;
  };
  const on=e=>{
    if(activeId!==null) return;
    const touchLike=e.pointerType==='touch'||e.pointerType==='pen'||matchMedia('(pointer:coarse)').matches;
    if(!touchLike || typeof G==='undefined' || G.state!=='playing') return;
    if(e.clientX>=window.innerWidth*0.46) return;
    const target=e.target;
    if(target&&target.closest&&target.closest('#bJ,#mute')) return;
    e.preventDefault();
    activeId=(e.pointerId!==undefined)?e.pointerId:'touch';
    originX=e.clientX; originY=e.clientY;
    el.style.left=originX+'px'; el.style.top=originY+'px';
    knob.style.transform='translate(-50%,-50%)';
    el.classList.add('active');
    if(target&&target.setPointerCapture&&e.pointerId!==undefined){ try{target.setPointerCapture(e.pointerId);}catch(_){} }
    setState(false,false,false);
    Input.anyPressed=true; Input.touch=true; showPad();
  };
  const off=e=>{
    if(activeId===null) return;
    if(e&&e.pointerId!==undefined&&e.pointerId!==activeId) return;
    activeId=null; setState(false,false,false);
    el.classList.remove('active');
    knob.style.transform='translate(-50%,-50%)';
  };
  addEventListener('pointerdown',on,{passive:false});
  addEventListener('pointermove',move,{passive:false});
  addEventListener('pointerup',off,{passive:true});
  addEventListener('pointercancel',off,{passive:true});
  cv.addEventListener('lostpointercapture',off);
  addEventListener('blur',()=>off());
  addEventListener('pagehide',()=>off());
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) off(); });
}
bindMoveZone();

let lastChargeAngle=-1;
function syncTouchUI(){
  if(!padShown) return;
  const pad=document.getElementById('pad');
  const gameplay=(typeof G!=='undefined'&&G.state==='playing');
  pad.classList.toggle('gameplay',gameplay);
  const p=(typeof G!=='undefined'&&G.p)?G.p:null;
  const charge=gameplay&&p
    ?(p.swingCharging?clamp(p.swingChargeT/CHARGE_MAX,0,1)
      :(p.charging?clamp(p.chargeT/CHARGE_MAX,0,1):0))
    :0;
  const angle=Math.round(charge*360);
  if(angle===lastChargeAngle) return;
  lastChargeAngle=angle;
  const hop=document.getElementById('bJ');
  hop.style.setProperty('--charge-angle',angle+'deg');
  hop.classList.toggle('ready',angle>=354);
}
var booted=false;          /* set true once fit() is safe to call */
let padShown=false;
function showPad(){
  if(padShown) return; padShown=true;
  document.getElementById('pad').classList.add('on');
  // the controls need room reserved, but not before the page has finished booting
  if(booted && typeof fit==='function') fit();
}
addEventListener('touchstart',()=>{ Input.touch=true; showPad(); },{passive:true});
if(matchMedia('(pointer:coarse)').matches) showPad();
cv.addEventListener('pointerdown',()=>{ Input.anyPressed=true; });
cv.addEventListener('touchstart',e=>{ e.preventDefault(); },{passive:false});
addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
Input.px=-999; Input.py=-999; Input.click=false; Input.navL=false; Input.navR=false;
function canvasPos(ev){
  const r=cv.getBoundingClientRect();
  return [ (ev.clientX-r.left)/r.width*W, (ev.clientY-r.top)/r.height*H ];
}
cv.addEventListener('pointermove',ev=>{ const q=canvasPos(ev); Input.px=q[0]; Input.py=q[1]; });
cv.addEventListener('pointerdown',ev=>{ const q=canvasPos(ev); Input.px=q[0]; Input.py=q[1]; Input.click=true; Input.anyPressed=true; });
addEventListener('keydown',ev=>{ if(ev.code==='Enter') Input.jumpPressed=true; });

const muteEl=document.getElementById('mute');
function syncMute(){ muteEl.textContent = Sfx.isMuted()?'✕':'♪'; muteEl.style.opacity = Sfx.isMuted()?0.5:1; }
muteEl.addEventListener('click',e=>{ e.stopPropagation(); Sfx.start(); Sfx.setMute(!Sfx.isMuted()); syncMute(); });

/* ---------- particles ---------- */
const parts=[];
function spawnP(kind,x,y,n,opt){
  opt=opt||{};
  for(let i=0;i<n;i++){
    parts.push({
      kind:kind, x:x+rnd(-(opt.sx||4),(opt.sx||4)), y:y+rnd(-(opt.sy||4),(opt.sy||4)),
      vx:(opt.vx||0)+rnd(-(opt.rx||40),(opt.rx||40)),
      vy:(opt.vy||0)+rnd(-(opt.ry||40),(opt.ry||40)),
      life:(opt.life||0.6)*rnd(0.7,1.3), t:0, r:(opt.r||4)*rnd(0.7,1.4), rot:rnd(0,6.3), spin:rnd(-6,6),
      col:opt.col||null
    });
  }
  if(parts.length>340) parts.splice(0,parts.length-340);
}
function updateParts(dt){
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i]; p.t+=dt;
    if(p.t>=p.life){ parts.splice(i,1); continue; }
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.spin*dt;
    if(p.kind==='dust'||p.kind==='steam'){ p.vy-=34*dt; p.vx*=0.94; }
    else if(p.kind==='splash'){ p.vy+=520*dt; }
    else if(p.kind==='star'){ p.vy+=180*dt; }
    else if(p.kind==='heart'){ p.vy-=52*dt; p.vx*=0.97; }
    else if(p.kind==='crumb'){ p.vy+=760*dt; }
    else if(p.kind==='feather'){ p.vy+=40*dt; p.vx+=Math.sin(p.t*6)*22*dt; p.vy*=0.95; }
    else if(p.kind==='note'){ p.vy-=30*dt; }
  }
}
function drawParts(){
  for(const p of parts){
    const k=1-p.t/p.life;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.globalAlpha=Math.min(1,k*1.5);
    if(p.kind==='dust'||p.kind==='steam'){
      ctx.fillStyle=p.col||(p.kind==='steam'?C.white:C.paperDk);
      ctx.beginPath(); ctx.arc(0,0,p.r*(1.4-k*0.5),0,6.3); ctx.fill();
      ctx.strokeStyle=C.ink; ctx.globalAlpha*=0.35; ctx.lineWidth=1.1; ctx.stroke();
    } else if(p.kind==='splash'){
      ctx.fillStyle=C.white; ctx.strokeStyle=C.ink2; ctx.lineWidth=1;
      ctx.beginPath(); ctx.ellipse(0,0,p.r*0.7,p.r,0,0,6.3); ctx.fill(); ctx.stroke();
    } else if(p.kind==='star'){
      ctx.strokeStyle=C.ink; ctx.lineWidth=1.8;
      const s=p.r*1.2;
      ctx.beginPath(); ctx.moveTo(-s,0); ctx.lineTo(s,0); ctx.moveTo(0,-s); ctx.lineTo(0,s);
      ctx.moveTo(-s*.6,-s*.6); ctx.lineTo(s*.6,s*.6); ctx.moveTo(s*.6,-s*.6); ctx.lineTo(-s*.6,s*.6); ctx.stroke();
    } else if(p.kind==='heart'){
      ctx.fillStyle=C.rust; ctx.strokeStyle=C.ink; ctx.lineWidth=1.2; const s=p.r;
      ctx.beginPath(); ctx.moveTo(0,s*0.9);
      ctx.bezierCurveTo(-s*1.5,-s*0.2,-s*0.5,-s*1.2,0,-s*0.35);
      ctx.bezierCurveTo(s*0.5,-s*1.2,s*1.5,-s*0.2,0,s*0.9);
      ctx.fill(); ctx.stroke();
    } else if(p.kind==='crumb'){
      ctx.fillStyle=p.col||C.warm2; ctx.strokeStyle=C.ink; ctx.lineWidth=1;
      ctx.beginPath(); ctx.rect(-p.r/2,-p.r/2,p.r,p.r*0.8); ctx.fill(); ctx.stroke();
    } else if(p.kind==='feather'){
      ctx.fillStyle=C.white; ctx.strokeStyle=C.ink2; ctx.lineWidth=1;
      ctx.beginPath(); ctx.ellipse(0,0,p.r*1.5,p.r*0.5,0,0,6.3); ctx.fill(); ctx.stroke();
    } else if(p.kind==='note'){
      ctx.fillStyle=C.ink2; ctx.font='14px serif'; ctx.fillText('♪',-4,4);
    }
    ctx.restore();
  }
}
