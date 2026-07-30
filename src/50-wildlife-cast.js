/* ============================================================
   WILDLIFE — chapters three and four.
   None of these can hurt Jimothy. They notice him, react a little,
   and carry on with their day.
   ============================================================ */
function updateWildlife(G,e,dt){
  const p=G.p, pc=p.x+p.w/2;

  if(e.kind==='slug'){                       // banana slug: very slow, very calm
    e.x+=e.dir*5.5*dt;
    if(e.x<e.home-46){e.dir=1;} if(e.x>e.home+46){e.dir=-1;}
    e.stalk=clamp((e.stalk||0)+(Math.abs(pc-e.x)<52?dt*2.6:-dt*1.6),0,1);
    if(!e.met && Math.abs(pc-e.x)<34){
      e.met=true; G.slugs=(G.slugs||0)+1; Sfx.shiny();
      /* he greets the first slug he meets and then, having established that
         they are not conversationalists, says nothing to the rest */
      if(G.slugs===1) G.say('hello, slug',e.x,e.y-30,1.3);
      if(G.slugs===1) G.banner('a banana slug \u2014 there are five along this trail',2.4);
      else if(G.slugs===5) G.banner('all five banana slugs',2.2);
      spawnP('star',e.x,e.y-8,4,{ry:-50,rx:34,life:0.7,r:2.6});
    }
    return;
  }

  if(e.kind==='eagle'){
    if(e.mode==='soar'){                     // a long, lazy glide along the ridge
      e.x+=e.vx*dt;
      if(e.x<e.x0){e.x=e.x0; e.vx=Math.abs(e.vx); e.face=1;}
      if(e.x>e.x1){e.x=e.x1; e.vx=-Math.abs(e.vx); e.face=-1;}
      e.y=e.y0+Math.sin(e.t*0.45)*16;
      e.flap=(e.flap||0)+dt*(1.4+Math.max(0,Math.sin(e.t*0.5))*2.2);
    } else {                                 // perched by the nest, head turning
      e.look=Math.sin(e.t*0.55);
      e.ruffle=Math.max(0,Math.sin(e.t*0.31)-0.86);
    }
    return;
  }

  if(e.kind==='heron'){
    /* He stands. He is very good at standing. If Jimothy runs at him he
       stretches, thinks about it, and then leaves in his own time. */
    if(!e.met && Math.abs(pc-e.x)<160){ e.met=true; G.seen=(G.seen||0)+1; Sfx.shiny();
      spawnP('star',e.x,e.y-52,3,{ry:-50,rx:34,life:0.8,r:2.6}); }
    const d=Math.abs(pc-e.x);
    const rushing = d<150 && Math.abs(p.vx)>150;
    e.alert=clamp((e.alert||0)+((d<190)?dt*1.6:-dt*1.1),0,1);
    if((e.fly||0)>0){
      e.fly=Math.min(1.6,e.fly+dt*0.55);
      e.x+=(e.face<0?-1:1)*96*dt;
      if(e.fly>1.55 && !e.gone){ e.gone=true; }
      return;
    }
    if(rushing && e.alert>0.8 && !e.gone){
      e.fly=0.001; Sfx.gull&&Sfx.gull();
      spawnP('feather',e.x,e.y-40,4,{ry:-50,rx:70,life:1.2,r:3.4});
    }
    return;
  }

  if(e.kind==='seal'){
    if(!e.met && Math.abs(pc-e.x)<110){ e.met=true; G.seen=(G.seen||0)+1; Sfx.shiny();
      spawnP('heart',e.x,e.y-18,3,{ry:-60,rx:44,life:1.0,r:4}); }

    /* --- the obliging seals: two of them will carry him along the shore ---
       He steps onto the broad of the back, they set off, and he can hop
       off whenever he likes. Nothing about this can strand him: the seal
       always travels between two points on his own beach.               */
    if(e.ride){
      e.cool=(e.cool||0)-dt;
      if(e.carry){
        e.rt=(e.rt||0)+dt;
        e.rdir=e.rdir||1;
        const sp=(e.mode==='haul')?54:76;
        e.x+=e.rdir*sp*dt;
        if(e.x<=e.x0){ e.x=e.x0; e.rdir=1; e.face=1; }
        if(e.x>=e.x1){ e.x=e.x1; e.rdir=-1; e.face=-1; }
        e.face=e.rdir;
        /* a swimming seal rolls; a hauled-out one lurches along on its belly */
        e.bob=(e.mode==='haul')?Math.abs(Math.sin(e.rt*4.4))*3.4
                               :Math.sin(e.rt*2.1)*2.6;
        e.lift=(e.mode==='haul')?Math.abs(Math.sin(e.rt*4.4))*0.5:0;
        const deck=e.y-(e.mode==='haul'?16:11)+e.bob;
        p.x=e.x-p.w/2; p.y=deck-p.h;
        p.vx=0; p.vy=0; p.onGround=true; p.state='idle'; p.facing=e.rdir;
        if(Input.jumpPressed){                       // step off at any moment
          e.carry=false; e.cool=1.1; Input.jumpPressed=false;
          p.vy=-HOP; p.vx=e.rdir*RUN*0.55; p.state='air'; p.onGround=false;
          Sfx.hop(0.9);
        }
        return;
      }
      if(!e.hinted && Math.abs(pc-e.x)<150){
        e.hinted=true; G.say('…',e.x,e.y-34,1.2);
        G.banner('he does not seem to mind',1.8);
      }
      const deck=e.y-(e.mode==='haul'?16:11);
      if(e.cool<=0 && p.vy>=-40 &&
         Math.abs((p.x+p.w/2)-e.x)<56 &&
         (p.y+p.h)>deck-50 && (p.y+p.h)<deck+28){
        e.carry=true; e.rt=0; e.rdir=e.rdir||1; Sfx.bump();
        if(!e.rideCounted){
          e.rideCounted=true;
          DenSave.unlock('seal-portrait');
        }
        G.banner('a lift along the shore',2.0);
        spawnP('heart',e.x,e.y-26,4,{ry:-60,rx:48,life:1.2,r:4});
      }
    }

    if(e.silly>0){
      e.silly-=dt;
      e.bob=Math.sin(e.t*3.4)*2.6;
      if(e.silly<=0) e.silly=0;
      return;
    }
    if(e.mode==='swim'){
      e.x+=(e.face>0?1:-1)*34*dt;
      if(e.x<e.x0){e.face=1;} if(e.x>e.x1){e.face=-1;}
      e.dive=(e.dive||0)-dt;
      if(e.dive<-4.5) e.dive=1.6;            // a slow roll under and back up
      e.bob=Math.sin(e.t*1.6)*2.4;
    } else {
      e.lift=Math.max(0,Math.sin(e.t*0.42)-0.55)*2.4;   // the banana pose, now and then
      e.breathe=Math.sin(e.t*1.1);
      if(Math.abs(pc-e.x)<130) e.look=1; else e.look=0;
    }
    return;
  }

  if(e.kind==='tractor'){
    if(e.mode==='wait'){
      if(Math.abs(pc-e.x)<230 && !e.noticed){
        e.noticed=true; G.say('hop on then',e.x+20,e.y-e.h-30,2.2); Sfx.chime();
      }
      /* the loader bucket is a big forgiving target out in front */
      const bx=e.x-e.w*0.56, by=e.y-e.h*0.34;
      if(!e.aboard && p.x+p.w>bx-46 && p.x<bx+46 &&
         p.y+p.h>by-42 && p.y+p.h<by+56 && p.vy>=-40){
        e.aboard=true; p.vx=0; p.vy=0; p.lockT=99; p.state='idle'; p.facing=1;
        Sfx.bump(); G.banner('a lift through the woods',2.4);
        G.objective='Enjoy the ride.';
        if(DenSave.unlock('dreidel')){
          G.say('for your den',e.x+14,e.y-e.h-30,1.8);
          spawnP('star',p.x+p.w/2,p.y-9,5,{ry:-68,rx:48,life:0.9,r:3.2,col:'#bd8e55'});
        }
        e.mode='drive'; e.vx=0;
      }
      return;
    }
    if(e.mode==='drive'){
      e.vx=Math.min(88,(e.vx||0)+26*dt);
      e.x+=e.vx*dt;
      /* he rides down inside the scoop, with his face above its front rim;
         ducking is his only job */
      const duck=Input.down;
      p.x=e.x-e.w*0.56-p.w/2;
      p.y=e.y-e.h*0.68-(duck?CROUCH_H:STAND_H)-2;
      setH(p,duck?CROUCH_H:STAND_H);
      p.vx=0; p.vy=0; p.lockT=99; p.state=duck?'loaf':'idle'; p.facing=1;
      if(e.x>e.stop && !e.done){
        e.done=true; e.vx=0;
        DenSave.unlock('tractor-toy');
        G.finish();
      }
      return;
    }
    return;
  }

  if(e.kind==='rowboat'){
    /* APPROACH -> CALL -> WAITFORJIMOTHY -> ABOARD -> DEPART.
       Boarding is only possible once she has called; the camera composes the
       scene rather than following Jimothy through it. */
    e.bob=Math.sin(e.t*1.35)*2.4;

    if(e.mode==='approach'){
      /* she waits out on the water until he is actually down at the landing.
         Without this the boat rows in — and takes the camera with it — while
         Jimothy is still up on the driftwood pile looking at Seattle. */
      if(p.x < e.dock-900){ e.x=e.x0!==undefined?e.x0:e.x; return; }
      e.x-=e.speed*dt;
      G.camFocusOn=true;
      /* the shore ends beside the bow — close enough that one hop from the
         stopping point drops him straight into the boat */
      if(p.x>e.dock-94){ p.x=e.dock-94; if(p.vx>0) p.vx=0; }
      G.camFocusX=lerp(p.x+40, e.x-40, 0.55);        // ease toward the meeting
      if(e.x<=e.dock){ e.x=e.dock; e.mode='call'; e.st=0; }
      return;
    }

    if(e.mode==='call'){
      e.st+=dt;
      G.camFocusOn=true;
      if(p.x>e.dock-94){ p.x=e.dock-94; if(p.vx>0) p.vx=0; }
      G.camFocusX=lerp(G.camFocusX, e.x-40, 1-Math.pow(0.05,dt));
      if(e.st<0.35){ p.vx=0; p.lockT=Math.max(p.lockT,0.05); p.state='idle'; }
      if(!e.called && e.st>0.45){
        e.called=true;
        Sfx.chime();
        G.call('JIMOTHY!', e.x-6, e.y-96, 2.2);
        p.lockT=1.7; p.vx=0; p.state='idle'; p.facing=1;
      }
      if(e.st>2.5){
        e.mode='waitForJimothy';
        G.objective='Jump into the boat.';
        G.banner('',0);
      }
      return;
    }

    if(e.mode==='waitForJimothy'){
      G.camFocusOn=true;
      /* he cannot simply stroll off past the whole scene; the water stops him
         beside the bow rather than at an invisible wall further out */
      if(p.x>e.dock-94){ p.x=e.dock-94; if(p.vx>0) p.vx=0; }
      G.camFocusX=lerp(G.camFocusX, e.x-40, 1-Math.pow(0.05,dt));
      /* the bow is a big forgiving target, and only a real landing counts:
         he has to come down into it, not stroll past at ground level */
      const bx=e.x-e.w*0.30, by=e.y-16;
      if(!e.aboard && p.vy>=-40 &&
         p.x+p.w>bx-72 && p.x<bx+72 &&
         p.y+p.h>by-52 && p.y+p.h<by+40){
        e.aboard=true; e.mode='aboard'; e.st=0;
        p.riding=null; p.vx=0; p.vy=0; p.lockT=99; p.state='idle'; p.facing=1;
        Sfx.bump();
        spawnP('heart',e.x,e.y-58,3,{ry:-60,rx:50,life:1.2,r:4});
      }
      return;
    }

    if(e.mode==='aboard'){
      e.st+=dt;
      G.camFocusOn=true; G.camFocusX=lerp(G.camFocusX,e.x-40,1-Math.pow(0.06,dt));
      p.x=e.x-e.w*0.30-p.w/2; p.y=e.y-26-STAND_H+e.bob;
      p.vx=0; p.vy=0; p.lockT=99; p.state='idle'; p.facing=1;
      if(e.st>0.5 && !e.said){ e.said=true; G.say('oh — hello',e.x+16,e.y-78,1.6); }
      if(e.st>1.15){ e.mode='depart'; e.vx=18; e.gone=0; }
      return;
    }

    if(e.mode==='depart'){
      e.vx=Math.min(104,e.vx+22*dt);
      e.x+=e.vx*dt;
      e.gone=(e.gone||0)+dt;
      if(!e.sang && e.gone>0.6){ e.sang=true; Sfx.motif(); }   // the theme, rowing home
      G.camFocusOn=true; G.camFocusX=lerp(G.camFocusX,e.x,1-Math.pow(0.08,dt));
      p.x=e.x-e.w*0.30-p.w/2; p.y=e.y-26-STAND_H+e.bob;
      p.vx=0; p.vy=0; p.lockT=99; p.state='idle'; p.facing=1;
      if(Math.random()<0.30) spawnP('splash',e.x-e.w*0.42,e.y+16,1,{ry:-40,rx:26,life:0.5,r:2.6});
      if(e.gone>1.4 && G.fade<0.02) G.fade=Math.min(1,(e.gone-1.4)/2.6);
      if(e.gone>4.0 && !e.handed){
        e.handed=true;
        DenSave.unlock('straw-hat-ribbon');
        nextEpisode();
      }
      return;
    }
    return;
  }

  if(e.kind==='hangapple'){
    /* an apple still up in the tree. Bump the branch and it drops, bounces
       once, and becomes an ordinary pickup on the grass. */
    if(e.fall===undefined) e.fall=-1;
    if(e.fall<0){
      const hit = p.x+p.w>e.x-26 && p.x<e.x+26 && p.y<e.y+30 && p.y+p.h>e.y-14;
      if(hit && (p.vy<-40 || Math.abs(p.vx)>90)){
        e.fall=0; e.vy=0; Sfx.bump();
        spawnP('crumb',e.x,e.y+6,3,{ry:-40,rx:50,life:0.5,r:2.4,col:'#5f8543'});
      }
      return;
    }
    e.vy=(e.vy||0)+GRAV*dt;
    e.y+=e.vy*dt;
    if(e.y>=e.gy){                       // one soft bounce, then it settles
      if(!e.bounced && e.vy>120){ e.bounced=true; e.y=e.gy; e.vy=-e.vy*0.34; Sfx.bump(); }
      else {
        e.y=e.gy; e.vy=0;
        LV.pickups.push({x:e.x-4,y:e.y-4,w:18,h:18,kind:'apple',got:false,ph:hash01(e.x)*6.3,id:900+(e.n||0)});
        const i=LV.entities.indexOf(e); if(i>=0) LV.entities.splice(i,1);
      }
    }
    return;
  }

  if(e.kind==='rabbit'){
    const d=Math.abs(pc-e.x);
    if(!e.met && d<96){ e.met=true; G.seen=(G.seen||0)+1; Sfx.shiny();
      spawnP('star',e.x,e.y-14,3,{ry:-60,rx:40,life:0.8,r:2.8}); }
    e.ear=Math.sin(e.t*2.3);
    if(e.hop>0){                             // mid-bound
      e.hop-=dt*3.2;
      e.x+=e.dir*128*dt;
      e.y=e.gy-Math.sin(Math.max(0,e.hop)*Math.PI/1.0)*13;
      if(e.hop<=0){ e.y=e.gy; e.hop=0; }
      return;
    }
    e.y=e.gy;
    // bolts only if he comes in fast — a strolling raccoon is tolerated
    if(d<74 && Math.abs(p.vx)>150 && e.cool!==true){
      e.dir=sign(e.x-pc)||1; e.hop=1.0; e.cool=true; e.alert=1;
      Sfx.bump&&Sfx.bump();
      setTimeout(()=>{ e.cool=false; },1400);
    } else if(d<150){ e.alert=Math.min(1,(e.alert||0)+dt*3); }
    else { e.alert=Math.max(0,(e.alert||0)-dt*1.6); }
    if(e.x<e.home-190) e.dir=1;
    if(e.x>e.home+190) e.dir=-1;
    return;
  }
}

/* --- the red tractor and its bearded driver ---------------------------
   A controlled moving platform, never a vehicle simulation: Jimothy settles
   into the loader bucket and the tractor carries him through the trees.   */
function drawTractor(e,G){
  const g=ctx; g.save();
  const jolt=(e.mode==='drive')?Math.sin(e.t*9.5)*1.6:0;
  g.translate(e.x, e.y+jolt);
  g.scale(e.face<0?-1:1,1);
  drawSprite('tractor', -e.w/2, -e.h, e.w, e.h, 7);
  /* the driver, sitting up on the seat inside the roll bar. He is drawn at a
     fixed pixel size and then scaled to the machine, so a grown man always
     reads as a grown man next to a raccoon. */
  g.save(); g.translate(e.w*0.19, -e.h*0.60); g.scale(1.78,1.78);
  const SKIN='#dcb188', SHIRT='#566079', PANT='#7a5c38', STRAP='#c2a26b';
  g.strokeStyle=PANT; g.lineCap='round'; g.lineWidth=6.4;   // legs forward to the pedals
  g.beginPath(); g.moveTo(-2,4); g.quadraticCurveTo(-14,8,-20,14); g.stroke();
  g.fillStyle='#4a3323'; g.strokeStyle=C.ink; g.lineWidth=1.4;
  g.beginPath(); g.ellipse(-23,15,5.4,3.0,-0.2,0,6.3); g.fill(); g.stroke();
  g.strokeStyle=SHIRT; g.lineWidth=11.0;                    // torso — blue-grey tee
  g.beginPath(); g.moveTo(0,4); g.lineTo(-1,-11); g.stroke();
  /* tan work-overall straps over each shoulder */
  g.strokeStyle=STRAP; g.lineWidth=2.6;
  g.beginPath(); g.moveTo(-3.8,-10.6); g.lineTo(-3.2,3); g.stroke();
  g.beginPath(); g.moveTo(2.2,-10.4); g.lineTo(2.8,3.4); g.stroke();
  g.fillStyle='#8a7448';                                    // strap clasps
  g.fillRect(-4.8,-6.8,2.2,2.0); g.fillRect(1.4,-6.4,2.2,2.0);
  g.strokeStyle=SHIRT; g.lineWidth=5.0;                     // arm to the wheel
  g.beginPath(); g.moveTo(-3,-8); g.quadraticCurveTo(-13,-6,-18,-2); g.stroke();
  g.strokeStyle=SKIN; g.lineWidth=4.0;
  g.beginPath(); g.moveTo(-17,-2.5); g.lineTo(-21,-1); g.stroke();
  g.strokeStyle=SKIN; g.lineWidth=5.6;                      // neck
  g.beginPath(); g.moveTo(-1,-12); g.lineTo(-1,-15); g.stroke();
  inkEllipse(g,-1.5,-20,6.2,6.6,13,SKIN,C.ink,1.8);         // head
  /* full dark-grey beard, with no glasses or white hair */
  g.beginPath();
  g.moveTo(-7.4,-20.4);
  g.quadraticCurveTo(-8.6,-11.2,-1.5,-9.6);
  g.quadraticCurveTo(5.6,-11.2,4.4,-20.4);
  g.quadraticCurveTo(1.5,-17.2,-1.5,-17.4);
  g.quadraticCurveTo(-4.6,-17.2,-7.4,-20.4);
  g.closePath();
  g.fillStyle='#63625f'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
  g.strokeStyle='#7d7c78'; g.lineWidth=1.0; g.globalAlpha=0.7;
  for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(-5+i*3.2,-18.6); g.lineTo(-5.6+i*3.2,-12.4); g.stroke(); }
  g.globalAlpha=1;
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(-3.8,-21.6,1.1,0,6.3); g.fill();
  g.beginPath(); g.arc( 0.6,-21.6,1.1,0,6.3); g.fill();
  /* the tan baseball cap */
  g.beginPath();
  g.moveTo(-7.6,-24.0); g.quadraticCurveTo(-7.0,-30.6,-1.0,-30.8);
  g.quadraticCurveTo(4.8,-30.4,5.0,-24.2); g.closePath();
  g.fillStyle='#c7b183'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
  g.beginPath(); g.ellipse(-9.6,-24.2,5.6,2.0,0.06,0,6.3);
  g.fillStyle='#b8a175'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
  g.restore();
  /* While Jimothy rides, the FRONT of the bucket is redrawn over him after
     the player pass, so he sits down inside the scoop with just his head
     peeking out. KEEP THIS PATH IN SYNC with the bucket in the 'tractor'
     sprite painter (10-core-ink.js). */
  if(e.aboard && G && G.state==='playing'){
    const ex=e.x, ey=e.y+jolt, fw=e.w, fh=e.h, fc=(e.face<0?-1:1);
    (G.overDraws||(G.overDraws=[])).push(()=>{
      const g2=ctx; g2.save();
      g2.translate(ex,ey); g2.scale(fc,1); g2.translate(-fw/2,-fh);
      const w=fw, h=fh, RED='#c8392a', RED2='#a02c1f', STL='#5a5c60', I=C.ink;
      g2.lineJoin='round'; g2.lineCap='round';
      g2.beginPath();
      g2.moveTo(w*-0.055,h*0.185);
      g2.lineTo(w*0.125,h*0.20);
      g2.lineTo(w*0.135,h*0.42);
      g2.quadraticCurveTo(w*0.04,h*0.485,w*-0.075,h*0.44);
      g2.quadraticCurveTo(w*-0.095,h*0.32,w*-0.055,h*0.185);
      g2.closePath();
      g2.fillStyle=RED; g2.fill(); g2.strokeStyle=I; g2.lineWidth=2.6; g2.stroke();
      g2.save();
      g2.globalAlpha=0.35; g2.fillStyle=RED2;
      g2.beginPath();
      g2.moveTo(w*-0.05,h*0.20); g2.lineTo(w*-0.01,h*0.21);
      g2.quadraticCurveTo(w*-0.03,h*0.33,w*-0.005,h*0.44);
      g2.lineTo(w*-0.06,h*0.43);
      g2.quadraticCurveTo(w*-0.085,h*0.32,w*-0.05,h*0.20);
      g2.closePath(); g2.fill(); g2.restore();
      g2.strokeStyle=STL; g2.lineWidth=2.6; g2.globalAlpha=0.9;
      g2.beginPath(); g2.moveTo(w*-0.075,h*0.445); g2.quadraticCurveTo(w*0.04,h*0.49,w*0.135,h*0.425); g2.stroke();
      g2.globalAlpha=1;
      g2.restore();
    });
  }
  /* a puff of exhaust while it is working */
  if(e.mode==='drive'){
    g.globalAlpha=0.22; g.fillStyle='#cfcabd';
    for(let i=0;i<3;i++){
      const q=(e.t*0.8+i*0.33)%1;
      g.beginPath(); g.arc(-e.w*0.14, -e.h*0.74-q*26, 3+q*7, 0, 6.3); g.fill();
    }
    g.globalAlpha=1;
  }
  g.restore();
}

/* --- an apple still hanging in the branches --- */
function drawHangApple(e){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  if(e.fall<0){                      // still on the twig, swaying a little
    g.rotate(Math.sin(e.t*1.7)*0.08);
    g.strokeStyle='#4c5f33'; g.lineWidth=1.6; g.lineCap='round';
    g.beginPath(); g.moveTo(0,-6); g.lineTo(1.4,-13); g.stroke();
  } else {
    g.rotate(e.t*5.0);
  }
  /* a wild apple: small, green-gold, with a rusty blush on one cheek */
  inkEllipse(g,0,0,6.2,5.6,(e.x|0),'#9aa653',C.ink,1.6);
  g.save(); g.globalAlpha=0.55; g.fillStyle='#a8552f';
  g.beginPath(); g.ellipse(2.2,-0.4,3.0,3.6,0.2,0,6.3); g.fill(); g.restore();
  g.globalAlpha=0.32; g.fillStyle='#cdd287';
  g.beginPath(); g.ellipse(-2.4,-2.0,2.2,1.6,-0.3,0,6.3); g.fill(); g.globalAlpha=1;
  g.fillStyle='#5f8543';
  g.beginPath(); g.ellipse(3.6,-6.8,2.6,1.3,-0.5,0,6.3); g.fill();
  g.restore();
}

/* --- the rowboat: a small cream dinghy, and the young woman rowing it ---
   Simplified respectfully from the reference: straw sun hat with a dark band,
   yellow life jacket over a dark top, shoulder-length dark hair.            */
function drawRowboat(e,G){
  const g=ctx; g.save();
  const md=e.mode||'approach';
  const rowing = (md==='approach'||md==='depart');
  const waving = (md==='call');
  const bob=(e.bob!==undefined?e.bob:Math.sin(e.t*1.35)*2.4);
  const roll=Math.sin(e.t*1.35+0.6)*0.026;
  g.translate(e.x, e.y+bob); g.rotate(roll);
  g.scale((e.face<0?-1:1)*1.26, 1.26);          // ~156px of hull, per the brief

  /* the water she is sitting in */
  g.save(); g.globalAlpha=rowing?0.50:0.36; g.strokeStyle='#e6eeee'; g.lineWidth=1.4;
  for(let i=0;i<3;i++){
    g.beginPath(); g.ellipse(0,26,58+i*22+Math.sin(e.t*1.7+i)*4,4+i*1.6,0,0,6.3); g.stroke();
  }
  if(md==='depart'){                               // a wake trailing behind
    g.globalAlpha=0.34;
    for(let i=0;i<4;i++){
      g.beginPath(); g.ellipse(-70-i*26,24+i*1.5,20+i*8,3.0,0,0,6.3); g.stroke();
    }
  }
  g.restore();

  const stroke=rowing?Math.sin(e.t*(md==='depart'?2.2:1.6)):0;
  const CREAM='#f0ece1', SKIN='#e2bb96';

  /* --- the oars. They only work when she is actually rowing; during the call
         and the wait one rests across the gunwale and the other lies still. */
  const oar=(side,ang,blade)=>{
    g.save(); g.translate(side*30,-6); g.rotate(ang);
    g.strokeStyle=C.ink; g.lineWidth=4.6; g.lineCap='round';
    g.beginPath(); g.moveTo(0,0); g.lineTo(side*54,blade); g.stroke();
    g.strokeStyle='#d9d4c6'; g.lineWidth=2.8;
    g.beginPath(); g.moveTo(0,0); g.lineTo(side*54,blade); g.stroke();
    g.save(); g.translate(side*54,blade); g.rotate(side*0.3);
    inkEllipse(g,0,0,9,4.2,7,'#d9d4c6',C.ink,1.6); g.restore();
    g.restore();
  };
  if(rowing){
    oar(-1,-(0.55+stroke*0.30),18);
    oar( 1, (0.55+stroke*0.30),18);
    if(md==='depart' && Math.abs(stroke)>0.9){
      g.save(); g.globalAlpha=0.55; g.fillStyle='#eef4f4';
      g.beginPath(); g.arc(-88,20,4.5,0,6.3); g.fill();
      g.beginPath(); g.arc( 88,20,4.0,0,6.3); g.fill();
      g.restore();
    }
  } else {
    /* one shipped across the boat, one resting against the gunwale */
    g.save(); g.translate(-30,-6); g.rotate(-0.10);
    g.strokeStyle=C.ink; g.lineWidth=4.6; g.lineCap='round';
    g.beginPath(); g.moveTo(0,0); g.lineTo(60,4); g.stroke();
    g.strokeStyle='#d9d4c6'; g.lineWidth=2.8;
    g.beginPath(); g.moveTo(0,0); g.lineTo(60,4); g.stroke();
    g.restore();
    oar(1,0.16,26);
  }

  /* --- the hull --- */
  g.beginPath();
  g.moveTo(-62,-6);
  g.quadraticCurveTo(-70,16,-46,27);
  g.quadraticCurveTo(0,38,46,27);
  g.quadraticCurveTo(70,16,62,-6);
  g.quadraticCurveTo(0,4,-62,-6);
  g.closePath();
  g.fillStyle=CREAM; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.6; g.stroke();
  g.save(); g.clip();
  g.globalAlpha=0.30; g.fillStyle='#b9b4a4'; g.fillRect(-70,18,140,22);
  g.globalAlpha=0.5; g.strokeStyle='#8f7f5e'; g.lineWidth=3.2;
  g.beginPath(); g.moveTo(-64,-4); g.quadraticCurveTo(0,6,64,-4); g.stroke();
  g.restore(); g.globalAlpha=1;
  g.fillStyle='#a88a5c'; g.strokeStyle=C.ink; g.lineWidth=1.6;
  g.beginPath(); g.rect(-40,2,30,5); g.fill(); g.stroke();
  g.beginPath(); g.rect(12,2,30,5); g.fill(); g.stroke();

  /* --- her little boy, aft of the rowing thwart: brown curls, a bright
         toddler life vest, one hand on the stern gunwale. He rides beside
         the adult at the stern. --- */
  {
    /* he always stands STERN-side on screen — the bow is Jimothy's landing
       spot, so the mirror flip must never swap the two of them */
    g.save(); g.translate((e.face<0?-28:28),6); g.rotate(Math.sin(e.t*2.1)*0.03);
    const KSKIN='#ecc9a6', VY='#e8b23c', VR='#c94f3f', VB='#3f6fae';
    g.strokeStyle='#8b8f9a'; g.lineWidth=3.4; g.lineCap='round';   // little legs
    g.beginPath(); g.moveTo(-2,-8); g.lineTo(-3,0); g.stroke();
    g.beginPath(); g.moveTo(2.5,-8); g.lineTo(3.5,0); g.stroke();
    g.fillStyle='#4a4640'; g.strokeStyle=C.ink; g.lineWidth=1.1;   // wee shoes
    g.beginPath(); g.ellipse(-3.6,0.8,2.6,1.5,0,0,6.3); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(4.2,0.8,2.6,1.5,0,0,6.3); g.fill(); g.stroke();
    /* the vest: puffy yellow with a red yoke and a blue side panel */
    g.beginPath();
    g.moveTo(-6.4,-8); g.quadraticCurveTo(-7.4,-16,-4.4,-19.2);
    g.lineTo(4.6,-19.2); g.quadraticCurveTo(7.6,-16,6.8,-8);
    g.quadraticCurveTo(0,-6.2,-6.4,-8); g.closePath();
    g.fillStyle=VY; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.6; g.stroke();
    g.save(); g.clip();
    g.fillStyle=VR; g.fillRect(-8,-20,16,4.6);                    // red yoke
    g.fillStyle=VB; g.fillRect(2.6,-15.6,6,8);                    // blue panel
    g.globalAlpha=0.85; g.strokeStyle='#2c2c30'; g.lineWidth=1.1; // straps
    g.beginPath(); g.moveTo(-7,-11.4); g.lineTo(7.4,-11.4); g.stroke();
    g.beginPath(); g.moveTo(0.2,-19.4); g.lineTo(0.2,-6.6); g.stroke();
    g.restore(); g.globalAlpha=1;
    g.fillStyle='#2c2c30';                                        // buckle
    g.fillRect(-1.4,-12.6,3.2,2.4);
    /* arms: one on the vest, one holding the gunwale behind him */
    g.strokeStyle=KSKIN; g.lineWidth=2.8; g.lineCap='round';
    g.beginPath(); g.moveTo(-4.4,-16.4); g.quadraticCurveTo(-8.4,-14,-9.0,-10.6); g.stroke();
    g.beginPath(); g.moveTo(4.6,-16.4); g.quadraticCurveTo(11,-14.6,14.6,-10.4); g.stroke();
    /* head: round cheeks, big dark eyes, a mop of soft brown curls */
    g.strokeStyle=KSKIN; g.lineWidth=3.4;
    g.beginPath(); g.moveTo(0,-19.4); g.lineTo(0,-21); g.stroke();
    inkEllipse(g,0.4,-25.6,5.2,5.0,(e.x|0)+3,KSKIN,C.ink,1.5);
    const CURL='#8a6844', CURL2='#6f5236';
    g.beginPath();                                                // the curls
    g.moveTo(-5.4,-26.6);
    g.quadraticCurveTo(-6.4,-31.6,-2.4,-32.4);
    g.quadraticCurveTo(-0.4,-33.6,2.0,-32.6);
    g.quadraticCurveTo(5.4,-32.8,5.8,-29.6);
    g.quadraticCurveTo(6.4,-27.4,5.6,-26.2);
    g.quadraticCurveTo(4.2,-29.8,1.6,-30.0);
    g.quadraticCurveTo(-2.6,-30.6,-5.4,-26.6);
    g.closePath();
    g.fillStyle=CURL; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.3; g.stroke();
    g.strokeStyle=CURL2; g.lineWidth=0.9; g.globalAlpha=0.8;      // curl swirls
    g.beginPath(); g.arc(-3.0,-30.2,1.5,0.4,3.6); g.stroke();
    g.beginPath(); g.arc(0.6,-31.2,1.6,0.2,3.4); g.stroke();
    g.beginPath(); g.arc(3.8,-29.8,1.4,0.5,3.8); g.stroke();
    g.globalAlpha=1;
    g.fillStyle=C.ink;                                            // watching it all
    g.beginPath(); g.arc(-1.8,-25.8,0.9,0,6.3); g.fill();
    g.beginPath(); g.arc( 2.6,-25.8,0.9,0,6.3); g.fill();
    g.strokeStyle=C.ink; g.lineWidth=1.0;
    g.beginPath(); g.arc(0.6,-23.2,1.5,0.5,2.6); g.stroke();
    g.restore();
  }

  /* --- the young woman (a touch bigger — an adult in a small dinghy) --- */
  g.save(); g.translate(6,-4);
  g.translate(0,5); g.scale(1.15,1.15); g.translate(0,-5);
  const lean = rowing ? stroke*0.16 : (waving?-0.10:-0.04);
  g.rotate(lean);
  g.strokeStyle='#3b3f4a'; g.lineWidth=7.2; g.lineCap='round';
  g.beginPath(); g.moveTo(0,4); g.lineTo(-1,-22); g.stroke();
  /* the yellow PFD: black collar trim, a black
     centre zip with a pull, and a waist strap with its buckle */
  g.fillStyle='#e8c245'; g.strokeStyle=C.ink; g.lineWidth=1.8;
  g.beginPath();
  g.moveTo(-9,-24); g.lineTo(9,-24); g.lineTo(10,-2); g.lineTo(-10,-2); g.closePath();
  g.fill(); g.stroke();
  g.save();
  g.beginPath(); g.moveTo(-9,-24); g.lineTo(9,-24); g.lineTo(10,-2); g.lineTo(-10,-2); g.closePath(); g.clip();
  g.globalAlpha=0.5; g.fillStyle='#d3a92e';                    // panel shading
  g.fillRect(-10,-9,20,7); g.fillRect(4.6,-24,6,22);
  g.globalAlpha=1; g.strokeStyle='#26262a'; g.lineWidth=2.6;   // collar trim
  g.beginPath(); g.moveTo(-9,-23.4); g.lineTo(9,-23.4); g.stroke();
  g.strokeStyle='#26262a'; g.lineWidth=1.5;                    // the zip
  g.beginPath(); g.moveTo(0,-23.4); g.lineTo(0.6,-2); g.stroke();
  g.strokeStyle='#26262a'; g.lineWidth=2.2;                    // waist strap
  g.beginPath(); g.moveTo(-10,-7.4); g.lineTo(10,-7.4); g.stroke();
  g.restore();
  g.fillStyle='#26262a'; g.fillRect(-1.7,-8.8,3.4,3.0);        // buckle
  g.fillStyle='#9aa0a8'; g.fillRect(-0.4,-14.6,1.6,2.4);       // zipper pull

  /* arms: both to the oars when rowing, one raised and waving when she calls */
  const waveA = waving ? Math.sin(e.st*7.2)*0.42 : (md==='waitForJimothy'?Math.sin(e.t*2.2)*0.10:0);
  if(rowing){
    g.strokeStyle=SKIN; g.lineWidth=4.4;
    g.beginPath(); g.moveTo(-7,-18); g.quadraticCurveTo(-20,-14+stroke*4,-28,-8+stroke*5); g.stroke();
    g.beginPath(); g.moveTo( 7,-18); g.quadraticCurveTo( 20,-14+stroke*4, 28,-8+stroke*5); g.stroke();
  } else {
    g.strokeStyle=SKIN; g.lineWidth=4.4;                 // the resting arm
    g.beginPath(); g.moveTo(7,-18); g.quadraticCurveTo(18,-12,24,-6); g.stroke();
    /* the raised, waving arm — with an open hand, not a stub */
    g.save(); g.translate(-7,-19); g.rotate(-1.06+waveA);
    g.strokeStyle=SKIN; g.lineWidth=4.4; g.lineCap='round';
    g.beginPath(); g.moveTo(0,0); g.lineTo(-2,-17); g.stroke();
    g.translate(-2.4,-19.5);
    g.fillStyle=SKIN; g.strokeStyle=C.ink; g.lineWidth=1.2;
    g.beginPath(); g.ellipse(0,0,3.4,4.0,0,0,6.3); g.fill(); g.stroke();
    g.strokeStyle=SKIN; g.lineWidth=1.9; g.lineCap='round';
    for(let i=0;i<4;i++){
      const a=-1.9+i*0.30;
      g.beginPath(); g.moveTo(Math.cos(a)*2.2,Math.sin(a)*2.6);
      g.lineTo(Math.cos(a)*5.6,Math.sin(a)*6.2); g.stroke();
    }
    g.beginPath(); g.moveTo(2.6,1.4); g.lineTo(5.4,3.0); g.stroke();   // thumb
    g.restore();
  }

  g.strokeStyle=SKIN; g.lineWidth=5.4;
  g.beginPath(); g.moveTo(0,-24); g.lineTo(0,-28); g.stroke();
  /* she turns toward Jimothy for the call and the wait */
  const turn = rowing?0:-0.14;
  g.save(); g.rotate(turn);
  /* HAIR FIRST: dark hair pulled straight back into a ponytail, exactly as in
     a clear face silhouette. Nothing frames the face or piles up under the
     hat — a smooth cap over the crown, and a tail hanging behind. */
  const DK='#332924', DK2='#4a3c33';
  g.save();
  /* the ponytail, behind the head and swinging very slightly */
  const tail=Math.sin(e.t*1.6)*0.9;
  g.beginPath();
  g.moveTo(-5.4,-37.0);
  g.quadraticCurveTo(-11.0,-34.0,-11.6+tail,-27.0);
  g.quadraticCurveTo(-12.0+tail,-21.0,-9.4+tail,-18.2);
  g.quadraticCurveTo(-7.6+tail,-21.6,-8.0,-26.6);
  g.quadraticCurveTo(-8.2,-32.0,-4.2,-34.6);
  g.closePath();
  g.fillStyle=DK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
  g.strokeStyle=DK2; g.lineWidth=0.9; g.globalAlpha=0.7;
  g.beginPath(); g.moveTo(-6.4,-34.6); g.quadraticCurveTo(-10.0,-28.0,-9.6+tail,-21.0); g.stroke();
  g.globalAlpha=1;
  /* the smooth cap over the crown, swept back from a centre part */
  g.beginPath();
  g.moveTo(-6.6,-33.6);
  g.quadraticCurveTo(-7.6,-41.0,0,-41.6);
  g.quadraticCurveTo(7.4,-41.0,6.8,-34.4);
  g.quadraticCurveTo(4.2,-37.4,0,-37.8);
  g.quadraticCurveTo(-4.0,-37.4,-6.6,-33.6);
  g.closePath();
  g.fillStyle=DK; g.fill();
  g.strokeStyle=DK2; g.lineWidth=0.8; g.globalAlpha=0.6;   // combed-back strands
  for(let i=0;i<4;i++){
    g.beginPath(); g.moveTo(3.0-i*2.4,-38.4); g.quadraticCurveTo(-2.0-i*1.6,-38.8,-5.8,-35.4); g.stroke();
  }
  g.globalAlpha=1;
  /* the little gathered knot where the tail leaves the head */
  g.beginPath(); g.ellipse(-5.6,-35.2,2.0,2.4,0.3,0,6.3);
  g.fillStyle=DK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.2; g.stroke();
  g.restore();

  inkEllipse(g,0,-33,6.4,6.8,11,SKIN,C.ink,1.8);
  /* only the front edge of the hair shows on the face — a clean hairline */
  g.beginPath();
  g.moveTo(-6.3,-34.4);
  g.quadraticCurveTo(-4.0,-38.6,0,-38.8);
  g.quadraticCurveTo(4.2,-38.6,6.5,-34.2);
  g.quadraticCurveTo(4.0,-36.6,0,-36.9);
  g.quadraticCurveTo(-4.0,-36.6,-6.3,-34.4);
  g.closePath();
  g.fillStyle=DK; g.fill();
  /* sunglasses — two dark lenses and a bridge,
     sitting where the eyes were, with a temple arm running back */
  g.fillStyle='#23221f'; g.strokeStyle=C.ink; g.lineWidth=0.9;
  g.beginPath(); g.ellipse(-2.6,-34.0,2.1,1.7,0,0,6.3); g.fill(); g.stroke();
  g.beginPath(); g.ellipse( 2.8,-34.0,2.1,1.7,0,0,6.3); g.fill(); g.stroke();
  g.strokeStyle=C.ink; g.lineWidth=1.1;
  g.beginPath(); g.moveTo(-0.6,-34.4); g.lineTo(0.8,-34.4); g.stroke();      // bridge
  g.beginPath(); g.moveTo(-4.6,-34.6); g.lineTo(-6.2,-34.2); g.stroke();     // temple arm
  g.save(); g.globalAlpha=0.5; g.fillStyle='#8fa0a8';                        // lens glint
  g.beginPath(); g.ellipse(-3.2,-34.6,0.7,0.5,0.5,0,6.3); g.fill();
  g.beginPath(); g.ellipse( 2.2,-34.6,0.7,0.5,0.5,0,6.3); g.fill(); g.restore();
  if(waving){                                    // calling: mouth open
    g.beginPath(); g.ellipse(0,-30.4,2.0,2.4,0,0,6.3);
    g.fillStyle='#8d4a44'; g.fill();
    g.strokeStyle=C.ink; g.lineWidth=1.1; g.stroke();
  } else {
    g.strokeStyle=C.ink; g.lineWidth=1.1;
    g.beginPath(); g.arc(0,-31.4,2.6,0.35,2.75); g.stroke();
  }
  /* a wide white sun hat — a soft floppy brim that lifts
     a little in the breeze but stays on, with faint woven stripes */
  const hatTilt=Math.sin(e.t*1.1)*0.035;
  g.save(); g.rotate(hatTilt);
  g.beginPath(); g.ellipse(0,-40,17.5,4.6,0,0,6.3);
  g.fillStyle='#f4efe2'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.9; g.stroke();
  g.save(); g.clip();
  g.globalAlpha=0.5; g.strokeStyle='#d8cdb2'; g.lineWidth=1.0;   // woven rings
  g.beginPath(); g.ellipse(0,-40,13.5,3.4,0,0,6.3); g.stroke();
  g.beginPath(); g.ellipse(0,-40,10.0,2.5,0,0,6.3); g.stroke();
  g.restore(); g.globalAlpha=1;
  g.beginPath();
  g.moveTo(-8.4,-40); g.quadraticCurveTo(-8.0,-50,0,-50.5);
  g.quadraticCurveTo(8.0,-50,8.4,-40); g.closePath();
  g.fillStyle='#f4efe2'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.9; g.stroke();
  g.fillStyle='#d8cdb2';                          // the soft band
  g.beginPath();
  g.moveTo(-8.5,-41.4); g.quadraticCurveTo(0,-39.6,8.5,-41.4);
  g.lineTo(8.2,-44.6); g.quadraticCurveTo(0,-42.8,-8.2,-44.6); g.closePath(); g.fill();
  g.restore();
  g.restore();
  g.restore();
  g.restore();
}

/* --- a banana slug: long, yellow, faintly blotched, two little eyestalks --- */
function drawSlug(e){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  g.scale(e.dir<0?-1:1,1);
  const st=(e.stalk||0);
  g.globalAlpha=0.22; g.strokeStyle='#cfd3c4'; g.lineWidth=4;   // the slime trail
  g.beginPath(); g.moveTo(-26,7); g.lineTo(-6,7); g.stroke(); g.globalAlpha=1;
  g.beginPath();
  g.moveTo(-13,7); g.quadraticCurveTo(-14,-1,-6,-3);
  g.quadraticCurveTo(2,-5.4,9,-3.2); g.quadraticCurveTo(14,-1.4,13,7);
  g.closePath();
  g.fillStyle='#d8c264'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
  g.save(); g.clip();
  g.fillStyle='#7d6b34'; g.globalAlpha=0.5;
  for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(-9+i*5.2,-0.6+hash(e.home+i)*1.8,1.7,1.1,0,0,6.3); g.fill(); }
  g.globalAlpha=0.35; g.fillStyle='#efe1a4';
  g.beginPath(); g.ellipse(0,-2.6,9,1.5,0,0,6.3); g.fill();
  g.restore(); g.globalAlpha=1;
  // mantle ridge
  g.strokeStyle='#a8913f'; g.lineWidth=1.1; g.globalAlpha=0.7;
  g.beginPath(); g.moveTo(-6,-1.6); g.quadraticCurveTo(0,-3.2,6,-1.8); g.stroke(); g.globalAlpha=1;
  // eyestalks — they come up when Jimothy is near
  g.strokeStyle='#c9b45a'; g.lineWidth=1.5; g.lineCap='round';
  for(let i=0;i<2;i++){
    const bx=10.4-i*1.8, tipy=-6.4-st*3.4-i*1.2;
    g.beginPath(); g.moveTo(bx,-2.4); g.quadraticCurveTo(bx+2.6,tipy+2,bx+3.4+i*0.6,tipy); g.stroke();
    g.fillStyle=C.ink; g.beginPath(); g.arc(bx+3.4+i*0.6,tipy,0.9,0,6.3); g.fill();
  }
  g.restore();
}

/* --- a bald eagle, done properly: plank wings with fingered tips, a heavy
   hooked bill, the fierce shelf of a brow, yellow talons on the branch --- */
function eagleHead(g,hx,hy,s){
  s=s||1;
  const WHITE='#f2eee3', BEAK='#e0b23c';
  g.save(); g.translate(hx,hy); g.scale(s,s);
  // white head: flat crown, full nape trailing into the shoulders
  g.beginPath();
  g.moveTo(-6.4,4.8);
  g.quadraticCurveTo(-8.0,0.4,-5.6,-3.4);          // nape
  g.quadraticCurveTo(-2.4,-6.4,2.4,-6.0);          // flat crown
  g.quadraticCurveTo(5.6,-5.6,6.8,-3.2);           // brow shelf
  g.lineTo(6.8,1.0);
  g.quadraticCurveTo(4.4,4.6,0.4,5.8);             // throat
  g.closePath();
  g.fillStyle=WHITE; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
  // nape feather ticks
  g.strokeStyle='#cfc9b8'; g.lineWidth=0.9; g.globalAlpha=0.8;
  for(let i=0;i<3;i++){
    g.beginPath(); g.moveTo(-5.4,-0.6+i*2.0); g.lineTo(-7.4,0.4+i*2.2); g.stroke();
  }
  g.globalAlpha=1;
  /* the great hooked bill: deep through the base, curving hard over the tip */
  g.beginPath();
  g.moveTo(5.6,-3.2);
  g.quadraticCurveTo(11.4,-3.4,12.6,-0.8);         // culmen sweeping out
  g.quadraticCurveTo(13.2,0.8,11.8,2.6);           // the hook curls down…
  g.quadraticCurveTo(11.0,3.4,10.6,2.2);           // …and tucks back under
  g.quadraticCurveTo(9.0,1.4,7.6,1.8);             // lower mandible
  g.quadraticCurveTo(6.2,2.0,5.6,1.2);
  g.closePath();
  g.fillStyle=BEAK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.3; g.stroke();
  g.strokeStyle=C.ink; g.lineWidth=0.8; g.globalAlpha=0.65;
  g.beginPath(); g.moveTo(6.0,0.6); g.quadraticCurveTo(9.2,0.4,11.2,1.4); g.stroke();  // gape
  g.globalAlpha=1;
  // cere nostril
  g.fillStyle='#b98d2e'; g.beginPath(); g.ellipse(7.2,-1.8,0.9,0.7,0.3,0,6.3); g.fill();
  /* the eye under the brow shelf: yellow iris, dark pupil, hard stare */
  g.fillStyle='#e3c04a'; g.beginPath(); g.arc(3.6,-1.9,1.7,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=0.8; g.stroke();
  g.fillStyle='#14110c'; g.beginPath(); g.arc(3.9,-1.9,0.95,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.1;                       // the fierce brow line
  g.beginPath(); g.moveTo(1.6,-3.6); g.lineTo(6.4,-3.1); g.stroke();
  g.restore();
}
function drawEagle(e,t){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  g.scale((e.face||1)<0?-1:1,1);
  const BODY='#3d352b', BODY2='#2c2620', WHITE='#f2eee3', FOOT='#d9a93c';
  if(e.mode==='soar'){
    const f=Math.sin((e.flap||0)*2.6)*0.5;       // slow deep beats
    const wing=(px,py,fl,dim)=>{
      const a=-0.08-fl*0.5, b=a-0.14-fl*0.28;
      const AL=25, HL=25;
      const cx=px-Math.cos(a)*AL, cy=py+Math.sin(a)*AL*1.3;
      const dx=-Math.cos(b), dy=Math.sin(b)*1.3;
      const tx=cx+dx*HL, ty=cy+dy*HL;
      // outward normal (toward the trailing edge)
      const nl=Math.hypot(dx,dy), nx=-dy/nl, ny=dx/nl;
      g.save(); if(dim) g.globalAlpha=0.62;
      g.beginPath();
      g.moveTo(px+2,py-2.5);
      g.quadraticCurveTo((px+cx)/2,(py+cy)/2-4.5,cx,cy-2.5);       // leading arm
      g.quadraticCurveTo((cx+tx)/2,(cy+ty)/2-2,tx,ty);             // leading hand
      /* the slotted primaries: four finger tips notched into the tip */
      for(let i=0;i<4;i++){
        const back=1-i*0.15;
        const fx=cx+dx*HL*back, fy=cy+dy*HL*back;
        g.lineTo(fx+nx*(6.5+i*2.2), fy+ny*(6.5+i*2.2));
        if(i<3){
          const gx=cx+dx*HL*(back-0.075), gy=cy+dy*HL*(back-0.075);
          g.lineTo(gx+nx*(4.2+i*2.2), gy+ny*(4.2+i*2.2));
        }
      }
      g.quadraticCurveTo((px+cx)/2+nx*14,(py+cy)/2+ny*14+7,px-2,py+9.5); // deep trailing arm
      g.closePath();
      g.fillStyle=BODY; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
      // lighter covert band along the leading half
      g.save(); g.clip();
      g.fillStyle='#55483a'; g.globalAlpha=(dim?0.4:0.6);
      g.beginPath();
      g.moveTo(px+2,py-2);
      g.quadraticCurveTo((px+cx)/2,(py+cy)/2-3,cx,cy-1);
      g.lineTo(tx,ty);
      g.lineTo(cx+dx*HL*0.5+nx*3,(cy+dy*HL*0.5)+ny*3);
      g.quadraticCurveTo((px+cx)/2+nx*4,(py+cy)/2+ny*4,px+1,py+2);
      g.closePath(); g.fill();
      g.restore();
      g.restore();
    };
    wing(-2,-2,Math.sin((e.flap||0)*2.6-0.5)*0.5,true);      // far wing, trailing the beat
    // body: a heavy dark keel
    g.beginPath();
    g.moveTo(12.5,-1.0);
    g.quadraticCurveTo(12.0,3.4,6.0,4.6);
    g.quadraticCurveTo(-3.0,6.2,-10.0,4.0);
    g.lineTo(-13.5,2.8); g.lineTo(-13.5,-2.6); g.lineTo(-9.0,-3.2);
    g.quadraticCurveTo(0.0,-5.4,12.5,-1.0);
    g.closePath();
    g.fillStyle=BODY; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
    /* the white tail, fanned behind */
    g.beginPath();
    g.moveTo(-12.5,-2.8);
    g.lineTo(-22.5,-4.8); g.lineTo(-23.5,-1.2); g.lineTo(-22.8,2.6); g.lineTo(-12.5,3.0);
    g.closePath();
    g.fillStyle=WHITE; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
    g.strokeStyle='#c9c3b2'; g.lineWidth=0.9; g.globalAlpha=0.8;
    g.beginPath(); g.moveTo(-13.0,-1.4); g.lineTo(-22.6,-2.4); g.stroke();
    g.beginPath(); g.moveTo(-13.0,0.8); g.lineTo(-22.6,1.0); g.stroke();
    g.globalAlpha=1;
    // tucked yellow feet
    g.fillStyle=FOOT; g.strokeStyle=C.ink; g.lineWidth=0.8;
    g.beginPath(); g.ellipse(-7.5,4.0,2.8,1.3,0.1,0,6.3); g.fill();
    g.globalAlpha=0.6; g.stroke(); g.globalAlpha=1;
    wing(1.5,-2.5,f,false);                                   // near wing
    eagleHead(g,13.5,-4.5,1.05);                              // head reaching forward
  } else {
    const lk=(e.look||0)*0.16, rf=(e.ruffle||0)*3;
    /* perched: big-shouldered, upright, wing folded long over the tail */
    g.beginPath();
    g.moveTo(-8.5,e.h);
    g.quadraticCurveTo(-13.5,e.h*0.42,-8.5,-3.5);            // back
    g.quadraticCurveTo(-4.0,-9.5-rf,3.0,-8.5);               // shoulders
    g.quadraticCurveTo(11.5,-6.0,11.0,2.5);                  // chest
    g.quadraticCurveTo(10.5,e.h*0.62,6.5,e.h);               // breast down to the feet
    g.closePath();
    g.fillStyle=BODY; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.0; g.stroke();
    /* the folded wing: a long darker panel with scalloped feather rows */
    g.save();
    g.beginPath();
    g.moveTo(-6.0,-5.5);
    g.quadraticCurveTo(-11.5,-1.0,-10.5,e.h*0.52);
    g.quadraticCurveTo(-10.0,e.h*0.86,-4.5,e.h*0.96);        // wingtip low over the tail
    g.quadraticCurveTo(-0.5,e.h*0.72,1.5,e.h*0.38);
    g.quadraticCurveTo(3.5,-2.0,-6.0,-5.5);
    g.closePath();
    g.fillStyle=BODY2; g.fill();
    g.strokeStyle='#1e1a15'; g.lineWidth=1.3; g.globalAlpha=0.8; g.stroke(); g.globalAlpha=1;
    g.clip();
    // scalloped covert rows
    g.strokeStyle='#4c4134'; g.lineWidth=1.1; g.globalAlpha=0.9;
    for(let r=0;r<3;r++){
      const yy=-1+r*6.5;
      for(let k=0;k<3;k++){
        g.beginPath(); g.arc(-7+k*4.6-r*0.8,yy,2.6,0.4,2.7); g.stroke();
      }
    }
    // long primary edges near the tip
    for(let i=0;i<3;i++){
      g.beginPath(); g.moveTo(-8.5+i*2.6,e.h*0.55);
      g.quadraticCurveTo(-7.5+i*2.6,e.h*0.75,-4.5+i*2.2,e.h*0.93); g.stroke();
    }
    g.globalAlpha=1; g.restore();
    /* white tail showing under the wingtip */
    g.beginPath();
    g.moveTo(-6.5,e.h-1.5);
    g.lineTo(-9.5,e.h+6.5); g.lineTo(-4.0,e.h+7.0); g.lineTo(-0.5,e.h-0.5);
    g.closePath();
    g.fillStyle=WHITE; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.4; g.stroke();
    g.strokeStyle='#c9c3b2'; g.lineWidth=0.8; g.globalAlpha=0.8;
    g.beginPath(); g.moveTo(-5.5,e.h); g.lineTo(-7.2,e.h+6.2); g.stroke(); g.globalAlpha=1;
    // breast feather flecks
    g.strokeStyle='#55483a'; g.lineWidth=0.9; g.globalAlpha=0.7;
    for(let i=0;i<4;i++){
      g.beginPath(); g.arc(6.5-i*1.2,2+i*4.4,1.8,0.6,2.5); g.stroke();
    }
    g.globalAlpha=1;
    /* the head, turning slowly on the white shawl of the neck */
    g.save(); g.translate(3,-11.5-rf); g.rotate(lk);
    // white shawl merging head into shoulders
    g.beginPath();
    g.moveTo(-6.5,7.5); g.quadraticCurveTo(-7.5,2.0,-5.0,-1.5);
    g.lineTo(5.5,-1.5); g.quadraticCurveTo(7.5,3.0,6.0,7.5);
    g.closePath(); g.fillStyle=WHITE; g.fill();
    g.strokeStyle=C.ink; g.lineWidth=1.4; g.globalAlpha=0.5; g.stroke(); g.globalAlpha=1;
    eagleHead(g,0.5,-1.5,1.1);
    g.restore();
    /* yellow feet with black talons, actually gripping the branch */
    for(const fx of [-2.5,4.0]){
      g.strokeStyle=C.ink; g.lineWidth=3.4; g.lineCap='round';
      g.beginPath(); g.moveTo(fx,e.h-2); g.lineTo(fx+0.5,e.h+1.5); g.stroke();
      g.strokeStyle=FOOT; g.lineWidth=2.2;
      g.beginPath(); g.moveTo(fx,e.h-2); g.lineTo(fx+0.5,e.h+1.5); g.stroke();
      for(let i=0;i<3;i++){
        const tx2=fx-2.6+i*2.6;
        g.strokeStyle=FOOT; g.lineWidth=1.8;
        g.beginPath(); g.moveTo(fx+0.5,e.h+1.0); g.quadraticCurveTo(tx2,e.h+2.6,tx2,e.h+4.0); g.stroke();
        g.strokeStyle=C.ink; g.lineWidth=1.0;
        g.beginPath(); g.moveTo(tx2,e.h+4.0); g.lineTo(tx2-0.4,e.h+5.6); g.stroke();
      }
    }
  }
  g.restore();
}

/* --- a harbour seal: a smooth grey sausage, spotted, faintly amused --- */
function drawSeal(e,t){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  g.scale(((e.face||1)<0?-1:1)*1.28*(e.s||1),1.28*(e.s||1));
  const SK='#8d8b86', SK2='#6f6d69', PALE='#b3b0a8';
  /* the show-off: rolls right over onto his back — one continuous animal,
     belly up, head tipped back, waving a fore flipper while the hind
     flippers kick spray at the other end. No circles-joined-together. */
  if(e.silly>0){
    g.rotate(Math.sin(e.silly*3.0)*0.10);
    g.save(); g.translate(0,(e.bob||0));
    /* hind flippers first, behind the body — two fans kicking out of the water */
    const kick=Math.sin(e.silly*11)*0.35;
    g.save(); g.translate(-23,-1); g.rotate(-0.5+kick);
    g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-7,-8,-11,-7);
    g.quadraticCurveTo(-9,-2.6,-7.5,-0.5); g.quadraticCurveTo(-9.5,1.4,-12,5);
    g.quadraticCurveTo(-7,6,0,3); g.closePath();
    g.fillStyle=SK2; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.5;
    g.beginPath(); g.moveTo(-2,0.4); g.lineTo(-9,-5); g.moveTo(-2,1.8); g.lineTo(-10,3.6); g.stroke();
    g.globalAlpha=1; g.restore();
    /* ONE silhouette: rump → round belly up → chest → throat → chin and
       nose pointing up → forehead rolling back down into the water */
    g.beginPath();
    g.moveTo(-24,6);
    g.quadraticCurveTo(-21,-3,-13,-6);              // rump rises out of the water
    g.quadraticCurveTo(-5,-10.5,5,-10);             // the round belly, up in the air
    g.quadraticCurveTo(12,-9.3,16,-6.6);            // chest
    g.quadraticCurveTo(18.6,-4.8,20.0,-7.0);        // throat — head tips back
    g.quadraticCurveTo(20.6,-10.6,22.6,-12.6);      // chin up
    g.quadraticCurveTo(24.6,-14.2,26.6,-13.0);      // round nose and crown, skyward
    g.quadraticCurveTo(29.2,-11.0,29.4,-7.2);       // forehead rolls over
    g.quadraticCurveTo(29.4,-2.4,27.0,6);           // back of the head into the sea
    g.closePath();
    g.fillStyle=SK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.1; g.stroke();
    g.save(); g.clip();
    /* the pale belly of a harbour seal, and his dapples along the flank */
    g.globalAlpha=0.5; g.fillStyle='#c9c5ba';
    g.beginPath(); g.ellipse(-1,-6,14,4.6,-0.06,0,6.3); g.fill();
    g.globalAlpha=0.5; g.fillStyle=SK2;
    for(let i=0;i<10;i++){
      g.beginPath();
      g.ellipse(-20+hash01(e.x+i*5)*46,-1+hash01(e.x+i*9)*7,1.7,1.2,0,0,6.3); g.fill();
    }
    g.globalAlpha=0.30; g.fillStyle='#3c3a37';      // waterline shadow
    g.fillRect(-30,3.4,62,8);
    g.restore(); g.globalAlpha=1;
    /* face, tipped back: a big glad eye mid-head, nostril on the raised
       nose, whiskers fanning up toward the sky he is showing off to */
    g.fillStyle=C.ink;
    g.beginPath(); g.arc(24.4,-9.4,1.6,0,6.3); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.arc(24.9,-9.9,0.6,0,6.3); g.fill();
    g.fillStyle=C.ink;
    g.beginPath(); g.ellipse(24.4,-13.0,0.75,0.5,0.7,0,6.3); g.fill();   // nostril
    g.strokeStyle=C.ink; g.lineWidth=0.75; g.globalAlpha=0.55;
    for(let i=0;i<4;i++){
      g.beginPath(); g.moveTo(23.8,-12.6);
      g.quadraticCurveTo(22.2-i*0.5,-15.2-i*0.8,20.6-i*1.3,-16.8-i*0.9); g.stroke();
    }
    g.globalAlpha=0.8; g.lineWidth=1.0;              // a happy open jaw line
    g.beginPath(); g.moveTo(21.0,-10.4); g.quadraticCurveTo(21.8,-11.8,23.0,-12.4); g.stroke();
    g.globalAlpha=1;
    /* one fore flipper lying soft along the belly… */
    g.save(); g.translate(6.5,-7.8); g.rotate(0.42);
    g.beginPath(); g.ellipse(0,0,4.8,2.1,0,0,6.3);
    g.fillStyle=SK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=0.6; g.globalAlpha=0.5;
    g.beginPath(); g.moveTo(-2.4,0.6); g.lineTo(3.4,-0.4);
    g.moveTo(-2.0,1.3); g.lineTo(3.6,0.8); g.stroke();
    g.globalAlpha=1; g.restore();
    /* …and the other one up and WAVING — rooted on the chest, held clear
       of the face so the wave never covers his expression */
    const wv=Math.sin(e.silly*9.0)*0.42;
    g.save(); g.translate(12.0,-8.2); g.rotate(-2.05+wv);
    g.beginPath(); g.moveTo(0,0);
    g.quadraticCurveTo(7,-3.4,12.4,-2.8); g.quadraticCurveTo(14.2,-2.1,13.4,-0.4);
    g.quadraticCurveTo(7.6,1.8,0,3.0); g.closePath();
    g.fillStyle=SK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
    g.strokeStyle=C.ink; g.lineWidth=0.65; g.globalAlpha=0.5;   // flipper digits
    for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(3.4,0.5+i*0.7); g.lineTo(11.6,-1.9+i*0.9); g.stroke(); }
    g.globalAlpha=1; g.restore();
    g.restore();
    /* splash rings and a few thrown droplets */
    g.strokeStyle='#e6eeee'; g.globalAlpha=0.55; g.lineWidth=1.5;
    for(let i=0;i<3;i++){ g.beginPath(); g.ellipse(0,7,22+i*12+Math.sin(t*3+i)*4,3.4+i,0,0,6.3); g.stroke(); }
    g.globalAlpha=0.7; g.fillStyle='#eef4f4';
    for(let i=0;i<4;i++){
      const q=(e.silly*2.1+i*0.6)%1;
      g.beginPath(); g.arc(-26-q*8+i*3,2-Math.sin(q*Math.PI)*13,1.3+q,0,6.3); g.fill();
    }
    g.globalAlpha=1;
    g.restore(); return;
  }
  if(e.mode==='swim'){
    const d=clamp(e.dive||0,0,1.6), sub=d>0?Math.sin(clamp(d,0,1.6)/1.6*Math.PI)*11:0;
    g.save(); g.translate(0,(e.bob||0)+sub);
    /* ONE continuous animal breaking the surface: the low back astern,
       shoulders thickening into a neck, the neck rising into a small round
       head with a blunt dog-like muzzle — never a hump with a ball on it. */
    g.beginPath();
    g.moveTo(-23,7);                                 // stern, at the waterline
    g.quadraticCurveTo(-16,-2.5,-6,-4.5);            // the long low back
    g.quadraticCurveTo(3,-6,10,-5.4);                // shoulders
    g.quadraticCurveTo(15.4,-4.9,17.6,-8.4);         // the neck rises
    g.quadraticCurveTo(18.6,-13.6,22.8,-14.2);       // crown of the head
    g.quadraticCurveTo(26.6,-14.4,28.2,-11.8);       // forehead
    g.quadraticCurveTo(29.6,-9.8,28.6,-8.6);         // the blunt muzzle
    g.quadraticCurveTo(27.2,-7.6,26.2,-5.6);         // chin
    g.quadraticCurveTo(24.6,-2.2,25.2,7);            // throat back to the sea
    g.closePath();
    g.fillStyle=SK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2; g.stroke();
    g.save(); g.clip();
    g.globalAlpha=0.5; g.fillStyle=SK2;              // harbour-seal dapples
    for(let i=0;i<9;i++){
      g.beginPath();
      g.ellipse(-18+hash01(e.x+i*5)*40,-2-hash01(e.x+i*11)*8,1.7,1.2,0,0,6.3); g.fill();
    }
    g.globalAlpha=0.32; g.fillStyle=PALE;            // wet sheen along the back
    g.beginPath(); g.ellipse(0,-3,16,2.4,-0.08,0,6.3); g.fill();
    g.globalAlpha=0.30; g.fillStyle='#3c3a37';       // waterline shadow
    g.fillRect(-28,3.6,60,8);
    g.restore(); g.globalAlpha=1;
    /* the face: big dark eye with a glint, nostril slit, whisker fan */
    g.fillStyle=C.ink;
    g.beginPath(); g.arc(22.6,-11.2,1.5,0,6.3); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.arc(23.1,-11.7,0.55,0,6.3); g.fill();
    g.fillStyle=C.ink;
    g.beginPath(); g.ellipse(27.6,-9.9,0.75,0.5,-0.5,0,6.3); g.fill();
    g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.5;
    for(let i=0;i<4;i++){
      g.beginPath(); g.moveTo(26.8,-8.6);
      g.quadraticCurveTo(29.4,-8.2+i*0.8,32.4,-8.8+i*1.6); g.stroke();
    }
    g.globalAlpha=0.75; g.lineWidth=0.9;             // the faintly amused mouth
    g.beginPath(); g.moveTo(27.4,-7.6); g.quadraticCurveTo(26.2,-6.6,24.8,-6.6); g.stroke();
    g.globalAlpha=1;
    g.restore();
    // ripples where the body meets the water
    g.strokeStyle='#e6eeee'; g.globalAlpha=0.5; g.lineWidth=1.3;
    for(let i=0;i<3;i++){ g.beginPath(); g.ellipse(0,7,20+i*11+Math.sin(t*2+i)*3,3.2+i,0,0,6.3); g.stroke(); }
    g.globalAlpha=1;
  } else {
    const lift=(e.lift||0), br=(e.breathe||0)*0.5;
    // the body: a plump curve, head lifted a little in the banana pose
    g.beginPath();
    g.moveTo(-27,4);
    g.quadraticCurveTo(-30,-6-lift*2,-20,-9-lift*2);       // hind flippers end
    g.quadraticCurveTo(-4,-15-br,12,-11-lift*3);
    g.quadraticCurveTo(23,-8-lift*6,26,-14-lift*7);        // head lifts
    g.quadraticCurveTo(30,-6,22,-2);
    g.quadraticCurveTo(4,3,-16,5);
    g.closePath();
    g.fillStyle=SK; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.2; g.stroke();
    g.save(); g.clip();
    g.fillStyle=SK2; g.globalAlpha=0.55;
    for(let i=0;i<16;i++){
      g.beginPath(); g.ellipse(-24+hash01(e.x+i*3)*48,-11+hash01(e.x+i*7)*13,1.9,1.4,0,0,6.3); g.fill();
    }
    g.globalAlpha=0.35; g.fillStyle=PALE;
    g.beginPath(); g.ellipse(0,1,22,4,0,0,6.3); g.fill();
    g.restore(); g.globalAlpha=1;
    // hind flippers
    g.strokeStyle=C.ink; g.lineWidth=2; g.fillStyle=SK2;
    g.beginPath(); g.moveTo(-25,-6); g.quadraticCurveTo(-36,-11,-38,-3);
    g.quadraticCurveTo(-33,-1,-25,-1); g.closePath(); g.fill(); g.stroke();
    // fore flipper laid along the side
    g.beginPath(); g.moveTo(6,-3); g.quadraticCurveTo(14,3,8,5);
    g.quadraticCurveTo(2,4,2,-1); g.closePath(); g.fill(); g.stroke();
    // face
    const hx=24, hy=-12-lift*6.4;
    g.fillStyle=C.ink;
    g.beginPath(); g.arc(hx-2,hy,1.5,0,6.3); g.fill();
    if(e.look) { g.fillStyle='#fff'; g.beginPath(); g.arc(hx-1.4,hy-0.6,0.6,0,6.3); g.fill(); g.fillStyle=C.ink; }
    g.beginPath(); g.arc(hx+3.4,hy+2.4,1.2,0,6.3); g.fill();
    g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.5;
    for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(hx+3,hy+2.2+i*0.6); g.lineTo(hx+10,hy+0.4+i*1.7); g.stroke(); }
    g.globalAlpha=0.8; g.lineWidth=1.1;
    g.beginPath(); g.moveTo(hx+1.2,hy+4.2); g.quadraticCurveTo(hx-1.4,hy+5.2,hx-3.6,hy+4.0); g.stroke();
    g.globalAlpha=1;
  }
  g.restore();
}

/* --- a rabbit in the dune grass: upright, wary, quick to bolt --- */
/* --- a great blue heron, standing in the shallows -----------------------
   Straight out of the photograph: one leg in the water, a long S-curved
   neck, a yellow dagger of a bill, the black eye-stripe running back into
   a wispy crest, and shaggy grey shoulder plumes. He mostly stands. When
   Jimothy gets too close he stretches up, then unfolds and flaps away. */
function drawHeron(e,t){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  g.scale((e.face<0?-1:1)*(e.s||1),(e.s||1));
  const GY='#7e8b99', GY2='#5f6c7b', PALE='#d6dbe0', DK='#2a3038', BILL='#d9b755';
  const al=e.alert||0, fly=e.fly||0;
  if(fly>0){
    /* leaving: the whole bird lifts and the wings come down in slow beats */
    g.translate(0,-fly*54);
    const beat=Math.sin(t*7.5);
    g.strokeStyle=C.ink; g.lineWidth=2.0;
    for(const s of [1,-1]){
      g.beginPath(); g.moveTo(0,-26);
      g.quadraticCurveTo(-22*s,-34-beat*14,-46*s,-24-beat*20);
      g.quadraticCurveTo(-24*s,-22,0,-22); g.closePath();
      g.fillStyle= s>0?GY:GY2; g.fill(); g.stroke();
    }
    g.strokeStyle=DK; g.lineWidth=3.4; g.lineCap='round';   // legs trailing
    g.beginPath(); g.moveTo(-4,-20); g.lineTo(-30,-12); g.stroke();
  }
  /* legs — one straight down, one folded up, as in the photograph */
  if(fly<=0){
    g.strokeStyle=DK; g.lineWidth=2.6; g.lineCap='round';
    g.beginPath(); g.moveTo(-1,-22); g.lineTo(0.5,-2); g.stroke();
    g.strokeStyle='#b9a06a'; g.lineWidth=1.5;
    g.beginPath(); g.moveTo(-1,-22); g.lineTo(0.5,-2); g.stroke();
    g.strokeStyle=DK; g.lineWidth=2.2;
    g.beginPath(); g.moveTo(-3,-22); g.quadraticCurveTo(-9,-14,-5,-9); g.stroke();
  }
  /* the body: a deep teardrop with shaggy plumes off the back */
  const by=-26-al*3;
  g.beginPath();
  g.moveTo(6,by+2);
  g.quadraticCurveTo(9,by-9,1,by-11);
  g.quadraticCurveTo(-11,by-12,-17,by-5);
  g.quadraticCurveTo(-23,by+2,-16,by+5);
  g.quadraticCurveTo(-5,by+8,6,by+2);
  g.closePath();
  g.fillStyle=GY; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.8; g.stroke();
  g.save(); g.clip();
  g.fillStyle=GY2; g.globalAlpha=0.6;                       // the folded wing
  g.beginPath(); g.ellipse(-7,by+1,11,5.4,-0.12,0,6.3); g.fill();
  g.globalAlpha=0.45; g.fillStyle=DK;
  g.beginPath(); g.ellipse(-14,by+3,7,3.2,-0.2,0,6.3); g.fill();
  g.restore();
  g.strokeStyle=GY2; g.lineWidth=1.0; g.globalAlpha=0.75;   // shaggy plumes
  for(let i=0;i<4;i++){
    g.beginPath(); g.moveTo(-6-i*3,by+4);
    g.quadraticCurveTo(-16-i*3,by+7,-22-i*2.4,by+5); g.stroke();
  }
  g.globalAlpha=1;
  /* the long S-neck — it straightens as he gets nervous */
  const nk=al*7;
  g.strokeStyle=C.ink; g.lineWidth=5.2; g.lineCap='round';
  g.beginPath(); g.moveTo(2,by-6);
  g.quadraticCurveTo(9+nk*0.3,by-16-nk*0.5,6,by-26-nk);
  g.stroke();
  g.strokeStyle=PALE; g.lineWidth=3.4;
  g.beginPath(); g.moveTo(2,by-6);
  g.quadraticCurveTo(9+nk*0.3,by-16-nk*0.5,6,by-26-nk);
  g.stroke();
  /* head */
  const hy2=by-30-nk;
  inkEllipse(g,6.6,hy2,4.6,3.6,7,PALE,C.ink,1.5);
  g.fillStyle=DK;                                            // the black eye-stripe
  g.beginPath();
  g.moveTo(4.0,hy2-2.6); g.quadraticCurveTo(9.0,hy2-3.6,10.6,hy2-1.6);
  g.quadraticCurveTo(6.0,hy2-1.0,3.4,hy2-1.2); g.closePath(); g.fill();
  g.strokeStyle=DK; g.lineWidth=1.3; g.lineCap='round';       // the wispy crest
  g.beginPath(); g.moveTo(3.6,hy2-2.2); g.quadraticCurveTo(-1.4,hy2-3.0,-4.4,hy2+0.6); g.stroke();
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(7.4,hy2-1.4,0.9,0,6.3); g.fill();
  /* the bill: a long yellow dagger */
  g.beginPath();
  g.moveTo(10.4,hy2-1.2); g.lineTo(24.0,hy2+0.6); g.lineTo(10.4,hy2+1.8); g.closePath();
  g.fillStyle=BILL; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.2; g.stroke();
  g.strokeStyle=C.ink; g.lineWidth=0.7; g.globalAlpha=0.6;
  g.beginPath(); g.moveTo(10.6,hy2+0.4); g.lineTo(23.4,hy2+0.8); g.stroke();
  g.globalAlpha=1;
  g.restore();
  /* his reflection and the ring where his leg enters the water */
  if(fly<=0){
    ctx.save(); ctx.globalAlpha=0.22; ctx.strokeStyle='#e6eeee'; ctx.lineWidth=1.2;
    for(let i=0;i<2;i++){
      ctx.beginPath(); ctx.ellipse(e.x,e.y+1,9+i*8+Math.sin(t*1.6+i)*2,2.4+i*0.9,0,0,6.3); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawRabbit(e,t){
  const g=ctx; g.save(); g.translate(e.x,e.y);
  g.scale((e.dir||1)<0?-1:1,1);
  const F='#9c9484', F2='#7d7668', PALE='#e6e0d2';
  const al=clamp(e.alert||0,0,1), air=e.hop>0?1:0;
  const lean=air?-0.22:0;
  g.save(); g.rotate(lean);
  g.globalAlpha=0.15; g.fillStyle=C.ink;
  if(!air){ g.beginPath(); g.ellipse(0,e.h+1,15,3.4,0,0,6.3); g.fill(); }
  g.globalAlpha=1;
  // haunch and body
  g.beginPath();
  g.moveTo(-13,e.h);
  g.quadraticCurveTo(-17,e.h*0.3,-9,-2);
  g.quadraticCurveTo(0,-7,7,-1);
  g.quadraticCurveTo(12,e.h*0.5,9,e.h);
  g.closePath();
  g.fillStyle=F; g.fill(); g.strokeStyle=C.ink; g.lineWidth=2.0; g.stroke();
  g.save(); g.clip();
  g.fillStyle=F2; g.globalAlpha=0.45;
  g.beginPath(); g.ellipse(-9,e.h*0.4,7,9,0,0,6.3); g.fill();
  g.globalAlpha=0.5; g.fillStyle=PALE;
  g.beginPath(); g.ellipse(6,e.h*0.7,6,5,0,0,6.3); g.fill();
  g.restore(); g.globalAlpha=1;
  // cotton tail
  inkEllipse(g,-12.5,e.h*0.42,3.6,3.4,3,PALE,C.ink,1.5);
  // hind foot
  g.fillStyle=F2; g.strokeStyle=C.ink; g.lineWidth=1.5;
  if(air){
    g.beginPath(); g.ellipse(-9,e.h-1,6.4,2.4,-0.5,0,6.3); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(6,e.h-2,4.4,2.0,0.5,0,6.3); g.fill(); g.stroke();
  } else {
    g.beginPath(); g.ellipse(-6,e.h-1,6.6,2.4,0,0,6.3); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(6,e.h-1,3.6,1.9,0,0,6.3); g.fill(); g.stroke();
  }
  // head
  const hx=7.5, hy=-4.5;
  inkEllipse(g,hx,hy,6.2,5.4,7,F,C.ink,1.9);
  // ears — up and alert, or laid back when he is about to bolt
  const back=air?1:al*0.55;
  for(let i=0;i<2;i++){
    const a=(-0.30+i*0.26)+back*1.15+ (i?0.06:-0.06)*Math.sin(t*3+(e.ear||0));
    g.save(); g.translate(hx-1.4+i*1.6,hy-3.4); g.rotate(a);
    g.beginPath(); g.ellipse(0,-6.6,2.2,7.0,0,0,6.3);
    g.fillStyle=F; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.5; g.stroke();
    g.beginPath(); g.ellipse(0,-6.4,1.0,5.0,0,0,6.3);
    g.fillStyle='#c3a89b'; g.globalAlpha=0.7; g.fill(); g.globalAlpha=1;
    g.restore();
  }
  g.fillStyle=C.ink;
  g.beginPath(); g.arc(hx+2.0,hy-0.8,1.3,0,6.3); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.arc(hx+2.4,hy-1.3,0.5,0,6.3); g.fill();
  g.fillStyle='#b9847c'; g.beginPath(); g.ellipse(hx+5.6,hy+1.6,1.2,0.9,0,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=0.6; g.globalAlpha=0.45;
  for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(hx+5.4,hy+1.4+i*0.7); g.lineTo(hx+12,hy-0.4+i*1.6); g.stroke(); }
  g.globalAlpha=1;
  g.restore();
  g.restore();
}

/* soft contact shadows so the cast stand ON the ground instead of near it */
function entShadow(cx,cy,rx,al){
  ctx.save(); ctx.globalAlpha=al||0.13; ctx.fillStyle=C.ink;
  ctx.beginPath(); ctx.ellipse(cx,cy,rx,rx*0.22,0,0,6.3); ctx.fill(); ctx.restore();
}
function drawEntities(G,camx){
  for(const e of LV.entities){
    if(e.x<camx-160||e.x>camx+VW+160) continue;
    if(e.kind==='crab') entShadow(e.x,e.y+e.h+1,15);
    else if(e.kind==='hermitCrab') entShadow(e.x,e.y+e.h+1,13,.10);
    else if(e.kind==='dog') entShadow(e.x+2,e.y+e.h+1.5,22);
    else if(e.kind==='passenger'||e.kind==='deckhand') entShadow(e.x+e.w/2,e.y+e.h+1,14*(e.big||1));
    else if(e.kind==='gent'||e.kind==='woman') entShadow(e.x+e.w/2,e.y+e.h+1,15*(e.big||1));
    else if(e.kind==='neighborKid') entShadow(e.x,e.y+e.h+1,11,0.10);
    else if(e.kind==='gull'&&e.mode==='perch') entShadow(e.x+2,e.y+17,16,0.11);
    else if(e.kind==='seal'&&e.mode==='haul'&&!e.silly) entShadow(e.x,e.y+8,34,0.10);
    else if(e.kind==='tractor') entShadow(e.x+e.w*0.06,e.y+2,e.w*0.5,0.11);
    if(e.kind==='tractor') drawTractor(e,G);
    else if(e.kind==='hangapple') drawHangApple(e);
    else if(e.kind==='rowboat') drawRowboat(e,G);
    else if(e.kind==='slug') drawSlug(e);
    else if(e.kind==='eagle') drawEagle(e,G.time);
    else if(e.kind==='seal') drawSeal(e,G.time);
    else if(e.kind==='rabbit') drawRabbit(e,G.time);
    else if(e.kind==='heron') drawHeron(e,G.time);
    else if(e.kind==='gull') drawGull(e,G.time);
    else if(e.kind==='cart') drawCart(e);
    else if(e.kind==='passenger') drawPerson(e,'passenger');
    else if(e.kind==='deckhand') drawPerson(e,'deckhand');
    else if(e.kind==='dog') drawDog(e);
    else if(e.kind==='swing') drawSwing(e,G);
    else if(e.kind==='gent') drawGent(e,G);
    else if(e.kind==='woman') drawWoman(e,G);
    else if(e.kind==='neighborKid') drawNeighborKid(e,G);
    else if(e.kind==='crab') drawCrab(e,G);
    else if(e.kind==='hermitCrab') drawHermitCrab(e,G);
    else if(e.kind==='bagdrop'){
      const bob=e.rest?Math.sin(G.time*3)*1.5:0;
      drawBag(e.x+e.w/2,e.y+e.h/2+bob,1.15);
      if(e.rest){ ctx.save(); ctx.globalAlpha=0.5+Math.sin(G.time*4)*0.2;
        inkEllipse(ctx,e.x+e.w/2,e.y+e.h/2,22,22,3,'rgba(0,0,0,0)',C.warm2,2); ctx.restore(); }
    }
  }
}
function drawPickups(G,camx){
  for(const k of LV.pickups){
    if(k.got) continue;
    if(k.kind==='bigHermitShell'){
      const stage=DenSave.questStage(HERMIT_SHELL_QUEST);
      if(stage<1||stage>=2) continue;
    }
    if(k.x<camx-60||k.x>camx+VW+60) continue;
    const bob=Math.sin(G.time*3+k.ph)*3;
    const g=ctx; g.save(); g.translate(k.x+4,k.y+4+bob);
    if(k.kind==='bag'){
      g.rotate(Math.sin(G.time*1.6)*0.05);
      g.save(); g.globalAlpha=0.26; inkEllipse(g,0,2,20,18,3,C.warm,null,0); g.restore();
      g.scale(1.1,1.1); drawBagLocal(g);
    } else if(k.kind==='shell'){
      g.rotate(-0.18+Math.sin(G.time*1.6+k.ph)*0.10);
      g.beginPath(); g.moveTo(-7.5,4.5); g.quadraticCurveTo(0,-10,7.5,4.5); g.closePath();
      g.fillStyle='#f3eddf'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.7; g.stroke();
      g.lineWidth=0.9; g.globalAlpha=0.55;
      g.beginPath(); g.moveTo(0,4.5); g.lineTo(0,-6); g.moveTo(-3.6,4.5); g.lineTo(-2,-4.6);
      g.moveTo(3.6,4.5); g.lineTo(2,-4.6); g.stroke();
    } else if(k.kind==='glass'){
      g.rotate(Math.sin(G.time*1.5+k.ph)*0.28);
      g.save(); g.globalAlpha=0.30; inkEllipse(g,0,0,12,12,3,'#a9cfc7',null,0); g.restore();
      g.beginPath(); g.moveTo(-5.4,4.4); g.quadraticCurveTo(-6.6,-4,1,-6.4);
      g.quadraticCurveTo(6.4,-3,5.4,4.4); g.closePath();
      g.fillStyle='#a9cfc7'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.6; g.stroke();
      g.globalAlpha=0.75; g.strokeStyle=C.white; g.lineWidth=1.3;
      g.beginPath(); g.moveTo(-2.6,1.6); g.lineTo(-1,-2.8); g.stroke();
    } else if(k.kind==='silverDollar'){
      /* rare, heavy, and it catches the light — it should read from across
         the screen without looking like an ordinary coin */
      const spin=Math.sin(G.time*1.6+k.ph);
      g.save(); g.globalAlpha=0.26;
      inkEllipse(g,0,2,17,17,3,'#dfe3e4',null,0); g.restore();
      g.save(); g.scale(0.30+0.70*Math.abs(spin),1);
      g.beginPath(); g.arc(0,0,9.4,0,6.3);
      g.fillStyle='#c9cbcc'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.9; g.stroke();
      g.beginPath(); g.arc(0,0,6.8,0,6.3); g.strokeStyle='#8d9092'; g.lineWidth=1.0; g.stroke();
      g.fillStyle='#8d9092';
      g.beginPath();
      for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?2.0:4.9;
        g.lineTo(Math.cos(a)*r,Math.sin(a)*r); }
      g.closePath(); g.fill();
      g.fillStyle='rgba(255,255,255,0.7)';
      g.beginPath(); g.arc(-3.0,-3.4,1.8,0,6.3); g.fill();
      g.restore();
      if(Math.abs(spin)>0.93){
        g.strokeStyle='#fff'; g.globalAlpha=0.7; g.lineWidth=1.3;
        g.beginPath(); g.moveTo(-13,-9); g.lineTo(-9,-13); g.moveTo(11,7); g.lineTo(14,4); g.stroke();
        g.globalAlpha=1;
      }
    } else if(k.kind==='eagleFeather'){
      g.rotate(-0.30+Math.sin(G.time*1.3+k.ph)*0.06);
      g.strokeStyle=C.ink; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(0,9); g.quadraticCurveTo(-1,-2,3,-10); g.stroke();
      g.fillStyle='#eee9db'; g.lineWidth=1.1;
      g.beginPath(); g.moveTo(3,-10); g.quadraticCurveTo(12,-4,4,7);
      g.quadraticCurveTo(-5,0,3,-10); g.fill(); g.stroke();
      g.fillStyle='#514c46';
      g.beginPath(); g.moveTo(3,-10); g.quadraticCurveTo(9,-7,8,-3);
      g.quadraticCurveTo(4,-5,1,-2); g.closePath(); g.fill();
    } else if(k.kind==='frogPostcard'){
      g.rotate(-.08+Math.sin(G.time*1.2+k.ph)*.06);
      g.save(); g.globalAlpha=.22; inkEllipse(g,0,2,18,14,3,'#86a876',null,0); g.restore();
      g.scale(.43,.43); drawDenFrogPostcard(0,0);
    } else if(k.kind==='ferryMms'){
      g.rotate(.07+Math.sin(G.time*1.4+k.ph)*.06);
      g.save(); g.globalAlpha=.22; inkEllipse(g,0,2,17,18,3,'#e0bb44',null,0); g.restore();
      g.scale(.48,.48); drawDenMms(0,0);
    } else if(k.kind==='pumpkinKeepsake'){
      g.rotate(Math.sin(G.time*1.4+k.ph)*0.06);
      g.save(); g.globalAlpha=.24; inkEllipse(g,0,2,16,16,3,'#e7a14a',null,0); g.restore();
      g.scale(.46,.46); drawDenPumpkin(0,0);
    } else if(k.kind==='clamKeepsake'){
      g.rotate(Math.sin(G.time*1.25+k.ph)*0.08);
      g.save(); g.globalAlpha=.22; inkEllipse(g,0,2,17,14,3,'#d8c88a',null,0); g.restore();
      g.scale(.43,.43); drawDenClamPail(0,0);
    } else if(k.kind==='bigHermitShell'){
      g.rotate(-.12+Math.sin(G.time*1.5+k.ph)*.08);
      g.save(); g.globalAlpha=.24; inkEllipse(g,0,2,18,18,3,'#d9c29a',null,0); g.restore();
      drawHermitShell(g,0,0,.78,'#b79a71',2);
      g.strokeStyle='#fff1bf'; g.globalAlpha=.75; g.lineWidth=1.2;
      g.beginPath(); g.moveTo(-14,-13); g.lineTo(-10,-17); g.moveTo(14,9); g.lineTo(18,6); g.stroke();
    } else if(k.kind==='chapterFind'){
      const v=k.variant||'rainPebble';
      g.rotate(Math.sin(G.time*1.5+k.ph)*.10);
      g.save(); g.globalAlpha=.22;
      inkEllipse(g,0,1,16,16,k.ph,'#f0cc72',null,0); g.restore();
      if(v==='mapleSeed'){
        g.rotate(-.28);
        g.strokeStyle='#6d5635'; g.lineWidth=1.6;
        g.beginPath(); g.moveTo(-1,8); g.quadraticCurveTo(1,-1,2,-10); g.stroke();
        for(const side of [-1,1]){
          g.save(); g.scale(side,1);
          g.fillStyle=side<0?'#d79a45':'#e7b760'; g.strokeStyle=C.ink; g.lineWidth=1.1;
          g.beginPath(); g.moveTo(0,-7); g.quadraticCurveTo(12,-13,10,-1);
          g.quadraticCurveTo(6,5,1,1); g.closePath(); g.fill(); g.stroke(); g.restore();
        }
        inkEllipse(g,0,1,2.8,2.5,k.ph,'#855b31',C.ink,.9);
      }else if(v==='acornCap'){
        g.fillStyle='#8b653c'; g.strokeStyle=C.ink; g.lineWidth=1.4;
        g.beginPath(); g.arc(0,-1,8,Math.PI,0); g.quadraticCurveTo(0,4,-8,-1); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle='#5f472e'; g.lineWidth=.8; g.globalAlpha=.7;
        for(let x=-5;x<=5;x+=3){ g.beginPath(); g.moveTo(x,-5); g.lineTo(x+2,1); g.stroke(); }
        g.globalAlpha=1; g.lineWidth=1.4; g.beginPath(); g.moveTo(0,-8); g.lineTo(2,-12); g.stroke();
      }else if(v==='pumpkinButton'){
        inkEllipse(g,0,0,8.5,8.5,k.ph,'#d9772e',C.ink,1.5);
        g.fillStyle='#5d452f';
        for(const q of [[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]]){
          g.beginPath(); g.arc(q[0],q[1],1.1,0,6.3); g.fill();
        }
      }else if(v==='crabMolt'){
        g.fillStyle='#d7c9ad'; g.strokeStyle=C.ink; g.lineWidth=1.2; g.globalAlpha=.92;
        g.beginPath(); g.moveTo(-8,1); g.quadraticCurveTo(-7,-8,0,-9);
        g.quadraticCurveTo(7,-8,8,1); g.quadraticCurveTo(0,7,-8,1); g.fill(); g.stroke();
        g.lineCap='round';
        for(const side of [-1,1]) for(let i=0;i<3;i++){
          g.beginPath(); g.moveTo(side*(5+i),-1+i*2);
          g.lineTo(side*(11+i*2),2+i*2); g.stroke();
        }
        g.beginPath(); g.moveTo(-6,-1); g.quadraticCurveTo(-12,-6,-13,-1);
        g.moveTo(6,-1); g.quadraticCurveTo(12,-6,13,-1); g.stroke();
        g.globalAlpha=1;
      }else{
        g.fillStyle='#71818a'; g.strokeStyle=C.ink; g.lineWidth=1.4;
        g.beginPath(); g.ellipse(0,0,9,6,-.18,0,6.3); g.fill(); g.stroke();
        g.strokeStyle='rgba(235,249,247,.8)'; g.lineWidth=1.2;
        g.beginPath(); g.arc(-2,-1,4.5,3.5,5.4); g.stroke();
      }
    } else if(k.kind==='apple'){
      g.rotate(Math.sin(G.time*1.4+k.ph)*0.10);
      inkEllipse(g,0,0,6.2,5.6,k.ph*7,'#9aa653',C.ink,1.6);
      g.save(); g.globalAlpha=0.55; g.fillStyle='#a8552f';
      g.beginPath(); g.ellipse(2.2,-0.4,3.0,3.6,0.2,0,6.3); g.fill(); g.restore();
      g.globalAlpha=0.32; g.fillStyle='#cdd287';
      g.beginPath(); g.ellipse(-2.4,-2.0,2.2,1.6,-0.3,0,6.3); g.fill(); g.globalAlpha=1;
      g.strokeStyle='#4c5f33'; g.lineWidth=1.4; g.lineCap='round';
      g.beginPath(); g.moveTo(0.4,-5.4); g.lineTo(1.8,-8.4); g.stroke();
      g.fillStyle='#5f8543';
      g.beginPath(); g.ellipse(3.6,-7.6,2.6,1.3,-0.5,0,6.3); g.fill();
    } else if(k.kind==='cone'){
      g.rotate(-0.16+Math.sin(G.time*1.5+k.ph)*0.10);
      g.save(); g.globalAlpha=0.22; inkEllipse(g,0,1,12,13,3,'#8a6a44',null,0); g.restore();
      g.beginPath(); g.moveTo(0,-9); g.quadraticCurveTo(5.4,-2,4.0,7);
      g.quadraticCurveTo(0,9.4,-4.0,7); g.quadraticCurveTo(-5.4,-2,0,-9); g.closePath();
      g.fillStyle='#8a6a44'; g.fill(); g.strokeStyle=C.ink; g.lineWidth=1.6; g.stroke();
      g.strokeStyle='#5f472c'; g.lineWidth=1.0; g.globalAlpha=0.8;
      for(let i=0;i<4;i++){ const yy=-5.4+i*3.4;
        g.beginPath(); g.moveTo(-3.8,yy); g.quadraticCurveTo(0,yy+2.2,3.8,yy); g.stroke(); }
      g.globalAlpha=1;
    } else if(k.kind==='berry'){
      g.rotate(Math.sin(G.time*1.7+k.ph)*0.12);
      g.save(); g.globalAlpha=0.24; inkEllipse(g,0,0,12,12,3,'#8a4a5e',null,0); g.restore();
      const bp=[[-3.4,1.6,3.4],[3.0,2.0,3.1],[0.2,-2.6,3.3]];
      for(let i=0;i<3;i++){
        inkEllipse(g,bp[i][0],bp[i][1],bp[i][2],bp[i][2]*0.94,k.ph*9+i*5,'#8a4a5e',C.ink,1.5);
        g.fillStyle='rgba(255,255,255,0.5)';
        g.beginPath(); g.arc(bp[i][0]-1,bp[i][1]-1.2,0.7,0,6.3); g.fill();
      }
      g.strokeStyle='#5b6b3d'; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(0.2,-5.4); g.lineTo(1.4,-8.6); g.stroke();
    } else if(k.kind==='shiny'){
      g.rotate(Math.sin(G.time*2+k.ph)*0.3);
      g.save(); g.globalAlpha=0.28;
      inkEllipse(g,0,0,13,13,3,C.warm,null,0); g.restore();
      inkEllipse(g,0,0,7,7,k.ph*10,C.warm,C.ink,1.9);
      g.strokeStyle=C.ink; g.lineWidth=1.2;
      g.beginPath(); g.arc(0,0,3.6,0,6.3); g.stroke();
      g.strokeStyle=C.white; g.lineWidth=1.4; g.globalAlpha=.9;
      g.beginPath(); g.moveTo(-2.4,-3); g.lineTo(-1,-1.4); g.stroke();
    } else {
      g.rotate(-0.2+Math.sin(G.time*2+k.ph)*0.12);
      g.fillStyle=C.warm2; g.strokeStyle=C.ink; g.lineWidth=1.6;
      g.beginPath(); g.rect(-2.6,-8,5.2,16); g.fill(); g.stroke();
      g.globalAlpha=0.35; hatch(g,-2.6,0,5.2,8,4,C.ink,0.6,1);
    }
    g.restore();
  }
}
