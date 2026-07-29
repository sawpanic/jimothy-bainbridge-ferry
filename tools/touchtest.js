/* Verifies the floating digital movement zone, dedicated HOP thumb, independent
   releases, down+direction, cancellation, and background cleanup. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve('dist/jimothy.html')); await p.waitForTimeout(500);
  await p.touchscreen.tap(220, 220); await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const fire = (el, type, id, x, y) => el.dispatchEvent(new PointerEvent(type, {
      pointerId: id, pointerType: 'touch', bubbles: true, cancelable: true,
      clientX: x, clientY: y, buttons: type === 'pointerdown' || type === 'pointermove' ? 1 : 0
    }));
    const zone = document.getElementById('moveZone'), hop = document.getElementById('bJ');
    const zr = zone.getBoundingClientRect(), hr = hop.getBoundingClientRect();
    const zx = zr.left + zr.width / 2, zy = zr.top + zr.height / 2;
    const hx = hr.left + hr.width / 2, hy = hr.top + hr.height / 2;
    const log = [], snap = label => log.push([label, Input.left, Input.right, Input.down, Input.jumpHeld]);

    fire(zone, 'pointerdown', 11, zx, zy);
    fire(zone, 'pointermove', 11, zx + 64, zy);
    snap('hold right');
    fire(hop, 'pointerdown', 22, hx, hy);
    snap('hop down + right');
    fire(hop, 'pointerup', 22, hx, hy);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 22, bubbles: true }));
    snap('hop up, right stays');
    fire(zone, 'pointermove', 11, zx - 64, zy);
    snap('cross to left');
    fire(zone, 'pointermove', 11, zx - 64, zy + 48);
    snap('left + down');
    fire(zone, 'pointercancel', 11, zx - 64, zy + 48);
    snap('movement cancel clears');

    fire(zone, 'pointerdown', 31, zx, zy);
    fire(zone, 'pointermove', 31, zx + 64, zy);
    fire(hop, 'pointerdown', 32, hx, hy);
    window.dispatchEvent(new Event('pagehide'));
    snap('pagehide clears all');
    return log;
  });

  const expect = [
    [false, true,  false, false],
    [false, true,  false, true ],
    [false, true,  false, false],
    [true,  false, false, false],
    [true,  false, true,  false],
    [false, false, false, false],
    [false, false, false, false],
  ];
  let pass = true;
  for (const [i, row] of r.entries()) {
    const actual = row.slice(1);
    console.log(row[0].padEnd(24), `left=${actual[0]} right=${actual[1]} down=${actual[2]} jumpHeld=${actual[3]}`);
    if (actual.some((v, j) => v !== expect[i][j])) pass = false;
  }
  console.log(pass ? 'FLOATING CONTROLS OK' : 'FLOATING CONTROLS FAIL');
  console.log('errors:', errs.join(';') || 'none');
  await b.close();
  process.exit(pass && !errs.length ? 0 : 1);
})();
