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
    const coins=await page.evaluate(()=>{regionStamps=4095;clearedVaults=4094;return items.coin});
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.locator('#vaultOpen').tap();
    assert(await page.locator('#citadel').isDisabled());
    await page.locator('#vaultCards button').first().tap();
    const engine=new Function(require('node:fs').readFileSync(__dirname+'/src/dungeons.js','utf8')+';return Dungeons')();
    const solve=require('./tests/solve-vault.cjs');
    await page.evaluate(steps=>steps.forEach(vaultMove),solve(engine,0).route);
    await page.locator('#vaultBack').tap();
    await page.locator('#citadel').tap();
    const {route,split}=solve(engine,12);
    for(const [index,step] of route.entries()){
      if(index===split)await page.setViewportSize({width:852,height:393});
      await page.locator('#vaultPad [data-step="'+step+'"]').tap({timeout:5000});
    }
    assert.match(await page.locator('#vaultTip').innerText(),/星冠の勇者/);
    await page.locator('#vaultBack').tap();
    assert.match(await page.locator('#skyTitle').innerText(),/星冠の勇者/);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!vaultRun&&!$('vault').open);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,clearedVaults,skyCrowned,items.coin]),[false,4095,true,coins+15]);
    assert.deepEqual(errors,[]);
    console.log('PASS: last crystal unlocks citadel, touch victory and persistent crown');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
