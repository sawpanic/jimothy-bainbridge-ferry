/* ============================================================
   CHAPTER TWO, EPISODE THREE — GRAND FOREST
   Second-growth Bainbridge woods, but the big timber is what the
   place is for: cedar and fir trunks that run off the top of the
   screen, root flares wide enough to stand on, packed-earth trail,
   sword fern and salal, nurse logs, a stream crossing. Bald eagles
   keep a nest high in the biggest tree. Banana slugs get on with
   their day. Nothing here is hostile.
   ============================================================ */
function buildForest(){
  const L = { theme:'forest', chapter:2, width:6000, solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[], zones:[] };
  let idc=0;
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const BAR=(x,y,w)=>{ const o={x,y,w,h:9,type:'pipe',seed:(x*7)|0}; L.bars.push(o); return o; };
  const P=(type,x,y,w,h,front)=>{ L.props.push({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0}); };
  const PICK=(x,y,kind)=>{ L.pickups.push({x,y,w:18,h:18,kind:kind,got:false,ph:hash01(x)*6.3,id:idc++}); };
  const CP=(x,y)=>{ const yy=(y===undefined)?FLOOR:y;
    L.checkpoints.push({x,y:yy,got:false}); P('toadstool',x-16,yy-26,34,26,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const FIELD=(kind,x,y,w,h,o)=>{ L.fields.push(Object.assign({kind,x,y,w,h},o||{})); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  const LOG=(x,y,w,h)=>{ S(x,y,w,h,'logtop'); P('mosslog',x,y-6,w,h+10,false); };
  const BRAMBLE=(x,y,w,h,n)=>{
    P('bramble',x,y-h,w,h,false);
    const k=(n===undefined)?2:n;
    for(let i=0;i<k;i++) PICK(x+w*(0.22+0.56*(k>1?i/(k-1):0.5)), y-h*0.52-i*6, 'berry');
  };
  /* a giant: the trunk runs off the top of the screen and its root flare is a
     platform. tw is the trunk width — 90 to 160 makes Jimothy look tiny. */
  const GIANT=(x,tw,front)=>{
    P('giantfir',x,-300,tw,FLOOR+340,front);
    S(x-tw*0.30,FLOOR-34,tw*1.60,34,'logtop');       // the root flare, standable
  };
  const SLUG=(x,y,ly)=>ENT({kind:'slug',x:x,y:y,w:22,h:9,t:0,home:x,dir:(x%2)?1:-1,
                            onLog:ly!==undefined,ly:ly});

  L.zones.push({x0:-400,x1:1500,name:'Grand Forest',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:1500,x1:3000,name:'The Big Cedar',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:3000,x1:4400,name:'The Eagle Tree',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:4400,x1:6200,name:'The Clearing',interior:false,rain:0,wind:0,windows:null});

  S(-400,FLOOR,6800,260,'moss');

  /* ---- the far ranks: ordinary trunks receding into the green ---- */
  const FAR=[-320,-40,180,430,660,900,1160,1420,1700,1960,2240,2520,2790,
             3060,3320,3600,3880,4160,4440,4720,5000,5280,5560,5840];
  for(let i=0;i<FAR.length;i++){
    const x=FAR[i], r=hash01(x*1.9);
    P('trunk',x,-160-r*90,40+r*34,FLOOR+200+r*90,false);
  }
  for(let x=-300;x<6200;x+=300) P('canopy',x,-150+hash01(x)*40,340,220,false);
  for(let x=-200;x<6200;x+=230) P('boughs',x,-52+hash01(x*2.1)*30,200,130+hash01(x)*70,false);

  /* ---- understory: sword fern, salal, evergreen huckleberry ---- */
  const FERNS=[-300,-140,80,210,330,470,610,760,880,1040,1190,1330,1480,1610,1760,
               1920,2080,2230,2390,2540,2700,2860,3010,3170,3330,3490,3650,3810,
               3970,4130,4290,4450,4610,4770,4930,5090,5250,5410,5570,5730,5890];
  for(let i=0;i<FERNS.length;i++){
    const x=FERNS[i], r=hash01(x*2.7);
    P('fern',x,FLOOR-42-r*24,74+r*50,46+r*24, r>0.84);
  }
  const SALAL=[-200,260,700,1120,1560,2000,2440,2880,3320,3760,4200,4640,5080,5520,5900];
  for(let i=0;i<SALAL.length;i++) P('salal',SALAL[i],FLOOR-30-hash01(SALAL[i])*8,96,32,false);
  const HUCK=[120,560,1000,1440,1880,2320,2760,3200,3640,4080,4520,4960,5400,5800];
  for(let i=0;i<HUCK.length;i++) P('huckleberry',HUCK[i],FLOOR-40,110,40,false);
  const MROCK=[340,1280,2160,3040,3920,4800,5680];
  for(let i=0;i<MROCK.length;i++) P('mossrock',MROCK[i],FLOOR-30,66,32,false);

  /* ============ A. the trail up from the water ========================== */
  CP(120);
  P('trailmarker',180,FLOOR-120,44,120,false);
  SIGN(250,FLOOR-186,'Grand Forest · 7 miles of trail');
  SLUG(300,FLOOR-9);
  BRAMBLE(200,FLOOR,170,96,3);
  PICK(360,FLOOR-30,'cone');
  GIANT(520,112,false);                              // the first giant
  PICK(560,FLOOR-70,'berry');
  P('stump',760,FLOOR-40,80,40,false); S(760,FLOOR-40,80,40,'logtop');
  PICK(800,FLOOR-76,'cone');
  LOG(900,FLOOR-42,220,28);
  SLUG(980,FLOOR-48,FLOOR-42);
  SIGN(880,FLOOR-190,'banana slugs · five of them live along here');

  /* ============ B. between two giants — root flares as steps ============= */
  CP(1180);
  GIANT(1260,148,false);                             // very large
  GIANT(1560,96,true);                               // one passes in front
  S(1400,FLOOR-84,150,30,'logtop'); P('mosslog',1400,FLOOR-90,150,40,false);
  PICK(1470,FLOOR-118,'berry');
  BRAMBLE(1640,FLOOR,160,88,2);
  BAR(1700,FLOOR-140,150);
  PICK(1770,FLOOR-176,'cone');

  /* ============ C. the stream crossing ================================== */
  CP(1940);
  FIELD('shallow',1980,FLOOR-8,260,14);
  P('streamart',1980,FLOOR-14,260,20,false);
  S(2040,FLOOR-32,58,32,'rock');                     // stepping stones
  S(2130,FLOOR-38,58,38,'rock');
  S(2216,FLOOR-30,58,30,'rock');
  PICK(2140,FLOOR-76,'berry');
  P('mossrock',2280,FLOOR-32,70,34,false);
  BRAMBLE(2320,FLOOR,150,84,2);

  /* ============ D. THE BIG CEDAR — the signature tree ==================== */
  CP(2420);
  P('giantfir',2520,-360,164,FLOOR+400,false);       // the largest trunk in the game
  P('roothollow',2470,FLOOR-92,120,92,false);
  S(2452,FLOOR-34,270,34,'logtop');                  // its enormous root flare
  P('hidebox',2492,FLOOR-46,64,46,true);
  PICK(2506,FLOOR-58,'silverDollar');                // 10 — inside the root hollow
  SIGN(2330,FLOOR-214,'the big cedar');
  TRIG(2400,150,(G)=>{
    /* the camera draws back and looks up the trunk */
    G.camLook=-96; G.camLookT=3.4;
    G.banner('you cannot see the top of it',2.6);
    G.objective='Follow the trail to the eagle tree.';
  });
  SLUG(2620,FLOOR-9);
  LOG(2760,FLOOR-46,200,28);
  PICK(2840,FLOOR-80,'cone');

  /* ============ E. the eagle tree and the viewpoint ======================
     The tree itself is the bare grey snag from the photograph: no needles,
     a pale kinked trunk and long angular limbs bristling with twigs, with
     one eagle high on the right and a second lower down on a left limb. */
  CP(3060);
  {
    const SX=3210, SY=-30, SW=180, SH=FLOOR+66;
    P('eaglesnag',SX,SY,SW,SH,false);                // the dead tree, full height
    /* the two birds sit on limbs 5 and 2 — the same high-right / lower-left
       arrangement as the photograph. Their perches are computed from the
       tree's own branch table, so they can never float beside it. */
    const hi=snagLimb(SW,SH,1,0.62), lo=snagLimb(SW,SH,0,0.58);
    ENT({kind:'eagle',mode:'perch',x:SX+hi[0],y:SY+hi[1]-16,w:32,h:38,t:0,face:-1});
    ENT({kind:'eagle',mode:'perch',x:SX+lo[0],y:SY+lo[1]-16,w:32,h:38,t:0,face:1});
    /* the nest wedged into the fork where limb 3 leaves the trunk */
    const nf=snagLimb(SW,SH,3,0.16);
    P('eaglenest',SX+nf[0]-40,SY+nf[1]-52,150,84,false);
  }
  ENT({kind:'eagle',mode:'soar',x:2900,y:120,x0:2600,x1:4200,y0:108,vx:42,vy:0,t:0,w:44,h:22});
  /* a second, smaller snag further off, with an old nest still in it */
  P('eaglesnag',3820,90,104,FLOOR-70,false);
  P('eaglenest',3808,196,96,54,false);
  S(3140,FLOOR-34,140,34,'logtop');                  // the quiet viewpoint below
  P('trailmarker',3080,FLOOR-116,42,116,false);
  SIGN(2890,FLOOR-150,'quiet now — eagles nesting');
  PICK(3186,FLOOR-76,'silverDollar');                // 11 — at the eagle viewpoint
  PICK(3290,FLOOR-42,'eagleFeather');                // shed naturally below the nest
  TRIG(3120,150,(G)=>{
    G.camLook=-110; G.camLookT=3.6;
    Sfx.chime();
    G.banner('a bald eagle, right above him',2.6);
    G.say('…',3160,FLOOR-96,1.6);
  });
  SLUG(3440,FLOOR-9);
  LOG(3560,FLOOR-44,220,28);
  PICK(3640,FLOOR-78,'berry');

  /* ============ F. a fork in the trail — both ways rejoin ================ */
  CP(3960);
  SIGN(3940,FLOOR-208,'either way — they meet again');
  /* upper: mossy logs through the branches */
  S(4020,FLOOR-46,150,30,'logtop'); P('mosslog',4020,FLOOR-52,150,40,false);
  S(4200,FLOOR-92,150,30,'logtop'); P('mosslog',4200,FLOOR-98,150,40,false);
  S(4380,FLOOR-138,150,30,'logtop'); P('mosslog',4380,FLOOR-144,150,40,false);
  PICK(4270,FLOOR-128,'cone'); PICK(4450,FLOOR-174,'berry');
  /* lower: the fern path, with the fifth slug hidden in it */
  BRAMBLE(3700,FLOOR,170,94,3);
  P('fern',4160,FLOOR-58,120,58,true);
  P('fern',4340,FLOOR-56,120,56,true);
  SLUG(4700,FLOOR-9);
  PICK(4190,FLOOR-28,'cone');
  /* they rejoin here */
  GIANT(4620,124,false);
  PICK(4660,FLOOR-70,'berry');

  /* ============ G. the clearing, and the red tractor ===================== */
  CP(4900);
  SIGN(4880,FLOOR-200,'somebody is working up here');
  /* his place, back among the firs: green clapboard, white trim, a grey roof,
     roses along the front and the flag up on its pole */
  P('firwall',4560,FLOOR-262,700,262,false);
  P('greenhouse',4640,FLOOR-168,470,168,false);
  P('stump',5180,FLOOR-44,86,44,false); S(5180,FLOOR-44,86,44,'logtop');
  P('trailmarker',5300,FLOOR-118,44,118,false);
  ENT({kind:'tractor',mode:'wait',x:5520,y:FLOOR,w:308,h:218,t:0,face:1,
       vx:0,stop:5900,aboard:false});
  PICK(5348,FLOOR-80,'silverDollar');                // 12 — on the loader bucket
  TRIG(5260,150,(G)=>{
    G.banner('a red tractor, idling',2.2);
    G.objective='Hop onto the loader.';
  });
  /* things to collect from the moving bucket */
  PICK(5620,FLOOR-104,'cone');
  PICK(5760,FLOOR-108,'berry');
  P('boughs',5660,FLOOR-206,220,110,true);           // duck under this one
  P('fern',5900,FLOOR-60,110,60,true);

  return L;
}
