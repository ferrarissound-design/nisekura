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
      play();player.y=69;yaw=0;dayTime=.42;life.length=0;
      frame(performance.now());
    });
    const cash=await page.evaluate(()=>items.coin);
    for(const id of ['craftBtn','busTitle','busStart'])
      await page.locator('#'+id).tap();
    await page.locator('#busDest button').last().tap();
    assert.deepEqual(await page.evaluate(()=>{
      time=7;
      for(let i=0;i<180;i++)update(.03);
      frame(performance.now());
      return [cart.kind,$('fly').textContent,gl.getError()];
    }),['bus','赤信号 1人',0]);
    assert.deepEqual(await page.evaluate(()=>{
      time=1;
      for(let i=0;i<350;i++)update(.03);
      return [cart,streets.served,items.coin,save()];
    }),[null,2,cash+2,true]);
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,streets.served,roadTiles.filter(p=>p.stop).length]),[false,2,3]);
    assert.deepEqual(errors,[]);
    console.log('PASS: bus touch controls, red light, fare and saved stops');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
