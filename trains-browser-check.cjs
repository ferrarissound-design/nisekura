const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serveGame}=require('./tests/assets.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await serveGame(p,__dirname+'/index.html','?flat=1&quality=low');
  const tap=s=>p.locator(s).tap(),tab=name=>p.locator('.field-nav button').filter({hasText:name}).tap();
  await tap('#play');
  await p.evaluate(()=>{Object.assign(player,{x:50.5,y:69,z:50.5});yaw=0});
  await tap('#craftBtn');await tab('乗り物');await tap('#trainDesk summary');
  await p.selectOption('#railLine','2');await tap('#demoTrain');
  assert.equal(await p.getByRole('button',{name:'乗る',exact:true}).count(),2);
  assert.match(await p.locator('#trainSummary').textContent(),/わかば線/);
  for(const [width,height] of [[393,852],[852,393],[1180,820],[1280,720]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>{
    const el=$('trainDesk'),p=document.querySelector('.craft-panel');
    return p.scrollWidth<=p.clientWidth&&el.scrollWidth<=el.clientWidth&&
      [...el.querySelectorAll('summary,button,select,input')].filter(b=>b.offsetHeight).every(b=>b.offsetHeight>=44)
   }),'layout at '+width)
  }
  await p.setViewportSize({width:393,height:852});
  await p.locator('#stationList button').filter({hasText:'編集'}).last().tap();
  await p.fill('#stationName','丘の駅');await tap('#updateStation');
  assert.match(await p.locator('#stationList').textContent(),/丘の駅/);
  await p.getByRole('button',{name:'乗る',exact:true}).last().tap();
  assert(await p.evaluate(()=>!paused&&cart.train.dest.name==='丘の駅'));
  assert(await p.evaluate(()=>{
   for(let i=0;i<800&&cart;i++)update(.02);
   return !cart&&trainOrigin()?.name==='丘の駅'&&save()
  }));
  await p.reload();await p.evaluate(()=>play());await tap('#craftBtn');await tab('乗り物');await tap('#trainDesk summary');
  await p.waitForFunction(()=>$('trainSummary').textContent.includes('丘の駅'));
  await p.locator('#stationList button').filter({hasText:'編集'}).last().tap();
  p.once('dialog',dialog=>dialog.accept());await tap('#removeStation');
  await p.fill('#stationName','海の駅');await tap('#registerStation');
  assert.match(await p.locator('#stationList').textContent(),/海の駅/);
  await p.evaluate(()=>{Object.assign(player,{x:80.5,y:69,z:90.5});yaw=0});
  await tab('建築');await tap('#autoBuild summary');
  for(const kind of ['hospital','mall','tower','station']){
   await tap('#make'+kind);
   assert(await p.evaluate(()=>!paused&&!!bulkUndo.length));
   await tap('#craftBtn');await tab('建築');await tap('#autoundo');
   assert(await p.evaluate(()=>!bulkUndo.length))
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: touch station editor, line selection, automatic train, reload, city buildings and undo');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
