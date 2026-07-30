/* Focused Chapter One QA: anonymous four-child cast, Montlake landmarks,
   optional traversal, public waterfront route, continuous progression into
   the original ferry, and desktop/mobile rendering. */
const { launchChromium } = require('./playwright-browser');
const path = require('path');
const fs = require('fs');

const file = process.argv[2] || 'dist/jimothy.html';
const target = /^https?:\/\//i.test(file) ? file : 'file://' + path.resolve(file);
const outdir = process.argv[3] || 'shots/montlake';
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
    await page.waitForTimeout(350);

    const result = await page.evaluate(() => {
      const sorted = values => [...values].sort();
      const structural = {
        chapters: CHAPTERS.length,
        destinations: MENU_DESTINATIONS,
        chapterOneBuilders: chapterStages(1).map(stage => stage.build.name),
        chapterTwoBuilders: chapterStages(2).map(stage => stage.build.name)
      };

      resetGame(1);
      G.state = 'playing';
      const montlake = {
        episode: G.episode,
        theme: LV.theme,
        width: LV.width,
        objective: G.objective,
        zoneNames: LV.zones.map(zone => zone.name),
        daylight: LV.zones.every(zone => zone.rain === 0),
        attractionCount: LV.attractions.length,
        heroHouse: LV.props.filter(prop => prop.type === 'heroCraftsman').length,
        requiredProps: [
          'heroCraftsman', 'bluePumpkinHouse', 'webbedStair', 'swingHedge',
          'piratePorch', 'stationWagon', 'mapleCanopy', 'lushBank',
          'mossTerrace', 'blueberryBush', 'porchSwingBackdrop',
          'adjacentRoofHouse', 'roofLeaves', 'downspoutRun',
          'pinwheelGarden', 'sheetGhostGarden', 'webBounce', 'leafGust'
        ].every(type => LV.props.some(prop => prop.type === type)),
        denseFields: ['blueberry', 'springweb', 'gutterflow'].every(kind =>
          LV.fields.some(field => field.kind === kind)),
        roofRun: LV.oneways.filter(platform => platform.type === 'mossroof').length >= 6,
        porchSwing: LV.entities.some(entity =>
          entity.kind === 'swing' && entity.porch && entity.id === 'porch-roof-swing'),
        citySwing: LV.entities.some(entity => entity.kind === 'swing' && entity.city),
        stageTrigger: LV.triggers.some(trigger => /nextEpisode/.test(trigger.fn.toString())),
        checkpoints: LV.checkpoints.length,
        completeGround: (() => {
          const ground = LV.solids
            .filter(solid => solid.y === FLOOR && solid.h >= 200)
            .sort((a, b) => a.x - b.x);
          if (!ground.length || ground[0].x > LV.minX) return false;
          let end = ground[0].x + ground[0].w;
          for (const solid of ground.slice(1)) {
            if (solid.x > end + 1) return false;
            end = Math.max(end, solid.x + solid.w);
          }
          return end >= LV.width;
        })()
      };

      const kids = LV.entities.filter(entity => entity.kind === 'neighborKid');
      const solo = kids.filter(entity => !entity.tableau);
      const tableau = kids.filter(entity => entity.tableau);
      const expectedVariants = ['blueDark', 'blueSandy', 'blueTall', 'yellowCurls'];
      const cast = {
        total: kids.length,
        solo: solo.length,
        tableau: tableau.length,
        soloVariants: sorted(solo.map(kid => kid.variant)),
        tableauVariants: sorted(tableau.map(kid => kid.variant)),
        expectedVariants: sorted(expectedVariants),
        uniqueIds: new Set(kids.map(kid => kid.id)).size === kids.length,
        nonsolid: LV.solids.every(solid => solid.kind !== 'neighborKid'),
        youngestDetails: !!NEIGHBOR_KID_STYLE.yellowCurls.sailboats &&
          NEIGHBOR_KID_STYLE.yellowCurls.coat === '#e0a719',
        blueCoats: expectedVariants.slice(0, 3).every(variant =>
          /^#(?:1|2|3)/.test(NEIGHBOR_KID_STYLE[variant].coat))
      };

      const first = solo.find(kid => kid.variant === 'yellowCurls');
      G.p.x = first.x - G.p.w / 2;
      G.p.y = FLOOR - STAND_H;
      G.p.vx = 0;
      G.p.vy = 0;
      G.p.onGround = true;
      G.p.lockT = 0;
      G.p.state = 'idle';
      updateNeighborKid(G, first, 1 / 60);
      const firstWaveCount = G.waveReturns;
      updateNeighborKid(G, first, 1 / 60);
      const wave = {
        greeted: first.greeted,
        returned: first.returned,
        countAfterFirst: firstWaveCount,
        countAfterReplay: G.waveReturns,
        playerWave: G.p.waveT > 0
      };

      const berryField = LV.fields.find(field => field.kind === 'blueberry');
      G.p.x = berryField.x + berryField.w / 2 - G.p.w / 2;
      G.p.y = berryField.y + berryField.h - G.p.h;
      G.p.vx = 0;
      G.p.vy = 0;
      G.p.onGround = true;
      updatePlayer(G, 1 / 60);
      const blueberry = {
        picked: berryField.picked,
        purpleNoseTimer: G.p.berryNoseT > 3
      };

      const porchSwing = LV.entities.find(entity => entity.kind === 'swing' && entity.porch);
      const porchSeatPoint = swingSeat(porchSwing);
      G.p.x = porchSeatPoint[0] - G.p.w / 2;
      G.p.y = porchSeatPoint[1] - G.p.h + 2;
      G.p.vy = 0;
      G.p.onGround = false;
      G.p.riding = null;
      Input.jumpHeld = true;
      updateBeachEntity(G, porchSwing, 1 / 60, 0);
      const porchSwingUse = {
        mounted: G.p.riding === porchSwing && porchSwing.rider === G.p,
        leadsToRoof: LV.oneways.some(platform =>
          platform.type === 'mossroof' && platform.x > porchSwing.x)
      };
      /* Prove the signature route with the real swing state machine: release
         the landing lock, pump with travel, charge, launch to the right, and
         wait for an actual one-way roof landing. */
      Input.jumpHeld = false;
      updateGame(1 / 60);
      for (let frame = 0; frame < 150 && G.p.riding === porchSwing; frame++) {
        const withTravel = Math.cos(porchSwing.phase) >= 0;
        Input.right = withTravel;
        Input.left = !withTravel;
        updateGame(1 / 60);
      }
      Input.jumpHeld = true;
      for (let frame = 0; frame < 180 && G.p.riding === porchSwing; frame++) {
        const withTravel = Math.cos(porchSwing.phase) >= 0;
        Input.right = withTravel;
        Input.left = !withTravel;
        updateGame(1 / 60);
        const tangentX = Math.cos(porchSwing.ang) * porchSwing.av * porchSwing.L;
        if (G.p.swingChargeT >= CHARGE_MAX * 0.78 && tangentX > 300) break;
      }
      Input.right = true;
      Input.left = false;
      Input.jumpHeld = false;
      updateGame(1 / 60);
      const launchVelocity = { vx: G.p.vx, vy: G.p.vy };
      const releasedImmediately =
        G.p.riding === null && launchVelocity.vx > 350 && launchVelocity.vy < -350;
      let roofLanded = false;
      let farthestX = G.p.x;
      let highestY = G.p.y;
      for (let frame = 0; frame < 240 && !roofLanded; frame++) {
        updateGame(1 / 60);
        farthestX = Math.max(farthestX, G.p.x);
        highestY = Math.min(highestY, G.p.y);
        roofLanded = G.p.onGround && LV.oneways.some(platform =>
          platform.type === 'mossroof' &&
          G.p.x + G.p.w > platform.x && G.p.x < platform.x + platform.w &&
          Math.abs(G.p.y + G.p.h - platform.y) < 8);
      }
      const porchLaunch = {
        released: releasedImmediately,
        roofLanded,
        launchVelocity,
        farthestX,
        highestY
      };
      Input.left = Input.right = Input.jumpHeld = false;
      if (G.p.riding) G.p.riding.rider = null;
      G.p.riding = null;

      const neighborhoodSwing = LV.entities.find(entity => entity.kind === 'swing' && entity.city);
      const swingSeatPoint = swingSeat(neighborhoodSwing);
      G.p.x = swingSeatPoint[0] - G.p.w / 2;
      G.p.y = swingSeatPoint[1] - G.p.h + 2;
      G.p.vy = 0;
      G.p.onGround = false;
      Input.jumpHeld = true;
      updateBeachEntity(G, neighborhoodSwing, 1 / 60, 0);
      const citySwingUse = {
        mounted: G.p.riding === neighborhoodSwing && neighborhoodSwing.rider === G.p,
        optional: montlake.completeGround
      };
      Input.jumpHeld = false;

      /* Fixed-step route proof: hold right and use ordinary charged hops.
         This exercises collision and trigger progression across both new
         stages instead of merely loading their builders directly. */
      resetGame(1);
      G.state = 'playing';
      const routeEpisodes = [G.episode];
      const routeMaxX = { 1: G.p.x, 2: 0 };
      for (let frame = 0; frame < 36000 && G.episode < 3; frame++) {
        const hopPhase = frame % 54;
        Input.left = false;
        Input.right = true;
        Input.down = false;
        Input.jumpHeld = hopPhase < 22;
        Input.jumpPressed = hopPhase === 0;
        updateGame(1 / 60);
        Input.jumpPressed = false;
        routeMaxX[G.episode] = Math.max(routeMaxX[G.episode] || 0, G.p.x);
        if (routeEpisodes[routeEpisodes.length - 1] !== G.episode) routeEpisodes.push(G.episode);
        if (G.state !== 'playing') break;
      }
      Input.left = Input.right = Input.down = Input.jumpHeld = Input.jumpPressed = false;
      const route = {
        episodes: routeEpisodes,
        maxX: routeMaxX,
        reachedFerry: G.episode === 3 && LV.theme === 'ferry'
      };

      G.snacks = 3;
      G.clock = 42.5;
      G.waveReturns = 2;
      startEpisode(2);
      const waterfront = {
        episode: G.episode,
        theme: LV.theme,
        countersCarry: G.snacks === 3 && G.clock === 42.5 && G.waveReturns === 2,
        allPublic: LV.zones.every(zone => zone.interior === false),
        daylight: LV.zones.every(zone => zone.rain === 0),
        attractionCount: LV.attractions.length,
        requiredProps: [
          'oceanPavilion', 'historicAquarium', 'pierPilings', 'jellyPlay',
          'waterRail', 'ferryGateway', 'bubbleCurtain', 'tideLife',
          'salmonShadows', 'waterJet'
        ].every(type => LV.props.some(prop => prop.type === type)),
        denseTraversal:
          LV.fields.filter(field => field.kind === 'jellybounce').length === 2 &&
          LV.fields.some(field => field.kind === 'spray') &&
          LV.bars.length >= 2,
        wayfinding: LV.signs.some(sign => sign.text === 'SEATTLE AQUARIUM'),
        oculusTrigger: LV.triggers.some(trigger => /rayWonderT/.test(trigger.fn.toString())),
        stageTrigger: LV.triggers.some(trigger => /nextEpisode/.test(trigger.fn.toString())),
        zonesInOrder: LV.zones.map(zone => zone.name)
      };
      const ray = LV.triggers.find(trigger => /rayWonderT/.test(trigger.fn.toString()));
      if (ray) ray.fn(G);
      waterfront.rayWonder = G.p.rayWonderT > 2 && G.p.lockT > 2;

      startEpisode(3);
      const ferry = {
        episode: G.episode,
        theme: LV.theme,
        originalBuilder: chapterStages(1)[2].build === buildFerry,
        mmsPickup: LV.pickups.some(pickup => pickup.kind === 'ferryMms'),
        substantialWorld: LV.width > 11000 && LV.zones.length >= 4
      };

      resetGame(2);
      const secondChapter = {
        episode: G.episode,
        theme: LV.theme,
        buildersUnchanged:
          chapterStages(2)[0].build === buildShore &&
          chapterStages(2)[1].build === buildSpit &&
          chapterStages(2)[2].build === buildForest
      };

      const ok =
        structural.chapters === 2 &&
        structural.destinations === 3 &&
        structural.chapterOneBuilders.join(',') === 'buildMontlake,buildWaterfront,buildFerry' &&
        structural.chapterTwoBuilders.join(',') === 'buildShore,buildSpit,buildForest' &&
        montlake.episode === 1 && montlake.theme === 'montlake' &&
        montlake.width === 10080 && montlake.daylight && montlake.attractionCount >= 17 &&
        montlake.heroHouse === 1 && montlake.requiredProps && montlake.denseFields &&
        montlake.roofRun && montlake.porchSwing && montlake.citySwing &&
        montlake.stageTrigger && montlake.checkpoints >= 5 && montlake.completeGround &&
        cast.total === 8 && cast.solo === 4 && cast.tableau === 4 &&
        JSON.stringify(cast.soloVariants) === JSON.stringify(cast.expectedVariants) &&
        JSON.stringify(cast.tableauVariants) === JSON.stringify(cast.expectedVariants) &&
        cast.uniqueIds && cast.nonsolid && cast.youngestDetails && cast.blueCoats &&
        wave.greeted && wave.returned && wave.countAfterFirst === 1 &&
        wave.countAfterReplay === 1 && wave.playerWave &&
        blueberry.picked && blueberry.purpleNoseTimer &&
        porchSwingUse.mounted && porchSwingUse.leadsToRoof &&
        porchLaunch.released && porchLaunch.roofLanded &&
        citySwingUse.mounted && citySwingUse.optional &&
        route.reachedFerry && route.episodes.join(',') === '1,2,3' &&
        route.maxX[1] > 9700 && route.maxX[2] > 6800 &&
        waterfront.episode === 2 && waterfront.theme === 'waterfront' &&
        waterfront.countersCarry && waterfront.allPublic && waterfront.daylight &&
        waterfront.attractionCount >= 10 && waterfront.requiredProps && waterfront.denseTraversal &&
        waterfront.wayfinding && waterfront.oculusTrigger && waterfront.rayWonder &&
        waterfront.stageTrigger &&
        ferry.episode === 3 && ferry.theme === 'ferry' && ferry.originalBuilder &&
        ferry.mmsPickup && ferry.substantialWorld &&
        secondChapter.episode === 1 && secondChapter.theme === 'beach' &&
        secondChapter.buildersUnchanged;

      return {
        ok, structural, montlake, cast, wave, blueberry, porchSwingUse, porchLaunch,
        citySwingUse, route, waterfront, ferry, secondChapter
      };
    });

    const step = async frames => page.evaluate(frames => {
      for (let i = 0; i < frames; i++) updateGame(1 / 60);
      render();
    }, frames);
    const scene = async (name, episode, x) => {
      await page.evaluate(([episode, x]) => {
        resetGame(1);
        if (episode > 1) startEpisode(episode);
        G.state = 'playing';
        G.p.x = x;
        G.p.y = FLOOR - STAND_H;
        G.p.vx = 0;
        G.p.vy = 0;
        G.p.onGround = true;
        G.cardT = 0;
        G.zoneT = 0;
        G.fade = 0;
        G.cam.x = Math.max(LV.minX, x - VW / 2);
        G.cam.y = 100;
      }, [episode, x]);
      await step(45);
      await page.screenshot({ path: path.join(outdir, `${tag}_${name}.png`) });
    };

    await scene('hero-house', 1, 720);
    await scene('porch-roof', 1, 2280);
    await scene('four-waves', 1, 9180);
    await scene('oculus', 2, 1120);
    await scene('aquarium-piers', 2, 3300);
    await scene('jelly-springs', 2, 4720);

    const ok = result.ok && errors.length === 0;
    if (!ok) pass = false;
    console.log(tag, ok ? 'MONTLAKE OK' : 'MONTLAKE FAIL',
      JSON.stringify({ result, errors }));
    await context.close();
  }

  await browser.close();
  process.exit(pass ? 0 : 1);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
