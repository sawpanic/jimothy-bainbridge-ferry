/* ============================================================
   JIMOTHY — physics & movement (short spine, big heart)
   ============================================================ */
const PW=34, STAND_H=36, CROUCH_H=20;
const GAIT_LEN=50;      // world pixels covered by one full stride
const GRAV=2100, MAXFALL=980;
const RUN=252, ACC=2100, FRIC=2700, AIRACC=1500, AIRFRIC=300;
const HOP=432, CHARGE_MAX=0.62, CHARGE_BONUS=436;
/* generous timing windows: he is a raccoon, not a speedrunner */
const COYOTE=0.14, BUFFER=0.18;

function makePlayer(x,y){
  return { x:x, y:y, w:PW, h:STAND_H, vx:0, vy:0, onGround:false, facing:1,
    state:'idle', animT:0, stateT:0, chargeT:0, charging:false, coyote:0, buffer:0,
    hurtT:0, invuln:0, hidden:false, bar:null, barCool:0, dropT:0, kipLock:false,
    squash:1, stretch:1, gait:0, blink:0, blinkT:rnd(1,3), tail:[], ear:0, prevBottom:y+STAND_H,
    respawn:{x:x,y:y}, hasBag:false, hasBread:false, riding:null, sniffT:0, lockT:0, slideT:0, landT:0, wet:0, cheerT:0, eatT:0,
    waveT:0, waveBig:false, rayWonderT:0, berryNoseT:0, berryPawsT:0, dead:false,
    swingJumpLock:false, swingCharging:false, swingChargeT:0, swingAssistT:0, swingLaunchId:'',
    hangSway:0, hangPhase:0,
    /* M2: idle ladder + secondary motion + stride events */
    idleT:0, idlePose:null, idlePoseT:0, idleSeq:0,
    vxSm:0, flickT:0, prevFacing:1, prevFrontPh:0, prevBackPh:0 };
}
/* ---- frame-accurate footfalls: fired when a paw actually plants ---- */
function surfaceUnder(p){
  const fx=p.x+p.w/2, fy=p.y+p.h+4;
  for(const f of LV.fields){ if(f.kind==='shallow' && fx>f.x&&fx<f.x+f.w && fy>f.y-6) return 'shallow'; }
  let best=null;
  for(const s of LV.solids){
    if(fx>s.x&&fx<s.x+s.w && fy>s.y-2&&fy<s.y+s.h){ best=s; break; }
  }
  if(!best){ for(const o of LV.oneways){ if(fx>o.x&&fx<o.x+o.w&&Math.abs(p.y+p.h-o.y)<8){ best=o; break; } } }
  return best?best.type||'plank':'sand';
}
function footfall(G,p,which){
  const surf=surfaceUnder(p);
  const fx=p.x+p.w/2+(which==='front'?p.facing*10:-p.facing*7);
  const fy=p.y+p.h;
  if(surf==='sand'||surf==='wildsand'){
    spawnP('dust',fx,fy,1,{ry:16,rx:20,life:0.32,r:2.6,col:'#b9b1a0'});
    if(Math.abs(p.vx)>140) spawnP('crumb',fx,fy-1,1,{ry:-60,rx:40,life:0.35,r:1.8,col:'#a8a294'});
    if(typeof Marks!=='undefined') stampPaw(fx,fy,p.facing,surf);
  } else if(surf==='leaves'){
    spawnP('crumb',fx,fy-1,2,{ry:-74,rx:52,life:0.46,r:2.8,col:which==='front'?'#bd742f':'#8f4330'});
    if(typeof Marks!=='undefined') stampPaw(fx,fy,p.facing,'wet');
  } else if(surf==='shallow'){
    spawnP('splash',fx,fy,2,{ry:-80,rx:40,life:0.35,r:2.4});
  } else if(surf==='moss'||surf==='barkfloor'){
    spawnP('dust',fx,fy,1,{ry:14,rx:18,life:0.30,r:2.4,col:'#77855c'});
  } else if(surf!=='carpet'){
    // boardwalk / deck / steel: a small dry scuff
    if(Math.abs(p.vx)>90) spawnP('dust',fx,fy,1,{ry:12,rx:16,life:0.26,r:2.1});
    if(p.wet>0.3 && typeof Marks!=='undefined') stampPaw(fx,fy,p.facing,'wet');
  }
  if(typeof Sfx.step==='function') Sfx.step(surf,Math.min(1,Math.abs(p.vx)/260));
}
function canStand(p){
  const t={x:p.x,y:p.y+p.h-STAND_H,w:p.w,h:STAND_H};
  for(const s of LV.solids) if(rectHit(t,s)) return false;
  return true;
}
function setH(p,h){ if(p.h===h) return; p.y += (p.h-h); p.h=h; }

const STEP_UP=13;
function moveX(p,dx){
  p.x+=dx;
  for(const s of LV.solids){
    if(!rectHit(p,s)) continue;
    // gentle step: if the ledge is low and there is headroom, walk up it
    const rise=(p.y+p.h)-s.y;
    if(rise>0 && rise<=STEP_UP && p.vy>=-20){
      const t={x:p.x,y:s.y-p.h,w:p.w,h:p.h};
      let blocked=false;
      for(const o of LV.solids){ if(o!==s && rectHit(t,o)){ blocked=true; break; } }
      if(!blocked){ p.y=s.y-p.h; p.onGround=true; p.vy=Math.min(p.vy,0); continue; }
    }
    if(dx>0){ p.x=s.x-p.w; } else if(dx<0){ p.x=s.x+s.w; }
    p.vx=0;
  }
  /* levels may begin left of zero (Frog Rock sits in negative x) */
  p.x=clamp(p.x,(LV.minX!==undefined?LV.minX+40:-200),LV.width-p.w);
}
function moveY(p,dy){
  const pb=p.prevBottom;
  p.y+=dy; p.onGround=false;
  for(const s of LV.solids){
    if(!rectHit(p,s)) continue;
    if(dy>0){ p.y=s.y-p.h; p.vy=0; p.onGround=true; }
    else {
      /* corner forgiveness: a hop that clips the lip of an overhang by a few
         pixels slides past it instead of bonking flat */
      const overL=(p.x+p.w)-s.x, overR=(s.x+s.w)-p.x;
      const ov=Math.min(overL,overR);
      if(ov>0 && ov<=9){
        const nx = overL<overR ? s.x-p.w-0.1 : s.x+s.w+0.1;
        const t={x:nx,y:p.y,w:p.w,h:p.h};
        let blocked=false;
        for(const o of LV.solids){ if(o!==s && rectHit(t,o)){ blocked=true; break; } }
        if(!blocked){ p.x=nx; continue; }
      }
      p.y=s.y+s.h; p.vy=Math.max(0,p.vy);
    }
  }
  if(dy>0 && p.dropT<=0){
    for(const o of LV.oneways){
      if(p.x+p.w<=o.x||p.x>=o.x+o.w) continue;
      if(pb<=o.y+2 && p.y+p.h>=o.y && p.y+p.h<=o.y+20){ p.y=o.y-p.h; p.vy=0; p.onGround=true; }
    }
  }
}

function grabBar(p){
  if(p.barCool>0) return null;
  for(const b of LV.bars){
    if(p.x+p.w<b.x+2||p.x>b.x+b.w-2) continue;
    if(p.y > b.y-16 && p.y < b.y+32) return b;
  }
  return null;
}

function updatePlayer(G,dt){
  const p=G.p, I=Input;
  p.animT+=dt; p.stateT+=dt; p.prevBottom=p.y+p.h;
  /* The gait phase advances with DISTANCE TRAVELLED, not with time. That is
     what stops the paws skating: one stride always covers GAIT_LEN world
     pixels, so a planted paw stays exactly where it was put no matter how
     fast he is going. */
  p.gait=(p.gait||0)+Math.abs(p.vx||0)*dt/GAIT_LEN;
  /* stride events: a paw plants when its stance phase wraps */
  const frontPh=(p.gait+0.5)%1, backPh=p.gait%1;
  if(p.onGround && Math.abs(p.vx)>40 && p.state!=='slide'){
    if(frontPh<p.prevFrontPh) footfall(G,p,'front');
    if(backPh<p.prevBackPh)  footfall(G,p,'back');
  }
  p.prevFrontPh=frontPh; p.prevBackPh=backPh;
  /* secondary motion sources: smoothed velocity for ear/tail lag, and a
     fur-flick timer on hard direction changes */
  p.vxSm=lerp(p.vxSm||0,p.vx,Math.min(1,dt*7));
  p.flickT=Math.max(0,(p.flickT||0)-dt);
  if(p.facing!==p.prevFacing && Math.abs(p.vx)>60) p.flickT=0.28;
  p.prevFacing=p.facing;
  p.coyote-=dt; p.buffer-=dt; p.invuln-=dt; p.barCool-=dt; p.dropT-=dt;
  p.landT=Math.max(0,p.landT-dt); p.cheerT=Math.max(0,p.cheerT-dt);
  p.waveT=Math.max(0,(p.waveT||0)-dt);
  p.rayWonderT=Math.max(0,(p.rayWonderT||0)-dt);
  p.berryNoseT=Math.max(0,(p.berryNoseT||0)-dt);
  p.berryPawsT=Math.max(0,(p.berryPawsT||0)-dt);
  p.swingAssistT=Math.max(0,(p.swingAssistT||0)-dt);
  p.blinkT-=dt; if(p.blinkT<=0){ p.blink=0.12; p.blinkT=rnd(1.8,4.6); }
  p.blink=Math.max(0,p.blink-dt);
  if(I.jumpPressed){
    p.buffer=BUFFER;
    if(LV.theme==='waterfront'&&(G.hornEchoT||0)>0){
      G.hornEchoT=0;
      G.objective='Follow the ferry horn.';
      chapterOneUnlockStamp('ch1-stamp-horn-echo',G,null,p.x+p.w/2,p.y);
    }
  }

  const dir = (I.right?1:0)-(I.left?1:0);
  if(p.lockT<=0&&(dir||I.jumpPressed||I.jumpHeld||I.down)) p.waveT=0;

  /* ---- SCRIPTED PAUSE (being fed, sniffing) ---- */
  if(p.lockT>0){
    p.lockT-=dt; p.vx*=0.8;
    p.vy=Math.min(MAXFALL,p.vy+GRAV*dt);
    moveX(p,p.vx*dt); moveY(p,p.vy*dt);
    return;
  }
  /* ---- RIDING THE SWING ---- */
  if(p.riding){
    const sw=p.riding;
    const sp=swingSeat(sw);
    p.x=sp[0]-p.w/2; p.y=sp[1]-p.h+2; p.vx=0; p.vy=0;
    p.state='swing'; sw.pump=dir;
    const tangentX=Math.cos(sw.ang)*sw.av*sw.L;
    const tangentY=-Math.sin(sw.ang)*sw.av*sw.L;
    if(Math.abs(tangentX)>12) p.facing=sign(tangentX);
    /* Landing with HOP still held must not fling Jimothy straight back off.
       Release once, then hold to gather himself and release again to launch. */
    if(!I.jumpHeld) p.swingJumpLock=false;
    if(I.jumpHeld&&!p.swingJumpLock){
      p.swingCharging=true;
      p.swingChargeT=Math.min(CHARGE_MAX,p.swingChargeT+dt);
    }else if(p.swingCharging&&!I.jumpHeld){
      const c=clamp(p.swingChargeT/CHARGE_MAX,0,1);
      const launchDir=sign(tangentX)||dir||p.facing||1;
      p.vx=tangentX*1.18+launchDir*(105+105*c);
      p.vy=Math.min(-360,tangentY*.78-(410+235*c));
      p.riding=null; sw.rider=null; sw.cool=0.5;
      sw.pump=0; p.state='air'; p.onGround=false; p.buffer=0;
      p.swingCharging=false; p.swingChargeT=0; p.swingJumpLock=false;
      p.swingAssistT=sw.id==='porch-roof-swing'?1.6:0; p.swingLaunchId=sw.id||'';
      Sfx.hop(Math.max(.25,c)); spawnP('dust',p.x+p.w/2,p.y+p.h,7,{ry:28,rx:72,life:0.45,r:3});
    }
    if(I.down){
      p.riding=null; sw.rider=null; sw.cool=0.5; sw.pump=0;
      p.vx=tangentX*.45; p.vy=70; p.state='air';
      p.swingCharging=false; p.swingChargeT=0; p.swingJumpLock=false;
    }
    return;
  }

  /* ---- WON / ENDING ---- */
  if(p.state==='win'){
    p.vx*=0.85; moveX(p,p.vx*dt);
    p.vy=Math.min(MAXFALL,p.vy+GRAV*dt); moveY(p,p.vy*dt);
    return;
  }

  /* ---- FLUSTERED ---- */
  if(p.hurtT>0){
    p.hurtT-=dt;
    p.vy=Math.min(MAXFALL,p.vy+GRAV*dt);
    p.vx*=0.94;
    moveX(p,p.vx*dt); moveY(p,p.vy*dt);
    if(p.hurtT<=0){ p.state='air'; }
    checkDrown(G,p); return;
  }

  /* ---- HANGING ---- */
  if(p.state==='hang'){
    const b=p.bar;
    /* Physics body sits below the bar; with the renderer's paws at -63 local
       pixels this puts both hands directly on the pipe instead of making
       Jimothy appear to perch on top of it. */
    p.vy=0; p.y=b.y+28; setH(p,STAND_H);
    p.hangPhase=(p.hangPhase||0)+dt*(4.2+Math.abs(dir)*2.2);
    p.hangSway=lerp(p.hangSway||0,dir,Math.min(1,dt*8));
    p.vx = lerp(p.vx, dir*142, 0.22);
    if(dir) p.facing=dir;
    moveX(p,p.vx*dt);
    // stay on the bar
    if(p.x+p.w<b.x-6||p.x>b.x+b.w+6){ p.state='air'; p.bar=null; p.barCool=0.2; }
    if(I.down){
      p.state='air'; p.bar=null; p.barCool=0.28; p.vy=60;
      p.charging=false; p.chargeT=0; Sfx.slide();
    }
    // charge a kip and launch (must let go of HOP first, or you'd fling straight back off)
    if(!I.jumpHeld) p.kipLock=false;
    if(I.jumpHeld && !p.kipLock){ p.charging=true; p.chargeT=Math.min(CHARGE_MAX,p.chargeT+dt); }
    else if(p.charging && !I.jumpHeld){
      const c=clamp(p.chargeT/CHARGE_MAX,0,1);
      const launchDir=dir||sign(p.hangSway)||p.facing||1;
      p.vy = -(405+305*c);
      p.vx = launchDir*(175+135*c)+p.hangSway*55;
      p.state='air'; p.bar=null; p.barCool=0.3; p.charging=false; p.chargeT=0;
      Sfx.hop(c); spawnP('dust',p.x+p.w/2,p.y+p.h,5,{ry:30,rx:50,life:0.4,r:3});
    }
    p.tailTarget=0.5;
    return;
  }

  /* ---- CROUCH / SLIDE / LOAF ---- */
  const wantCrouch = I.down && p.onGround;
  if(wantCrouch && p.state!=='slide' && p.state!=='loaf'){
    if(Math.abs(p.vx)>150){
      p.state='slide'; p.slideT=0; setH(p,CROUCH_H);
      p.vx=sign(p.vx)*Math.min(340,Math.abs(p.vx)*1.16);
      Sfx.slide(); spawnP('dust',p.x+p.w/2,p.y+p.h,7,{ry:26,rx:70,life:0.45,r:4});
    } else { p.state='loaf'; setH(p,CROUCH_H); }
  }

  if(p.state==='slide'){
    p.slideT+=dt;
    /* the belly-slide leaves a furrow in sand — displaced mass with a ridge */
    p.furrowAcc=(p.furrowAcc||0)+Math.abs(p.vx)*dt;
    if(p.onGround && p.furrowAcc>10){
      p.furrowAcc=0;
      const surf=surfaceUnder(p);
      if(surf==='sand'||surf==='wildsand'||surf==='leaves'){
        stampFurrow(p.x+p.w/2,p.y+p.h-1,sign(p.vx));
        if(surf==='leaves') spawnP('crumb',p.x+p.w/2,p.y+p.h-2,2,{ry:-84,rx:64,life:0.48,r:3,col:'#a95b2e'});
      }
    }
    p.vx -= sign(p.vx)*620*dt;
    if(dir && sign(dir)===sign(p.vx)) p.vx += dir*260*dt;
    if(p.slideT>0.06 && Math.random()<0.4) spawnP('dust',p.x+p.w/2-p.facing*10,p.y+p.h-2,1,{ry:14,rx:22,life:0.35,r:3});
    if(Math.abs(p.vx)<80){ p.state='loaf'; }
    if(!I.down && canStand(p)){ setH(p,STAND_H); p.state=Math.abs(p.vx)>40?'run':'idle'; }
    if(!p.onGround){ setH(p,CROUCH_H); }
  } else if(p.state==='loaf'){
    p.vx = lerp(p.vx, dir*104, 0.14);
    if(dir) p.facing=dir;
    if((!I.down||!p.onGround) && canStand(p)){ setH(p,STAND_H); p.state=p.onGround?'idle':'air'; }
  }

  const crouched = (p.state==='slide'||p.state==='loaf');

  /* ---- RUN / AIR ---- */
  if(!crouched){
    if(p.onGround){
      if(I.jumpHeld && !p.charging && p.buffer<=0){ p.charging=true; }
      if(p.charging){
        p.chargeT=Math.min(CHARGE_MAX,p.chargeT+dt);
        // he can still shuffle to the lip of a ledge while compressing
        if(dir){
          p.facing=dir;
          const ax=p.x+(dir>0?p.w+7:-7), ay=p.y+p.h+7;
          const footing = LV.solids.some(s=>ax>s.x&&ax<s.x+s.w&&ay>s.y&&ay<s.y+s.h)
                       || LV.oneways.some(o=>ax>o.x&&ax<o.x+o.w&&Math.abs(p.y+p.h-o.y)<9);
          p.vx = footing ? lerp(p.vx,dir*98,0.17) : p.vx*0.80;
        } else p.vx*=0.82;
        if(p.chargeT>0.10 && Math.random()<0.30) spawnP('dust',p.x+p.w/2+rnd(-14,14),p.y+p.h,1,{ry:12,rx:16,life:0.3,r:2.4});
        p.state='charge';
      } else {
        if(dir){ p.vx += dir*ACC*dt; p.facing=dir; }
        else { const f=FRIC*dt; p.vx = Math.abs(p.vx)<f?0:p.vx-sign(p.vx)*f; }
        p.vx=clamp(p.vx,-RUN,RUN);
        p.state = Math.abs(p.vx)>18 ? 'run':'idle';
      }
    } else {
      if(dir){ p.vx += dir*AIRACC*dt; p.facing=dir; }
      else { const f=AIRFRIC*dt; p.vx = Math.abs(p.vx)<f?0:p.vx-sign(p.vx)*f; }
      p.vx=clamp(p.vx,-RUN*1.35,RUN*1.35);
      p.state='air';
    }
  }

  /* ---- LAUNCH ---- */
  const canJump = (p.onGround||p.coyote>0);
  if(p.charging && !I.jumpHeld){
    const c=clamp(p.chargeT/CHARGE_MAX,0,1);
    if(canJump){
      p.vy = -(HOP + CHARGE_BONUS*c);
      if(dir) p.vx = dir*(200+150*c); else p.vx*=0.5;
      p.onGround=false; p.coyote=0; p.state='air'; p.buffer=0;
      Sfx.hop(c);
      spawnP('dust',p.x+p.w/2,p.y+p.h,4+Math.round(c*7),{ry:34,rx:66,life:0.42,r:3.4});
      p.stretch=1+0.30*c;
    }
    p.charging=false; p.chargeT=0;
  }
  if(crouched && p.buffer>0 && canJump && !p.charging){
    // pop out of a slide / loaf
    if(canStand(p)) setH(p,STAND_H);
    p.vy=-HOP*0.86; p.buffer=0; p.state='air'; p.onGround=false;
    Sfx.hop(0.1); spawnP('dust',p.x+p.w/2,p.y+p.h,4,{ry:26,rx:44,life:0.4,r:3});
  }

  /* ---- FIELDS (wind / vents / puddles) ---- */
  let slippery=false;
  for(const f of LV.fields){
    if(!rectHit(p,f)) continue;
    if(f.kind==='wind'){ p.vx += f.force*dt*(p.onGround?0.55:1); }
    else if(f.kind==='sailgust'){
      const on=Math.sin(G.time*1.5+(f.phase||0))>0.05;
      if(on){
        p.vx+=f.force*dt*(p.onGround?0.42:0.78);
        p.vy=Math.min(p.vy,-f.lift*0.48);
        if(Math.random()<0.18) spawnP('dust',p.x+p.w/2,p.y+p.h,1,{ry:-80,rx:44,life:0.42,r:4,col:'#e7e2d8'});
      }
    }
    else if(f.kind==='vent'){
      const on = (Math.sin(G.time*1.6+ (f.phase||0))>-0.2);
      if(on){ p.vy = Math.min(p.vy, -f.power*0.62); if(Math.random()<0.5) spawnP('steam',p.x+p.w/2,p.y+p.h,1,{ry:-40,rx:24,life:0.5,r:5}); }
    }
    else if(f.kind==='spray'){
      const on = Math.sin(G.time*1.85+(f.phase||0))>0.12;
      if(on){
        p.vy=Math.min(p.vy,-f.power*0.58);
        p.vx+=(f.force||0)*dt;
        if(Math.random()<0.48) spawnP('splash',p.x+p.w/2,p.y+p.h,1,{ry:-160,rx:54,life:0.48,r:3.2});
      }
    }
    else if(f.kind==='springweb'||f.kind==='jellybounce'){
      f.cool=Math.max(0,(f.cool||0)-dt);
      if(f.cool<=0 && p.vy>90 && !p.onGround){
        p.vy=-(f.power||700); p.onGround=false; p.state='air';
        p.squash=0.78; p.stretch=1.22; f.cool=0.34;
        Sfx.bump(); spawnP(f.kind==='springweb'?'dust':'splash',p.x+p.w/2,p.y+p.h,7,
          {ry:-110,rx:86,life:0.52,r:3.4,col:f.kind==='springweb'?'#ece9df':'#8bc9d4'});
        if(f.kind==='jellybounce'){
          G.jellyCombo=(G.jellyComboT||0)>0?(G.jellyCombo||0)+1:1;
          G.jellyComboT=3.0;
          if(G.jellyCombo===2){
            G.banner('double jelly bounce!',1.8);
            spawnP('heart',p.x+p.w/2,p.y,5,{ry:-80,rx:60,life:.8,r:3.4,col:'#8ccbd2'});
          }
        }
      }
    }
    else if(f.kind==='gutterflow'){
      p.vx+=f.force*dt*(p.onGround?0.9:0.35);
      if(p.onGround&&Math.abs(p.vx)>80&&Math.random()<0.22)
        spawnP('splash',p.x+p.w/2,p.y+p.h,1,{ry:-80,rx:34,life:0.35,r:2.4});
    }
    else if(f.kind==='blueberry'&&!f.picked){
      chapterOneCollectBlueberry(f.partId,G,f);
    }
    else if(f.kind==='bubbleTarget'&&!f.hit){
      chapterOneRegisterBubble(G,f);
    }
    else if(f.kind==='puddle' && p.onGround){ slippery=true; }
    else if(f.kind==='shallow' && p.onGround){
      p.vx*=0.965;
      if(Math.abs(p.vx)>60 && Math.random()<0.35)
        spawnP('splash',p.x+p.w/2,p.y+p.h,1,{ry:-120,rx:60,life:0.4,r:3});
    }
  }
  if(slippery){ p.wet=1; if(p.onGround && !dir) p.vx*=0.998; }
  else p.wet=Math.max(0,p.wet-dt*0.6);
  if(slippery && p.onGround && !crouched){ p.vx = lerp(p.vx, clamp(p.vx,-RUN,RUN), 1); }

  /* ---- GRAVITY + MOVE ---- */
  /* a touch of hang at the top of the arc, a touch of hurry on the way
     down — the hop reads springier without changing its height */
  const apex = !p.onGround && Math.abs(p.vy)<130;
  const gg = apex ? GRAV*0.84 : ((!p.onGround && p.vy>0) ? GRAV*1.07 : GRAV);
  p.vy=Math.min(MAXFALL,p.vy+gg*dt);

  const wasAir=!p.onGround, fallSpeed=p.vy;
  moveX(p,p.vx*dt);
  moveY(p,p.vy*dt);

  if(p.onGround){
    p.coyote=COYOTE;
    if(wasAir && fallSpeed>120){
      p.landT=0.22; p.squash=1-clamp(fallSpeed/2600,0,0.28);
      Sfx.land(fallSpeed);
      spawnP('dust',p.x+p.w/2,p.y+p.h,Math.min(9,2+Math.round(fallSpeed/130)),{ry:24,rx:60,life:0.4,r:3.2});
      if(p.state==='air') p.state=Math.abs(p.vx)>18?'run':'idle';
    }
  }
  // buffered hop on landing
  if(p.onGround && p.buffer>0 && !I.jumpHeld && !crouched){
    p.vy=-HOP; p.buffer=0; p.onGround=false; p.state='air'; Sfx.hop(0);
    spawnP('dust',p.x+p.w/2,p.y+p.h,4,{ry:26,rx:44,life:0.4,r:3});
  }

  /* ---- BAR GRAB ---- */
  if(!p.onGround && !I.down && p.state!=='hang'){
    const b=grabBar(p);
    if(b){ p.bar=b; p.state='hang'; p.vy=0; p.hangSway=clamp(p.vx/128,-1,1); p.vx*=0.4;
      p.hangPhase=0; p.chargeT=0; p.charging=false; p.kipLock=I.jumpHeld;
      Sfx.bump(); spawnP('dust',p.x+p.w/2,p.y,3,{ry:20,rx:26,life:0.3,r:2.4}); }
  }

  /* ---- the idle ladder: after a few seconds still he sniffs, scratches,
     or looks straight at you; left long enough he sits, then curls up.
     Any input ends it on the very next frame. ---- */
  const still = p.onGround && !dir && !I.jumpHeld && !I.down &&
                Math.abs(p.vx)<8 && p.state==='idle' && p.lockT<=0 && !p.riding;
  if(still){
    p.idleT+=dt;
    if(p.idlePose){
      p.idlePoseT-=dt;
      if(p.idlePoseT<=0){
        if(p.idlePose==='sit'){ p.idlePose='curl'; p.idlePoseT=999; }
        else if(p.idlePose!=='curl') p.idlePose=null;   // curl holds until input
      }
    } else if(p.idleT>15){ p.idlePose='sit'; p.idlePoseT=6.0; }
    else if(p.idleT>4 && Math.floor((p.idleT-4)/5)>=p.idleSeq){
      const opts=['sniff2','scratch','look'];
      p.idlePose=opts[p.idleSeq%3]; p.idleSeq++;
      p.idlePoseT=(p.idlePose==='scratch')?1.6:(p.idlePose==='look'?2.0:1.7);
    }
  } else { p.idleT=0; p.idlePose=null; p.idleSeq=0; }

  /* ---- squash & stretch decay ---- */
  p.squash=lerp(p.squash,1,dt*7); p.stretch=lerp(p.stretch,1,dt*6);

  /* ---- hidden? ---- */
  p.hidden=false;
  if(p.state==='loaf'||p.state==='slide'){
    for(const hspot of LV.hides){ if(rectHit(p,hspot)){ p.hidden=true; break; } }
  }
  checkDrown(G,p);
}

function checkDrown(G,p){
  if(p.y>DROWN_Y && !p.dead){
    p.dead=true; Sfx.splash();
    spawnP('splash',p.x+p.w/2,DROWN_Y+14,18,{ry:-260,rx:130,life:0.8,r:5});
    G.fade=1; G.shake=6;
    setTimeout(()=>{ respawn(G); },420);
  }
}
function respawn(G){
  const p=G.p;
  if(p.riding){ p.riding.rider=null; p.riding.pump=0; p.riding=null; }
  p.x=p.respawn.x; p.y=p.respawn.y-STAND_H-2; setH(p,STAND_H);
  p.vx=0;p.vy=0;p.state='idle';p.dead=false;p.invuln=1.2;p.hurtT=0;p.bar=null;
  p.charging=false;p.chargeT=0;p.swingCharging=false;p.swingChargeT=0;p.swingJumpLock=false;
  G.oops++;
}
function fluster(G,fromX,msg){
  const p=G.p;
  if(p.invuln>0||p.hurtT>0||p.state==='win') return;
  if(p.riding){ p.riding.rider=null; p.riding.pump=0; p.riding=null; }
  p.state='hurt'; p.hurtT=0.5; p.invuln=1.5;
  if(canStand(p)) setH(p,STAND_H);
  p.vy=-330; p.vx = (p.x+p.w/2 < fromX ? -1:1)*190;
  p.bar=null; p.charging=false; p.chargeT=0;
  p.swingCharging=false; p.swingChargeT=0; p.swingJumpLock=false;
  Sfx.fluster(); G.shake=7;
  spawnP('star',p.x+p.w/2,p.y+4,7,{ry:-140,rx:120,life:0.7,r:4});
  if(G.snacks>0 && Math.random()<0.8){
    G.snacks--; spawnP('crumb',p.x+p.w/2,p.y+8,4,{ry:-200,rx:140,life:0.9,r:5});
  }
  if(msg) G.say(msg,p.x,p.y-46,1.2);
}
