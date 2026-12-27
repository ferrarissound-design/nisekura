const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serveGame}=require('./tests/assets.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await serveGame(p,__dirname+'/index.html','?flat=1&quality=low');
  const tap=s=>p.locator(s).tap(),open=async()=>{
   await tap('#craftBtn');await p.locator('.field-nav button').nth(3).tap();
   await tap('#templePanel summary')
  };
  async function viewport(width,height){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>{
    const d=$('templeDialog'),m=$('templeMap').getBoundingClientRect(),pad=$('templePad').getBoundingClientRect();
    return d.open&&paused&&d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight&&
     m.width===m.height&&(m.right<=pad.left||m.bottom<=pad.top)&&pad.bottom<=innerHeight
   }),width+'×'+height+' map and controls fit');
   if(process.env.TEMPLE_SHOTS)await p.screenshot({path:process.env.TEMPLE_SHOTS+'/temple-'+width+'.png'})
  }
  await tap('#play');await open();assert(await p.locator('#templeGear').isHidden());
  await tap('#templeOpen');await viewport(320,568);await viewport(393,852);
  for(const i of [3,3,3,0,0,0])await tap('#templePad [data-step="'+i+'"]');
  assert.match(await p.locator('#templeHint').innerText(),/地下川を発見/);
  await viewport(568,320);await viewport(852,393);
  async function keys(path){
   for(const c of path)await p.keyboard.press({U:'ArrowUp',R:'d',D:'s',L:'ArrowLeft',X:'Space'}[c])
  }
  await keys('URUULUUDRRRDUUUULLLLL');
  assert.match(await p.locator('#templeHint').innerText(),/ミナモ/);
  await viewport(1180,820);await tap('#templeLight');await viewport(1280,720);
  await keys('RURXDLLLLUXURRUXDDRRDDX');
  assert.match(await p.locator('#templeHint').innerText(),/初制覇/);
  await tap('#templeRetry');assert(await p.evaluate(()=>templeRun.shield));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>templeRun===null);
  assert(await p.evaluate(()=>paused&&!$('craft').classList.contains('hidden')));
  await tap('#templeGear');assert(await p.evaluate(()=>templeCleared()&&!trip.templeGear));
  await p.reload();await p.evaluate(()=>play());await open();await tap('#templeGear');
  await p.evaluate(()=>openTemple());
  assert(await p.evaluate(()=>templeRun.shield&&$('templeDialog').open));
  await tap('#templeClose');await tap('#closeCraft');
  assert(await p.evaluate(()=>!paused));
  assert.deepEqual(errors,[]);
  console.log('PASS: temple touch, keyboard, controls across six viewports, boss, shield and reload')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
