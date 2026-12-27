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
    async function book(){
      await page.locator('#craftBtn').tap();
      if(!await page.locator('#farm').evaluate(el=>el.open))await page.locator('#farm summary').tap();
      await page.locator('#anglerOpen').tap()
    }
    await book();
    assert.equal(await page.locator('#catchList article').count(),17);
    assert.equal(await page.locator('#catchList article').filter({hasText:'地底湖'}).count(),5);
    await page.locator('#cupEnter').tap();
    assert(await page.locator('#cupEnter').isDisabled());
    await page.locator('#anglerExit').tap();
    await page.evaluate(()=>{
      play();edit(1181,159,742,10);player.x=1181.5;player.z=742.5;player.y=161;
      selected=slots.indexOf(ROD);eggSp=-1;
      for(let i=0;i<5;i++){castLine([0,-1,0]);farmTick(4.1);castLine([0,-1,0])}
    });
    await book();
    assert.match(await page.locator('#cupScore').innerText(),/点/);
    assert.equal(await page.locator('#cupEnter').innerText(),'再挑戦');
    await page.setViewportSize({width:852,height:393});
    await page.locator('#cupEnter').tap();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!$('angler').open);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert(await page.evaluate(()=>!storageBlocked&&catchBook.round.length===0&&catchBook.best>=50&&items.catchFish===5));
    assert.deepEqual(errors,[]);
    console.log('PASS: touch entry, five catches, cup results, restart and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
