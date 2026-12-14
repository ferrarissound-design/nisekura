const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-nine-v1',f=boot(null,{},{query:'?regions=3','nisekura-six-v1':'old'}),R=c=>run(f,c);
assert(R('W===4096&&NINE&&REGIONS&&WIDE&&terrainVersion===15&&creative&&!collides(player)&&regions.sites.length===9'));
for(let i=6;i<9;i++){
 R('visitRegion('+i+')');
 assert.equal(R('currentWeather()'),i===7?1:0);
 assert(R('!collides(player)&&flying&&atlasTerrain(player)===regions.sites['+i+'].name'));
}
const pts=[[2750,850],[3350,1630],[2770,2260],[1320,2060]];
assert.deepEqual(pts.map(([x,z])=>fingerprint(f.api,x,x+8,z,z+8,191)),[115688199,3034251182,911580100,3676425062]);
assert(R('get(2750,97,850)===7&&get(3350,74,1630)===8&&get(2758,73,2271)===4&&get(1320,74,2060)===6'));
// Check the centre lines across chunk boundaries, including headroom.
assert(R('Array.from({length:23},(_,i)=>2739+i).every(x=>get(x,97,850)===7&&!get(x,98,850)&&!get(x,99,850))'));
assert(R('Array.from({length:33},(_,i)=>1630+i).every(z=>get(3350,64,z)===7&&!get(3350,65,z)&&!get(3350,66,z))'));
assert(R('atlasAreas.size===3&&worldOption("bench")==="/jocraft/?regions=3&bench"'));
assert.throws(()=>R('validateSave({...snapshot(),terrainVersion:14})'));
assert(R('climate.weather=3;currentWeather()===3'));
R('setGameMode("survival");visitRegion(6)');
assert(R('atlasTerrain(player)==="サバンナ"'));
R('setGameMode("creative");edit(3350,74,1630,3)');
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,2688,832],[4,3328,1536],[8,2560,2048]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-six-v1'],'old');
const re=boot(null,{},{query:'?regions=3',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&get(3350,74,1630)===3&&atlasAreas.size===3'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=nine"'));
const star=boot(null,{},{query:'?realm=star&home=nine'});
assert(run(star,'!NINE&&changeRealm()&&location.href==="/jocraft/?regions=3"'));
const old=boot(null,{},{query:'?regions=2'});
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:15})'));
assert(run(old,'regions.sites.length===6&&!NINE'));
console.log('PASS: nine regions, climate, travel, worker agreement, star return and separate saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
