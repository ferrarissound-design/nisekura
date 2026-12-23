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
    await page.locator('.journey:has(#questSwitch) > summary').tap();
    await Promise.all([page.waitForURL('**/?regions=5'),page.locator('#questSwitch').tap()]);
    await page.waitForLoadState();
    assert.deepEqual(await page.evaluate(()=>[terrainVersion,W,storageBlocked]),[17,4096,false]);
    await page.locator('#play').tap();
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.waitForFunction(()=>atlasRow===128);
    assert(await page.locator('#royalBloom').isHidden());
    await page.locator('#castleGo').tap();
    assert.deepEqual(await page.evaluate(()=>[regionStamps,collides(player),flying]),[256,false,true]);
    await page.evaluate(()=>{
      for(const p of regions.sites){
        player.x=p.x+.5;player.z=p.z+p.view+.5;player.y=170;atlasVisit()
      }
      $('castleGo').onclick();
    });
    await page.locator('#craftBtn').tap();
    assert.match(await page.locator('#stampCount').innerText(),/制覇/);
    assert.equal((await page.locator('#regionRoutes').innerText()).split('★').length,13);
    await page.locator('#royalBloom').tap();
    assert(await page.evaluate(()=>!paused&&blooms.length>0&&gl.getError()===0));
    assert(await page.evaluate(()=>save()));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,regionStamps,terrainVersion]),[false,4095,17]);
    assert.deepEqual(errors,[]);
    console.log('PASS: quest title, map, stamp book, fireworks and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
