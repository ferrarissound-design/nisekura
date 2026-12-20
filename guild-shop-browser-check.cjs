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
    await page.evaluate(()=>{items.coin=3;regionStamps=4095});
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.locator('#guildOpen').tap();
    await page.locator('#guildShopTab').tap();
    const buttons=page.locator('#charmList button');
    assert.equal(await buttons.count(),4);
    assert(await buttons.nth(1).isDisabled());
    await buttons.first().tap();
    assert.match(await page.locator('#guildBalance').innerText(),/1 枚/);
    assert.equal(await buttons.first().getAttribute('aria-pressed'),'true');
    await page.setViewportSize({width:852,height:393});
    await buttons.first().tap();
    assert.equal(await buttons.first().getAttribute('aria-pressed'),'false');
    await buttons.first().tap();
    await page.locator('#guildQuestTab').tap();
    assert.equal(await page.locator('#guildJobs button:visible').count(),6);
    await page.locator('#guildExit').tap();
    await page.locator('#vaultOpen').tap();
    await page.locator('#vaultCards button').first().tap();
    assert.match(await page.locator('#vaultGuide').innerText(),/若葉の護符/);
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,items.coin,guildCharms.owned,guildCharms.active]),[false,1,1,1]);
    assert.deepEqual(errors,[]);
    console.log('PASS: guild shop touch controls, rank lock, balance, free switching, trial and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
