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
    await serveGame(page,__dirname+'/index.html','?wide=1&quality=low');
    await page.evaluate(()=>{play();player.x=3100.5;player.z=2200.5;player.y=185;flying=true});
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.waitForFunction(()=>atlasRow===128);
    await page.locator('#atlasName').fill('高地の家');
    await page.locator('#atlasAdd').tap();
    assert.equal(await page.locator('#atlasList button').count(),2);
    await page.locator('#closeCraft').tap();
    await page.evaluate(()=>{player.x=700.5;atlasVisit()});
    await page.keyboard.press('m');
    const map=page.locator('#atlasMap');
    await map.scrollIntoViewIfNeeded();
    const rect=await map.boundingBox();
    await map.tap({position:{x:rect.width/16,y:rect.height/16}});
    assert(await page.locator('#atlasGo').isDisabled());
    await map.tap({position:{x:rect.width*6.5/8,y:rect.height*4.5/8}});
    await page.locator('#atlasGo').tap();
    assert.deepEqual(await page.evaluate(()=>[player.x,paused,atlasAreas.size,save()]),[3100.5,false,2,true]);
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,atlasPins[0].name,atlasAreas.size]),[false,'高地の家',2]);
    page.on('dialog',d=>d.accept());
    await page.evaluate(()=>play());
    await page.keyboard.press('m');
    await page.locator('#atlasList button').last().tap();
    assert.equal(await page.evaluate(()=>atlasPins.length),0);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch atlas, keyboard shortcut, selection, warp, reload and pin deletion');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
