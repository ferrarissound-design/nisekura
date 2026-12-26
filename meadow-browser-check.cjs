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
    await page.evaluate(()=>setQuality('low'));
    await page.locator('.journey:has(#meadowSwitch) > summary').tap();
    await Promise.all([page.waitForURL('**/?regions=7'),page.locator('#meadowSwitch').tap()]);
    await page.waitForLoadState();
    assert.deepEqual(await page.evaluate(()=>[terrainVersion,W,storageBlocked]),[19,4096,false]);
    await page.locator('#play').tap();
    await page.keyboard.press('m');
    assert.match(await page.locator('#padBuild').textContent(),/正面/);
    assert.match(await page.locator('#parcelGo').textContent(),/受け取る/);
    await page.locator('.field-nav button').filter({hasText:'地図'}).tap();
    await page.evaluate(()=>edit(3904,69,2720,7));
    await page.locator('#plot2').tap();
    assert(await page.evaluate(()=>paused&&player.x===1600.5));
    const note=page.locator('#meadowRoutes [role=status]');
    assert(await note.count()&&/足場/.test(await note.innerText()));
    assert(await note.evaluate(e=>e.getBoundingClientRect().bottom<=e.closest('.craft-panel').getBoundingClientRect().bottom));
    await page.locator('#plot1').tap();
    assert(await page.evaluate(()=>!paused&&player.z===1264.5&&!collides(player)));
    await page.setViewportSize({width:640,height:360});
    await page.locator('#craftBtn').tap();
    await page.locator('.field-nav button').filter({hasText:'建築'}).tap();
    await page.locator('#autoBuild summary').tap();
    await page.locator('#surveyBuild').tap();
    assert.match(await page.locator('#autoNote').innerText(),/花の温室.*馬小屋/);
    assert(await page.locator("#autoNote").evaluate(el=>el.getBoundingClientRect().bottom<=el.closest(".craft-panel").getBoundingClientRect().bottom),"landscape survey status");
    await page.locator('#makeglasshouse').tap();
    await page.locator('#craftBtn').tap();
    await page.locator('.field-nav button').filter({hasText:'建築'}).tap();
    await page.locator('#autoundo').tap();
    assert(await page.evaluate(()=>!get(1820,70,1261)));
    await page.locator('#autoredo').tap();
    assert(await page.evaluate(()=>isDoor(get(1820,70,1261))));
    await page.locator('#autoundo').tap();
    await page.locator('#makehouse').tap();
    assert(await page.evaluate(()=>!paused&&isDoor(get(1820,70,1261))&&save()));
    await page.reload();
    assert(await page.evaluate(()=>!storageBlocked&&isDoor(get(1820,70,1261))&&gl.getError()===0));
    await page.evaluate(()=>{if(paused)play()});
    await page.keyboard.press('m');
    assert(await page.locator('#parcelGo').isDisabled());
    await page.evaluate(()=>visitVillage(0));
    await page.keyboard.press('m');
    assert(await page.locator('#parcelGo').isEnabled());
    assert.deepEqual(errors,[]);
    console.log('PASS: touch title, meadow travel, building and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
