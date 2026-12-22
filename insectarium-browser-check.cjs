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
    await serveGame(page,__dirname+'/index.html','?regions=4&quality=low');
    await page.locator('#play').tap();
    await page.locator('#craftBtn').tap();
    await page.locator('#farm summary').tap();
    await page.locator('#bugOpen').tap();
    for(let i=0;i<3;i++){
      if(i===1)await page.setViewportSize({width:852,height:393});
      await page.locator('#bugPlaces button').nth(i).tap();
      const insects=page.locator('#bugTargets button');
      assert.equal(await insects.count(),3);
      for(let j=0;j<4;j++){
        const el=insects.nth(j),box=await el.boundingBox();
        await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
        await page.waitForFunction(n=>insectCount()===n,4*i+j+1,{timeout:4000});
      }
      assert.equal(await page.locator('#bugTargets button:disabled').count(),4)
    }
    await page.setViewportSize({width:393,height:852});
    await page.locator('#bugBookTab').tap();
    const cards=page.locator('#bugList button');
    for(const i of [0,4,11])await cards.nth(i).tap();
    assert(await cards.nth(1).isDisabled());
    for(let i=0;i<3;i++)await page.locator('#bugCage button').first().tap();
    assert(await page.locator('#bugCage button').first().isDisabled());
    await cards.nth(4).tap();
    await cards.nth(5).tap();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!$('bugDialog').open);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert(await page.evaluate(()=>!storageBlocked&&insectCount()===12&&insectBook.care[0]===3&&insectBook.cage.join()==="0,11,5"));
    assert.deepEqual(errors,[]);
    console.log('PASS: touch captures in three habitats, rotation, cage, care, Escape and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
