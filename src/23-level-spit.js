/* ============================================================
   CHAPTER TWO, EPISODE TWO — Fay Bainbridge and the outer spit
   Open, windy, undomestic: dunes, haul-out rocks, bull kelp and
   bleached log tangles. Harbour seals doze on the rocks and roll
   in the shallows; rabbits sit out in the dune grass. None of it
   is hostile — this is the quiet payoff after the forest.
   ============================================================ */
function buildSpit(){
  const L = { theme:'wildbeach', chapter:2, width:7800, solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[], zones:[] };
  let idc=0;
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const BAR=(x,y,w)=>{ const o={x,y,w,h:9,type:'pipe',seed:(x*7)|0}; L.bars.push(o); return o; };
  const P=(type,x,y,w,h,front)=>{ L.props.push({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0}); };
  const PICK=(x,y,kind)=>{ L.pickups.push({x,y,w:18,h:18,kind:kind,got:false,ph:hash01(x)*6.3,id:idc++}); };
  const CP=(x,y)=>{ const yy=(y===undefined)?FLOOR:y;
    L.checkpoints.push({x,y:yy,got:false}); P('shellpile',x-20,yy-16,40,16,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const FIELD=(kind,x,y,w,h,o)=>{ L.fields.push(Object.assign({kind,x,y,w,h},o||{})); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  const LOG=(x,y,w,h)=>{ S(x,y,w,h,'driftlog'); };
  const BRAMBLE=(x,y,w,h,n)=>{
    P('bramble',x,y-h,w,h,false);
    const k=(n===undefined)?2:n;
    for(let i=0;i<k;i++) PICK(x+w*(0.22+0.56*(k>1?i/(k-1):0.5)), y-h*0.52-i*6, 'berry');
  };
  const HERON=(x,y,face,s2)=>ENT({kind:'heron',x:x,y:(y===undefined?FLOOR:y),
    w:26,h:60,t:0,face:(face===undefined?-1:face),alert:0,fly:0,s:(s2||1)});

  L.zones.push({x0:-400,x1:1700,name:'The Wild Shore',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:1700,x1:3400,name:'The Haul-Out',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:3400,x1:4700,name:'The Rabbit Dunes',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:4700,x1:6200,name:'Fay Bainbridge',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:6200,x1:7900,name:'The Landing',interior:false,rain:0,wind:0,windows:null});

  S(-400,FLOOR,8800,260,'wildsand');

  /* wrack, kelp and algae in irregular clusters along the whole shore */
  const WRACK=[-330,-190,90,150,205,520,580,900,1150,1210,1265,1620,1690,
               2010,2290,2350,2410,2900,3160,3220,3600,3900,3960,4340,4400,4700];
  for(let i=0;i<WRACK.length;i++){
    const x=WRACK[i], r=hash01(x*1.7);
    P('tidedebris',x,FLOOR-6,110+r*120,13+r*7,false);
  }
  const ALGAE=[-260,140,340,660,1000,1240,1290,1700,2360,3180,3640,4380,4720];
  for(let i=0;i<ALGAE.length;i++){
    const x=ALGAE[i], r=hash01(x*2.3);
    P('algaemat',x,FLOOR-8,80+r*100,15+r*9,false);
  }
  const KELP=[210,760,1330,1980,2640,3320,4060,4640];
  for(let i=0;i<KELP.length;i++) P('bullkelp',KELP[i],FLOOR-46,150,46,false);

  /* ============ A. arriving on the open shore ======================== */
  CP(120);
  SIGN(190,FLOOR-146,'the wild side of the island');
  P('dune',-180,FLOOR-84,320,84,false);
  P('logtangle',300,FLOOR-60,220,60,false);
  BRAMBLE(60,FLOOR,170,96,3);
  PICK(360,FLOOR-30,'shell');
  LOG(560,FLOOR-32,150,32);
  PICK(640,FLOOR-64,'glass');
  HERON(900,FLOOR-2,-1,1.5);
  FIELD('shallow',780,FLOOR-8,190,14);
  P('shallowart',780,FLOOR-9,190,12);
  ENT({kind:'crab',x:840,y:FLOOR-16,w:26,h:16,t:0,home:840,dir:-1});
  ENT({kind:'hermitCrab',id:'shell-seeker',quest:true,x:960,y:FLOOR-19,w:28,h:19,t:0,
       home:960,dir:1,range:72,speed:17,shellCol:'#6f6658'});
  P('tidepool',1000,FLOOR-22,120,26,false);
  PICK(1060,FLOOR-30,'shell');
  PICK(1110,FLOOR-34,'clamKeepsake');

  /* ============ B. the first rabbits in the dune grass =============== */
  CP(1180);
  P('dune',1200,FLOOR-96,360,96,false);
  ENT({kind:'rabbit',x:1330,y:FLOOR-78,w:26,h:22,t:0,home:1330,dir:-1,gy:FLOOR-78,hop:0,alert:0});
  ENT({kind:'rabbit',x:1450,y:FLOOR-71,w:26,h:22,t:0,home:1450,dir:1,gy:FLOOR-71,hop:0,alert:0});
  P('beachgrass',1290,FLOOR-104,120,40,true);
  BRAMBLE(1600,FLOOR,160,88,2);
  SIGN(1240,FLOOR-198,'rabbits · they will bolt if you run');
  PICK(1320,FLOOR-126,'bigHermitShell');             // appears after the shell-seeker asks
  PICK(1390,FLOOR-124,'glass');
  LOG(1620,FLOOR-34,160,34);
  P('logtangle',1760,FLOOR-52,260,52,false);
  ENT({kind:'hermitCrab',x:1730,y:FLOOR-19,w:28,h:19,t:0,home:1730,dir:-1,range:96,speed:15,shellCol:'#9a7654'});
  S(1800,FLOOR-40,120,40,'rock');                 // scramble over the tangle
  PICK(1858,FLOOR-74,'shell');

  /* ============ C. the haul-out — seals on the rocks ================= */
  CP(2080);
  LOG(2100,FLOOR-34,110,34);                      // driftwood ramp up the rock
  P('haulrock',2160,FLOOR-78,300,80,false);
  S(2200,FLOOR-70,220,70,'rock');
  ENT({kind:'seal',mode:'haul',x:2255,y:FLOOR-74,w:56,h:26,t:0,face:1});
  ENT({kind:'seal',mode:'haul',x:2345,y:FLOOR-72,w:56,h:26,t:0,face:-1});
  PICK(2300,FLOOR-108,'glass');
  PICK(2410,FLOOR-104,'silverDollar');            // 7 — beside the seal lookout
  SIGN(2100,FLOOR-214,'harbour seals · keep your distance');
  TRIG(2140,110,(G)=>{
    G.banner('seals, dozing in the weather',2.3);
    G.objective='Follow the shore to the dunes.';
  });
  HERON(2480,FLOOR-2,1,1.36);
  FIELD('shallow',2520,FLOOR-8,260,14);
  P('shallowart',2520,FLOOR-9,260,12);
  ENT({kind:'seal',mode:'swim',ride:true,x:2620,y:FLOOR-16,x0:2500,x1:3160,rdir:1,
       t:0,w:52,h:20,face:1});
  BRAMBLE(2760,FLOOR,150,82,2);
  P('haulrock',2900,FLOOR-48,220,50,false);
  S(2930,FLOOR-40,160,40,'rock');
  ENT({kind:'seal',mode:'haul',x:2985,y:FLOOR-44,w:56,h:26,t:0,face:1});
  ENT({kind:'hermitCrab',x:3130,y:FLOOR-19,w:28,h:19,t:0,home:3130,dir:1,range:82,speed:18,shellCol:'#777266'});
  PICK(3010,FLOOR-80,'shell');
  LOG(3180,FLOOR-30,170,30);
  BAR(3340,FLOOR-150,150);                        // a bleached branch across the gap
  P('branchprop',3300,FLOOR-172,230,30);
  PICK(3400,FLOOR-186,'glass');
  ENT({kind:'gull',mode:'patrol',x:3300,y:236,x0:3060,x1:3560,y0:224,vx:60,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});

  /* ============ D. the rabbit dunes ================================== */
  CP(3620);
  P('dune',3640,FLOOR-110,420,110,false);
  ENT({kind:'rabbit',x:3760,y:FLOOR-79,w:26,h:22,t:0,home:3760,dir:1,gy:FLOOR-79,hop:0,alert:0});
  ENT({kind:'rabbit',x:3880,y:FLOOR-98,w:26,h:22,t:0,home:3880,dir:-1,gy:FLOOR-98,hop:0,alert:0});
  ENT({kind:'rabbit',x:4010,y:FLOOR-40,w:26,h:22,t:0,home:4010,dir:1,gy:FLOOR-40,hop:0,alert:0});
  P('beachgrass',3700,FLOOR-124,140,44,true);
  BRAMBLE(4080,FLOOR,170,94,3);
  P('beachgrass',3960,FLOOR-112,120,40,true);
  ENT({kind:'hermitCrab',x:4140,y:FLOOR-19,w:28,h:19,t:0,home:4140,dir:-1,range:104,speed:16,shellCol:'#8c6048'});
  PICK(3820,FLOOR-142,'glass'); PICK(3930,FLOOR-130,'shell');
  P('logtangle',4180,FLOOR-50,240,50,false);
  S(4220,FLOOR-38,130,38,'rock');
  PICK(4280,FLOOR-74,'shell');
  P('dune',4420,FLOOR-92,340,92,false);
  ENT({kind:'rabbit',x:4530,y:FLOOR-72,w:26,h:22,t:0,home:4530,dir:-1,gy:FLOOR-72,hop:0,alert:0});
  CP(4600);
  P('haulrock',4700,FLOOR-56,200,58,false);
  /* the second one hauls himself along the sand with Jimothy aboard */
  ENT({kind:'seal',mode:'haul',ride:true,x:4770,y:FLOOR-52,x0:4660,x1:5000,rdir:1,
       t:0,w:56,h:26,face:-1});
  P('beachgrass',4880,FLOOR-40,120,40,true);
  BRAMBLE(6300,FLOOR,180,100,3);

  /* ============ E. FAY BAINBRIDGE — the great driftwood pile =============
     Naturally accumulated wood that people have loosely rearranged: a low
     tunnel through the base, a middle route across slanting beams, and a
     climb to a lookout at the top. Every route reconverges.               */
  CP(5000);
  SIGN(4980,FLOOR-208,'mind the driftwood');
  /* a sand mound the whole pile has piled up against */
  P('dune',4960,FLOOR-70,900,70,false);
  /* the visual mass — several overlapping heaps and the tall centre snag */
  P('logtangle',5020,FLOOR-104,300,104,false);
  P('logtangle',5230,FLOOR-152,340,152,false);
  P('logtangle',5480,FLOOR-118,320,118,false);
  P('logtangle',5150,FLOOR-56,260,56,true);        // a few pieces in front of the player
  P('snag',5372,FLOOR-268,40,268,false);           // the upright at the centre
  P('logtangle',5660,FLOOR-72,240,72,false);

  /* LOWER ROUTE — duck through the base of the pile */
  LOG(5090,FLOOR-58,300,26);                       // the lintel you scoot under
  SIGN(5060,FLOOR-262,'run + ↓ to go under\nor climb over the top');
  PICK(5150,FLOOR-26,'shell'); PICK(5210,FLOOR-26,'glass');

  /* MIDDLE ROUTE — slanting beams, each within one hop of the last */
  S(5040,FLOOR-40,120,40,'driftlog');
  S(5190,FLOOR-78,150,34,'driftlog');
  S(5330,FLOOR-116,150,34,'driftlog');
  PICK(5250,FLOOR-112,'shell');

  /* UPPER ROUTE — the climb to the lookout, and a narrow balance beam */
  S(5470,FLOOR-154,140,32,'driftlog');
  S(5300,FLOOR-192,150,30,'driftlog');             // doubles back over the snag
  S(5470,FLOOR-230,190,22,'driftlog');             // the balance beam
  PICK(5380,FLOOR-186,'glass');
  PICK(5560,FLOOR-262,'silverDollar');             // 8 — at the summit
  TRIG(5470,180,(G)=>{
    G.camLook=-58; G.camLookT=3.0;                 // a moment to look out
    G.banner('Seattle, all the way across the Sound',2.8);
    G.objective='Down the far side — someone is rowing in.';
  });
  /* a hidden alcove inside the pile */
  P('hidebox',5250,FLOOR-46,64,46,true);
  ENT({kind:'gull',mode:'patrol',x:5400,y:200,x0:5100,x1:5760,y0:188,vx:54,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  /* the way down the far side — readable steps, not a drop into the scene */
  S(5700,FLOOR-120,140,30,'driftlog');
  S(5840,FLOOR-78,150,30,'driftlog');
  S(6000,FLOOR-40,150,30,'driftlog');
  P('logtangle',5760,FLOOR-62,240,62,false);
  PICK(5880,FLOOR-112,'shell');

  /* ============ F. open shoreline — room to breathe before the boat ====== */
  CP(6180);
  P('dune',6220,FLOOR-64,380,64,false);
  P('beachgrass',6300,FLOOR-42,130,42,false);
  P('tidedebris',6420,FLOOR-6,190,16,false);
  ENT({kind:'hermitCrab',x:6480,y:FLOOR-19,w:28,h:19,t:0,home:6480,dir:1,range:88,speed:17,shellCol:'#6b7772'});
  PICK(6360,FLOOR-30,'shell');
  P('bullkelp',6520,FLOOR-46,150,46,false);
  P('tidepool',6600,FLOOR-22,140,26,false);
  ENT({kind:'rabbit',x:6300,y:FLOOR-46,w:26,h:22,t:0,home:6300,dir:-1,gy:FLOOR-46,hop:0,alert:0});
  PICK(6640,FLOOR-30,'glass');
  P('algaemat',6700,FLOOR-8,140,20,false);

  /* ============ G. the landing and the rowboat =========================== */
  CP(6640);
  SIGN(6600,FLOOR-214,'someone is rowing in');
  HERON(6640,FLOOR-2,-1,1.45);
  FIELD('shallow',6820,FLOOR-8,900,14);
  P('shallowart',6820,FLOOR-9,900,12);
  /* the launch: a low log with a checkpoint right beside it */
  LOG(6740,FLOOR-40,150,40);
  P('logtangle',6690,FLOOR-30,120,30,false);
  PICK(6790,FLOOR-78,'silverDollar');              // 9 — on the launch log
  ENT({kind:'seal',mode:'swim',x:7180,y:FLOOR-14,x0:7060,x1:7340,t:0,w:52,h:20,face:-1});

  /* she rows in from well off to the right and stops near the middle of the
     world, with plenty of level left beyond her so the camera can frame it */
  ENT({kind:'rowboat',mode:'approach',x:7620,x0:7620,y:FLOOR-26,dock:6980,speed:88,
       t:0,st:0,face:-1,w:156,h:44,aboard:false,called:false,bob:0});
  TRIG(6560,120,(G)=>{
    G.banner('a rowboat, coming in',2.2);
    G.objective='Down to the water.';
  });

  return L;
}
