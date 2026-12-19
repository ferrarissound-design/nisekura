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
    const coins=await page.evaluate(()=>{regionStamps=4095;return items.coin});
    async function open(){
      await page.locator('#craftBtn').tap();
      if(!await page.locator('#atlasPanel').evaluate(el=>el.open))await page.locator('#atlasTitle').tap();
      await page.locator('#guildOpen').tap();
    }
    await open();
    const jobs=page.locator('#guildJobs button');
    assert.equal(await jobs.count(),6);
    await jobs.first().tap();
    assert(await jobs.first().isDisabled());
    for(const i of [0,6]){
      await page.locator('#guildExit').tap();
      await page.locator('#region'+i).tap();
      await page.waitForFunction(i=>!paused&&(guild.visits&(1<<i)),i,{timeout:12000});
      await open()
    }
    await page.setViewportSize({width:852,height:393});
    assert.match(await jobs.first().innerText(),/報告/);
    await jobs.first().tap();
    assert.match(await jobs.first().innerText(),/受取済み/);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!$('guildBoard').open);
    assert(await page.evaluate(()=>paused));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,guild.paid,items.coin]),[false,1,coins+2]);
    assert.deepEqual(errors,[]);
    console.log('PASS: guild touch acceptance, two visits, rank, payout and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
