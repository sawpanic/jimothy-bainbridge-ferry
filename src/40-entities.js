/* ============================================================
   CRITTERS, CARTS, AND OTHER MILD INCONVENIENCES
   ============================================================ */
function updateEntities(G,dt){
  const p=G.p;
  for(let i=LV.entities.length-1;i>=0;i--){
    const e=LV.entities[i];
    if(!e) continue;                       // the level can be swapped mid-frame
    e.t+=dt;
    const near = Math.abs((e.x||0)-p.x)<1500;
    if(e.kind==='neighborKid'){
      updateNeighborKid(G,e,dt); continue;
    }
    if(e.kind==='swing'||e.kind==='gent'||e.kind==='woman'||e.kind==='crab'||e.kind==='hermitCrab'){
      updateBeachEntity(G,e,dt,i); continue;
    }
    if(e.kind==='slug'||e.kind==='eagle'||e.kind==='seal'||e.kind==='rabbit'||
       e.kind==='hangapple'||e.kind==='rowboat'||e.kind==='tractor'||
       e.kind==='heron'){ updateWildlife(G,e,dt); continue; }

    if(e.kind==='gull'){
      e.flap+=dt*(e.mode==='perch'?3:12);
      if(e.mode==='steal'){
        if(e.delay>0){ e.delay-=dt; e.x+=140*dt; e.y+=26*dt; continue; }
        const tx=p.x+p.w/2, ty=p.y-6;
        const dx=tx-e.x, dy=ty-e.y, d=Math.hypot(dx,dy)||1;
        if(!e.stolen){
          e.vx=lerp(e.vx,dx/d*640,0.06); e.vy=lerp(e.vy,dy/d*640,0.06);
          if(d<46){
            e.stolen=true; e.carry=true; p.hasBag=false; G.story=2; G.objective='A gull took your fries! Chase it across the ferry.';
            Sfx.gull(); G.shake=5;
            spawnP('feather',e.x,e.y,7,{ry:-60,rx:120,life:1.2,r:4});
            spawnP('star',p.x+p.w/2,p.y,5,{ry:-140,rx:120,life:0.7,r:4});
            G.say('SQUAWK!',e.x,e.y-30,1.3);
            G.banner('rude.',1.6);
          }
        } else {
          e.vx=lerp(e.vx,520,0.05); e.vy=lerp(e.vy,-180,0.05);
        }
        e.x+=e.vx*dt; e.y+=e.vy*dt;
        if(e.x>p.x+900||e.y<-160) LV.entities.splice(i,1);
        continue;
      }
      if(e.mode==='patrol'){
        e.cool-=dt;
        if(e.dive){
          e.vy+=900*dt; e.x+=e.vx*dt; e.y+=e.vy*dt;
          if(e.y>e.diveTo){ e.dive=false; e.vy=-260; }
          if(e.y<e.y0){ e.y=e.y0; e.vy=0; }
        } else {
          e.y=lerp(e.y,e.y0+Math.sin(e.t*2.2)*9,0.1);
          e.x+=e.vx*dt;
          if(e.x<e.x0){ e.x=e.x0; e.vx=Math.abs(e.vx); }
          if(e.x>e.x1){ e.x=e.x1; e.vx=-Math.abs(e.vx); }
          const seen = !p.hidden && p.state!=='loaf';
          if(near && seen && e.cool<=0 && Math.abs(p.x+p.w/2-e.x)<110 && p.y>e.y+60){
            e.dive=true; e.vy=180; e.diveTo=p.y-6; e.cool=3.4; e.vx=sign(p.x-e.x)*90; Sfx.gull();
          }
        }
        if(near && p.invuln<=0 && rectHit(p,{x:e.x-e.w/2,y:e.y-e.h/2,w:e.w,h:e.h})){
          fluster(G,e.x); spawnP('feather',e.x,e.y,4,{ry:-40,rx:90,life:1,r:3.6}); e.dive=false; e.vy=-300; e.cool=2.2;
        }
        continue;
      }
      if(e.mode==='perch'){
        if(e.startled>0){
          e.startled-=dt;
          e.x+=280*dt; e.y-=190*dt;
          if(e.startled<=0) LV.entities.splice(i,1);
          continue;
        }
        e.y += Math.sin(e.t*1.7)*0.16;
        if(near && rectHit(p,{x:e.x-e.w/2-6,y:e.y-e.h/2-6,w:e.w+12,h:e.h+12})){
          e.startled=1.1; e.carry=false; Sfx.gull(); G.shake=6;
          spawnP('feather',e.x,e.y,10,{ry:-70,rx:150,life:1.4,r:4});
          LV.entities.push({kind:'bagdrop',x:e.x-10,y:e.y+4,vy:-120,vx:70,w:26,h:24,t:0,rest:false});
          G.say('!!',e.x,e.y-28,1.0);
        }
        continue;
      }
    }

    else if(e.kind==='bagdrop'){
      if(!e.rest){
        e.vy+=1800*dt; e.vx*=0.98;
        e.x+=e.vx*dt; e.y+=e.vy*dt;
        let land=null;
        for(const s of LV.solids){ if(e.x+e.w>s.x&&e.x<s.x+s.w&&e.y+e.h>=s.y&&e.y+e.h<s.y+30){ land=s; break; } }
        if(land){ e.y=land.y-e.h; e.rest=true; e.vy=0; Sfx.bump(); spawnP('dust',e.x+e.w/2,e.y+e.h,5,{ry:24,rx:50,life:0.4,r:3}); }
        if(e.y>DROWN_Y){ e.y=FLOOR-e.h; e.x=clamp(e.x,9760,9900); e.rest=true; }
      }
      if(rectHit(p,e)){
        LV.entities.splice(i,1);
        G.story=3; G.snacks+=5; G.objective='Get off at Bainbridge Island!';
        Sfx.chime(); G.banner('the fries are yours again',2.2);
        spawnP('heart',e.x+e.w/2,e.y,6,{ry:-70,rx:60,life:1.2,r:5});
        p.hasBag=true; p.cheerT=1.0;
        G.exitOpen=true;
      }
      continue;
    }

    else if(e.kind==='cart'){
      e.x+=e.dir*e.sp*dt;
      if(e.x<e.x0){e.x=e.x0;e.dir=1;} if(e.x>e.x1){e.x=e.x1;e.dir=-1;}
      if(near && p.invuln<=0 && rectHit(p,e)){ fluster(G,e.x+e.w/2); Sfx.bump(); }
    }

    else if(e.kind==='passenger'){
      e.x+=e.dir*e.sp*dt;
      if(e.x<e.x0){e.x=e.x0;e.dir=1;} if(e.x>e.x1){e.x=e.x1;e.dir=-1;}
      if(near && rectHit(p,e)){
        // passengers are startled, never solid — Jimothy just scoots past their ankles
        e.hop=0.35;
        if(e.oops===undefined||G.time-e.oops>1.6){
          e.oops=G.time; G.say(pick(['oh!','a raccoon!','excuse me']),e.x,e.y-20,1.0);
        }
      }
      if(e.hop>0) e.hop-=dt;
    }

    else if(e.kind==='deckhand'){
      const seen = !p.hidden && p.state!=='loaf' && Math.abs(p.y-e.y)<90;
      const dx=(p.x+p.w/2)-(e.x+e.w/2);
      const inCone = seen && Math.abs(dx)<230 && sign(dx)===e.dir;
      if(inCone){ e.alert=Math.min(1.2,e.alert+dt*2.2); } else { e.alert=Math.max(0,e.alert-dt*1.1); }
      if(e.alert>=1.0){
        e.x += e.dir*118*dt;
        if(e.shout===undefined||G.time-e.shout>2.0){ e.shout=G.time; G.say('shoo!',e.x,e.y-24,1.0); }
      } else {
        e.x+=e.dir*e.sp*dt;
        if(e.x<e.x0){e.x=e.x0;e.dir=1;} if(e.x>e.x1){e.x=e.x1;e.dir=-1;}
      }
      e.x=clamp(e.x,e.x0-140,e.x1+140);
      if(near && p.invuln<=0 && rectHit(p,e) && !p.hidden && p.state!=='loaf'){ fluster(G,e.x+e.w/2,'shooed!'); }
    }

    else if(e.kind==='dog'){
      // leashed: telegraphed lunges with a cooldown, then trots home
      const dx=(p.x+p.w/2)-e.x;
      const close = Math.abs(dx)<160 && Math.abs(p.y-e.y)<90;
      e.cool=(e.cool||0)-dt;
      if(e.lunge>0){
        e.lunge-=dt; e.x+=e.dir*210*dt; e.bark=1;
      } else {
        e.x=lerp(e.x, e.home+Math.sin(e.t*0.8)*22, 0.045);
        e.dir = dx<0?-1:1;
        e.bark=Math.max(0,e.bark-dt);
        if(close && e.cool<=0){ e.lunge=0.5; e.cool=2.6; e.bark=1; Sfx.bark(); G.say('WOOF!',e.x,e.y-26,0.8); }
      }
      e.x=clamp(e.x,e.home-e.r,e.home+e.r);
      if(near && p.invuln<=0 && rectHit(p,{x:e.x-e.w/2,y:e.y,w:e.w,h:e.h})){ fluster(G,e.x); }
    }
  }

  /* pickups */
  for(const k of LV.pickups){
    if(k.got) continue;
    if(k.kind==='bigHermitShell'){
      const stage=DenSave.questStage(HERMIT_SHELL_QUEST);
      if(stage<1||stage>=2) continue;
    }
    if(Math.abs(k.x-p.x)>900) continue;
    if(rectHit(p,{x:k.x-9,y:k.y-9,w:26,h:26})){
      k.got=true;
      if(k.kind==='shell'){
        G.shells++; Sfx.snack(); spawnP('star',k.x+4,k.y+4,3,{ry:-70,rx:60,life:0.5,r:2.6});
        if(G.chapter===2&&G.episode===2) DenSave.unlock('fay-shells');
      }
      else if(k.kind==='glass'){
        G.glass++; recordDenPickup(k,'seaGlass');
        Sfx.shiny(); spawnP('star',k.x+4,k.y+4,4,{ry:-80,rx:70,life:0.6,r:3});
      }
      else if(k.kind==='bag'){
        p.hasBag=true; G.story=1; G.snacks+=3;
        G.objective='…those are your fries now.';
        Sfx.chime(); G.banner('finders keepers',1.8);
        spawnP('heart',k.x+4,k.y,5,{ry:-80,rx:70,life:1.2,r:5});
        LV.entities.push({kind:'gull',mode:'steal',x:p.x+620,y:96,vx:0,vy:0,t:0,
                          w:30,h:22,flap:0,carry:false,dead:false,delay:1.1});
      }
      else if(k.kind==='shiny'){
        G.shinies++; recordDenPickup(k,'bottleCap');
        Sfx.shiny(); spawnP('star',k.x+4,k.y+4,5,{ry:-90,rx:80,life:0.6,r:3.4});
      }
      else if(k.kind==='silverDollar'){
        G.silver++; recordDenPickup(k,'silverDollar'); Sfx.chime();
        G.banner(G.silver>=SILVER_TOTAL?'every silver dollar on the island':'a silver dollar',1.8);
        spawnP('star',k.x+4,k.y+4,8,{ry:-110,rx:90,life:0.9,r:4});
      }
      else if(k.kind==='eagleFeather'){
        DenSave.unlock('eagle-feather'); Sfx.chime();
        G.banner('a feather below the viewpoint',2.2);
        spawnP('star',k.x+4,k.y+4,7,{ry:-100,rx:80,life:0.8,r:3.6});
      }
      else if(k.kind==='pumpkinKeepsake'){
        DenSave.unlock('halloween-pumpkin'); Sfx.chime();
        G.banner('the little cat-faced pumpkin',2.2);
        spawnP('star',k.x+4,k.y+4,7,{ry:-92,rx:78,life:0.8,r:3.5});
      }
      else if(k.kind==='clamKeepsake'){
        DenSave.unlock('fay-clams'); Sfx.shiny();
        G.banner('three good clam shells for the den',2.3);
        spawnP('star',k.x+4,k.y+4,7,{ry:-88,rx:74,life:0.8,r:3.4});
      }
      else if(k.kind==='frogPostcard'){
        DenSave.unlock('frog-rock-postcard'); Sfx.chime();
        G.banner('a tiny Frog Rock postcard for the den',2.3);
        spawnP('star',k.x+4,k.y+4,7,{ry:-84,rx:68,life:0.8,r:3.2,col:'#75a163'});
      }
      else if(k.kind==='ferryMms'){
        G.snacks++; DenSave.unlock('ferry-mms'); Sfx.snack();
        G.banner('M&M\u2019s from the ferry dispenser',2.3);
        p.cheerT=1.0;
        spawnP('star',k.x+4,k.y+4,7,{ry:-88,rx:72,life:0.8,r:3.2,col:'#e2b73e'});
      }
      else if(k.kind==='bigHermitShell'){
        DenSave.advanceQuest(HERMIT_SHELL_QUEST,2); Sfx.chime();
        G.banner('a much roomier empty shell',2.3);
        G.objective='Bring the bigger shell back to the hermit crab.';
        spawnP('star',k.x+4,k.y+4,8,{ry:-96,rx:86,life:0.9,r:3.8,col:'#d6c29a'});
      }
      else if(k.kind==='chapterFind'){
        p.cheerT=Math.max(p.cheerT,.9);
        chapterOneUnlockFind(k.saveId,G,k.label,k.x+4,k.y+4);
      }
      else if(k.kind==='apple'){
        G.apples=(G.apples||0)+1; Sfx.snack();
        G.p.cheerT=1.0;
        spawnP('crumb',k.x+4,k.y+4,5,{ry:-80,rx:60,life:0.5,r:3,col:'#9aa653'});
        spawnP('heart',k.x+4,k.y-6,2,{ry:-70,rx:40,life:1.0,r:4});
      }
      else if(k.kind==='cone'){ G.cones++; Sfx.snack(); spawnP('crumb',k.x+4,k.y+4,4,{ry:-90,rx:60,life:0.5,r:3,col:'#8a6a44'}); }
      else if(k.kind==='berry'){
        G.berries++; Sfx.shiny(); spawnP('star',k.x+4,k.y+4,4,{ry:-80,rx:60,life:0.6,r:3});
        if(DenSave.unlock('blackberry-leaf-print')){
          G.banner('purple paws \u2014 and a blackberry leaf for the den',2.4);
          spawnP('heart',p.x+p.w/2,p.y+6,2,{ry:-54,rx:30,life:0.9,r:3.4,col:'#73446f'});
        }
      }
      else { G.snacks++; Sfx.snack(); spawnP('crumb',k.x+4,k.y+4,3,{ry:-110,rx:70,life:0.5,r:3.6}); spawnP('heart',k.x+4,k.y-4,1,{ry:-60,rx:20,life:0.9,r:4}); }
    }
  }
}

/* ---------------- the beach cast ---------------- */
function swingSeat(sw){ return [sw.x+Math.sin(sw.ang)*sw.L, sw.y+Math.cos(sw.ang)*sw.L]; }

function updateBeachEntity(G,e,dt,i){
  const p=G.p;
  if(e.kind==='swing'){
    e.cool-=dt;
    const w=2.55;
    e.phase=(e.phase||0)+w*dt;
    if(e.rider){
      /* Pump in the direction the seat is already travelling to build a
         bigger arc. Pressing against it gently brakes instead. */
      const travel=sign(Math.cos(e.phase))||1;
      const pump=e.pump||0;
      if(pump===travel) e.amp+=dt*.58;
      else if(pump) e.amp-=dt*.10;
      else e.amp-=dt*.025;
      e.amp=clamp(e.amp,.16,.92);
    }else e.amp=Math.max(0.13,e.amp-dt*0.09);
    e.ang=Math.sin(e.phase)*e.amp;
    e.av =Math.cos(e.phase)*e.amp*w;
    const s=swingSeat(e);
    if(!e.rider && e.cool<=0 && !p.riding && p.vy>=-150){
      /* land on the plank. The swing is the only way over the bulkhead, so the
         catch has to be generous: an ordinary hop taken anywhere near the rope
         counts, not just a perfectly timed charged one. */
      if(Math.abs((p.x+p.w/2)-s[0])<64 && (p.y+p.h)>s[1]-52 && (p.y+p.h)<s[1]+40){
        e.rider=p; p.riding=e; p.vy=0;
        if(e.amp<0.30) e.amp=0.30;
        p.swingJumpLock=Input.jumpHeld; p.swingCharging=false; p.swingChargeT=0;
        Sfx.bump(); G.say('pump with \u2190 \u2192 \u00b7 release HOP to fly',s[0],s[1]-62,2.0);
      }
    }
    if(e.rider && Math.random()<0.02) Sfx.creak&&Sfx.creak();
    return;
  }
  if(e.kind==='gent'||e.kind==='woman'){
    e.t2=(e.t2||0)+dt;
    if(e.state==='notice'&&e.t2>1.1) e.state='wave';
    /* the quiet host never offers anything — she just notices you arrive */
    if(e.quiet){
      if(e.state==='stand' && Math.abs(p.x-e.x)<150){ e.state='notice'; e.t2=0; }
      return;
    }
    /* only Alan runs the bread-and-butter sequence */
    if(e.id!=='alan') return;
    if(e.state==='offer'){
      if(e.t2>1.15 && p.state!=='eat'){ p.state='eat'; p.hasBread=true; Sfx.snack(); }
      if(e.t2>2.9 && !e.fed){
        e.fed=true; e.state='fed'; e.t2=0;
        p.hasBread=false; p.cheerT=1.4; p.lockT=0.35;
        G.story=1; G.bread+=1;
        G.objective='Reach the house ramp — try the driftwood swing.';
        G.banner('bread and butter',2.2); Sfx.chime();
        DenSave.unlock('nancy-bread-plate');
        spawnP('heart',p.x+p.w/2,p.y-6,7,{ry:-80,rx:70,life:1.4,r:5});
        spawnP('crumb',p.x+p.w/2+10,p.y+6,4,{ry:-90,rx:60,life:0.7,r:3,col:'#e3c894'});
      }
    }
    return;
  }
  if(e.kind==='hermitCrab'){
    /* Small tide-line scavengers. They roam rather than chase; Jimothy's
       shadow makes them fold into the shell for a moment, then curiosity wins. */
    const dx=(p.x+p.w/2)-e.x;
    if(e.quest){
      const stage=DenSave.questStage(HERMIT_SHELL_QUEST);
      e.fulfilled=stage>=3;
      if(e.syncedStage!==stage){
        e.syncedStage=stage;
        if(stage===1) G.objective='Find a bigger empty shell nearby.';
        if(stage===2) G.objective='Bring the bigger shell back to the hermit crab.';
      }
      if(stage===0 && Math.abs(dx)<125){
        DenSave.advanceQuest(HERMIT_SHELL_QUEST,1);
        e.hide=0; e.askT=2.4;
        G.say('my shell is too small\u2026',e.x,e.y-42,2.2);
        G.banner('find the hermit crab a bigger shell',2.6);
        G.objective='Find a bigger empty shell nearby.';
        Sfx.chime();
      } else if(stage===2 && Math.abs(dx)<98){
        DenSave.advanceQuest(HERMIT_SHELL_QUEST,3);
        DenSave.unlock('hermit-old-shell');
        e.fulfilled=true; e.hide=0; e.swapT=1.8;
        p.lockT=Math.max(p.lockT,1.25); p.vx=0; p.state='idle';
        G.say('perfect!',e.x,e.y-47,1.8);
        G.banner('a roomier home \u2014 and the old shell for Jimothy',2.8);
        G.objective='Follow the spit to the far end.';
        Sfx.chime();
        spawnP('heart',e.x,e.y-28,5,{ry:-70,rx:48,life:1.2,r:4});
      }
      e.askT=Math.max(0,(e.askT||0)-dt);
      e.swapT=Math.max(0,(e.swapT||0)-dt);
    }
    e.hide=Math.max(0,(e.hide||0)-dt);
    if(!e.quest && Math.abs(dx)<72 && Math.abs((p.y+p.h)-(e.y+e.h))<46) e.hide=Math.max(e.hide,1.15);
    if(e.hide<=0){
      e.x+=e.dir*(e.speed||18)*dt;
      if(e.x<e.home-(e.range||90)){ e.x=e.home-(e.range||90); e.dir=1; }
      if(e.x>e.home+(e.range||90)){ e.x=e.home+(e.range||90); e.dir=-1; }
    }
    return;
  }
  if(e.kind==='crab'){
    if(e.mirror){
      /* This public-waterfront crab plays a left-right copy game instead of
         pinching. Three deliberate changes of direction earn a tiny dance. */
      const dx=(p.x+p.w/2)-e.x;
      const onHisLevel=Math.abs((p.y+p.h)-(e.y+e.h))<56;
      const close=onHisLevel&&Math.abs(dx)<185&&!p.hidden;
      if(close){
        const step=Math.abs(p.vx)>55?sign(p.vx):0;
        if(step&&step!==e.lastMirrorDir){
          if(e.lastMirrorDir) e.mirrorTurns=(e.mirrorTurns||0)+1;
          e.lastMirrorDir=step;
          if(e.mirrorTurns===3&&!e.danced){
            e.danced=true; e.snap=.9; G.banner('the crab knows the whole dance',1.8);
            Sfx.chime(); spawnP('heart',e.x,e.y-10,4,{ry:-68,rx:48,life:.8,r:3.2,col:'#78a99e'});
          }else G.say(step<0?'\u2190 sidestep':'sidestep \u2192',e.x,e.y-24,.75);
        }
        if(step) e.dir=step;
        e.x+=e.dir*(e.danced?72:52)*dt;
        e.snap=Math.max(0,(e.snap||0)-dt);
      }else{
        e.lastMirrorDir=0;
        e.x+=e.dir*(e.speed||18)*dt;
        if(e.x<e.home-(e.range||72)) e.dir=1;
        if(e.x>e.home+(e.range||72)) e.dir=-1;
      }
      e.x=clamp(e.x,e.home-(e.range||72),e.home+(e.range||72));
      return;
    }
    /* Crabs are not scenery. If Jimothy comes down to their level they scuttle
       at him sideways, rear up, and have a go at his toes. Nothing here hurts
       him beyond a startle — he just gets flustered and hops back. */
    e.cool=(e.cool||0)-dt;
    e.snap=Math.max(0,(e.snap||0)-dt);
    const dx=(p.x+p.w/2)-e.x, adx=Math.abs(dx);
    const onHisLevel = Math.abs((p.y+p.h)-(e.y+e.h))<40;
    const chasing = onHisLevel && adx<190 && !p.hidden;
    if(chasing){
      e.mad=Math.min(1,(e.mad||0)+dt*2.2);
      e.dir=sign(dx)||1;
      /* they are quick sideways but they tire, so he can always outrun one */
      const sp=(adx<40?26:96)*(0.6+e.mad*0.4);
      e.x+=e.dir*sp*dt;
      if(adx<34 && e.cool<=0){
        e.cool=1.5; e.snap=0.42;
        if(e.shout===undefined||G.time-e.shout>2.4){ e.shout=G.time; G.say('nip!',e.x,e.y-30,1.0); }
        Sfx.bump();
        if(p.invuln<=0){ fluster(G,e.x); }
      }
    } else {
      e.mad=Math.max(0,(e.mad||0)-dt*0.9);
      e.x+=e.dir*46*dt;
      if(e.x<e.home-70){e.dir=1;} if(e.x>e.home+70){e.dir=-1;}
    }
    /* they never wander off the beach */
    e.x=clamp(e.x,e.home-320,e.home+320);
    return;
  }
}

function drawSwing(e,G){
  if(e.porch){ drawPorchSwing(e,G); return; }
  if(e.city){ drawSkeletonTreeSwing(e,G); return; }
  const g=ctx;
  const s=swingSeat(e);
  // two driftwood uprights + the top branch
  g.save();
  g.strokeStyle=C.ink; g.lineCap='round';
  const lx=e.x-92, rx=e.x+92, by=FLOOR;
  // uprights extend beyond the branch so the top beam visibly rests in them
  g.lineWidth=13; g.beginPath(); g.moveTo(lx,by); g.lineTo(e.x-49,e.y-18); g.stroke();
  g.beginPath(); g.moveTo(rx,by); g.lineTo(e.x+51,e.y-15); g.stroke();
  g.strokeStyle='#dcd6c6'; g.lineWidth=9.4;
  g.beginPath(); g.moveTo(lx,by); g.lineTo(e.x-49,e.y-18); g.stroke();
  g.beginPath(); g.moveTo(rx,by); g.lineTo(e.x+51,e.y-15); g.stroke();
  // uneven top branch
  g.strokeStyle=C.ink; g.lineWidth=15;
  g.beginPath(); g.moveTo(e.x-104,e.y+6); g.quadraticCurveTo(e.x,e.y-11,e.x+110,e.y+2); g.stroke();
  g.strokeStyle='#d3ccbb'; g.lineWidth=11;
  g.beginPath(); g.moveTo(e.x-104,e.y+6); g.quadraticCurveTo(e.x,e.y-11,e.x+110,e.y+2); g.stroke();
  // azure cord lashes the branch into both upright crotches
  const AZ='#3d9bc9', AZ2='#2f7ba3';
  for(const j of [[e.x-51,e.y-6,-0.25],[e.x+52,e.y-3,0.22]]){
    g.save(); g.translate(j[0],j[1]); g.rotate(j[2]);
    g.strokeStyle=C.ink; g.lineWidth=3.4;
    for(let k=-1;k<=1;k++){ g.beginPath(); g.moveTo(-7+k*3.4,9); g.lineTo(4+k*3.4,-10); g.stroke(); }
    g.strokeStyle=AZ; g.lineWidth=2;
    for(let k=-1;k<=1;k++){ g.beginPath(); g.moveTo(-7+k*3.4,9); g.lineTo(4+k*3.4,-10); g.stroke(); }
    g.strokeStyle=AZ2; g.lineWidth=1.8;
    g.beginPath(); g.moveTo(-8,2); g.lineTo(7,-1); g.stroke();
    g.restore();
  }
  // the hanging knots use the same bright cord
  g.strokeStyle=C.ink; g.lineWidth=2;
  for(const kx of [e.x-22,e.x+22]){
    g.strokeStyle=C.ink; g.lineWidth=3.2;
    g.beginPath(); g.ellipse(kx,e.y-2,5,7,0,0,6.3); g.stroke();
    g.strokeStyle=AZ; g.lineWidth=1.8;
    g.beginPath(); g.ellipse(kx,e.y-2,5,7,0,0,6.3); g.stroke();
  }
  // the two ropes
  const sx1=e.x-22+Math.sin(e.ang)*e.L, sy1=e.y-2+Math.cos(e.ang)*e.L;
  const sx2=e.x+22+Math.sin(e.ang)*e.L, sy2=e.y-2+Math.cos(e.ang)*e.L;
  g.strokeStyle=C.ink; g.lineWidth=4.4;
  g.beginPath(); g.moveTo(e.x-22,e.y-2); g.lineTo(sx1,sy1); g.moveTo(e.x+22,e.y-2); g.lineTo(sx2,sy2); g.stroke();
  g.strokeStyle=AZ; g.lineWidth=2.6;
  g.beginPath(); g.moveTo(e.x-22,e.y-2); g.lineTo(sx1,sy1); g.moveTo(e.x+22,e.y-2); g.lineTo(sx2,sy2); g.stroke();
  // plank seat
  g.save(); g.translate(s[0],s[1]); g.rotate(e.ang*0.55);
  inkRect(g,-30,-6,60,12,7+BOIL(),'#cfc7b4',C.ink,2.3,1.1,2);
  g.save(); g.globalAlpha=0.4; hatch(g,-28,-4,56,9,6,C.ink,1,1); g.restore();
  g.restore();
  // launch hint
  if(e.rider && e.av>0.5 && e.ang>0.22){
    g.save(); g.globalAlpha=0.5+Math.sin(G.time*12)*0.3;
    g.strokeStyle=C.ink; g.lineWidth=3; g.lineCap='round';
    const ax=s[0]+34, ay=s[1]-52;
    g.beginPath(); g.moveTo(ax-14,ay+14); g.lineTo(ax+14,ay-12); g.stroke();
    g.beginPath(); g.moveTo(ax+14,ay-12); g.lineTo(ax+4,ay-10); g.moveTo(ax+14,ay-12); g.lineTo(ax+12,ay-2); g.stroke();
    g.restore();
  }
  g.restore();
}

/* ALAN — tall, lanky, narrow-faced, wispy receding hair, blue crab sweatshirt */
function drawGent(e,G){
  const g=ctx; g.save(); g.translate(e.x+e.w/2, e.y+e.h);
  const bend = (e.state==='offer') ? 1 : 0;
  /* people are BIG next to a raccoon: the drawing scales up from the feet,
     while the entity box (and every interaction) stays exactly as it was */
  const K=e.big||1;
  g.scale((e.face<0?-1:1)*K,K);
  const H=e.h;
  const sway=Math.sin(e.t*1.15)*1.0;
  const B=bend*10;                        // a slight stoop, never a kneel
  const PANT='#3a3b41', SHIRT='#7b8158', SH2='#68704a', SKIN='#e6c5a4';

  /* long thin legs, dark trousers */
  g.strokeStyle=PANT; g.lineCap='round'; g.lineWidth=8.6;
  g.beginPath(); g.moveTo(-3,-H*0.46+B*0.4); g.lineTo(-5.5,-3); g.stroke();
  g.beginPath(); g.moveTo(4.5,-H*0.46+B*0.4); g.lineTo(6.5,-3); g.stroke();
  g.strokeStyle=C.ink; g.lineWidth=1.5; g.globalAlpha=0.4;
  g.beginPath(); g.moveTo(-3,-H*0.46+B*0.4); g.lineTo(-5.5,-3);
  g.moveTo(4.5,-H*0.46+B*0.4); g.lineTo(6.5,-3); g.stroke(); g.globalAlpha=1;
  inkEllipse(g,-6.5,-2,6.4,3.0,(e.x|0)+BOIL(),'#33312e',C.ink,1.7);
  inkEllipse(g, 7.5,-2,6.4,3.0,(e.x|0)+5+BOIL(),'#33312e',C.ink,1.7);

  /* the olive fleece from the photograph: stand-up collar, full front zip,
     a little chest zip pocket, dark tee showing at the throat */
  const topY=-H+16+B, botY=-H*0.42+B*0.4;
  g.beginPath();
  g.moveTo(-13,botY); g.lineTo(-13.6,topY+7);
  g.quadraticCurveTo(-12,topY,-5,topY-1);
  g.lineTo(5,topY-1); g.quadraticCurveTo(12,topY,13.6,topY+7);
  g.lineTo(13,botY); g.closePath();
  g.fillStyle=SHIRT; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2; g.stroke();
  g.save(); g.globalAlpha=0.45; g.fillStyle=SH2;
  g.beginPath(); g.moveTo(2,topY-1); g.lineTo(13.6,topY+7); g.lineTo(13,botY); g.lineTo(2,botY); g.closePath(); g.fill();
  g.restore();
  // fleece nap: a few soft tone patches, the way worn fleece catches light
  g.save(); g.globalAlpha=0.25; g.fillStyle='#8b9166';
  g.beginPath(); g.ellipse(-5,topY+18,5,7,0.3,0,6.3); g.fill();
  g.beginPath(); g.ellipse(6,botY-14,4.5,6,-0.2,0,6.3); g.fill();
  g.restore();
  // ribbed hem
  g.strokeStyle=C.ink; g.lineWidth=1.3; g.globalAlpha=0.55;
  g.beginPath(); g.moveTo(-12.6,botY-5); g.lineTo(12.6,botY-5); g.stroke();
  g.globalAlpha=1;
  // the dark tee in the open throat of the collar
  g.fillStyle='#2f3236';
  g.beginPath(); g.moveTo(-3.4,topY+0.5); g.lineTo(3.4,topY+0.5);
  g.lineTo(1.6,topY+5); g.lineTo(-1.6,topY+5); g.closePath(); g.fill();
  // stand-up fleece collar
  g.strokeStyle=C.ink; g.lineWidth=1.2; g.globalAlpha=0.7;
  g.beginPath(); g.moveTo(-5.4,topY-1); g.lineTo(-4.4,topY+4.5); g.stroke();
  g.beginPath(); g.moveTo(5.4,topY-1); g.lineTo(4.4,topY+4.5); g.stroke();
  g.globalAlpha=1;
  // the full front zip, slightly off-vertical, with its pull
  g.strokeStyle='#4c523a'; g.lineWidth=1.8;
  g.beginPath(); g.moveTo(0,topY+5); g.lineTo(-0.6,botY-5); g.stroke();
  g.strokeStyle='#d9d4c6'; g.lineWidth=0.7; g.globalAlpha=0.8;
  g.beginPath(); g.moveTo(0,topY+5); g.lineTo(-0.6,botY-5); g.stroke(); g.globalAlpha=1;
  g.fillStyle='#c9c4b6'; g.strokeStyle=C.ink; g.lineWidth=0.8;
  g.beginPath(); g.rect(-1.4,topY+6,2.0,3.2); g.fill(); g.stroke();
  // chest zip pocket, left breast
  g.strokeStyle='#4c523a'; g.lineWidth=1.6;
  g.beginPath(); g.moveTo(3.2,topY+13); g.lineTo(9.4,topY+13.6); g.stroke();
  g.fillStyle='#c9c4b6';
  g.beginPath(); g.rect(3.0,topY+12.2,1.6,2.2); g.fill();

  /* thin neck + long narrow head with a high forehead */
  const hx=0.6+sway*0.3, hy=topY-13-B*0.25;
  g.strokeStyle=SKIN; g.lineWidth=6.0;
  g.beginPath(); g.moveTo(hx,hy+8); g.lineTo(hx*0.6,topY+2); g.stroke();
  /* the head first — the hair goes ON TOP so it can puff past the
     silhouette the way it does in the reference drawing */
  g.beginPath();
  g.moveTo(hx-7.6,hy-3.0);
  g.quadraticCurveTo(hx-8.2,hy-13.0,hx-0.8,hy-14.0);
  g.quadraticCurveTo(hx+7.2,hy-13.2,hx+7.6,hy-2.4);
  g.quadraticCurveTo(hx+6.8,hy+7.4,hx+1.6,hy+11.6);
  g.quadraticCurveTo(hx-3.8,hy+10.4,hx-5.9,hy+3.8);
  g.closePath();
  g.fillStyle=SKIN; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.9; g.stroke();

  // the receding hairline: high, with a temple notch on each side
  g.strokeStyle='#cbc4b6'; g.lineWidth=0.9; g.globalAlpha=0.55;
  g.beginPath();
  g.moveTo(hx-6.2,hy-8.2);
  g.quadraticCurveTo(hx-4.8,hy-11.6,hx-2.0,hy-10.8);
  g.quadraticCurveTo(hx+0.4,hy-12.6,hx+2.6,hy-10.6);
  g.quadraticCurveTo(hx+5.0,hy-11.2,hx+6.4,hy-7.8);
  g.stroke(); g.globalAlpha=1;

  /* Ears drawn as a line ON the silhouette, never as a filled lump beside it.
     The pale ellipses that used to sit here read as swollen round cheeks at
     every size, so there is deliberately nothing here that can bulge. */
  g.strokeStyle='#b08d6c'; g.lineWidth=1.0; g.globalAlpha=0.85; g.lineCap='round';
  g.beginPath(); g.arc(hx-6.9,hy+0.4,2.1,-1.15,1.15,true); g.stroke();
  g.beginPath(); g.arc(hx+6.9,hy+0.2,1.9,-1.15,1.15,false); g.stroke();
  g.lineWidth=0.7; g.globalAlpha=0.45;
  g.beginPath(); g.arc(hx-6.9,hy+0.4,0.9,-1.0,1.0,true); g.stroke();
  g.beginPath(); g.arc(hx+6.9,hy+0.2,0.8,-1.0,1.0,false); g.stroke();
  g.globalAlpha=1;

  /* THE HAIR — thin, white-grey, slicked and straight: fine curved strokes
     rooted directly on the scalp, lying around the temples, above-and-behind
     the ears and the back sides of the head. Strongly receded, sparse over
     the crown, fuller at the sides and rear, wispy, and deliberately
     asymmetric. No masses, no pads — only strands. Nothing touches the ears. */
  {
    const bs=BOIL();
    /* one strand: a faint ink under-stroke for definition, then the hair */
    const strand=(x0,y0,cx2,cy2,x1,y1,w2,al,col)=>{
      const jx=hash(bs+x1*3.1)*0.4, jy=hash(bs+y1*1.7)*0.4;   // line boil
      g.lineCap='round';
      g.strokeStyle=C.ink; g.lineWidth=w2+0.5; g.globalAlpha=al*0.22;
      g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(cx2+jx,cy2+jy,x1,y1); g.stroke();
      g.strokeStyle=col||'#e6e2d6'; g.lineWidth=w2; g.globalAlpha=al;
      g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(cx2+jx,cy2+jy,x1,y1); g.stroke();
    };
    /* BACK/LEFT side (he faces +x): the fuller side. Rooted from the temple
       down the back curve of the skull, sweeping back and down, slicked. */
    strand(hx-5.6,hy-8.8,  hx-8.2,hy-7.0,  hx-9.6,hy-3.6, 1.5,0.95);
    strand(hx-6.4,hy-6.6,  hx-9.0,hy-4.6,  hx-10.2,hy-0.8,1.4,0.9);
    strand(hx-6.9,hy-4.4,  hx-9.4,hy-2.2,  hx-10.0,hy+1.8,1.3,0.85,'#d9d4c6');
    strand(hx-7.2,hy-2.2,  hx-9.2,hy-0.2,  hx-9.4,hy+3.4, 1.2,0.8);
    strand(hx-6.0,hy-7.8,  hx-8.0,hy-5.2,  hx-8.6,hy-1.6, 1.0,0.7,'#cfcaba');
    /* rear strands, showing past the back of the skull lower down */
    strand(hx-7.0,hy+0.6,  hx-8.8,hy+2.4,  hx-8.8,hy+5.2, 1.2,0.8,'#d9d4c6');
    strand(hx-6.6,hy+2.6,  hx-8.0,hy+4.2,  hx-7.8,hy+6.4, 1.0,0.65,'#cfcaba');
    /* one loose strand angling outward — subtle */
    strand(hx-6.8,hy-5.6,  hx-9.8,hy-5.4,  hx-11.2,hy-4.4,0.9,0.6);
    /* FRONT/RIGHT side: sparser and shorter, different angles — the two
       sides must never match. Kept above the ear, none on it. */
    strand(hx+5.4,hy-8.6,  hx+7.8,hy-6.8,  hx+8.8,hy-3.8, 1.4,0.9);
    strand(hx+6.2,hy-6.2,  hx+8.4,hy-4.2,  hx+9.0,hy-1.4, 1.3,0.85,'#d9d4c6');
    strand(hx+6.6,hy-4.0,  hx+8.6,hy-2.4,  hx+8.8,hy+0.4, 1.1,0.75);
    strand(hx+5.8,hy-7.4,  hx+7.6,hy-5.6,  hx+8.0,hy-2.8, 0.9,0.6,'#cfcaba');
    /* one flyaway on the right, angled slightly out and up */
    strand(hx+6.4,hy-7.0,  hx+9.2,hy-7.4,  hx+10.4,hy-7.0, 0.8,0.55);
    /* the crown: nearly bare — two long thin strands lying flat across,
       and one short one that did not get the memo */
    strand(hx-1.0,hy-13.6, hx-4.2,hy-12.8, hx-6.2,hy-10.6, 0.9,0.55,'#d9d4c6');
    strand(hx+0.8,hy-13.7, hx+4.0,hy-12.6, hx+5.8,hy-10.2, 0.8,0.45,'#d9d4c6');
    strand(hx-2.6,hy-12.9, hx-3.8,hy-13.3, hx-4.8,hy-12.6, 0.7,0.4,'#cfcaba');
    g.globalAlpha=1;
  }

  /* a kind, restrained face */
  g.fillStyle=C.ink;
  g.beginPath(); g.ellipse(hx-3.3,hy-2.4,1.1,1.2,0,0,6.3); g.fill();
  g.beginPath(); g.ellipse(hx+3.1,hy-2.4,1.1,1.2,0,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.1; g.globalAlpha=0.75;
  g.beginPath(); g.moveTo(hx-5.2,hy-5.6); g.quadraticCurveTo(hx-3.1,hy-6.8,hx-1.3,hy-5.8); g.stroke();
  g.beginPath(); g.moveTo(hx+1.1,hy-5.8); g.quadraticCurveTo(hx+3.1,hy-7.0,hx+5.0,hy-5.6); g.stroke();
  /* No cheek arcs. The mirrored pair that used to sit here read as swollen
     round cheeks at gameplay size. What is left is one short crow's foot at
     each outer eye and a single faint line on one side only. */
  g.globalAlpha=0.34; g.lineWidth=0.7;
  g.beginPath(); g.moveTo(hx-5.6,hy-2.9); g.lineTo(hx-7.0,hy-3.6); g.stroke();
  g.beginPath(); g.moveTo(hx-5.6,hy-2.2); g.lineTo(hx-7.0,hy-2.1); g.stroke();
  g.beginPath(); g.moveTo(hx+5.4,hy-2.9); g.lineTo(hx+6.7,hy-3.5); g.stroke();
  g.globalAlpha=0.26;
  g.beginPath(); g.moveTo(hx+3.4,hy+1.4); g.quadraticCurveTo(hx+4.2,hy+3.8,hx+3.0,hy+5.4); g.stroke();
  g.globalAlpha=0.30; g.lineWidth=0.8;
  g.beginPath(); g.moveTo(hx-3.0,hy+7.6); g.quadraticCurveTo(hx+0.2,hy+8.6,hx+3.2,hy+7.4); g.stroke();
  g.globalAlpha=1; g.lineWidth=1.25;
  g.beginPath(); g.moveTo(hx+0.4,hy-2.6);
  g.quadraticCurveTo(hx+2.3,hy+1.6,hx+0.2,hy+3.1); g.stroke();
  g.lineWidth=1.3;
  g.beginPath(); g.moveTo(hx-3.0,hy+5.6);
  g.quadraticCurveTo(hx+0.2,hy+7.4,hx+3.4,hy+5.2); g.stroke();

  /* arms */
  g.strokeStyle=SHIRT; g.lineCap='round'; g.lineWidth=7.0;
  const shY=topY+10;
  if(e.state==='offer'||e.state==='fed'){
    g.beginPath(); g.moveTo(10,shY); g.quadraticCurveTo(20,shY+16,24,shY+29); g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=1.4; g.globalAlpha=0.42;
    g.beginPath(); g.moveTo(10,shY); g.quadraticCurveTo(20,shY+16,24,shY+29); g.stroke(); g.globalAlpha=1;
    g.strokeStyle=SKIN; g.lineWidth=4.6;
    g.beginPath(); g.moveTo(23,shY+25); g.lineTo(25,shY+32); g.stroke();
    if(e.state==='offer'){
      g.save(); g.translate(27,shY+36); g.scale(0.9,0.9); drawBreadLocal(g); g.restore();
    }
  } else if(e.state==='wave'||e.state==='notice'){
    const w=Math.sin(e.t*5.0)*0.18;
    g.save(); g.translate(10,shY); g.rotate(-0.85+w);
    g.beginPath(); g.moveTo(0,0); g.lineTo(17,2); g.stroke();
    g.strokeStyle=SKIN; g.lineWidth=4.6;
    g.beginPath(); g.moveTo(15,2); g.lineTo(21,2); g.stroke();
    g.restore();
  } else {
    g.beginPath(); g.moveTo(10,shY); g.quadraticCurveTo(15,shY+18,13,shY+31); g.stroke();
  }
  g.strokeStyle=SHIRT; g.lineWidth=7.0;
  g.beginPath(); g.moveTo(-10,shY); g.quadraticCurveTo(-15,shY+18,-13,shY+31); g.stroke();
  g.strokeStyle=SKIN; g.lineWidth=4.6;
  g.beginPath(); g.moveTo(-13.4,shY+27); g.lineTo(-13,shY+34); g.stroke();
  g.restore();

  if(e.state==='notice'||e.state==='wave'){
    ctx.save(); ctx.globalAlpha=0.85;
    // above the (scaled) head, clear of the hair
    ctx.translate(e.x+e.w/2, e.y+e.h-112*(e.big||1)-10);
    inkEllipse(ctx,0,0,11,11,3,C.paper,C.ink,2);
    ctx.fillStyle=C.rust; ctx.font='bold 15px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText('\u2665',0,5); ctx.restore();
  }
}

/* THE OLDER WOMAN — curly silver hair kept above the jaw, warm and upright */
function drawWoman(e,G){
  const g=ctx; g.save(); g.translate(e.x+e.w/2, e.y+e.h);
  const K=e.big||1;
  g.scale((e.face<0?-1:1)*K,K);
  const H=e.h, sway=Math.sin(e.t*1.25)*1.0;
  const SKIN='#e8c9a8', COAT='#bda486', TOP='#cfc7b6', TROU='#4c5058';

  g.strokeStyle=TROU; g.lineCap='round'; g.lineWidth=8.0;
  g.beginPath(); g.moveTo(-3.5,-H*0.44); g.lineTo(-5.5,-3); g.stroke();
  g.beginPath(); g.moveTo(4.5,-H*0.44); g.lineTo(6.5,-3); g.stroke();
  inkEllipse(g,-6.4,-2,6.0,3.0,e.x|0,'#3b3833',C.ink,1.6);
  inkEllipse(g, 7.2,-2,6.0,3.0,e.x|0+5,'#3b3833',C.ink,1.6);

  const topY=-H+20, botY=-H*0.42;
  inkRect(g,-11.5,topY,23,botY-topY,e.x|0,TOP,C.ink,2,1,5);
  inkRect(g,-14.5,topY-2,11,botY-topY+2,e.x|0+3,COAT,C.ink,2,1,4);
  inkRect(g,3.5,topY-2,11,botY-topY+2,e.x|0+7,COAT,C.ink,2,1,4);

  const hx=0.6+sway*0.3, hy=topY-13;

  /* HAIR — abundant white curls built from OPEN CURL GROUPS.
     There is deliberately no single closed outline around the whole head of
     hair: a soft unoutlined under-mass gives the volume, and a dozen crescent
     curls sit on top of it, each with its own thin partial edge. That is what
     stops it reading as a helmet or a wig while keeping it thick.           */
  const HAIR='#f3efe7', HAIR2='#dcd6c9', HAIRG='#c4beb1';

  /* (a) the soft under-mass: crown and both sides, open at the bottom centre,
         and drawn with NO outline at all. It is a SHORT bob — the mass stops
         level with the jaw, never reaching the shoulders. */
  g.beginPath();
  g.moveTo(hx-13.2,hy+1.4);
  g.quadraticCurveTo(hx-16.0,hy-6.4,hx-10.0,hy-12.4);
  g.quadraticCurveTo(hx-2.0,hy-18.4,hx+7.0,hy-14.2);
  g.quadraticCurveTo(hx+15.2,hy-9.2,hx+14.2,hy+0.6);
  g.quadraticCurveTo(hx+13.0,hy+5.4,hx+9.2,hy+5.0);
  g.quadraticCurveTo(hx+7.0,hy-1.6,hx+0.4,hy-2.6);
  g.quadraticCurveTo(hx-7.2,hy-1.8,hx-9.2,hy+4.6);
  g.quadraticCurveTo(hx-12.2,hy+5.4,hx-13.2,hy+1.4);
  g.closePath();
  g.fillStyle=HAIR2; g.fill();

  /* (b) the curl groups. Twelve of them, asymmetric, each a crescent with a
         thin edge only on its outer side. */
  const CURL=(cx,cy,r,rot,dark)=>{
    g.beginPath();
    g.arc(hx+cx,hy+cy,r,rot,rot+Math.PI*1.62);
    g.arc(hx+cx+Math.cos(rot+0.85)*r*0.42, hy+cy+Math.sin(rot+0.85)*r*0.42,
          r*0.50, rot+Math.PI*1.62, rot, true);
    g.closePath();
    g.fillStyle=HAIR; g.fill();
    g.strokeStyle=dark?C.ink:HAIRG; g.lineWidth=dark?1.15:1.5;
    g.globalAlpha=dark?0.50:0.85; g.stroke(); g.globalAlpha=1;
  };
  /* crown arch */
  CURL(-7.4,-12.6, 4.6, 2.5,false);
  CURL(-1.8,-15.2, 5.2, 3.1,true);
  CURL( 4.4,-13.4, 4.8, 3.7,false);
  CURL( 9.0,-9.4,  4.3, 4.3,true);
  /* left temple and side — the lowest curl stops level with the jaw */
  CURL(-12.0,-6.8, 4.7, 1.6,true);
  CURL(-13.0,-1.2, 4.4, 1.1,false);
  CURL(-11.2, 3.2, 3.9, 0.6,true);
  /* right temple and side — deliberately one curl fuller and lower */
  CURL( 12.4,-5.6, 5.0, 4.9,false);
  CURL( 13.4, 0.2, 4.8, 5.5,true);
  CURL( 11.8, 5.0, 4.2, 6.0,false);
  /* one loose curl off the crown, breaking the symmetry */
  CURL(-11.0,-11.8, 3.4, 2.1,false);

  /* (c) a few S-strokes through the mass for internal separation */
  g.strokeStyle=HAIRG; g.lineWidth=1.7; g.lineCap='round'; g.globalAlpha=0.55;
  const SS=[[-8.6,-8.0,3.2,1.2],[-1.0,-10.6,3.4,2.0],[5.6,-8.8,3.2,0.4],
            [-11.2,0.4,2.6,1.7],[11.8,2.0,2.8,4.6]];
  for(let i=0;i<SS.length;i++){
    const c=SS[i];
    g.beginPath(); g.arc(hx+c[0],hy+c[1],c[2],c[3],c[3]+2.4); g.stroke();
  }
  g.globalAlpha=1;


  /* neck and face, drawn OVER the hair — this is the cut-out that keeps the
     lower face and throat as skin */
  g.strokeStyle=SKIN; g.lineWidth=6.4;
  g.beginPath(); g.moveTo(hx,hy+9); g.lineTo(hx*0.6,topY+2); g.stroke();
  inkEllipse(g,hx,hy,9.6,11.0,(e.x|0)+11+BOIL(),SKIN,C.ink,2);

  /* a soft curly fringe over the top of the forehead */
  /* three curls falling forward over the hairline */
  g.save();
  const FR=[[-6.6,-8.6,3.6,2.3],[0.2,-10.0,3.9,2.9],[6.4,-8.2,3.4,3.6]];
  for(let i=0;i<FR.length;i++){
    const c=FR[i], r=c[2], rot=c[3];
    g.beginPath();
    g.arc(hx+c[0],hy+c[1],r,rot,rot+Math.PI*1.62);
    g.arc(hx+c[0]+Math.cos(rot+0.85)*r*0.42, hy+c[1]+Math.sin(rot+0.85)*r*0.42,
          r*0.50, rot+Math.PI*1.62, rot, true);
    g.closePath();
    g.fillStyle=HAIR; g.fill();
    g.strokeStyle=HAIRG; g.lineWidth=1.4; g.globalAlpha=0.8; g.stroke(); g.globalAlpha=1;
  }
  g.restore();

  // face
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(hx-3.5,hy-1.4,1.3,0,6.3); g.fill();
  g.beginPath(); g.arc(hx+3.6,hy-1.4,1.3,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.3;
  g.beginPath(); g.arc(hx+0.3,hy+3.2,3.6,0.35,2.75); g.stroke();
  g.lineWidth=1.0; g.globalAlpha=0.45;
  g.beginPath(); g.arc(hx-3.5,hy-4.6,2.2,3.5,5.9); g.stroke();
  g.beginPath(); g.arc(hx+3.6,hy-4.6,2.2,3.5,5.9); g.stroke();
  g.globalAlpha=1;
  // arms
  g.strokeStyle=COAT; g.lineCap='round'; g.lineWidth=6.4;
  const shY=topY+9;
  if(e.state==='wave'||e.state==='notice'){
    const w=Math.sin(e.t*5.2)*0.2;
    g.save(); g.translate(9,shY); g.rotate(-0.95+w);
    g.beginPath(); g.moveTo(0,0); g.lineTo(15,2); g.stroke();
    g.strokeStyle=SKIN; g.lineWidth=4.4;
    g.beginPath(); g.moveTo(13,2); g.lineTo(19,2); g.stroke();
    g.restore();
  } else {
    g.beginPath(); g.moveTo(9,shY); g.quadraticCurveTo(14,shY+18,12,shY+30); g.stroke();
    g.strokeStyle=SKIN; g.lineWidth=4.4;
    g.beginPath(); g.moveTo(12.4,shY+26); g.lineTo(12,shY+33); g.stroke();
  }
  g.strokeStyle=COAT; g.lineWidth=6.4;
  g.beginPath(); g.moveTo(-9,shY); g.quadraticCurveTo(-14,shY+18,-12,shY+30); g.stroke();
  g.strokeStyle=SKIN; g.lineWidth=4.4;
  g.beginPath(); g.moveTo(-12.4,shY+26); g.lineTo(-12,shY+33); g.stroke();
  g.restore();
}
function drawCrab(e,G){
  const g=ctx; g.save(); g.translate(e.x,e.y+e.h);
  const mad=e.mad||0, snap=e.snap||0;
  /* when they are after him they scurry faster and rear up on the front legs */
  const wob=Math.sin(e.t*(12+mad*16))*(1.4+mad*1.0);
  const rear=mad*3.2 + (snap>0?4.0:0);
  g.translate(0,-rear*0.5);
  g.rotate((e.dir<0?1:-1)*mad*0.10);
  /* the shell reddens as it works itself up */
  const shell = mad>0.5 ? '#c9603f' : '#c07a5a';
  const shellDk = mad>0.5 ? '#a34a30' : '#9c5f45';
  /* jointed walking legs: femur up-and-out, tarsus down to a point */
  g.lineCap='round';
  for(let i=0;i<3;i++){
    const lx=-7+i*7;
    for(const s of [-1,1]){
      const ph=(i%2?wob:-wob)*0.6*s;
      const kx=lx+s*(6+i*0.6), ky=-12+ph*0.5;         // knee, raised out to the side
      const fx2=lx+s*(9+i*1.2), fy2=0+ph;             // foot tip on the sand
      g.strokeStyle=C.ink; g.lineWidth=2.6;
      g.beginPath(); g.moveTo(lx,-8); g.lineTo(kx,ky); g.lineTo(fx2,fy2); g.stroke();
      g.strokeStyle=shell; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(lx,-8); g.lineTo(kx,ky); g.lineTo(fx2,fy2); g.stroke();
    }
  }
  /* the carapace: wide, flat-backed, with the little teeth along the front */
  g.beginPath();
  g.moveTo(-13.5,-9.5);
  g.quadraticCurveTo(-14.5,-14.5,-9.0,-16.5);        // left shoulder
  g.quadraticCurveTo(-3.0,-18.5,3.0,-18.2);          // top
  g.quadraticCurveTo(10.0,-17.5,13.0,-14.0);         // right shoulder
  g.quadraticCurveTo(15.0,-11.0,13.0,-8.0);
  g.quadraticCurveTo(6.0,-4.5,-1.0,-4.5);            // underside
  g.quadraticCurveTo(-9.0,-4.8,-13.5,-9.5);
  g.closePath();
  g.fillStyle=shell; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2; g.stroke();
  // lateral teeth nicked into each shoulder
  g.strokeStyle=C.ink; g.lineWidth=1.2; g.globalAlpha=0.8;
  g.beginPath(); g.moveTo(-12.6,-12.6); g.lineTo(-14.6,-13.4); g.stroke();
  g.beginPath(); g.moveTo(-11.0,-14.8); g.lineTo(-12.8,-16.0); g.stroke();
  g.beginPath(); g.moveTo(12.2,-12.2); g.lineTo(14.2,-13.0); g.stroke();
  g.beginPath(); g.moveTo(10.8,-14.6); g.lineTo(12.5,-15.8); g.stroke();
  g.globalAlpha=1;
  // shell mottling + a pale under-rim
  g.save();
  g.beginPath();
  g.moveTo(-13.5,-9.5);
  g.quadraticCurveTo(-14.5,-14.5,-9.0,-16.5);
  g.quadraticCurveTo(-3.0,-18.5,3.0,-18.2);
  g.quadraticCurveTo(10.0,-17.5,13.0,-14.0);
  g.quadraticCurveTo(15.0,-11.0,13.0,-8.0);
  g.quadraticCurveTo(6.0,-4.5,-1.0,-4.5);
  g.quadraticCurveTo(-9.0,-4.8,-13.5,-9.5);
  g.closePath(); g.clip();
  g.fillStyle=shellDk; g.globalAlpha=0.55;
  for(let i=0;i<6;i++){
    g.beginPath();
    g.ellipse(-9+hash01((e.home||0)+i*3)*18,-15+hash01((e.home||0)+i*7)*6,1.6,1.1,0,0,6.3);
    g.fill();
  }
  g.globalAlpha=0.4; g.fillStyle='#e8b898';
  g.beginPath(); g.ellipse(0,-6,11,2.6,0,0,6.3); g.fill();
  g.restore(); g.globalAlpha=1;
  /* the claws: held out and opening when he is close, snapping shut on the nip */
  const open = snap>0 ? 0 : (0.5+mad*0.9);
  const lift = mad*5.5 + (snap>0?3.0:0);
  const reach= mad*3.4;
  g.strokeStyle=C.ink; g.lineWidth=2;
  g.beginPath(); g.moveTo(-11,-15); g.lineTo(-16-reach,-20-lift);
  g.moveTo(11,-15); g.lineTo(16+reach,-20-lift); g.stroke();
  for(const s of [-1,1]){
    const cx=s*(17+reach), cy=-22-lift;
    g.save(); g.translate(cx,cy); g.rotate(s*(-0.25-mad*0.30));
    inkEllipse(g,0,0,4.6,3.4,(e.x|0)+(s>0?7:3),shell,C.ink,1.6);
    /* the movable finger of the pincer */
    g.strokeStyle=C.ink; g.lineWidth=1.8; g.lineCap='round';
    g.beginPath(); g.moveTo(-1.0,-0.8);
    g.lineTo(s*5.4, -0.8-open*3.6); g.stroke();
    g.strokeStyle=shell; g.lineWidth=1.0;
    g.beginPath(); g.moveTo(-1.0,-0.8);
    g.lineTo(s*5.0, -0.8-open*3.4); g.stroke();
    g.restore();
  }
  g.fillStyle=C.ink;
  const eu=mad*1.6;                                  // eyestalks come up too
  g.beginPath(); g.arc(-4,-14-eu,1.3,0,6.3); g.fill();
  g.beginPath(); g.arc(4,-14-eu,1.3,0,6.3); g.fill();
  if(eu>0.3){
    g.strokeStyle=C.ink; g.lineWidth=1.1;
    g.beginPath(); g.moveTo(-4,-13); g.lineTo(-4,-13-eu);
    g.moveTo(4,-13); g.lineTo(4,-13-eu); g.stroke();
  }
  g.restore();
}
function drawHermitShell(g,x,y,scale,col,seed){
  g.save(); g.translate(x,y); g.scale(scale,scale);
  g.fillStyle=col||'#8e765c'; g.strokeStyle=C.ink; g.lineWidth=1.7/Math.max(.7,scale);
  g.beginPath(); g.moveTo(-13,8); g.bezierCurveTo(-19,1,-14,-11,-3,-12);
  g.bezierCurveTo(10,-13,18,-3,15,6); g.bezierCurveTo(9,14,-5,16,-13,8); g.fill(); g.stroke();
  g.strokeStyle='#4d443a'; g.lineWidth=1.1/Math.max(.7,scale); g.globalAlpha=.75;
  g.beginPath(); g.arc(-1,0,9.5,.2,Math.PI*2.2); g.stroke();
  g.beginPath(); g.arc(-1,0,5.5,.2,Math.PI*2.2); g.stroke();
  g.beginPath(); g.arc(-1,0,2.2,0,6.3); g.stroke();
  g.globalAlpha=.25; g.fillStyle='#f0dfbd';
  const flecks=[[-11,-3],[6,-8],[11,2],[-7,6]];
  for(let i=0;i<flecks.length;i++){
    const p=flecks[(i+(seed||0))%flecks.length];
    g.beginPath(); g.ellipse(p[0],p[1],2.1,1.2,.4,0,6.3); g.fill();
  }
  g.globalAlpha=1; g.restore();
}
function drawHermitCrab(e,G){
  const g=ctx; g.save(); g.translate(e.x,e.y+e.h);
  const hidden=(e.hide||0)>0;
  const step=hidden?0:Math.sin(e.t*8)*(e.dir||1);
  g.scale(e.dir||1,1);
  /* narrow articulated legs and one watchful claw emerge from beneath the shell */
  if(!hidden){
    g.strokeStyle=C.ink; g.lineWidth=1.7; g.lineCap='round';
    for(let i=0;i<3;i++){
      const bx=-4+i*4, swing=(i%2?step:-step)*1.8;
      g.beginPath(); g.moveTo(bx,-4); g.lineTo(bx-5,-1+swing); g.lineTo(bx-8,1+swing); g.stroke();
    }
    g.fillStyle='#bf7658'; g.strokeStyle=C.ink; g.lineWidth=1.2;
    g.beginPath(); g.moveTo(7,-7); g.quadraticCurveTo(14,-11,17,-6);
    g.quadraticCurveTo(13,-2,8,-3); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=1;
    g.beginPath(); g.moveTo(5,-9); g.lineTo(8,-15); g.moveTo(0,-9); g.lineTo(1,-14); g.stroke();
    g.fillStyle=C.ink; g.beginPath(); g.arc(8,-15,1.2,0,6.3); g.fill(); g.beginPath(); g.arc(1,-14,1.2,0,6.3); g.fill();
  }
  /* The quest crab starts in a comically cramped shell and visibly grows
     into the roomy one Jimothy returns. Other hermits use ordinary shells. */
  const pulse=(e.swapT||0)>0?1+Math.sin((1.8-e.swapT)*15)*.06:1;
  const shellScale=(e.quest?(e.fulfilled?1.28:.72):1)*pulse;
  drawHermitShell(g,-1,-11,shellScale,e.fulfilled?'#b79a71':e.shellCol,(e.home|0)%4);
  if(hidden){
    g.globalAlpha=.55; g.strokeStyle=C.ink; g.lineWidth=1;
    g.beginPath(); g.arc(10,-6,3.4,Math.PI*.75,Math.PI*1.55); g.stroke();
  }
  g.restore();
}

/* ---------------- drawing ---------------- */
/* A REAL GULL — a glaucous-winged gull, the bird actually mugging people on
   Puget Sound. White head and breast, a pale grey mantle folded over the
   back, grey-brown primaries crossed over a short white tail, a stout
   yellow bill with the red gonys spot, and pink legs. Two builds: standing
   (perch) and flying (patrol / steal). */
const GULL_MANTLE='#c6cbc5', GULL_MANTLE2='#aab1ac', GULL_PRIM='#5b5e58',
      GULL_BILL='#e3b93e', GULL_SPOT='#c04a2e', GULL_LEG='#d99a89';
function gullBillAt(g,bx,by,open){
  /* the stout bill: deep through the base, a blunt hook at the tip, and the
     red spot a gull chick would peck at. `open` parts the mandibles. */
  const o=open||0;
  g.save(); g.translate(bx,by);
  // upper mandible
  g.beginPath(); g.moveTo(0,-2.4+o*-0.6);
  g.quadraticCurveTo(6.4,-2.8+o*-1.0,9.6,-1.2+o*-1.4);
  g.quadraticCurveTo(10.8,-0.6+o*-1.4,10.4,0.6+o*-1.2);   // the blunt hook
  g.quadraticCurveTo(6.0,-0.2+o*-0.8,0,0.4+o*-0.4);
  g.closePath();
  g.fillStyle=GULL_BILL; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.3; g.stroke();
  // lower mandible with the gonys angle
  g.beginPath(); g.moveTo(0,0.6+o*0.6);
  g.quadraticCurveTo(4.6,0.6+o*1.2,7.6,1.0+o*1.6);
  g.quadraticCurveTo(9.4,1.5+o*1.6,9.6,0.9+o*1.5);
  g.quadraticCurveTo(6.6,2.8+o*1.7,2.6,2.8+o*1.0);        // gonys bulge
  g.quadraticCurveTo(0.4,2.5+o*0.7,0,0.6+o*0.6);
  g.closePath();
  g.fillStyle=GULL_BILL; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.2; g.stroke();
  // the red spot, low on the lower mandible near the tip
  g.fillStyle=GULL_SPOT;
  g.beginPath(); g.ellipse(7.3,1.8+o*1.5,1.15,0.95,0.2,0,6.3); g.fill();
  // gape line
  g.strokeStyle=C.ink; g.lineWidth=0.8; g.globalAlpha=0.7;
  g.beginPath(); g.moveTo(0,0.5); g.quadraticCurveTo(5.4,0.4+o*0.4,8.8,0.8+o*0.6); g.stroke();
  g.globalAlpha=1;
  g.restore();
}
function gullHead(g,hx,hy,open){
  /* white head: shallow forehead flowing into the bill, full nape */
  g.beginPath();
  g.moveTo(hx-7.6,hy+5.6);
  g.quadraticCurveTo(hx-9.4,hy-1.4,hx-5.4,hy-4.8);   // nape
  g.quadraticCurveTo(hx-1.0,hy-7.4,hx+3.2,hy-6.2);   // flat crown
  g.quadraticCurveTo(hx+6.4,hy-5.2,hx+7.6,hy-2.6);   // gentle forehead
  g.lineTo(hx+7.6,hy+1.8);
  g.quadraticCurveTo(hx+5.0,hy+4.8,hx+1.0,hy+6.4);   // chin, throat
  g.closePath();
  g.fillStyle=C.white; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
  gullBillAt(g,hx+7.0,hy-0.6,open);
  // the eye: pale iris, dark pupil, set forward and high
  g.fillStyle='#d8cfa8'; g.beginPath(); g.arc(hx+3.4,hy-2.2,2.0,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=0.9; g.stroke();
  g.fillStyle='#171512'; g.beginPath(); g.arc(hx+3.7,hy-2.2,1.1,0,6.3); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.arc(hx+4.2,hy-2.7,0.45,0,6.3); g.fill();
}
function drawGull(e,t){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  const face = (e.vx!==undefined && e.vx<0) ? -1 : (e.mode==='perch'? -1 : 1);
  g.scale(face,1);
  const squawking = e.mode==='steal' && !e.stolen;

  if(e.mode==='perch'){
    const br=Math.sin(e.t*1.9)*0.35;              // breathing
    // pink legs + webbed feet, planted on whatever he is standing on
    g.strokeStyle=C.ink; g.lineWidth=2.8; g.lineCap='round';
    g.beginPath(); g.moveTo(-1,6); g.lineTo(-1.6,14); g.moveTo(5,6); g.lineTo(5.4,14); g.stroke();
    g.strokeStyle=GULL_LEG; g.lineWidth=1.7;
    g.beginPath(); g.moveTo(-1,6); g.lineTo(-1.6,14); g.moveTo(5,6); g.lineTo(5.4,14); g.stroke();
    for(const fx of [-1.6,5.4]){
      g.strokeStyle=C.ink; g.lineWidth=2.2;
      g.beginPath(); g.moveTo(fx,14); g.lineTo(fx-3.4,15.6); g.moveTo(fx,14); g.lineTo(fx+3.2,15.6); g.moveTo(fx,14); g.lineTo(fx+0.2,15.8); g.stroke();
      g.strokeStyle=GULL_LEG; g.lineWidth=1.2;
      g.beginPath(); g.moveTo(fx,14); g.lineTo(fx-3.4,15.6); g.moveTo(fx,14); g.lineTo(fx+3.2,15.6); g.moveTo(fx,14); g.lineTo(fx+0.2,15.8); g.stroke();
    }
    /* the white body: full breast, back sweeping to a raised tail */
    g.beginPath();
    g.moveTo(13.4,-2.6+br);
    g.quadraticCurveTo(14.6,3.4,10.0,6.4);            // breast
    g.quadraticCurveTo(3.0,9.4,-5.0,8.2);             // belly
    g.quadraticCurveTo(-12.0,7.2,-16.4,3.6);          // rear
    g.lineTo(-24.0,-0.8);                             // under the tail
    g.lineTo(-23.2,-3.4);
    g.quadraticCurveTo(-14.0,-8.6+br,-4.0,-9.2+br);   // back line
    g.quadraticCurveTo(6.0,-9.0+br,13.4,-2.6+br);
    g.closePath();
    g.fillStyle=C.white; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.9; g.stroke();
    /* grey mantle + folded wing lying along the back */
    g.beginPath();
    g.moveTo(6.6,-7.4+br);
    g.quadraticCurveTo(-2.0,-9.6+br,-9.0,-7.4+br);
    g.quadraticCurveTo(-13.6,-5.6,-16.6,-2.8);
    g.lineTo(-22.6,-1.4);                             // wingtip over the tail
    g.quadraticCurveTo(-14.0,1.8,-6.0,1.4);
    g.quadraticCurveTo(1.6,0.8,6.6,-7.4+br);
    g.closePath();
    g.fillStyle=GULL_MANTLE; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
    // feather layers in the folded wing: coverts, tertials, crossed primaries
    g.strokeStyle=GULL_MANTLE2; g.lineWidth=1.2; g.globalAlpha=0.9;
    g.beginPath(); g.moveTo(2.0,-5.6+br); g.quadraticCurveTo(-5.0,-4.0,-10.0,-1.2); g.stroke();
    g.beginPath(); g.moveTo(0.4,-2.4+br); g.quadraticCurveTo(-5.4,-1.2,-9.6,0.4); g.stroke();
    g.globalAlpha=1;
    // darker primary tips with pale crescents
    g.fillStyle=GULL_PRIM;
    g.beginPath(); g.moveTo(-13.0,-2.8); g.lineTo(-22.8,-1.5);
    g.quadraticCurveTo(-16.0,1.0,-11.0,0.6); g.closePath(); g.fill();
    g.strokeStyle='#eceada'; g.lineWidth=1.0; g.globalAlpha=0.85;
    g.beginPath(); g.moveTo(-19.4,-1.5); g.quadraticCurveTo(-18.2,-0.4,-16.6,-0.1); g.stroke();
    g.beginPath(); g.moveTo(-16.2,-1.3); g.quadraticCurveTo(-15.0,-0.2,-13.4,0.1); g.stroke();
    g.globalAlpha=1;
    // a little smudge of shoulder shade where wing meets breast
    g.fillStyle=GULL_MANTLE2; g.globalAlpha=0.4;
    g.beginPath(); g.ellipse(5.4,-4.6+br,2.6,1.6,-0.5,0,6.3); g.fill(); g.globalAlpha=1;
    gullHead(g,9.5,-13.5+br*0.6,0);
    if(e.carry){ // the paper bag of fries, held in the bill
      g.save(); g.translate(21,-8.5+br*0.6); g.rotate(0.30);
      inkRect(g,-3,0,14,13,3,C.paper2,C.ink,1.6,0.8,2);
      g.fillStyle=C.warm2; g.strokeStyle=C.ink; g.lineWidth=1.1;
      for(let i=0;i<3;i++){ g.save(); g.translate(0+i*3.6,0); g.rotate(-0.25+i*0.22);
        g.fillRect(0,-6,2.6,7); g.strokeRect(0,-6,2.6,7); g.restore(); }
      g.restore();
    }
  } else {
    /* FLYING. Long angled wings on a slim white body, head reaching forward.
       The far wing beats slightly behind the near one. */
    const ph=e.flap, f=Math.sin(ph), f2=Math.sin(ph-0.55);
    const glide = e.mode==='patrol' && !e.dive && Math.cos(ph)<-0.2;
    const wing=(pivX,pivY,flapAmt,dim)=>{
      /* one wing: inner arm panel + outer hand panel folding at the carpal.
         The whole outer hand is the dark primary panel, so the tip reads as
         one shape instead of a fan of sticks. */
      const a=-0.18-flapAmt*0.60;                    // arm angle
      const b=a-0.30-flapAmt*0.45;                   // hand angle beyond the carpal
      const AL=12.5, HL=15.5;                        // arm / hand lengths
      const cx=pivX-Math.cos(a)*AL, cy=pivY+Math.sin(a)*AL*1.35;
      const tx=cx-Math.cos(b)*HL,  ty=cy+Math.sin(b)*HL*1.35;
      g.save(); if(dim){ g.globalAlpha=0.62; }
      const path=()=>{
        g.beginPath(); g.moveTo(pivX+1.5,pivY-1.5);
        g.quadraticCurveTo((pivX+cx)/2+1,(pivY+cy)/2-4.5,cx,cy-2);   // leading arm
        g.quadraticCurveTo((cx+tx)/2+1,(cy+ty)/2-2.5,tx,ty);        // leading hand
        g.quadraticCurveTo((cx+tx)/2-1,(cy+ty)/2+3.6,cx-0.6,cy+3.6);// trailing hand
        g.quadraticCurveTo((pivX+cx)/2-1,(pivY+cy)/2+6.2,pivX-1.5,pivY+4.5); // secondaries
        g.closePath();
      };
      path();
      g.fillStyle=dim?GULL_MANTLE2:GULL_MANTLE; g.fill();
      // dark primary hand-panel, clipped inside the wing
      g.save(); path(); g.clip();
      g.fillStyle=dim?'#767b74':GULL_PRIM;
      g.beginPath();
      g.moveTo(cx+(tx-cx)*0.28,cy-6+(ty-cy)*0.28);
      g.lineTo(tx+ (tx-cx)*0.2, ty+(ty-cy)*0.2);
      g.lineTo(cx+(tx-cx)*0.16,cy+6+(ty-cy)*0.16);
      g.closePath(); g.fill();
      // two pale mirror-spots just inside the tip
      g.fillStyle='#eceada'; g.globalAlpha=dim?0.5:0.9;
      for(const q of [0.80,0.92]){
        g.beginPath();
        g.ellipse(cx+(tx-cx)*q,cy+(ty-cy)*q,1.5,1.0,Math.atan2(ty-cy,tx-cx),0,6.3);
        g.fill();
      }
      g.globalAlpha=dim?0.62:1;
      g.restore();
      path();
      g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
      // feather separation along the secondaries
      g.strokeStyle=GULL_MANTLE2; g.lineWidth=1.0; g.globalAlpha=(dim?0.4:0.75);
      g.beginPath(); g.moveTo(pivX-0.5,pivY+2.2);
      g.quadraticCurveTo((pivX+cx)/2-0.5,(pivY+cy)/2+3.8,cx-0.4,cy+1.8); g.stroke();
      g.globalAlpha=1;
      g.restore();
    };
    // far wing first, dimmed, beating a touch behind
    wing(-1.5,-5.0,glide?0.16:f2,true);
    // body: slim, white, tapering into a small fanned tail
    g.beginPath();
    g.moveTo(12.6,-2.0);
    g.quadraticCurveTo(13.2,2.6,7.0,4.6);            // breast
    g.quadraticCurveTo(-2.0,6.4,-9.0,4.0);           // belly
    g.quadraticCurveTo(-15.0,2.4,-21.6,1.6);         // taper to the tail
    g.lineTo(-22.4,-0.4);                            // tail tip, slightly notched
    g.lineTo(-21.2,-2.2);
    g.quadraticCurveTo(-14.0,-3.6,-9.0,-3.5);
    g.quadraticCurveTo(0.0,-5.8,12.6,-2.0);
    g.closePath();
    g.fillStyle=C.white; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
    // tail feather ticks + faint grey edge
    g.strokeStyle=GULL_MANTLE2; g.lineWidth=1.0; g.globalAlpha=0.8;
    g.beginPath(); g.moveTo(-21.4,-1.6); g.lineTo(-16.2,-1.9); g.stroke();
    g.beginPath(); g.moveTo(-21.8,0.6); g.lineTo(-16.4,1.0); g.stroke();
    g.globalAlpha=1;
    // near wing over the body
    wing(0.5,-3.5,glide?0.10:f,false);
    // head reaching forward on a short neck
    gullHead(g,11.5,-6.5,squawking?0.9:0);
    if(e.carry){ // the stolen bag swinging from the bill
      g.save(); g.translate(21.5,-2.5); g.rotate(0.28+Math.sin(e.t*5)*0.08);
      inkRect(g,-2,0,13,12,3,C.paper2,C.ink,1.6,0.8,2);
      g.fillStyle=C.warm2; g.strokeStyle=C.ink; g.lineWidth=1.0;
      for(let i=0;i<3;i++){ g.save(); g.translate(0.6+i*3.4,0); g.rotate(-0.25+i*0.22);
        g.fillRect(0,-5.4,2.4,6.4); g.strokeRect(0,-5.4,2.4,6.4); g.restore(); }
      g.restore();
    }
  }
  g.restore();
}
function drawCart(e){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  drawSprite('luggage',6,-16,40,30,e.x|0);
  inkRect(g,0,10,e.w,10,3,C.g2,C.ink,2,1,2);
  g.strokeStyle=C.ink; g.lineWidth=2.4;
  inkLine(g,e.dir>0?e.w-4:4,10,e.dir>0?e.w+6:-6,-16,7,1);
  for(const wx of [8,e.w-8]){ inkEllipse(g,wx,e.h-4,7,7,wx,C.ink2,C.ink,1.8); }
  g.restore();
}
function drawPerson(e,kind){
  const g=ctx; g.save();
  /* anchored at the FEET so the scaled-up figure grows upward */
  const K=e.big||1;
  g.translate(e.x+e.w/2,e.y+e.h);
  g.scale((e.dir<0?-1:1)*K,K);
  g.translate(0,-e.h);
  const walk=Math.sin(e.t*7)*(kind==='deckhand'&&e.alert>=1?1.7:1);
  const hop=(e.hop>0)?Math.sin((0.35-e.hop)/0.35*Math.PI)*7:0; g.translate(0,-hop);
  const H0=e.h;
  const deck=kind==='deckhand';
  const SKIN='#e3c2a0';
  const TROU=deck?'#3e4147':'#4a4436';
  const coat = deck?C.warm2:(e.hat? C.teal : C.berry);
  const coatDk = deck?'#c48f4e':(e.hat? '#6d8781' : '#755c71');
  /* legs: trousers with a slight knee bend, real shoes */
  const legP=(sw,near)=>{
    const fx=sw*7, kx=sw*3.2;
    g.globalAlpha=near?1:0.6;
    g.strokeStyle=C.ink; g.lineWidth=6.4; g.lineCap='round';
    g.beginPath(); g.moveTo(0,H0-22); g.quadraticCurveTo(kx,H0-12,fx,H0-1); g.stroke();
    g.strokeStyle=TROU; g.lineWidth=4.8;
    g.beginPath(); g.moveTo(0,H0-22); g.quadraticCurveTo(kx,H0-12,fx,H0-1); g.stroke();
    // shoe
    g.fillStyle=deck?'#6b5a3d':'#33302a'; g.strokeStyle=C.ink; g.lineWidth=1.3;
    g.beginPath(); g.ellipse(fx+2.2,H0-0.6,4.4,2.2,0,0,6.3); g.fill(); g.stroke();
    g.globalAlpha=1;
  };
  legP(-walk,false); legP(walk,true);
  /* the coat: shoulders, a hem, a hint of the far sleeve */
  g.beginPath();
  g.moveTo(-11,H0-18);
  g.lineTo(-11.8,H0-38);
  g.quadraticCurveTo(-11.4,H0-43.5,-6,H0-44);      // shoulder line
  g.lineTo(6,H0-44);
  g.quadraticCurveTo(11.4,H0-43.5,11.8,H0-38);
  g.lineTo(11,H0-18);
  g.closePath();
  g.fillStyle=coat; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2; g.stroke();
  // shade down the back of the coat + hem stitch
  g.save(); g.globalAlpha=0.4; g.fillStyle=coatDk;
  g.beginPath(); g.moveTo(-11,H0-18); g.lineTo(-11.8,H0-38);
  g.quadraticCurveTo(-11.4,H0-43.5,-6,H0-44); g.lineTo(-3,H0-44); g.lineTo(-4,H0-18); g.closePath(); g.fill();
  g.restore();
  g.strokeStyle=C.ink; g.lineWidth=1.1; g.globalAlpha=0.5;
  g.beginPath(); g.moveTo(-10.5,H0-22); g.lineTo(10.5,H0-22); g.stroke(); g.globalAlpha=1;
  if(deck){
    /* hi-vis vest: two reflective bands and a shoulder strap */
    g.save(); g.globalAlpha=0.95;
    g.fillStyle='#e8d44e';
    g.beginPath(); g.moveTo(-9.5,H0-42.5); g.lineTo(-4.5,H0-42.5); g.lineTo(-4,H0-20); g.lineTo(-9.5,H0-20); g.closePath(); g.fill();
    g.strokeStyle=C.ink; g.lineWidth=1.2; g.stroke();
    g.fillStyle='#b9b9b3';
    g.fillRect(-9.5,H0-36,5.3,2.6); g.fillRect(-9.3,H0-28,5.1,2.6);
    g.restore();
  } else {
    /* a scarf tucked into the collar */
    g.strokeStyle=e.hat?'#a8552f':'#5d7b74'; g.lineWidth=3.6; g.lineCap='round';
    g.beginPath(); g.moveTo(-5,H0-42.5); g.quadraticCurveTo(0,H0-40.5,5,H0-42.5); g.stroke();
  }
  /* the head in profile: brow, nose, chin, an ear, real hair */
  const hy=H0-52;
  g.strokeStyle=SKIN; g.lineWidth=5.4;                       // neck
  g.beginPath(); g.moveTo(0,hy+8); g.lineTo(0,H0-43); g.stroke();
  g.beginPath();
  g.moveTo(-6.8,hy+4.0);
  g.quadraticCurveTo(-8.4,hy-2.5,-4.5,hy-6.5);               // back of the skull
  g.quadraticCurveTo(0.5,hy-9.5,4.5,hy-6.5);                 // crown
  g.quadraticCurveTo(7.0,hy-4.5,7.2,hy-1.8);                 // brow
  g.lineTo(9.8,hy+0.8);                                      // the nose
  g.quadraticCurveTo(9.8,hy+2.2,7.8,hy+2.4);
  g.quadraticCurveTo(7.4,hy+5.0,5.0,hy+6.6);                 // mouth to chin
  g.quadraticCurveTo(1.0,hy+8.4,-2.5,hy+7.4);                // jaw
  g.closePath();
  g.fillStyle=SKIN; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
  // ear + eye + mouth line
  g.strokeStyle='#b08d6c'; g.lineWidth=1.0;
  g.beginPath(); g.arc(-1.5,hy+1.5,2.0,-1.2,1.2); g.stroke();
  g.fillStyle=C.ink; g.beginPath(); g.ellipse(4.6,hy-0.6,1.0,1.2,0,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.0; g.globalAlpha=0.75;
  g.beginPath(); g.moveTo(7.6,hy+3.4); g.quadraticCurveTo(6.2,hy+4.2,4.8,hy+3.9); g.stroke();
  g.globalAlpha=1;
  /* hair or hat */
  if(deck){
    // a knit beanie pulled low, with a folded brim
    g.beginPath();
    g.moveTo(-7.4,hy-2.0);
    g.quadraticCurveTo(-8.0,hy-9.0,-1.5,hy-10.8);
    g.quadraticCurveTo(5.5,hy-11.8,7.4,hy-4.6);
    g.lineTo(7.4,hy-2.4);
    g.quadraticCurveTo(0,hy-5.4,-7.4,hy-2.0);
    g.closePath();
    g.fillStyle='#54514a'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=1.5;
    g.beginPath(); g.moveTo(-7.5,hy-2.6); g.quadraticCurveTo(0,hy-6.0,7.4,hy-3.2); g.stroke();
  } else if(e.hat){
    // a rust watch cap with a bobble
    g.beginPath();
    g.moveTo(-7.4,hy-2.2);
    g.quadraticCurveTo(-7.6,hy-9.6,-0.5,hy-10.6);
    g.quadraticCurveTo(6.4,hy-11.0,7.2,hy-4.2);
    g.lineTo(7.2,hy-2.6);
    g.quadraticCurveTo(0,hy-5.6,-7.4,hy-2.2);
    g.closePath();
    g.fillStyle=C.rust; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
    g.fillStyle='#d9c7b8'; g.beginPath(); g.arc(-0.5,hy-11.4,2.0,0,6.3); g.fill();
    g.strokeStyle=C.ink; g.lineWidth=1.1; g.stroke();
  } else {
    // short dark hair, cut above the ear
    g.beginPath();
    g.moveTo(-6.8,hy+1.5);
    g.quadraticCurveTo(-8.6,hy-5.0,-4.0,hy-8.0);
    g.quadraticCurveTo(1.0,hy-10.6,5.2,hy-7.2);
    g.quadraticCurveTo(6.8,hy-5.6,7.0,hy-3.4);
    g.quadraticCurveTo(3.0,hy-6.8,-1.0,hy-6.0);
    g.quadraticCurveTo(-5.0,hy-5.0,-5.2,hy+0.8);
    g.closePath();
    g.fillStyle='#3c352c'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
  }
  /* arms and props */
  if(deck){
    // one hand on the push-broom, working
    g.strokeStyle=C.ink; g.lineWidth=6.2; g.lineCap='round';
    g.beginPath(); g.moveTo(2,H0-38); g.quadraticCurveTo(9,H0-34,14,H0-29); g.stroke();
    g.strokeStyle=coat; g.lineWidth=4.6;
    g.beginPath(); g.moveTo(2,H0-38); g.quadraticCurveTo(9,H0-34,14,H0-29); g.stroke();
    g.strokeStyle=SKIN; g.lineWidth=3.4;
    g.beginPath(); g.moveTo(13,H0-30); g.lineTo(16,H0-27); g.stroke();
    // broom
    g.lineWidth=3; g.strokeStyle=C.g3;
    g.beginPath(); g.moveTo(10,H0-42); g.lineTo(20,H0-2); g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=1.4;
    inkLine(g,10,H0-42,20,H0-2,4,0.8);
    inkRect(g,14,H0-4,14,4,7,C.g1,C.ink,1.5,0.7,1);
    g.strokeStyle=C.ink; g.lineWidth=0.9; g.globalAlpha=0.7;
    for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(15.5+i*2.6,H0); g.lineTo(15+i*2.6,H0+3.4); g.stroke(); }
    g.globalAlpha=1;
  } else {
    // near arm holding the paper coffee cup, steam rising
    g.strokeStyle=C.ink; g.lineWidth=6.2; g.lineCap='round';
    g.beginPath(); g.moveTo(2,H0-38); g.quadraticCurveTo(8,H0-33,11,H0-28); g.stroke();
    g.strokeStyle=coat; g.lineWidth=4.6;
    g.beginPath(); g.moveTo(2,H0-38); g.quadraticCurveTo(8,H0-33,11,H0-28); g.stroke();
    g.strokeStyle=SKIN; g.lineWidth=3.2;
    g.beginPath(); g.moveTo(10.6,H0-28.6); g.lineTo(12.4,H0-27.2); g.stroke();
    // cup with sleeve + lid
    g.beginPath(); g.moveTo(9,H0-32); g.lineTo(17.4,H0-32); g.lineTo(16.4,H0-21.6); g.lineTo(10,H0-21.6); g.closePath();
    g.fillStyle=C.paper; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
    g.fillStyle=C.g2; g.fillRect(9.6,H0-29,7.2,3.4);
    g.strokeStyle=C.ink; g.lineWidth=1.2;
    g.beginPath(); g.moveTo(8.6,H0-32.4); g.lineTo(17.8,H0-32.4); g.stroke();
    g.globalAlpha=0.5; g.lineWidth=1.1;
    g.beginPath(); g.moveTo(13,H0-35); g.quadraticCurveTo(14.4,H0-37.5,13.2,H0-40);
    g.stroke(); g.globalAlpha=1;
  }
  g.restore();
  // alert bubble
  if(kind==='deckhand'&&e.alert>0.15){
    const g2=ctx; g2.save(); g2.globalAlpha=Math.min(1,e.alert);
    g2.translate(e.x+e.w/2, e.y+e.h-e.h*(e.big||1)-16);
    inkEllipse(g2,0,0,11,11,3,C.paper,C.ink,2);
    g2.fillStyle=C.ink; g2.font='bold 15px Georgia,serif'; g2.textAlign='center'; g2.fillText('!',0,5);
    g2.restore();
  }
}
function drawDog(e){
  /* a scruffy little terrier straining at the leash: deep chest, wagging
     curl of a tail, one flopped ear, a real muzzle to bark with */
  const g=ctx; g.save(); g.translate(e.x,e.y);
  g.scale(e.dir<0?-1:1,1);
  const wag=Math.sin(e.t*11)*0.55;
  const lunging=(e.lunge||0)>0, bark=e.bark>0.55;
  const COAT='#b3aa98', COAT2='#8f8878', PALE='#d9d2c2';
  // leash to the unseen owner, tauter when he lunges
  g.strokeStyle=C.ink; g.lineWidth=1.6; g.globalAlpha=0.6;
  g.beginPath(); g.moveTo(8,8);
  if(lunging) g.quadraticCurveTo(-32,-24,-64,-56);
  else        g.quadraticCurveTo(-40,-24,-64,-56);
  g.stroke(); g.globalAlpha=1;
  // the tail: a happy curl, wagging from the root
  g.save(); g.translate(-17,8); g.rotate(-0.5+wag);
  g.strokeStyle=C.ink; g.lineWidth=5.6; g.lineCap='round';
  g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-7,-7,-4.5,-12.5); g.stroke();
  g.strokeStyle=COAT; g.lineWidth=3.6;
  g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-7,-7,-4.5,-12.5); g.stroke();
  g.restore();
  /* legs first (far pair), body over them */
  const st=Math.sin(e.t*9)*3;
  const LEGC='#756e60';
  const leg=(x0,y0,x1,alpha)=>{
    const hock=(x1<x0)?-2.6:1.8;                  // hind legs angle back at the hock
    g.globalAlpha=alpha;
    g.strokeStyle=C.ink; g.lineWidth=4.6; g.lineCap='round';
    g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(x0+hock,(y0+e.h)/2+2,x1,e.h-1); g.stroke();
    g.strokeStyle=LEGC; g.lineWidth=3.0;
    g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(x0+hock,(y0+e.h)/2+2,x1,e.h-1); g.stroke();
    // little paw
    g.fillStyle=LEGC; g.strokeStyle=C.ink; g.lineWidth=1.0;
    g.beginPath(); g.ellipse(x1+1.4,e.h-0.6,2.8,1.6,0,0,6.3); g.fill(); g.stroke();
    g.globalAlpha=1;
  };
  leg(-11,20,-12+st*0.8,0.55); leg(13,19,14-st*0.8,0.55);
  /* the body: deep chest at the front, tucked waist behind */
  g.beginPath();
  g.moveTo(19,4);
  g.quadraticCurveTo(22,13,17,19);                 // chest drops deep
  g.quadraticCurveTo(9,24,-2,22.5);                // belly, tucking up
  g.quadraticCurveTo(-13,21,-17.5,15);             // waist
  g.quadraticCurveTo(-21,8,-16,4.5);               // rump
  g.quadraticCurveTo(-6,0.5,6,1);                  // back line
  g.quadraticCurveTo(14,1.5,19,4);
  g.closePath();
  g.fillStyle=COAT; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.1; g.stroke();
  // coat shading + scruff ticks
  g.save(); g.clip();
  g.fillStyle=COAT2; g.globalAlpha=0.5;
  g.beginPath(); g.ellipse(-8,16,12,7,0.1,0,6.3); g.fill();
  g.fillStyle=PALE; g.globalAlpha=0.55;
  g.beginPath(); g.ellipse(12,17,8,5,-0.2,0,6.3); g.fill();     // pale chest
  g.globalAlpha=0.5; g.strokeStyle=COAT2; g.lineWidth=0.9;
  for(let i=0;i<8;i++){
    const bx=-14+i*4, by=3+hash01(i*2.7)*4;
    g.beginPath(); g.moveTo(bx,by); g.lineTo(bx-1.6,by+2.8); g.stroke();
  }
  g.restore(); g.globalAlpha=1;
  // near legs
  leg(-13,20,-14+st,1); leg(15,19,16-st,1);
  /* the head on a real neck, thrown up when he barks */
  g.save(); g.translate(17,3); g.rotate(bark?-0.16:0);
  // skull
  g.beginPath();
  g.moveTo(-6.5,6.5);
  g.quadraticCurveTo(-8.0,-1.0,-3.5,-5.5);
  g.quadraticCurveTo(1.5,-9.0,6.0,-6.0);
  g.quadraticCurveTo(9.0,-4.0,9.5,-0.5);
  g.lineTo(9.5,3.5);
  g.quadraticCurveTo(6.0,7.5,0.5,8.0);
  g.closePath();
  g.fillStyle=COAT; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.9; g.stroke();
  /* the muzzle: a real box with a button nose and a jaw that opens */
  g.beginPath();
  g.moveTo(8.5,-1.5);
  g.quadraticCurveTo(14.5,-2.0,16.5,0.0);
  g.lineTo(16.0,2.5);
  g.quadraticCurveTo(12.0,3.5,8.5,3.0);
  g.closePath();
  g.fillStyle=PALE; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.6; g.stroke();
  g.fillStyle='#1d1a15';
  g.beginPath(); g.ellipse(16.2,0.2,2.1,1.7,0.2,0,6.3); g.fill();  // nose
  if(bark){                                        // open jaw, pink tongue
    g.beginPath(); g.moveTo(8.5,3.2);
    g.quadraticCurveTo(12.5,7.8,15.5,6.4);
    g.quadraticCurveTo(12.0,8.8,8.8,6.4);
    g.closePath();
    g.fillStyle='#c88a80'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.3; g.stroke();
  } else {
    g.strokeStyle=C.ink; g.lineWidth=1.1;
    g.beginPath(); g.moveTo(15.4,2.6); g.quadraticCurveTo(12.5,4.4,10.0,3.8); g.stroke();
  }
  // eye with a keen glint
  g.fillStyle='#171410'; g.beginPath(); g.arc(3.2,-1.8,2.0,0,6.3); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.arc(3.9,-2.5,0.7,0,6.3); g.fill();
  /* one pricked ear, one flopped — the scruffy look */
  g.beginPath(); g.moveTo(-3.5,-4.5);
  g.quadraticCurveTo(-5.5,-13.0,-0.5,-10.5);
  g.quadraticCurveTo(1.5,-9.0,1.0,-5.5);
  g.closePath();
  g.fillStyle=COAT2; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.6; g.stroke();
  g.beginPath(); g.moveTo(3.0,-6.5);
  g.quadraticCurveTo(6.5,-11.5,8.5,-8.0);
  g.quadraticCurveTo(9.5,-5.5,6.0,-4.0);
  g.closePath();
  g.fillStyle=COAT2; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.6; g.stroke();
  g.restore();
  /* a red collar where the leash clips on */
  g.strokeStyle='#a8432e'; g.lineWidth=3.2;
  g.beginPath(); g.moveTo(9,6.5); g.quadraticCurveTo(13,9.5,17,9.0); g.stroke();
  g.fillStyle='#d9c06a'; g.strokeStyle=C.ink; g.lineWidth=0.9;
  g.beginPath(); g.arc(10,7.6,1.5,0,6.3); g.fill(); g.stroke();
  if(bark){ g.strokeStyle=C.ink; g.lineWidth=1.6;
    for(let i=0;i<3;i++){ g.beginPath(); g.arc(36,2,7+i*5,-0.6,0.6); g.stroke(); } }
  g.restore();
}
function drawBag(x,y,s){
  const g=ctx; g.save(); g.translate(x,y); g.scale(s||1,s||1);
  inkRect(g,-9,-8,19,17,5,C.paper2,C.ink,2,0.9,2);
  hatch(g,-8,0,17,8,5,C.ink,0.14,1);
  g.fillStyle=C.warm2; g.strokeStyle=C.ink; g.lineWidth=1.3;
  for(let i=0;i<3;i++){ g.save(); g.translate(-5+i*5,-8); g.rotate(-0.25+i*0.22);
    g.beginPath(); g.rect(0,-8,3.4,9); g.fill(); g.stroke(); g.restore(); }
  g.restore();
}
