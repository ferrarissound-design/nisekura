const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-wide-v1',f=boot(null,{},{wide:true,'nisekura-v1':'old'}),R=c=>run(f,c);
assert(R('W===4096&&H===192&&terrainVersion===12&&CHUNKS===256&&creative&&!collides(player)'));
assert(R('worldOption("bench")==="/jocraft/?wide=1&bench"&&WONDER_FOUND_KEY==="jocraft2-wide-wonders-"'));
assert(R('WLIST.some(p=>p.z>2048)&&ruins.some(p=>p.x>3000)&&ruins.length<=36'));
assert(R('inside(4095,191,4095)&&!inside(4096,0,0)&&!inside(0,0,4096)&&idx(4095,191,4095)===3221225471'));
for(const bad of ['terrainVersion:11','worldWidth:2048','worldHeight:96','player:{x:4096,y:140,z:200}','changes:[[3221225472,1]]'])
 assert.throws(()=>R('validateSave({...snapshot(),'+bad+'})'));
R('nextSpot()');
assert(R('spotList[0].label==="東の高地"&&player.x>2950&&player.y>SEA+38&&!collides(player)'));
const points=[[0,0],[2040,2040],[3312,2288],[4092,4092]];
const hashes=points.map(([x,z])=>fingerprint(f.api,x,x+4,z,z+4,191));
assert.deepEqual(hashes,[50647286,2770706160,225960458,4196936213]);
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,3328,2048],[16,3584,3584],[4,2048,2048]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
R('buildOcean()');
assert(R('oceanTiles.length===8&&lw.i16[0]===-16384&&lw.i16[6]===16384'));
R('edit(4095,190,4095,7);edit(2048,180,2048,8);player.x=3900;player.y=174;player.z=3890;flying=true');
assert(f.api.save());assert.equal(f.storage['nisekura-v1'],'old');
const re=boot(null,{},{wide:true,[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&player.x===3900&&get(4095,190,4095)===7&&get(2048,180,2048)===8'));
assert(run(re,'JSON.stringify(buildRuins())===JSON.stringify(ruins)'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=wide"'));
const sky=boot(null,{},{query:'?realm=star&home=wide'});
assert(run(sky,'SKYLAND&&!WIDE&&W===2048&&changeRealm()&&location.href==="/jocraft/?wide=1"'));
const damaged=boot(null,{},{wide:true,[key]:'{',[key+'-backup']:f.storage[key]});
assert(run(damaged,'storageBlocked&&!save()'));
assert.equal(damaged.storage[key],'{');
assert.equal(damaged.storage[key+'-backup'],f.storage[key]);
console.log('PASS: continent terrain, eastern view, LOD worker, signed ocean geometry, high edits, star return and protected saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
