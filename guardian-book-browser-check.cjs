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
    await page.evaluate(()=>{regionStamps=8;clearedVaults=8});
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.locator('#guideOpen').tap();
    const icons=page.locator('#guideIcons button');
    assert.equal(await icons.count(),13);
    assert.match(await page.locator('#guideName').innerText(),/マグマドラゴン/);
    assert.match(await page.locator('#guideAttack').innerText(),/噴火/);
    await page.locator('#guideNext').tap();
    assert(await page.evaluate(()=>guideTurn===1&&!vaultRun&&paused));
    await icons.last().tap();
    assert(await page.locator('#guideArena').isHidden());
    assert.match(await page.locator('#guideAttack').innerText(),/12体/);
    await page.setViewportSize({width:852,height:393});
    await page.locator('#awardsShow').tap();
    assert.equal(await page.locator('#badgeList button:enabled').count(),2);
    const first=page.locator('#badgeList button').first();
    await first.tap();
    assert.equal(await first.getAttribute('aria-pressed'),'true');
    await first.tap();
    assert.equal(await first.getAttribute('aria-pressed'),'false');
    await page.locator('#badgeList button').nth(2).tap();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!$('guardianBook').open&&$('guideOpen').textContent.includes('光の使い手'));
    assert(await page.evaluate(()=>paused&&clearedVaults===8));
    await page.reload();
    assert(await page.evaluate(()=>!storageBlocked&&chosenTitle==='light'&&clearedVaults===8));
    assert.deepEqual(errors,[]);
    console.log('PASS: touch book, warning, hidden king, title switching, Escape and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
