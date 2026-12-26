const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serveGame}=require('./tests/assets.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await serveGame(p,__dirname+'/index.html','?flat=1&quality=low');
  const tap=s=>p.locator(s).tap(),tab=i=>p.locator('.field-nav button').nth(i).tap();
  await tap('#play');await tap('#craftBtn');
  assert.equal(await p.locator('.field-nav button').count(),8);
  await tab(7);assert(!await p.locator('#route').isVisible(),'no caves on flat terrain');
  await tab(1);await tap('#blockFinder summary');
  await p.setViewportSize({width:640,height:360});
  assert(await p.evaluate(()=>$('blockResults').clientWidth>=$('blockFinder').clientWidth*.85),'landscape results use the full panel');
  await p.setViewportSize({width:390,height:844});
  await p.locator('#blockQuery').fill('がらす');
  await tap('#blockResults button[aria-label="ガラスのお気に入り"]');
  await tap('[data-filter="stars"]');await tap('#blockResults button:first-child');
  assert(await p.evaluate(()=>slots[selected]===9&&!paused));
  await tap('#craftBtn');await tab(3);await tap('#volcanoPanel summary');await tap('#lavaOpen');
  for(const [width,height] of [[390,844],[640,360],[820,1040],[1280,720]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>['lavaMap','lavaClose','lavaPad'].every(id=>{
    const b=$(id).getBoundingClientRect();return b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight
   })))
  }
  await tap('#lavaPad button:first-child');await p.keyboard.press('Escape');
  assert(await p.evaluate(()=>paused&& !$('caldera').open&&!$('craft').classList.contains('hidden')));
  await p.setViewportSize({width:390,height:844});
  await tab(4);await tap('#farm summary');await p.evaluate(()=>{climate.season=0;climate.weather=0});
  await tap('#bugOpen');await tap('#seasonBug');await tap('#bugTargets .spot2');await tap('#bugClose');
  assert(await p.evaluate(()=>trip.rare===16&&Insects.has(insectBook,2)));
  await p.evaluate(()=>{Object.assign(player,{x:1024.5,y:69,z:1024.5});yaw=0});
  await tap('#museumTitle');await tap('#museumBuild');
  await tap('#craftBtn');await tab(4);await tap('#gallery button:nth-child(3)');
  assert(await p.evaluate(()=>trip.display[0]===2));
  await p.evaluate(()=>{yaw=Math.PI});
  await tab(6);await tap('#padPanel summary');await tap('#padBuild');
  await tap('#craftBtn');await tab(6);await tap('#takeOff');
  assert(await p.evaluate(()=>cart?.kind==='heli'&&!paused));
  await tap('#fly');assert(await p.evaluate(()=>!cart));
  await p.evaluate(()=>{Object.assign(player,{x:1045,y:69,z:1024});yaw=0});
  await tap('#craftBtn');await tab(2);await tap('#autoBuild summary');await tap('#makehouse');
  assert(await p.evaluate(()=>!paused&&isDoor(get(1045,70,1027))&&save()));
  await p.reload();
  assert(await p.evaluate(()=>!storageBlocked&&trip.stars[0]===9&&trip.display[0]===2&&trip.pad&&trip.rare===16));
  await p.goto('https://jocraft.test/nisekura/?regions=6&quality=low');
  await tap('#play');await p.evaluate(()=>{items.coin=0;visitVillage(0)});
  await tap('#craftBtn');await tab(3);await tap('#parcel summary');await tap('#parcelGo');
  assert(await p.evaluate(()=>trip.parcel.from===0&&$('parcelGo').disabled));
  await p.reload();await p.evaluate(()=>{play();visitVillage(1)});
  await tap('#craftBtn');await tab(3);await tap('#parcel summary');await tap('#parcelGo');
  assert(await p.evaluate(()=>trip.parcel.done===1&&items.coin===3));
  await tap('#closeCraft');
  await p.evaluate(()=>{
   const y=Math.floor(player.y);traceCave(y);player.y-=2;traceCave(y);
   player.z+=2;traceCave(y);player.x+=2;traceCave(y);updateCompass()
  });
  await tap('#craftBtn');await tab(7);await tap('#route summary');
  await p.waitForFunction(()=>$('routeNote').textContent.includes('高さ'));
  assert(await p.evaluate(()=>{
   const el=$('routeMap');
   return Math.abs(el.clientWidth/el.clientHeight-el.width/el.height)<.03
  }),'cave map keeps its aspect ratio');
  assert(await p.evaluate(()=>$('routeNearby').getAttribute('aria-pressed')==='true'&&$('routeKey').childElementCount>0));
  assert.match(await p.locator('#routeNote').textContent(),/西へ約2マス.*点線/s);
  await tap('#routeFull');
  assert.match(await p.locator('#routeNote').textContent(),/入口/);
  assert(await p.evaluate(()=>$('routeFull').getAttribute('aria-pressed')==='true'&&!$('routeKey').childElementCount));
  await tap('#routeNearby');
  for(const [width,height] of [[393,852],[852,393],[1180,820],[1280,720]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>{
    const panel=document.querySelector('.craft-panel'),map=$('routeMap');
    map.scrollIntoView({block:'center'});
    const r=map.getBoundingClientRect(),nav=document.querySelector('.field-nav').getBoundingClientRect();
    return panel.scrollWidth<=panel.clientWidth&&r.top>=nav.bottom&&r.bottom<=panel.getBoundingClientRect().bottom&&
     Math.abs(r.width/r.height-map.width/map.height)<.01
   }),'whole cave map visible at '+width);
  }
  // Warp before the next route sample, far from loaded terrain. Never generate a chunk for a map.
  await tap('#routeFull');
  await tap('#route summary');
  await p.waitForFunction(()=>!$('route').open);
  const count=await p.evaluate(()=>{
   Object.assign(player,{x:1,y:62,z:1});yaw=Math.PI/2;
   return blocks.size
  });
  await tap('#route summary');
  await p.waitForFunction(()=>$('routeFull').disabled);
  assert.equal(await p.evaluate(()=>blocks.size),count);
  assert.match(await p.locator('#routeKey').textContent(),/未読込/);
  assert.match(await p.locator('#routeNote').textContent(),/東向き.*地上/s);
  assert.equal(await p.locator('#routeNearby').getAttribute('aria-pressed'),'true');
  console.log('PASS: cave map modes, landscape, rotation, empty trail and no chunk generation');
  assert.deepEqual(errors,[]);
  console.log('PASS: guide tabs, item search, volcano controls, seasonal catches, museum, helicopter, building and reload');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
