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
    page.on('pageerror', error => errors.push(error.message));
    await serveGame(page, __dirname+'/index.html', '?flat=1&quality=low');
    await page.evaluate(() => {
      play(); player.y=69; yaw=0; dayTime=.42;
      for(let i=0;i<3;i++){
        player.x=1017+i*7;player.z=1024;
        townCabin();inviteResident(i)
      }
      player.x=1024;player.z=1020;
      makePlot(1017,68,1023,0,25);placePart(MARKET,1030,69,1023);
      frame(performance.now())
    });
    await page.locator('#craftBtn').tap();
    await page.locator('#marketTitle').tap();
    await page.locator('#joySummary').tap();
    assert.equal(await page.locator('#joyValue').innerText(), '75 / 100');
    assert.match(await page.locator('#joyList').innerText(), /ソウ（鍛冶屋） ♥ 55/);
    assert(await page.locator('#townBloom').isDisabled());
    await page.evaluate(() => {placePart(STOVE,1025,69,1023);marketUI()});
    assert.equal(await page.locator('#joyValue').innerText(), '85 / 100');
    await page.locator('#townBloom').tap();
    assert.deepEqual(await page.evaluate(() => [paused,blooms.length,items.coin]), [false,5,0]);
    assert.deepEqual(errors, []);
    console.log('PASS: resident feedback and town fireworks on touch');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1 });
