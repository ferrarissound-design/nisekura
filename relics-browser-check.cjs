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
    await page.evaluate(()=>{regionStamps=clearedVaults=4095;skyCrowned=true});
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.locator('#vaultOpen').tap();
    await page.locator('#legendOpen').tap();
    const first=page.locator('#legendList article').first();
    const equip=first.locator('button').last();
    assert(await equip.isDisabled());
    const icon=await first.locator('canvas').boundingBox();
    assert.equal(icon.width,icon.height);
    await first.locator('button').first().tap();
    const engine=new Function(require('node:fs').readFileSync(__dirname+'/src/dungeons.js','utf8')+';return Dungeons')();
    const route=require('./tests/solve-gauntlet.cjs')(engine,1);
    for(const [i,step] of route.entries()){
      if(i===20)await page.setViewportSize({width:852,height:393});
      await page.locator('#vaultPad [data-step="'+step+'"]').tap({timeout:5000});
    }
    assert.match(await page.locator('#vaultTip').innerText(),/暁の盾/);
    await page.locator('#vaultBack').tap();
    await equip.tap();
    assert.equal(await equip.getAttribute('aria-pressed'),'true');
    await equip.tap();
    assert.equal(await equip.getAttribute('aria-pressed'),'false');
    await equip.tap();
    await first.locator('button').first().tap();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Space');
    assert(await page.evaluate(()=>vaultRun.hp===4&&vaultRun.gear===1));
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!vaultRun&&!$('vault').open);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,relicMask,relicGear]),[false,1,1]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch gauntlet, equipment, shield, keyboard and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
