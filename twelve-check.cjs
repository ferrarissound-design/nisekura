const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-twelve-v1',f=boot(null,{},{query:'?regions=4','nisekura-nine-v1':'old'}),R=c=>run(f,c);
assert(R('W===4096&&TWELVE&&REGIONS&&WIDE&&terrainVersion===16&&creative&&!collides(player)&&regions.sites.length===12'));
for(let i=9;i<12;i++){
 R('visitRegion('+i+')');
 assert.equal(R('currentWeather()'),0);
 assert(R('!collides(player)&&flying&&atlasTerrain(player)===regions.sites['+i+'].name'));
}
const pts=[[615,1902],[2020,1480],[3480,730],[2750,850]];
assert.deepEqual(pts.map(([x,z])=>fingerprint(f.api,x,x+8,z,z+8,191)),[2579442721,671928464,615995978,115688199]);
assert(R('get(615,75,1902)===128&&get(615,100,1902)===133'));
assert(R('get(2013,72,1496)===142&&get(2020,90,1480)===0'));
assert(R('Array.from({length:44},(_,i)=>1460+i).every(z=>get(2020,70,z)===3&&!get(2020,71,z)&&!get(2020,72,z))'));
assert(R('get(3465,132,730)===1&&get(3465,94,730)===0&&get(3465,62,730)===10'));
assert(R('Array.from({length:15},(_,i)=>3473+i).every(x=>get(x,132,730)&&!get(x,133,730)&&!get(x,134,730))'));
assert(R('atlasAreas.size===3&&worldOption("bench")==="/jocraft/?regions=4&bench"'));
assert.throws(()=>R('validateSave({...snapshot(),terrainVersion:15})'));
assert(R('climate.weather=3;currentWeather()===3'));
R('setGameMode("survival");visitRegion(9)');
assert(R('atlasTerrain(player)==="天空の浮遊島"'));
R('setGameMode("creative");edit(3480,132,730,3)');
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,576,1856],[4,1920,1408],[8,3328,512]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-nine-v1'],'old');
const re=boot(null,{},{query:'?regions=4',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&get(3480,132,730)===3&&atlasAreas.size===3'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=twelve"'));
const star=boot(null,{},{query:'?realm=star&home=twelve'});
assert(run(star,'!TWELVE&&changeRealm()&&location.href==="/jocraft/?regions=4"'));
const old=boot(null,{},{query:'?regions=3'});
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:16})'));
assert(run(old,'regions.sites.length===9&&!TWELVE'));
console.log('PASS: twelve regions, climate, travel, worker agreement, star return and separate saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
