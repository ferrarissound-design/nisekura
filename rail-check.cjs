// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
R("setGameMode('creative');player.x=1180;player.z=740;player.y=161;yaw=0;flying=false");
R("paused=false;buildCoaster()");
assert(R('!!cart'));
assert(R('snapshot().flying'));
assert(R('cartCamera().y>player.y'));
assert.equal(R('Array.from(changes.values()).filter(isRail).length'),48);
R('window.high=0;window.fastest=0;window.crossings=0;for(let n=0;n<750&&cart;n++){const z=player.z;update(.016);high=Math.max(high,player.y);fastest=Math.max(fastest,cart?.speed||0);if(z<742&&player.z>=742)crossings++}');
assert(R('!!cart&&high>167&&fastest>12&&crossings>=2'));
R('keys.KeyS=true;for(let i=0;i<80;i++)update(.016)');
assert.equal(R('cart.speed'),0);
R('keys.KeyS=false;update(.016);jump()');
assert(R('!cart&&flying'));
R('opaqueW.n=0;for(const [i,t] of changes)if(isRail(t))emitTrack(t,i%W,Math.floor(i/W/W),Math.floor(i/W)%W,0)');
assert(R('opaqueW.n>0&&opaqueW.a.subarray(0,opaqueW.n).every(Number.isFinite)'));
const re=boot(R('JSON.stringify(snapshot())'));
assert.equal(run(re,'Array.from(changes.values()).filter(isRail).length'),48);
R('editMany([[1200,163,740,RAIL],[1200,163,741,RAIL],[1200,163,742,RAIL]]);yaw=0;boardCart(1200,163,740);for(let i=0;i<50;i++)update(.02)');
assert(R('!cart&&player.z>742.9'));
R('edit(1200,164,742,3);yaw=0;boardCart(1200,163,740);for(let i=0;i<50;i++)update(.02)');
assert(R('!cart&&player.z<742&&!collides(player)'));
R('player.x=1180;player.y=161;player.z=740;yaw=0;window.beforeTrack=changes.size;buildCoaster()');
assert(R('!cart&&changes.size===beforeTrack'));

// A tour must leave the vehicle before the next tick can move the player.
for(const button of ['spots','caves']){
 R('player.x=1180;player.y=161;player.z=740;yaw=0;boardCart(1180,162,741)');
 assert(R('!!cart'));
 R('pause()');d.nodes[button].onclick();
 assert(R('!paused && !cart && !document.body.classList.contains("on-track")'));
 R('window.arrival={...player};update(.016)');
 assert(R('Math.hypot(player.x-arrival.x,player.z-arrival.z)<1'));
}
console.log('PASS: coaster loops, hill, boost, braking, dismount, mesh, reload, terminus and obstacle');
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
