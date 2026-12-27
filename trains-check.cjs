const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const world=boot(null,{},{flat:true}),R=c=>run(world,c);
R('Object.assign(player,{x:50.5,y:69,z:50.5});yaw=0;setGameMode("creative");paused=true');
assert(!R('trip.railStops||snapshot().expedition?.railStops'));
for(let dir=0;dir<4;dir++){
 R('yaw='+dir+'*Math.PI/2');
 assert.match(R('buildAhead(buildingPlan("station"))'),/個のブロック/);
 assert(R('trip.railStops.length===1&&trip.railStops[0].line===0'));
 R('validateSave(snapshot());runBulk("undo")');
 assert(!R('trip.railStops'));
 R('runBulk("redo");validateSave(snapshot());runBulk("undo")');
 assert.match(R('buildAhead(demoRailPlan(1))'),/個のブロック/);
 assert(R('trip.railStops.length===3&&trainDestinations(trainOrigin()).size===2'));
 R('runBulk("undo")')
}
R('yaw=0;runBulk("redo");runBulk("undo");buildAhead(demoRailPlan(1));validateSave(snapshot())');
assert(R('save()'));
const re=boot(null,{},world.storage),T=c=>run(re,c);
assert(T('trip.railStops.length===3&&trainOrigin()===trip.railStops[0]&&trainDestinations(trainOrigin()).size===2'));
assert(T('trainDestinations(trainOrigin()).get(trip.railStops[2]).hops===28'));
for(const bad of ['v[0].line=3','v[0].name=""','v[0].x=0','v[0].z=1.5','v[0].name=v[1].name','v[0]=v[1]','v.push(null)','v[0].y=-1']){
 assert.throws(()=>T('(()=>{let d=snapshot(),v=d.expedition.railStops;'+bad+';validateSave(d)})()'))
}
assert(T('paused=true;departTrain(trip.railStops[2])'));
T('window.halted=false;for(let i=0;i<500&&cart;i++){update(.02);if(cart?.train.wait>0){halted=true;break}}');
assert(T('halted&&cart.speed===0&&Math.abs(player.z-68.5)<.01&&snapshot().flying'));
T('dyn.n=0;drawStationLights(dyn);drawCart(dyn)');
assert(T('dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)'));
T('for(let i=0;i<400&&cart;i++)update(.02)');
assert(T('!cart&&Math.abs(player.z-82.5)<.01&&trainOrigin()===trip.railStops[2]'));
assert(T('paused=true;departTrain(trip.railStops[0])'));
T('for(let i=0;i<32;i++)update(.02);keys.KeyS=true;for(let i=0;i<30;i++)update(.02)');
assert(T('cart.speed===0&&player.z<82'));
T('keys.KeyS=false;jump()');
assert(!T('cart'));
T('paused=true;Object.assign(player,{x:50.5,y:69,z:54.5});edit(50,70,58,3);departTrain(trip.railStops[2]);for(let i=0;i<150&&cart;i++)update(.02)');
assert(T('!cart&&player.z<58&&!collides(player)'));
T('paused=true;edit(50,70,58,0);edit(50,69,70,0)');
assert(T('trainDestinations(trainOrigin()).size===1&&!departTrain(trip.railStops[2])'));
T('edit(50,69,70,RAIL);edit(50,69,68,0);validateSave(snapshot())');
assert(T('trip.railStops.length===2&&trainDestinations(trainOrigin()).size===0'));
T('edit(50,69,68,RAIL);player.z=68.5');
assert.equal(T('editStation(null,1,"川辺")'),'');
assert.match(T('editStation(null,1,"重複")'),/登録済み/);
assert.equal(T('editStation(trip.railStops[2],2,"森の駅")'),'');
assert(T('!trainDestinations(trainOrigin()).size'));
T('window.baseline=JSON.stringify(trip);window.realSet=localStorage.setItem;localStorage.setItem=()=>{throw Error("storage full")}');
assert.match(T('editStation(trip.railStops[2],1,"別名")'),/保存できません/);
assert(T('baseline===JSON.stringify(trip)'));
T('localStorage.setItem=realSet');
assert.equal(T('editStation(trip.railStops[2],2,"",true)'),'');
assert(T('trip.railStops.length===2&&save()'));
assert(run(boot(null,{},re.storage),'trip.railStops.length===2&&!storageBlocked'));
assert.equal(T('editStation(trip.railStops[0],0,"",true)'),'');
assert.equal(T('editStation(trip.railStops[0],0,"",true)'),'');
assert(run(boot(null,{},re.storage),'!trip.railStops&&!storageBlocked'));
R('buildArea={start:[50,69,68],size:[1,1,1]};runBulk("clear")');
assert(R('trip.railStops.length===2'));
R('runBulk("undo")');assert(R('trip.railStops.length===3'));
R('editStation(stationAt(50,69,68),0,"新駅")');
assert.match(R('runBulk("redo")'),/駅の登録/);
assert(R('stationAt(50,69,68).name==="新駅"'));
// Same geometry as carts, including a boosted curve, slope and a station on top.
R('for(const [x,y,z] of [[100,75,100],[101,75,100],[102,76,100],[102,76,101],[102,76,102]])edit(x,y,z,x===102?BOOST:RAIL)');
R('Object.assign(player,{x:100.5,y:75,z:100.5})');
assert.equal(R('editStation(null,2,"谷駅")'),'');
R('Object.assign(player,{x:102.5,y:76,z:102.5})');
assert.equal(R('editStation(null,2,"山駅")'),'');
for(const [x,y,z] of [[100,75,100],[102,76,102]]){
 const dest='stationAt('+[x,y,z]+')';
 assert(R('paused=true;departTrain('+dest+')'));
 R('for(let i=0;i<175&&cart;i++)update(.02)');
 assert(R('!cart&&trainOrigin()==='+dest+'&&trainDistance(trainOrigin())<.01'))
}
// The planner stops looking after 512 blocks even on a continuous track.
R('paused=true;for(let x=130;x<=643;x++)edit(x,75,100,RAIL);player.y=75;player.z=100.5');
for(const x of [130,642,643])assert.equal(R('player.x='+x+'+.5;editStation(null,0,"")'),'');
assert(R('player.x=130.5;trainDestinations(trainOrigin()).size===1&&trainDestinations(trainOrigin()).get(stationAt(642,75,100)).hops===512'));
R('for(let x=131;x<147;x++){player.x=x+.5;editStation(null,1,"")}');
assert(R('trip.railStops.length===24'));
assert.match(R('player.x=147.5;editStation(null,1,"")'),/24/);
assert.match(R('Object.assign(player,{x:400.5,y:69,z:400.5});buildAhead(demoRailPlan(0))'),/24/);
assert(R('get(400,69,403)===0'));
R('validateSave(snapshot());setGameMode("survival")');
assert(!R('departTrain(trip.railStops[1])'));
assert.match(R('editStation(null,1,"不能")'),/クリエイティブ/);
console.log('PASS: station templates, train lines, stops, brakes, obstacles, track removal, persistence, validation and undo');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
