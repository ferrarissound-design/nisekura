const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-six-v1',f=boot(null,{},{query:'?regions=2','nisekura-regions-v1':'old'}),R=c=>run(f,c);
assert(R('W===4096&&SIX&&REGIONS&&WIDE&&terrainVersion===14&&creative&&!collides(player)&&regions.sites.length===6'));
for(let i=3;i<6;i++){
 R('visitRegion('+i+')');
 assert.equal(R('currentWeather()'),i===4?1:0);
 assert(R('!collides(player)&&flying&&atlasTerrain(player)===regions.sites['+i+'].name'));
}
const pts=[[1820,860],[1810,3190],[3220,3110],[1320,2060]];
assert.deepEqual(pts.map(([x,z])=>fingerprint(f.api,x,x+8,z,z+8,191)),[3653855082,24619847,1175447490,3676425062]);
assert(R('get(1820,119,860)===8&&get(1810,88,3190)===37&&get(3220,62,3140)===10&&get(1320,74,2060)===6'));
assert(R('atlasAreas.size===3&&worldOption("bench")==="/jocraft/?regions=2&bench"'));
assert.throws(()=>R('validateSave({...snapshot(),terrainVersion:13})'));
assert(R('climate.weather=3;currentWeather()===3'));
R('setGameMode("survival");visitRegion(3)');
assert(R('atlasTerrain(player)==="南国諸島"'));
R('setGameMode("creative");edit(1810,88,3190,7)');
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,1792,832],[4,1792,3072],[8,3072,3072]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-regions-v1'],'old');
const re=boot(null,{},{query:'?regions=2',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&get(1810,88,3190)===7&&atlasAreas.size===3'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=six"'));
const star=boot(null,{},{query:'?realm=star&home=six'});
assert(run(star,'!SIX&&changeRealm()&&location.href==="/jocraft/?regions=2"'));
const old=boot(null,{},{query:'?regions=1'});
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:14})'));
assert(run(old,'regions.sites.length===3&&!SIX'));
console.log('PASS: six regions, climate, travel, worker agreement, star return and separate saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
