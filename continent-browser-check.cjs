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
    await page.evaluate(()=>{edit(1234,189,1234,7);setQuality('low')});
    const change=async url=>{
      await page.locator('.journey:has(#wideSwitch) > summary').tap();
      await Promise.all([page.waitForURL(url),page.locator('#wideSwitch').tap()]);
      await page.waitForLoadState();
    };
    await change('**/?wide=1');
    const original=await page.evaluate(()=>localStorage.getItem('nisekura-v1'));
    assert(original);
    assert.deepEqual(await page.evaluate(()=>{
      frame(performance.now());
      return [W,terrainVersion,KEY,storageBlocked,gl.getError()];
    }),[4096,12,'nisekura-wide-v1',false,0]);
    await page.locator('.journey:has(#spots) > summary').tap();
    await page.locator('#spots').tap();
    await page.waitForFunction(()=>!spotBusy&&!!spotList);
    assert(await page.evaluate(()=>{
      frame(performance.now());
      edit(4094,190,4094,8);
      return player.x>2950&&!collides(player)&&save()&&!gl.getError();
    }));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[W,player.x>2950,get(4094,190,4094),localStorage.getItem('nisekura-v1')]),[4096,true,8,original]);
    await page.evaluate(()=>pause());
    await change('https://jocraft.test/nisekura/');
    assert.deepEqual(await page.evaluate(()=>[W,terrainVersion,storageBlocked,get(1234,189,1234)]),[2048,11,false,7]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch switch, eastern summit, saved edits and return to original world');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
