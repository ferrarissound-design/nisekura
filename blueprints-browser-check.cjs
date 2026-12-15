const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {serveGame}=require('./tests/assets.cjs');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await serveGame(p,__dirname+'/index.html','?flat=1&quality=low');
  const tap=id=>p.locator('#'+id).tap({timeout:12000});
  await p.evaluate(()=>{
   play();Object.assign(player,{x:1024,y:69,z:1024});yaw=0;townCabin();
   buildArea=areaBetween([1022,69,1026],[1026,73,1031])
  });
  await tap('craftBtn');await tap('builder>summary');await tap('bulkcopy');await tap('planTitle');
  await p.locator('#planName').fill('森の小さな家');
  await tap('planSave');
  assert.equal(await p.locator('#planList strong').innerText(),'森の小さな家');
  const download=p.waitForEvent('download');
  await tap('planList button:nth-of-type(2)');
  const file=fs.readFileSync(await (await download).path());
  const doc=JSON.parse(file);
  assert.deepEqual(doc.size,[5,5,6]);
  assert(!('player' in doc));
  await Promise.all([p.waitForURL(url=>!url.search),p.evaluate(()=>$('flatSwitch').click())]);
  await p.waitForLoadState();
  assert(await p.evaluate(()=>!FLAT&&!blueprint&&!storageBlocked));
  await p.evaluate(()=>{play();setGameMode('creative')});
  await tap('craftBtn');await tap('builder>summary');await tap('planTitle');
  await tap('planList button:first-of-type');
  assert(await p.evaluate(()=>buildMode==='paste'&&holdingWand()&&!paused));
  assert(await p.evaluate(()=>{
   markBuild({prev:[40,170,40]});
   return get(40,170,40)===7&&bulkUndo.length===1&&save()
  }));
  await tap('craftBtn');
  p.once('dialog',d=>d.accept());
  await tap('planList button:last-child');
  await p.waitForFunction(()=>!library.read().length);
  assert(await p.evaluate(()=>get(40,170,40)===7));
  await p.locator('#planFile').setInputFiles({name:'plan.json',mimeType:'application/json',buffer:file});
  await p.waitForFunction(()=>$('planName').value==='森の小さな家');
  await tap('planSave');
  assert(await p.evaluate(()=>library.read().length===1&&save()));
  await p.reload();
  assert(await p.evaluate(()=>!storageBlocked&&get(40,170,40)===7&&!blueprint&&library.read().length===1));
  assert.deepEqual(errors,[]);
  console.log('PASS: touch copy, file download, world switch, paste, delete, import and reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
