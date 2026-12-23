const {chromium}=require('playwright'),{serveGame}=require('./tests/assets.cjs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(30000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await serveGame(p,__dirname+'/index.html','?quality=low&mode=creative');
 const tap=s=>p.locator(s).tap();
 await tap('.journey:has(#quality)>summary');
 await p.selectOption('#handLayout','left');await p.selectOption('#handSize','large');
 await tap('#play');
 assert(await p.evaluate(()=>$('craftBtn').getBoundingClientRect().x<$('stick').getBoundingClientRect().x));
 await tap('#craftBtn');
 for(const [width,height] of [[390,844],[640,360],[820,1040],[1280,720]]){
 await p.setViewportSize({width,height});
 }
 await p.setViewportSize({width:390,height:844});
 for(const [i,id] of ['gearRow','builder','huntPanel','farm','village','roadPanel','atlasPanel'].entries()){
 await p.locator('.field-nav button').nth(i+1).tap();
 assert(await p.locator('#'+id).evaluate(e=>!e.classList.contains('field-away')),id);
 assert(await p.locator('.field-tasks').isHidden());
 }
 await tap('.field-nav button:first-child');await tap('.field-tasks summary');
 await p.locator('.field-tasks button').nth(1).tap();
 assert(await p.locator('#farm').evaluate(e=>e.open));
 await tap('#closeCraft');await tap('#craftBtn');
 assert(await p.locator('#builder').isVisible());
 await p.reload();assert(await p.evaluate(()=>document.body.dataset.hand==='left'&&document.body.dataset.pad==='large'));
 assert.deepEqual(errors,[]);
 console.log('PASS: field categories, tasks, touch placement, return and stored preferences')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
