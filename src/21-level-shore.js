/* ============================================================
   CHAPTER TWO — the beach house, Point Monroe sandspit
   The house is in view down the spit from the first frame; the
   chapter lives around it rather than travelling toward it.

   NPCs — exactly one of each, addressed by id, never by kind:
     id:'alan'        kind:'gent'   the older gentleman, bread_feeder
     id:'beach_lady'  kind:'woman'  the host of the house, on her deck
   ============================================================ */
function buildShore(){
  const L = { theme:'beach', chapter:2, width:6600, minX:-1320, spawnX:-1180,
              solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[], zones:[] };
  let idc=0;
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const OW=(x,y,w,type)=>{ const o={x,y,w,h:12,type:type||'plank',seed:(x*5+y)|0}; L.oneways.push(o); return o; };
  const BAR=(x,y,w)=>{ const o={x,y,w,h:9,type:'pipe',seed:(x*7)|0}; L.bars.push(o); return o; };
  const P=(type,x,y,w,h,front)=>{ L.props.push({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0}); };
  const PICK=(x,y,kind)=>{ L.pickups.push({x,y,w:18,h:18,kind:kind,got:false,ph:hash01(x)*6.3,id:idc++}); };
  const CP=(x,y)=>{ const yy=(y===undefined)?FLOOR:y;
    L.checkpoints.push({x,y:yy,got:false}); P('shellpile',x-20,yy-16,40,16,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const FIELD=(kind,x,y,w,h,o)=>{ L.fields.push(Object.assign({kind,x,y,w,h},o||{})); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  /* a wild blackberry bramble with fruit Jimothy can actually reach */
  const BRAMBLE=(x,y,w,h,n)=>{
    P('bramble',x,y-h,w,h,false);
    const k=(n===undefined)?2:n;
    for(let i=0;i<k;i++) PICK(x+w*(0.22+0.56*(k>1?i/(k-1):0.5)), y-h*0.52-i*6, 'berry');
  };
  const HERON=(x,y,face,s2)=>ENT({kind:'heron',x:x,y:(y===undefined?FLOOR:y),
    w:26,h:60,t:0,face:(face===undefined?-1:face),alert:0,fly:0,s:(s2||1)});
  const LOG=(x,y,w,h)=>{ S(x,y,w,h,'driftlog'); };
  /* the only way either character is ever located */
  const ALAN=()=>LV.entities.find(e=>e.id==='alan');

  L.zones.push({x0:-1400,x1:-320,name:'Frog Rock',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:-320,x1:1250,name:'Point Monroe',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:1250,x1:4350,name:'The Beach House',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:4350,x1:6700,name:'Out Along the Spit',interior:false,rain:0,wind:0,windows:null});

  /* continuous shore — nothing to fall into */
  S(-1360,FLOOR,8360,260,'sand');

  /* ---- the wrack line: irregular clusters, never a fixed interval.
         Material gathers where the tide dropped it — around logs, rocks and
         the wet edge — and leaves long stretches of bare sand between. ---- */
  const WRACK=[-330,-260,-110,70,150,205,470,610,660,900,1080,1140,1195,1460,
               1520,1790,1860,2050,2320,2380,2900,2960,3020,3300,3480,3540,3600,
               4420,4480,4720,4990,5050,5110,5380,5640,5700,5980,6180,6240,6420];
  for(let i=0;i<WRACK.length;i++){
    const x=WRACK[i], h=hash01(x*1.7);
    P('tidedebris',x,FLOOR-6,110+h*120,13+h*7,false);
  }
  const ALGAE=[-290,-120,120,180,640,690,930,1100,1170,1500,1830,2340,2930,2990,3320,3510,3570,
               4400,4700,5020,5090,5410,5660,6010,6200,6390];
  for(let i=0;i<ALGAE.length;i++){
    const x=ALGAE[i], h=hash01(x*2.3);
    P('algaemat',x,FLOOR-8,80+h*100,15+h*9,false);
  }

  /* ============ 0. FROG ROCK — the painted boulder on the corner ==========
     Geography compressed for storytelling: the real Frog Rock is inland, so
     the level opens in its wooded corner and walks out onto the spit.       */
  P('firwall',-1400,FLOOR-330,560,330,false);          // the woods behind it
  P('firwall',-900,FLOOR-300,420,300,false);
  P('firwall',-520,FLOOR-250,300,250,false);
  CP(-1180);
  SIGN(-1150,FLOOR-168,'Frog Rock');
  P('salal',-1280,FLOOR-30,110,30,false);
  P('beachgrass',-1000,FLOOR-38,110,38,false);
  /* The climb is stepped so a plain hop clears every stage: companion rock,
     a driftwood log leaning on the boulder, the lower boulder, the tongue,
     then the flat of the head. */
  P('ladybugrock',-970,FLOOR-46,110,46,false);
  S(-958,FLOOR-36,86,36,'invis');                      // step 1 — the ladybug rock
  LOG(-860,FLOOR-74,96,26);                            // step 2 — a leaning log
  P('frogrock',-830,FLOOR-208,300,208,false);
  S(-806,FLOOR-94,250,94,'invis');                     // step 3 — the lower boulder
  S(-556,FLOOR-128,68,20,'invis');                     // step 4 — the lolling red tongue
  PICK(-524,FLOOR-172,'silverDollar');                 // 1 — over the tongue
  PICK(-690,FLOOR-126,'frogPostcard');                 // a tiny painted-rock postcard
  PICK(-620,FLOOR-138,'shell');
  /* a gentle way down on the far side */
  S(-448,FLOOR-64,96,30,'driftlog');
  P('driftpile',-456,FLOOR-70,116,70,false);
  TRIG(-1080,120,(G)=>{
    Sfx.chime();
    G.banner('Frog Rock',2.2);
    G.objective='Over the frog, then down to the beach.';
  });
  P('driftpile',-260,FLOOR-38,120,38,false);
  SIGN(-300,FLOOR-176,'the beach is just down here');

  /* ============ A. onto the spit ========================================= */
  CP(120);
  SIGN(150,FLOOR-142,'Point Monroe');
  P('beachgrass',-150,FLOOR-40,120,40);
  P('kelppile',180,FLOOR-30,120,30);
  BRAMBLE(60,FLOOR,150,84,2);
  PICK(260,FLOOR-28,'shell');
  LOG(330,FLOOR-30,140,30);
  PICK(400,FLOOR-58,'glass');
  P('driftpile',500,FLOOR-42,130,42);
  P('kelppile',630,FLOOR-26,110,26);
  ENT({kind:'seal',mode:'swim',x:520,y:FLOOR-14,x0:380,x1:760,t:0,w:52,h:20,face:-1});

  /* ============ B. the wet edge — pool, crab, kelp caught round a rock === */
  HERON(760,FLOOR-2,-1,1.45);
  FIELD('shallow',700,FLOOR-8,160,14);
  P('shallowart',700,FLOOR-9,160,12);
  ENT({kind:'crab',x:770,y:FLOOR-16,w:26,h:16,t:0,home:770,dir:-1});
  S(880,FLOOR-38,64,38,'rock');
  P('kelppile',850,FLOOR-30,150,30);
  PICK(918,FLOOR-70,'glass');

  /* ============ C. the leaning log — first belly-slide beat ============== */
  SIGN(930,FLOOR-160,'run + ↓ to scoot under');
  LOG(1020,FLOOR-52,180,26);
  P('driftpile',1000,FLOOR-40,60,40);
  PICK(1070,FLOOR-26,'shell'); PICK(1112,FLOOR-26,'shell');

  /* ============ D. Alan and the Halloween table, at the foot of the
         house's rip-rap bank, under the exterior stair — ground level ==== */
  CP(1200);
  P('rockbank',1240,FLOOR-52,400,52,false);          // the property's rip-rap
  P('seawall',1596,FLOOR-132,300,132,false);         // the bank rises toward the house
  P('pumpkintable',1290,FLOOR-96,210,96,false);      // on the packed pad at its foot
  P('extstair',1520,FLOOR-132,108,132,false);        // the flight up onto that bank
  P('gardenedge',1640,FLOOR-160,200,28,false);       // a rail along the top of it
  SIGN(1250,FLOOR-206,'somebody carved pumpkins');
  PICK(1360,FLOOR-128,'silverDollar');                 // 2 — on the pumpkin table
  PICK(1420,FLOOR-128,'pumpkinKeepsake');              // the small cat-faced carving
  ENT({kind:'gent',id:'alan',x:1500,y:FLOOR-96,w:30,h:96,t:0,state:'stand',face:-1,fed:false,home:1500,big:1.55});
  TRIG(1392,58,(G)=>{
    const a=ALAN();
    if(a){ a.state='notice'; a.t2=0; }
    G.say('well, hello',1516,FLOOR-128,1.6);
  });
  TRIG(1452,76,(G)=>{
    const a=ALAN();
    if(!a||a.fed) return;
    a.state='offer'; a.t2=0;
    G.p.lockT=3.2; G.p.state='sniff'; G.p.vx=0;
  });

  /* ============ E. along the bank — the bleached branch and the gull ===== */
  BRAMBLE(1660,FLOOR,170,96,3);
  P('beachgrass',1760,FLOOR-36,110,36);
  /* a bleached limb wedged between two standing driftwood posts — the bar
     has something holding it up instead of hanging in the sky */
  P('snag',1772,FLOOR-152,30,152,false);
  P('snag',1962,FLOOR-138,26,138,false);
  P('driftpile',1748,FLOOR-52,110,52);
  P('driftpile',1940,FLOOR-46,100,46);
  BAR(1800,FLOOR-116,150);
  P('branchprop',1748,FLOOR-138,262,30);
  PICK(1860,FLOOR-152,'glass');
  ENT({kind:'gull',mode:'patrol',x:1820,y:232,x0:1580,x1:2080,y0:220,vx:60,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  LOG(1960,FLOOR-30,150,30);
  S(2140,FLOOR-44,58,44,'rock');
  P('kelppile',2080,FLOOR-28,130,28);

  /* ============ F. the driftwood swing, the ramp climbing behind ========= */
  P('playpail',2330,FLOOR-34,50,34,true);
  CP(2260);
  P('driftpile',2300,FLOOR-32,110,32);
  BRAMBLE(2100,FLOOR,160,90,2);
  ENT({kind:'swing',x:2470,y:232,L:128,ang:-0.14,av:0,t:0,rider:null,cool:0,pump:0,amp:0.16});
  SIGN(2180,FLOOR-186,'pump with \u2190 \u2192\nhold + release HOP to launch');
  PICK(2400,FLOOR-150,'shell');
  PICK(2470,FLOOR-26,'silverDollar');                  // 3 — in the sand under the swing

  /* ============ G. the ramp and the house =============================== */
  P('rampbank',2640,190,764,240,false);            // the bank the ramp climbs
  S(2640,286,204,262,'invis');                    // generous landing from the swing
  for(let i=0;i<9;i++) S(2842+i*62, 276-i*10, 66, 262, 'invis');
  P('ramp_deck',2640,174,764,112,false);
  CP(2750,286);
  S(3380,190,940,70,'deck');
  P('house',3430,-6,800,196,false);
  P('seawall',3330,242,1000,166,false);            // the bank the house stands on
  P('housepiles',3396,196,908,148,false);
  P('deckrail',3380,158,940,32,true);
  PICK(2950,214,'glass'); PICK(3130,190,'shell');
  PICK(3290,150,'silverDollar');                       // 4 — high on the house ramp

  /* lived-in details on the deck */
  P('chair',3450,190-52,46,52,false);
  P('chair',3524,190-52,46,52,false);
  P('sidetable',3502,190-24,26,24,false);
  P('plantpot',3610,190-44,38,44,false);
  P('coil',3684,190-16,34,16,false);
  P('kayak',3980,190-40,120,40,false);
  PICK(3470,158,'shell'); PICK(3556,158,'glass');
  CP(3660,190);

  /* ---- the host of the house, waving from her deck ---- */
  ENT({kind:'woman',id:'beach_lady',x:3840,y:190-94,w:30,h:94,t:0,state:'stand',face:-1,fed:true,home:3840,quiet:true,big:1.55});
  P('hidebox',3640,190-46,64,46,true);
  P('driftpile',4020,190-30,90,30,false);
  BRAMBLE(4700,FLOOR,170,96,3);                    // brambles along the bank below
  /* The seal she is laughing at. He sits close in and large — the whole point
     of the beat is that you can see what she is pointing at — and when she
     calls out he rolls onto his back and waves a flipper about. */
  ENT({kind:'seal',id:'silly_seal',mode:'swim',x:4020,y:372,x0:3920,x1:4180,
       t:0,w:52,h:20,face:-1,s:1.7,silly:0});
  TRIG(3762,90,(G)=>{
    /* A two-phase beat. At her new 1.55x height Nancy and the seal no
       longer fit on one phone screen together (HUD band up top, touch
       controls down below), so the camera tells it in order instead:
       PHASE 1 — look UP at Nancy waving on her deck, bubble at her side;
       PHASE 2 — drop DOWN to the water while the seal does his roll, so
       the seal is always on-camera for his moment. */
    const w=LV.entities.find(e=>e.id==='beach_lady');
    if(w){ w.state='wave'; w.t2=0; }
    G.story=2;
    G.say('Sealy seal!',3778,96,2.0);
    /* The ticket is a memory that appears in the den after meeting Nancy.
       She does not hand Jimothy a valuable old ticket on the beach. */
    DenSave.unlock('portland-ticket');
    G.camFocusX=4050; G.camFocusOn=true; G.camFocusT=4.4;
    G.camLook=-122; G.camLookT=1.8;   /* lift so her head clears the HUD */
    G.p.lockT=2.9; G.p.state='idle'; G.p.vx=0;      // he stops and watches
    Sfx.chime();
    G.objective='Round the back of the house — there are apples.';
    G.cues.push({t:1.8,fn:(G)=>{
      const sl=LV.entities.find(e=>e.id==='silly_seal');
      if(sl){ sl.silly=3.0; sl.x=4030; spawnP('splash',sl.x,sl.y+8,8,{ry:-80,rx:66,life:0.9,r:3.6}); }
      G.camLook=42; G.camLookT=2.6;   /* down to the water — seal held
                                         well clear of the touch controls */
    }});
  });

  /* ============ the apple tree, round the back of the house ============== */
  S(4320,190,300,70,'deck');                       // the deck continues behind
  P('gardenedge',4340,152,240,40,false);
  P('appletree',4360,-38,250,232,false);
  SIGN(4330,54,'apples');
  /* three apples still up in the branches — jump into them to shake them down */
  ENT({kind:'hangapple',x:4432,y:126,w:16,h:16,t:0,gy:178,n:0});
  ENT({kind:'hangapple',x:4498,y:110,w:16,h:16,t:0,gy:178,n:1});
  ENT({kind:'hangapple',x:4552,y:132,w:16,h:16,t:0,gy:178,n:2});
  /* one hangs high enough that it needs a charged hop */
  ENT({kind:'hangapple',x:4470,y:62,w:16,h:16,t:0,gy:178,n:3});
  PICK(4396,150,'apple');                          // one already on the grass
  PICK(4600,152,'silverDollar');                   // 5 — behind the trunk
  CP(4400,190);
  TRIG(4356,80,(G)=>{
    G.banner('apples',1.8);
    G.objective='Shake the branches, then carry on down the spit.';
  });

  /* stepped rocks down off the far end of the deck to the sand */
  S(4630,286,96,60,'rock');
  S(4736,352,96,78,'rock');
  P('seawall',4320,250,340,150,false);             // it carries on past the deck
  P('playrake',4892,FLOOR-38,46,38,true);
  P('fir',4980,FLOOR-262,150,262);

  /* ============ H. out along the rest of the sandspit ==================== */
  CP(4560);
  SIGN(4620,FLOOR-150,'the spit runs on for a mile');
  P('beachgrass',4640,FLOOR-40,120,40,false);
  P('kelppile',4740,FLOOR-30,130,30);
  PICK(4800,FLOOR-28,'shell');
  LOG(4880,FLOOR-32,160,32);
  PICK(4960,FLOOR-64,'glass');
  P('driftpile',5040,FLOOR-44,140,44);
  BRAMBLE(4760,FLOOR,180,100,3);
  HERON(5230,FLOOR-2,1,1.32);
  FIELD('shallow',5140,FLOOR-8,180,14);
  P('shallowart',5140,FLOOR-9,180,12);
  ENT({kind:'crab',x:5200,y:FLOOR-16,w:26,h:16,t:0,home:5200,dir:-1});
  /* the first obliging seal — he will carry Jimothy down the last of the beach */
  ENT({kind:'seal',mode:'swim',ride:true,x:5320,y:FLOOR-14,x0:5180,x1:5900,rdir:1,
       t:0,w:52,h:20,face:1});
  P('kelppile',5320,FLOOR-28,140,28);
  BRAMBLE(5980,FLOOR,160,88,2);

  /* the low leaning log — a second belly-slide, further out */
  SIGN(5320,FLOOR-160,'scoot under again');
  LOG(5420,FLOOR-52,190,26);
  PICK(5470,FLOOR-26,'shell'); PICK(5512,FLOOR-26,'shell');

  CP(5660);
  S(5700,FLOOR-40,70,40,'rock');
  PICK(5738,FLOOR-74,'glass');
  P('beachgrass',5800,FLOOR-42,130,42,true);
  LOG(5900,FLOOR-34,170,34);
  PICK(5960,FLOOR-24,'silverDollar');              // 6 — tucked under the big log
  BAR(6060,FLOOR-146,150);                          // a bleached branch out on the sand
  P('branchprop',6020,FLOOR-168,230,30);
  PICK(6120,FLOOR-182,'glass');
  ENT({kind:'gull',mode:'patrol',x:6100,y:232,x0:5860,x1:6340,y0:220,vx:60,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  P('kelppile',6220,FLOOR-30,140,30);
  PICK(6280,FLOOR-28,'shell');
  P('driftpile',6340,FLOOR-40,130,40);
  CP(6380);
  SIGN(6400,FLOOR-176,'the end of the sand');
  P('beachgrass',6440,FLOOR-44,140,44,true);
  TRIG(6460,100,(G)=>{ nextEpisode(); });

  return L;
}
