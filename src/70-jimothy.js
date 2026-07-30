/* ============================================================
   JIMOTHY HIMSELF
   A raccoon whose spine got compressed: the torso is short and
   high-backed, the head sits low and almost neckless at the
   front, and the legs are surprisingly long underneath it all.
   ============================================================ */
const FURB='#4e4941';   // charcoal upper back / hump
const FUR ='#7d766a';   // main coat
const FURL='#b3ab9b';   // pale flank / chest
const FURP='#d6cfbe';   // palest cheek fringe
const FURD='#5f594f';   // shading
const FURX='#17150f';   // legs, mask, tail bands — near black
const FACE='#e9e3d3';   // muzzle + brow band
let JIMOTHY_PAW_STAIN=0;

/* a soft closed blob through a point ring */
function blobPath(g,pts,seed,amp){
  amp=amp===undefined?0.85:amp;
  const n=pts.length;
  const px=i=>pts[i][0]+hash(seed+i*3.13)*amp;
  const py=i=>pts[i][1]+hash(seed+i*7.71+3)*amp;
  g.beginPath();
  g.moveTo((px(n-1)+px(0))/2,(py(n-1)+py(0))/2);
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    g.quadraticCurveTo(px(i),py(i),(px(i)+px(j))/2,(py(i)+py(j))/2);
  }
  g.closePath();
}
/* a long jointed limb: hip → knee → paw, with real raccoon fingers */
function limb(g,hx,hy,fx,fy,bend,thick,col,pawAng){
  const dx=fx-hx, dy=fy-hy, d=Math.hypot(dx,dy)||1;
  const mx=(hx+fx)/2, my=(hy+fy)/2;
  const nx=-dy/d, ny=dx/d;
  const slack=clamp(1-d/30,0,1);
  const b=bend*(3.4+slack*12);
  const kx=mx+nx*b, ky=my+ny*b;
  g.lineCap='round'; g.lineJoin='round';
  g.strokeStyle=C.ink; g.lineWidth=thick+1.6;
  g.beginPath(); g.moveTo(hx,hy); g.quadraticCurveTo(kx,ky,fx,fy); g.stroke();
  g.strokeStyle=col; g.lineWidth=thick;
  g.beginPath(); g.moveTo(hx,hy); g.quadraticCurveTo(kx,ky,fx,fy); g.stroke();
  /* a soft furred thigh where the limb leaves the body, so legs grow out of
     the coat instead of pinning into it */
  g.strokeStyle=col; g.lineWidth=thick*1.75; g.globalAlpha=0.55;
  g.beginPath(); g.moveTo(hx,hy);
  g.quadraticCurveTo(hx+(kx-hx)*0.18,hy+(ky-hy)*0.18,hx+(kx-hx)*0.34,hy+(ky-hy)*0.34); g.stroke();
  g.globalAlpha=1;
  // the long-fingered paw raccoons are famous for
  g.save(); g.translate(fx,fy); g.rotate(pawAng||0);
  g.fillStyle=col; g.strokeStyle=C.ink; g.lineWidth=1.0;
  g.beginPath(); g.ellipse(1.3,-0.4,thick*1.15,thick*0.60,0,0,6.3); g.fill(); g.stroke();
  g.strokeStyle=col; g.lineWidth=1.25; g.lineCap='round';
  for(let i=0;i<3;i++){
    const a=-0.34+i*0.36;
    g.beginPath(); g.moveTo(1.2,-0.4);
    g.lineTo(1.2+Math.cos(a)*3.4,-0.4+Math.sin(a)*3.0+1.4); g.stroke();
  }
  g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.75;
  for(let i=0;i<3;i++){
    const a=-0.34+i*0.36;
    g.beginPath(); g.moveTo(1.2,-0.4);
    g.lineTo(1.2+Math.cos(a)*3.4,-0.4+Math.sin(a)*3.0+1.4); g.stroke();
  }
  g.globalAlpha=1;
  if(JIMOTHY_PAW_STAIN>0){
    g.fillStyle='#625397'; g.globalAlpha=.38+.42*JIMOTHY_PAW_STAIN;
    g.beginPath(); g.ellipse(1.5,-.1,thick*.9,thick*.48,0,0,6.3); g.fill();
    g.globalAlpha=1;
  }
  g.restore();
}
/* the little tail: a fluffy striped nub, low on the rump */
function stubTail(g,x,y,ang,t,curl){
  const seg=2, len=4.4;
  const pts=[[x,y]]; let a=ang, cx=x, cy=y;
  for(let i=0;i<seg;i++){
    a+=curl+Math.sin(t*3.0+i)*0.04;
    cx+=Math.cos(a)*len; cy+=Math.sin(a)*len;
    pts.push([cx,cy]);
  }
  g.lineCap='round';
  for(let i=pts.length-1;i>0;i--){
    const w=11.4-i*2.2;
    g.strokeStyle=C.ink; g.lineWidth=w+2.4;
    g.beginPath(); g.moveTo(pts[i-1][0],pts[i-1][1]); g.lineTo(pts[i][0],pts[i][1]); g.stroke();
  }
  for(let i=pts.length-1;i>0;i--){
    const w=11.4-i*2.2;
    g.strokeStyle=(i%2)?FURX:FURL; g.lineWidth=w;
    g.beginPath(); g.moveTo(pts[i-1][0],pts[i-1][1]); g.lineTo(pts[i][0],pts[i][1]); g.stroke();
  }
  /* fluff: tiny fur ticks bristling off each band boundary */
  g.strokeStyle=C.ink; g.lineWidth=0.8; g.globalAlpha=0.55;
  for(let i=0;i<pts.length;i++){
    const px=pts[i][0], py=pts[i][1], w=(11.4-i*2.2)/2+1;
    for(let k=-1;k<=1;k+=2){
      const aa=ang+k*1.45+hash(i*3+k)*0.2;
      g.beginPath(); g.moveTo(px+Math.cos(aa)*w*0.8,py+Math.sin(aa)*w*0.8);
      g.lineTo(px+Math.cos(aa)*(w+1.7),py+Math.sin(aa)*(w+1.7)); g.stroke();
    }
  }
  g.globalAlpha=1;
  g.fillStyle=FURX; g.strokeStyle=C.ink; g.lineWidth=1.4;
  g.beginPath(); g.arc(pts[seg][0],pts[seg][1],3.2,0,6.3); g.fill(); g.stroke();
}

/* ---- one leg's stride ------------------------------------------------
   A real quadruped spends most of the cycle with the paw PLANTED, driving
   the body forward, then swings it up and forward again quickly. That
   asymmetry — long stance, short lifted swing — is what stops a walk cycle
   reading as four rods on cranks.
     u     cycle position (fractional)
     fwd   how far ahead of the hip the paw lands
     back  how far behind the hip it pushes off
     lift  peak height of the swing arc
   returns {x, y, sw (0 planted / 1 swinging), a (paw angle)}          */
const TAU=Math.PI*2, DUTY=0.56;
/* STANCE_TRAVEL is exactly DUTY x GAIT_LEN, so during the planted part of the
   cycle the paw slides backward relative to the hip at precisely the speed the
   world slides forward. Net result: the paw does not move across the ground at
   all while it is bearing weight. */
const STANCE_TRAVEL=DUTY*GAIT_LEN;
function stride(u,fwd,lift){
  u=u-Math.floor(u);
  const back=fwd-STANCE_TRAVEL;
  if(u<DUTY){                                   // CONTACT -> WEIGHT-BEARING -> PUSH-OFF
    const s=u/DUTY;
    /* the paw flattens almost at once on contact, stays flat while it carries
       the weight, then rolls onto its toes for the push */
    const a = s<0.18 ? lerp(0.26,0.0,s/0.18)
            : s<0.68 ? 0.0
            : lerp(0.0,-0.34,(s-0.68)/0.32);
    return {x:lerp(fwd,back,s), y:0, sw:0, a:a};
  }
  const s=(u-DUTY)/(1-DUTY);                    // LIFT -> RECOVERY -> REACH
  /* lifts sharply off the toe, hangs, then reaches out and sets down softly */
  const e=s<0.5 ? 2*s*s : 1-Math.pow(-2*s+2,2)/2;
  return {x:lerp(back,fwd,e), y:-Math.sin(Math.pow(s,0.85)*Math.PI)*lift, sw:1,
          a:lerp(-0.34,0.26,e)};
}

/* the whole animal, drawn from the feet up. origin = between the paws */
function drawJimothy(g,p){
  const t=p.animT||0, face=p.facing||1;
  JIMOTHY_PAW_STAIN=clamp((p.berryPawsT||0)/6,0,1);
  /* idle poses override the physics state for drawing only */
  const waving=(p.waveT||0)>0;
  let st=p.state||'idle';
  if(p.idlePose && st==='idle') st = (p.idlePose==='sniff2') ? 'sniff' : p.idlePose;
  if(waving&&st!=='loaf') st='idle';
  const sq=p.squash||1, str=p.stretch||1;
  const spd=Math.min(1,Math.abs(p.vx||0)/252);
  /* secondary motion: ears and tail lag the body by a few frames */
  const fwdAccel=((p.vx||0)-(p.vxSm===undefined?(p.vx||0):p.vxSm))*face;
  const lag=clamp(fwdAccel*0.004,-0.42,0.42);
  const flick=(p.flickT||0)>0 ? (p.flickT/0.28) : 0;

  /* ---------- pose parameters ---------- */
  let BX=0, BY=0;          // whole-body offset
  let SX=1, SY=1;          // torso scale — used sparingly; the torso is rigid
  let pitch=0;
  let legLift=1, legReach=1, hipDrop=0, legLen=1;
  let headDrop=0, headFwd=0;
  let tailA=2.95, tailCurl=0.16;
  let showLegs=true;
  let eye='open', mouth='smile', earBack=0;
  let phase=0, bound=0, cyc=0, shOff=0, hipOff=0;

  if(st==='run'){
    /* A bounding gait: the two hind paws travel nearly together, the two
       front paws nearly together, half a cycle apart. The torso stays a
       rigid block — everything lively comes from the legs, the shoulder
       and hip counter-bob, and a small forward pitch. */
    cyc=(p.gait!==undefined?p.gait:t*2.4);          // driven by distance, not time
    phase=cyc*TAU;
    bound=1;
    BY=-(0.5+0.5*Math.sin(TAU*(cyc*2+0.20)))*2.6;   // two small rises per stride
    pitch=-0.05+Math.sin(phase+0.5)*0.075;          // nose dips at front contact
    BX=1.6*spd;                                     // he leads with the body
    shOff=Math.sin(phase+0.55)*1.6;                 // shoulders and hips
    hipOff=Math.sin(phase+2.60)*1.6;                // roll out of step
    /* the head trails the body by about a fifth of a stride, so it settles
       after the shoulders instead of bobbing like a separate ball */
    headDrop=1.4+Math.sin(phase-0.72)*0.42; headFwd=0.9;
    tailA=2.95+Math.sin(phase-0.5)*0.16;
  } else if(st==='idle'){
    const br=Math.sin(t*2.1);
    BY=br*0.7;                        // breathing lifts, never stretches
    headDrop=Math.sin(t*2.1+0.7)*0.6;
    tailA=2.95+Math.sin(t*1.3)*0.09;
  } else if(st==='charge'){
    const c=clamp((p.chargeT||0)/CHARGE_MAX,0,1);
    BY=13.5*c;                        // he sinks down on his legs
    SX=1+0.09*c; SY=1-0.07*c;         // torso barely changes
    hipDrop=15*c; legReach=1-0.44*c; legLen=1-0.30*c;
    pitch=0.035*c; headDrop=2.4*c;
    tailA=2.85-0.25*c; tailCurl=0.24;
    eye=c>0.5?'squint':'open'; mouth=c>0.72?'open':'smile';
    BX=Math.sin(t*36)*1.3*c;
  } else if(st==='air'){
    if((p.vy||0)<0){
      pitch=-0.13; BY=-1; SY=1.04;    // gentle, not a bean
      legReach=0.55; legLift=0.2; legLen=0.72;
      eye='wide'; mouth='open'; tailA=2.9; tailCurl=0.10;
    } else {
      pitch=0.09; SY=1.01;
      legReach=1.05; legLift=0.15; legLen=0.95;
      eye='wide'; mouth='open'; tailA=3.0; tailCurl=0.22;
    }
  } else if(st==='slide'){
    BY=15; SY=0.80; SX=1.10; pitch=-0.11;
    headDrop=2.0; showLegs='splay';
    eye='squint'; mouth='open';
    tailA=3.06; tailCurl=0.05;
  } else if(st==='loaf'){
    BY=15.5; SY=0.86; SX=1.10;
    headDrop=3.0; headFwd=-2.0; showLegs='tuck'; earBack=1;
    eye='squint';
    tailA=2.7; tailCurl=-0.2;
  } else if(st==='hang'){
    BY=-1; SY=1.02; pitch=0.05+(p.hangSway||0)*0.08;
    headDrop=1.0;
    tailA=2.4; tailCurl=0.12;
    eye='open';
  } else if(st==='swing'){
    BY=7; SY=.97; pitch=(p.riding?p.riding.ang*.14:0);
    headDrop=-.5; headFwd=.4; showLegs='swing';
    tailA=2.55-(p.riding?p.riding.av*.025:0); tailCurl=.10;
    eye=(p.swingCharging?'squint':'wide');
  } else if(st==='hurt'){
    pitch=Math.sin(t*20)*0.40; BY=-2;
    eye='shut'; mouth='open'; legReach=1.2; legLift=0.4;
    tailA=2.8; tailCurl=0.3;
  } else if(st==='eat'){
    const n=Math.sin(t*8.5);
    BY=10; SY=0.95;
    headDrop=2.4+Math.abs(n)*1.5; headFwd=-0.6;
    showLegs='sit'; eye='squint'; mouth=n>0?'open':'smile';
    tailA=2.9+Math.sin(t*2)*0.12;
  } else if(st==='sniff'){
    const n=Math.sin(t*7);
    BY=2; headDrop=4.5+n*0.8; headFwd=1.6;
    eye='squint'; showLegs=true;
    tailA=2.9+Math.sin(t*3)*0.2;
  } else if(st==='scratch'){
    /* a quick go at the flank with a hind paw — body dipped, head turned
       back toward the itch, everything jiggling to the rhythm */
    const n=Math.sin(t*13);
    BY=5+n*0.5; hipDrop=5; pitch=0.05;
    headDrop=2.2+n*0.3; headFwd=-1.6; earBack=0.28+n*0.12;
    eye='squint'; showLegs='scratch';
    tailA=2.96+n*0.05;
  } else if(st==='look'){
    /* he notices you. Head up, both eyes on the reader. */
    BY=Math.sin(t*2.1)*0.5;
    headDrop=-2.2; headFwd=-1.2;
    eye='wide'; mouth='smile'; earBack=-0.12;
    tailA=2.9+Math.sin(t*1.5)*0.05;
  } else if(st==='sit'){
    const br=Math.sin(t*1.8);
    BY=9+br*0.4; SY=0.97; hipDrop=8; pitch=-0.10;
    headDrop=0.6+br*0.5; showLegs='sit2';
    tailA=2.72; tailCurl=-0.12;
  } else if(st==='curl'){
    /* a sleeping mound: body pressed into a round loaf, face tucked low
       against the chest, ears flat, legs vanished into the fur */
    const br=Math.sin(t*1.4);
    BY=24+br*0.7; SY=0.62+br*0.005; SX=1.24; pitch=0.14;
    headDrop=9.5+br*0.3; headFwd=-8.0; showLegs='none'; earBack=0.8;
    eye='shut'; tailA=2.35; tailCurl=-0.45;
  }
  SX*=(2-sq); SY*=sq*str;
  /* landing settle: a knee-dip a few frames after touchdown */
  if(p.onGround && p.landT>0 && st!=='slide' && st!=='loaf'){
    const s2=Math.sin((0.22-p.landT)/0.22*Math.PI);
    BY+=s2*2.4; headDrop+=s2*0.8;
  }
  tailA+=lag*0.30;                                 // the tail trails the body
  if((p.rayWonderT||0)>0){ tailA=2.44+Math.sin(t*1.8)*0.08; tailCurl=-0.38; }
  if(p.cheerT>0){ BY-=Math.abs(Math.sin(t*9))*3; eye='squint'; }
  if(waving){ eye='squint'; headDrop=-0.8; }

  g.save();
  g.scale(face,1);

  /* ---------- shadow ---------- */
  if(st!=='hang'&&st!=='swing'){
    g.save(); g.globalAlpha=0.15; g.fillStyle=C.ink;
    g.beginPath(); g.ellipse(0,1,20,4.2,0,0,6.3); g.fill(); g.restore();
  }

  g.save();
  g.translate(BX,BY);
  g.rotate(pitch);

  /* ---------- leg placement ----------
     Jimothy's forelegs are noticeably shorter than his hind legs, so the
     shoulder rides low and the rump rides high. Both sets of paws still
     reach the ground; it is the body that tips, not the feet. */
  const HIPF=[9,-25+hipDrop+shOff], HIPB=[-8,-35+hipDrop+hipOff];
  const gy=0;
  let fF=[HIPF[0]+7,gy], fB=[HIPB[0]-5,gy], fF2=[HIPF[0]+2,gy], fB2=[HIPB[0]+1,gy];
  let aF=0, aB=0, aF2=0, aB2=0;
  if(st==='run'){
    /* front paws reach well ahead before contact; hind paws extend far behind
       through push-off. The near/far pair of each end is offset slightly so
       the silhouette never collapses into two legs. */
    /* Front paws land ahead of the face; hind paws push out well behind the
       rump. The near/far pair of each end is offset by a tenth of a stride so
       the silhouette never collapses into two legs. */
    const sF =stride(cyc+0.50, 13.2, 10.4);   // lands just under the face
    const sF2=stride(cyc+0.60, 11.6,  8.8);
    const sB =stride(cyc,       6.0, 13.6);   // starts under the body, pushes out behind
    const sB2=stride(cyc+0.10,  4.8, 11.6);
    fF =[HIPF[0]+sF.x , gy+sF.y ]; aF =sF.a;
    fF2=[HIPF[0]+sF2.x, gy+sF2.y]; aF2=sF2.a;
    fB =[HIPB[0]+sB.x , gy+sB.y ]; aB =sB.a;
    fB2=[HIPB[0]+sB2.x, gy+sB2.y]; aB2=sB2.a;
  } else if(st==='air'){
    const k=(p.vy||0)<0?1:-1;
    fF=[HIPF[0]+7*legReach,-13*legLen*(k>0?1:0.5)]; fF2=[HIPF[0]+3,-11*legLen*(k>0?1:0.5)];
    fB=[HIPB[0]-6*legReach,-12*legLen*(k>0?1:0.45)]; fB2=[HIPB[0]-2,-10*legLen*(k>0?1:0.45)];
  } else if(st==='hurt'){
    fF=[HIPF[0]+12,-14]; fF2=[HIPF[0]+5,-17];
    fB=[HIPB[0]-12,-12]; fB2=[HIPB[0]-5,-16];
  } else if(st==='idle'||st==='sniff'){
    const s=Math.sin(t*2.1)*0.6;
    fF=[HIPF[0]+6,gy]; fF2=[HIPF[0]+1,gy];
    fB=[HIPB[0]-4+s,gy]; fB2=[HIPB[0]+1,gy];
  } else if(st==='charge'){
    fF=[HIPF[0]+4*legReach,gy]; fF2=[HIPF[0]+1,gy];
    fB=[HIPB[0]-3*legReach,gy]; fB2=[HIPB[0],gy];
  }

  /* ---------- far legs (lower contrast) ---------- */
  if(showLegs===true||showLegs==='scratch'){
    g.save(); g.globalAlpha=0.62; g.translate(-4.5,-1);
    limb(g,HIPB[0],HIPB[1],fB2[0],fB2[1],-1,2.4,FURD,aB2);
    limb(g,HIPF[0],HIPF[1],fF2[0],fF2[1], 1,2.4,FURD,aF2);
    g.restore();
  }

  /* ---------- THE TORSO: short, high-backed, head folded in at the front ---- */
  const hd=headDrop, hf=headFwd;
  /* TILT: the short forelegs tip the whole mass forward. Everything drawn on
     the body — outline, face, ear, tail — is shifted by this, so the rump sits
     high and the chest and face sit low, the way the real animal stands. */
  const TILT=(x)=>-1.3+(x+17.5)*0.104;
  // torso: 35 wide x 42 tall, crest 19 above the eye line, muzzle 4 beyond the front
  const raw=[
    [-16,-25],[-17.5,-38],[-13,-52],[ -5,-61],[  5,-63],[ 13,-58],   // rump → steep back → crest
    [17.8+hf*0.4,-50],[18.8+hf,-40+hd*0.4],                         // front of the crest, brow
    [20.8+hf,-33+hd*0.8],[22.8+hf,-28.5+hd],                          // face front, short muzzle
    [21.6+hf,-24.5+hd],                                               // under the muzzle
    [15+hf,-21.8+hd*0.4],[6,-20.6],[-5,-20.5],[-12,-22]                   // chin → chest → belly
  ];
  const pts=raw.map(q=>[q[0]*SX,(q[1]+TILT(q[0]))*SY]);
  blobPath(g,pts,11+BOIL(),0.8);
  g.fillStyle=FUR; g.fill();

  // fur zones inside the mass
  g.save(); blobPath(g,pts,11+BOIL(),0.8); g.clip();
  g.globalAlpha=0.92; g.fillStyle=FURB;                        // charcoal hump
  g.beginPath(); g.ellipse(-1*SX,(-56+TILT(-1))*SY,15*SX,10*SY,0.10,0,6.3); g.fill();
  g.globalAlpha=0.55;
  g.beginPath(); g.ellipse(-12*SX,(-44+TILT(-12))*SY,9*SX,13*SY,0,0,6.3); g.fill();
  g.globalAlpha=0.55; g.fillStyle=FURL;                        // pale flank + chest
  g.beginPath(); g.ellipse(3*SX,(-24+TILT(3))*SY,14*SX,6*SY,0.07,0,6.3); g.fill();
  g.globalAlpha=0.38;
  g.beginPath(); g.ellipse(13*SX,(-26+TILT(13))*SY,6*SX,6*SY,0,0,6.3); g.fill();
  /* directional fur: short strokes lying along the back and flank, denser on
     the dark hump, sparser and paler low on the coat */
  g.lineCap='round';
  for(let i=0;i<22;i++){
    const u=hash01(i*3.19), v=hash01(i*7.41+2);
    const bx=lerp(-16,13,u), by=-55+v*22;
    const flow=-2.55+(u-0.4)*0.85+ (v-0.5)*0.25;      // strokes follow the hump
    const L=2.2+hash01(i*1.7)*2.2;
    const dark = by<-44;
    g.strokeStyle= dark ? '#332f28' : '#8f887b';
    g.globalAlpha= dark ? 0.34 : 0.30;
    g.lineWidth=0.9;
    g.beginPath(); g.moveTo(bx*SX,(by+TILT(bx))*SY);
    g.lineTo((bx+Math.cos(flow)*L)*SX,(by+Math.sin(flow)*L+TILT(bx))*SY); g.stroke();
  }
  /* pale strokes through the chest fringe */
  g.strokeStyle='#cfc7b4'; g.globalAlpha=0.30; g.lineWidth=1.0;
  for(let i=0;i<7;i++){
    const bx=lerp(-8,12,i/6), by=-23+hash01(i*5.3)*2;
    g.beginPath(); g.moveTo(bx*SX,(by+TILT(bx))*SY);
    g.lineTo((bx-1.6)*SX,(by+2.6+TILT(bx))*SY); g.stroke();
  }
  g.globalAlpha=1;
  /* soft rim light along the crest, as if the sky is on his back */
  g.strokeStyle='#c9c1ae'; g.globalAlpha=0.30; g.lineWidth=1.8;
  g.beginPath();
  g.moveTo(-13*SX,(-50+TILT(-13))*SY);
  g.quadraticCurveTo(-5*SX,(-59.5+TILT(-5))*SY,5*SX,(-61+TILT(5))*SY);
  g.stroke(); g.globalAlpha=1;
  g.restore();

  // shaggy outline tufts — soft fur along the crest, nape, rump and chest.
  // Kept short and irregular: he is shaggy, not spiny.
  g.strokeStyle=C.ink; g.lineWidth=0.95; g.globalAlpha=0.72;
  const tuft=(bx,by,L,ang)=>{ g.beginPath(); g.moveTo(bx,by);
    g.lineTo(bx+Math.cos(ang)*L,by+Math.sin(ang)*L); g.stroke(); };
  for(let i=0;i<6;i++){
    const u=i/5;
    const bxr=lerp(-14,10,u);
    const bx=bxr*SX, by=(-52-10.5*Math.sin(0.35+u*2.5)+TILT(bxr))*SY;
    tuft(bx,by,(0.9+hash01(i*3.7)*1.1)*(1+flick*1.3),
         -2.35+(hash01(i*5.1)-0.5)*0.55+hash(BOIL()+i*7)*0.35*flick);
  }
  for(let i=0;i<3;i++) tuft((-17.6-i*0.3)*SX,(-43+i*7+TILT(-17.6-i*0.3))*SY,1.2+hash01(i)*1.0,3.05+(hash01(i*2.3)-0.5)*0.4);
  for(let i=0;i<3;i++) tuft((2-i*6)*SX,(-20.8+hash01(i)*0.8+TILT(2-i*6))*SY,1.1+hash01(i*2)*0.9,1.45);
  g.globalAlpha=1;
  blobPath(g,pts,11+BOIL(),0.8);
  g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();

  /* ---------- the face, painted into the same mass ---------- */
  const HX=(15.2+hf)*SX, HY=(-37.4+hd+TILT(15.2+hf))*SY;
  const NX=(20.6+hf)*SX,  NY=(-29.2+hd+TILT(20.6+hf))*SY;
  g.save();
  blobPath(g,pts,11+BOIL(),0.8); g.clip();
  // small pale cheek fringe, low and to the rear of the face only
  g.fillStyle=FURP;
  g.beginPath(); g.ellipse(HX-4.6,HY+4.6,3.6,2.4,-0.18,0,6.3); g.fill();
  // pale muzzle, compact around the nose
  g.fillStyle=FACE;
  g.beginPath(); g.ellipse(NX-1.6,NY+1.3,3.5,2.5,-0.22,0,6.3); g.fill();
  // pale brow band directly above the mask
  g.beginPath(); g.ellipse(HX+0.6,HY-5.8,4.8,1.5,-0.26,0,6.3); g.fill();
  // the bandit band — wide and dark, the strongest read on the face
  g.fillStyle=FURX;
  g.save(); g.translate(HX+0.4,HY-1.6); g.rotate(-0.26);
  g.beginPath(); g.ellipse(0,0,7.2,4.0,0,0,6.3); g.fill();
  g.restore();
  g.strokeStyle=FURX; g.lineCap='round'; g.lineWidth=2.2;
  g.beginPath(); g.moveTo(HX+3.6,HY-2.4); g.quadraticCurveTo(NX-2.0,NY-3.4,NX+0.8,NY-2.4); g.stroke();
  g.lineWidth=2.4;
  g.beginPath(); g.moveTo(HX-4.0,HY+0.4); g.quadraticCurveTo(HX-6.4,HY+2.0,HX-7.8,HY+4.0); g.stroke();
  /* the pale rim under the mask — the white cheek line that makes the
     bandit band pop on a real raccoon */
  g.strokeStyle=FACE; g.lineWidth=1.5; g.globalAlpha=0.85;
  g.beginPath(); g.moveTo(HX-5.2,HY+3.8);
  g.quadraticCurveTo(HX+0.6,HY+3.6,HX+4.6,HY+1.6); g.stroke();
  g.globalAlpha=1;
  // darker crown above the brow
  g.globalAlpha=0.62; g.fillStyle=FURB;
  g.beginPath(); g.ellipse(HX-1.5,HY-9.0,8.0,3.6,-0.28,0,6.3); g.fill();
  g.restore();

  // small rounded ear, low, half-swallowed by fur
  const EX=(9.6+hf*0.5)*SX, EY=(-53.5+hd*0.25+TILT(9.6+hf*0.5))*SY;
  g.save(); g.translate(EX,EY); g.rotate(-0.16+earBack*0.5+lag*0.5);
  g.beginPath(); g.moveTo(-4.2,3.0); g.quadraticCurveTo(-3.2,-3.4,1.2,-2.6);
  g.quadraticCurveTo(4.2,-1.2,3.6,3.0); g.closePath();
  g.fillStyle=FUR; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
  g.beginPath(); g.ellipse(0.2,1.0,1.7,1.6,0,0,6.3); g.fillStyle=FURD; g.fill();
  g.restore();
  // far ear peeking
  g.save(); g.globalAlpha=0.6; g.translate(EX-6.5,EY+1.5); g.rotate(-0.1);
  g.beginPath(); g.ellipse(0,0,3.2,3.0,0,0,6.3); g.fillStyle=FURD; g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.4; g.stroke(); g.restore();

  // eye
  const ex=HX+2.2, ey=HY-2.1;
  if(eye==='shut'||p.blink>0){
    g.strokeStyle='#0d0b09'; g.lineWidth=1.8;
    g.beginPath(); g.arc(ex,ey+0.6,2.3,3.5,6.0); g.stroke();
  } else if(eye==='squint'){
    g.strokeStyle='#0d0b09'; g.lineWidth=2.0;
    g.beginPath(); g.arc(ex,ey+1.9,2.5,3.45,6.05); g.stroke();
    g.strokeStyle='rgba(233,227,211,0.45)'; g.lineWidth=0.8;
    g.beginPath(); g.arc(ex,ey+1.2,3.0,3.5,6.0); g.stroke();
  } else {
    const wide=eye==='wide'?1.30:1;
    g.fillStyle='#080706';
    g.beginPath(); g.ellipse(ex,ey,1.75*wide,1.6*wide,0,0,6.3); g.fill();
    g.strokeStyle='rgba(233,227,211,0.45)'; g.lineWidth=0.8;
    g.beginPath(); g.arc(ex,ey,2.0*wide,0.55,2.35); g.stroke();
    g.fillStyle='#fff';
    g.beginPath(); g.arc(ex+0.7,ey-0.6,0.8*wide,0,6.3); g.fill();
  }
  if(st==='look'){
    /* the far eye appearing past the bridge of the muzzle — he is looking
       straight out of the book at you */
    g.fillStyle='#080706';
    g.beginPath(); g.ellipse(HX-4.4,HY-2.7,1.30,1.5,0,0,6.3); g.fill();
    g.strokeStyle='rgba(233,227,211,0.4)'; g.lineWidth=0.7;
    g.beginPath(); g.arc(HX-4.4,HY-2.7,1.75,0.55,2.35); g.stroke();
    g.fillStyle='#fff';
    g.beginPath(); g.arc(HX-3.9,HY-3.2,0.62,0,6.3); g.fill();
  }
  // nose + mouth
  g.fillStyle=(p.berryNoseT||0)>0?'#55458f':FURX; g.strokeStyle=C.ink; g.lineWidth=1.1;
  g.beginPath(); g.ellipse(NX+1.5,NY+0.2,1.9,1.5,0.2,0,6.3); g.fill(); g.stroke();
  if((p.berryNoseT||0)>0){
    g.fillStyle='rgba(213,205,255,0.72)';
    g.beginPath(); g.arc(NX+2.1,NY-0.3,0.55,0,6.3); g.fill();
  }
  g.strokeStyle=C.ink; g.lineWidth=1.1;
  if(mouth==='open'){
    g.beginPath(); g.ellipse(NX-0.8,NY+3.6,1.8,1.9,0,0,6.3);
    g.fillStyle=FURD; g.fill(); g.stroke();
  } else {
    g.beginPath(); g.moveTo(NX+0.9,NY+2.4);
    g.quadraticCurveTo(NX-0.6,NY+3.3,NX-2.3,NY+2.6); g.stroke();
  }
  // restrained whiskers
  g.strokeStyle=C.ink; g.lineWidth=0.8; g.globalAlpha=0.45;
  for(let i=0;i<3;i++){
    g.beginPath(); g.moveTo(NX+0.4,NY+0.8+i*1.2);
    g.quadraticCurveTo(NX+4,NY-0.5+i*1.6,NX+7,NY-1.4+i*2.3); g.stroke();
  }
  g.globalAlpha=1;

  /* ---------- the tail nub, sitting on the rump edge ---------- */
  stubTail(g,-15.2*SX,(-24.5+TILT(-15.2))*SY,tailA-0.2,t,tailCurl);

  /* ---------- near legs ---------- */
  const pawA=(fx,hx)=>clamp((fx-hx)*0.02,-0.4,0.4);
  if(showLegs===true){
    limb(g,HIPB[0],HIPB[1],fB[0],fB[1],-1,3.0,FURX,st==='run'?aB:pawA(fB[0],HIPB[0]));
    if(!waving) limb(g,HIPF[0],HIPF[1],fF[0],fF[1], 1,3.0,FURX,st==='run'?aF:pawA(fF[0],HIPF[0]));
  } else if(showLegs==='splay'){
    limb(g,HIPF[0],HIPF[1]+3,HIPF[0]+15,gy,1,2.8,FURX,0.3);
    limb(g,HIPB[0],HIPB[1]+3,HIPB[0]-14,gy,-1,2.8,FURX,-0.3);
    g.strokeStyle=C.ink; g.lineWidth=1.5; g.globalAlpha=0.42;
    for(let i=0;i<3;i++) inkLine(g,-26-i*10,-28+i*5,-40-i*10,-28+i*5,i*3,0.6);
    g.globalAlpha=1;
  } else if(showLegs==='tuck'){
    limb(g,HIPB[0],HIPB[1]+2,HIPB[0]-4,gy,-1,2.8,FURX,0);
    if(!waving) limb(g,HIPF[0],HIPF[1]+2,HIPF[0]+5,gy, 1,2.8,FURX,0);
  } else if(showLegs==='scratch'){
    limb(g,HIPF[0],HIPF[1],fF[0],fF[1],1,3.0,FURX,0);
    // the scratching hind paw, up against the flank, going fast
    const sx3=HIPB[0]+5+Math.sin(t*13)*2.2, sy3=-26+Math.cos(t*13)*1.8;
    limb(g,HIPB[0]-2,HIPB[1]+4,sx3,sy3,-1,2.9,FURX,-1.2);
    // a couple of loose hairs shaken free
    g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.35;
    for(let i=0;i<2;i++){
      const hx2=sx3+hash(BOIL()+i*3)*5, hy2=sy3-3-hash01(BOIL()+i)*4;
      g.beginPath(); g.moveTo(hx2,hy2); g.lineTo(hx2+1.5,hy2-2); g.stroke();
    }
    g.globalAlpha=1;
  } else if(showLegs==='sit2'){
    /* sitting properly: haunches folded, both forelegs planted straight */
    limb(g,HIPB[0],HIPB[1]+2,HIPB[0]-6,gy,-1,2.9,FURX,0);
    g.save(); g.globalAlpha=0.62;
    limb(g,HIPF[0]-4,HIPF[1],HIPF[0]-1,gy,1,2.5,FURD,0);
    g.restore();
    limb(g,HIPF[0],HIPF[1],HIPF[0]+3.5,gy,1,3.0,FURX,0);
  } else if(showLegs==='sit'){
    limb(g,HIPB[0],HIPB[1]+2,HIPB[0]-6,gy,-1,2.9,FURX,0);
    limb(g,HIPF[0],HIPF[1],HIPF[0]+5,-9,1,2.7,FURX,-0.5);
  } else if(showLegs==='swing'){
    /* Haunches folded onto the plank, hind paws dangling on either side. */
    g.save(); g.globalAlpha=.62;
    limb(g,HIPB[0]-2,HIPB[1]+2,HIPB[0]-10,gy+2,-1,2.6,FURD,-.1);
    g.restore();
    limb(g,HIPB[0]+2,HIPB[1]+2,HIPB[0]-7,gy+3,-1,2.9,FURX,.05);
  }
  if(waving&&st!=='hang'&&st!=='swing'){
    const big=p.waveBig?1.0:0.76;
    const wy=-56-Math.abs(Math.sin(t*7.5))*6*big;
    const wx=HIPF[0]+12+Math.sin(t*7.5)*5*big;
    limb(g,HIPF[0],HIPF[1]-2,wx,wy,1,3.0,FURX,-1.18+Math.sin(t*7.5)*0.22);
  }
  if(st==='hang'){
    // both front paws grip above; the long hind legs dangle
    const hp=p.hangPhase||t*4;
    limb(g,HIPF[0]-1,HIPF[1]-9,HIPF[0]+2,-63,1,2.9,FURX,-1.4);
    limb(g,HIPB[0]+5,HIPB[1]-9,HIPB[0]+8,-63,-1,2.6,FURD,-1.4);
    limb(g,HIPB[0],HIPB[1]+3,HIPB[0]-3+Math.sin(hp)*7,gy+3,-1,3.0,FURX,0.2);
    limb(g,HIPF[0],HIPF[1]+3,HIPF[0]+3+Math.sin(hp+1)*7,gy+3,1,3.0,FURX,0.2);
  }else if(st==='swing'){
    /* Both front paws visibly hold the ropes instead of standing stiffly on
       the seat. The charged-release pose pulls the paws closer together. */
    const squeeze=p.swingCharging?2:0;
    limb(g,HIPF[0]-1,HIPF[1]-6,HIPF[0]+5-squeeze,-52,1,2.9,FURX,-1.35);
    g.save(); g.globalAlpha=.62;
    limb(g,HIPF[0]-6,HIPF[1]-5,HIPF[0]-2+squeeze,-50,1,2.5,FURD,-1.35);
    g.restore();
  }

  /* ---------- anything he is carrying ---------- */
  if(p.hasBag && st!=='hang' && st!=='swing' && st!=='slide' && st!=='eat'){
    g.save(); g.translate(NX+7,NY+7); g.rotate(0.18+Math.sin(t*2)*0.05);
    g.scale(0.76,0.76); drawBagLocal(g); g.restore();
  }
  if(p.hasBread && st!=='hang' && st!=='swing' && st!=='slide' && st!=='eat'){
    g.save(); g.translate(NX+6,NY+6); g.rotate(0.12+Math.sin(t*2)*0.04);
    g.scale(0.9,0.9); drawBreadLocal(g); g.restore();
  }
  if(st==='eat'){
    g.save(); g.translate(NX+8,-6);
    if(p.hasBread!==false && G && G.chapter===2) drawBreadLocal(g); else drawBagLocal(g);
    g.restore();
  }

  g.restore();
  g.restore();
}

function drawBagLocal(g){
  inkRect(g,-9,-9,19,18,5,C.paper2,C.ink,1.9,0.8,2);
  g.save(); g.globalAlpha=0.5; hatch(g,-8,0,17,8,5,C.ink,0.5,1); g.restore();
  g.fillStyle=C.warm2; g.strokeStyle=C.ink; g.lineWidth=1.3;
  for(let i=0;i<3;i++){ g.save(); g.translate(-5+i*5,-9); g.rotate(-0.28+i*0.24);
    g.beginPath(); g.rect(0,-9,3.4,10); g.fill(); g.stroke(); g.restore(); }
}
/* a folded corner of bread with a pat of butter */
function drawBreadLocal(g){
  g.save(); g.rotate(-0.12);
  g.beginPath();
  g.moveTo(-8,-6); g.quadraticCurveTo(0,-9.5,8,-6);
  g.lineTo(7,5); g.quadraticCurveTo(0,7.5,-7,5); g.closePath();
  g.fillStyle='#e3c894'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
  g.save(); g.globalAlpha=0.5; hatch(g,-7,-2,14,7,4,C.ink,0.5,1); g.restore();
  // crust
  g.strokeStyle='#b78b52'; g.lineWidth=2.0;
  g.beginPath(); g.moveTo(-8,-6); g.quadraticCurveTo(0,-9.5,8,-6); g.stroke();
  // butter
  g.fillStyle='#f6e07a'; g.strokeStyle=C.ink; g.lineWidth=1.2;
  g.beginPath(); g.ellipse(0.5,-1.0,4.6,2.6,-0.1,0,6.3); g.fill(); g.stroke();
  g.restore();
}
