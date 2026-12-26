const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true}),R=c=>run(f,c);
R('paused=false;Object.assign(player,{x:1024,y:69,z:1024});yaw=0;dayTime=.26;climate.weather=0;time=0;townCabin();inviteResident(0);window.person=[...residents.values()][0]');
R('paused=true;yaw=Math.PI;player.z=1025;insectChange("catch",2)');
assert.equal(R('placeSite("museum")'),'');
R('paused=true;items.coin=0;player.x=1020;player.z=1024');
assert(R('donate(2)&&!donate(2)&&!donate(0)'));
R('paused=false;for(let i=0;i<180;i++){time+=.05;doorTick(.05);villageTick(.05)}');
assert(R('person.outing?.museum&&items.coin===1'));
R('paused=true;player.x=1013;player.z=1024;insectBook.found=4095;items.found=255;catchBook.sizes=Angling.fish.map(f=>f.max)');
R('for(let i=0;i<30;i++)donate(i)');
assert.equal(R('trip.display.length'),30);
assert.equal(R('placeSite("hive")'),'');
R('paused=true;for(let i=0;i<60;i++)beeTick(1)');
assert(R('harvestHoney()&&!harvestHoney()&&trip.honey===1'));
R('climate.season=1;climate.weather=0;seasonalTarget(1)');assert(R('!$("seasonBug").hidden'));
R('climate.weather=2;seasonalTarget(1)');assert(R('$("seasonBug").hidden'));
R('climate.weather=0;claimTrip("rare",32)');
assert.equal(R('seasonalCatch(()=>.3)'),'');
assert.match(R('climate.weather=1;seasonalCatch(()=>.3)'),/アカハタ/);
assert.equal(R('seasonalCatch(()=>0)'),'');
R('dyn.n=0;drawSites(dyn);drawVillage(dyn)');
assert(R('dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)&&save()'));
R('player.x=1002;paused=true');assert.equal(R('placeSite("pad")'),"");
R('paused=true;launchHelicopter();keys.Space=true;heliTick(.5);jump();landHeli()');
assert(R('cart.kind==="heli"&&player.y>72&&Number.isFinite(cartCamera().x)'));
R('keys.Space=false;keys.KeyQ=true;heliTick(1);dyn.n=0;drawCart(dyn)');
assert(R('dyn.n>0&&landHeli()&&!cart&&!flying&&player.y===69&&save()'));
R('paused=true;player.z=1024;yaw=Math.PI');
assert.match(R('buildAhead(buildingPlan("house"))'),/施設/);
R('window.testPad=trip.pad;edit(testPad.x,69,testPad.z,7)');
assert(!R('launchHelicopter()'));
R('edit(testPad.x,69,testPad.z,0)');
assert(R('siteReady("pad")'));
// Flight and bulk editing must not pass through a non-voxel building.
R('window.hall=trip.museum;window.center={x:hall.x+.5,y:hall.y,z:hall.z+.5}');
assert(!R('heliClear(center)'), 'museum walls must block flight');
assert.match(R('runBulk("paste",7,[hall.x,hall.y,hall.z],{size:[1,1,1],cells:[[0,0,0,7]]})'),/施設/);
assert(R('get(hall.x,hall.y,hall.z)===0'));
R('paused=true;launchHelicopter();player.y=70;edit(testPad.x,69,testPad.z,7)');
assert(!R('landHeli()'),'a single pole cannot support the landing gear');
assert(R('cart?.kind==="heli"'));
R('edit(testPad.x,69,testPad.z,0)');
assert(R('landHeli()&&!cart'));
for(const kind of ['museum','hive','pad']){
 const s=boot(null,{},{flat:true}),Q=c=>run(s,c);
 Q('Object.assign(player,{x:64.5,y:69,z:64.5});yaw=0;window.k="'+kind+'"');
 assert.equal(Q('placeSite(k)'),'');
 assert(Q('siteReady(k)'));
 Q('showSlot(SEED0);pitch=-Math.atan(1.62/3);farmUse(viewDir(),false)');
 assert(Q('plots.size===0&&siteReady(k)'),kind+' must keep its floor clear');
 assert.match(Q('plantPlot({x:70,y:68,z:67,t:1},0)'),/植えた/);
 assert(Q('save()'));
 assert(run(boot(null,{},s.storage),'plots.size===1&&siteReady("'+kind+'")'));
 // A pre-fix save can already have a crop on this floor. Preserve both records.
 assert(Q('makePlot(64,68,67,0);save()'));
 assert(run(boot(null,{},s.storage),'plots.size===2&&siteReady("'+kind+'")'))
}
const re=boot(null,{},f.storage);
assert(run(re,'trip.honey===1&&trip.display.length===30&&trip.rare===34&&!storageBlocked'));
assert.throws(()=>R('validateSave({...snapshot(),expedition:{display:[3]}})'));
assert.throws(()=>R('validateSave({...snapshot(),expedition:{museum:trip.hive,hive:trip.hive}})'));
console.log('PASS: resident visits, exhibits, harvest, reload, facility overlap');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
