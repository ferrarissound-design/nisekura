const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serveGame}=require('./tests/assets.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(60000);
  await serveGame(p,__dirname+'/index.html','?quality=low');
  const tap=s=>p.locator(s).tap();
  const shot=async name=>{
   if(process.env.FISH_SHOTS)await p.screenshot({path:process.env.FISH_SHOTS+'/'+name+'.png'})
  };
  const state=await p.evaluate(()=>{
   setGameMode('creative');Object.assign(player,{x:422.5,y:SEA+2,z:439.5});
   play();caveRaw=caveF=1;caveUnder=true;
   for(let i=0;i<100&&readyR<2;i++)streamChunks();
   for(let i=0;i<20;i++)updateFish(.1,player);
   const s=fishSchools.find(s=>s.sp.cave);
   if(!s)return {fish:0};
   const cam={x:s.x,y:s.y,z:s.z-3,yaw:0,pitch:0};
   canvas.width=393;canvas.height=852;gl.viewport(0,0,393,852);render(cam,false,393,852);
   return {fish:fishDrawn,gl:gl.getError(),active:fishSchools.map(s=>s.sp.name)}
  });
  assert(state.fish>0,JSON.stringify(state));assert.equal(state.gl,0);
  await shot('lake');
  await tap('#lifeBtn');
  const egg=p.locator('#eggGrid button').filter({hasText:'ホタルウオ'});
  await egg.locator('canvas').waitFor();
  assert.equal(await p.locator('#eggGrid button').count(),49);
  for(const [width,height] of [[393,852],[852,393],[1180,820],[1280,720]]){
   await p.setViewportSize({width,height});await egg.scrollIntoViewIfNeeded();
   assert(await egg.evaluate(b=>b.scrollWidth<=b.clientWidth+1&&b.closest('.egg-panel').scrollWidth<=b.closest('.egg-panel').clientWidth+1));
   await shot('eggs-'+width);
  }
  await egg.tap();
  assert.match(await p.locator('#eggChip').textContent(),/ホタルウオ/);
  assert(await p.evaluate(()=>{
   placeEgg([0,-1,0]);return lifeSave().eggs[0]?.[0]==='fish-lacy'&&save()
  }));
  await p.reload();
  assert(await p.evaluate(()=>!storageBlocked&&LIFE_SPECIES[eggSp].id==='fish-lacy'&&lifeSave().eggs[0][0]==='fish-lacy'));
  await p.evaluate(()=>{
   play();eggSp=-1;selected=slots.indexOf(ROD);
   castLine([0,-1,0]);farmTick(4.1);castLine([0,-1,0])
  });
  await tap('#craftBtn');await tap('#farm summary');await tap('#anglerOpen');
  const name=await p.evaluate(()=>Angling.fish[catchBook.sizes.findIndex(Boolean)].name);
  const entry=p.locator('#catchList article').filter({hasText:name});
  await entry.scrollIntoViewIfNeeded();
  assert.match(await entry.textContent(),/地底湖.*最大/);
  await shot('book');
  await tap('#anglerExit');await tap('#tankOpen');
  await p.locator('#tankList button').filter({hasText:name}).tap();
  await tap('#tankLight');await tap('#tankFeed');
  await p.waitForFunction(()=>tankLast&&aquarium.night);
  await shot('aquarium');
  assert(await p.evaluate(()=>aquarium.ids[0]>=12&&aquarium.care[aquarium.ids[0]]===1&&items.catchFish===1));
  assert.deepEqual(errors,[]);
  console.log('PASS: WebGL cave fish, egg menu and placement, reload, lake catch, nighttime aquarium');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
