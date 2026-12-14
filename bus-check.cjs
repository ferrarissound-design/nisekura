const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R('paused=false;life.length=0;player.y=69;yaw=0;flying=false;window.start={...player};window.X=Math.floor(player.x);window.Z=Math.floor(player.z)');
assert(R('!snapshot().streets'));
R('window.cash=items.coin;edit(X,69,Z+42,7);roadBuild(4)');
assert(R('!roadTiles.length&&get(X,69,Z+42)===7'));
R('edit(X,69,Z+42,0);$("busPanel").open=true;$("busStart").onclick()');
assert(R('roadTiles.length===7&&roadTiles.filter(p=>p.stop).length===3&&!changes.size'));
for(const bad of ['s.tiles[0].stop=1','s.tiles[2].stop=true','s.served=-1','s.served=1.5','s.served="3"']){
 assert.throws(()=>R('(()=>{const s=snapshot().streets;'+bad+';validateSave({...snapshot(),streets:s})})()'));
}
R('$("busToggle").onclick();boardBus(roadTiles[6])');
assert(R('!cart&&!roadTiles[0].stop'));
R('$("busToggle").onclick();boardBus(roadTiles[6]);time=7;keys.KeyQ=true;for(let i=0;i<100;i++)update(.03)');
assert(R('cart.kind==="bus"&&player.z===start.z'));
R('keys.KeyQ=false;for(let i=0;i<180;i++)update(.03);dyn.n=0;drawRoads(dyn);drawCart(dyn)');
assert(R('dyn.n&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)&&$("fly").textContent.includes("赤信号")'));
R('time=1;for(let i=0;i<90;i++)update(.03)');
assert(R('cart.passengers.length===2&&cart.wait>0&&items.coin===cash'));
assert(f.api.save());
const mid=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(mid,'!cart&&!streets.served&&roadTiles[3].stop&&!storageBlocked'));
R('for(let i=0;i<250;i++)update(.03)');
assert(R('!cart&&items.coin===cash+2&&streets.served===2&&roadUnderfoot()===roadTiles[6]'));
R('boardBus(roadTiles[0]);jump()');
assert(R('!cart&&items.coin===cash+2'));
R('edit(X,71,Z+36,7);boardBus(roadTiles[0]);for(let i=0;i<120;i++)update(.03)');
assert(R('!cart&&items.coin===cash+2&&player.z>Z+38'));
R('edit(X,71,Z+36,0);Object.assign(player,start);player.x+=4;yaw=Math.PI/2;dayTime=.4');
assert.match(R('townCabin()'),/完成/);
assert.match(R('inviteResident(0)'),/引っ越し/);
R('Object.assign(player,start);boardBus(roadTiles[3])');
assert(R('cart.passengers[0]===[...residents.values()][0]'));
R('jump();roadTiles.splice(3);yaw=0;player.z+=14;yaw=Math.PI/2;roadBuild(0);player.x+=7;$("busToggle").onclick();time=7;boardBus(roadTiles[0]);for(let i=0;i<250;i++)update(.03)');
assert(R('!cart&&streets.served===3&&roadUnderfoot()===roadTiles[0]'));
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(re,'!cart&&!storageBlocked&&streets.served===3&&roadTiles[0].stop'));
assert.equal(f.storage['nisekura-v1'],'untouched');
console.log('PASS: bus stops, brake, lights, arrival fares, interrupted trips, clearance, resident, turn and reload');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
