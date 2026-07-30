/* ============================================================
   CHAPTER ONE, STAGE TWO — AQUARIUM AND PUBLIC WATERFRONT

   Exterior public-space interpretation only. No ticketed interior,
   official logo, mural, map, or copied artwork is used.
   ============================================================ */
function buildWaterfront(){
  const L = { theme:'waterfront', chapter:1, width:7200, minX:-180, spawnX:100,
              solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[], zones:[] };
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const OW=(x,y,w,type)=>{ const o={x,y,w,h:12,type:type||'promenade',seed:(x*5+y)|0}; L.oneways.push(o); return o; };
  const P=(type,x,y,w,h,front,o)=>{ L.props.push(Object.assign({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0},o||{})); };
  const CP=(x,y)=>{ const yy=y===undefined?FLOOR:y; L.checkpoints.push({x,y:yy,got:false}); P('waterfrontBollard',x-12,yy-36,24,36,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };

  L.zones.push({x0:-260,x1:2250,name:'Seattle Waterfront',interior:false,rain:0.16,wind:0.2,windows:null});
  L.zones.push({x0:2250,x1:4100,name:'Aquarium Piers',interior:false,rain:0.20,wind:0.35,windows:null});
  L.zones.push({x0:4100,x1:5650,name:'Pier 58',interior:false,rain:0.18,wind:0.25,windows:null});
  L.zones.push({x0:5650,x1:7380,name:'Toward Colman Dock',interior:false,rain:0.26,wind:0.5,windows:null});

  S(-220,FLOOR,7500,260,'promenade');

  /* 10. Ocean Pavilion at blue hour. The public Oculus is the encounter:
     the ray stays behind glass and Jimothy remains on the public promenade. */
  P('oceanPavilion',-40,48,2280,382,false);
  P('waterRail',-120,FLOOR-42,2260,42,true);
  OW(420,FLOOR-38,180);
  OW(620,FLOOR-76,180);
  OW(820,FLOOR-114,300);
  OW(1120,FLOOR-114,620,'promenade');
  P('nativeBed',120,FLOOR-54,280,54,true);
  P('nativeBed',1720,FLOOR-62,340,62,true);
  CP(160);
  TRIG(840,120,(G)=>{
    G.camFocusX=1160; G.camFocusOn=true; G.camFocusT=3.4;
    G.camLook=-58; G.camLookT=3.0;
    G.p.lockT=2.2; G.p.state='look'; G.p.vx=0; G.p.rayWonderT=2.4;
    G.say('oh.',G.p.x+20,G.p.y-16,1.6);
    G.objective='Follow the water south.';
    Sfx.ray&&Sfx.ray();
  });

  /* 11. Historic pier-shed massing and ordinary wayfinding text. */
  P('historicAquarium',2140,72,2040,358,false);
  P('waterRail',2140,FLOOR-42,2040,42,true);
  P('pierPilings',2260,FLOOR+18,1760,170,false);
  SIGN(2420,FLOOR-160,'SEATTLE AQUARIUM');
  OW(2860,FLOOR-42,120,'promenade');
  OW(3010,FLOOR-82,120,'promenade');
  OW(3160,FLOOR-122,260);
  P('waterfrontBench',3520,FLOOR-46,150,46,false);
  ENT({kind:'gull',mode:'perch',x:3610,y:FLOOR-70,w:32,h:24,t:0,flap:0,carry:false,dead:false,startled:0});
  TRIG(3500,100,(G)=>{
    G.camFocusX=3710; G.camFocusOn=true; G.camFocusT=2.0;
    G.say('water below, wings above',3670,FLOOR-92,1.6);
  });
  CP(4030);

  /* 12. One concise low route through the jellyfish-inspired public play
     form. It is an original ink construction, not copied public artwork. */
  P('jellyPlay',4080,94,1560,336,false);
  OW(4250,FLOOR-44,190,'promenade');
  OW(4470,FLOOR-86,210,'promenade');
  OW(4710,FLOOR-128,240,'promenade');
  OW(4990,FLOOR-92,220,'promenade');
  OW(5240,FLOOR-48,220,'promenade');
  P('nativeBed',4140,FLOOR-48,250,48,true);
  P('nativeBed',5320,FLOOR-54,260,54,true);
  SIGN(4490,FLOOR-190,'a jellyfish made of playground');
  CP(5580);

  /* 13. The Great Wheel remains distant parallax while ferry silhouettes,
     plant beds, horns, and signs take over the promenade. */
  P('waterRail',5580,FLOOR-42,1640,42,true);
  P('nativeBed',5710,FLOOR-58,300,58,true);
  P('waterfrontBench',6080,FLOOR-46,150,46,false);
  P('nativeBed',6360,FLOOR-52,260,52,true);
  P('ferryGateway',6650,92,500,338,false);
  SIGN(6530,FLOOR-164,'FERRIES \u2192');
  ENT({kind:'gull',mode:'patrol',x:6010,y:244,x0:5750,x1:6450,y0:228,vx:58,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0});
  TRIG(5900,80,(G)=>{ Sfx.horn(); G.objective='The ferry horn is getting closer.'; });
  TRIG(6920,120,(G)=>{
    G.banner('Colman Dock, Seattle',2.2);
    nextEpisode();
  });

  return L;
}
