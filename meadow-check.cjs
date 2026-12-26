const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace('const c={console,','const c={console,URLSearchParams,')
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-meadow-v1',query='?regions=7';
const f=boot(null,{},{query,'nisekura-trail-v1':'old'}),R=c=>run(f,c);
assert(R('MEADOW&&TRAIL&&terrainVersion===19&&W===4096&&creative&&regions.villages.length===12'));
assert(R('player.x===1600.5&&player.z===2352.5&&!collides(player)&&!storageBlocked'));
assert.equal(R('worldOption("bench")'),'/jocraft/?regions=7&bench');
for(const game of [f,boot(null,{},{query:query+'&seed=1'}),boot(null,{},{query:query+'&seed=456'}),boot(null,{},{query:query+'&seed=12345'})]){
 const sample=run(game,'(()=>{let land=0,plain=0,high=0;for(let x=8;x<W;x+=16)for(let z=8;z<W;z+=16){const h=height4(x,z);if(h>SEA)land++;if(h===SEA+6)plain++;if(h>90)high++}return [seed,plain/land,high/land]})()');
 assert(sample[1]>.65&&sample[1]<.76&&sample[2]>.04,JSON.stringify(sample));
 assert(run(game,'height4(1600,2440)<SEA&&height4(W-1,2720)<SEA'));
 console.log('Seed',sample[0],'level land',sample[1]);
}
for(let i=0;i<3;i++){
 R('paused=true;$("plot'+i+'").onclick()');
 assert(R('!collides(player)&&yaw===meadowPlots['+i+'].yaw'));
 const blocked=R('(()=>{const p=meadowPlots['+i+'];for(let x=p.x-32;x<=p.x+32;x++)for(let z=p.z-32;z<=p.z+32;z++){if(get(x,68,z)!==1)return [x,68,z];for(let y=69;y<84;y++)if(get(x,y,z))return [x,y,z]}})()');
 assert.equal(blocked,undefined);
 assert.match(R('buildAhead(buildingPlan("castle"))'),/個のブロック/);
}
R('trip.museum={x:1600,y:69,z:2352,dir:0};paused=true;$("plot0").onclick()');
assert(R('player.x===3904.5'),"do not warp into a museum");
R('delete trip.museum');
R('edit(1600,69,2352,7);paused=true;$("plot0").onclick()');
assert(R('player.x===3904.5&&paused'));
R('edit(1600,69,2352,0);setGameMode("survival");$("plot0").onclick()');
assert(R('player.x===3904.5'));
R('setGameMode("creative")');
for(let i=0;i<12;i++){
 R('visitVillage('+i+')');
 assert(R('!collides(player)&&localTrader()?.i==='+i),String(i))
}
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,1536,2304],[2,704,3200],[4,896,768],[8,3328,512]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-trail-v1'],'old');
const re=boot(null,{},{query,[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&regionStamps===4095&&isDoor(get(1600,70,2355))'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=meadow"'));
const star=boot(null,{},{query:'?realm=star&home=meadow'});
assert(run(star,'changeRealm()&&location.href==="/jocraft/?regions=7"'));
const old=boot(null,{},{query:'?regions=6'});
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:19})'));
assert.throws(()=>R('validateSave({...snapshot(),terrainVersion:18})'));
console.log('PASS: meadows, build plots, villages, worker, star and isolated saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
