const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-regions-v1',f=boot(null,{},{query:'?regions=1','nisekura-wide-v1':'old'}),R=c=>run(f,c);
assert(R('W===4096&&REGIONS&&WIDE&&terrainVersion===13&&creative&&!collides(player)'));
for(let i=0;i<3;i++){
 R('visitRegion('+i+')');
 if(i>0)assert.equal(R('currentWeather()'),i===1?0:3);
 assert(R('!collides(player)&&flying&&atlasTerrain(player)===regions.sites['+i+'].name'));
}
const pts=[[1320,2060],[820,3180],[1080,790],[1304,2048]];
assert.deepEqual(pts.map(([x,z])=>fingerprint(f.api,x,x+8,z,z+8,191)),[3676425062,1825453692,4113013517,1893578473]);
assert(R('get(1314,82,2061)===5&&get(1320,79,2041)===8&&get(1320,76,2044)===0'));
assert(R('regions.blossom(1320,2060)[0]===1&&regions.blossom(820,3180)===null'));
assert(R('climate.weather=1;currentWeather()===1'));
assert.throws(()=>R('validateSave({...snapshot(),terrainVersion:12})'));
assert(R('worldOption("bench")==="/jocraft/?regions=1&bench"'));
R('setGameMode("survival");visitRegion(0)');
assert(R('atlasTerrain(player)==="極寒地帯"'));
R('setGameMode("creative");edit(1320,76,2044,7)');
assert(R('atlasAreas.size===3&&get(1320,74,2060)===6&&get(820,62,3180)===10&&get(1080,81,790)===12'));
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,1280,2048],[4,768,3072],[8,1024,768]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-wide-v1'],'old');
const re=boot(null,{},{query:'?regions=1',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&get(1320,76,2044)===7&&atlasAreas.size===3'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=regions"'));
const star=boot(null,{},{query:'?realm=star&home=regions'});
assert(run(star,'!REGIONS&&changeRealm()&&location.href==="/jocraft/?regions=1"'));
const old=boot(null,{},{wide:true});
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:13})'));
console.log('PASS: region terrain, village, climate, travel, worker, edits and isolated saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
