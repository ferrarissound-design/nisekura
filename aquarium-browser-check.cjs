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
    await page.locator('#tankOpen').tap();
    assert(await page.locator('#tankFeed').isDisabled());
    await page.locator('#tankExit').tap();
    await page.evaluate(()=>{catchBook.sizes=Angling.fish.map(f=>f.min)});
    await page.locator('#tankOpen').tap();
    const cards=page.locator('#tankList button');
    for(let i=0;i<6;i++)await cards.nth(i).tap();
    assert(await cards.nth(6).isDisabled());
    const frame=()=>page.evaluate(()=>$('tankView').toDataURL());
    const a=await frame();await page.waitForTimeout(220);assert.notEqual(await frame(),a);
    await page.locator('#tankView').tap();
    assert(await page.evaluate(()=>aquarium.care.slice(0,6).every(n=>n===1)));
    await page.setViewportSize({width:852,height:393});
    assert(await cards.evaluateAll(nodes=>nodes.every(b=>b.scrollHeight<=b.clientHeight+1)));
    await cards.first().tap();
    await cards.nth(11).tap();
    await cards.nth(5).tap();
    await cards.nth(16).tap();
    await page.locator('#tankLight').tap();
    await page.locator('#tankFeed').tap();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!tankFrame&&!tankRenderer);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert(await page.evaluate(()=>!storageBlocked&&aquarium.night&&aquarium.care[0]===1&&aquarium.care[1]===2&&aquarium.care[11]===1&&aquarium.ids.includes(11)&&aquarium.ids.includes(16)&&aquarium.care[16]===1));
    assert.deepEqual(errors,[]);
    console.log('PASS: aquarium touch, motion, feeding, landscape, loop cleanup and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
