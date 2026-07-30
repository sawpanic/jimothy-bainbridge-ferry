/* Golden-frame capture at every named beat + the zero-uncaught-exception
   scripted walk (menu included — the check that would have caught the v17
   menu crash). Usage:
     node tools/beats.js <file.html> <outdir> [--phone]
   Deterministic: fixed timestep stepping, fixed time base per shot. */
const { launchChromium } = require('./playwright-browser');
const fs = require('fs');
const path = require('path');

const file = process.argv[2] || 'dist/jimothy.html';
const outdir = process.argv[3] || 'shots/beats';
const phone = process.argv.includes('--phone');
fs.mkdirSync(outdir, { recursive: true });

/* the named beats — the storyboard of the game */
const BEATS = [
  ['ch1_dark_craftsman', 1, 1,   700],
  ['ch1_blueberries',     1, 1,   520],
  ['ch1_yellow_wave',     1, 1,  1200],
  ['ch1_porch_swing',     1, 1,  1570],
  ['ch1_moss_roofs',      1, 1,  2450],
  ['ch1_owl_pumpkins',    1, 1,  4080],
  ['ch1_webbed_stair',    1, 1,  5570],
  ['ch1_skeleton_swing',  1, 1,  7010],
  ['ch1_pirate_porch',    1, 1,  8060],
  ['ch1_leaf_puddle',     1, 1,  8830],
  ['ch1_four_waves',      1, 1,  9180],
  ['ch1_oculus',         1, 2,  1120],
  ['ch1_tide_life',       1, 2,  2580],
  ['ch1_aquarium_piers', 1, 2,  3300],
  ['ch1_jelly_springs',   1, 2,  4460],
  ['ch1_harbor_spray',    1, 2,  5560],
  ['ch1_pier_58',         1, 2,  6120],
  ['ch1_colman_gateway', 1, 2,  6600],
  ['ch1_colman_dock',    1, 3,   520],
  ['ch1_public_market',  1, 3,  1500],
  ['ch1_vehicle_deck',   1, 3,  2900],
  ['ch1_cabin',          1, 3,  5600],
  ['ch1_vending',        1, 3,  7048],
  ['ch1_outdoor_deck',   1, 3,  8600],
  ['ch1_bainbridge',     1, 3, 11400],
  ['ep1_frog_rock',      2, 1,  -830],
  ['ep1_heron_shallows', 2, 1,   760],
  ['ep1_leaning_log',    2, 1,  1180],
  ['ep1_alans_table',    2, 1,  1500],
  ['ep1_swing',          2, 1,  2470],
  ['ep1_beach_lady',     2, 1,  3840],
  ['ep1_apple_tree',     2, 1,  4360],
  ['ep2_wrack_line',     2, 2,  2100],
  ['ep2_hermit_crabs',   2, 2,   960],
  ['ep2_haulout',        2, 2,  3300],
  ['ep2_driftwood_pile', 2, 2,  5470],
  ['ep2_rowboat_landing',2, 2,  6900],
  ['ep3_big_cedar',      2, 3,  1500],
  ['ep3_eagle_snag',     2, 3,  3210],
  ['ep3_red_tractor',    2, 3,  5300],
];

(async () => {
  const browser = await launchChromium();
  const vp = phone ? { width: 852, height: 393 } : { width: 1080, height: 640 };
  const ctxOpts = { viewport: vp, deviceScaleFactor: 2 };
  if (phone) { ctxOpts.hasTouch = true; ctxOpts.isMobile = true; }
  const context = await browser.newContext(ctxOpts);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + String(e)));
  await page.goto('file://' + path.resolve(file));
  await page.waitForTimeout(500);

  /* freeze wall-clock effects for determinism: fix performance.now used by
     water glints etc. during captures */
  await page.evaluate(() => {
    window.__realNow = performance.now.bind(performance);
    window.__frozen = 0;
  });

  const step = async (n) => page.evaluate((n) => {
    for (let i = 0; i < n; i++) updateGame(1/60);
    performance.now = () => window.__frozen;
    render();
    performance.now = window.__realNow;
  }, n);

  for (const [name, ch, ep, x] of BEATS) {
    await page.evaluate(([ch, ep, x]) => {
      resetGame(ch);
      if (ep > 1) startEpisode(ep);
      G.state = 'playing';
      const p = G.p;
      p.x = x; p.y = FLOOR - STAND_H; p.vx = 0; p.vy = 0; p.onGround = true;
      G.cam.x = Math.max((LV.minX !== undefined ? LV.minX : -60), x - VW/2);
      G.cam.y = 100;
      G.cardT = 0; G.fade = 0; G.zoneT = 0; G.time = 3.0; G.clock = 3.0;
      window.__frozen = 3000;
    }, [ch, ep, x]);
    await step(48);
    await page.screenshot({ path: path.join(outdir, name + '.png') });
  }

  /* ---- the scripted walk: menu → chapter 1 → menu → chapter 2, all
     episodes, with real key events. Gate: zero uncaught exceptions. ---- */
  const key = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms || 60); await page.keyboard.up(k); };
  await page.evaluate(() => { G.state = 'menu'; G.menuSel = 0;
    window.__keys = []; addEventListener('keydown', e => window.__keys.push(e.code)); });
  await page.waitForTimeout(250);
  await key('ArrowRight'); await page.waitForTimeout(150);
  await key('ArrowLeft');  await page.waitForTimeout(150);
  await key('ArrowRight'); await page.waitForTimeout(150);                     // the v17 crash repro
  const sel = await page.evaluate(() => [G.menuSel, window.__keys.join(','), G.state]);
  await key('Space', 120);                                                     // start chapter 2
  await page.waitForTimeout(400);
  const st1 = { ...(await page.evaluate(() => ({ state: G.state, ch: G.chapter }))), sel };
  // walk, hop, slide, then sweep through every episode with real input
  for (let ep = 1; ep <= 3; ep++) {
    await page.evaluate((ep) => { resetGame(2); if (ep > 1) startEpisode(ep); G.state = 'playing'; }, ep);
    await page.keyboard.down('ArrowRight');
    for (let i = 0; i < 10; i++) { await key('Space', 160); await page.waitForTimeout(240); }
    await page.keyboard.down('ArrowDown'); await page.waitForTimeout(300); await page.keyboard.up('ArrowDown');
    await page.keyboard.up('ArrowRight');
  }
  // chapter 1 sweep: neighborhood, waterfront, and ferry
  for (let ep = 1; ep <= 3; ep++) {
    await page.evaluate((ep) => { resetGame(1); if (ep > 1) startEpisode(ep); G.state = 'playing'; }, ep);
    await page.keyboard.down('ArrowRight');
    for (let i = 0; i < 12; i++) { await key('Space', 150); await page.waitForTimeout(220); }
    await page.keyboard.up('ArrowRight');
  }
  // the ending: drive the rowboat scene directly
  await page.evaluate(() => {
    resetGame(2); startEpisode(2); G.state = 'playing';
    const p = G.p; p.x = 6800; p.y = FLOOR - STAND_H; G.cam.x = 6400;
  });
  await page.waitForTimeout(2500);
  const menuOK = st1.state === 'playing' && st1.ch === 2;
  console.log('menu keyboard nav →', menuOK ? 'OK (chapter 2 reachable)' : 'FAIL ' + JSON.stringify(st1));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'zero uncaught exceptions');
  await browser.close();
  process.exit(errors.length || !menuOK ? 1 : 0);
})();
