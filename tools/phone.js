/* iPhone-viewport shots: menu + scenes with touch pad overlaid */
const { launchChromium } = require('./playwright-browser');
const path = require('path');
const fs = require('fs');

const file = process.argv[2] || 'dist/jimothy.html';
const target = /^https?:\/\//i.test(file) ? file : 'file://' + path.resolve(file);
const outdir = process.argv[3] || 'shots_phone';
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await launchChromium();
  let pass = true;
  for (const [tag, vp] of [['land', {width:852,height:393}], ['port', {width:393,height:852}]]) {
    const context = await browser.newContext({ viewport: vp, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(target);
    await page.waitForTimeout(500);
    // simulate a touch so the pad shows
    await page.touchscreen.tap(vp.width/2, vp.height*0.9);
    await page.waitForTimeout(300);
    const step = async (n) => page.evaluate((n) => { for (let i=0;i<n;i++) updateGame(1/60); render(); }, n);
    await step(2);
    await page.screenshot({ path: `${outdir}/${tag}_menu.png` });
    const go = async (chapter, episode, x) => {
      await page.evaluate(([chapter, episode, x]) => {
        resetGame(chapter);
        if (episode > 1) startEpisode(episode);
        G.state='playing';
        const p=G.p; p.x=x; p.y=FLOOR-STAND_H; p.vx=0;p.vy=0;p.onGround=true;
        G.cam.x=Math.max((LV.minX!==undefined?LV.minX:-60),x-VW/2); G.cam.y=100;
        G.cardT=0;G.fade=0;G.zoneT=0;
      }, [chapter, episode, x]);
      await step(50);
    };
    for (const [name, ch, ep, x] of [
      ['ch1_house',1,1,700],
      ['ch1_porch_roof',1,1,1900],
      ['ch1_four_waves',1,1,9180],
      ['ch1_oculus',1,2,1120],
      ['ch1_aquarium',1,2,3300],
      ['ch1_jelly_springs',1,2,4720],
      ['ch1_dock',1,3,600],
      ['ch1_deck',1,3,3400],
      ['ep1_beach',2,1,1900],
      ['ep1_swing',2,1,2500],
      ['ep3_forest',2,3,2950]
    ]) {
      await go(ch, ep, x);
      await page.screenshot({ path: `${outdir}/${tag}_${name}.png` });
    }
    if (errors.length) pass = false;
    console.log(tag, 'errors:', errors.join('; ') || 'none');
    await context.close();
  }
  await browser.close();
  process.exit(pass ? 0 : 1);
})().catch(error => { console.error(error); process.exit(1); });
