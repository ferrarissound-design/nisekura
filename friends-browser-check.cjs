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
    await page.locator('.journey:has(#trailSwitch) > summary').tap();
    await Promise.all([page.waitForURL('**/?regions=6'),page.locator('#trailSwitch').tap()]);
    await page.waitForLoadState();
    assert.deepEqual(await page.evaluate(()=>[terrainVersion,W,storageBlocked]),[18,4096,false]);
    await page.locator('#play').tap();
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    await page.waitForFunction(()=>atlasRow===128);
    await page.locator('#trailMode').tap();
    assert.match(await page.locator('#region1').innerText(),/砂丘村/);
    await page.locator('#region1').tap();
    assert.deepEqual(await page.evaluate(()=>[localTrader().i,collides(player),flying]),[1,false,true]);
    await page.locator('#craftBtn').tap();
    const feed=page.locator('#feedLocal');
    assert.match(await feed.innerText(),/砂ラクダ/);
    for(let n=1;n<=3;n++){
      await feed.tap();
      assert.equal(await page.evaluate(()=>bonds[1]),n);
    }
    await page.locator('#friendBook').tap();
    assert.equal(await page.locator('#friendList>div').count(),12);
    assert.match(await page.locator('#friendBook').innerText(),/1 \/ 12/);
    await page.locator('#friendList button').tap();
    assert(await page.evaluate(()=>{
      while(chunkQueue.length)streamChunks();
      trailFriendTick(.1);frame(performance.now());
      return !paused&&friendId===1&&trailPet?.y===77&&gl.getError()===0&&save();
    }));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,friendId,bonds[1]]),[false,1,3]);
    if(await page.locator('#play').isVisible())await page.locator('#play').tap();
    await page.locator('#craftBtn').tap();
    await page.locator('#atlasTitle').tap();
    // Reload restarts surveying. Its progress line above the button collapses on completion.
    await page.waitForFunction(()=>atlasRow===128);
    await page.locator('#talentName').waitFor({state:'visible',timeout:12000});
    assert.match(await page.locator('#talentName').innerText(),/砂丘ダッシュ.*Lv.1/);
    const train=page.locator('#talentTrain');
    assert(await train.isDisabled());
    await page.evaluate(()=>{items.wheat=4;journalUI()});
    for(const [level,wheat] of [[2,3],[3,0]]){
      await train.tap();
      try{
        await page.waitForFunction(n=>talentLevel(1)===n,level,{timeout:5000});
        assert.equal(await page.evaluate(()=>items.wheat),wheat);
        await train.waitFor({state:level===3?'hidden':'visible',timeout:5000});
        assert.equal(await train.count(),1);
        assert((await page.locator('#talentName').innerText()).includes('Lv.'+level+' / 3'));
      }catch(error){
        console.error('Training failed',await train.evaluate(button=>({
          friendId,level:talentLevel(1),wheat:items.wheat,disabled:button.disabled,
          hidden:button.classList.contains('hidden'),display:getComputedStyle(button).display
        })).catch(()=> 'training button missing'));
        throw error;
      }
    }
    assert.equal(await page.locator('#talentHint').innerText(),'育成完了！');
    assert(await page.evaluate(()=>save()));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,friendId,talentLevel(1)]),[false,1,3]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch feeding, journal, companion rendering, training and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
