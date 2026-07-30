/* Chapter One collection QA: six pocket finds, four interaction stamps,
   the earned Den tin, rebuild hiding, reload persistence, and idempotency.
   Every viewport runs in its own clean browser context. */
const { launchChromium } = require('./playwright-browser');
const path = require('path');
const fs = require('fs');

const file = process.argv[2] || 'dist/jimothy.html';
const target = /^https?:\/\//i.test(file) ? file : 'file://' + path.resolve(file);
const outdir = process.argv[3] || 'shots/ch1-collection';
fs.mkdirSync(outdir, { recursive: true });

const viewports = [
  ['desktop', { width: 1080, height: 640 }],
  ['portrait', { width: 393, height: 852 }],
  ['landscape', { width: 852, height: 393 }]
];

(async () => {
  const browser = await launchChromium();
  let pass = true;

  for (const [tag, viewport] of viewports) {
    const mobile = tag !== 'desktop';
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: mobile ? 2 : 1,
      hasTouch: mobile,
      isMobile: mobile
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push('PAGEERROR: ' + String(error)));
    page.on('console', message => {
      if (message.type() === 'error') errors.push('CONSOLE: ' + message.text());
    });
    await page.goto(target);
    await page.waitForTimeout(250);
    await page.evaluate(() => {
      localStorage.removeItem(DEN_STORAGE_KEY);
      DenSave.data = denDefaults();
    });
    await page.reload();
    await page.waitForTimeout(250);

    const earned = await page.evaluate(() => {
      const neutralInput = () => {
        Input.left = Input.right = Input.down = false;
        Input.jumpHeld = Input.jumpPressed = Input.click = false;
      };
      const touchField = field => {
        neutralInput();
        G.p.x = field.x + Math.max(2, field.w / 2 - G.p.w / 2);
        G.p.y = field.y + Math.max(2, field.h / 2 - G.p.h / 2);
        G.p.vx = 0;
        G.p.vy = 0;
        G.p.onGround = false;
        G.p.lockT = 0;
        updatePlayer(G, 1 / 120);
      };
      const takePickup = pickup => {
        neutralInput();
        G.p.x = pickup.x - 8;
        G.p.y = pickup.y - 8;
        G.p.vx = 0;
        G.p.vy = 0;
        G.p.lockT = 0;
        updateEntities(G, 1 / 60);
        return pickup.got;
      };

      resetGame(1);
      G.state = 'playing';
      const berryFields = LV.fields.filter(field => field.kind === 'blueberry');
      berryFields.forEach(touchField);
      const blueberryVisual = {
        purpleNose: G.p.berryNoseT > 0,
        purplePaws: G.p.berryPawsT > 0
      };
      const montlakeFinds = LV.pickups.filter(pickup => pickup.kind === 'chapterFind');
      const montlakeTaken = montlakeFinds.map(takePickup);

      const roofTrigger = LV.triggers.find(trigger =>
        /ch1-stamp-roof-runner/.test(trigger.fn.toString()));
      G.p.x = 3450;
      G.p.y = 90;
      if (roofTrigger) roofTrigger.fn(G);

      const windTriggers = LV.triggers.filter(trigger =>
        /chapterOneRegisterPinwheel/.test(trigger.fn.toString()));
      windTriggers.sort((a, b) => a.x - b.x).forEach(trigger => trigger.fn(G));
      const afterMontlake = chapterOneProgress();

      startEpisode(2);
      G.state = 'playing';
      const shorelineFind = LV.pickups.find(pickup =>
        pickup.kind === 'chapterFind' && pickup.saveId === 'ch1-find-crab-molt');
      const shorelineTaken = shorelineFind ? takePickup(shorelineFind) : false;

      const bubbles = LV.fields.filter(field => field.kind === 'bubbleTarget')
        .sort((a, b) => a.index - b.index);
      bubbles.forEach(touchField);

      const hornTrigger = LV.triggers.find(trigger =>
        /hornEchoT\s*=\s*7/.test(trigger.fn.toString()));
      if (hornTrigger) hornTrigger.fn(G);
      neutralInput();
      Input.jumpPressed = true;
      updatePlayer(G, 1 / 120);
      neutralInput();

      const complete = chapterOneProgress();
      const montlakeRebuild = buildMontlake();
      const waterfrontRebuild = buildWaterfront();
      const rebuild = {
        berryPartsHidden: montlakeRebuild.fields
          .filter(field => field.kind === 'blueberry').every(field => field.picked),
        montlakeFindsHidden: montlakeRebuild.pickups
          .filter(pickup => pickup.kind === 'chapterFind').every(pickup => pickup.got),
        shorelineFindHidden: waterfrontRebuild.pickups
          .filter(pickup => pickup.kind === 'chapterFind').every(pickup => pickup.got),
        bubblesRemembered: waterfrontRebuild.fields
          .filter(field => field.kind === 'bubbleTarget').every(field => field.hit)
      };
      const itemKeys = Object.keys(DenSave.data.items).sort();
      const decoration = denDecorations().find(item => item.id === CH1_TREASURE_ID);

      enterDen();
      render();
      return {
        berries: {
          count: berryFields.length,
          picked: berryFields.every(field => field.picked),
          purpleNose: blueberryVisual.purpleNose,
          purplePaws: blueberryVisual.purplePaws,
          parts: afterMontlake.berryParts
        },
        montlakeTaken,
        shorelineTaken,
        windTriggers: windTriggers.length,
        bubbles: bubbles.length,
        afterMontlake,
        complete,
        rebuild,
        itemKeys,
        decoration: decoration && { id: decoration.id, label: decoration.label },
        denState: G.state
      };
    });

    await page.screenshot({ path: path.join(outdir, `${tag}_earned-tin.png`) });
    await page.reload();
    await page.waitForTimeout(220);

    const persisted = await page.evaluate(() => {
      const before = JSON.stringify(DenSave.data.items);
      const duplicateFinds = CH1_FIND_IDS.map(id => chapterOneUnlockFind(id, null));
      const duplicateStamps = CH1_STAMP_IDS.map(id => chapterOneUnlockStamp(id, null));
      const duplicateBerries = CH1_BLUEBERRY_PART_IDS.map(id =>
        chapterOneCollectBlueberry(id, null, null));
      const duplicateReward = chapterOneMaybeReward(null, false);
      const after = JSON.stringify(DenSave.data.items);
      const montlake = buildMontlake();
      const waterfront = buildWaterfront();
      return {
        progress: chapterOneProgress(),
        duplicateFinds,
        duplicateStamps,
        duplicateBerries,
        duplicateReward,
        unchanged: before === after,
        decoration: denDecorations().some(item => item.id === CH1_TREASURE_ID),
        berriesHidden: montlake.fields
          .filter(field => field.kind === 'blueberry').every(field => field.picked),
        findsHidden: montlake.pickups
          .filter(pickup => pickup.kind === 'chapterFind').every(pickup => pickup.got) &&
          waterfront.pickups
            .filter(pickup => pickup.kind === 'chapterFind').every(pickup => pickup.got),
        bubblesRemembered: waterfront.fields
          .filter(field => field.kind === 'bubbleTarget').every(field => field.hit)
      };
    });

    const ok =
      earned.berries.count === 3 && earned.berries.picked &&
      earned.berries.purpleNose && earned.berries.purplePaws &&
      earned.berries.parts === 3 &&
      earned.montlakeTaken.length === 4 && earned.montlakeTaken.every(Boolean) &&
      earned.shorelineTaken &&
      earned.windTriggers === 3 && earned.bubbles === 3 &&
      earned.afterMontlake.finds === 5 && earned.afterMontlake.stamps === 2 &&
      earned.complete.berryParts === 3 && earned.complete.finds === 6 &&
      earned.complete.stamps === 4 && earned.complete.reward &&
      earned.rebuild.berryPartsHidden && earned.rebuild.montlakeFindsHidden &&
      earned.rebuild.shorelineFindHidden && earned.rebuild.bubblesRemembered &&
      earned.decoration && earned.decoration.id === 'after-rain-treasure-tin' &&
      earned.denState === 'den' &&
      persisted.progress.berryParts === 3 && persisted.progress.finds === 6 &&
      persisted.progress.stamps === 4 && persisted.progress.reward &&
      persisted.duplicateFinds.every(value => value === false) &&
      persisted.duplicateStamps.every(value => value === false) &&
      persisted.duplicateBerries.every(value => value === false) &&
      persisted.duplicateReward === false && persisted.unchanged &&
      persisted.decoration && persisted.berriesHidden && persisted.findsHidden &&
      persisted.bubblesRemembered && errors.length === 0;

    if (!ok) pass = false;
    console.log(tag, ok ? 'CH1 COLLECTION OK' : 'CH1 COLLECTION FAIL',
      JSON.stringify({ earned, persisted, errors }));
    await context.close();
  }

  await browser.close();
  process.exit(pass ? 0 : 1);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
