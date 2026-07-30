/* ============================================================
   CHAPTER ONE, STAGE ONE - MONTLAKE AFTER THE RAIN

   A dense storybook compression of a Seattle neighborhood. It is
   intentionally not a street-accurate map. Every home and child stays
   anonymous, and every visual is drawn procedurally.
   ============================================================ */
function buildMontlake(){
  /* 10,080 is exactly 20% shorter than the first 12,600-pixel release. */
  const L = { theme:'montlake', chapter:1, width:10080, minX:-220, spawnX:110,
              solids:[], oneways:[], bars:[], props:[], fields:[], hides:[],
              pickups:[], entities:[], checkpoints:[], signs:[], triggers:[],
              zones:[], attractions:[] };
  let idc=0;
  const S=(x,y,w,h,type)=>{ const o={x,y,w,h,type,seed:(x*3+y)|0}; L.solids.push(o); return o; };
  const OW=(x,y,w,type)=>{ const o={x,y,w,h:12,type:type||'stoneledge',seed:(x*5+y)|0}; L.oneways.push(o); return o; };
  const BAR=(x,y,w)=>{ const o={x,y,w,h:12,seed:(x*7+y)|0}; L.bars.push(o); return o; };
  const P=(type,x,y,w,h,front,o)=>{
    const pr=Object.assign({type,x,y,w,h,front:!!front,seed:(x*11+y*3)|0},o||{});
    L.props.push(pr); return pr;
  };
  const CP=(x,y)=>{ const yy=y===undefined?FLOOR:y; L.checkpoints.push({x,y:yy,got:false}); P('pumpkinLamp',x-18,yy-28,36,28,false); };
  const SIGN=(x,y,text)=>{ L.signs.push({x,y,text}); };
  const FIELD=(kind,x,y,w,h,o)=>{
    const f=Object.assign({kind,x,y,w,h},o||{}); L.fields.push(f); return f;
  };
  const TRIG=(x,w,fn)=>{ L.triggers.push({x,w,fn,fired:false}); };
  const ENT=(o)=>{ L.entities.push(o); return o; };
  const PICK=(x,y,kind,o)=>{
    const k=Object.assign({x,y,w:18,h:18,kind,got:false,ph:hash01(x)*6.3,id:idc++},o||{});
    if(k.saveId&&DenSave.has(k.saveId)) k.got=true;
    L.pickups.push(k); return k;
  };
  const HIDE=(x,y,w,h)=>{ L.hides.push({x,y,w,h}); };
  const ATTR=(id,x,kind)=>{ L.attractions.push({id,x,kind}); };
  const KID=(id,variant,x,ground,extra)=>{
    const heights={blueTall:126,blueDark:108,blueSandy:92,yellowCurls:84};
    const h=heights[variant];
    return ENT(Object.assign({kind:'neighborKid',id,variant,x,y:ground-h,w:28,h,t:0,
      wave:0,greeted:false,returned:false,tableau:false,face:-1},extra||{}));
  };
  const LEAVES=(x,w,front)=>{
    P('leafPile',x,FLOOR-34,w,34,!!front);
    HIDE(x+8,FLOOR-30,w-16,30);
  };

  /* Daylight throughout. Small puddles and droplets tell the weather story;
     the constant rain veil from the first release is intentionally gone. */
  L.zones.push({x0:-300,x1:1750,name:'The Blueberry Garden',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:1750,x1:3350,name:'Porch Swing Roofs',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:3350,x1:5000,name:'Pumpkin Steps',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:5000,x1:6700,name:'The Webbed Garden',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:6700,x1:8450,name:'Skeleton and Pirate Yards',interior:false,rain:0,wind:0,windows:null});
  L.zones.push({x0:8450,x1:10280,name:'Down Toward the Water',interior:false,rain:0,wind:0,windows:null});

  /* The safe sidewalk never breaks, while almost every screen offers a
     faster, funnier, or more vertical route. */
  S(-240,FLOOR,1840,260,'sidewalk');
  S(1600,FLOOR,1700,260,'leaves');
  S(3300,FLOOR,1700,260,'sidewalk');
  S(5000,FLOOR,1700,260,'leaves');
  S(6700,FLOOR,1750,260,'sidewalk');
  S(8450,FLOOR,1930,260,'leaves');

  /* 1. The hero house is now a daylight garden sequence, not one dark wall. */
  P('mapleCanopy',-260,-20,1500,350,false);
  P('heroCraftsman',-80,20,1750,410,false);
  P('lushBank',-180,FLOOR-144,920,144,false);
  P('lushBank',740,FLOOR-112,720,112,false);
  P('utilityWires',-220,18,2100,72,true);
  P('mossTerrace',-40,FLOOR-118,1480,118,false);
  const berryA=FIELD('blueberry',160,FLOOR-126,230,126,
    {id:'blueberry-west-a',partId:CH1_BLUEBERRY_PART_IDS[0],picked:DenSave.has(CH1_BLUEBERRY_PART_IDS[0])});
  const berryB=FIELD('blueberry',420,FLOOR-126,250,126,
    {id:'blueberry-west-b',partId:CH1_BLUEBERRY_PART_IDS[1],picked:DenSave.has(CH1_BLUEBERRY_PART_IDS[1])});
  const berryC=FIELD('blueberry',790,FLOOR-112,290,112,
    {id:'blueberry-east',partId:CH1_BLUEBERRY_PART_IDS[2],picked:DenSave.has(CH1_BLUEBERRY_PART_IDS[2])});
  P('blueberryBush',130,FLOOR-142,300,142,false,{field:berryA});
  P('blueberryBush',390,FLOOR-142,320,142,false,{field:berryB});
  P('blueberryBush',750,FLOOR-126,370,126,false,{field:berryC});
  FIELD('puddle',1160,FLOOR-9,150,14);
  P('puddleart',1160,FLOOR-8,150,10,false);
  LEAVES(1040,190,true);
  KID('coat-yellow','yellowCurls',1200,FLOOR,{greeting:'hi, Jimothy!',action:'stomp'});
  CP(120);
  ATTR('daylight-house-reveal',260,'landmark');
  ATTR('blueberry-snack',520,'reaction');
  ATTR('yellow-garden-wave',1200,'character');
  TRIG(280,90,(G)=>{
    G.cardText='Montlake - after the rain'; G.cardT=3;
    G.objective='Follow the gardens downhill.';
    G.camFocusX=760; G.camFocusOn=true; G.camFocusT=3.0;
    G.camLook=-88; G.camLookT=2.5;
    Sfx.motif(true);
  });

  /* 2. The architectural porch swing is the chapter's signature launch.
     The first mossy roof is broad, low, and deliberately forgiving. */
  P('porchSwingBackdrop',1080,62,690,368,false);
  ENT({kind:'swing',id:'porch-roof-swing',porch:true,x:1570,y:100,L:190,
       ang:-0.12,av:0,t:0,rider:null,cool:0,pump:0,amp:0.20,phase:0,
       targetX:1910,targetY:FLOOR-156});
  SIGN(1320,FLOOR-224,'pump \u2190 \u2192 \u00b7 hold/release HOP\nland on the glowing moss');
  P('adjacentRoofHouse',1710,74,1900,356,false);
  const landingRoof=OW(1600,FLOOR-156,790,'mossroof'); landingRoof.landing=true;
  OW(2350,FLOOR-228,520,'mossroof');
  const chimneyPerch=OW(2596,FLOOR-316,96,'mossroof'); chimneyPerch.lookout=true;
  OW(2820,FLOOR-205,390,'mossroof');
  OW(3170,FLOOR-160,240,'mossroof');
  OW(3380,FLOOR-108,190,'mossroof');
  OW(3550,FLOOR-52,170,'mossroof');
  P('roofLeaves',2030,FLOOR-214,740,36,true);
  P('roofLeaves',2720,FLOOR-248,510,34,true);
  P('downspoutRun',3310,112,390,318,true);
  FIELD('gutterflow',3300,FLOOR-200,410,200,{force:190});
  CP(1730);
  ATTR('porch-swing-launch',1570,'traversal');
  ATTR('moss-roof-run',2380,'traversal');
  ATTR('chimney-lookout',2610,'optional');
  ATTR('gutter-slide',3440,'traversal');
  TRIG(1910,100,(G)=>{
    G.camFocusX=2580; G.camFocusOn=true; G.camFocusT=2.1;
    G.say('the roof is greener than the street',2260,FLOOR-272,1.8);
  });
  TRIG(2580,150,(G)=>{
    if(G.p.y+G.p.h>FLOOR-260) return 'retry';
    G.say('a squirrel has the same shortcut',2650,FLOOR-334,1.8);
    Sfx.gust();
  });
  TRIG(3440,260,(G)=>{
    if(G.p.y+G.p.h>FLOOR-42) return 'retry';
    chapterOneUnlockStamp('ch1-stamp-roof-runner',G,null,G.p.x+G.p.w/2,G.p.y);
  });

  /* 3. Sunlit handmade Halloween: pinwheels, a billowing sheet ghost,
     pumpkin owls, and the second wave all share one compact yard. */
  P('bluePumpkinHouse',3520,80,1500,350,false);
  P('pinwheelGarden',3420,FLOOR-154,720,154,true);
  P('sheetGhostGarden',4200,FLOOR-190,430,190,false);
  P('lushBank',4460,FLOOR-88,520,88,true);
  OW(3590,FLOOR-38,130);
  OW(3740,FLOOR-76,130);
  OW(3890,FLOOR-114,140);
  OW(4050,FLOOR-152,180);
  OW(4230,FLOOR-152,570,'stoneledge');
  PICK(4070,FLOOR-190,'chapterFind',
    {variant:'pumpkinButton',saveId:'ch1-find-pumpkin-button',label:'loose pumpkin button'});
  KID('coat-sandy','blueSandy',4670,FLOOR-152,{greeting:'look who came!',action:'toss'});
  FIELD('puddle',4740,FLOOR-9,140,14);
  P('puddleart',4740,FLOOR-8,140,10,false);
  CP(4940);
  ATTR('pinwheel-chain',3610,'reaction');
  ATTR('sheet-ghost-reveal',4330,'reaction');
  ATTR('pumpkin-owl-steps',4080,'traversal');
  ATTR('sandy-step-wave',4670,'character');
  TRIG(4180,500,(G)=>{
    if(G.p.state!=='loaf'&&G.p.state!=='slide'&&!Input.down){
      G.say('the sheet wiggles when Jimothy ducks',4380,FLOOR-220,1.8);
      return 'retry';
    }
    G.ghostPeekT=3.0;
    G.say('peekaboo - a tiny skeleton!',4380,FLOOR-220,1.8);
    Sfx.gust();
  });
  TRIG(3510,100,(G)=>chapterOneRegisterPinwheel(G,0,3560,FLOOR-178));
  TRIG(3750,100,(G)=>chapterOneRegisterPinwheel(G,1,3800,FLOOR-202));
  TRIG(3990,100,(G)=>chapterOneRegisterPinwheel(G,2,4040,FLOOR-230));

  /* 4. The web has a real elastic centre. A low leaf tunnel remains
     available, while the third boy makes the high route legible. */
  P('webbedStair',5000,92,1660,338,false);
  OW(5150,FLOOR-38,150);
  OW(5320,FLOOR-76,150);
  OW(5490,FLOOR-114,150);
  OW(5660,FLOOR-152,170);
  OW(5840,FLOOR-192,220);
  OW(6060,FLOOR-192,390,'stoneledge');
  const webBounce=FIELD('springweb',5420,FLOOR-188,330,188,{power:760,cool:0});
  P('webBounce',5400,FLOOR-194,370,194,true,{field:webBounce});
  PICK(5680,FLOOR-218,'chapterFind',
    {variant:'mapleSeed',saveId:'ch1-find-maple-seed',label:'maple helicopter seed'});
  LEAVES(5060,300,true);
  LEAVES(6250,250,true);
  P('lushBank',5000,FLOOR-92,620,92,false);
  KID('coat-dark','blueDark',6200,FLOOR-192,{greeting:'this way!',action:'bounce'});
  PICK(6340,FLOOR-54,'chapterFind',
    {variant:'acornCap',saveId:'ch1-find-acorn-cap',label:'acorn cap'});
  SIGN(5160,FLOOR-226,'springy web above\nquiet leaves below');
  CP(6620);
  ATTR('web-bounce-route',5570,'traversal');
  ATTR('dark-web-wave',6200,'character');

  /* 5. Two strong attractions now overlap: the old skeleton swing and the
     pirate porch's climb, hanging rope, and timed sail lift. */
  P('swingHedge',6620,FLOOR-250,900,250,false);
  P('lushBank',6560,FLOOR-104,520,104,true);
  ENT({kind:'swing',id:'city-skeleton-swing',city:true,x:7010,y:118,L:198,
       ang:-0.10,av:0,t:0,rider:null,cool:0,pump:0,amp:0.18,phase:0});
  SIGN(6700,FLOOR-174,'pump the skeleton swing');
  ATTR('skeleton-swing',7010,'traversal');

  P('piratePorch',7350,36,1420,394,false);
  P('pinwheelGarden',7280,FLOOR-94,410,94,true);
  OW(7410,FLOOR-42,120,'stoneledge');
  OW(7550,FLOOR-84,120,'stoneledge');
  OW(7690,FLOOR-126,150,'stoneledge');
  OW(7840,FLOOR-164,520,'deck');
  OW(7980,FLOOR-232,190,'deck');
  BAR(8030,FLOOR-270,230);
  OW(8330,FLOOR-210,230,'deck');
  FIELD('sailgust',7830,88,480,310,{force:390,lift:500,phase:0.4});
  KID('coat-tall','blueTall',8390,FLOOR-210,{greeting:'the ferry is that way!',action:'point'});
  CP(8440);
  ATTR('pirate-sail-and-rope',8060,'traversal');
  ATTR('tall-pirate-wave',8390,'character');

  /* 6. The final descent stays lush and busy: sunlight through maple leaves,
     a small tailwind, puddle skim, wildlife silhouettes, and four waves. */
  P('mapleCanopy',8360,-30,1780,370,false);
  P('lushBank',8450,FLOOR-122,760,122,true);
  P('leafGust',8480,FLOOR-204,780,204,true);
  FIELD('wind',8500,154,760,276,{force:86});
  FIELD('puddle',8750,FLOOR-9,190,14);
  P('puddleart',8750,FLOOR-8,190,10,false);
  PICK(8830,FLOOR-22,'chapterFind',
    {variant:'rainPebble',saveId:'ch1-find-rain-pebble',label:'rain-polished pebble'});
  P('lushBank',9000,FLOOR-88,540,88,false);
  ENT({kind:'gull',mode:'patrol',x:8650,y:236,x0:8500,x1:9100,y0:224,
       vx:50,vy:0,t:0,w:30,h:22,flap:0,dead:false,cool:0,cityBird:true});
  ATTR('maple-leaf-chase',8670,'reaction');
  ATTR('post-rain-puddle-skim',8830,'traversal');

  KID('tableau-blue-tall','blueTall',9080,FLOOR,{tableau:true,face:-1,wavePhase:0.1});
  KID('tableau-blue-dark','blueDark',9152,FLOOR,{tableau:true,face:-1,wavePhase:0.7});
  KID('tableau-blue-sandy','blueSandy',9214,FLOOR,{tableau:true,face:-1,wavePhase:1.4});
  KID('tableau-yellow','yellowCurls',9268,FLOOR,{tableau:true,face:-1,wavePhase:2.2});
  P('stationWagon',9440,FLOOR-108,500,108,false);
  P('pumpkinLamp',9530,FLOOR-55,52,55,true);
  P('pumpkinLamp',9590,FLOOR-48,46,48,true);
  ATTR('four-coats-final-wave',9180,'character');
  TRIG(8930,100,(G)=>{
    G.camFocusX=9180; G.camFocusOn=true; G.camFocusT=3.1;
    G.p.waveT=2.2; G.p.waveBig=(G.waveReturns||0)>=2;
    G.p.lockT=Math.max(G.p.lockT,1.35); G.p.state='idle'; G.p.vx=0;
    G.banner('four coats, four waves',2.2);
    Sfx.wave&&Sfx.wave(4);
  });
  TRIG(9840,130,(G)=>{
    G.objective='Follow the ferry horn.';
    G.banner('the gardens open toward the water',2.2);
    nextEpisode();
  });

  return L;
}
