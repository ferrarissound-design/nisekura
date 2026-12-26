const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serveGame } = require('./tests/assets.cjs');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    // Install before the game registers its own window listeners.
    await page.addInitScript(() => {
      // Leave the native Touch Events intact but simulate missing pointer releases.
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        window.addEventListener(name, e => {
          if (['stick','jump','mine','world'].includes(e.target.id)) e.stopImmediatePropagation();
        }, true);
      }
    });
    await serveGame(page, __dirname + '/index.html', '?flat=1&quality=low');
    await page.tap('#play');
    await page.evaluate(() => {
      Object.assign(player, { x: 1024.5, y: 69, z: 1024.5 });
      yaw = 0;
    });
    const session = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
    for (const [width, height, hand, end] of [
      [390, 844, 'right', 'touchEnd'],
      [852, 393, 'left', 'touchCancel'],
      [820, 1040, 'high', 'touchEnd'],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(hand => { document.body.dataset.hand = hand }, hand);
      const r = await page.locator('#stick').boundingBox();
      const point = { id: 7, x: r.x + r.width / 2, y: r.y + 12 };
      await touch('touchStart', [point]);
      await touch('touchMove', [{ ...point, y: r.y - 18 }]);
      assert(await page.evaluate(() => {
        const z = player.z;
        for (let i = 0; i < 60; i++) update(1 / 60);
        return joy.y < 0 && player.z > z;
      }), 'holding a still finger should keep moving');
      await touch(end, []);
      const state = await page.evaluate(() => {
        const z = player.z;
        for (let i = 0; i < 10; i++) update(1 / 60);
        return [stickId, joy.x, joy.y, $('knob').style.transform, player.z - z];
      });
      assert.deepEqual(state, [null, 0, 0, '', 0], end + ' must stop movement');
    }
    // A second finger controls the view. Release each finger first in turn.
    const pad = await page.locator('#stick').boundingBox();
    const move = { id: 3, x: pad.x + pad.width / 2, y: pad.y + 10 };
    const look = { id: 8, x: 410, y: 360 };
    await touch('touchStart', [look]);
    await touch('touchStart', [look, move]);
    await touch('touchEnd', [look]);
    assert(await page.evaluate(() => lookId === null && joy.y < 0));
    await touch('touchStart', [move, look]);
    await touch('touchEnd', [move]);
    assert(await page.evaluate(() => stickId === null && !joy.y && lookId !== null));
    const before = await page.evaluate(() => yaw);
    await touch('touchMove', [{ ...look, x: look.x + 60 }]);
    assert(await page.evaluate(() => yaw) > before);
    await touch('touchEnd', []);
    await page.waitForFunction(()=>lookId===null);
    await page.evaluate(()=>{ if(!flying)toggleFlight(); pitch=-1.5 });
    for(const id of ['jump','mine']){
      const box=await page.locator('#'+id).boundingBox();
      const press={id:1,x:box.x+box.width/2,y:box.y+box.height/2};
      await touch('touchStart',[press]);
      assert(await page.evaluate(id=>id==='jump'?riseHeld:mineHeld,id));
      await touch('touchEnd',[]);
      await page.waitForFunction(()=>!riseHeld&&!mineHeld,undefined,{timeout:1000});
      assert(await page.evaluate(()=>{
        const y=player.y,size=changes.size;
        for(let i=0;i<60;i++)update(1/60);
        return y===player.y&&changes.size===size
      }))
    }
    assert.deepEqual(errors, []);
    console.log('PASS: touch release and cancellation stop walking without pointer events');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1 });
