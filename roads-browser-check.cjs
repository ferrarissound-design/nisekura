// Drive the practice course with the touch stick on an isolated origin.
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
    await serveGame(page, __dirname+'/index.html', '?flat=1&quality=low');
    await page.evaluate(() => {
      play();player.y=69;yaw=0;dayTime=.42;life.length=0;
      frame(performance.now());
    });
    for(const id of ['craftBtn','roadTitle','roadStart','carPaint','carDrive'])
      await page.locator('#'+id).tap();
    assert.deepEqual(await page.evaluate(()=>[cart.kind,roadTiles.length,streets.color]),['car',5,1]);
    const touch=await page.context().newCDPSession(page);
    const press=async (id,offset=0)=>{
      const b=await page.locator('#'+id).boundingBox();
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',
        touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2+offset}]});
    };
    const release=()=>touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await press('stick',-36);
    assert.equal(await page.evaluate(()=>{
      time=7;for(let i=0;i<100;i++)update(.03);frame(performance.now());
      return $('fly').textContent;
    }),'赤信号');
    await page.evaluate(()=>{
      time=1;
      for(let i=0;i<180&&player.z<roadTiles[4].z-.2;i++)update(.03);
    });
    await release();
    await press('down');
    assert.deepEqual(await page.evaluate(()=>{
      for(let i=0;i<60;i++)update(.03);
      frame(performance.now());
      return [descendHeld,roadTiles[4].done,gl.getError(),save()];
    }),[true,true,0,true]);
    await release();
    await page.locator('#jump').tap();
    assert(await page.evaluate(()=>!cart));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>[storageBlocked,streets.color,roadTiles[4].done]),[false,1,true]);
    assert.deepEqual(errors,[]);
    console.log('PASS: touch drive, red light, green light, brake, parking and reload');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
