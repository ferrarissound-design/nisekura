const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const flat=raw=>boot(null,{},{flat:true,'nisekura-flat-v1':raw});
{
 const d=flat(),R=c=>run(d,c);
 R('play();buildArea=areaBetween([1024,H-4,1024],[1024,H-1,1024]);runBulk("fill",7);pause()');
 d.nodes.home.onclick();
 assert(R('!collides(player)&&get(1024,H-3,1024)===7'));
 R('player.x+=5;for(let y=69;y<H-4;y+=32){buildArea=areaBetween([1024,y,1024],[1024,Math.min(y+31,H-5),1024]);runBulk("fill",7)}spawn()');
 assert(R('!collides(player)&&Math.hypot(player.x-1024.5,player.z-1024.5)<=2&&get(1024,69,1024)===7'));
 assert(R('save()'));
 assert(run(flat(d.storage['nisekura-flat-v1']),'!collides(player)'));
}
{
 const d=flat(),R=c=>run(d,c);
 R('player.y=69;player.x=1024.5;player.z=1024.5;yaw=0;placePart(BED,1027,69,1024);rest({x:1027,y:69,z:1024,t:BED});setGameMode("survival");play();items.apple=3;health=0;die()');
 const raw=d.storage['nisekura-flat-v1'];assert.equal(JSON.parse(raw).health,0);
 const expected=R('respawn();JSON.stringify(player)');
 assert.equal(R('player.x'),1027.5);
 const re=flat(raw);
 assert.equal(run(re,'JSON.stringify(player)'),expected);
 assert(run(re,'protectT===5&&health===MAX_HP&&items.apple===3&&!collides(player)&&save()'));
 R('edit(1027,70,1024,7);health=0;die()');
 assert(run(flat(d.storage['nisekura-flat-v1']),'player.x===1024.5&&!collides(player)'));
}
{
 const d=boot(),R=c=>run(d,c);
 R('setGameMode("survival");play();pause();nextSpot()');
 const canyon=R('spotList.findIndex(s=>s.w?.kind==="canyon")');
 assert(canyon>=0);
 R('spotIdx='+(canyon-1)+';pause()');d.nodes.spots.onclick();
 assert(R('!paused&&!flying&&!collides(player)&&solid(Math.floor(player.x),Math.floor(player.y)-1,Math.floor(player.z))'));
 R('toggleFlight()');assert(!R('flying'));
 R('visitWonder(WLIST.find(s=>s.kind==="seaArch"))');
 assert(R('!flying&&!collides(player)'));
 R('setGameMode("creative");visitWonder(WLIST.find(s=>s.kind==="canyon"))');
 assert(R('flying&&!collides(player)'));
}
console.log('PASS: blocked home column, bed respawn after reload and obstructed bed');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
