/* Verifies run-and-hop: a held direction button must survive a HOP tap
   from a second finger. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve('dist/jimothy.html')); await p.waitForTimeout(500);
  await p.touchscreen.tap(426, 200); await p.waitForTimeout(200);   // show pad
  const r = await p.evaluate(() => {
    const fire = (el, type, id) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, bubbles: true, cancelable: true }));
    const bR = document.getElementById('bR'), bJ = document.getElementById('bJ');
    const log = [];
    fire(bR, 'pointerdown', 11);
    log.push(['hold right           ', Input.right, Input.jumpHeld]);
    fire(bJ, 'pointerdown', 22);
    log.push(['hop down (both held) ', Input.right, Input.jumpHeld]);
    fire(bJ, 'pointerup', 22);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 22, bubbles: true }));
    log.push(['hop up, right STAYS  ', Input.right, Input.jumpHeld]);
    fire(bJ, 'pointerdown', 23);
    log.push(['second hop down      ', Input.right, Input.jumpHeld]);
    fire(bJ, 'pointerup', 23);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 23, bubbles: true }));
    fire(bR, 'pointerup', 11);
    log.push(['right up             ', Input.right, Input.jumpHeld]);
    return log;
  });
  let pass = true;
  for (const [label, right, jump] of r) console.log(label, 'right=' + right, 'jumpHeld=' + jump);
  const expect = [[true, false], [true, true], [true, false], [true, true], [false, false]];
  r.forEach((row, i) => { if (row[1] !== expect[i][0] || row[2] !== expect[i][1]) pass = false; });
  console.log(pass ? 'MULTITOUCH OK' : 'MULTITOUCH FAIL');
  console.log('errors:', errs.join(';') || 'none');
  await b.close();
  process.exit(pass && !errs.length ? 0 : 1);
})();
