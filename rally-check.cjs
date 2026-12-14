const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-trail-v1',prefs={query:'?regions=6','nisekura-quest-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
assert(R('!mountFriend(1,true)&&!mountFriend(0,false)&&!snapshot().rallyBest'));
for(const a of [[1,0,0],[0],[-1,0,0],[0,0,"0"],null]){
 assert.throws(()=>R('validateSave({...snapshot(),rallyBest:'+JSON.stringify(a)+'})'))
}
R('for(const i of mountIds){visitVillage(i);for(let n=0;n<3;n++)feedFriend(i)}');
assert(R('mountIds.every(i=>bonds[i]===3)'));
R('window.loadLane=()=>{const p=rallyOrigin(cart.rally.stage);laneClear(p);pkX=1e9}');
for(const i of [1,3,8]){
 R('visitVillage('+i+');streamChunks(true)');
 assert(R('mountFriend('+i+',false)'));
 R('window.baseY=player.y;window.high=0;jump();for(let t=0;t<90;t++){update(.02);high=Math.max(high,player.y-baseY)}');
 assert(R('cart.landed&&Math.abs(high-cart.spec.jump**2/44)<.16'));
 R('keys.KeyW=true;for(let j=0;j<40;j++)update(.02)');
 assert(R('cart.speed===cart.spec.speed&&player.z<regions.villages[friendId].z+11'));
 R('toggleFlight();clearInput()');
 assert(R('!cart&&flying&&friendId==='+i));
}
R('window.coins=items.coin;mountFriend(1,true);toggleFlight()');
assert(R('!cart&&items.coin===coins&&!snapshot().rallyBest'));
R('window.finishRide=(id,hop)=>{if(!mountFriend(id,true))throw Error($("rideMsg").textContent);let stage=-1;keys.KeyW=true;for(let j=0;j<1300&&cart;j++){const r=cart.rally;if(stage!==r.stage){stage=r.stage;loadLane();dyn.n=0;drawCart(dyn);if(!dyn.n||!dyn.a.subarray(0,dyn.n).every(Number.isFinite))throw Error("mesh")}const left=rallyLegs[stage].bars[r.next]+rallyOrigin(stage).x+13-player.x;if(hop&&left>0&&left<3.8&&cart.landed)jump();update(.025)}clearInput();if(cart)throw Error(JSON.stringify({player,cart}))}');
R('finishRide(1,false)');
assert(R('rallyBest[0]>16&&items.coin===coins+5&&!cart&&flying'));
R('finishRide(1,true)');
assert(R('rallyBest[0]<10&&items.coin===coins+5'));
R('window.fast=rallyBest[0];finishRide(1,false);finishRide(3,true);finishRide(8,true)');
assert(R('rallyBest[0]===fast&&rallyBest.every(n=>n>0&&n<12)&&items.coin===coins+15'));
assert(f.api.save());
const re=boot(null,{},{query:'?regions=6',[key]:f.storage[key]});
assert(run(re,'!cart&&!storageBlocked&&friendId===8&&rallyBest.every(Boolean)'));
assert.equal(run(re,'snapshot().items.coin'),R('items.coin'));
R('window.spot=rallyOrigin(0);edit(Math.floor(spot.x),spot.y,Math.floor(spot.z),3)');
assert(R('!mountFriend(1,true)&&!cart'));
console.log('PASS: three mount profiles, jump, steering, rally gates, cancellation, records, first rewards and reload');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
