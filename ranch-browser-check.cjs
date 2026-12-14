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
    const feed=page.locator('#feedLocal');
    assert.match(await feed.innerText(),/砂ラクダ/);
    for(let n=1;n<=3;n++){
      await feed.tap();
      assert.equal(await page.evaluate(()=>bonds[1]),n);
    }
    await page.locator('#ranchTitle').tap();
    const action=name=>page.locator('#ranchList').getByRole('button',{name}).tap();
    await action('村に建てる');
    assert(await page.evaluate(()=>!paused&&ranches.size===1));
    await page.locator('#craftBtn').tap();
    await action('えさを満タンに');
    await action(/繁殖/);
    assert(await page.evaluate(()=>{
      ranchTick(15);
      frame(performance.now());
      return !paused&&ranches.get(1).young===1&&gl.getError()===0;
    }));
    await page.locator('#craftBtn').tap();
    await action(/回収/);
    assert.match(await page.locator('#ranchTitle').innerText(),/1 \/ 12/);
    assert(await page.evaluate(()=>save()));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,ranches.get(1).young,ranches.get(1).collected]),[false,1,1]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch paddock, feeding, breeding, collection, rendering and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
