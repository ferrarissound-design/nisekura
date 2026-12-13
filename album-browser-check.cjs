// Touch capture on an isolated origin. No game hosting or player storage.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serveGame } = require('./tests/assets.cjs');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await serveGame(page, __dirname+'/index.html', '?flat=1&quality=low');
    await page.evaluate(() => {
      play(); player.y=69; yaw=0; pitch=0; dayTime=.4;
      edit(1024,70,1027,7); frame(performance.now());
    });
    await page.locator('#photoBtn').tap();
    await page.locator('#shutter').tap();
    const captured = await page.evaluate(() => {
      frame(performance.now()+100);
      return [photos.size, new Set(photos.get(1)).size, gl.getError()];
    });
    assert.equal(captured[0],1);
    assert(captured[1]>4,'Photo contains rendered colors');
    assert.equal(captured[2],0);
    await page.locator('#openAlbum').tap();
    await page.locator('#albumHang').tap();
    assert.equal(await page.evaluate(() => photoFrames.size),1);
    await page.reload();
    assert.deepEqual(await page.evaluate(() => {
      play(); frame(performance.now()+100);
      return [photos.size, photoFrames.get(idx(1024,70,1026)), gl.getError(), storageBlocked];
    }),[1,1,0,false]);
    await page.locator('#craftBtn').tap();
    await page.locator('#albumTitle').tap();
    await page.locator('#albumDetach').tap();
    assert.deepEqual(await page.evaluate(() => [photoFrames.size,photos.size]),[0,1]);
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#albumDelete').tap();
    assert.equal(await page.evaluate(() => photos.size),0);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch shutter, WebGL pixels, frame placement, reload, detach and delete');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
