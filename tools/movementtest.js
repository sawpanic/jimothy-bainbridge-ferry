/* Focused hanging and driftwood-swing state-machine QA.
   Usage: node tools/movementtest.js <file-or-url> */
const { launchChromium } = require('./playwright-browser');
const path = require('path');
const fs = require('fs');

const file=process.argv[2]||'dist/jimothy.html';
const target=/^https?:\/\//i.test(file)?file:'file://'+path.resolve(file);
const outdir=process.argv[3]||'shots/movement';
fs.mkdirSync(outdir,{recursive:true});

(async()=>{
  const browser=await launchChromium();
  const context=await browser.newContext({viewport:{width:960,height:540}});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(target);
  await page.waitForTimeout(250);

  const result=await page.evaluate(()=>{
    const clearInput=()=>{
      Input.left=false; Input.right=false; Input.down=false;
      Input.jumpHeld=false; Input.jumpPressed=false;
    };
    const stepSwing=(sw,n,pump)=>{
      for(let i=0;i<n;i++){
        clearInput();
        const travel=Math.cos(sw.phase||0)>=0?1:-1;
        const d=pump?travel:0;
        Input.right=d>0; Input.left=d<0;
        updatePlayer(G,1/60); updateBeachEntity(G,sw,1/60,0);
      }
    };

    /* ---- driftwood swing ---- */
    resetGame(2); G.state='playing';
    const sw=LV.entities.find(e=>e.kind==='swing');
    const seat=swingSeat(sw);
    G.p.x=seat[0]-G.p.w/2; G.p.y=seat[1]-G.p.h+2;
    G.p.vy=0; G.p.onGround=false;
    clearInput(); Input.jumpHeld=true;              // the hop used to land
    updateBeachEntity(G,sw,1/60,0);
    const mounted=G.p.riding===sw&&sw.rider===G.p;
    updatePlayer(G,1/60);
    const heldLandingSafe=G.p.riding===sw&&G.p.swingJumpLock;

    clearInput(); updatePlayer(G,1/60);             // release once to arm launch
    const armed=G.p.riding===sw&&!G.p.swingJumpLock;
    const amp0=sw.amp;
    stepSwing(sw,110,true);
    const pumped=sw.amp>amp0+.10;

    clearInput(); Input.jumpHeld=true;
    for(let i=0;i<24;i++){ updatePlayer(G,1/60); updateBeachEntity(G,sw,1/60,0); }
    const charged=G.p.swingCharging&&G.p.swingChargeT>.25;
    clearInput(); updatePlayer(G,1/60); updateBeachEntity(G,sw,1/60,0);
    const swingLaunch={
      released:!G.p.riding&&!sw.rider&&G.p.state==='air',
      upward:G.p.vy<-350,
      momentum:Math.abs(G.p.vx)>180
    };

    /* A reset must clear both sides of an attachment. */
    sw.rider=G.p; G.p.riding=sw; G.p.respawn={x:120,y:FLOOR};
    respawn(G);
    const resetClean=!G.p.riding&&!sw.rider&&!G.p.swingCharging;

    /* ---- hand-over-hand bar travel and charged kip ---- */
    resetGame(1); startEpisode(3); G.state='playing'; clearInput();
    const bar=LV.bars[0];
    G.p.x=bar.x+35; G.p.y=bar.y; G.p.vy=0; G.p.onGround=false;
    updatePlayer(G,1/60);
    const grabbed=G.p.state==='hang'&&G.p.bar===bar;
    const hangX=G.p.x;
    Input.right=true;
    for(let i=0;i<24;i++) updatePlayer(G,1/60);
    const shimmied=G.p.state==='hang'&&G.p.x>hangX+10&&G.p.hangSway>.35;

    clearInput(); Input.jumpHeld=true; Input.right=true;
    for(let i=0;i<20;i++) updatePlayer(G,1/60);
    const kipCharged=G.p.state==='hang'&&G.p.charging&&G.p.chargeT>.2;
    Input.jumpHeld=false; updatePlayer(G,1/60);
    const kipLaunch={
      released:G.p.state==='air'&&!G.p.bar,
      upward:G.p.vy<-390,
      directed:G.p.vx>150
    };

    /* Down always offers a quiet, non-launching drop. */
    G.p.state='hang'; G.p.bar=bar; G.p.x=bar.x+60; G.p.y=bar.y+28;
    G.p.vx=0; G.p.vy=0; G.p.charging=false; clearInput(); Input.down=true;
    updatePlayer(G,1/60);
    const dropped=G.p.state==='air'&&!G.p.bar&&G.p.vy>0;
    clearInput();

    return {mounted,heldLandingSafe,armed,pumped,charged,swingLaunch,resetClean,
      grabbed,shimmied,kipCharged,kipLaunch,dropped};
  });

  const flat=[
    result.mounted,result.heldLandingSafe,result.armed,result.pumped,result.charged,
    ...Object.values(result.swingLaunch),result.resetClean,result.grabbed,result.shimmied,
    result.kipCharged,...Object.values(result.kipLaunch),result.dropped
  ];
  const ok=flat.every(Boolean)&&errors.length===0;
  /* Two visual fixtures keep the new illustrated poses reviewable. */
  await page.evaluate(()=>{
    resetGame(2); G.state='playing';
    const sw=LV.entities.find(e=>e.kind==='swing'),s=swingSeat(sw);
    G.p.x=s[0]-G.p.w/2; G.p.y=s[1]-G.p.h+2; G.p.vy=0;
    updateBeachEntity(G,sw,1/60,0);
    Input.jumpHeld=false; Input.right=true;
    for(let i=0;i<34;i++){ updatePlayer(G,1/60); updateBeachEntity(G,sw,1/60,0); }
    G.cam.x=sw.x-VW/2; G.cardT=0; G.zoneT=0; G.bannerT=0; G.says.length=0; render();
  });
  await page.screenshot({path:path.join(outdir,'swing-mounted.png')});
  await page.evaluate(()=>{
    resetGame(1); startEpisode(3); G.state='playing';
    const b=LV.bars[1]||LV.bars[0];
    G.p.x=b.x+b.w*.45; G.p.y=b.y+28; G.p.state='hang'; G.p.bar=b;
    G.p.hangSway=.7; G.p.hangPhase=1.4; G.p.vx=0; G.p.vy=0;
    G.cam.x=G.p.x-VW/2; G.cardT=0; G.zoneT=0; G.bannerT=0; G.says.length=0; render();
  });
  await page.screenshot({path:path.join(outdir,'bar-hang.png')});
  console.log(ok?'HANG/SWING OK':'HANG/SWING FAIL',JSON.stringify({result,errors}));
  await context.close(); await browser.close();
  process.exit(ok?0:1);
})().catch(error=>{ console.error(error); process.exit(1); });
