/* ============================================================
   THE LEVEL — Seattle ➜ Bainbridge, one ferry crossing
   ============================================================ */
const FLOOR = 430;
const DROWN_Y = 548;

function buildFerry(){
  const L = { theme:'ferry', chapter:1, width:12160, solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[], zones:[] };
  let idc=0;
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const OW=(x,y,w,type)=>{ const o={x,y,w,h:12,type:type||'plank',seed:(x*5+y)|0}; L.oneways.push(o); return o; };
  const BAR=(x,y,w,type)=>{ const o={x,y,w,h:9,type:type||'pipe',seed:(x*7)|0}; L.bars.push(o); return o; };
  const P=(type,x,y,w,h,front)=>{ L.props.push({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0}); };
  const SNACK=(x,y,kind)=>{ L.pickups.push({x,y,w:18,h:18,kind:kind||'fry',got:false,ph:hash01(x)*6.3,id:idc++}); };
  const SHINY=(x,y)=>{ L.pickups.push({x,y,w:18,h:18,kind:'shiny',got:false,ph:hash01(x)*6.3,id:idc++}); };
  const CP=(x)=>{ L.checkpoints.push({x,y:FLOOR,got:false}); P('coil',x-16,FLOOR-16,34,16,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const FIELD=(kind,x,y,w,h,o)=>{ L.fields.push(Object.assign({kind,x,y,w,h},o||{})); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  const HIDE=(x,y,w,h)=>{ L.hides.push({x,y,w,h}); };

  /* ---------------- ZONE 1 — Colman Dock, Seattle ---------------- */
  L.zones.push({x0:-300,x1:2300,name:'Colman Dock, Seattle',interior:false,rain:0.18,wind:0,windows:null});
  S(-300,FLOOR,1350,240,'dock');          // pier
  S(1140,FLOOR,1160,240,'dock');          // pier after the little gap
  P('shed',120,FLOOR-150,180,150);
  P('market',560,FLOOR-204,360,204);
  P('bollard',900,FLOOR-26,22,26); P('bollard',1000,FLOOR-26,22,26);
  P('lantern',430,FLOOR-118,26,118);
  P('lantern',1420,FLOOR-118,26,118);

  SIGN(150,FLOOR-96,'← →  walk');
  S(300,FLOOR-34,30,34,'trashcan');
  SNACK(392,FLOOR-30); SNACK(430,FLOOR-30);
  SIGN(470,FLOOR-140,'hold HOP to charge\na BIG spring hop');
  S(620,FLOOR-40,46,40,'crate');
  S(700,FLOOR-82,46,82,'crate');
  SHINY(723,FLOOR-108);
  SNACK(660,FLOOR-70);
  P('cone',850,FLOOR-26,20,26); P('cone',878,FLOOR-26,20,26);
  SNACK(980,FLOOR-30);
  // ---- the gap (pier pilings below)
  P('pier_gap',1050,FLOOR,90,180);
  SIGN(1200,FLOOR-142,'hold ↓ to loaf\nrun + ↓ = belly slide');
  P('awning',1280,FLOOR-136,190,26);
  S(1300,FLOOR-124,150,100,'beam');        // slide under the ticket gate
  SNACK(1345,FLOOR-24); SNACK(1385,FLOOR-24);
  S(1520,FLOOR-36,120,36,'bench');
  SHINY(1580,FLOOR-72);
  S(1750,FLOOR-66,130,40,'car');
  SNACK(1700,FLOOR-28);
  SHINY(1815,FLOOR-96);
  P('luggage',1966,FLOOR-42,26,42);
  P('bench_deco',1846,FLOOR-30,64,30);
  L.pickups.push({x:1926,y:FLOOR-26,w:18,h:18,kind:'bag',got:false,ph:0,id:idc++});
  SIGN(1780,FLOOR-152,'someone dropped\ntheir fries.');
  CP(2120);
  P('arch',2180,FLOOR-190,200,190);
  SIGN(2020,FLOOR-150,'M/V Wenatchee — Bainbridge Is.');


  /* ---------------- ZONE 2 — Vehicle deck ---------------- */
  const z2w=[];
  for(let x=2400;x<4900;x+=360) z2w.push({x:x,y:300,w:230,h:132});
  L.zones.push({x0:2300,x1:4950,name:'Vehicle Deck',interior:true,rain:0,wind:0,windows:z2w});
  S(2300,FLOOR,1480,240,'steel');
  S(3920,FLOOR,1040,240,'steel');
  S(2300,20,2660,80,'beam');              // ceiling
  for(let x=2380;x<4950;x+=420) P('pillar',x,100,26,330);
  for(let x=2340;x<4940;x+=210) P('pipe_ceil',x,104,190,12);

  CP(2380);
  SIGN(2440,FLOOR-150,'mind the cars');
  S(2480,FLOOR-66,130,40,'car');
  SNACK(2560,FLOOR-96); SNACK(2600,FLOOR-96);
  S(2700,FLOOR-92,150,66,'truck');
  SHINY(2775,FLOOR-128);
  FIELD('puddle',2880,FLOOR-6,140,10);
  P('puddleart',2880,FLOOR-7,140,9);
  SNACK(2960,FLOOR-30);
  BAR(2960,FLOOR-152,190);
  S(3020,FLOOR-66,130,40,'car');
  SNACK(3090,FLOOR-30);
  S(3180,FLOOR-130,130,106,'beam');       // slide under
  SNACK(3230,FLOOR-24);
  S(3400,FLOOR-92,150,66,'truck');
  SHINY(3475,FLOOR-128);
  ENT({kind:'cart',x:3060,y:FLOOR-46,w:52,h:46,x0:3000,x1:3620,dir:1,sp:78,t:0});
  CP(3700);
  SIGN(3480,FLOOR-152,'the car deck is open\nto the sea — grab the pipe!');
  S(3596,FLOOR-44,52,44,'crate');         // step up to the pipe
  BAR(3606,FLOOR-166,486);                // hang across the open side…
  SHINY(3790,FLOOR-200); SHINY(3880,FLOOR-200);
  P('chain',3800,FLOOR-250,16,84); P('chain',3900,FLOOR-250,16,84);
  P('railing',3752,FLOOR-30,32,26,true);
  P('railing',3906,FLOOR-30,32,26,true);
  CP(3996);
  SNACK(4120,FLOOR-30);
  S(4180,FLOOR-66,130,40,'car');
  FIELD('puddle',4300,FLOOR-6,120,10);
  P('puddleart',4300,FLOOR-7,120,9);
  P('vent',4420,FLOOR-14,74,14);
  FIELD('vent',4424,FLOOR-150,66,150,{power:1000,phase:0});
  OW(4400,FLOOR-170,120);
  SHINY(4455,FLOOR-190);
  SNACK(4560,FLOOR-30);
  S(4640,FLOOR-40,46,40,'crate');
  S(4700,FLOOR-82,46,82,'crate');
  SNACK(4722,FLOOR-108);
  P('stairs',4820,FLOOR-96,90,96);
  S(4820,FLOOR-96,90,96,'stairs');
  SIGN(4760,FLOOR-190,'↑ passenger cabin');

  /* ---------------- ZONE 3 — Passenger cabin ---------------- */
  const z3w=[];
  for(let x=5050;x<7560;x+=330) z3w.push({x:x,y:242,w:180,h:104});
  L.zones.push({x0:4950,x1:7600,name:'Passenger Cabin',interior:true,rain:0,wind:0,windows:z3w});
  S(4950,FLOOR,2660,240,'carpet');
  S(4950,20,2660,80,'beam');
  for(let x=5040;x<7600;x+=430) P('pillar',x,100,24,142);
  CP(5010);
  // booths
  for(let i=0;i<3;i++){
    const bx=5120+i*230;
    S(bx,FLOOR-36,120,36,'bench');
    S(bx+94,FLOOR-80,28,44,'boothback');
    OW(bx+138,FLOOR-92,88);
    P('tableleg',bx+168,FLOOR-80,28,80);
    SNACK(bx+156,FLOOR-112); SNACK(bx+198,FLOOR-112);
    HIDE(bx+138,FLOOR-78,88,78);
  }
  SIGN(5060,FLOOR-176,'loaf (↓) to hide\nfrom the deckhand');
  SHINY(5300,FLOOR-150);
  ENT({kind:'passenger',x:5300,y:FLOOR-54,w:30,h:54,x0:5180,x1:5620,dir:1,sp:44,t:0,hat:0,big:1.35});
  S(5750,FLOOR-130,150,106,'beam');
  SNACK(5800,FLOOR-24); SNACK(5840,FLOOR-24);
  P('hidebox',6000,FLOOR-44,54,44,true); HIDE(6000,FLOOR-44,54,44);
  ENT({kind:'deckhand',x:6260,y:FLOOR-64,w:32,h:64,x0:6060,x1:6620,dir:1,sp:56,t:0,alert:0,big:1.35});
  SIGN(6060,FLOOR-176,'he only wants to mop.\nstay small.');
  S(6120,FLOOR-36,120,36,'bench');
  SHINY(6180,FLOOR-74);
  P('hidebox',6420,FLOOR-44,54,44,true); HIDE(6420,FLOOR-44,54,44);
  SNACK(6480,FLOOR-30);
  S(6560,FLOOR-36,120,36,'bench');
  CP(6700);
  S(6760,FLOOR-60,200,60,'counter');
  P('pot',6820,FLOOR-88,42,30);
  SNACK(6900,FLOOR-92); SNACK(6940,FLOOR-92); SHINY(6980,FLOOR-96);
  S(7040,FLOOR-104,62,104,'vending');
  /* A bright little packet from the ferry dispenser. It is a real pickup,
     so the den never displays it before Jimothy actually finds it. */
  SNACK(7082,FLOOR-126,'ferryMms');
  SNACK(7130,FLOOR-30);
  ENT({kind:'dog',x:7240,y:FLOOR-40,w:44,h:40,home:7240,r:80,t:0,dir:-1,bark:0});
  ENT({kind:'passenger',x:7300,y:FLOOR-54,w:30,h:54,x0:7200,x1:7420,dir:1,sp:30,t:0,hat:1,big:1.35});
  SNACK(7380,FLOOR-30);
  P('door',7500,FLOOR-140,70,140);
  SIGN(7440,FLOOR-190,'sun deck →');

  /* ---------------- ZONE 4 — Outdoor deck ---------------- */
  L.zones.push({x0:7600,x1:10300,name:'Sun Deck (it is raining)',interior:false,rain:0.62,wind:1,windows:null});
  S(7600,FLOOR,790,240,'wetdeck');
  S(8480,FLOOR,700,240,'wetdeck');
  S(9280,FLOOR,1030,240,'wetdeck');
  CP(7660);
  P('railing',7640,FLOOR-30,300,26,true);
  P('lifering',7900,FLOOR-46,46,46);
  S(7960,FLOOR-36,120,36,'bench');
  SNACK(8020,FLOOR-74); SHINY(8100,FLOOR-30);
  ENT({kind:'gull',mode:'patrol',x:8050,y:230,x0:7820,x1:8300,y0:210,vx:70,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  P('bench_deco',8180,FLOOR-30,60,30);
  SNACK(8240,FLOOR-30);
  BAR(8330,FLOOR-150,190);                // over the first gap
  P('railing',8360,FLOOR-30,120,26,true);
  SIGN(8200,FLOOR-186,'wind! hold on');
  FIELD('wind',8330,FLOOR-230,300,230,{force:-210});
  CP(8540);
  S(8560,FLOOR-52,52,52,'crate');
  S(8630,FLOOR-92,52,92,'crate');
  SNACK(8656,FLOOR-118);
  ENT({kind:'gull',mode:'patrol',x:8800,y:250,x0:8640,x1:9120,y0:236,vx:-64,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  S(8860,FLOOR-36,120,36,'bench');
  SHINY(8920,FLOOR-76);
  FIELD('puddle',9000,FLOOR-6,140,10);
  P('puddleart',9000,FLOOR-7,140,9);
  SNACK(9080,FLOOR-30);
  BAR(9150,FLOOR-160,200);                // over the second gap
  P('railing',9180,FLOOR-30,120,26,true);
  CP(9350);
  P('lifering',9250,FLOOR-46,46,46);
  SNACK(9400,FLOOR-30);
  // ---- the mast climb
  P('mast',9660,120,86,310,false);
  S(9430,FLOOR-54,54,54,'crate');
  OW(9520,FLOOR-118,96);
  P('railing',9520,FLOOR-116,96,26,false);
  BAR(9620,FLOOR-190,150);
  OW(9690,FLOOR-256,190);
  SHINY(9700,FLOOR-300);
  ENT({kind:'gull',mode:'perch',x:9800,y:FLOOR-282,w:32,h:24,t:0,flap:0,carry:true,dead:false,startled:0});
  SIGN(9330,FLOOR-236,'there it is.');
  P('railing',9900,FLOOR-30,300,26,true);
  SNACK(10020,FLOOR-30); SNACK(10060,FLOOR-30);
  TRIG(7700,40,(G)=>{ Sfx.horn(); G.say('the ferry hums',7760,FLOOR-150,1.6); });
  TRIG(10260,50,(G)=>{ Sfx.horn(); G.banner('now arriving: Bainbridge Island',2.4); });

  /* ---------------- ZONE 5 — Bainbridge Island ---------------- */
  L.zones.push({x0:10300,x1:12400,name:'Bainbridge Island',interior:false,rain:0.22,wind:0,windows:null});
  S(10300,FLOOR,620,240,'wetdeck');
  S(10920,FLOOR,150,60,'ramp');            // the loading ramp
  S(11060,FLOOR,1160,240,'dock');
  P('railing',10340,FLOOR-30,340,26,true);
  P('pier_gap',10920,FLOOR+58,150,140);
  CP(11120);
  P('fir',11180,FLOOR-230,150,230); P('fir',11340,FLOOR-190,120,190);
  P('tree',11480,FLOOR-210,170,210);
  P('terminal',11560,FLOOR-190,300,190);
  P('lantern',11420,FLOOR-118,26,118);
  P('lantern',11740,FLOOR-118,26,118);
  SNACK(11200,FLOOR-30); SNACK(11250,FLOOR-30); SHINY(11320,FLOOR-30);
  P('shrub',11390,FLOOR-34,70,34);
  SIGN(11150,FLOOR-160,'Bainbridge Island');
  P('hidebox',11880,FLOOR-46,64,46,true);
  P('lantern',11960,FLOOR-118,26,118);
  TRIG(11845,80,(G)=>{ G.finish(); });

  return L;
}
