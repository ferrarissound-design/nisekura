const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{query:'?flat=1'}),R=c=>run(f,c);
assert(R('!snapshot().expedition'));
R('toggleStar(7);showSlot(7);showSlot(8);showSlot(7)');
assert(R('trip.recent.join()==="7,8"&&trip.stars[0]===7&&save()'));
assert.throws(()=>R('validateSave({...snapshot(),expedition:{recent:[7,7]}})'));
assert.throws(()=>R('validateSave({...snapshot(),expedition:{stars:[999]}})'));
const re=boot(null,{},f.storage);
assert(run(re,'trip.stars[0]===7&&trip.recent.length===2'));
for(const bad of [{route:[[1,1,1]]},{parcel:{from:0,done:0}},{nectar:999},{crystals:4},{rare:256},{pad:{x:0,y:69,z:20,dir:0}}]){
 assert.throws(()=>R('validateSave({...snapshot(),expedition:'+JSON.stringify(bad)+'})'))
}
const broken=JSON.stringify({...JSON.parse(f.storage['nisekura-flat-v1']),integrity:undefined,expedition:{stars:[0]}});
const locked=boot(null,{},{query:'?flat=1','nisekura-flat-v1':broken});
assert(run(locked,'storageBlocked&&!save()')&&locked.storage['nisekura-flat-v1']===broken);
const trail=boot(null,{},{query:'?regions=6'}),T=c=>run(trail,c);
T('items.coin=0;visitVillage(0);paused=true');
assert(T('parcelAction()&&!parcelAction()&&trip.parcel.from===0'));
const next=boot(null,{},trail.storage),N=c=>run(next,c);
N('visitVillage(1);paused=true');
assert(N('parcelAction()&&items.coin===3&&trip.parcel.done===1'));
N('visitVillage(0);paused=true');
assert(!N('parcelAction()'));
N('Object.assign(player,{x:20,y:65,z:20});traceCave(65);player.y=62;traceCave(65);player.x=23;traceCave(65)');
assert(N('caveWaypoint().y===62&&save()'));
assert(run(boot(null,{},next.storage),'caveWaypoint().y===62&&trip.parcel.done===1'));
N('paused=false;updateCompass()');
assert.match(next.nodes.compassCaveText.textContent,/戻る/);
assert.throws(()=>N('validateSave({...snapshot(),expedition:{route:[[0,1,0],[12,1,0]]}})'));
N('player.x=20;traceCave(65)');
assert(N('caveWaypoint().y===65'));
N('player.x=100;traceCave(65)');assert(!N('caveWaypoint()'));
// Retrace a right-angle bend. The last sample and the next turn must be different.
N('for(const [x,y,z] of [[20,65,20],[20,62,20],[21,62,20],[22,62,20],[22,62,21],[22,62,22],[22,62,21]]){Object.assign(player,{x,y,z});traceCave(65)}');
assert.equal(N('String(trip.route.at(-1))'),'22,62,21','keep the actual position at the bend');
assert(N('caveWaypoint().x===22.5&&caveWaypoint().z===20.5'),'point to the bend before the next corridor');
// Pass the 512-sample limit without losing the entrance, the turn or the current position.
N('for(let z=22;z<=560;z++){player.z=z;traceCave(65)}');
assert(N('trip.route?.length<=512&&String(trip.route[0])==="20,65,20"&&String(trip.route.at(-1))==="22,62,560"'));
assert(N('trip.route.some(p=>String(p)==="22,62,20")&&caveWaypoint().z===559.5'));
N('validateSave(snapshot())');
// Check each step of the return leg, including points omitted when saving straight runs.
assert(N('(()=>{for(let z=559;z>20;z--){player.z=z;traceCave(65);if(caveWaypoint().z>=z)return false}return true})()'),'always point back towards the turn');
N('player.z=100;updateCompass()');
assert(N('!caveWaypoint()&&!snapshot().expedition.route&&snapshot().expedition.parcel.done===1'),'warp before next trace');
assert(next.nodes.compassCave.classList.contains('hidden')||!next.nodes.compassCaveText.textContent.includes('戻る'));
console.log('PASS: cave corner and long straight corridor');
console.log('PASS: parcel handoff, reload, cave route and warp');
console.log('PASS: item search preferences and recent selection');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
