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
    await page.locator('.journey:has(#nineSwitch) > summary').tap();
    await Promise.all([page.waitForURL('**/?regions=3'),page.locator('#nineSwitch').tap()]);
    await page.waitForLoadState();
    assert.deepEqual(await page.evaluate(()=>[terrainVersion,W,storageBlocked]),[15,4096,false]);
    await page.locator('#play').tap();
    for(const i of [6,7,8]){
      await page.locator('#craftBtn').tap();
      if(i===6)await page.locator('#atlasTitle').tap();
      await page.waitForFunction(()=>atlasRow===128);
      assert.equal(await page.locator('#regionRoutes button:visible').count(),9);
      await page.locator('#region'+i).tap();
      assert.deepEqual(await page.evaluate(()=>{
        frame(performance.now());
        return [atlasTerrain(player),paused,flying,collides(player),gl.getError()];
      }),[['巨木の森','湿地帯','サバンナ'][i-6],false,true,false,0]);
    }
    assert(await page.evaluate(()=>save()));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,atlasTerrain(player),terrainVersion]),[false,'サバンナ',15]);
    assert.deepEqual(errors,[]);
    console.log('PASS: nine-region title, touch travel, WebGL and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
