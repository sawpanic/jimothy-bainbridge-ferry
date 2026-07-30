/* Screenshot harness for the Jimothy game.
   Usage: node shoot.js <file.html> <outdir> [--phone]
   Produces: scene shots across both chapters, character close-ups, and a
   clipping report for every sprite type used by every level. */
const { launchChromium } = require('./playwright-browser');
const fs = require('fs');
const path = require('path');

const file = process.argv[2] || 'jimothy_17.html';
const outdir = process.argv[3] || 'shots';
const phone = process.argv.includes('--phone');
const portrait = process.argv.includes('--portrait');
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await launchChromium();
  const vp = phone ? (portrait ? { width: 393, height: 852 } : { width: 852, height: 393 })
                   : { width: 1080, height: 640 };
  const ctxOpts = { viewport: vp, deviceScaleFactor: 2 };
  if (phone) { ctxOpts.hasTouch = true; ctxOpts.isMobile = true; }
  const context = await browser.newContext(ctxOpts);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.resolve(file));
  await page.waitForTimeout(600);

  // deterministic stepping: stop RAF loop side effects by driving manually
  const step = async (n, dt) => page.evaluate(([n, dt]) => {
    for (let i = 0; i < n; i++) updateGame(dt || 1/60);
    render();
  }, [n, dt]);

  const shot = async (name) => {
    await page.screenshot({ path: path.join(outdir, name + '.png') });
    console.log('shot', name);
  };

  // menu
  await step(2); await shot('00_menu');
  const castOnly = process.argv.includes('--cast');
  const sceneList = castOnly ? [] : null;

  // helper: enter chapter/episode and teleport
  const go = async (chapter, episode, x, opts) => {
    await page.evaluate(([chapter, episode, x, opts]) => {
      opts = opts || {};
      resetGame(chapter);
      if (episode > 1) startEpisode(episode);
      G.state = 'playing';
      const p = G.p;
      p.x = x; p.y = (opts.y !== undefined ? opts.y : FLOOR - STAND_H);
      p.vx = 0; p.vy = 0; p.onGround = true;
      G.cam.x = Math.max((LV.minX!==undefined?LV.minX:-60), x - VW/2);
      G.cam.y = 100;
      G.cardT = 0; G.fade = 0; G.zoneT = 0;
    }, [chapter, episode, x, opts || {}]);
    await step(40); // let camera settle + entities animate
  };

  if (!castOnly) {
    // Chapter 1, stage 1 — Montlake Halloween
    const montlake = [
      200, 700, 1200, 1570, 2300, 3400, 4100, 4700,
      5500, 6200, 7010, 8060, 8830, 9180, 9700
    ];
    for (const x of montlake) { await go(1, 1, x); await shot('ch1_montlake_x' + x); }

    // Chapter 1, stage 2 — public waterfront and Aquarium exteriors
    const waterfront = [200, 850, 1300, 2200, 3000, 3700, 4300, 4900, 5600, 6300, 6900];
    for (const x of waterfront) { await go(1, 2, x); await shot('ch1_waterfront_x' + x); }

    // Chapter 1, stage 3 — the original ferry
    const ferry = [200, 900, 1700, 2600, 3400, 4200, 5000, 5800, 6600, 7400, 8200, 9000, 9800, 10600, 11400, 12000];
    for (const x of ferry) { await go(1, 3, x); await shot('ch1_ferry_x' + x); }

    // Chapter 2 ep1 — Point Monroe shore
    const ep1 = [150, 700, 1300, 1900, 2500, 3100, 3700, 4300, 4900, 5400, 6000, 6700, 7200];
    for (const x of ep1) { await go(2, 1, x); await shot('ep1_x' + x); }

    // ep2 — Fay Bainbridge spit
    const w2 = await page.evaluate(() => { resetGame(2); startEpisode(2); return LV.width; });
    for (let x = 150; x < w2; x += 700) { await go(2, 2, x); await shot('ep2_x' + x); }

    // ep3 — Grand Forest
    const w3 = await page.evaluate(() => { resetGame(2); startEpisode(3); return LV.width; });
    for (let x = 150; x < w3; x += 700) { await go(2, 3, x); await shot('ep3_x' + x); }
  }

  // ---- character close-ups: draw each on a blank canvas, big ----
  // stop the RAF loop from repainting over our close-up canvases
  await page.evaluate(() => { window.updateGame = () => {}; window.render = () => {}; });
  const closeups = await page.evaluate(() => {
    const out = [];
    const big = (name, fn, scale, ox, oy) => {
      ctx.setTransform(2,0,0,2,0,0);
      ctx.fillStyle = '#efe6d2'; ctx.fillRect(0,0,W,H);
      ctx.save(); ctx.translate(ox===undefined?W/4:ox, oy===undefined?H/3:oy); ctx.scale(scale, scale);
      try { fn(); } catch(e) { out.push(name + ' ERROR ' + e.message); }
      ctx.restore();
      out.push(name);
      return name;
    };
    window.__closeups = [];
    const reg = (name, fn, scale, ox, oy) => window.__closeups.push({name, fn, scale, ox, oy});
    const t = 1.2;
    reg('gull_fly',   () => drawGull({x:0,y:0,flap:2,mode:'patrol',vx:50,carry:false}, t), 6);
    reg('gull_carry', () => drawGull({x:0,y:0,flap:2,mode:'steal',vx:50,carry:true}, t), 6);
    reg('gull_perch', () => drawGull({x:0,y:0,flap:0.5,mode:'perch',carry:true}, t), 6);
    reg('jimothy_idle', () => drawJimothy(ctx,{state:'idle',animT:t,facing:1,squash:1,stretch:1,vx:0,vy:0,blink:0,hidden:false,invuln:0,wet:0}), 5, 240, 220);
    reg('jimothy_run',  () => drawJimothy(ctx,{state:'run',animT:t,facing:1,squash:1,stretch:1,vx:250,vy:0,gait:0.3,blink:0,hidden:false,invuln:0,wet:0}), 5, 240, 220);
    reg('jimothy_air',  () => drawJimothy(ctx,{state:'air',animT:t,facing:1,squash:1,stretch:1,vx:100,vy:-300,blink:0,hidden:false,invuln:0,wet:0}), 5, 240, 220);
    reg('jimothy_charge',()=> drawJimothy(ctx,{state:'charge',animT:t,facing:1,squash:1,stretch:1,chargeT:0.5,vx:0,vy:0,blink:0,hidden:false,invuln:0,wet:0}), 5, 240, 220);
    reg('jimothy_loaf', () => drawJimothy(ctx,{state:'loaf',animT:t,facing:1,squash:1,stretch:1,vx:0,vy:0,blink:0,hidden:false,invuln:0,wet:0}), 5, 240, 220);
    reg('crab',      () => drawCrab({x:0,y:-30,w:30,h:20,t:t,mad:0.8,snap:0,dir:1}, G), 6, 240, 200);
    reg('alan',      () => drawGent({x:-20,y:-80,w:40,h:80,t:t,face:1,state:'offer',t2:1,id:'alan'}, G), 3.4, 240, 300);
    reg('woman',     () => drawWoman({x:-20,y:-80,w:40,h:80,t:t,face:1,state:'wave'}, G), 3.4, 240, 300);
    reg('dog',       () => drawDog({x:0,y:-40,h:40,t:t,dir:1,bark:1}), 5, 200, 240);
    reg('passenger', () => drawPerson({x:-15,y:-70,w:30,h:70,t:t,dir:1,hop:0,hat:true}, 'passenger'), 3.4, 240, 300);
    reg('passenger2',() => drawPerson({x:-15,y:-70,w:30,h:70,t:t,dir:1,hop:0,hat:false}, 'passenger'), 3.4, 240, 300);
    reg('deckhand',  () => drawPerson({x:-15,y:-70,w:30,h:70,t:t,dir:1,hop:0,alert:0.5}, 'deckhand'), 3.4, 240, 300);
    reg('neighbor_blue_tall', () => drawNeighborKid({x:0,y:-126,h:126,variant:'blueTall',face:1,wave:1,tableau:false}, G), 2.5, 240, 340);
    reg('neighbor_blue_dark', () => drawNeighborKid({x:0,y:-108,h:108,variant:'blueDark',face:1,wave:1,tableau:false}, G), 2.7, 240, 340);
    reg('neighbor_blue_sandy',() => drawNeighborKid({x:0,y:-92,h:92,variant:'blueSandy',face:1,wave:1,tableau:false}, G), 3.0, 240, 340);
    reg('neighbor_yellow',    () => drawNeighborKid({x:0,y:-84,h:84,variant:'yellowCurls',face:1,wave:1,tableau:false}, G), 3.5, 240, 340);
    reg('eagle_soar',() => drawEagle({x:0,y:0,mode:'soar',flap:2,face:1}, t), 5, 260, 200);
    reg('eagle_perch',()=> drawEagle({x:0,y:0,mode:'perch',h:26,look:0.5,ruffle:0,face:1}, t), 5, 240, 150);
    reg('seal_haul', () => drawSeal({x:0,y:0,mode:'haul',face:1,lift:1,breathe:0.5,look:1}, t), 5, 240, 200);
    reg('seal_swim', () => drawSeal({x:0,y:0,mode:'swim',face:1,bob:1,dive:0}, t), 5, 240, 200);
    reg('heron',     () => drawHeron({x:0,y:0,face:1,alert:0.3,fly:0,s:1}, t), 4.4, 240, 300);
    reg('rabbit',    () => drawRabbit({x:0,y:0,dir:1,h:22,t:t,alert:0.5,hop:0,ear:0.5}, t), 6, 240, 200);
    reg('slug',      () => drawSlug({x:0,y:0,dir:1,t:t,stalk:1,home:3}), 7, 240, 200);
    reg('rowboat',   () => drawRowboat({x:0,y:0,mode:'call',t:t,st:1,face:-1,bob:0,e:0}, G), 2.6, 300, 300);
    reg('tractor',   () => drawTractor({x:0,y:0,mode:'drive',t:t,face:1,w:300,h:170}, G), 1.6, 300, 380);
    reg('swing',     () => { const e={x:0,y:-160,L:120,ang:0.3,amp:0.4,phase:1,rider:null,cool:0}; window.FLOOR_SAVE=FLOOR; drawSwing(e,G); }, 1.6, 300, 420);
    return window.__closeups.map(c => c.name);
  });
  for (let i = 0; i < closeups.length; i++) {
    await page.evaluate((i) => {
      const c = window.__closeups[i];
      ctx.setTransform(2,0,0,2,0,0);
      ctx.fillStyle = '#efe6d2'; ctx.fillRect(0,0,W,H);
      ctx.save(); ctx.translate(c.ox===undefined?W/3:c.ox, c.oy===undefined?H/2.4:c.oy); ctx.scale(c.scale,c.scale);
      try { c.fn(); } catch(e) { console.error(c.name, e.message); }
      ctx.restore();
      ctx.fillStyle='#2b2723'; ctx.font='20px Georgia'; ctx.fillText(c.name, 20, 30);
    }, i);
    await shot('cast_' + closeups[i]);
  }

  // ---- sprite clipping audit ----
  const clipReport = await page.evaluate(() => {
    // gather every prop type+size used by all levels
    const uses = new Map();
    const collect = (L) => {
      for (const pr of L.props) {
        if (typeof isCityProp === 'function' && isCityProp(pr.type)) continue;
        const key = pr.type + '|' + Math.round(pr.w) + '|' + Math.round(pr.h) + '|' + (pr.seed & 3);
        uses.set(key, { type: pr.type, w: pr.w, h: pr.h, seed: pr.seed });
      }
    };
    collect(buildMontlake()); collect(buildWaterfront()); collect(buildFerry());
    collect(buildShore()); collect(buildSpit()); collect(buildForest());
    const bad = [];
    for (const u of uses.values()) {
      spriteCache.clear();
      const sp = sprite(u.type, u.w, u.h, u.seed);
      const cv2 = sp.cvs, g = cv2.getContext('2d');
      const { width: w, height: h } = cv2;
      if (w === 0 || h === 0) { bad.push(u.type + ' ' + u.w + 'x' + u.h + ' EMPTY'); continue; }
      const d = g.getImageData(0, 0, w, h).data;
      const opaque = (x, y) => d[(y * w + x) * 4 + 3] > 40;
      let top = 0, bot = 0, lef = 0, rig = 0;
      for (let x = 0; x < w; x++) { if (opaque(x, 0)) top++; if (opaque(x, h - 1)) bot++; }
      for (let y = 0; y < h; y++) { if (opaque(0, y)) lef++; if (opaque(w - 1, y)) rig++; }
      // bottom edge touching is fine (props sit on ground) — flag only wide contact
      const flags = [];
      if (top > 2) flags.push('TOP:' + top);
      if (lef > 2) flags.push('LEFT:' + lef);
      if (rig > 2) flags.push('RIGHT:' + rig);
      if (flags.length) bad.push(u.type + ' ' + Math.round(u.w) + 'x' + Math.round(u.h) + ' seed' + (u.seed & 3) + ' -> ' + flags.join(' '));
    }
    return bad;
  });
  fs.writeFileSync(path.join(outdir, 'clip_report.txt'), clipReport.join('\n') || 'no clipping found');
  console.log('CLIP REPORT:\n' + (clipReport.join('\n') || 'none'));
  if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'));
  await browser.close();
})();
