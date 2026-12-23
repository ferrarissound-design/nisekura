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
    await page.locator('#rideBook summary').tap();
    const buttons=page.locator('#rideList button');
    assert.equal(await buttons.count(),2);
    await buttons.last().tap();
    assert(await page.evaluate(()=>{
      streamChunks(true);keys.KeyW=true;update(.03);
      return cart?.rally?.started&&!paused&&!flying;
    }));
    await page.locator('#jump').tap();
    assert(await page.evaluate(()=>{
      update(.03);frame(performance.now());
      return cart?.up>0&&gl.getError()===0;
    }));
    await page.locator('#fly').tap();
    assert(await page.evaluate(()=>!cart&&flying&&!snapshot().rallyBest));
    const result=await page.evaluate(()=>{
      clearInput();
      const start=items.coin;
      if(!mountFriend(1,true))return false;
      let lastStage=-1;
      keys.KeyW=true;
      for(let step=0;cart&&step<700;step++){
        const r=cart.rally;
        if(lastStage!==r.stage){
          lastStage=r.stage;
          streamChunks(true);
          for(let k=0;k<24&&peek(rallyOrigin(r.stage).x+26,player.y-1,player.z)<0;k++)streamChunks();
        }
        update(.025)
      }
      clearInput();
      return !cart&&lastStage===2&&rallyBest[0]>16&&items.coin===start+5&&save();
    });
    assert(result);
    await page.reload();
    assert(await page.evaluate(()=>!storageBlocked&&rallyBest[0]>16&&!cart));
    assert.deepEqual(errors,[]);
    console.log('PASS: touch riding menu, rally, jump, WebGL and dismount');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
