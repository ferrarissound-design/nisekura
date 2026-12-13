const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R('paused=false;life.length=0;player.y=69;yaw=0;flying=false;window.home={...player};parkBuild(3);yaw=Math.PI;parkBuild(4)');
assert(R('park.length===2&&park.every(parkClear)&&!changes.size'));
R('park[1].off=true;startTube(park[0],true)');
assert(R('cart.t===0&&player.y>75&&snapshot().player.y===69'));
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(re,'!storageBlocked&&!cart&&park[0].type===3&&park[1].off&&player.y===69'));
R("for(let i=0;i<135;i++)update(.03);dyn.n=0;drawPark(dyn);drawTube(dyn)");
assert(R("cart.t===1&&dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)"));
R("keys.KeyW=true;keys.KeyD=true;for(let i=0;i<180;i++)update(.03)");
assert(R('player.z===home.z+13-8.45&&player.x===home.x-4'));
R("jump();clearInput();startTube(park[0]);");
assert(R("cart.t===1&&player.z===home.z+7.5"));
R("jump();parkRemove(park[0]);parkRemove(park[0]);startTube()");
assert(R('!cart&&!park.length&&!changes.size&&player.z===home.z'));
R("window.waterTest=[];for(let x=1020;x<1030;x++)for(let z=1040;z<1054;z++)waterTest.push([x,68,z,10]);editMany(waterTest);Object.assign(player,{x:1024.5,y:69,z:1038.5});yaw=0;pitch=-.61;startTube()");
assert(R("cart.kind==='tube'&&!cart.park"));
R("keys.KeyW=true;for(let i=0;i<200;i++)update(.03)");
assert(R("player.z>1052&&player.z<1054&&boatClear(player.x,player.y,player.z)"));
R('jump();clearInput();setGameMode("survival");startTube();parkBuild(4)');
assert(R("!cart&&!park.length"));
console.log("PASS: pool, splashdown, controls, dismount, natural water, shore, fountain, reload and removal");
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
