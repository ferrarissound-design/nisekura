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
    const coins=await page.evaluate(()=>{visitRegion(0);return items.coin});
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.locator('#vaultOpen').tap();
    assert.equal(await page.locator('#vaultCards button:disabled').count(),11);
    await page.locator('#vaultCards button').first().tap();
    const engine=new Function(require('node:fs').readFileSync(__dirname+'/src/dungeons.js','utf8')+';return Dungeons')();
    const {route,split}=require('./tests/solve-vault.cjs')(engine,0);
    for(const [index,step] of route.entries()){
      if(index===split)await page.setViewportSize({width:852,height:393});
      await page.locator('#vaultPad [data-step="'+step+'"]').tap({timeout:5000});
    }
    assert.match(await page.locator('#vaultTip').innerText(),/初クリア/);
    await page.locator('#vaultBack').tap();
    assert.match(await page.locator('#vaultTitle').innerText(),/1 \/ 12/);
    await page.locator('#vaultCards button').first().tap();
    const keys={'-11':'ArrowUp','11':'s','1':'ArrowRight','-1':'a','0':'Space'};
    for(const step of route)await page.keyboard.press(keys[step]);
    assert.match(await page.locator('#vaultTip').innerText(),/再挑戦クリア/);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!vaultRun&&!$('vault').open);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,clearedVaults,items.coin]),[false,1,coins+3]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch controls, rotation, victory and saved progress');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
