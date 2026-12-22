const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R('paused=false;life.length=0;player.y=69;yaw=0;flying=false;window.start={...player};window.X=Math.floor(player.x);window.Z=Math.floor(player.z)');
assert(R('!snapshot().streets'));
R('edit(X,69,Z+28,7);roadBuild(3)');
assert(R('!roadTiles.length&&get(X,69,Z+28)===7'));
R('edit(X,69,Z+28,0);roadBuild(3);$("carPaint").onclick()');
assert(R('roadTiles.length===5&&!changes.size&&streets.color===1'));
assert.throws(()=>R('validateSave({...snapshot(),streets:{color:0,tiles:[roadTiles[0],roadTiles[0]]}})'));
assert.throws(()=>R('validateSave({...snapshot(),streets:{color:0,tiles:[{...roadTiles[0],done:true}]}})'));
assert.throws(()=>R('validateSave({...snapshot(),streets:{color:0,tiles:[{...roadTiles[0],dir:4}]}})'));
R('driveCar();time=7;keys.KeyW=true;for(let i=0;i<90;i++)update(.03)');
assert(R('cart.kind==="car"&&cart.speed===0&&player.z>start.z+9&&player.z<start.z+9.5&&$("fly").textContent==="赤信号"'));
R('dyn.n=0;drawRoads(dyn);drawCart(dyn)');
assert(R('dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)&&cartCamera().y>player.y'));
R('time=1;for(let i=0;i<180&&player.z<start.z+27.3;i++)update(.03);keys.KeyW=false;keys.KeyQ=true;for(let i=0;i<60;i++)update(.03)');
assert(R('cart.speed===0&&roadTiles[4].done&&$("fly").textContent==="駐車成功"'));
assert(R('!Roads.parked(roadTiles[4],player.x,player.z,Math.PI/4)'));
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(re,'!storageBlocked&&!cart&&roadTiles.length===5&&roadTiles[4].done&&streets.color===1'));
R('keys.KeyQ=false;keys.KeyS=true;keys.KeyD=true;for(let i=0;i<10;i++)update(.03)');
assert(R('cart.heading<0&&cart.speed<0'));
R('jump();clearInput();Object.assign(player,start);yaw=Math.PI/2;roadBuild(0);roadBuild(0);roadBuild(-1)');
assert(R('!cart&&roadTiles.length===6&&!changes.size&&roadTiles.some(p=>p.x===X+14)'));
R('edit(X+7,68,Z,0)');
assert(R('roadTiles.length===5'));
R('yaw=0;edit(X,69,Z+4,7);driveCar();keys.KeyW=true;for(let i=0;i<60;i++)update(.03)');
assert(R('cart.speed===0&&player.z<Z+2.7'));
R('jump();clearInput();Object.assign(player,start);edit(X,69,Z+4,0);edit(X,68,Z+4,10);driveCar();keys.KeyW=true;for(let i=0;i<60;i++)update(.03)');
assert(R('cart.speed===0&&player.z<Z+2.7'));
R('setGameMode("survival");driveCar()');
assert(R('!cart&&!creative'));
assert.equal(f.storage['nisekura-v1'],'untouched');

// Removing several blocks under two tiles must remember each tile only once.
{
 const b=boot(null,{},{flat:true}),T=c=>run(b,c);
 T('player.y=69;yaw=0;window.X=Math.floor(player.x);window.Z=Math.floor(player.z);roadBuild(4)');
 const initial=T('JSON.stringify(roadTiles)');
 assert(T('roadTiles.length===7&&roadTiles.filter(t=>t.stop).length===3'));
 T('buildArea=areaBetween([X+1,68,Z],[X+2,68,Z+5]);runBulk("clear")');
 assert(T('roadTiles.length===5&&!get(X+1,68,Z)'));
 T('edit(X,69,Z+1,7)');
 assert.match(T('runBulk("undo")'),/道路/);
 assert(T('roadTiles.length===5&&!get(X+1,68,Z)'));
 T('edit(X,69,Z+1,0);runBulk("undo")');
 assert.equal(T('JSON.stringify(roadTiles)'),initial);
 T('runBulk("redo")');
 assert(T('roadTiles.length===5&&!get(X+1,68,Z)'));
 T('runBulk("undo")');
 assert(T('save()'));
 const loaded=boot(null,{},{flat:true,'nisekura-flat-v1':b.storage['nisekura-flat-v1']});
 assert.equal(run(loaded,'JSON.stringify(roadTiles)'),initial);
 T('roadBuild(-1);roadBuild(0)');
 assert.match(T('runBulk("redo")'),/道路/);
 assert(T('roadTiles.length===7&&get(X+1,68,Z)'));
}
console.log('PASS: driving, reverse steering, signals, parking, walls, water, extension, removal, isolation and reload');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
