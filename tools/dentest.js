/* Focused Jimothy's Den QA: separate destination, earned-only decoration,
   replay-safe acquisition, persistence, correct procedural hero, and mobile
   layout. Runs against the deterministic single-file build. */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const file=process.argv[2]||'dist/jimothy.html';
const target=/^https?:\/\//i.test(file)?file:'file://'+path.resolve(file);
const outdir=process.argv[3]||'shots/den';
fs.mkdirSync(outdir,{recursive:true});

(async()=>{
  const browser=await chromium.launch();
  let pass=true;
  for(const [tag,viewport] of [
    ['desktop',{width:960,height:540}],
    ['portrait',{width:393,height:852}],
    ['landscape',{width:852,height:393}]
  ]){
    const context=await browser.newContext({
      viewport,deviceScaleFactor:tag==='desktop'?1:2,
      hasTouch:tag!=='desktop',isMobile:tag!=='desktop'
    });
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(target);
    await page.waitForTimeout(300);
    await page.evaluate(()=>{ localStorage.removeItem(DEN_STORAGE_KEY); DenSave.data=denDefaults(); });
    await page.reload();
    await page.waitForTimeout(300);

    const result=await page.evaluate(()=>{
      const initial={
        chapters:CHAPTERS.length,
        destinations:MENU_DESTINATIONS,
        decorations:denDecorations().length,
        rendererShared:/drawJimothy/.test(drawDen.toString())&&!/atlas|illustratedFrame/.test(drawDen.toString())
      };
      resetGame(2); G.state='playing';
      const k=LV.pickups.find(p=>p.kind==='silverDollar');
      G.p.x=k.x-4; G.p.y=k.y-4; G.p.vx=0; G.p.vy=0;
      updateEntities(G,1/60);
      const afterPickup={count:DenSave.count('silverDollar'),got:k.got};

      resetGame(2); G.state='playing';
      const replay=LV.pickups.find(p=>p.kind==='silverDollar');
      G.p.x=replay.x-4; G.p.y=replay.y-4; G.p.vx=0; G.p.vy=0;
      updateEntities(G,1/60);
      const afterReplay=DenSave.count('silverDollar');

      DenSave.unlock('ferry-ticket');
      G.state='menu'; G.menuSel=2; Input.jumpPressed=true; updateGame(1/60);
      const inDen={
        state:G.state,
        decorations:denDecorations().map(d=>d.id),
        jimothyRendererBlob:drawJimothy.toString().length
      };
      render();
      return {initial,afterPickup,afterReplay,inDen,canvas:{w:cv.clientWidth,h:cv.clientHeight},inner:{w:innerWidth,h:innerHeight}};
    });
    await page.screenshot({path:path.join(outdir,`${tag}.png`)});
    await page.reload(); await page.waitForTimeout(200);
    const persisted=await page.evaluate(()=>({
      silver:DenSave.count('silverDollar'),
      ticket:DenSave.has('ferry-ticket')
    }));
    const ok=
      result.initial.chapters===2&&result.initial.destinations===3&&
      result.initial.decorations===0&&result.initial.rendererShared&&
      result.afterPickup.count===1&&result.afterPickup.got&&
      result.afterReplay===1&&result.inDen.state==='den'&&
      result.inDen.decorations.includes('silver-dollars')&&
      result.inDen.decorations.includes('ferry-ticket')&&
      persisted.silver===1&&persisted.ticket&&errors.length===0;
    if(!ok) pass=false;
    console.log(tag,ok?'DEN OK':'DEN FAIL',JSON.stringify({result,persisted,errors}));
    await context.close();
  }
  await browser.close();
  process.exit(pass?0:1);
})().catch(error=>{ console.error(error); process.exit(1); });
