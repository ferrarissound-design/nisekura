const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const game=boot(null,{},{flat:true}),R=code=>run(game,code);
R("paused=false;player.y=69;player.x=1024;player.z=1024;yaw=0;dayTime=.26;climate.weather=0;time=0;townCabin();inviteResident(0)");
R('window.person=[...residents.values()][0];window.walk=n=>{for(let i=0;i<n;i++){time+=.05;doorTick(.05);villageTick(.05)}}');
R('yaw=Math.PI;player.z=1029;parkBuild(0);player.x=1020;player.z=1024;walk(160)');
assert(R('person.outing?.park===park[0]&&!!park[0]'));
R('dyn.n=0;drawVillage(dyn);boardPark(park[0])');
assert(R('dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)&&cart.park===park[0]&&Math.cos(cart.offset-person.outing.offset)<.999'));
R('jump();climate.weather=1;walk(1)');
assert(R('!person.outing'));
R('parkRemove(park[0]);climate.weather=0;time+=50;player.x=1024;player.z=1026;yaw=Math.PI;parkBuild(1);player.x=1020;walk(180)');
assert(R('!!park[0]&&person.outing?.park===park[0]&&park[0].type===1'));
R('parkRemove(park[0])');
assert(R('!person.outing'));
R('time+=50;for(let i=0;i<15;i++)edit(1024,69,1023-i,RAIL);walk(120)');
assert(R('person.outing?.rail&&person.outing.pos.z<1024'));
R('walk(120)');
assert(R('!person.outing'));
console.log('PASS: walking to rides, shared seats, rain, ride removal and rail terminus');
{
 const busGame=boot(null,{},{flat:true}),D=code=>run(busGame,code);
 D('paused=false;player.y=69;yaw=0;dayTime=.4;climate.weather=0;time=1;window.start={...player};roadBuild(4)');
 D('player.x+=4;yaw=Math.PI/2;townCabin();inviteResident(0);window.local=[...residents.values()][0]');
 D('player.z+=42;parkBuild(1);Object.assign(player,start);boardBus(roadTiles[6])');
 assert(D('cart.passengers[0]===local&&park.length===1'));
 D('jump()');assert(D('!local.outing&&!items.coin'));
 D('boardBus(roadTiles[6]);for(let i=0;i<500&&cart;i++)update(.03)');
 assert(D('!cart&&local.outing?.park===park[0]&&items.coin===2&&streets.served===2'));
 D('dyn.n=0;drawVillage(dyn)');
 assert(D('townDistance(local)>32&&dyn.n>0&&snapshot().village[0].length===3'));
 assert(busGame.api.save());
 const re=boot(null,{},{flat:true,'nisekura-flat-v1':busGame.storage['nisekura-flat-v1']});
 assert(run(re,'!cart&&![...residents.values()][0].outing&&items.coin===2&&park.length===1'));
 D('dayTime=.9;villageTick(.05)');assert(D('!local.outing'));
 console.log('PASS: bus transfer, interruption, remote rendering, ticket income, night and reload');
}
{
 const railGame=boot(null,{},{flat:true}),D=code=>run(railGame,code);
 D("paused=false;player.y=69;player.x=1024;player.z=1024;yaw=0;dayTime=.26;climate.weather=0;time=0;townCabin();inviteResident(1)");
 D('window.r=[...residents.values()][0];window.tick=n=>{for(let i=0;i<n;i++){time+=.05;doorTick(.05);villageTick(.05)}}');
 D('for(let i=0;i<18;i++)edit(1024,69,1023-i,RAIL);player.z=1006;yaw=Math.PI;parkBuild(1);tick(100)');
 assert(D('r.outing?.rail&&!freeRail()'));
 D('dyn.n=0;drawVillage(dyn)');
 assert(D('dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)'));
 D('tick(100)');
 assert(D('!!park[0]&&r.outing?.park===park[0]'));
 D('tick(200)');
 assert(D('!r.outing&&r.nextTrip>time'));
 D('time+=50;dayTime=.9;tick(1);dayTime=.26;tick(100)');
 assert(D('r.outing?.rail'));
 D('edit(r.outing.rail.x,r.outing.rail.y,r.outing.rail.z,0);tick(1)');
 assert(D('!r.outing&&freeRail()'));
 console.log('PASS: resident cart mesh, rail transfer, full lap and track removal');
}
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
