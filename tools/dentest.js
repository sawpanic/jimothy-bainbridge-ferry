/* Focused Jimothy's Den QA: separate destination, earned-only decoration,
   replay-safe acquisition, persistence, correct procedural hero, and mobile
   layout. Runs against the deterministic single-file build. */
const { launchChromium } = require('./playwright-browser');
const path = require('path');
const fs = require('fs');

const file=process.argv[2]||'dist/jimothy.html';
const target=/^https?:\/\//i.test(file)?file:'file://'+path.resolve(file);
const outdir=process.argv[3]||'shots/den';
fs.mkdirSync(outdir,{recursive:true});

(async()=>{
  const browser=await launchChromium();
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

      const collectKind=(kind)=>{
        const k=LV.pickups.find(p=>p.kind===kind);
        if(!k) return false;
        G.p.x=k.x-4; G.p.y=k.y-4; G.p.vx=0; G.p.vy=0;
        updateEntities(G,1/60);
        return k.got;
      };
      resetGame(1); startEpisode(3); G.state='playing';
      const mmsCollected=collectKind('ferryMms');

      resetGame(2); G.state='playing';
      const frogPostcardCollected=collectKind('frogPostcard');
      const blackberryCollected=collectKind('berry');
      const pumpkinCollected=collectKind('pumpkinKeepsake');
      const nancyTrigger=LV.triggers.find(t=>/portland-ticket/.test(t.fn.toString()));
      if(nancyTrigger) nancyTrigger.fn(G);
      const nancySemantics=!!nancyTrigger&&/Sealy seal!/.test(nancyTrigger.fn.toString())&&
        !/gives Jimothy|hands Jimothy/i.test(nancyTrigger.fn.toString());

      startEpisode(2); G.state='playing';
      const clamCollected=collectKind('clamKeepsake');
      const hermits=LV.entities.filter(e=>e.kind==='hermitCrab');
      const shellSeeker=hermits.find(e=>e.quest);
      const biggerShell=LV.pickups.find(p=>p.kind==='bigHermitShell');
      const questBefore={
        stage:DenSave.questStage(HERMIT_SHELL_QUEST),
        shellHidden:!!biggerShell&&!collectKind('bigHermitShell')&&!biggerShell.got
      };
      if(shellSeeker){
        G.p.x=shellSeeker.x-G.p.w/2; G.p.y=shellSeeker.y; G.p.vx=0; G.p.vy=0;
        updateBeachEntity(G,shellSeeker,1/60,0);
      }
      const questRequested=DenSave.questStage(HERMIT_SHELL_QUEST)===1;
      const biggerShellCollected=collectKind('bigHermitShell');
      const questCarrying=DenSave.questStage(HERMIT_SHELL_QUEST)===2;
      if(shellSeeker){
        G.p.x=shellSeeker.x-G.p.w/2; G.p.y=shellSeeker.y; G.p.vx=0; G.p.vy=0;
        updateBeachEntity(G,shellSeeker,1/60,0);
        updateBeachEntity(G,shellSeeker,1/60,0); /* completion is idempotent */
      }
      const hermitQuest={
        before:questBefore,
        requested:questRequested,
        picked:biggerShellCollected,
        carrying:questCarrying,
        complete:DenSave.questStage(HERMIT_SHELL_QUEST)===3,
        rewarded:DenSave.has('hermit-old-shell'),
        roomy:!!(shellSeeker&&shellSeeker.fulfilled)
      };

      const hermit=hermits.find(e=>!e.quest),hermitStart=hermit&&hermit.x;
      if(hermit){
        G.p.x=hermit.home+400;
        for(let i=0;i<120;i++) updateBeachEntity(G,hermit,1/60,0);
        G.p.x=hermit.x-G.p.w/2; G.p.y=hermit.y;
        updateBeachEntity(G,hermit,1/60,0);
      }
      const hermitState=hermit?{
        count:hermits.length,moved:Math.abs(hermit.x-hermitStart)>.5,
        bounded:hermit.x>=hermit.home-hermit.range&&hermit.x<=hermit.home+hermit.range,
        hides:hermit.hide>0
      }:{count:0,moved:false,bounded:false,hides:false};

      startEpisode(3); G.state='playing';
      const tractor=LV.entities.find(e=>e.kind==='tractor');
      if(tractor){
        const bx=tractor.x-tractor.w*.56,by=tractor.y-tractor.h*.34;
        G.p.x=bx-G.p.w/2; G.p.y=by-G.p.h+4; G.p.vy=0;
        updateWildlife(G,tractor,1/60);
      }
      const earned={
        mms:mmsCollected&&DenSave.has('ferry-mms'),
        frogPostcard:frogPostcardCollected&&DenSave.has('frog-rock-postcard'),
        blackberryLeaf:blackberryCollected&&DenSave.has('blackberry-leaf-print'),
        pumpkin:pumpkinCollected&&DenSave.has('halloween-pumpkin'),
        ticket:nancySemantics&&DenSave.has('portland-ticket'),
        clams:clamCollected&&DenSave.has('fay-clams'),
        dreidel:!!tractor&&DenSave.has('dreidel'),
        hermitQuest:hermitQuest.complete&&hermitQuest.rewarded
      };

      /* Fill the visual fixture only after the real earning-path assertions. */
      DenSave.unlock('ferry-ticket');
      DenSave.unlock('nancy-bread-plate');
      DenSave.unlock('tractor-toy');
      DenSave.unlock('straw-hat-ribbon');
      DenSave.unlock('fay-shells');
      DenSave.unlock('eagle-feather');
      DenSave.unlock('seal-portrait');
      CH1_FIND_IDS.forEach(id=>DenSave.unlock(id));
      CH1_STAMP_IDS.forEach(id=>DenSave.unlock(id));
      chapterOneMaybeReward(null,false);
      DenSave.acquire('qa.glass.1','seaGlass');
      DenSave.acquire('qa.cap.1','bottleCap');
      G.state='menu'; G.menuSel=2; Input.jumpPressed=true; updateGame(1/60);
      const inDen={
        state:G.state,
        decorations:denDecorations().map(d=>d.id),
        jimothyRendererBlob:drawJimothy.toString().length
      };
      render();
      return {initial,afterPickup,afterReplay,earned,hermitQuest,hermitState,inDen,
        canvas:{w:cv.clientWidth,h:cv.clientHeight},inner:{w:innerWidth,h:innerHeight}};
    });
    await page.screenshot({path:path.join(outdir,`${tag}.png`)});
    await page.reload(); await page.waitForTimeout(200);
    const persisted=await page.evaluate(()=>({
      silver:DenSave.count('silverDollar'),
      ticket:DenSave.has('ferry-ticket'),
      nancyTicket:DenSave.has('portland-ticket'),
      mms:DenSave.has('ferry-mms'),
      frogPostcard:DenSave.has('frog-rock-postcard'),
      blackberryLeaf:DenSave.has('blackberry-leaf-print'),
      chapterOneTin:DenSave.has(CH1_TREASURE_ID),
      hermitStage:DenSave.questStage(HERMIT_SHELL_QUEST),
      hermitShell:DenSave.has('hermit-old-shell')
    }));
    const ok=
      result.initial.chapters===2&&result.initial.destinations===3&&
      result.initial.decorations===0&&result.initial.rendererShared&&
      result.afterPickup.count===1&&result.afterPickup.got&&
      result.afterReplay===1&&result.inDen.state==='den'&&
      Object.values(result.earned).every(Boolean)&&
      result.hermitQuest.before.stage===0&&result.hermitQuest.before.shellHidden&&
      result.hermitQuest.requested&&result.hermitQuest.picked&&result.hermitQuest.carrying&&
      result.hermitQuest.complete&&result.hermitQuest.rewarded&&result.hermitQuest.roomy&&
      result.hermitState.count>=5&&result.hermitState.moved&&
      result.hermitState.bounded&&result.hermitState.hides&&
      result.inDen.decorations.includes('silver-dollars')&&
      result.inDen.decorations.includes('ferry-ticket')&&
      result.inDen.decorations.includes('ferry-mms')&&
      result.inDen.decorations.includes('frog-rock-postcard')&&
      result.inDen.decorations.includes('blackberry-leaf-print')&&
      result.inDen.decorations.includes('after-rain-treasure-tin')&&
      result.inDen.decorations.includes('portland-ticket')&&
      result.inDen.decorations.includes('dreidel')&&
      result.inDen.decorations.includes('halloween-pumpkin')&&
      result.inDen.decorations.includes('fay-clams')&&
      result.inDen.decorations.includes('hermit-old-shell')&&
      persisted.silver===1&&persisted.ticket&&persisted.nancyTicket&&persisted.mms&&
      persisted.frogPostcard&&persisted.blackberryLeaf&&persisted.hermitStage===3&&
      persisted.chapterOneTin&&persisted.hermitShell&&errors.length===0;
    if(!ok) pass=false;
    console.log(tag,ok?'DEN OK':'DEN FAIL',JSON.stringify({result,persisted,errors}));
    await context.close();
  }
  await browser.close();
  process.exit(pass?0:1);
})().catch(error=>{ console.error(error); process.exit(1); });
