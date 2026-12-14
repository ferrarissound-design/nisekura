const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
assert(R('QUEST&&terrainVersion===17&&creative&&!storageBlocked&&regionStamps===0'));
for(const v of [-1,1.5,4096,null,'3'])assert.throws(()=>R('validateSave({...snapshot(),regionStamps:'+JSON.stringify(v)+'})'));
assert(R('!Object.hasOwn(snapshot(),"regionStamps")&&!Object.hasOwn(snapshot(),"royalFinds")'));
for(const v of [-1,1.5,8,null,'1'])assert.throws(()=>R('validateSave({...snapshot(),royalFinds:'+JSON.stringify(v)+'})'));
R('$("castleGo").onclick()');
assert(R('!collides(player)&&flying&&regionStamps===256&&atlasTerrain(player)==="サバンナ"'));
assert.equal(fingerprint(f.api,2815,2854,2239,2304,103),937243744);
assert(R('Array.from({length:43},(_,i)=>2252+i).every(z=>get(2834,71,z)&&!get(2834,72,z)&&!get(2834,73,z))'));
for(const [x,y,z] of R('regions.treasures')){
 const coin=R('items.coin');
 assert(R('Object.assign(player,{x:'+x+'.5,y:72,z:'+(z-1)+'.5});!collides(player)&&openChest('+[x,y,z]+')'));
 assert(R('items.coin')>=coin+3);assert(!R('openChest('+[x,y,z]+')'));
}
assert(R('passportUI();$("castleHint").textContent.includes("3 / 3")'));
R('edit(...regions.treasures[0],0);passportUI()');
assert(R('$("castleHint").textContent.includes("3 / 3")'));
const coin=R('items.coin');
for(let i=0;i<12;i++){
 R('visitRegion('+i+');atlasVisit()');
 assert(R('regionStamps&(1<<'+i+')'));
 assert.equal(R('items.coin'),coin+(i===11?12:0))
}
assert(R('regionStamps===4095&&snapshot().regionStamps===4095'));
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,2816,2240],[4,2816,2176],[8,2816,2048]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-twelve-v1'],'old');
const re=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&regionStamps===4095&&snapshot().royalFinds===7&&regions.treasures.every((p,i)=>get(...p)===(i?35:0))'));
assert.equal(run(re,'visitRegion(8);snapshot().items.coin'),coin+12);
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=quest"'));
const star=boot(null,{},{query:'?realm=star&home=quest'});
assert(run(star,'changeRealm()&&location.href==="/jocraft/?regions=5"'));
const old=boot(null,{},{query:'?regions=4'});
assert(run(old,'!QUEST&&!regionStamps&&!regions.castle&&terrainVersion===16'));
assert.throws(()=>run(old,'validateSave({...snapshot(),royalFinds:1})'));
assert(run(old,'visitRegion(0);snapshot().regionStamps===1'));
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:17})'));
console.log('PASS: castle, treasure, stamp rewards, worker, realm and old worlds');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
