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
    page.setDefaultTimeout(90000);
    await serveGame(page, __dirname+'/index.html', '?quality=low');
    await page.evaluate(()=>setQuality('low'));
    await page.locator('.journey:has(#trailSwitch) > summary').tap();
    await Promise.all([page.waitForURL('**/?regions=6'),page.locator('#trailSwitch').tap()]);
    await page.waitForLoadState();
    assert.deepEqual(await page.evaluate(()=>[terrainVersion,W,storageBlocked]),[18,4096,false]);
    await page.locator('#play').tap();
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.waitForFunction(()=>atlasRow===128);
    await page.locator('#trailMode').tap();
    assert.match(await page.locator('#region1').innerText(),/砂丘村/);
    await page.locator('#region1').tap();
    assert.deepEqual(await page.evaluate(()=>[localTrader().i,collides(player),flying]),[1,false,true]);
    await page.locator('#craftBtn').tap();
    await page.locator('#trailBuy').tap();
    assert(await page.locator('#trailBuy').isDisabled());
    await page.locator('#trailBook').tap();
    await page.locator('#trailShelf button').first().tap();
    assert(await page.evaluate(()=>!paused&&souvenirs.get(1).x===757&&gl.getError()===0));
    assert(await page.evaluate(()=>save()));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,souvenirs.get(1).x,terrainVersion]),[false,757,18]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch village map, merchant, souvenir placement and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
