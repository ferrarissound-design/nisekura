const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace('const c={console,','const c={console,URLSearchParams,')
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-river-v1',query='?river=1';
const f=boot(null,{},{query,'nisekura-v1':'untouched'}),R=c=>run(f,c);
assert(R('RIVER&&terrainVersion===20&&creative&&!storageBlocked&&!collides(player)'));
assert(R('player.y===14.02&&worldOption("bench")==="/jocraft/?river=1&bench"'));
assert(R('(()=>{for(let z=900;z<=1092;z++){const x=Understream.center(z);if(get(x,13,z)!==10||get(x,10,z)!==6||collides({x:x+6.5,y:14.02,z:z+.5})||get(x+6,13,z)===0)return false}return true})()'),'continuous channel and walking path');
R('Object.assign(player,{x:Understream.center(920)+.5,y:11.01,z:920.5});paused=false;flying=false;for(let i=0;i<15;i++)update(1/60)');
assert(R('player.z>920.6'),'the current carries swimmers south');
R('spawn();edit(Understream.bank(925),14,925,7)');
assert(f.api.save());assert.equal(f.storage['nisekura-v1'],'untouched');
const re=boot(null,{},f.storage),N=c=>run(re,c);
assert(N('RIVER&&get(Understream.bank(925),14,925)===7&&save()'));
assert.throws(()=>N('validateSave({...snapshot(),terrainVersion:11})'));
assert(N('changeRealm()&&location.href==="/jocraft/?realm=star&home=river"'));
const star=boot(null,{},{query:'?realm=star&home=river'});
assert(run(star,'changeRealm()&&location.href==="/jocraft/?river=1"'));
const normal=boot();
assert.throws(()=>run(normal,'validateSave({...snapshot(),terrainVersion:20})'));
assert.equal(run(normal,'terrainVersion'),11);
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,768,896],[4,640,1024],[8,768,768]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
console.log('PASS: underground river current, dry bank, saved edits, isolated realms and Worker mesh');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
