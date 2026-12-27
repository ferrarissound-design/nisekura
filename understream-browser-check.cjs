const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serveGame}=require('./tests/assets.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const tap=s=>p.locator(s).tap(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await serveGame(p,__dirname+'/index.html','?quality=low');
  await tap('.journey:has(#quality)>summary');
  await tap('#powerSave');await tap('#caveAudio');
  await tap('.journey:has(#riverSwitch)>summary');
  await Promise.all([p.waitForURL('**/?river=1'),tap('#riverSwitch')]);
  assert(await p.evaluate(()=>RIVER&&powerSave&&$('caveAudio').getAttribute('aria-pressed')==='false'&&!localStorage.getItem('nisekura-v1')));
  await tap('#play');
  await p.evaluate(()=>{
   for(let i=0;i<10;i++)updateCave(.2,false);
   updateCompass()
  });
  assert.match(await p.locator('#compassCaveText').textContent(),/紫晶の橋/);
  if(process.env.RIVER_SHOTS){
   await p.setViewportSize({width:852,height:393});
   await p.evaluate(()=>{
    streamChunks(true);for(let i=0;i<70&&readyR<2;i++)streamChunks();
    canvas.width=852;canvas.height=393;gl.viewport(0,0,852,393);
    render({...player,y:player.y+1.62,yaw,pitch},false,852,393)
   });
   await p.screenshot({path:process.env.RIVER_SHOTS+'/river.png'})
  }
  await p.evaluate(()=>{
   for(let z=908;z<=1076;z++){
    Object.assign(player,{x:Understream.bank(z)+.5,y:14.02,z:z+.5});
    if(collides(player))throw Error('blocked bank at '+z);
    updateCave(.21,false)
   }
  });
  await tap('#craftBtn');
  await p.locator('.field-nav button').last().tap();
  await tap('#route summary');
  await p.waitForFunction(()=>$('caveMarks').childElementCount===4);
  assert.match(await p.locator('#riverHint').textContent(),/4 \/ 4/);
  await tap('#caveMarks button:last-child');
  assert.match(await p.locator('#markHint').textContent(),/船着き場.*北/);
  for(const [width,height] of [[393,852],[852,393],[1180,820],[1280,720]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>{
    const nav=document.querySelector('.field-nav'),tab=nav.querySelector('[aria-pressed=true]').getBoundingClientRect();
    const rect=nav.getBoundingClientRect();
    return tab.left>=rect.left-1&&tab.right<=rect.right+1
   },null,{timeout:3500});
   assert(await p.evaluate(()=>{
    $('routeMap').scrollIntoView({block:'center'});
    const panel=document.querySelector('.craft-panel'),map=$('routeMap').getBoundingClientRect();
    return map.left>0&&map.right<innerWidth&&panel.scrollWidth<=panel.clientWidth&&map.top>=document.querySelector('.field-nav').getBoundingClientRect().bottom
   }),'map fits '+width);
   if(process.env.RIVER_SHOTS)await p.screenshot({path:process.env.RIVER_SHOTS+'/river-map-'+width+'.png'})
  }
  await tap('#gateTrial');assert(await p.locator('#templeDialog').isVisible());
  await tap('#templeClose');
  assert(await p.evaluate(()=>save()));
  await p.reload();
  assert(await p.evaluate(()=>RIVER&&!storageBlocked&&trip.caveMarks.length===4&&powerSave));
  assert.deepEqual(errors,[]);
  console.log('PASS: touch navigation, power and sound preferences, river trail, markers, temple and reload');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
