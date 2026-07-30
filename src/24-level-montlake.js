/* ============================================================
   CHAPTER ONE, STAGE ONE — MONTLAKE AT HALLOWEEN

   This is a storybook compression of a Seattle neighborhood, not a
   street-accurate map. Every residence and child remains anonymous.
   ============================================================ */
function buildMontlake(){
  const L = { theme:'montlake', chapter:1, width:12600, minX:-220, spawnX:110,
              solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[], zones:[] };
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const OW=(x,y,w,type)=>{ const o={x,y,w,h:12,type:type||'stoneledge',seed:(x*5+y)|0}; L.oneways.push(o); return o; };
  const P=(type,x,y,w,h,front,o)=>{ L.props.push(Object.assign({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0},o||{})); };
  const CP=(x,y)=>{ const yy=y===undefined?FLOOR:y; L.checkpoints.push({x,y:yy,got:false}); P('pumpkinLamp',x-18,yy-28,36,28,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const FIELD=(kind,x,y,w,h,o)=>{ L.fields.push(Object.assign({kind,x,y,w,h},o||{})); };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  const HIDE=(x,y,w,h)=>{ L.hides.push({x,y,w,h}); };
  const KID=(id,variant,x,ground,extra)=>{
    const heights={blueTall:126,blueDark:108,blueSandy:92,yellowCurls:68};
    const h=heights[variant];
    return ENT(Object.assign({kind:'neighborKid',id,variant,x,y:ground-h,w:28,h,t:0,
      wave:0,greeted:false,returned:false,tableau:false,face:-1},extra||{}));
  };
  const LEAVES=(x,w,front)=>{
    P('leafPile',x,FLOOR-34,w,34,!!front);
    HIDE(x+8,FLOOR-30,w-16,30);
  };

  L.zones.push({x0:-300,x1:2350,name:'Montlake \u00b7 Halloween',interior:false,rain:0.18,wind:0,windows:null});
  L.zones.push({x0:2350,x1:4300,name:'Pumpkin Steps',interior:false,rain:0.20,wind:0,windows:null});
  L.zones.push({x0:4300,x1:6550,name:'The Webbed Stair',interior:false,rain:0.22,wind:0,windows:null});
  L.zones.push({x0:6550,x1:8400,name:'The Skeleton Swing',interior:false,rain:0.18,wind:0,windows:null});
  L.zones.push({x0:8400,x1:10850,name:'The Pirate Porch',interior:false,rain:0.18,wind:0,windows:null});
  L.zones.push({x0:10850,x1:12800,name:'Down Toward the Water',interior:false,rain:0.24,wind:0,windows:null});

  /* A continuous, forgiving route. Alternating wet sidewalk and leaf bands
     let the existing pawprint/slide memory tell the weather story. */
  S(-240,FLOOR,2260,260,'leaves');
  S(2020,FLOOR,2050,260,'sidewalk');
  S(4070,FLOOR,2180,260,'leaves');
  S(6250,FLOOR,2050,260,'sidewalk');
  S(8300,FLOOR,2240,260,'leaves');
  S(10540,FLOOR,2260,260,'sidewalk');

  /* 1. Fern-bank arrival and the anonymous dark-grey Craftsman. */
  P('heroCraftsman',-80,20,2100,410,false);
  P('fernBank',-180,FLOOR-118,900,118,true);
  P('fernBank',760,FLOOR-92,760,92,true);
  P('utilityWires',-220,20,2400,72,true);
  LEAVES(360,250,true); LEAVES(1080,220,true);
  FIELD('puddle',1260,FLOOR-9,180,14);
  P('puddleart',1260,FLOOR-8,180,10,false);
  CP(140);
  TRIG(320,90,(G)=>{
    G.cardText='Montlake \u00b7 Halloween'; G.cardT=3;
    G.objective='Follow the porch lights.';
    G.camFocusX=860; G.camFocusOn=true; G.camFocusT=3.0;
    G.camLook=-92; G.camLookT=2.6;
    Sfx.motif(true);
  });

  /* 2. The smallest yellow coat and the first gentle wave. */
  P('smallStoop',1550,FLOOR-192,520,192,false);
  P('pumpkinLamp',1660,FLOOR-72,70,72,false);
  P('pumpkinLamp',1780,FLOOR-56,54,56,false);
  KID('coat-yellow','yellowCurls',1940,FLOOR,{greeting:'hi, Jimothy!'});
  CP(2100);

  /* 3. Blue clapboard steps, pumpkin owls, and the sandy-haired wave. */
  P('bluePumpkinHouse',2240,80,1900,350,false);
  OW(2500,FLOOR-38,150);
  OW(2670,FLOOR-76,150);
  OW(2840,FLOOR-114,160);
  OW(3020,FLOOR-152,220);
  OW(3240,FLOOR-152,480,'stoneledge');
  P('fernBank',2260,FLOOR-64,350,64,true);
  P('fernBank',3550,FLOOR-62,470,62,true);
  KID('coat-sandy','blueSandy',3440,FLOOR-152,{greeting:'look who came!'});
  FIELD('puddle',3850,FLOOR-9,140,14);
  P('puddleart',3850,FLOOR-8,140,10,false);
  CP(4050);

  /* 4. A low route through leaves and a readable high route over the web. */
  P('webbedStair',4300,92,2100,338,false);
  OW(4490,FLOOR-38,170);
  OW(4680,FLOOR-78,170);
  OW(4870,FLOOR-118,170);
  OW(5060,FLOOR-158,180);
  OW(5260,FLOOR-198,230);
  OW(5490,FLOOR-198,520,'stoneledge');
  LEAVES(4380,330,true);
  LEAVES(5760,280,true);
  KID('coat-dark','blueDark',5700,FLOOR-198,{greeting:'this way!'});
  SIGN(4730,FLOOR-236,'high stones or low leaves');
  CP(6160);

  /* 5. The seated skeleton is funny, not frightening. The original swing
     controls work here, while the sidewalk remains a complete bypass. */
  P('swingHedge',6420,FLOOR-232,2050,232,false);
  ENT({kind:'swing',id:'city-skeleton-swing',city:true,x:7240,y:118,L:198,
       ang:-0.10,av:0,t:0,rider:null,cool:0,pump:0,amp:0.18,phase:0});
  SIGN(6810,FLOOR-174,'pump with \u2190 \u2192\nrelease HOP to fly');
  LEAVES(6540,260,true); LEAVES(7880,240,true);
  FIELD('puddle',8140,FLOOR-9,130,14);
  P('puddleart',8140,FLOOR-8,130,10,false);
  CP(8240);

  /* 6. Pirate porch: the lower carport is always open; supports and rails
     provide an optional upper route, and the sail gust is timed and soft. */
  P('piratePorch',8420,36,2350,394,false);
  OW(8700,FLOOR-42,120,'stoneledge');
  OW(8840,FLOOR-82,120,'stoneledge');
  OW(8980,FLOOR-122,120,'stoneledge');
  OW(9120,FLOOR-164,980,'deck');
  OW(9270,FLOOR-232,210,'deck');
  OW(10060,FLOOR-220,230,'deck');
  FIELD('sailgust',9380,88,620,300,{force:390,lift:470,phase:0.4});
  KID('coat-tall','blueTall',10110,FLOOR-220,{greeting:'the ferry is that way!'});
  LEAVES(8520,230,true);
  CP(10520);

  /* 7. A quiet architectural callback: multipane windows and a chain-hung
     porch swing, with no resident or interior depicted. */
  P('porchSwingHouse',10620,80,1150,350,false);
  P('fernBank',10620,FLOOR-66,920,66,true);
  TRIG(10840,90,(G)=>{
    G.say('creak...',11040,FLOOR-205,1.4);
    if(Sfx.creak) Sfx.creak();
  });

  /* 8–9. Exactly the same four silhouettes gather for the final tableau.
     Their wave phases differ so the group never moves in lockstep. */
  KID('tableau-blue-tall','blueTall',11300,FLOOR,{tableau:true,face:-1,wavePhase:0.1});
  KID('tableau-blue-dark','blueDark',11372,FLOOR,{tableau:true,face:-1,wavePhase:0.7});
  KID('tableau-blue-sandy','blueSandy',11434,FLOOR,{tableau:true,face:-1,wavePhase:1.4});
  KID('tableau-yellow','yellowCurls',11488,FLOOR,{tableau:true,face:-1,wavePhase:2.2});
  P('stationWagon',11710,FLOOR-108,610,108,false);
  P('pumpkinLamp',11860,FLOOR-55,52,55,true);
  P('pumpkinLamp',11920,FLOOR-48,46,48,true);
  TRIG(11140,100,(G)=>{
    G.camFocusX=11420; G.camFocusOn=true; G.camFocusT=3.1;
    G.p.waveT=2.2; G.p.waveBig=(G.waveReturns||0)>=2;
    G.p.lockT=Math.max(G.p.lockT,1.45); G.p.state='idle'; G.p.vx=0;
    G.banner('four coats, four waves',2.2);
    Sfx.wave&&Sfx.wave(4);
  });
  TRIG(12130,130,(G)=>{
    G.objective='Down toward the water.';
    G.banner('the pumpkin map points downtown',2.3);
    nextEpisode();
  });

  return L;
}
