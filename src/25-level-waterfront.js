/* ============================================================
   CHAPTER ONE, STAGE TWO - AQUARIUM AND PUBLIC WATERFRONT

   Daylight exterior public-space interpretation only. No ticketed interior,
   official logo, mural, map, or copied artwork is used.
   ============================================================ */
function buildWaterfront(){
  const L = { theme:'waterfront', chapter:1, width:7200, minX:-180, spawnX:100,
              solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[],
              zones:[], attractions:[] };
  let idc=0;
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const OW=(x,y,w,type)=>{ const o={x,y,w,h:12,type:type||'promenade',seed:(x*5+y)|0}; L.oneways.push(o); return o; };
  const BAR=(x,y,w)=>{ const o={x,y,w,h:12,seed:(x*7+y)|0}; L.bars.push(o); return o; };
  const P=(type,x,y,w,h,front,o)=>{
    const pr=Object.assign({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0},o||{});
    L.props.push(pr); return pr;
  };
  const CP=(x,y)=>{ const yy=y===undefined?FLOOR:y; L.checkpoints.push({x,y:yy,got:false}); P('waterfrontBollard',x-12,yy-36,24,36,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const FIELD=(kind,x,y,w,h,o)=>{
    const f=Object.assign({kind,x,y,w,h},o||{}); L.fields.push(f); return f;
  };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  const PICK=(x,y,kind,o)=>{
    const k=Object.assign({x,y,w:18,h:18,kind,got:false,ph:hash01(x)*6.3,id:idc++},o||{});
    if(k.saveId&&DenSave.has(k.saveId)) k.got=true;
    L.pickups.push(k); return k;
  };
  const ATTR=(id,x,kind)=>{ L.attractions.push({id,x,kind}); };

  L.zones.push({x0:-260,x1:2250,name:'Seattle Waterfront',interior:false,rain:0,wind:0.16,windows:null});
  L.zones.push({x0:2250,x1:4100,name:'Aquarium Piers',interior:false,rain:0,wind:0.28,windows:null});
  L.zones.push({x0:4100,x1:5650,name:'Pier 58',interior:false,rain:0,wind:0.20,windows:null});
  L.zones.push({x0:5650,x1:7380,name:'Toward Colman Dock',interior:false,rain:0,wind:0.42,windows:null});

  S(-220,FLOOR,7500,260,'promenade');

  /* 1. The public Oculus is now responsive: Jimothy's horizontal position
     guides the ray, while a bubble curtain and ramp make the whole facade
     active before the scripted wonder pause. */
  P('oceanPavilion',-40,48,2280,382,false);
  P('bubbleCurtain',560,112,1120,210,false);
  P('waterRail',-120,FLOOR-42,2260,42,true);
  OW(360,FLOOR-36,160);
  OW(540,FLOOR-72,160);
  OW(720,FLOOR-108,180);
  OW(920,FLOOR-142,260);
  OW(1180,FLOOR-142,620,'promenade');
  P('nativeBed',80,FLOOR-62,320,62,true);
  P('nativeBed',1740,FLOOR-72,400,72,true);
  for(const [index,x,y] of [[0,690,FLOOR-116],[1,1040,FLOOR-178],[2,1390,FLOOR-146]])
    FIELD('bubbleTarget',x,y,54,54,{index,hit:DenSave.has('ch1-stamp-bubble-guide')});
  CP(160);
  ATTR('oculus-ramp-run',720,'traversal');
  ATTR('responsive-oculus-ray',1120,'reaction');
  ATTR('oculus-bubble-guide',1120,'collection');
  TRIG(820,140,(G)=>{
    G.camFocusX=1160; G.camFocusOn=true; G.camFocusT=3.4;
    G.camLook=-58; G.camLookT=3.0;
    G.p.lockT=2.2; G.p.state='look'; G.p.vx=0; G.p.rayWonderT=2.4;
    G.say('oh.',G.p.x+20,G.p.y-16,1.6);
    G.objective='Follow the water south.';
    Sfx.ray&&Sfx.ray();
  });

  /* 2. The historic public-facing pier has wildlife at three heights:
     tide life below, a stair route through the facade, and a gull above. */
  P('historicAquarium',2140,72,2040,358,false);
  P('waterRail',2140,FLOOR-42,2040,42,true);
  P('pierPilings',2260,FLOOR+18,1760,170,false);
  P('tideLife',2260,FLOOR-72,760,94,true);
  P('salmonShadows',2860,FLOOR+20,1020,116,false);
  SIGN(2420,FLOOR-160,'SEATTLE AQUARIUM');
  OW(2760,FLOOR-40,120,'promenade');
  OW(2910,FLOOR-80,120,'promenade');
  OW(3060,FLOOR-120,150);
  OW(3230,FLOOR-160,300);
  OW(3500,FLOOR-104,210);
  ENT({kind:'crab',x:2580,y:FLOOR-16,w:26,h:16,t:0,home:2580,dir:-1,
       range:72,speed:18,mirror:true,mirrorTurns:0,lastMirrorDir:0});
  PICK(2705,FLOOR-30,'chapterFind',
    {variant:'crabMolt',saveId:'ch1-find-crab-molt',label:'empty crab molt'});
  P('waterfrontBench',3600,FLOOR-46,150,46,false);
  ENT({kind:'gull',mode:'perch',x:3690,y:FLOOR-70,w:32,h:24,t:0,flap:0,carry:false,dead:false,startled:0});
  ATTR('pier-tide-life',2580,'reaction');
  ATTR('aquarium-stair-climb',3180,'traversal');
  ATTR('bench-gull-flurry',3690,'reaction');
  TRIG(3540,100,(G)=>{
    G.camFocusX=3710; G.camFocusOn=true; G.camFocusT=1.8;
    G.say('water below, wings above',3670,FLOOR-92,1.6);
  });
  CP(4030);

  /* 3. The jellyfish-inspired public play form now behaves like play:
     two elastic landings, two hanging tentacles, and a low slide route. */
  P('jellyPlay',4080,94,1560,336,false);
  OW(4210,FLOOR-42,170,'promenade');
  OW(4420,FLOOR-88,190,'promenade');
  OW(4660,FLOOR-136,220,'promenade');
  OW(4950,FLOOR-96,200,'promenade');
  OW(5220,FLOOR-52,200,'promenade');
  const jellyA=FIELD('jellybounce',4320,FLOOR-178,300,178,{power:720,cool:0});
  const jellyB=FIELD('jellybounce',5000,FLOOR-166,300,166,{power:690,cool:0});
  P('webBounce',4300,FLOOR-184,330,184,true,{field:jellyA,jelly:true});
  P('webBounce',4980,FLOOR-172,340,172,true,{field:jellyB,jelly:true});
  BAR(4580,FLOOR-208,260);
  BAR(4950,FLOOR-226,250);
  P('nativeBed',4100,FLOOR-58,260,58,true);
  P('nativeBed',5320,FLOOR-64,300,64,true);
  P('salmonShadows',4240,FLOOR+26,1280,104,false);
  SIGN(4470,FLOOR-226,'spring, swing, or slide');
  ATTR('jelly-spring-pair',4460,'traversal');
  ATTR('jelly-tentacle-bars',4840,'traversal');
  CP(5440);

  /* 4. A timed plume bridges playground and promenade, then the wheel,
     moving ferries, gull, and horn form a dense approach to the dock. */
  const spray=FIELD('spray',5480,FLOOR-210,190,210,{power:900,force:92,phase:.7});
  P('waterJet',5460,FLOOR-38,230,38,false,{field:spray});
  ATTR('timed-harbor-spray',5560,'traversal');

  P('waterRail',5580,FLOOR-42,1640,42,true);
  P('nativeBed',5700,FLOOR-68,340,68,true);
  P('waterfrontBench',6070,FLOOR-46,150,46,false);
  P('tideLife',6150,FLOOR-58,360,72,true);
  P('nativeBed',6420,FLOOR-62,270,62,true);
  P('ferryGateway',6650,92,500,338,false);
  SIGN(6530,FLOOR-164,'FERRIES \u2192');
  ENT({kind:'gull',mode:'patrol',x:6020,y:244,x0:5750,x1:6450,y0:228,vx:58,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  ATTR('wheel-and-ferry-horn',6120,'landmark');
  ATTR('ferry-horn-echo',6120,'collection');
  ATTR('dock-gateway',6740,'transition');
  TRIG(5880,80,(G)=>{
    Sfx.horn(); G.hornEchoT=7.0;
    G.objective='Answer the ferry horn with a HOP.';
    G.say('HOP!',G.p.x+G.p.w/2,G.p.y-24,1.5);
  });
  TRIG(6920,120,(G)=>{
    G.banner('Colman Dock, Seattle',2.2);
    nextEpisode();
  });

  return L;
}
