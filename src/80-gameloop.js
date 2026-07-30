/* ============================================================
   GAME LOOP
   ============================================================ */
const LV = buildMontlake();
const G = {
  state:'menu', chapter:1, menuSel:0, beachFeed:0, time:0, clock:0, p:null, cam:{x:0,y:0}, shake:0, fade:0,
  denSel:0, denNoteT:0, denHits:[],
  episode:0, pending:0, cardText:'', cardT:0, camLook:0, camLookT:0, camLookCur:0,
  camFocusX:0, camFocusOn:false, camFocusW:0, camFocusT:0,
  callText:'', callT:0, callTMax:0, callX:0, callY:0,
  call(text,x,y,life){ this.callText=text; this.callT=life||2.2; this.callTMax=life||2.2;
                       this.callX=x; this.callY=y; },
  snacks:0, shinies:0, shells:0, glass:0, bread:0, cones:0, berries:0, slugs:0, seen:0,
  apples:0, silver:0, oops:0, story:0, exitOpen:false,
  objective:'Follow your nose along the waterfront…', says:[], bannerText:'', bannerT:0,
  zoneName:'', zoneT:0, curZone:null, voyage:0, rock:0, waveReturns:0,
  collectionPulseT:0, chapterOnePinwheels:0, chapterOneBubbles:0,
  hornEchoT:0, jellyCombo:0, jellyComboT:0, ghostPeekT:0,
  say(text,x,y,life){ this.says.push({text,x,y,life:life||1.1,t:0}); if(this.says.length>7) this.says.shift(); },
  banner(text,life){ this.bannerText=text; this.bannerT=life||1.8; },
  finish(){
    if(this.state!=='playing') return;
    if(this.chapter===1) DenSave.unlock('ferry-ticket');
    if(this.chapter===2) DenSave.unlock('tractor-toy');
    this.p.state='win'; this.p.vx=0; this.p.cheerT=2;
    Sfx.win(); this.banner('',0);
    spawnP('heart',this.p.x+16,this.p.y,10,{ry:-90,rx:110,life:1.6,r:5});
    setTimeout(()=>{ G.state='win'; },1500);
  }
};

/* ------------------------------------------------------------------
   TWO CHAPTERS ONLY.

   Both chapters are continuous adventures assembled from internal stages.
   The player never returns to the menu and never sees a completion screen
   between them: finishing a stage hands straight to the next with a title
   card, while counters, collectibles and the running clock carry through.
   ------------------------------------------------------------------ */
const CHAPTERS=[
  {n:1, title:'The Bainbridge Ferry',   sub:'Montlake \u00b7 Seattle Waterfront \u00b7 Seattle \u2192 Bainbridge Island',
   objective:'Follow the gardens downhill.'},
  {n:2, title:'The Bainbridge Adventure', sub:'Frog Rock \u00b7 Point Monroe \u00b7 Fay Bainbridge \u00b7 Grand Forest',
   objective:'Explore the beach and say hello.'}
];
const MENU_DESTINATIONS=3;
function chapterDef(n){ return CHAPTERS[clamp((n|0)-1,0,CHAPTERS.length-1)]; }

/* Internal stage data. Chapter One now begins in the neighborhood, reaches
   the public waterfront, and only then hands into the unchanged ferry. */
const STAGES_BY_CHAPTER={
  1:[
    {build:buildMontlake,  title:'Montlake \u00b7 Halloween', objective:'Follow the gardens downhill.'},
    {build:buildWaterfront,title:'Seattle Waterfront', objective:'Follow the water south.'},
    {build:buildFerry,     title:'Colman Dock, Seattle', objective:'Follow your nose onto the ferry\u2026'}
  ],
  2:[
    {build:buildShore,  title:'Point Monroe',   objective:'Explore the beach and say hello.'},
    {build:buildSpit,   title:'Fay Bainbridge', objective:'Follow the spit to the far end.'},
    {build:buildForest, title:'Grand Forest',   objective:'Up the trail, under the big trees.'}
  ]
};
function chapterStages(n){ return STAGES_BY_CHAPTER[n]||STAGES_BY_CHAPTER[1]; }

function loadLevel(build){
  spriteCache.clear(); parts.length=0;
  const fresh=build();
  for(const k in LV) if(!(k in fresh)) delete LV[k];
  for(const k in fresh) LV[k]=fresh[k];
  clearMarks(); seedTufts();
}

/* hand over to the next episode without breaking the run: same chapter,
   same counters, same clock — only the ground under him changes */
function startEpisode(n){
  G.episode=n;
  const stages=chapterStages(G.chapter);
  const ep=stages[clamp(n-1,0,stages.length-1)];
  loadLevel(ep.build);
  const sx=(LV.spawnX!==undefined)?LV.spawnX:120;
  G.p=makePlayer(sx,FLOOR-STAND_H);
  G.p.respawn={x:sx+10,y:FLOOR};
  G.objective=ep.objective;
  G.cardText=ep.title; G.cardT=n>1?3.0:0;
  if(G.cardT>0) Sfx.motif(true);                 // the little travelling theme
  G.says.length=0; G.bannerT=0; G.zoneT=0; G.curZone=null; G.shake=0;
  G.cues=[];
  G.camLook=0; G.camLookT=0; G.camLookCur=0;
  G.camFocusX=0; G.camFocusOn=false; G.camFocusW=0; G.camFocusT=0;
  G.callT=0; G.callText='';
  G.chapterOnePinwheels=0; G.chapterOneBubbles=0;
  G.hornEchoT=0; G.jellyCombo=0; G.jellyComboT=0; G.collectionPulseT=0; G.ghostPeekT=0;
  G.fade=n>1?1.0:0;
  G.cam.x=0; G.cam.y=100;
  G.state='playing';
}
/* Requested from anywhere — including from inside the entity loop, which is
   why it only ever QUEUES the change. Swapping the level mid-iteration would
   pull the array out from under whatever is still being updated. */
function nextEpisode(){
  const stages=chapterStages(G.chapter);
  if(G.episode>=stages.length){ G.finish(); return; }
  G.pending=G.episode+1;
}

function resetGame(chapter){
  G.chapter = clamp(chapter||1,1,CHAPTERS.length);
  const def=chapterDef(G.chapter);
  G.snacks=0; G.shinies=0; G.shells=0; G.glass=0; G.bread=0; G.oops=0; G.story=0; G.exitOpen=false; G.clock=0;
  G.cones=0; G.berries=0; G.slugs=0; G.seen=0; G.apples=0; G.silver=0;
  G.waveReturns=0;
  G.cardText=''; G.cardT=0; G.camLook=0; G.camLookT=0; G.camLookCur=0;
  G.camFocusX=0; G.camFocusOn=false; G.camFocusW=0; G.camFocusT=0;
  G.says.length=0;
  G.bannerT=0; G.zoneT=0; G.curZone=null; G.fade=0; G.shake=0;
  startEpisode(1);
  G.objective=def.objective;
}

function updateGame(dt){
  G.time+=dt;
  const p=G.p;
  if(G.state==='menu'){
    const hov=menuHit(Input.px,Input.py);
    if(hov>=0) G.menuSel=hov;
    /* consume the edges — a frame that runs several fixed steps must not
       apply the same press twice */
    if(Input.navL){ G.menuSel=(G.menuSel+MENU_DESTINATIONS-1)%MENU_DESTINATIONS; Input.navL=false; }
    if(Input.navR){ G.menuSel=(G.menuSel+1)%MENU_DESTINATIONS; Input.navR=false; }
    if(Input.jumpPressed || (Input.click && hov>=0)){
      Sfx.start(); syncMute();
      /* consume the press: the fixed-timestep loop can run several steps in
         one frame, and an unconsumed press would fall straight through the
         next state as well */
      Input.jumpPressed=false; Input.click=false;
      if(G.menuSel===2) enterDen();
      else {
        resetGame(G.menuSel+1); G.state='playing';
        Sfx.motif(true);
      }
    }
    return;
  }
  if(G.state==='den'){
    const decorations=denDecorations();
    const hit=Input.click?denHit(Input.px,Input.py):-1;
    if(hit===-2||Input.down){ leaveDen(); return; }
    if(decorations.length){
      if(Input.navL) G.denSel=(G.denSel+decorations.length-1)%decorations.length;
      if(Input.navR) G.denSel=(G.denSel+1)%decorations.length;
      if(hit>=0){ G.denSel=G.denHits[hit]?.index??G.denSel; G.denNoteT=4.5; Sfx.chime(); }
      if(Input.jumpPressed){ G.denNoteT=4.5; Sfx.chime(); }
      G.denSel=clamp(G.denSel,0,decorations.length-1);
    }else G.denSel=0;
    G.denNoteT=Math.max(0,G.denNoteT-dt);
    return;
  }
  if(G.state==='win'){
    /* SPACE / click carries straight on into the next chapter; the menu is
       always one key away for anyone who would rather choose. */
    if(Input.navL||Input.navR){
      Sfx.start(); syncMute();
      Input.navL=Input.navR=false;
      G.menuSel=G.chapter-1; G.state='menu';
    } else if(Input.jumpPressed||Input.click){
      Sfx.start(); syncMute();
      Input.jumpPressed=false; Input.click=false;
      if(G.chapter<CHAPTERS.length){ resetGame(G.chapter+1); }
      else { G.menuSel=0; G.state='menu'; }
    }
    for(let i=G.says.length-1;i>=0;i--){ const s=G.says[i]; s.t+=dt; s.life-=dt; s.y-=12*dt; if(s.life<=0) G.says.splice(i,1); }
    return;
  }
  G.clock+=dt;
  const hornWas=G.hornEchoT||0;
  G.hornEchoT=Math.max(0,hornWas-dt);
  if(hornWas>0&&G.hornEchoT===0&&LV.theme==='waterfront')
    G.objective='Follow the ferry horn.';
  G.jellyComboT=Math.max(0,(G.jellyComboT||0)-dt);
  G.collectionPulseT=Math.max(0,(G.collectionPulseT||0)-dt);
  G.ghostPeekT=Math.max(0,(G.ghostPeekT||0)-dt);
  updatePlayer(G,dt);
  updateEntities(G,dt);
  updateParts(dt);
  updateTufts(dt);
  if(G.pending){ const n=G.pending; G.pending=0; Sfx.chime(); startEpisode(n); return; }

  /* triggers */
  for(const t of LV.triggers){
    if(t.cool>0){ t.cool-=dt; if(t.cool<=0) t.fired=false; continue; }
    if(!t.fired && p.x+p.w>t.x && p.x<t.x+t.w){
      t.fired=true;
      const r=t.fn(G);
      if(r==='retry') t.cool=1.8;
    }
  }
  /* checkpoints */
  for(const cp of LV.checkpoints){
    if(!cp.got && p.x+p.w/2>cp.x && Math.abs(p.y+p.h-cp.y)<160){
      cp.got=true; p.respawn={x:cp.x,y:cp.y};
      spawnP('star',cp.x,cp.y-14,6,{ry:-90,rx:60,life:0.7,r:3.4});
      Sfx.shiny();
    }
  }
  /* says */
  for(let i=G.says.length-1;i>=0;i--){ const s=G.says[i]; s.t+=dt; s.life-=dt; s.y-=12*dt; if(s.life<=0) G.says.splice(i,1); }
  if(G.bannerT>0) G.bannerT-=dt;
  if(G.zoneT>0) G.zoneT-=dt;
  if(G.cardT>0) G.cardT-=dt;
  if(G.callT>0) G.callT-=dt;
  /* scripted cues — tiny timed follow-ups queued by level triggers, so a
     story beat can play in phases (wave first, THEN look down at the seal) */
  if(G.cues&&G.cues.length){
    for(let i=G.cues.length-1;i>=0;i--){
      const c=G.cues[i]; c.t-=dt;
      if(c.t<=0){ G.cues.splice(i,1); c.fn(G); }
    }
  }
  G.fade=Math.max(0,G.fade-dt*1.6);
  G.shake=Math.max(0,G.shake-dt*26);

  /* zone bookkeeping */
  const z=zoneAt(p.x+p.w/2);
  /* an episode card already names the place — do not queue a zone title behind it */
  if(z!==G.curZone){ G.curZone=z; G.zoneName=z.name; G.zoneT=(G.cardT>0)?0:3.2; }
  G.voyage=LV.theme==='ferry'?clamp((p.x-1900)/(10100-1900),0,1):
    clamp((p.x-(LV.minX||0))/Math.max(1,LV.width-(LV.minX||0)),0,1);
  G.rock=Math.sin(G.time*0.62)*1.0+Math.sin(G.time*0.37+1.3)*0.55;

  /* camera */
  /* Tall phones previously preserved the 16:9 world bottom, pinning the
     street to the lowest quarter under a large empty sky. City stages receive
     a deeper portrait bottom; the ferry and island framing stay unchanged. */
  const portraitCity=H>W*1.15&&(LV.theme==='montlake'||LV.theme==='waterfront');
  const CAM_BOT=FLOOR+(portraitCity?Math.max(285,VH*.32):237);
  /* the cinematic focus: for a scene that is not about where Jimothy is
     standing, the camera eases toward a world point and back again */
  /* a focus with a timer releases itself; the boat sets camFocusOn every
     frame and so holds the camera for as long as its scene runs */
  if(G.camFocusT>0){ G.camFocusT-=dt; if(G.camFocusT<=0) G.camFocusOn=false; }
  G.camFocusW=lerp(G.camFocusW, G.camFocusOn?1:0, 1-Math.pow(0.06,dt));
  let txRaw=p.x+p.w/2+p.facing*48+clamp(p.vx*0.22,-64,64)-VW/2;
  if(G.camFocusW>0.001) txRaw=lerp(txRaw, G.camFocusX-VW/2, G.camFocusW);
  const tx=clamp(txRaw,(LV.minX!==undefined?LV.minX:-60), LV.width-VW+40);
  /* the look-up beats: the camera eases upward for a moment at the biggest
     trees, then settles back on its own */
  if(G.camLookT>0){ G.camLookT-=dt; if(G.camLookT<=0) G.camLook=0; }
  G.camLookCur=lerp(G.camLookCur,G.camLook,1-Math.pow(0.02,dt));
  const tyMax=CAM_BOT-VH;
  const ty=clamp(p.y-VH*(portraitCity?.68:.617), Math.min(-96,tyMax), tyMax)+G.camLookCur;
  G.cam.x=lerp(G.cam.x,tx,1-Math.pow(0.001,dt));
  G.cam.y=lerp(G.cam.y,ty,1-Math.pow(0.006,dt));

  /* audio bed */
  const zb=zoneBlend(p.x+p.w/2);
  if(LV.theme==='montlake') Sfx.ambience(0.12+zb.rain*0.18,0);
  else if(LV.theme==='waterfront') Sfx.ambience(0.34+zb.rain*0.22,0.04);
  else if(LV.theme==='beach') Sfx.ambience(0.30+drizzleAmt()*0.5,0);
  else if(LV.theme==='forest') Sfx.ambience(0.16,0);
  else if(LV.theme==='wildbeach') Sfx.ambience(0.42+drizzleAmt()*0.5,0);
  else Sfx.ambience(zb.rain, p.x>2200?1:0.35);
  /* the loose sounds of the place: a far gull, a gust in the dune grass,
     a woodpecker somewhere back in the timber */
  G.ambNext=(G.ambNext===undefined?4:G.ambNext)-dt;
  if(G.ambNext<=0){
    if(LV.theme==='montlake'){ Sfx.gust(); G.ambNext=10+Math.random()*14; }
    else if(LV.theme==='waterfront'){ Sfx.gullFar(); G.ambNext=6+Math.random()*9; }
    else if(LV.theme==='beach'){ Sfx.gullFar(); G.ambNext=6+Math.random()*10; }
    else if(LV.theme==='wildbeach'){ (Math.random()<0.55?Sfx.gust():Sfx.gullFar()); G.ambNext=7+Math.random()*11; }
    else if(LV.theme==='forest'){ Sfx.woodpecker(); G.ambNext=10+Math.random()*13; }
    else { if(!zb.zone.interior) Sfx.gullFar(); G.ambNext=8+Math.random()*10; }
  }
}

function render(){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);

  if(G.state==='menu'){ drawMenu(G); drawPaper(); return; }
  if(G.state==='den'){ drawDen(G); drawPaper(); return; }

  const p=G.p;
  const sh=G.shake;
  const camx=Math.round(G.cam.x + (sh?rnd(-sh,sh):0));
  const camy=Math.round(G.cam.y + (sh?rnd(-sh,sh):0) + G.rock*1.4);
  const zb=zoneBlend(p.x+p.w/2);

  if(LV.theme==='montlake') drawMontlakeSky(camx,camy,G.rock);
  else if(LV.theme==='waterfront') drawWaterfrontSky(camx,camy,G.rock);
  else if(LV.theme==='beach') drawBeachSky(camx,camy,G.rock);
  else if(LV.theme==='forest') drawForestSky(camx,camy,G.rock);
  else if(LV.theme==='wildbeach') drawWildSky(camx,camy,G.rock);
  else { drawSkyAndSea(camx,camy,G.voyage,G.rock); drawInterior(zb.interior,zb.zone); }

  ctx.save();
  ctx.scale(ZOOM,ZOOM);
  ctx.translate(-camx,-camy);
  if(LV.theme==='ferry') drawInteriorDeco(camx,zb.interior,zb.zone,G.voyage,G.rock);
  drawProps(camx,false);
  drawGeometry(camx);
  drawMarks(camx);
  drawSigns(camx,G);
  drawFields(G,camx);
  drawPickups(G,camx);
  drawEntities(G,camx);

  // Jimothy
  ctx.save();
  if(p.invuln>0 && Math.floor(G.time*20)%2===0) ctx.globalAlpha=0.42;
  ctx.translate(p.x+p.w/2, p.y+p.h);
  drawJimothy(ctx,p);
  ctx.restore();

  /* deferred entity overlays that must sit in front of Jimothy, such as
     the tractor bucket rim while he is riding in the scoop */
  if(G.overDraws && G.overDraws.length){
    for(const f of G.overDraws) f();
    G.overDraws.length=0;
  }

  drawParts();
  drawSays(G);
  drawProps(camx,true);
  drawTufts(camx);
  ctx.restore();

  if(POST.weather) drawWeather(G,zb.rain+drizzleAmt(),camx);
  drawGrade();
  drawPaper();
  if(G.state!=='win') drawHUD(G);

  if(G.fade>0){ ctx.save(); ctx.globalAlpha=clamp(G.fade,0,1); ctx.fillStyle=C.paper; ctx.fillRect(0,0,W,H); ctx.restore(); }
  if(G.state==='win') drawWin(G);
  drawPostDebug();
}

/* ---------- main loop ---------- */
let last=performance.now(), acc=0;
const STEP=1/60;
/* adaptive quality: a long stretch of missed frames sheds the soft washes
   first and keeps the ink. Hysteresis so it never flickers. */
let _ftEma=16, _lowqT=0;
function frame(now){
  requestAnimationFrame(frame);
  let dt=(now-last)/1000; last=now;
  if(document.hidden){ acc=0; return; }
  if(dt>0.25) dt=0.25;
  _ftEma=_ftEma*0.95+Math.min(dt*1000,120)*0.05;
  if(!LOWQ && _ftEma>42){ _lowqT+=dt; if(_lowqT>3){ LOWQ=true; _lowqT=0; } }
  else if(LOWQ && _ftEma<24){ _lowqT+=dt; if(_lowqT>6){ LOWQ=false; _lowqT=0; } }
  else _lowqT=Math.max(0,_lowqT-dt);
  acc+=dt;
  let steps=0;
  while(acc>=STEP && steps<5){ updateGame(STEP); acc-=STEP; steps++; }
  if(steps>=5) acc=0;
  /* Edge-triggered inputs are only consumed by simulation steps. On a
     display running faster than 60 Hz, many rAF frames run ZERO steps —
     clearing on those frames ate real key presses and screen taps. */
  if(steps>0){ Input.jumpPressed=false; Input.anyPressed=false; Input.click=false; Input.navL=false; Input.navR=false; }
  render();
  syncTouchUI();
}

/* ---------- boot / layout ----------
   The game now OWNS the whole screen. The logical canvas takes the exact
   aspect of the viewport (within sane limits), so there is no letterbox on
   any phone: landscape keeps the designed world-height and shows a wider
   slice of world, portrait keeps a designed world-width and opens up the
   sky. The touch controls float over the picture, inside the safe area, so
   nothing collides with the Dynamic Island or the home indicator.        */
function safeInsets(){
  const cs=getComputedStyle(document.getElementById('safe'));
  return { t:parseFloat(cs.paddingTop)||0,  r:parseFloat(cs.paddingRight)||0,
           b:parseFloat(cs.paddingBottom)||0, l:parseFloat(cs.paddingLeft)||0 };
}
function fit(){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const vv=window.visualViewport;
  const availW=Math.max(120,Math.round(vv?vv.width :innerWidth));
  const availH=Math.max(120,Math.round(vv?vv.height:innerHeight));
  const aspect=availW/availH;

  /* pick the logical canvas size from the screen's own shape */
  if(aspect>=1){ H=540; W=Math.round(clamp(540*aspect,700,1560)); }
  else         { W=500; H=Math.round(clamp(500/aspect,700,1560)); }
  VW=W/ZOOM; VH=H/ZOOM;
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);

  /* the canvas covers the viewport exactly; only absurd aspect ratios
     (beyond the clamps above) get centred bars */
  const target=W/H;
  let cw=availW, chh=availH;
  if(aspect>target+0.001) cw=Math.round(availH*target);
  else if(aspect<target-0.001) chh=Math.round(availW/target);
  const cx=Math.round((availW-cw)/2), cy=Math.round((availH-chh)/2);
  cv.style.width=cw+'px'; cv.style.height=chh+'px';
  cv.style.left=cx+'px';  cv.style.top=cy+'px';

  /* safe-area insets, converted into logical canvas units for the HUD */
  const si=safeInsets();
  const k=W/cw;
  SAFE.t=si.t*k; SAFE.r=si.r*k; SAFE.b=si.b*k; SAFE.l=si.l*k;

  const portrait=availH>availW*1.02;
  const gap=Math.max(9,Math.round(Math.min(availW,availH)*0.034));
  const B  =Math.round(clamp(Math.min(availW,availH)*(portrait?0.19:0.170),52,96));
  const BJ =Math.round(clamp(Math.min(availW,availH)*0.20,76,86));
  const stickD=Math.round(clamp(Math.min(availW,availH)*0.29,104,116));
  const place=(id,l,t,w,h,fs)=>{
    const e=document.getElementById(id);
    e.style.left=Math.round(l)+'px'; e.style.top=Math.round(t)+'px';
    e.style.width=Math.round(w)+'px'; e.style.height=Math.round(h)+'px';
    e.style.fontSize=Math.round(fs)+'px';
  };
  /* Like the Gazit controls, the stick is invisible until the thumb lands.
     Only its diameter is fitted here; the touch itself supplies left/top. */
  const stick=document.getElementById('moveZone');
  stick.style.width=stickD+'px'; stick.style.height=stickD+'px';
  const rowBottom=availH-si.b-Math.max(16,gap);
  place('bJ',availW-si.r-Math.max(14,gap)-BJ,rowBottom-BJ,BJ,BJ,clamp(BJ*0.14,11,13));
  place('mute', availW-si.r-10-Math.max(34,B*0.46), si.t+10,
        Math.max(34,B*0.46), Math.max(34,B*0.46), Math.max(15,B*0.20));

  ctx.lineJoin='round'; ctx.lineCap='round';
}
addEventListener('resize',fit);
addEventListener('orientationchange',()=>{ fit(); setTimeout(fit,260); });
if(window.visualViewport){
  visualViewport.addEventListener('resize',fit);
  visualViewport.addEventListener('scroll',fit);
}
/* iOS only starts audio inside a gesture — take the very first one we see */
(function(){
  const unlock=()=>{ Sfx.start(); syncMute();
    removeEventListener('pointerdown',unlock); removeEventListener('touchstart',unlock);
    removeEventListener('keydown',unlock); };
  addEventListener('pointerdown',unlock,{passive:true});
  addEventListener('touchstart',unlock,{passive:true});
  addEventListener('keydown',unlock,{passive:true});
})();
booted=true;
fit();
setTimeout(fit,180);
resetGame(1);
G.state='menu';
syncMute();
requestAnimationFrame(frame);
